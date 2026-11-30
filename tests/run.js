/* Automated checks. Run with:  npm install  then  npm test
   Covers: the money calculations, selling, appointments, rentals, reports,
   login and roles (against a pretend Supabase), live updates and Amharic. */
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');
const PUB = path.join(__dirname, '..', 'public');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) { passes++; console.log('  ok  ' + m); } else { fails++; console.log('  FAIL ' + m); } };
const near = (a, b, eps = 0.01) => Math.abs(a - b) < eps;

/* ---------- a pretend Supabase so the cloud code can be tested offline ---------- */
function makeState() {
  return {
    users: { 'owner@x.com': { pw: 'pw1', id: 'u-owner' }, 'staff@x.com': { pw: 'pw2', id: 'u-staff' } },
    profiles: [{ user_id: 'u-owner', name: 'Owner', role: 'owner', created_at: 1 }, { user_id: 'u-staff', name: 'Staff', role: 'staff', created_at: 2 }],
    docs: new Map(), session: null, listeners: [],
    emit(p) { this.listeners.forEach(cb => cb(p)); }
  };
}
const STAFF_WRITE = ['sales', 'bookings', 'rentals', 'supplies', 'products'];
function makeClient(st) {
  const role = () => { const p = st.profiles.find(x => st.session && x.user_id === st.session.user.id); return p && p.role; };
  const rls = { error: { code: '42501', message: 'new row violates row-level security policy' } };
  function exec(o) {
    if (o.table === 'profiles') {
      if (o.op === 'select') {
        let rows = st.profiles.slice();
        if (o.f.user_id) rows = rows.filter(r => r.user_id === o.f.user_id);
        return o.single ? { data: rows[0] || null } : { data: rows };
      }
      if (o.op === 'update') {
        if (role() !== 'owner') return rls;
        const r = st.profiles.find(x => x.user_id === o.f.user_id); if (r) Object.assign(r, o.pl); return {};
      }
    }
    if (o.table === 'docs') {
      if (o.op === 'select') {
        if (role() === 'staff' && o.f.collection === 'expenses') return { data: [] };
        let rows = []; st.docs.forEach((v, k) => { const [c, id] = k.split('|'); if (c === o.f.collection) rows.push({ id: id, data: v }); });
        rows.sort((a, b) => a.id < b.id ? -1 : 1);
        if (o.rng) rows = rows.slice(o.rng[0], o.rng[1] + 1);
        return { data: rows };
      }
      if (o.op === 'upsert') {
        const c = o.pl.collection;
        if (!(role() === 'owner' || (role() === 'staff' && STAFF_WRITE.includes(c)))) return rls;
        const key = c + '|' + o.pl.id, had = st.docs.has(key);
        st.docs.set(key, o.pl.data);
        st.emit({ eventType: had ? 'UPDATE' : 'INSERT', new: { collection: c, id: o.pl.id, data: o.pl.data } });
        return {};
      }
      if (o.op === 'delete') {
        st.docs.delete(o.f.collection + '|' + o.f.id);
        st.emit({ eventType: 'DELETE', old: { collection: o.f.collection, id: o.f.id } });
        return {};
      }
    }
    return {};
  }
  function q(table) {
    const o = { table: table, f: {}, op: 'select', pl: null, single: false, rng: null };
    const api = {
      select() { o.op = 'select'; return api; }, eq(k, v) { o.f[k] = v; return api; }, order() { return api; },
      range(a, b) { o.rng = [a, b]; return api; }, maybeSingle() { o.single = true; return api; },
      upsert(pl) { o.op = 'upsert'; o.pl = pl; return api; }, delete() { o.op = 'delete'; return api; },
      update(pl) { o.op = 'update'; o.pl = pl; return api; },
      then(res, rej) { return Promise.resolve(exec(o)).then(res, rej); }
    };
    return api;
  }
  return {
    auth: {
      getSession: async () => ({ data: { session: st.session } }),
      signInWithPassword: async ({ email, password }) => {
        const u = st.users[email];
        if (!u || u.pw !== password) return { error: { message: 'Invalid login credentials' } };
        st.session = { user: { id: u.id } }; return { data: { session: st.session } };
      },
      signOut: async () => { st.session = null; return {}; }
    },
    from: q,
    channel() { const ch = { on(e, f, cb) { st.listeners.push(cb); return ch; }, subscribe(cb) { setTimeout(() => cb('SUBSCRIBED'), 0); return ch; } }; return ch; }
  };
}

