/* English is the main language. Amharic (አማርኛ) is a switchable backup.
   The app is written in English; when Amharic is on, known phrases are swapped
   for the translations below. Anything not listed simply stays in English.
   These are first-draft translations: please have a native speaker review them,
   then fix or add lines right here (English phrase on the left, Amharic on the right). */
(function () {
  'use strict';
  var AM = {
    /* install banner */
    'Install the Salon app': 'የሳሎን መተግበሪያውን ጫን', 'Install': 'ጫን', 'App installed': 'መተግበሪያው ተጭኗል',
    'Add it to your home screen to open it like any other app.': 'እንደ ማንኛውም መተግበሪያ ለመክፈት ወደ መነሻ ገጽ ያክሉት።',
    'Tap the Share button, then “Add to Home Screen”.': 'የማጋራት (Share) ቁልፉን ይንኩ፣ ከዚያ “Add to Home Screen” ን ይምረጡ።',
    /* navigation and general */
    'Today': 'ዛሬ', 'Sell': 'ሽያጭ', 'Calendar': 'ቀን መቁጠሪያ', 'Bridal': 'ሙሽሪት', 'Reports': 'ሪፖርቶች', 'Setup': 'ማዋቀር',
    'Sign out': 'ውጣ', 'Sign in': 'ግባ', 'Email': 'ኢሜይል', 'Password': 'የይለፍ ቃል',
    'Loading your data…': 'መረጃዎ በመጫን ላይ…', 'Save': 'አስቀምጥ', 'Edit': 'አርም', 'Delete': 'ሰርዝ', 'Cancel': 'ሰርዝ',
    'Are you sure?': 'እርግጠኛ ነዎት?', 'No, go back': 'አይ፣ ተመለስ', 'Name': 'ስም', 'Date': 'ቀን', 'Time': 'ሰዓት', 'Phone': 'ስልክ',
    'Staff': 'ሠራተኛ', 'Total': 'ጠቅላላ', 'Other': 'ሌላ', 'Salon': 'ሳሎን', 'Products': 'ምርቶች', 'Services': 'አገልግሎቶች', 'Service': 'አገልግሎት', 'Product': 'ምርት',
    'Cash': 'ጥሬ ገንዘብ', 'Telebirr': 'ቴሌብር', 'Bank transfer': 'የባንክ ዝውውር', 'Paid': 'ተከፍሏል', 'Done': 'ተጠናቋል', 'Low': 'ዝቅተኛ', 'Urgent': 'አስቸኳይ', 'Check': 'ይመልከቱ',
    /* today */
    'Welcome 👋': 'እንኳን ደህና መጡ 👋', 'Start setup': 'ማዋቀር ጀምር', 'See an example': 'ምሳሌ እይ',
    'Sales today': 'የዛሬ ሽያጭ', 'Profit today (after all costs)': 'የዛሬ ትርፍ (ከሁሉም ወጪ በኋላ)', 'Quick add': 'ፈጣን መጨመሪያ',
    'New sale': 'አዲስ ሽያጭ', 'New appointment': 'አዲስ ቀጠሮ', 'Add expense': 'ወጪ ጨምር', 'New dress booking': 'አዲስ የቀሚስ ቦታ ማስያዝ',
    'Needs attention': 'ትኩረት የሚፈልግ', 'Today’s schedule': 'የዛሬ ፕሮግራም', 'Nothing scheduled today.': 'ዛሬ ምንም የተያዘ ፕሮግራም የለም።',
    'Sold today': 'ዛሬ የተሸጠ', 'No sales yet today.': 'ዛሬ እስካሁን ሽያጭ የለም።', 'Spent today': 'ዛሬ የወጣ',
    /* sale form */
    'New service sale': 'አዲስ የአገልግሎት ሽያጭ', 'New product sale': 'አዲስ የምርት ሽያጭ', 'Done by': 'ያከናወነው', 'How many': 'ስንት',
    'Their share of the price (%)': 'የእነሱ ድርሻ ከዋጋው (%)', 'Price (ETB)': 'ዋጋ (ብር)', 'Price each (ETB)': 'የአንዱ ዋጋ (ብር)', 'Discount (ETB)': 'ቅናሽ (ብር)',
    'Client (optional)': 'ደንበኛ (አማራጭ)', 'Paid with': 'የተከፈለበት', 'Save sale': 'ሽያጩን አስቀምጥ', 'Client pays': 'ደንበኛ ይከፍላል',
    'Profit on this sale': 'በዚህ ሽያጭ ትርፍ', '− Supplies used': '− ጥቅም ላይ የዋሉ ዕቃዎች', '− Share of rent & bills': '− የኪራይና ሂሳቦች ድርሻ', '− Cost of goods': '− የዕቃ ወጪ',
    'Client paid': 'ደንበኛ የከፈለው', 'Profit': 'ትርፍ', 'Sale': 'ሽያጭ',
    /* calendar */
    '+ Appointment': '+ ቀጠሮ', 'BRIDAL & RENTALS': 'ሙሽሪትና ኪራይ', 'SALON APPOINTMENTS': 'የሳሎን ቀጠሮዎች', 'Nothing booked for this day.': 'ለዚህ ቀን የተያዘ የለም።',
    '+ New dress booking': '+ አዲስ የቀሚስ ቦታ ማስያዝ', 'Pick-up': 'መውሰጃ', 'Event day': 'የዝግጅት ቀን', 'Return due': 'የሚመለስበት',
    'Save appointment': 'ቀጠሮውን አስቀምጥ', 'Done: record the sale': 'ተጠናቋል፡ ሽያጩን መዝግብ', 'Cancel appointment': 'ቀጠሮውን ሰርዝ', 'Save anyway': 'ቢሆንም አስቀምጥ', 'Client name': 'የደንበኛ ስም', 'Note (optional)': 'ማስታወሻ (አማራጭ)', 'Appointment': 'ቀጠሮ',
    /* expenses */
    'For which business?': 'ለየትኛው ንግድ?', 'Both (shared)': 'ለሁለቱም (የጋራ)', 'What was it for?': 'ለምን ነበር?', 'Amount (ETB)': 'መጠን (ብር)', 'Save expense': 'ወጪውን አስቀምጥ', 'Expenses': 'ወጪዎች',
    'Rent': 'ኪራይ', 'Electricity & water': 'መብራትና ውሃ', 'Internet & phone': 'ኢንተርኔትና ስልክ', 'Transport': 'ትራንስፖርት', 'Marketing & ads': 'ማስታወቂያ',
    'Repairs & maintenance': 'ጥገና', 'Laundry & cleaning': 'ልብስ ማጠብና ጽዳት', 'Licence & tax': 'ፈቃድና ግብር',
    /* bridal */
    'Bookings': 'ቦታ ማስያዝ', 'Dresses': 'ቀሚሶች', 'History': 'ታሪክ', 'No active bookings.': 'ንቁ ቦታ ማስያዝ የለም።', 'Booked': 'ተይዟል',
    'Out with client': 'ከደንበኛ ጋር ነው', 'Returned': 'ተመልሷል', 'Cancelled': 'ተሰርዟል', 'Available': 'ይገኛል', 'In repair': 'በጥገና ላይ', 'Retired': 'ጡረታ ወጥቷል',
    'Invested in dresses': 'በቀሚሶች ላይ የተመደበ', 'Earned back so far': 'እስካሁን የተመለሰ', 'Picked up': 'ተወስዷል', '+ Payment': '+ ክፍያ',
    'Rental fee': 'የኪራይ ክፍያ', 'Deposit': 'ዋስትና', 'Profit on this rental': 'በዚህ ኪራይ ትርፍ', 'Still to pay (fee)': 'መክፈል የቀረው',
    'Dress or item': 'ቀሚስ ወይም ዕቃ', 'Pick-up date': 'የመውሰጃ ቀን', 'Event date': 'የዝግጅት ቀን', 'Return date': 'የመመለሻ ቀን',
    'Rental fee (ETB)': 'የኪራይ ክፍያ (ብር)', 'Deposit (ETB)': 'ዋስትና (ብር)', 'Book it': 'ያዝ', 'Available on these dates.': 'በእነዚህ ቀናት ይገኛል።',
    'Confirm return': 'መመለሱን አረጋግጥ', 'Give deposit back': 'ዋስትናውን መልስ', 'Late / damage charge': 'የመዘግየት / ጉዳት ክፍያ', 'Cleaning cost': 'የጽዳት ወጪ',
    'Item returned': 'ዕቃው ተመልሷል', 'Dress booking': 'የቀሚስ ቦታ ማስያዝ', 'Add payment': 'ክፍያ ጨምር', 'Save payment': 'ክፍያውን አስቀምጥ',
    /* reports */
    'Money in': 'ገቢ', 'Net profit': 'የተጣራ ትርፍ', '7 days': '7 ቀናት', 'Month': 'ወር', 'Total income': 'ጠቅላላ ገቢ', 'Products sold': 'የተሸጡ ምርቶች',
    'Services: what pays best': 'አገልግሎቶች፡ ምን የተሻለ ያስገኛል', 'Money still to collect': 'ገና የሚሰበሰብ ገንዘብ', 'Rentals returned': 'የተመለሱ ኪራዮች',
    'No expenses in this period.': 'በዚህ ጊዜ ወጪ የለም።', 'Bridal & rentals': 'ሙሽሪትና ኪራይ', '− Supplies used': '− ጥቅም ላይ የዋሉ ዕቃዎች', 'Services': 'አገልግሎቶች',
    /* setup */
    'Supplies': 'ዕቃዎች', 'Retail': 'ችርቻሮ', 'Costs & staff': 'ወጪና ሠራተኞች', 'Service name': 'የአገልግሎት ስም', 'Time it takes (minutes)': 'የሚወስደው ጊዜ (ደቂቃ)',
    'Save service': 'አገልግሎቱን አስቀምጥ', 'Supply name': 'የዕቃ ስም', 'Cost of one (ETB)': 'የአንዱ ዋጋ (ብር)', 'Save supply': 'ዕቃውን አስቀምጥ',
    'How many times can one be used? (e.g. 10 nails)': 'አንዱ ስንት ጊዜ ጥቅም ላይ ይውላል? (ለምሳሌ 10 ጥፍሮች)', 'Cost each time it is used': 'በእያንዳንዱ ጊዜ ወጪ',
    'Count how many I have left?': 'ስንት እንደቀረኝ ልቁጠር?', 'Product name': 'የምርት ስም', 'Cost price (ETB)': 'የመግዣ ዋጋ (ብር)', 'Selling price (ETB)': 'የመሸጫ ዋጋ (ብር)',
    'In stock': 'በክምችት', 'Save product': 'ምርቱን አስቀምጥ', 'What you paid (ETB)': 'የከፈሉት (ብር)', 'Expected number of rentals': 'የሚጠበቅ የኪራይ ብዛት',
    'Rental price (ETB)': 'የኪራይ ዋጋ (ብር)', 'Date bought': 'የተገዛበት ቀን', 'Shop details': 'የሱቅ ዝርዝር', 'Shop name': 'የሱቅ ስም', 'Staff & your own time': 'ሠራተኞችና የራስዎ ጊዜ',
    'How are they paid?': 'እንዴት ይከፈላቸዋል?', 'Hourly rate (employee, or me)': 'በሰዓት ተመን (ሠራተኛ ወይም እኔ)', 'Share of each sale (e.g. 50/50)': 'ከእያንዳንዱ ሽያጭ ድርሻ (ለምሳሌ 50/50)',
    'Monthly rent & bills': 'ወርሃዊ ኪራይና ሂሳቦች', 'Total per month': 'በወር ጠቅላላ', 'Example data': 'የምሳሌ መረጃ', 'Load example data': 'የምሳሌ መረጃ ጫን', 'Remove example data': 'የምሳሌ መረጃ አስወግድ',
    'Team logins': 'የገቢ መለያዎች', 'Language': 'ቋንቋ',
    '+ Add a service': '+ አገልግሎት ጨምር', '+ Add a supply': '+ ዕቃ ጨምር', '+ Add a product': '+ ምርት ጨምር', '+ Add a dress or item': '+ ቀሚስ ወይም ዕቃ ጨምር',
    '+ Add a staff member': '+ ሠራተኛ ጨምር', '+ Add a monthly cost': '+ ወርሃዊ ወጪ ጨምር'
  };
  var KEY = 'salon-lang';
  var lang = 'en';
  try { lang = localStorage.getItem(KEY) || 'en'; } catch (e) { /* ignore */ }
  if (lang !== 'am') lang = 'en';

  var phrases = Object.keys(AM).filter(function (k) { return k.length >= 8 || k.indexOf(' ') >= 0; })
    .sort(function (a, b) { return b.length - a.length; });

  function tx(s) {
    var t = s.trim();
    if (!t) return s;
    var lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0];
    if (Object.prototype.hasOwnProperty.call(AM, t)) return lead + AM[t] + trail;
    var r = t;
    for (var i = 0; i < phrases.length; i++) { var k = phrases[i]; if (r.indexOf(k) >= 0) r = r.split(k).join(AM[k]); }
    r = r.replace(/ETB /g, 'ብር ');
    return lead + r + trail;
  }
  function apply(root) {
    if (lang !== 'am' || !root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode && n.parentNode.nodeName;
        return (p === 'SCRIPT' || p === 'STYLE' || p === 'TEXTAREA') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(function (n) { var o = n.nodeValue, t = tx(o); if (t !== o) n.nodeValue = t; });
    root.querySelectorAll('[placeholder],[aria-label]').forEach(function (e) {
      ['placeholder', 'aria-label'].forEach(function (a) {
        var v = e.getAttribute(a); if (v) { var t = tx(v); if (t !== v) e.setAttribute(a, t); }
      });
    });
  }
  var obs = null, pend = 0;
  function run() {
    obs.disconnect();
    try { apply(document.body); } finally { obs.observe(document.body, { childList: true, subtree: true, characterData: true }); }
  }
  function start() {
    if (obs || !document.body) return;
    obs = new MutationObserver(function () { clearTimeout(pend); pend = setTimeout(run, 0); });
    document.documentElement.lang = lang;
    run();
  }
  window.I18N = {
    get lang() { return lang; },
    set: function (l) {
      lang = l === 'am' ? 'am' : 'en';
      try { localStorage.setItem(KEY, lang); } catch (e) { /* ignore */ }
      document.documentElement.lang = lang;
    },
    tx: tx, apply: apply, start: start, dictionary: AM
  };
})();
