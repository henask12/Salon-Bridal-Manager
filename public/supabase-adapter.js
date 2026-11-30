/* Connects the app to Supabase.
   It offers the same small data API the app already uses
   (collection().doc().set / delete / onSnapshot), plus login and team helpers.
   Needs window.supabase (public/vendor/supabase.js) and a config in config.js. */
(function () {
  'use strict';
  function uid() {
    try { return crypto.randomUUID(); } catch (e) { return 'id' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  }
  function mapErr(e) {
    var m = (e && e.message) || '', code = e && e.code;
    if (code === '42501' || /row-level security|permission denied/i.test(m)) return { code: 'invalid_argument', message: m };
    return { code: 'unavailable', message: m };
  }
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };

  function create(cfg) {
    var sb = window.supabase.createClient(cfg.url, cfg.anonKey);
    var LS = 'salon-cache-v1';
    var userId = null;
    var cache = {};      // collection -> Map(id -> data)
    var fetched = {};    // collection -> true once the server answered
    var active = {};     // collections somebody listens to
    var subs = [];       // { c, run }
    var channel = null, saveT = 0;

    function col(c) { return cache[c] || (cache[c] = new Map()); }
    function loadCache() {
      try {
        var o = JSON.parse(localStorage.getItem(LS + ':' + userId) || '{}');
        Object.keys(o).forEach(function (c) { cache[c] = new Map(o[c]); });
      } catch (e) { /* ignore */ }
    }
    function persist() {
      clearTimeout(saveT);
      saveT = setTimeout(function () {
        try {
          var o = {};
          Object.keys(cache).forEach(function (c) { o[c] = Array.from(cache[c].entries()); });
          localStorage.setItem(LS + ':' + userId, JSON.stringify(o));
        } catch (e) { /* storage full or blocked */ }
      }, 400);
    }
    function fire(c) { subs.filter(function (s) { return s.c === c; }).forEach(function (s) { s.run(); }); }

    function fetchAll(c) {
      var rows = [], from = 0, step = 1000;
      function page() {
        return sb.from('docs').select('id,data').eq('collection', c).order('id').range(from, from + step - 1)
          .then(function (r) {
            if (r.error) throw r.error;
            rows = rows.concat(r.data);
            if (r.data.length === step) { from += step; return page(); }
          });
      }
      return page().then(function () {
        var m = new Map();
        rows.forEach(function (x) { m.set(x.id, x.data); });
        cache[c] = m; fetched[c] = true; persist(); fire(c);
      });
    }
    function refetchActive() { Object.keys(active).forEach(function (c) { fetchAll(c).catch(function () {}); }); }

    function startRealtime() {
      if (channel) return;
      channel = sb.channel('docs-sync')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'docs' }, function (p) {
          if (p.eventType === 'DELETE') {
            var o = p.old || {};
            if (o.collection && cache[o.collection]) { cache[o.collection].delete(o.id); persist(); fire(o.collection); }
          } else {
            var n = p.new;
            if (n && active[n.collection]) { col(n.collection).set(n.id, n.data); persist(); fire(n.collection); }
          }
        })
        .subscribe(function (status) { if (status === 'SUBSCRIBED') refetchActive(); });
      setInterval(refetchActive, 120000);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) refetchActive(); });
      window.addEventListener('online', refetchActive);
    }
    function ensure(c) {
      if (!active[c]) { active[c] = true; fetchAll(c).catch(function () {}); }
      startRealtime();
    }

    function write(c, id, data) {
      var prev = col(c).get(id);
      col(c).set(id, data); fire(c); persist();
      return Promise.resolve(sb.from('docs').upsert({ collection: c, id: id, data: data }, { onConflict: 'collection,id' }))
        .then(function (r) {
          if (r.error) { if (prev === undefined) col(c).delete(id); else col(c).set(id, prev); fire(c); throw mapErr(r.error); }
        }, function (e) { if (prev === undefined) col(c).delete(id); else col(c).set(id, prev); fire(c); throw mapErr(e); });
    }
    function remove(c, id) {
      var prev = col(c).get(id);
      col(c).delete(id); fire(c); persist();
      return Promise.resolve(sb.from('docs').delete().eq('collection', c).eq('id', id)).then(function (r) {
        if (r.error) { if (prev !== undefined) col(c).set(id, prev); fire(c); throw mapErr(r.error); }
      });
    }

    function snapCol(c) {
      var docs = Array.from(col(c).keys()).sort().map(function (id) {
        return { id: id, exists: true, data: function () { return clone(cache[c].get(id)); } };
      });
      return { docs: docs, size: docs.length, metadata: { fromCache: !fetched[c] } };
    }
    function canDeliver(c) { return !!cache[c] || !!fetched[c]; }

    function docRef(c, id) {
      return {
        id: id,
        set: function (o) { return write(c, id, clone(o)); },
        update: function (o) { return write(c, id, Object.assign({}, col(c).get(id) || {}, clone(o))); },
        delete: function () { return remove(c, id); },
        onSnapshot: function (next) {
          var s = { c: c, run: function () {
            var d = col(c).get(id);
            next({ id: id, exists: d !== undefined, data: function () { return d === undefined ? undefined : clone(d); }, metadata: { fromCache: !fetched[c] } });
          } };
          subs.push(s); ensure(c);
          if (canDeliver(c)) setTimeout(s.run, 0);
          return function () { subs.splice(subs.indexOf(s), 1); };
        }
      };
    }
    var db = {
      collection: function (c) {
        return {
          doc: function (id) { return docRef(c, id || uid()); },
          onSnapshot: function (next) {
            var s = { c: c, run: function () { next(snapCol(c)); } };
            subs.push(s); ensure(c);
            if (canDeliver(c)) setTimeout(s.run, 0);
            return function () { subs.splice(subs.indexOf(s), 1); };
          }
        };
      },
      doc: function (p) { var a = p.split('/'); return docRef(a[0], a[1]); }
    };

    return {
      db: db,
      session: function () { return sb.auth.getSession().then(function (r) { return r.data && r.data.session; }); },
      signIn: function (email, password) {
        return sb.auth.signInWithPassword({ email: email, password: password }).then(function (r) {
          if (r.error) throw r.error; return r.data.session;
        });
      },
      signOut: function () {
        return sb.auth.signOut().then(function () { try { localStorage.removeItem(LS + ':' + userId); } catch (e) {} });
      },
      profile: function () {
        return sb.auth.getSession().then(function (r) {
          var s = r.data && r.data.session; if (!s) return null;
          userId = s.user.id; loadCache();
          return sb.from('profiles').select('user_id,name,role').eq('user_id', userId).maybeSingle();
        }).then(function (r) { return r ? r.data : null; });
      },
      listProfiles: function () {
        return sb.from('profiles').select('user_id,name,role').order('created_at').then(function (r) { if (r.error) throw r.error; return r.data; });
      },
      setRole: function (id, role) {
        return sb.from('profiles').update({ role: role }).eq('user_id', id).then(function (r) { if (r.error) throw r.error; });
      },
      setName: function (id, name) {
        return sb.from('profiles').update({ name: name }).eq('user_id', id).then(function (r) { if (r.error) throw r.error; });
      }
    };
  }
  window.SalonCloud = { create: create };
})();