/* ---------- load the real app into a fake browser ---------- */
function openApp(opts) {
  opts = opts || {};
  let html = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8').replace(/<link[^>]*fonts[^>]*>/g, '');
  html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, f) => {
    if (f === 'config.js' || f === 'vendor/supabase.js') return '';
    return '<script>' + fs.readFileSync(path.join(PUB, f), 'utf8') + '</script>';
  });
  const dom = new JSDOM(html, {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://salon.test/',
    beforeParse(w) {
      w.scrollTo = () => {};
      if (opts.state) {
        w.APP_CONFIG = { supabaseUrl: 'https://x.supabase.co', supabaseAnonKey: 'anon' };
        w.supabase = { createClient: () => makeClient(opts.state) };
      }
      if (opts.lang) w.localStorage.setItem('salon-lang', opts.lang);
      if (opts.ua) Object.defineProperty(w.navigator, 'userAgent', { get: () => opts.ua });
      if (opts.standalone) w.matchMedia = () => ({ matches: true });
    }
  });
  const w = dom.window, errs = [];
  w.addEventListener('error', e => errs.push(e.message));
  const $ = s => w.document.querySelector(s);
  const click = el => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  const setv = (n, v) => { const e = $('[name=' + n + ']'); e.value = v; e.dispatchEvent(new w.Event('input', { bubbles: true })); };
  return { w, $, click, setv, errs, A: () => w.__app };
}

(async () => {
  /* ===== 1. local mode: calculations and everyday flows ===== */
  console.log('Local mode');
  {
    const { w, $, click, setv, errs, A } = openApp();
    await sleep(120);
    const a = A();
    ok($('#view').textContent.includes('Welcome'), 'welcome card on an empty shop');
    a.A.sample(); await sleep(250);
    ok(a.S.services.length === 4 && a.S.supplies.length === 6, 'example data loads');
    const gel = a.S.services.find(s => s.id === 'v-gel'), c = a.svcCosts(gel, 'owner');
    ok(near(c.supply, 45.8), 'gel set: supplies 45.80 (cost shared across uses)');
    ok(near(c.labor, 150), 'gel set: owner time 150 (100/h x 1.5h)');
    ok(near(c.overhead, 26000 * 0.7 / 120 * 1.5), 'gel set: rent and bills share 227.50');

    a.A['new-sale']({ type: 'service', id: 'v-gel' }); await sleep(30);
    click($('#savesale')); await sleep(250);
    const sale = a.S.sales[0];
    ok(near(sale.net, 1000 - 45.8 - 150 - 227.5), 'service sale profit = 576.70');
    ok(a.S.supplies.find(s => s.id === 's-gel').stockUses === 89, 'tracked supply (gel) stock goes down');
    ok(a.S.supplies.find(s => s.id === 's-rem').stockUses === undefined || a.S.supplies.find(s => s.id === 's-rem').stockUses === 0, 'untracked supply keeps no stock count');

    a.A['new-sale']({ type: 'product', id: 'p-per' }); await sleep(30);
    setv('qty', '2'); setv('disc', '100'); click($('#savesale')); await sleep(250);
    const ps = a.S.sales.find(s => s.type === 'product');
    ok(ps.amount === 3500 && ps.net === 1100, 'product sale: 2 x 1800 - 100 discount, cost 2400, profit 1100');
    ok(a.S.products.find(p => p.id === 'p-per').stock === 2, 'product stock goes down');
    a.A['sale-open']({ id: ps.id }); await sleep(30); click($('#delsale')); await sleep(30); click($('#askyes')); await sleep(250);
    ok(a.S.sales.length === 1 && a.S.products.find(p => p.id === 'p-per').stock === 4, 'cancelling a sale puts stock back');

    a.A['new-sale']({ type: 'service', id: 'v-braid' }); await sleep(30);
    setv('staff', 'st-hair');
    ok($('[name=pct]').value === '50', '50/50 stylist: share prefilled with 50');
    click($('#savesale')); await sleep(250);
    let s2 = a.S.sales.find(s => s.name === 'Box braids');
    ok(s2.labor === 750 && near(s2.net, 750 - 26000 * 0.7 / 120 * 3), '50/50 split: stylist 750, salon keeps the rest less its bills share');
    a.A['new-sale']({ type: 'service', id: 'v-braid' }); await sleep(30);
    setv('staff', 'st-hair'); setv('pct', '0'); click($('#savesale')); await sleep(250);
    ok(a.S.sales.filter(s => s.name === 'Box braids' && s.labor === 0).length === 1, 'no split: nothing paid out');

    a.A['new-booking']({ date: a.UI.cal }); await sleep(30);
    setv('client', 'Hana'); click($('#savebk')); await sleep(250);
    a.A['new-booking']({ date: a.UI.cal }); await sleep(30);
    ok($('#cw').textContent.includes('already has'), 'double-booked stylist is warned');
    click($('#savebk')); await sleep(40);
    ok(a.S.bookings.length === 1, 'first tap on a clash does not save');
    click($('#savebk')); await sleep(250);
    ok(a.S.bookings.length === 2, 'second tap saves anyway');

    a.A['new-expense'](); await sleep(30);
    setv('amount', '2000'); setv('business', 'shared'); click($('#saveex')); await sleep(200);
    a.A['new-rental'](); await sleep(30);
    setv('client', 'Selam'); setv('payFee', '2000'); setv('payDep', '3000');
    ok($('#av').textContent.includes('Available'), 'dress shows available');
    click($('#saverent')); await sleep(250);
    const r = a.S.rentals[0];
    ok(a.owed(r) === 4000, 'rental: 4000 still owed (6000 fee - 2000 paid)');
    a.A['new-rental'](); await sleep(30); setv('client', 'Other');
    ok($('#av').textContent.includes('Not available'), 'same dress, same dates is blocked');
    a.closeSheet();
    a.A['rent-open']({ id: r.id }); await sleep(30); click($('#rout')); await sleep(200);
    a.A['rent-open']({ id: r.id }); await sleep(30); click($('#rret')); await sleep(30);
    setv('extra', '500'); setv('cleaning', '400'); click($('#saveret')); await sleep(200);
    const r2 = a.S.rentals[0];
    ok(r2.status === 'returned' && near(a.rentalProfit(r2), 6000 + 500 - 400 - 2000), 'rental profit = 6000 + 500 - 400 cleaning - 2000 cost share');

    const d = new Date().toISOString().slice(0, 7);
    const R = a.calcRange(d + '-01', d + '-31');
    ok(near(R.salon.run, 1400) && near(R.bridal.run, 600), 'shared expense split 70% salon / 30% bridal');
    ok(near(R.total, R.salon.net + R.bridal.net), 'report total = salon + bridal');
    ['today', 'sell', 'calendar', 'rentals', 'reports'].forEach(t => a.go(t));
    ['services', 'supplies', 'products', 'items', 'costs'].forEach(t => { a.UI.setup = t; a.go('setup'); });
    ok(errs.length === 0, 'no script errors in any screen' + (errs.length ? ': ' + errs.join(' | ') : ''));
    a.S.services.push({ id: 'x', name: '<img src=x onerror=1>', price: 1, minutes: 1, recipe: [] }); a.go('sell');
    ok(!$('#view').innerHTML.includes('<img src=x'), 'typed names cannot inject markup');
    a.S.services.pop();
    ok($('#shop') && !$('#outbtn').hidden === false, 'sign-out button hidden in local mode');
  }

  /* ===== 2. cloud mode: login, roles, shared data ===== */
  console.log('Cloud mode');
  {
    const st = makeState();
    let app = openApp({ state: st });
    await sleep(150);
    ok(app.$('#lem') && app.$('#navin').children.length === 0, 'asks for sign-in and shows no menu');
    app.$('#lem').value = 'owner@x.com'; app.$('#lpw').value = 'wrong'; app.click(app.$('#lbtn')); await sleep(150);
    ok(app.$('#lerr').textContent.includes('Wrong email'), 'wrong password is refused');
    app.$('#lpw').value = 'pw1'; app.click(app.$('#lbtn')); await sleep(400);
    let a = app.A();
    ok(a.S.role === 'owner' && app.$('#navin').children.length === 6, 'owner signs in and sees all six tabs');
    ok(!app.$('#view').textContent.includes('See an example'), 'no example-data button on the real shop');

    a.A['svc-edit']({}); await sleep(30);
    app.setv('name', 'Gel nails'); app.setv('price', '1000'); app.setv('minutes', '90'); app.click(app.$('#sf')); await sleep(300);
    const keys = Array.from(st.docs.keys());
    ok(keys.some(k => k.startsWith('services|')), 'a service is saved to the database');
    a.A['sup-edit']({}); await sleep(30);
    app.setv('name', 'Gel polish'); app.setv('packCost', '600'); app.setv('uses', '10'); app.click(app.$('#sf')); await sleep(300);
    ok(a.S.supplies.length === 1 && a.S.supplies[0].usesPerPack === 10 && a.S.supplies[0].track === false, 'supply saved: 600 ETB / 10 uses, stock not counted');

    st.emit({ eventType: 'INSERT', new: { collection: 'sales', id: 'other-phone', data: { date: '2026-01-01', type: 'service', name: 'From another phone', amount: 500, net: 100, created: 1 } } });
    await sleep(60);
    ok(a.S.sales.some(s => s.id === 'other-phone'), 'a sale made on another phone appears live');

    /* staff */
    st.session = null;
    app = openApp({ state: st }); await sleep(150);
    app.$('#lem').value = 'staff@x.com'; app.$('#lpw').value = 'pw2'; app.click(app.$('#lbtn')); await sleep(400);
    a = app.A();
    const tabs = Array.from(app.$('#navin').children).map(b => b.dataset.t);
    ok(a.S.role === 'staff' && !tabs.includes('reports') && !tabs.includes('setup') && tabs.length === 4, 'staff sees only Today, Sell, Calendar, Bridal');
    ok(app.w.document.body.classList.contains('staff'), 'profit figures are hidden for staff');
    ok(!app.$('#view').textContent.includes('Add expense'), 'staff has no "Add expense" button');
    a.A['new-expense'](); await sleep(30);
    app.setv('amount', '100'); app.click(app.$('#saveex')); await sleep(300);
    ok(!Array.from(st.docs.keys()).some(k => k.startsWith('expenses|')), 'database refuses an expense written by staff');
    ok(app.$('#toast').textContent.includes('view-only'), 'staff is told they cannot save that');
    a.closeSheet();
    a.A['svc-edit']({}); await sleep(30);
    app.setv('name', 'Hack'); app.setv('price', '1'); app.setv('minutes', '10'); app.click(app.$('#sf')); await sleep(300);
    ok(!Array.from(st.docs.keys()).some(k => k.startsWith('services|') && st.docs.get(k).name === 'Hack'), 'staff cannot change prices or services');
    a.closeSheet();
    a.A['new-sale']({ type: 'service', id: a.S.services[0].id }); await sleep(30);
    app.click(app.$('#savesale')); await sleep(300);
    ok(Array.from(st.docs.keys()).some(k => k.startsWith('sales|')), 'staff can record a sale');
    ok(app.errs.length === 0, 'no script errors in cloud mode' + (app.errs.length ? ': ' + app.errs.join(' | ') : ''));
  }

  /* ===== 3. Amharic ===== */
  console.log('Amharic');
  {
    const { w, $, A, errs } = openApp({ lang: 'am' });
    await sleep(150);
    const a = A();
    ok($('#navin').textContent.includes('ዛሬ') && $('#navin').textContent.includes('ሽያጭ'), 'menu shown in Amharic');
    a.A.sample(); await sleep(300);
    a.go('sell'); await sleep(80);
    a.A['new-sale']({ type: 'service', id: 'v-gel' }); await sleep(100);
    ok($('#sheetBody').textContent.includes('ብር'), 'ETB shown as ብር');
    ok($('#sheetBody').textContent.includes('ደንበኛ'), 'form labels in Amharic');
    ok($('#sheetBody').textContent.includes('Gel nails'), 'your own service names are left alone');
    a.A.lang(); await sleep(100);
    ok($('#navin').textContent.includes('Today') && !$('#navin').textContent.includes('ዛሬ'), 'switching back gives English again');
    ok(errs.length === 0, 'no script errors in Amharic mode');
  }

  /* ===== 4. install banner ===== */
  console.log('Install banner');
  {
    const app = openApp(); await sleep(120);
    ok(app.$('#install').innerHTML === '', 'no banner before the phone offers installing');
    let prompted = false;
    const ev = new app.w.Event('beforeinstallprompt', { cancelable: true });
    ev.prompt = () => { prompted = true; }; ev.userChoice = Promise.resolve({ outcome: 'accepted' });
    app.w.dispatchEvent(ev); await sleep(30);
    ok(app.$('#install').textContent.includes('Install the Salon app'), 'Android/Chrome: install banner appears');
    app.click(app.$('[data-act=install]')); await sleep(60);
    ok(prompted && app.$('#install').innerHTML === '', 'tapping Install opens the phone install dialog, then hides the banner');
    const app2 = openApp(); await sleep(120);
    const ev2 = new app2.w.Event('beforeinstallprompt', { cancelable: true }); ev2.prompt = () => {}; ev2.userChoice = Promise.resolve({});
    app2.w.dispatchEvent(ev2); await sleep(30);
    app2.click(app2.$('[data-act=install-no]')); await sleep(30);
    ok(app2.$('#install').innerHTML === '', 'banner can be dismissed');
    const ios = openApp({ ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1' }); await sleep(120);
    ok(ios.$('#install').textContent.includes('Add to Home Screen'), 'iPhone: shows the Share, Add to Home Screen steps');
    const std = openApp({ ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', standalone: true }); await sleep(120);
    ok(std.$('#install').innerHTML === '', 'no banner once installed (opened from the home screen)');
    const manifest = JSON.parse(fs.readFileSync(path.join(PUB, 'manifest.webmanifest'), 'utf8'));
    ok(manifest.icons.some(i => i.sizes === '192x192' && i.type === 'image/png') && manifest.icons.some(i => i.sizes === '512x512' && i.purpose === 'maskable'), 'manifest has 192, 512 and maskable PNG icons');
    ok(['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'].every(f => fs.existsSync(path.join(PUB, f))), 'icon files exist');
  }

  console.log('\n' + passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
