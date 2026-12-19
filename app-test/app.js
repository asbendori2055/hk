/* GENERATED from dashboard/Index.html */
(function () {
  var MONTHS = ['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
  var MSHORT = ['ינו׳','פבר׳','מרץ','אפר׳','מאי','יוני','יולי','אוג׳','ספט׳','אוק׳','נוב׳','דצמ׳'];
  var CAT = ['#338ced','#e76624','#00a888','#d28e05','#e24d8b','#0aac23','#9887ef'], OTHER = '#5b6180';
  var C_INC = '#00a888', C_EXP = '#e76624', C_NET = '#338ced';
  var TABS = [
    ['month', 'החודש', '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4"/>'],
    ['budget', 'תקציב', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'],
    ['year', 'שנה', '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'],
    ['macro', 'מאקרו', '<path d="M3 20h18"/><path d="M5 16l4-5 4 3 6-8"/>'],
    ['assets', 'נכסים', '<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/>']
  ];
  var S = { data: null, tab: 'month', month: null, open: {}, scen: false, year: null, priv: false, roll: false, hmN: 6, pos: {}, names: {} };
  try { S.tab = localStorage.getItem('hk_tab') || 'month'; S.open = JSON.parse(localStorage.getItem('hk_open') || '{}'); S.scen = localStorage.getItem('hk_scen') === '1';
    S.priv = localStorage.getItem('hk_priv') === '1'; S.withNI = localStorage.getItem('hk_ni') === '1'; S.roll = localStorage.getItem('hk_roll') === '1'; S.hmN = +(localStorage.getItem('hk_hmn') || 6); } catch (e) {}
  var SKEL = '<div class="skh"><div><i class="skl" style="width:128px;height:28px"></i><i class="skl" style="width:150px;height:12px;margin-top:9px"></i></div><div class="skb"><i></i><i></i><i></i></div></div><i class="skl" style="width:74%;height:10px;margin:6px 2px 18px"></i><div class="sk" style="height:46px;border-radius:16px"></div><div class="sk c"><i class="skl t"></i><div class="skg"><i></i><i></i><i></i></div><i class="skl" style="width:26%;margin:36px auto 4px"></i></div><div class="sk c"><i class="skl t"></i><i class="skl" style="width:56%;height:22px"></i><i class="skl" style="height:10px;border-radius:6px;margin-top:16px"></i><i class="skl" style="width:80%"></i><i class="skl" style="height:92px;border-radius:14px;margin-top:14px"></i><i class="skl" style="width:22%;margin:32px auto 4px"></i></div><div class="sk c"><i class="skl t"></i><i class="skl"></i><i class="skl" style="width:70%"></i><i class="skl" style="width:84%"></i></div>';
  var charts = [];
  // categories that are a fixed monthly cost even when paid by bank transfer (not flagged by the import)
  var FIXCAT = { 'טיפול אישי': 1 };
  // v5: never "fixed", even when it repeats around a fixed event
  var NOFIX = { 'מסעדות ובתי קפה': 1 };
  var INCOME_CATS = ['הכנסות', 'משכורת', 'ביטוח לאומי', 'ריבית', 'החזר קופת חולים', 'העברות מאחרים', 'החזרים'];
  var INTERNAL_CATS = { 'כבר בגיליון מהכרטיס': 1, 'בין החשבונות שלי': 1, 'חיסכון ופיקדונות': 1, 'קרן כספית / ני"ע': 1 };
  // the type follows the category: an internal category is never counted; leaving one returns the type by the amount's sign.
  // Same rule in Code.gs (getData) and build-tnuot.mjs, so the nightly build gives the same answer.
  function typeFor(cat, type, amt) {
    if (INTERNAL_CATS[cat]) return cat === 'כבר בגיליון מהכרטיס' ? 'כרטיס' : 'פנימי';
    if (type === 'פנימי' || type === 'כרטיס') return amt >= 0 ? 'הכנסה' : 'הוצאה';
    return type;
  }

  // ---------- helpers ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // raw text versions (no markup): for canvas, chart labels and anything that is not HTML
  function fmt0T(n) { var v = Math.round(n); return (v === 0 ? 0 : v).toLocaleString('en-US'); }
  function fmtT(n) { return fmt0T(n) + ' ₪'; }
  function kfmtT(n) { var a = Math.abs(n); return a >= 1000 ? (Math.round(n / 100) / 10) + 'K' : fmt0T(n); }
  // privacy: every amount in HTML leaves its formatter already wrapped in .pv, so privacy mode blurs it wherever it is shown
  function pvw(s) { return '<span class="pv">' + s + '</span>'; }
  // Amounts inside free text (insights, offers, notes written in the sheet) do not pass through the formatters:
  // one pass over every text that lands on the page wraps them in .pv too (₪ or $ next to a number, a number with thousands
  // separators, "יעד 300"). Dates, percents and counts stay as they are.
  var MONEY_RE = /([₪$]\s?\d[\d,]*(?:\.\d+)?|\d[\d,]*(?:\.\d+)?\s?(?:₪|\$|ש"ח)|\d{1,3}(?:,\d{3})+(?:\.\d+)?|יעד \d+)/g;
  function pvScan(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      var p = n.parentElement;
      if (!p || !/\d/.test(n.nodeValue) || p.closest('.pv, script, style, select, option, textarea, svg')) return NodeFilter.FILTER_REJECT;
      MONEY_RE.lastIndex = 0; return MONEY_RE.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
    var list = [], n; while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) {
      var f = document.createDocumentFragment(), s = t.nodeValue, at = 0, m; MONEY_RE.lastIndex = 0;
      while ((m = MONEY_RE.exec(s))) {
        if (m.index > at) f.appendChild(document.createTextNode(s.slice(at, m.index)));
        var sp = document.createElement('span'); sp.className = 'pv'; sp.textContent = m[0]; f.appendChild(sp); at = m.index + m[0].length;
      }
      if (at < s.length) f.appendChild(document.createTextNode(s.slice(at)));
      t.parentNode.replaceChild(f, t);
    });
  }
  var pvQueued = false;
  new MutationObserver(function () { if (pvQueued) return; pvQueued = true; requestAnimationFrame(function () { pvQueued = false; pvScan(document.body); }); })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  // v5: every money amount carries ₪ (fmt0 = the bare number, for compact cells)
  function fmt0(n) { return pvw(fmt0T(n)); }
  function fmt(n) { return pvw(fmtT(n)); }
  function ils(n) { return pvw(fmtT(n)); }
  function sfmt(n) { return pvw((Math.round(n) < 0 ? '−' : '') + fmtT(Math.abs(n))); }
  function sils(n) { return sfmt(n); }
  function kfmt(n) { return pvw(kfmtT(n)); }
  function addM(m, k) { var y = +m.slice(0, 4), mo = +m.slice(5, 7) - 1 + k; y += Math.floor(mo / 12); mo = ((mo % 12) + 12) % 12; return y + '-' + String(mo + 1).padStart(2, '0'); }
  function mName(m, short) { var i = +m.slice(5, 7) - 1; return short ? MSHORT[i] + " '" + m.slice(2, 4) : MONTHS[i] + ' ' + m.slice(0, 4); }
  function mOnly(m) { return MONTHS[+m.slice(5, 7) - 1]; }
  function dmy(iso) { return iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) : ''; }
  function dim(m) { return new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate(); }
  function sum(a, f) { return a.reduce(function (s, x) { return s + (f ? f(x) : x); }, 0); }
  function num(v) { var n = parseFloat(String(v).replace(/[^\d.\-]/g, '')); return isNaN(n) ? null : n; }
  function clean(d) { var c = String(d).replace(/^[\d\s\-\/\.\*#]+/, '').replace(/\s{2,}/g, ' ').trim(); return c || d; }
  function pctDelta(v, avg, higherBad, label) {
    if (avg == null || !avg) return '<span class="mute">אין ממוצע</span>';
    var p = Math.round((v - avg) / avg * 100);
    if (p === 0) return '<span class="mute">כמו ' + (label || 'הממוצע') + '</span>';
    var up = p > 0, bad = higherBad ? up : !up;
    return '<span class="delta ' + (bad ? 'bad' : 'good') + '">' + (up ? '▲' : '▼') + ' ' + Math.abs(p) + '%</span> <span class="mute">מול ' + (label || 'ממוצע') + '</span>';
  }
  var ICONS = {
    eom: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4M9 15l2 2 4-4"/>',
    strip: '<path d="M3 20h18M6 16v-5M11 16V6M16 16v-8"/>', credit: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h4"/>', pace: '<path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/>',
    cats: '<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>', fixed: '<path d="M4 9a7 7 0 0 1 12-3l3 3M20 15a7 7 0 0 1-12 3l-3-3"/><path d="M19 4v5h-5M5 20v-5h5"/>',
    six: '<path d="M4 20V12M9 20V8M14 20v-6M19 20V5"/>', ctl: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    notes: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>', tx: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    bk: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>', bt: '<path d="M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M11 6h10M11 12h10M11 18h10"/>',
    chk: '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4M9 15l2 2 4-4"/>', ev: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
    scen: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>', yk: '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4"/>',
    hm: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    tr: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>', mk: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
    mc: '<path d="M3 20h18"/><path d="M5 16l4-5 4 3 6-8"/>', mm: '<path d="M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1"/>', bills: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    ak: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 15h2"/>', al: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    ik: '<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/>', il: '<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/><path d="M9 12l2 2 4-4"/>',
    ins: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    rv: '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 2h6l1-2h5"/>', sub: '<path d="M4 9a7 7 0 0 1 12-3l3 3M20 15a7 7 0 0 1-12 3l-3-3"/><path d="M19 4v5h-5M5 20v-5h5"/>',
    gl: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6-6"/>', fund: '<path d="M4 19h16M6 16V9M10 16V6M14 16v-5M18 16V8"/>',
    hold: '<path d="M3 17l5-5 4 3 8-8"/><path d="M3 21h18"/>', fee: '<circle cx="12" cy="12" r="9"/><path d="M9 15l6-6M9.5 9.5h.01M14.5 14.5h.01"/>',
    nw: '<path d="M3 20h18"/><path d="M5 15l4-4 3 2 7-7"/>'
  };
  function icon(id) { return '<svg class="ic" viewBox="0 0 24 24">' + (ICONS[id] || ICONS.info) + '</svg>'; }
  function box(id, title, small, body, more, moreLbl) {
    return '<div class="card" id="c-' + id + '"><h2><span>' + icon(id) + title + '</span>' + (small ? '<small>' + small + '</small>' : '') + '</h2>' + body +
      (more ? '<details class="x" data-k="' + id + '"' + (S.open[id] ? ' open' : '') + '><summary><span class="lbl-c">' + (moreLbl || 'פירוט מלא') + '</span><span class="lbl-o">פחות</span></summary>' + more + '</details>' : '') + '</div>';
  }
  function row(name, amount, meta, attrs, barHtml) {
    return '<div class="row' + (attrs ? ' tap' : '') + '"' + (attrs || '') + '><span class="nm">' + name + '</span><span class="am">' + amount + '</span>' + (barHtml || '') + (meta ? '<span class="mt">' + meta + '</span>' : '') + '</div>';
  }
  function bulletBar(v, target, max, cls, fill) {
    var mx = max || Math.max(v, target || 0) * 1.1 || 1, over = target != null && v > target;
    var col = fill || (target == null ? 'var(--blue)' : stc(v, target) === 'bad' ? 'var(--critical)' : stc(v, target) === 'warnc' ? 'var(--warning)' : 'var(--blue)');
    return '<div class="bar ' + (cls || '') + '"><i style="width:' + Math.min(100, v / mx * 100) + '%;background:' + col + '"></i>' +
      (target != null ? '<b style="left:calc(' + Math.min(100, target / mx * 100) + '% - 1px)"></b>' : '') + '</div>';
  }
  // status by colour only: within target, up to 15% over, more than that
  function stc(v, target) {
    if (target == null) return '';
    if (target === 0) return v > 0.5 ? 'bad' : 'good';
    return v <= target + 0.5 ? 'good' : v <= target * 1.15 ? 'warnc' : 'bad';
  }
  function avgLine(vals) { var v = vals.filter(function (x) { return x != null; }); return v.length ? sum(v) / v.length : null; }
  function splitBar(a, aLbl, aCol, b, bLbl, bCol) {
    var t = (a + b) || 1;
    return '<div class="split"><div class="lg"><span><span class="dot" style="background:' + aCol + '"></span>' + aLbl + ' <b>' + fmt(a) + '</b> <span class="mute">' + Math.round(a / t * 100) + '%</span></span>' +
      '<span><span class="dot" style="background:' + bCol + '"></span>' + bLbl + ' <b>' + fmt(b) + '</b> <span class="mute">' + Math.round(b / t * 100) + '%</span></span></div>' +
      '<div class="seg"><div style="flex:' + (a || 0.0001) + ';background:' + aCol + '"></div><div style="flex:' + (b || 0.0001) + ';background:' + bCol + '"></div></div></div>';
  }
  function monthSelect(cur, attr, list, cls) {
    return '<select class="msel' + (cls ? ' ' + cls : '') + '" ' + attr + '>' + list.map(function (x) { return '<option value="' + x + '"' + (x === cur ? ' selected' : '') + '>' + mName(x) + '</option>'; }).join('') + '</select>';
  }


  // ---------- v4: display names, cards, category colours and icons ----------
  var AUTO_NAMES = [
    [/^חיוב מ-?ישראכרט/, 'תשלום כרטיס ישראכרט'], [/^ישראכרט-דיירקט/, 'ישראכרט, החזר'], [/^חיוב מ-?מקס/, 'תשלום כרטיס מקס'],
    [/^משכורת/, 'משכורת'], [/One(Plus)?S - (מנוי דמי|דמי מנוי)/, 'דמי מנוי One Zero'], [/^זיכוי דמי מנוי/, 'זיכוי דמי מנוי One Zero'],
    [/PayBox/i, 'PayBox'], [/ב(י)?טוח לאומי/, 'ביטוח לאומי'], [/מורכספית|כספית ני קניה\/מור/, 'קנייה בקרן מור כספית'],
    [/^מכירה\/איביאיכספית/, 'מכירה מקרן IBI כספית'], [/^קניה\/איביאיכספית/, 'קנייה בקרן IBI כספית'], [/דיסקונט כאל/, 'כאל (כרטיס ישן)'],
    [/מדיסקונט\/בן העברה/, 'העברה מחשבון דיסקונט'], [/מס ריבית/, 'מס על ריבית'], [/מס ני"עחיוב מס/, 'מס רווחי הון'],
    [/^הוראתקבע לחיסכון/, 'הוראת קבע לחיסכון'], [/מקופת חולים מאוח/, 'החזר ממאוחדת'], [/^מב הפועלים העברה/, 'העברה מבנק הפועלים'],
    [/הנייד\/לא מחיסכון\/הטלפון משיכה/, 'משיכה מחיסכון'], [/^הפקדת צק/, 'הפקדת צ׳ק']
  ];
  // v5: the card company sends at most 20 characters and the bank cuts too; the known ones, completed
  var FULL_NAMES = {
    'תאגיד הבריאות ליד המרכז ה': 'תאגיד הבריאות', 'סופר פארם מודיעין שמ': 'סופר-פארם מודיעין', 'קיי.אס.פי מודיעין מע': 'KSP מודיעין',
    'קופ"ח מאוחדת-בימ"ק ק': 'מאוחדת, בית מרקחת', 'מספרת אקספרס נחל זוה': 'מספרת אקספרס', 'מ.התחבורה-פנגו מוביט': 'פנגו מוביט',
    'נכסי אריאל-חניון מרכ': 'חניון נכסי אריאל', 'אי. פי. אי חניה ובקר': 'אי.פי.אי חניה ובקרה', 'סופר פארם קניון מודי': 'סופר-פארם קניון מודיעין',
    'שירה מרקט כפר האורני': 'שירה מרקט כפר האורנים', 'עברית חנות ספרים 20': 'עברית, חנות ספרים', 'גרובשטיין קום רות בע': 'גרובשטיין קום רות',
    'נ.ג מודיעין שיווק חו': 'נ.ג מודיעין שיווק', 'פיצה ביי צ\'אקרה מודי': 'פיצה ביי צ׳אקרה מודיעין', 'קורן מבנים ומערכות ב': 'קורן מבנים ומערכות',
    '1 - סופר נוחות בע"מ': 'סופר נוחות', 'כלים ועיצובים מודיעי': 'כלים ועיצובים מודיעין', 'פניני טבע אורגני בע"': 'פניני טבע אורגני',
    'רשת 4CHEF מוצרים וסד': '4CHEF', 'MIMO MAX SUBSCRIPTIO': 'MIMO MAX', 'GOOGLE STORYTEL AUDI': 'Storytel', 'GOOGLE COMPTIA A EXA': 'CompTIA A+',
    'שופרסל יש חסד בארות': 'שופרסל יש חסד', 'בסר סיטי- סנטרל פארק בע"מ': 'בסר סיטי סנטרל פארק', 'קופ"ח מאוחדת-בימ"ק': 'מאוחדת, בית מרקחת'
  };
  var BRANDS = [[/APPLE MUSIC/i, 'Apple Music'], [/ANTHROPIC|CLAUDE/i, 'Claude'], [/ASOS/i, 'ASOS'], [/ALIEXPRESS/i, 'AliExpress'], [/STORYTEL/i, 'Storytel'], [/^OBSIDIAN/i, 'Obsidian']];
  // the owner's own names and the bank's cut or joined names come from her profile (getData().me), never from the code
  function meData() { return (S.data && S.data.me) || {}; }
  function reEsc(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function isMe(s) { return (meData().names || []).some(function (n) { return n && String(s).indexOf(n) >= 0; }); }
  function fixNames(s) {
    s = String(s);
    (meData().fixes || []).forEach(function (f) { s = s.replace(new RegExp('(^|\\s)' + reEsc(f[0]) + '(?=\\s|$)', 'g'), '$1' + f[1]); });
    return s;
  }
  function untrim(d) {
    if (FULL_NAMES[d]) return FULL_NAMES[d];
    for (var i = 0; i < BRANDS.length; i++) if (BRANDS[i][0].test(d)) return BRANDS[i][1];
    var c = fixNames(d.replace(/\s+בע"?מ?"?$/, ''));
    // at the 20-character limit a last fragment of 1-2 letters is a cut word: drop it
    if (d.length >= 19) { var w = c.split(' '); if (w.length > 2 && w[w.length - 1].length <= 2 && !/^\d+$/.test(w[w.length - 1])) c = w.slice(0, -1).join(' '); }
    return c.replace(/[-\s]+$/, '');
  }
  function autoName(d) {
    d = String(d || '');
    for (var i = 0; i < AUTO_NAMES.length; i++) if (AUTO_NAMES[i][0].test(d)) return AUTO_NAMES[i][1];
    if (FULL_NAMES[d] || BRANDS.some(function (b) { return b[0].test(d); })) return untrim(d);
    var m = /^העברה מ- ?(.+?) ל- ?(.+)$/.exec(d);
    if (m) return isMe(m[2]) ? 'העברה מ' + fixNames(m[1]) : 'העברה ל' + m[2];
    m = /^העברה ?ל(.+)$/.exec(d); if (m) return 'העברה ל' + untrim(m[1].trim());
    m = /^העברה ?מ(.+)$/.exec(d); if (m) return 'העברה מ' + untrim(m[1].trim());
    return untrim(clean(d));
  }
  function nameKey(d) { return String(d || '').replace(/[\d\s\-.,"'\/()*#]+/g, ''); }
  function dispName(d) { return S.names[d] || (S.namesK && S.namesK[nameKey(d)]) || autoName(d); }
  function cardOf(id, source) { var m = /^(isracard|max)-(\d+)-/.exec(id || ''); return m ? source + ' ' + m[2] : source; }
  function isCard(r) { return /^(isracard|max)-/.test(r.id) || r.source === 'מקס' || r.source === 'ישראכרט'; }
  function byDateDesc(a, b) { return b.date < a.date ? -1 : b.date > a.date ? 1 : 0; }
  function counted(r) { return r.type === 'הוצאה' || r.type === 'הכנסה'; }
  var CI = {
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M3 4h2l2.4 11h11L21 8H6.3"/>',
    cross: '<path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    cup: '<path d="M4 8h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2M8 3v2M12 3v2"/>',
    shirt: '<path d="M8 3L3 7l3 3 2-1v12h8V9l2 1 3-3-5-4c-.8 1.8-2.3 3-4 3S8.8 4.8 8 3z"/>',
    screen: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    basket: '<path d="M4 9h16l-2 11H6z"/><path d="M9 9l3-5 3 5"/>',
    car: '<path d="M5 16v-5l2-5h10l2 5v5z"/><circle cx="8" cy="16" r="1.5"/><circle cx="16" cy="16" r="1.5"/>',
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    spark: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M3 9h18M12 9v11M12 9C10 5 7 5 7 7s5 2 5 2 5 0 5-2-3-2-5 2"/>',
    book: '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M5 18a2 2 0 0 1 2-2h12"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    arrow: '<path d="M4 12h15M14 7l5 5-5 5"/>',
    bank: '<path d="M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18"/>',
    tax: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    shield: '<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/>',
    q: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
    salary: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
    save: '<path d="M5 12a7 7 0 0 1 14 0v6H5z"/><path d="M9 9h6"/>',
    dot: '<circle cx="12" cy="12" r="3.5"/>'
  };
  // a fixed colour per main category (the 7 he spends on most, by 6 months), never by rank. The rest: grey, each with its own icon.
  var CATSTYLE = {
    'טיפול אישי': ['#e24d8b', 'heart'], 'קניות אונליין': ['#338ced', 'cart'], 'בריאות ופארם': ['#00a888', 'cross'], 'ספורט ופנאי': ['#0aac23', 'ball'],
    'מסעדות ובתי קפה': ['#e76624', 'cup'], 'ביגוד והנעלה': ['#9887ef', 'shirt'], 'מנויים ודיגיטל': ['#d28e05', 'screen'], 'לא מסווג': ['#fbb315', 'q'],
    'סופר ומכולת': [0, 'basket'], 'תחבורה וחניה': [0, 'car'], 'בית': [0, 'home'], 'טיפוח': [0, 'spark'], 'מתנות': [0, 'gift'], 'לימודים וספרים': [0, 'book'],
    'תחביבים ופנאי': [0, 'star'], 'אלקטרוניקה': [0, 'phone'], 'העברות לאחרים': [0, 'arrow'], 'העברות מאחרים': [0, 'arrow'], 'עמלות בנק': [0, 'bank'], 'מס': [0, 'tax'],
    'ביטוח ופיננסים': [0, 'shield'], 'טיפול רפואי': [0, 'cross'], 'משכורת': [0, 'salary'], 'ביטוח לאומי': [0, 'bank'], 'החזר קופת חולים': [0, 'cross'],
    'חיסכון ופיקדונות': [0, 'save'], 'קרן כספית / ני"ע': [0, 'save'], 'בין החשבונות שלי': [0, 'arrow'], 'כבר בגיליון מהכרטיס': [0, 'bank'],
    'אחר': [0, 'dot'], 'ריבית': [0, 'save'], 'כרטיס כאל (ישן)': [0, 'bank'], 'הכנסות': [0, 'salary'], 'החזרים': [0, 'arrow'], 'קנסות': [0, 'tax']
  };
  var CGREY = '#8a90ad';
  function catCol(c) { var x = CATSTYLE[c]; return x && x[0] ? x[0] : CGREY; }
  function catSvg(c, cls) { var x = CATSTYLE[c]; return '<svg class="' + (cls || 'ci') + '" viewBox="0 0 24 24">' + CI[x ? x[1] : 'dot'] + '</svg>'; }
  function catTag(c) { return '<span class="ct" style="color:' + catCol(c) + '">' + catSvg(c) + esc(c) + '</span>'; }
  function catAv(c, big) { var col = catCol(c); return '<span class="av' + (big ? ' lg' : '') + '" style="background:' + col + '22;color:' + col + '">' + catSvg(c, 'x') + '</span>'; }
  function segBar(parts, kind) {
    var t = sum(parts, function (p) { return p.v; }) || 1;
    return '<div class="split"><div class="lg">' + parts.map(function (p) {
      return '<span class="li" data-seg="' + kind + '|' + esc(p.k) + '"><span class="dot" style="background:' + p.col + '"></span><span class="lb">' + esc(p.label) + '</span><b>' + fmt(p.v) + '</b><span class="mute pc">' + Math.round(p.v / t * 100) + '%</span></span>'; }).join('') + '</div>' +
      '<div class="seg">' + parts.map(function (p) { return '<div data-seg="' + kind + '|' + esc(p.k) + '" style="flex:' + (p.v || 0.0001) + ';background:' + p.col + '"></div>'; }).join('') + '</div></div>';
  }
  var WD = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  function dayLabel(iso) {
    var d = daysTo(iso);
    if (d === 0) return 'היום'; if (d === -1) return 'אתמול';
    return 'יום ' + WD[new Date(iso + 'T12:00:00').getDay()] + ' ' + dmy(iso) + (iso.slice(0, 4) !== S.data.today.slice(0, 4) ? '/' + iso.slice(2, 4) : '');
  }
  function buzz(ms) { if (navigator.vibrate && !calm()) try { navigator.vibrate(ms); } catch (e) {} }
  function toast(t) { var el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.appendChild(el); setTimeout(function () { el.classList.add('bye'); }, 1900); setTimeout(function () { el.remove(); }, 2250); }
  // google.script.run calls in sequence; in the local preview they just succeed
  function gsRun(jobs, ok, fail) {
    if (!(window.google && google.script && google.script.run)) { setTimeout(function () { ok('preview-' + Date.now()); }, 150); return; }
    var i = 0, last = null, next = function (res) {
      if (i > 0) last = res;
      if (i >= jobs.length) return ok(last);
      var j = jobs[i++], g = google.script.run.withSuccessHandler(next).withFailureHandler(function (e) { fail(e && e.message || String(e)); });
      g[j[0]].apply(g, j.slice(1));
    };
    next();
  }

  // ---------- load ----------
  function load() {
    if (window.google && google.script && google.script.run) {
      google.script.run.withSuccessHandler(onData).withFailureHandler(function (e) {
        if (S.data) { // the kept data comes back on screen (a refresh has replaced it with the loading skeleton)
          S.refreshing = false; if (!INTRO.on) rerender(); stampSync(); toast(navigator.onLine === false ? 'אין חיבור לאינטרנט. מוצגים הנתונים האחרונים שנשמרו.' : 'לא הצלחתי לרענן. מוצגים הנתונים האחרונים שנשמרו.');
        } else document.getElementById('app').innerHTML = '<div class="loading">לא הצלחתי לטעון: ' + esc(e && e.message || e) + '</div>';
        if (INTRO.on) { INTRO.fail = true; if (INTRO.hold) INTRO.end(0); } // the entrance was waiting for this answer
      }).getData();
    } else init(window.__DATA__);
  }

  // data that lands while the entrance is still drawing waits for its last frame (at most 0.8s, and it would be covered until then anyway):
  // building the page is the heaviest thing this script does, and doing it mid-entrance would freeze the entrance and push it past its limit
  // The last answer is kept on the device (localStorage) and shown at once on the next open, while the fresh one loads.
  // KEPT is the text of the data now on screen: a fresh answer that is the same text changes nothing.
  var KEPT = null;
  function onData(d, kept) {
    if (!kept) {
      var js = null; try { js = JSON.stringify(d); localStorage.setItem('hk_data', js); } catch (e) {}
      S.refreshing = false;
      if (js && js === KEPT && S.data) { stampSync(); return; }
      KEPT = js;
    }
    if (INTRO.on) { INTRO.data = d; if (INTRO.hold) INTRO.end(0); }
    else if (S.data && !kept) { var y = window.scrollY; init(d); window.scrollTo(0, y); }
    else init(d);
  }
  function loadKept() {
    var raw = null, d = null; try { raw = localStorage.getItem('hk_data'); d = raw && JSON.parse(raw); } catch (e) {}
    if (!d || !d.rows || !d.today) return;
    KEPT = raw; S.refreshing = true; onData(d, true);
  }
  function stampSync() { var el = document.querySelector('#app .stamp'); if (el && S.data) el.innerHTML = stampLine(); }
  function init(d) {
    var toIso = function (v) { var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(v || ''); return m ? m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0') : String(v || '').slice(0, 10); };
    (d.fresh || []).forEach(function (f) { f.last = toIso(f.last); });
    S.names = {}; S.namesK = {}; (d.names || []).forEach(function (n) { if (n[0] && n[1]) { S.names[n[0]] = n[1]; S.namesK[nameKey(n[0])] = n[1]; } });
    var R = d.rows.map(function (r) { return { date: toIso(r[0]), month: r[1], source: r[2], desc: r[3], name: dispName(r[3]), amt: r[4], type: r[5], cat: r[6], fixed: (r[7] === 'כן' || FIXCAT[r[6]] === 1) && !NOFIX[r[6]] && !r[13], note: r[8],
      id: r[9] || ('row-' + r[0] + '-' + r[3] + '-' + r[4]), tags: r[10] || '', card: cardOf(r[9], r[2]), parent: r[11] || '', bill: toIso(r[12]) || toIso(r[0]), inst: instOf(r[13]), buy: r[14] || '' }; });
    var months = Array.from(new Set(R.map(function (r) { return r.month; }))).sort();
    // a new sheet has no rows yet: the current month stands in, so every tab has a month to show (empty, not broken)
    if (!months.length) months.push(String(d.today || new Date().toISOString()).slice(0, 7));
    var bankDates = R.filter(function (r) { return isBank(r.source); }).map(function (r) { return r.date; }).sort();
    var bankFirst = bankDates[0] || null;
    var bankFull = bankFirst ? (bankFirst.slice(8, 10) === '01' ? bankFirst.slice(0, 7) : addM(bankFirst.slice(0, 7), 1)) : null;
    // goals tab: [type, name, month, amount, note]
    var G = { cats: {}, catNote: {}, learned: {}, mode: {}, events: [], scen: [], saveGoal: null, goals: [] };
    (d.goals || []).forEach(function (g) {
      var a = num(g[3]);
      if (g[0] === 'קטגוריה' && g[1]) { G.cats[g[1]] = a == null ? null : a; G.catNote[g[1]] = g[4] || ''; G.learned[g[1]] = num(g[5]); G.mode[g[1]] = g[6] || ''; }
      else if (g[0] === 'אירוע' && g[1]) G.events.push({ name: g[1], month: String(g[2]).slice(0, 7), amt: a || 0, note: g[4] || '' });
      else if (g[0] === 'תרחיש' && g[1]) G.scen.push({ name: g[1], amt: a || 0, note: g[4] || '' });
      else if (g[0] === 'חיסכון') G.saveGoal = a;
      else if (g[0] === 'יעד' && g[1]) G.goals.push({ name: g[1], month: String(g[2]).slice(0, 7), amt: a || 0, track: g[4] || '' });
    });
    // assets: [date, product, group, company, value, counted, fee, ytd, note]
    var A = (d.assets || []).map(function (a) { return { date: String(a[0]).slice(0, 10), name: a[1], group: a[2], company: a[3], v: num(a[4]) || 0, counted: a[5] !== 'לא', fee: a[6], ytd: num(a[7]), note: a[8] }; });
    // insurance: [cover, company, category, amount, monthly cost, start, end, status, note]
    var I = (d.ins || []).map(function (a) { return { name: a[0], company: a[1], cat: a[2], cover: a[3], cost: num(a[4]) || 0, start: String(a[5]).slice(0, 10), end: String(a[6]).slice(0, 10), status: a[7], note: a[8] }; });
    // insights tab (the learning system's reports): [date, type, title, detail, tx id, his answer]
    var INS = (d.insights || []).filter(function (x) { return x[0] && x[2]; }).map(function (x) { return { date: toIso(String(x[0])), type: x[1], title: x[2], text: x[3], id: x[4], ans: x[5] }; });
    // v4: subscriptions decisions, Excellence holdings, the money-market fund
    var SUBS = {}; (d.subs || []).forEach(function (x) { if (x[0]) SUBS[x[0]] = { status: x[1], amt: num(x[2]) }; });
    var H = (d.hold || []).map(function (h) { return { date: String(h[0]).slice(0, 10), name: h[1], no: h[2], qty: num(h[3]), px: num(h[4]), v: num(h[5]) || 0, vc: num(h[6]), day: num(h[7]), cost: num(h[8]), chg: num(h[9]), pl: num(h[10]), share: num(h[11]), frozen: h[12] === 'כן' }; });
    var F = { info: {}, months: [], prices: [] };
    (d.fund || []).forEach(function (r) {
      if (r[0] === 'פרט') F.info[r[1]] = r[2];
      else if (r[0] === 'חודש') F.months.push({ m: String(r[1]).slice(0, 7), p: num(r[2]), ret: num(r[3]) });
      else if (r[0] === 'מחיר') F.prices.push({ d: String(r[1]).slice(0, 10), p: num(r[2]) });
    });
    F.months.sort(function (a, b) { return a.m < b.m ? -1 : 1; }); F.prices.sort(function (a, b) { return a.d < b.d ? -1 : 1; });
    var built = (d.fresh || []).filter(function (f) { return f.source === 'הטבלה המאוחדת'; })[0];
    S.data = { ACC: d.accounts || [], INS: INS, R: R, months: months, fresh: d.fresh || [], today: d.today, bankFirst: bankFirst, bankFull: bankFull, bankLast: bankDates[bankDates.length - 1] || null, G: G, A: A, I: I,
      subs: SUBS, H: H, F: F, CR: (d.credit || []).filter(function (r) { return r[1]; }), ruleCats: d.ruleCats || [], built: built ? String(built.ok) : '' };
    loadSeen();
    S.month = S.month && months.indexOf(S.month) >= 0 ? S.month : months[months.length - 1];
    loadLibs();
    render();
  }

  // ---------- numbers (same definitions as the sheet's "לוח" tab) ----------
  function rowsOf(m, type) { return S.data.R.filter(function (r) { return r.month === m && (!type || r.type === type); }); }
  function inc(m) { return sum(rowsOf(m, 'הכנסה'), function (r) { return r.amt; }); }
  function exp(m) { return -sum(rowsOf(m, 'הוצאה'), function (r) { return r.amt; }); }
  function prev6(m) { var out = []; for (var k = 1; k <= 6; k++) { var p = addM(m, -k); if (p >= S.data.months[0]) out.push(p); } return out; }
  function avgExp(m) { var p = prev6(m); return p.length ? sum(p, exp) / p.length : null; }
  // v6: the monthly allowance (ביטוח לאומי, above 1,000 ₪) not in yet this month: the last one paid
  function niExpected(m) {
    function ni(mm) { return rowsOf(mm, 'הכנסה').filter(function (r) { return r.cat === 'ביטוח לאומי' && r.amt > 1000; }); }
    if (ni(m).length) return 0;
    var ms = S.data.months.filter(function (x) { return x < m; }).sort().reverse();
    for (var i = 0; i < ms.length && i < 3; i++) { var a = ni(ms[i]); if (a.length) return Math.max.apply(null, a.map(function (r) { return r.amt; })); }
    return 0;
  }
  function incKnown(m) { return S.data.bankFull && m >= S.data.bankFull; }
  function avgInc(m) { var p = prev6(m).filter(incKnown); return p.length ? { v: sum(p, inc) / p.length, n: p.length } : null; }
  function catExp(m, c) { return -sum(rowsOf(m, 'הוצאה').filter(function (r) { return r.cat === c; }), function (r) { return r.amt; }); }
  function byCat(m) { var o = {}; rowsOf(m, 'הוצאה').forEach(function (r) { o[r.cat] = (o[r.cat] || 0) - r.amt; }); return o; }
  function paceAvg(m, day) { var p = prev6(m); if (!p.length) return null; return sum(S.data.R.filter(function (r) { return p.indexOf(r.month) >= 0 && r.type === 'הוצאה' && +r.date.slice(8, 10) <= day; }), function (r) { return -r.amt; }) / p.length; }
  function budgetOf(m) {
    var G = S.data.G, base = sum(Object.keys(G.cats), function (c) { return G.cats[c] || 0; });
    var ev = G.events.filter(function (e) { return e.month === m; });
    var sc = S.scen ? sum(G.scen, function (x) { return x.amt; }) : 0;
    return { base: base, events: ev, ev: sum(ev, function (e) { return e.amt; }), scen: sc, total: base + sum(ev, function (e) { return e.amt; }) + sc, has: Object.keys(G.cats).length > 0 };
  }
  function internal(m) {
    // money moved to savings / investments (positive = moved out of the current account)
    return -sum(rowsOf(m, 'פנימי').filter(function (r) { return /חיסכון|קרן כספית|ני"ע|פיקדון/.test(r.cat); }), function (r) { return r.amt; });
  }
  function cur() { return S.data.today.slice(0, 7); }

  // ---------- render ----------
  function render() {
    charts.forEach(function (c) { c.destroy(); }); charts = [];
    var html = '', failed = null;
    try {
      if (S.tab === 'month') html = tabMonth();
      else if (S.tab === 'budget') html = tabBudget();
      else if (S.tab === 'year') html = tabYear();
      else if (S.tab === 'macro') html = tabMacro();
      else html = tabAssets();
    } catch (e) { failed = e; html = tabError(e); }
    stopMotion();
    document.getElementById('app').innerHTML = html;
    document.body.classList.toggle('priv', !!S.priv);
    navSync(true);
    try { bind(); } catch (e) { if (!failed) { failed = e; document.getElementById('app').insertAdjacentHTML('afterbegin', tabError(e)); } }
    if (failed && window.console) console.error('render', S.tab, failed);
    if (shownTab && shownTab !== S.tab) tabIn(shownTab, S.tab);
    else if (shownTab && shownMonth && shownMonth !== S.month) monthIn(shownMonth, S.month);
    shownTab = S.tab; shownMonth = S.month;
    // after the caller has put the scroll where it wants it, and still before the next paint
    var tk = ++renderTick; Promise.resolve().then(function () { if (tk === renderTick) reveal(); });
  }

  // what a tab shows when building it failed: the message, so a screenshot says what broke
  function tabError(e) {
    return '<div class="card" id="c-err"><h2><span>משהו בלשונית הזו לא נטען</span></h2>' +
      '<div class="empty">שאר הלשוניות עובדות. אפשר לרענן (משיכה למטה) או לעבור ללשונית אחרת. אם זה חוזר, צלמי מסך ושלחי למי שהתקין לך את המערכת.</div>' +
      '<div class="foot" dir="ltr" style="text-align:left">' + esc(String(e && e.message || e).slice(0, 200)) + '</div></div>';
  }
  function header(title, sub, monthChips) {
    var D = S.data, stale = D.fresh.filter(function (f) { return f.status.indexOf('⚠') >= 0; });
    var h = '<header><div><h1>' + title + '</h1><div class="sub">' + sub + '</div></div><div class="hbtns">' +
      '<button class="ibtn" data-act="priv" aria-pressed="' + (S.priv ? 'true' : 'false') + '" aria-label="' + (S.priv ? 'הצגת סכומים' : 'הסתרת סכומים') + '"><svg viewBox="0 0 24 24">' +
        (S.priv ? '<path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 9 6 9 6a15 15 0 0 1-2.6 3.2M6.6 6.6C4.3 8.1 3 12 3 12s4 6 9 6c1.6 0 3-.4 4.3-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2"/>' : '<path d="M3 12s4-6 9-6 9 6 9 6-4 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.6"/>') + '</svg></button>' +
      '<button class="ibtn' + (stale.length ? ' warn' : '') + '" data-act="fresh">' + (stale.length ? stale.length + ' לא עודכנו' : '✓ מעודכן') + '</button>' +
      '<button class="ibtn" data-act="refresh" aria-label="רענון"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 0 0-14.3-4.6L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.6L20 16M20 20v-4h-4"/></svg></button></div></header>' +
      '<div class="stamp">' + stampLine() + '</div>';
    // the moving-out scenario is a what-if: while it is on, every tab says so, and the real numbers stay as they are
    var scT = S.scen ? sum(D.G.scen, function (x) { return x.amt; }) : 0;
    if (scT > 0) h += '<div class="note warn" data-tabgo="budget" data-scroll="c-scen" style="cursor:pointer">תרחיש מעבר דירה פעיל: <b class="num pv">+' + ils(scT) + '</b> בחודש נוספו לתקציב ולתחזיות. המספרים בפועל לא משתנים. <span class="mute">לחיצה לכיבוי</span></div>';
    if (monthChips) h += monthSelect(S.month, 'data-msel', D.months.slice().reverse());
    return h;
  }

  // ===== tab: החודש =====
  function tabMonth() {
    var D = S.data, m = S.month, isCur = m === cur();
    var I = inc(m), E = exp(m), N = I - E, aE = avgExp(m), aI = avgInc(m);
    var incPartial = isCur && D.bankLast && D.bankLast < D.today;
    var niX = isCur ? niExpected(m) : 0, withNI = S.withNI && niX > 0;
    if (withNI) { I += niX; N = I - E; }
    var h = header('הכסף שלי', mName(m) + (isCur ? ' · נכון ל-' + dmy(D.today) : ''), true);
    if (!D.R.length) return h + firstDay();

    // 1. strip
    var mE = rowsOf(m, 'הוצאה');
    var F = -sum(mE.filter(function (r) { return r.fixed; }), function (r) { return r.amt; });
    var incBy = {}; rowsOf(m, 'הכנסה').forEach(function (r) { incBy[r.cat] = (incBy[r.cat] || 0) + r.amt; });
    var cardE = -sum(mE.filter(function (r) { return !isBank(r.source); }), function (r) { return r.amt; });
    var avgN = aI && aE != null ? aI.v - aE : null;
    var strip = '<div class="strip">' +
      '<div' + (niX ? ' data-act="ni" style="cursor:pointer"' : '') + '><div class="l">הכנסות' + (niX ? ' <span class="nisw' + (withNI ? ' on' : '') + '"></span>' : '') + '</div><div class="v num">' + (incKnown(m) || withNI ? fmt(I) : '—') + '</div><div class="d">' +
        (withNI ? '<span class="pv">כולל קצבה צפויה ' + fmt(niX) + '</span>' : niX ? '<span class="mute">לחיצה: עם הקצבה</span>' : incKnown(m) && !incPartial && aI ? pctDelta(I, aI.v, false) : incPartial ? '<span class="warnc">חלקי</span>' : '&nbsp;') + '</div></div>' +
      '<div><div class="l">הוצאות</div><div class="v num">' + fmt(E) + '</div><div class="d">' + (!isCur ? pctDelta(E, aE, true) : '<span class="mute">ממוצע ' + (aE != null ? fmt(aE) : '—') + '</span>') + '</div></div>' +
      '<div><div class="l">נטו</div><div class="v num ' + (N < 0 ? 'bad' : '') + '">' + (incKnown(m) ? sfmt(N) : '—') + '</div><div class="d">' + (avgN != null ? '<span class="mute">ממוצע ' + sfmt(avgN) + '</span>' : '&nbsp;') + '</div></div></div>';
    var scM = budgetOf(m).scen;
    if (scM > 0 && incKnown(m)) strip += '<div class="note warn" style="margin-top:8px">אחרי מעבר דירה הנטו של ' + mOnly(m) + ' היה <b class="num pv' + (N - scM < 0 ? ' bad' : '') + '">' + sfmt(N - scM) + '</b> במקום ' + sfmt(N) + '.</div>';
    var stripMore = '<div class="foot" style="margin:2px 0 4px">הכנסות לפי מקור</div>' +
      (Object.keys(incBy).length ? Object.keys(incBy).sort(function (a, b) { return incBy[b] - incBy[a]; }).map(function (k) { return row(esc(k), ils(incBy[k])); }).join('') : '<div class="empty">אין הכנסות רשומות.</div>') +
      '<div class="foot" style="margin:10px 0 0">ההוצאות (' + ils(E) + ') לפי סוג · לחיצה לפירוט</div>' + segBar([{ k: 'fixed', label: 'קבועות', v: F, col: 'var(--violet)' }, { k: 'var', label: 'משתנות', v: E - F, col: 'var(--blue)' }], 'fx') +
      '<div class="foot" style="margin:4px 0 0">ההוצאות לפי אמצעי תשלום · לחיצה לפירוט</div>' + segBar(payParts(m), 'pay') +
      (internal(m) ? row('הועבר לחיסכון והשקעות (נטו)', sils(internal(m)), 'לא נספר כהוצאה') : '') +
      '<div class="foot">ממוצעים: 6 החודשים שלפני ' + mOnly(m) + '. הכנסות ' + (aI ? fmt(aI.v) + ' (' + aI.n + ' חודשים)' : '—') + ', הוצאות ' + (aE != null ? fmt(aE) : '—') + '.' +
      (incPartial ? ' העו"ש עודכן עד ' + dmy(D.bankLast) + ', אז ההכנסות חלקיות.' : '') +
      (niX ? ' קצבת ביטוח לאומי לא נכנסה עדיין החודש. לחיצה על "הכנסות" מציגה את החודש כאילו נכנסה, לפי הסכום האחרון (' + fmt(niX) + ').' : '') + '</div>';
    h += box('strip', 'סיכום ' + (isCur ? 'החודש' : mOnly(m)), null, strip, stripMore);

    // 2. pace (current month) or result vs average (past month)
    var B = budgetOf(m);
    if (isCur && aE != null) {
      var day = +D.today.slice(8, 10), pa = paceAvg(m, day), mx = Math.max(aE, E, B.has ? B.total : 0) * 1.06;
      var paceBody = '<div style="display:flex;justify-content:space-between;align-items:baseline"><span><b class="num" style="font-size:19px">' + fmt(E) + '</b> <span class="mute">הוצאת עד ה-' + day + '</span></span>' +
        '<span class="' + (E > pa ? 'bad' : 'good') + '" style="font-size:12.5px;font-weight:600">' + (E > pa ? '▲ ' + fmt(E - pa) + ' מעל הקצב' : '▼ ' + fmt(pa - E) + ' מתחת לקצב') + '</span></div>' +
        '<div class="bar big"><i style="width:' + (E / mx * 100) + '%;background:' + (E > pa ? 'var(--orange)' : 'var(--blue)') + '"></i>' +
        '<b title="חודש ממוצע עד היום" style="left:' + (pa / mx * 100) + '%"></b><b style="left:' + (aE / mx * 100) + '%;background:var(--text-3)"></b></div>' +
        '<div class="legend"><span><i class="mk" style="background:var(--text)"></i>ממוצע עד היום <b class="num">' + fmt(pa) + '</b></span><span><i class="mk" style="background:var(--text-3)"></i>חודש ממוצע שלם <b class="num">' + fmt(aE) + '</b></span></div>' +
        (function () { var fc = E + Math.max(0, aE - pa) + B.scen; return '<div class="note' + (B.has && fc > B.total ? ' warn' : '') + '" style="margin-top:8px">צפי לסוף החודש: <b class="num pv">כ-' + ils(fc) + '</b>' +
          (B.has ? ' · התקציב ' + fmt(B.total) + (fc > B.total ? ', <span class="warnc">צפויה חריגה של ' + fmt(fc - B.total) + '</span>' : ', <span class="good">בתוך התקציב</span>') : '') +
          '<div class="foot" style="margin-top:2px">מה שיצא עד היום, ועוד מה שחודש ממוצע מוציא מהיום עד סוף החודש' + (B.scen ? ', ועוד ' + ils(B.scen) + ' של תרחיש מעבר הדירה' : '') + '.</div></div>'; })();
      h += box('pace', 'קצב החודש', 'מול 6 חודשים', paceBody, '<div class="chart"><canvas id="ch-pace"></canvas></div><div class="foot">הוצאה מצטברת לפי יום בחודש: החודש מול חודש ממוצע.</div>', 'גרף יומי');
    }

    // 2a. where the current account should stand when the month ends
    if (isCur) h += eomCard(m) + billCard() + instCard();

    // 2b. review inbox: new since he last looked, and anything not classified
    if (isCur) h += reviewCard();

    // 3. categories vs budget
    var bc = byCat(m), G = D.G;
    var cats = Object.keys(bc).filter(function (c) { return bc[c] > 0.5; }).sort(function (a, b) { return bc[b] - bc[a]; });
    var catRow = function (c) {
      var t = tgt(c, m), ro = S.roll && t != null && G.cats[c] > 0 ? t - G.cats[c] : 0;
      return row(catTag(c),
        '<span class="' + stc(bc[c], t) + '">' + fmt(bc[c]) + '</span>' + (t != null ? ' <span class="mute" style="font-weight:400">/ ' + fmt(t) + '</span>' : ''),
        ro ? '<span class="mute">כולל ' + (ro > 0 ? 'יתרה של ' + fmt(ro) + ' מהחודש הקודם' : 'קיזוז חריגה של ' + fmt(-ro) + ' מהחודש הקודם') + '</span>' : null, ' data-cat="' + esc(c) + '"', bulletBar(bc[c], t, null, '', catCol(c)));
    };
    var catBody = cats.length ? cats.slice(0, 5).map(catRow).join('') : '<div class="empty">אין הוצאות בחודש הזה.</div>';
    var catMore = cats.length > 5 ? cats.slice(5).map(catRow).join('') : '';
    h += box('cats', 'לאן הלך הכסף', B.has ? 'מול היעד · לחיצה: גרף 12 חודשים' : 'לחיצה לפירוט', catBody, catMore, 'עוד ' + Math.max(0, cats.length - 5) + ' קטגוריות');

    // 4. fixed: expected but not yet charged (current month) / charged
    var fixedNow = {}; mE.filter(function (r) { return r.fixed; }).forEach(function (r) { fixedNow[r.desc] = (fixedNow[r.desc] || 0) - r.amt; });
    var expect = isCur ? fixedDue(m) : [];
    var fi = Object.keys(fixedNow).filter(function (k) { return fixedNow[k] > 0.5; }).sort(function (a, b) { return fixedNow[b] - fixedNow[a]; });
    var fixBody = (isCur ? (expect.length ? expect.map(function (o) { return row(esc(o.name), '≈ ' + ils(o.last), 'ירד בחודש שעבר ב-' + dmy(o.date).slice(0, 2)); }).join('') +
      '<div class="foot">צפוי לרדת עוד ' + ils(sum(expect, function (o) { return o.last; })) + '.</div>' : '<div class="empty">כל החיובים הקבועים כבר ירדו החודש.</div>') : '');
    var fixMore = fi.length ? '<div class="foot" style="margin:2px 0 4px">ירדו ' + (isCur ? 'החודש' : 'ב' + mOnly(m)) + ' (' + ils(F) + ')</div>' + fi.map(function (k) { return row(esc(clean(k)), ils(fixedNow[k])); }).join('') : '<div class="empty">אין חיובים קבועים בחודש הזה.</div>';
    h += isCur ? box('fixed', 'קבועים שעוד צפויים', expect.length ? expect.length + ' חיובים' : '', fixBody, fixMore, 'מה כבר ירד')
      : box('fixed', 'חיובים קבועים', ils(F), fixMore.replace(/^<div class="foot"[^>]*>[^<]*<\/div>/, ''), '');

    // 5. six months net
    h += box('six', '6 חודשים', 'נטו לפי חודש · הקו: ממוצע', '<div class="chart"><canvas id="ch-six"></canvas></div>',
      sixTable(m), 'הטבלה');

    // 6. budget control (low on the page, by his choice)
    if (B.has) {
      var left = B.total - E;
      var bBody = '<div class="strip"><div><div class="l">תקציב החודש</div><div class="v num">' + fmt(B.total) + '</div><div class="d">' + (B.ev ? 'כולל ' + esc(B.events.map(function (e) { return e.name; }).join(', ')) : 'בסיס') + '</div></div>' +
        '<div><div class="l">יצא</div><div class="v num">' + fmt(E) + '</div><div class="d">' + Math.round(E / (B.total || 1) * 100) + '% מהתקציב</div></div>' +
        '<div><div class="l">' + (left >= 0 ? 'נשאר' : 'חריגה') + '</div><div class="v num ' + (left < 0 ? 'bad' : '') + '">' + fmt(Math.abs(left)) + '</div><div class="d">' + (isCur && left > 0 ? '≈ ' + fmt(left / Math.max(1, dim(m) - +D.today.slice(8, 10) + 1)) + ' ליום' : '&nbsp;') + '</div></div></div>' +
        bulletBar(E, B.total, Math.max(E, B.total) * 1.05, 'big');
      h += box('ctl', 'בקרת תקציב', S.scen ? 'כולל תרחיש מעבר דירה' : '', bBody, '');
    }

    // 7. notes
    var notes = [];
    D.fresh.forEach(function (f) { if (f.status.indexOf('⚠') >= 0) notes.push('<div class="note warn"><b>' + esc(f.source) + '</b> לא עודכן ' + f.days + ' ימים. ' + esc(f.detail) + '</div>'); });
    var unc = mE.filter(function (r) { return r.cat === 'לא מסווג'; });
    if (unc.length) notes.push('<div class="note warn">' + (unc.length === 1 ? 'תנועה אחת לא מסווגת' : unc.length + ' תנועות לא מסווגות') + ' (' + ils(-sum(unc, function (r) { return r.amt; })) + '). <a href="#" data-act="unc" style="color:var(--blue)">לסיווג</a></div>');
    var expiring = D.I.filter(function (x) { return x.end && x.status === 'פעיל' && daysTo(x.end) >= 0 && daysTo(x.end) <= 30; });
    expiring.forEach(function (x) { notes.push('<div class="note warn"><b>' + esc(x.name) + '</b> מסתיים ב-' + dmy(x.end) + ' (עוד ' + daysTo(x.end) + ' ימים).</div>'); });
    var lastIns = D.INS.length ? D.INS.map(function (x) { return x.date; }).sort().pop() : null;
    if (lastIns && daysTo(lastIns) >= -4) notes.push('<div class="note">דוח תובנות חדש מ-' + dmy(lastIns) + '. <a href="#" data-tabgo="budget" data-scroll="c-ins" style="color:var(--blue)">לדוח</a></div>');
    if (notes.length) h += box('notes', 'שים לב', '', notes.join(''), '');

    // 8. recent transactions
    var all = rowsOf(m).slice().sort(byDateDesc);
    h += box('tx', 'תנועות אחרונות', all.length + ' ב' + mOnly(m) + ' · לחיצה לפרטים', (all.length ? dayGroups(all.slice(0, 10)) + '<button class="btn" data-act="alltx">כל התנועות, עם חיפוש וסינון</button>' : '<div class="empty">אין תנועות.</div>') +
      '<button class="btn" data-act="manual">+ הוספת תנועה ידנית (מזומן, חשבון אחר)</button>', '');
    return h;
  }
  // a brand-new sheet, before the first nightly run and before any manual entry: one calm card instead of empty sums and charts
  function firstDay() {
    var D = S.data, warn = D.fresh.filter(function (f) { return f.status.indexOf('⚠') >= 0; });
    return box('first', 'עוד אין כאן תנועות', '', '<div class="empty">התנועות מהבנק ומהכרטיסים יופיעו כאן אחרי המשיכה הלילית הראשונה. מאותו רגע כל הלשוניות מתמלאות לבד.</div>' +
      '<div class="foot">בינתיים אפשר להוסיף תנועה ידנית: מזומן, או תשלום מחשבון שלא במעקב.</div>' +
      warn.map(function (f) { return '<div class="note warn" style="margin-top:8px"><b>' + esc(f.source) + '</b> ' + esc(f.detail || 'לא עודכן') + '</div>'; }).join('') +
      '<button class="btn" data-act="manual">+ הוספת תנועה ידנית</button>', '');
  }
  // the same, for the tabs that are built from the transactions
  function noRows() { return box('norows', 'עוד אין נתונים', '', '<div class="empty">הלשונית הזו נבנית מהתנועות. היא תתמלא אחרי המשיכה הלילית הראשונה, או אחרי שתוסיפי תנועה ידנית בלשונית "החודש".</div>', ''); }

  // ---------- data model v2: installments, cards billed once a month, several bank accounts ----------
  function instOf(v) { var m = /^(\d+)\/(\d+)$/.exec(String(v || '')); return m ? { n: +m[1], of: +m[2] } : null; }
  // the profile's card a row belongs to (by the company and last digits in its id), or null
  function cardAcc(r) {
    var m = /^([a-zA-Z]+)-(\d+)-/.exec(r.id || ''); if (!m) return null;
    var same = S.data.ACC.filter(function (a) { return a.kind === 'card' && a.company === m[1]; });
    return same.filter(function (a) { return String(a.last4) === m[2]; })[0] || (same.length === 1 ? same[0] : null);
  }
  function isMonthly(a) { return !!a && a.billing === 'monthly' && +a.billingDay >= 1; }
  function bankAccs() { return S.data.ACC.filter(function (a) { return a.kind === 'bank'; }); }
  function bankName(id) { var b = bankAccs().filter(function (x) { return x.id === id; })[0]; return b ? b.source : ''; }
  // the current-account balances the forecast stands on: one account as always, or every account when the profile has several
  function bankBalances() {
    var L = latestAssets().filter(function (x) { return x.name === 'עובר ושב'; }), B = bankAccs();
    if (B.length < 2) { var one = L.filter(function (x) { return x.company === 'One Zero'; })[0] || (B.length ? L[0] : null); return one ? [{ a: one, acc: B[0] || null }] : []; }
    return L.map(function (x) { return { a: x, acc: B.filter(function (b) { return String(b.source).indexOf(x.company) >= 0; })[0] || null }; });
  }
  // what was bought on cards billed once a month and has not come out of the bank yet: one entry per card and billing date.
  // "Not yet" is measured against the date of the paying account's balance, so a bill the balance already holds is not taken twice.
  function cardBills() {
    var D = S.data, by = {}, bal = {};
    if (!D.ACC.some(function (a) { return a.kind === 'card' && isMonthly(a); })) return [];
    bankBalances().forEach(function (b) { if (b.acc) bal[b.acc.id] = b.a.date; });
    D.R.forEach(function (r) {
      if (isBank(r.source)) return;
      var c = cardAcc(r); if (!isMonthly(c) || r.bill <= (bal[c.paidFrom] || D.today)) return;
      var k = c.id + '|' + r.bill, o = by[k] || (by[k] = { card: c, name: c.source + (c.last4 ? ' ' + c.last4 : ''), date: r.bill, amt: 0, n: 0 });
      o.amt -= r.amt; o.n++;
    });
    return Object.keys(by).map(function (k) { return by[k]; }).filter(function (o) { return o.amt > 0.5; })
      .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : b.amt - a.amt; });
  }
  // the card "החיוב הבא": per card, what has built up for its next billing day, and the account it comes out of
  function billCard() {
    var L = cardBills(); if (!L.length) return '';
    var first = {}, next = [], later = 0, run = {}, short = {};
    bankBalances().forEach(function (b) { if (b.acc) run[b.acc.id] = b.a.v; });
    L.forEach(function (o) {
      var acc = o.card.paidFrom;
      if (run[acc] != null) { if (run[acc] < o.amt) short[o.card.id + '|' + o.date] = run[acc]; run[acc] -= o.amt; }
      if (!first[o.card.id]) { first[o.card.id] = 1; next.push(o); } else later += o.amt;
    });
    var body = next.map(function (o) {
      var from = bankName(o.card.paidFrom), low = short[o.card.id + '|' + o.date];
      return row(esc(o.name), ils(o.amt), 'ב-' + dmy(o.date) + (from ? ' · יורד מ' + esc(from) : '') + ' · ' + (o.n === 1 ? 'עסקה אחת' : o.n + ' עסקאות')) +
        (low != null ? '<div class="note warn">היתרה הצפויה ב' + esc(from) + ' ביום החיוב (' + sils(low) + ') נמוכה מהחיוב.</div>' : '');
    }).join('') + (next.length > 1 ? row('<b>סך הכל</b>', ils(sum(next, function (o) { return o.amt; }))) : '');
    return box('bill', 'החיוב הבא', 'כרטיסים בחיוב חודשי', body + '<div class="foot">מה שכבר נקנה ועוד לא ירד מהבנק, לפי יום החיוב של כל כרטיס.' +
      (later > 0.5 ? ' לחיובים שאחריו כבר נצברו ' + ils(later) + '.' : '') + ' קניות מופיעות אחרי שנסגרו בחברת האשראי, בדרך כלל תוך יום עד שלושה.</div>', '');
  }
  // purchases in installments that still have payments ahead (by the purchase id the nightly build gives every payment of one purchase)
  function openBuys() {
    var D = S.data, by = {};
    D.R.forEach(function (r) { if (r.inst && r.buy) (by[r.buy] || (by[r.buy] = [])).push(r); });
    return Object.keys(by).map(function (k) {
      var L = by[k], b = L[0], of = b.inst.of, byN = {}, done = L.filter(function (r) { return r.date <= D.today; });
      L.forEach(function (r) { byN[r.inst.n] = (byN[r.inst.n] || 0) - r.amt; });
      var ns = Object.keys(byN).map(Number), paid = done.length ? Math.max.apply(null, done.map(function (r) { return r.inst.n; })) : Math.min.apply(null, ns) - 1;
      var per = byN[Math.max.apply(null, ns)], monthOf = function (n) { return addM(b.month, n - b.inst.n); };
      return { name: b.name, of: of, paid: paid, left: of - paid, per: per, total: (of - paid) * per, next: monthOf(paid + 1), end: monthOf(of), has: byN, monthly: isMonthly(cardAcc(b)),
        date: (done.sort(byDateDesc)[0] || b).date };
    }).filter(function (o) { return o.left > 0 && o.per > 0; }).sort(function (a, b) { return b.total - a.total; });
  }
  // the card "תשלומים פתוחים"
  function instCard() {
    var L = openBuys(); if (!L.length) return '';
    var t = sum(L, function (o) { return o.total; }), nm = addM(cur(), 1), nx = sum(L.filter(function (o) { return o.next <= nm && o.end >= nm; }), function (o) { return o.per; });
    var body = '<div class="hero-n">' + ils(t) + '</div><div class="foot" style="margin:0 0 6px">סך ההתחייבות העתידית על ' + (L.length === 1 ? 'קנייה אחת' : L.length + ' קניות') + ' בתשלומים' +
      (nx > 0.5 ? ', מתוכה ' + ils(nx) + ' ב' + mOnly(nm) : '') + '.</div>';
    var more = L.map(function (o) { return row(esc(o.name), ils(o.total), 'שולמו ' + o.paid + ' מתוך ' + o.of + ' · ' + ils(o.per) + ' לחודש · האחרון ב' + mName(o.end, true)); }).join('') +
      '<div class="foot">כל תשלום נספר בחודש שבו הוא יורד. קנייה שהתחילה לפני שהמערכת התחילה לעקוב מופיעה מהאמצע, והיתרה מחושבת ממספר התשלום.</div>';
    return box('inst', 'תשלומים פתוחים', '', body, more, 'לפי קנייה');
  }
  function daysTo(iso) { return Math.round((Date.parse(iso) - Date.parse(S.data.today)) / 86400000); }
  // fixed charges seen in at least two of the last three months and not charged yet this month (the "קבועים שעוד צפויים" card)
  function fixedDue(m) {
    var now = {}, seen = {}, out = [];
    rowsOf(m, 'הוצאה').filter(function (r) { return r.fixed; }).forEach(function (r) { now[r.desc] = (now[r.desc] || 0) - r.amt; });
    [1, 2, 3].forEach(function (k) { rowsOf(addM(m, -k), 'הוצאה').filter(function (r) { return r.fixed; }).forEach(function (r) {
      var o = seen[r.desc] || (seen[r.desc] = { months: {}, last: 0, name: r.name, date: r.date }); o.months[k] = 1; if (!o.lastK || k < o.lastK) { o.lastK = k; o.last = -r.amt; o.date = r.date; } }); });
    Object.keys(seen).forEach(function (k) { var o = seen[k]; if (Object.keys(o.months).length >= 2 && !now[k] && o.last > 0.5) out.push(o); });
    if (m === cur()) openBuys().forEach(function (o) { if (!o.monthly && o.next === m && !o.has[o.paid + 1]) out.push({ name: o.name + ' (תשלום ' + (o.paid + 1) + ' מתוך ' + o.of + ')', last: o.per, date: o.date }); });
    return out.sort(function (a, b) { return b.last - a.last; });
  }
  // the salary, when it has not come in yet this month: the last one paid
  function salaryExpected(m) {
    function sal(mm) { return sum(rowsOf(mm, 'הכנסה').filter(function (r) { return r.cat === 'משכורת'; }), function (r) { return r.amt; }); }
    if (sal(m) > 0) return 0;
    var ms = S.data.months.filter(function (x) { return x < m; }).sort().reverse();
    for (var i = 0; i < ms.length && i < 3; i++) { var a = sal(ms[i]); if (a > 0) return a; }
    return 0;
  }
  // forecast of the current account at the end of the month: today's balance, less pending and fixed charges still to come, plus income still expected.
  // A display-only estimate from numbers the dashboard already has; nothing is saved.
  function eomCard(m) {
    var D = S.data, BB = bankBalances();
    if (!BB.length) return '';
    // several accounts: the forecast is of them together, and the oldest balance is the one whose date is shown
    var multi = BB.length > 1, a = BB.map(function (b) { return b.a; }).sort(function (x, y) { return x.date < y.date ? -1 : 1; })[0];
    var pendOf = function (x) { var pm = /אחרי ([\d,]+) ₪/.exec(x.note || ''); return pm ? +pm[1].replace(/,/g, '') : 0; };
    var bal = sum(BB, function (b) { return b.a.v; }), pend = sum(BB, function (b) { return pendOf(b.a); });
    // cards billed once a month: what their billing day takes out of the bank until the month ends
    var eom = m + '-' + ('0' + dim(m)).slice(-2), bills = cardBills().filter(function (o) { return o.date <= eom; }), billT = sum(bills, function (o) { return o.amt; });
    var hasMonthly = D.ACC.some(function (x) { return x.kind === 'card' && isMonthly(x); });
    var minus = !multi ? '' : BB.map(function (b) {
      var left = b.a.v - pendOf(b.a) - sum(bills.filter(function (o) { return b.acc && o.card.paidFrom === b.acc.id; }), function (o) { return o.amt; });
      return left < 0 ? '<div class="note warn">עו"ש ' + esc(b.a.company) + ' צפוי לרדת למינוס (' + sils(left) + ') אחרי חיובי הכרטיס, גם אם הסך הכולל חיובי.</div>' : '';
    }).join('');
    var due = fixedDue(m), dueT = sum(due, function (o) { return o.last; }), sal = salaryExpected(m), ni = niExpected(m);
    var day = +D.today.slice(8, 10), aE = avgExp(m), pa = aE != null ? paceAvg(m, day) : null, rest = pa != null ? Math.max(0, aE - pa) : null;
    var scE = budgetOf(m).scen, base = bal - pend - billT, fc = base - dueT + sal + ni, fc2 = rest != null ? base - Math.max(dueT, rest) + sal + ni : null, age = -daysTo(a.date);
    var body = '<div class="hero-n' + (fc < 0 ? ' bad' : '') + '">' + (Math.round(fc) < 0 ? '' : 'כ-') + sils(fc) + '</div>' +
      '<div class="foot" style="margin:0 0 6px">' + (multi ? 'בחשבונות העו"ש יחד, בסוף ' : 'בעו"ש בסוף ') + mOnly(m) + ', אם ירדו רק החיובים שכבר ידועים.</div>' +
      (fc2 != null && Math.abs(fc2 - fc) >= 1 ? '<div class="note' + (fc2 < 0 ? ' warn' : '') + '">ואם ההוצאות ימשיכו כמו בחודש ממוצע: <b class="num pv">' + (Math.round(fc2) < 0 ? '' : 'כ-') + sils(fc2) + '</b></div>' : '') +
      (scE > 0 ? '<div class="note warn">עם עלויות מעבר הדירה (' + ils(scE) + ' בחודש): <b class="num pv">' + (Math.round(fc - scE) < 0 ? '' : 'כ-') + sils(fc - scE) + '</b></div>' : '') +
      minus + (age > 3 ? '<div class="note warn">יתרת העו"ש היא מ-' + dmy(a.date) + ', לפני ' + age + ' ימים. התחזית מדויקת פחות.</div>' : '');
    var more = (multi ? BB.map(function (b) { return row('עו"ש ' + esc(b.a.company), ils(b.a.v), 'נכון ל-' + dmy(b.a.date)); }).join('') : row('יתרה בעו"ש', ils(a.v), 'נכון ל-' + dmy(a.date))) +
      bills.map(function (o) { return row('חיוב ' + esc(o.name), '−' + ils(o.amt), 'ב-' + dmy(o.date) + (bankName(o.card.paidFrom) ? ' · יורד מ' + esc(bankName(o.card.paidFrom)) : '')); }).join('') +
      (pend ? row('חיובים ממתינים', '−' + ils(pend), 'אושרו ועוד לא ירדו מהחשבון · לחיצה לפירוט', ' data-act="eom-pend"') : '') +
      (dueT ? row('קבועים שעוד צפויים', '−' + ils(dueT), (due.length === 1 ? 'חיוב אחד' : due.length + ' חיובים') + ' · לחיצה לפירוט', ' data-act="eom-due"') : '') +
      (sal ? row('משכורת צפויה', '+' + ils(sal), 'עוד לא נכנסה החודש, לפי האחרונה') : '') +
      (ni ? row('קצבת ביטוח לאומי צפויה', '+' + ils(ni), 'עוד לא נכנסה החודש, לפי האחרונה') : '') +
      '<div class="foot">הערכה בלבד. ' + (hasMonthly ? 'כרטיס בחיוב חודשי מופחת מהתחזית לפי יום החיוב שלו: מה שנקנה ויורד עד סוף החודש כבר בפנים.' : 'חיובי הכרטיס יורדים מהעו"ש ביום העסקה, אז מה שכבר נקנה כלול ביתרה.') +
      (rest != null ? ' השורה "כמו בחודש ממוצע" מחסירה את מה שחודש ממוצע מוציא מהיום עד סוף החודש (' + ils(rest) + '), במקום הקבועים בלבד.' : '') + '</div>';
    return box('eom', 'תחזית לסוף החודש', 'עו"ש', body, more, 'איך זה מחושב');
  }
  function txRow(r, noDate) {
    var c = counted(r), tags = r.tags ? r.tags.split(',').map(function (x) { return x.trim(); }).filter(Boolean) : [];
    return '<div class="row tx tap" data-tx="' + esc(r.id) + '"' + (c ? '' : ' style="opacity:.55"') + '>' + catAv(r.cat) + '<span class="nm">' + esc(r.name) + '</span><span class="am' + (r.amt > 0 ? ' good' : '') + '">' + (r.amt < 0 ? '−' : '+') + fmt(Math.abs(r.amt)) + '</span>' +
      '<span class="mt">' + (noDate ? '' : dmy(r.date) + ' · ') + '<span style="color:' + catCol(r.cat) + '">' + esc(r.cat) + '</span> · <span class="ctag">' + esc(r.card) + '</span>' + (r.fixed ? ' · קבועה' : '') + (r.parent ? ' · ✂ חלק מפיצול' : '') +
      tags.map(function (t) { return ' <span class="htag">#' + esc(t) + '</span>'; }).join('') + (c ? '' : ' · ' + esc(r.type) + ', לא נספר') + '</span></div>';
  }
  function sixTable(m) {
    var ms = []; for (var k = 0; k < 6; k++) { var x = addM(m, -k); if (x >= S.data.months[0]) ms.push(x); }
    var kn = ms.filter(incKnown), aI6 = kn.length ? sum(kn, inc) / kn.length : null, aE6 = sum(ms, exp) / (ms.length || 1);
    var avgRow = row('<b>ממוצע</b> <span class="mute num">· ' + (aI6 != null ? fmt(aI6) : '—') + ' · ' + fmt(aE6) + '</span>', aI6 != null ? '<b>' + sils(aI6 - aE6) + '</b>' : '—');
    return '<div class="row mt" style="font-size:11.5px"><span class="nm mute">חודש · הכנסות · הוצאות</span><span class="am mute">נטו</span></div>' + avgRow + ms.map(function (x) {
      var i = inc(x), e = exp(x), known = incKnown(x);
      return row(mName(x, true) + ' <span class="mute num">· ' + (known ? fmt(i) : '—') + ' · ' + fmt(e) + '</span>', known ? '<span class="' + (i - e < 0 ? 'bad' : '') + '">' + sils(i - e) + '</span>' : '—', null, ' data-m="' + x + '"');
    }).join('');
  }

  // ===== tab: תקציב =====
  function tabBudget() {
    var D = S.data, G = D.G, c = cur();
    var base = prev6(c); // 6 complete months before the current one
    var h = header('תקציב ויעדים', 'ממוצע: ' + (base.length ? mName(base[base.length - 1], true) + '–' + mName(base[0], true) : '—'), false);
    if (!Object.keys(G.cats).length) return h + box('nob', 'אין יעדים עדיין', '', '<div class="empty">' + (window.HK && window.HK.call ? 'יעד חודשי לקטגוריה: לחיצה על הקטגוריה בלשונית "החודש", ולמטה "היעד החודשי". הקטגוריות מופיעות שם אחרי שיש תנועות.' : 'היעדים נקראים מלשונית "יעדים" בגיליון.') + '</div>', '');
    var avgOf = function (cat) { return base.length ? sum(base, function (x) { return catExp(x, cat); }) / base.length : 0; };
    var cats = Object.keys(G.cats);
    // categories seen in the data without a target
    var seen = {}; base.forEach(function (x) { var o = byCat(x); Object.keys(o).forEach(function (k) { if (o[k] > 0.5) seen[k] = 1; }); });
    var noTarget = Object.keys(seen).filter(function (k) { return !G.cats.hasOwnProperty(k); });
    var NEW = { 'טיפול אישי': 1 };
    var flex = cats.filter(function (k) { return !NEW[k] && G.cats[k] > 0; });
    var once = cats.filter(function (k) { return G.cats[k] === 0; });
    var avgFlex = sum(flex, avgOf), tFlex = sum(flex, function (k) { return G.cats[k]; });
    var avgAll = base.length ? sum(base, exp) / base.length : 0, tAll = sum(cats, function (k) { return G.cats[k] || 0; });
    var saveM = avgFlex - tFlex;
    h += insightsCard();
    h += creditCard();
    h += box('bk', 'התמונה', '', '<div class="strip s4">' +
      '<div><div class="l">ממוצע הוצאות בפועל</div><div class="v num">' + fmt(avgAll) + '</div><div class="d">כולל חד-פעמיים</div></div>' +
      '<div><div class="l">יעד חודשי</div><div class="v num">' + fmt(tAll) + '</div><div class="d">כולל טיפול אישי</div></div>' +
      '<div><div class="l">חיסכון בגמישות</div><div class="v num ' + (saveM > 0 ? 'good' : '') + '">' + fmt(saveM) + '</div><div class="d">לחודש, אם עומדים ביעד</div></div>' +
      '<div><div class="l">בשנה</div><div class="v num ' + (saveM > 0 ? 'good' : '') + '">' + fmt(saveM * 12) + '</div><div class="d">מ-' + fmt(avgFlex) + ' ל-' + fmt(tFlex) + ' בחודש</div></div></div>',
      '<div class="note">היעדים לומדים: פעם בשבועיים המערכת מחשבת לכל קטגוריה "יעד נלמד" (90% מהממוצע המייצג של 6 חודשים, בלי חודשי אירועים ובלי מה שסימנת כחד-פעמי), ומזיזה את היעד חצי דרך אליו, עד 30%. קטגוריה במצב "ידני" לא זזה.</div><div class="note">היעדים צפופים: מתחת לממוצע בקטגוריות הגמישות. ' + (meData().note ? esc(meData().note) + ' ' : '') + 'הוצאות חד-פעמיות (אלקטרוניקה, העברות) מקבלות יעד 0 ומתוכננות כאירועים.</div>' +
      '<div class="foot">' + (window.HK && window.HK.call ? 'עריכת יעד של קטגוריה: לחיצה על הקטגוריה, ולמטה "היעד החודשי". אירועים ותרחישים: בגיליון, לשונית "יעדים".' : 'עריכה: בגיליון, לשונית "יעדים". שינוי שם, סכום או אירוע חדש מופיע כאן אחרי רענון.') + '</div>', 'איך נקבעו היעדים');

    // per category table
    var catLine = function (k) {
      var a = avgOf(k), t = G.cats[k], d = a - t, ln = G.learned[k];
      return row(catTag(k) + (NEW[k] ? ' <span class="tag w">חדש</span>' : '') + (G.mode[k] === 'ידני' ? ' <span class="tag">ידני</span>' : ''), fmt(t),
        'ממוצע 6 חודשים ' + fmt(a) + (ln != null && t > 0 && G.mode[k] !== 'ידני' ? ' · נלמד ' + fmt(ln) : '') + ' · ' + (t > 0 ? (d > 0 ? '<span class="good">לחסוך ' + fmt(d) + ' בחודש</span>' : '<span class="mute">בתוך היעד</span>') : 'חד-פעמי: מתכננים כאירוע') + (G.catNote[k] && !/^ממוצע/.test(G.catNote[k]) ? ' · ' + esc(G.catNote[k]) : ''),
        ' data-cat="' + esc(k) + '"', bulletBar(a, t, null, '', catCol(k)));
    };
    var sorted = cats.slice().sort(function (a, b) { return (G.cats[b] || 0) - (G.cats[a] || 0); });
    var main = sorted.filter(function (k) { return G.cats[k] > 0; });
    h += box('bt', 'יעד לכל קטגוריה', 'הפס: ממוצע 6 חודשים · הקו: היעד', main.slice(0, 6).map(catLine).join('') +
      '<div class="toggle" style="margin-top:10px"><span style="font-size:13px">העברת יתרה לחודש הבא<div class="foot" style="margin:1px 0 0">מה שלא נוצל מהיעד מתווסף ליעד של החודש הבא, וחריגה מקטינה אותו (עד גובה היעד).</div></span><button class="sw' + (S.roll ? ' on' : '') + '" data-act="roll" aria-label="העברת יתרה"></button></div>',
      main.slice(6).map(catLine).join('') + once.map(catLine).join('') +
      (noTarget.length ? '<div class="foot">בלי יעד: ' + noTarget.map(esc).join(', ') + '. אפשר להוסיף שורה בלשונית "יעדים".</div>' : ''), 'כל ' + cats.length + ' הקטגוריות');

    h += subsCard();
    h += goalsCard();

    // month check (Itai's benchmark)
    var mm = S.bmonth || (D.months.indexOf(addM(c, -1)) >= 0 ? addM(c, -1) : c);
    var mB = budgetOf(mm), bc = byCat(mm), mExp = exp(mm);
    var lines = cats.concat(Object.keys(bc).filter(function (k) { return !G.cats.hasOwnProperty(k) && bc[k] > 0.5; }));
    var res = lines.map(function (k) { var v = bc[k] || 0, t = G.cats.hasOwnProperty(k) ? G.cats[k] : null; return { k: k, v: v, t: t, a: avgOf(k), s: stc(v, t) }; })
      .filter(function (x) { return x.v > 0.5 || (x.t || 0) > 0; });
    var over = res.filter(function (x) { return x.t != null && x.v > x.t + 0.5; }).sort(function (a, b) { return (b.v - b.t) - (a.v - a.t); });
    var vcls = mExp <= mB.total ? 'good' : mExp <= mB.total * 1.15 ? 'warn' : 'bad';
    var verdict = mExp <= mB.total ? mOnly(mm) + ' בתוך התקציב: ' + fmt(mExp) + ' מתוך ' + fmt(mB.total) + '.' :
      mOnly(mm) + ' מעל התקציב ב-' + fmt(mExp - mB.total) + ' (' + fmt(mExp) + ' מתוך ' + fmt(mB.total) + ').';
    var overLine = over.length ? '<div class="note warn">' + (over.length === 1 ? 'קטגוריה אחת חרגה' : over.length + ' קטגוריות חרגו') + ' מהיעד. הבולטת: ' + esc(over[0].k) + ' (+' + fmt(over[0].v - over[0].t) + ').</div>' : '';
    h += '<div class="card" id="c-chk"><h2><span>' + icon('chk') + 'בדיקת חודש</span><small>מול היעד ומול הממוצע</small></h2>' +
      monthSelect(mm, 'data-bmsel', D.months.slice().reverse().slice(0, 12), 'sm') +
      '<div class="note ' + vcls + '">' + verdict + (mm === c ? ' <span class="mute">החודש עוד לא נגמר.</span>' : '') + '</div>' + overLine +
      '<details class="x" data-k="chk"' + (S.open.chk ? ' open' : '') + '><summary><span class="lbl-c">כל הקטגוריות</span><span class="lbl-o">פחות</span></summary>' +
      res.sort(function (a, b) { return b.v - a.v; }).map(function (x) {
        return row(catTag(x.k), '<span class="' + x.s + '">' + fmt(x.v) + '</span>' + (x.t != null ? ' <span class="mute" style="font-weight:400">/ ' + fmt(x.t) + '</span>' : ''),
          'ממוצע 6 חודשים ' + fmt(x.a) + ' · ' + (x.a ? pctDelta(x.v, x.a, true) : '—'), ' data-cat="' + esc(x.k) + '" data-cm="' + mm + '"');
      }).join('') + '<div class="foot"><span class="good">ירוק</span>: עד היעד · <span class="warnc">צהוב</span>: עד 15% מעל · <span class="bad">אדום</span>: יותר מ-15% מעל.</div></details></div>';

    // events
    var evs = G.events.slice().sort(function (a, b) { return a.month < b.month ? -1 : 1; });
    h += box('ev', 'אירועים וקופות', 'מתווספים לתקציב של החודש · כמה להפריש', evs.length ? evs.map(function (e) {
      var spent = e.month <= c ? exp(e.month) : null, left = monthsBetween(c, e.month) + 1;
      return row(esc(e.name) + ' <span class="mute">· ' + mName(e.month, true) + '</span>', '+' + fmt(e.amt), (e.note ? esc(e.note) : '') + (spent != null ? ' · בפועל בחודש: ' + fmt(spent) : '') +
        (e.month > c ? ' · <span style="color:var(--aqua)">להפריש ≈ ' + fmt(e.amt / left) + ' בחודש</span> (' + left + ' חודשים, כולל זה)' : ''));
    }).join('') : '<div class="empty">אין אירועים.</div>', '<div class="foot">להוספה: שורה בלשונית "יעדים" עם סוג "אירוע", החודש (למשל 2027-03), שם וסכום. דוגמאות: חתונה, חו"ל, טסט, מתנות לחגים.</div>', 'איך מוסיפים');

    // scenario: moving out
    var scT = sum(G.scen, function (x) { return x.amt; }), aI = avgInc(c), saveNow = aI ? aI.v - tAll : null;
    h += box('scen', 'תרחיש: מעבר דירה', '', '<div class="toggle"><span>להוסיף את העלויות לתקציב ולתחזיות בכל הדשבורד</span><button class="sw' + (S.scen ? ' on' : '') + '" data-act="scen" aria-label="תרחיש"></button></div>' +
      '<div class="strip" style="margin-top:10px"><div><div class="l">תוספת בחודש</div><div class="v num">' + fmt(scT) + '</div></div>' +
      '<div><div class="l">נשאר לחסוך היום</div><div class="v num">' + (saveNow != null ? fmt(saveNow) : '—') + '</div><div class="d">הכנסה ממוצעת פחות יעד</div></div>' +
      '<div><div class="l">אחרי מעבר</div><div class="v num ' + (saveNow != null && saveNow - scT < 0 ? 'bad' : '') + '">' + (saveNow != null ? sfmt(saveNow - scT) : '—') + '</div><div class="d">' + (saveNow ? Math.round((saveNow - scT) / aI.v * 100) + '% מההכנסה' : '') + '</div></div></div>',
      G.scen.map(function (x) { return row(esc(x.name), ils(x.amt), esc(x.note)); }).join('') + '<div class="foot">כל הסכומים הם הערכה כללית לדירה לבד. כשתתחיל לחפש, תעדכן בלשונית "יעדים" (סוג "תרחיש"), והחישוב יתעדכן. הכנסה ממוצעת: ' + (aI ? fmt(aI.v) + ', ' + aI.n + ' חודשים' : '—') + '.</div>', 'הפריטים');
    return h;
  }

  // v6: credit-card offers, checked once a month into the tab "הצעות אשראי"
  // columns: נבדק, כרטיס, מנפיק, מה מציע, עלות, התאמה, חיסכון בשנה, תנאים, מקור
  function creditCard() {
    var L = S.data.CR;
    if (!L.length) return box('credit', 'הצעות כרטיסי אשראי', 'נבדק פעם בחודש', '<div class="empty">הבדיקה הראשונה עוד לא נכתבה.</div>', '');
    var when = L.map(function (r) { return r[0]; }).sort().pop();
    function one(r) {
      return '<div class="cro"><div class="crh"><b>' + esc(r[1]) + '</b><span class="mute"> · ' + esc(r[2]) + '</span></div>' +
        '<div>' + esc(r[3]) + '</div>' +
        '<div class="mute" style="font-size:12.5px">עלות: ' + esc(r[4]) + '</div>' +
        '<div style="font-size:12.5px"><b>התאמה אליך:</b> ' + esc(r[5]) + '</div>' +
        (r[6] ? '<div style="font-size:12.5px"><b>חיסכון משוער:</b> <span class="pv">' + esc(r[6]) + '</span></div>' : '') +
        (r[7] ? '<div class="foot" style="margin-top:2px">' + esc(r[7]) + '</div>' : '') +
        (/^https?:\/\//.test(r[8] || '') ? '<a class="foot" href="' + esc(r[8]) + '" target="_blank" rel="noopener" style="color:var(--blue)">מקור</a>' : '') + '</div>';
    }
    return box('credit', 'הצעות כרטיסי אשראי', 'נבדק ב-' + dmy(when) + ' · ' + L.length + ' אפשרויות',
      one(L[0]) + '<div class="foot">מידע כללי להשוואה, לא ייעוץ. התנאים משתנים: לבדוק אצל המנפיק לפני שמצטרפים.</div>',
      L.length > 1 ? L.slice(1).map(one).join('') : '', 'עוד ' + (L.length - 1) + ' אפשרויות');
  }

  // learning system report (written every 14 days by learn.mjs into the "תובנות" tab)
  function insightsCard() {
    var L = S.data.INS;
    if (!L.length) return box('ins', 'דוח תובנות', 'כל שבועיים, ביום ראשון', '<div class="empty">הדוח הראשון ייכתב בלילה של ' + dmy(nextReport()) + ' (יום ראשון), על השבועיים שלפניו.</div>', '');
    var dates = Array.from(new Set(L.map(function (x) { return x.date; }))).sort().reverse(), last = dates[0];
    var TC = { 'סיכום': 'var(--blue)', 'חריגה': 'var(--critical)', 'יעד': 'var(--violet)', 'שאלה': 'var(--warning)', 'מנויים': 'var(--aqua)', 'מחיר': 'var(--orange)', 'חיסכון': 'var(--good)' };
    var item = function (x) {
      var q = x.type === 'שאלה';
      return '<div class="note" style="border-right-color:' + (TC[x.type] || 'var(--blue)') + '"><span class="itype" style="color:' + (TC[x.type] || 'var(--text-2)') + '">' + esc(x.type) + '</span><b>' + esc(x.title) + '</b><div style="margin-top:3px;color:var(--text-2)">' + esc(x.text) + '</div>' +
        (q ? '<div class="foot">' + (x.ans ? 'ענית: <b style="color:var(--text)">' + esc(x.ans) + '</b>' : 'לענות בגיליון: לשונית "תובנות", עמודה "תשובה שלך".') + '</div>' : '') + '</div>';
    };
    var cur = L.filter(function (x) { return x.date === last; }), qs = cur.filter(function (x) { return x.type === 'שאלה' && !x.ans; }).length;
    var older = dates.slice(1, 6).map(function (d) { return '<div class="foot" style="margin:10px 0 4px">דוח מ-' + dmy(d) + '/' + d.slice(2, 4) + '</div>' + L.filter(function (x) { return x.date === d; }).map(item).join(''); }).join('');
    return box('ins', 'דוח תובנות', 'מ-' + dmy(last) + (qs ? ' · ' + qs + ' שאלות פתוחות' : '') + ' · הבא ב-' + dmy(nextReport()),
      cur.slice(0, 3).map(item).join(''), cur.slice(3).map(item).join('') + older + '<div class="foot">הדוח נכתב כל שבועיים ביום ראשון, בהרצה הלילית, על 14 הימים שלפניו. שאלות עונים בגיליון: "חד-פעמי" (לא ישפיע על היעדים), "לא נחוץ" (ייספר בחיסכון האפשרי) או כל דבר אחר.</div>',
      cur.length > 3 ? 'עוד ' + (cur.length - 3) + ' ודוחות קודמים' : 'דוחות קודמים');
  }

  // ===== tab: שנה (טבלה נושמת) =====
  function tabYear() {
    var D = S.data, ms = []; for (var k = 0; k < 12; k++) { var x = addM(cur(), -k); if (x >= D.months[0]) ms.push(x); } // newest first
    var hms = ms.slice(0, S.hmN);
    var tot = {}, grid = {};
    ms.forEach(function (x) { var o = byCat(x); grid[x] = o; Object.keys(o).forEach(function (c) { if (o[c] > 0.5) tot[c] = (tot[c] || 0) + o[c]; }); });
    var cats = Object.keys(tot).sort(function (a, b) { return tot[b] - tot[a]; });
    var all = sum(ms, exp), active = ms.filter(function (x) { return exp(x) > 0; }).length;
    var h = header('השנה במבט אחד', mName(ms[ms.length - 1], true) + ' עד ' + mName(ms[0], true), false);
    if (!D.R.length) return h + noRows();
    h += box('yk', 'סיכום 12 חודשים', '', '<div class="strip s4">' +
      '<div><div class="l">הוצאות</div><div class="v num">' + fmt(all) + '</div></div>' +
      '<div><div class="l">ממוצע חודשי</div><div class="v num">' + fmt(active ? all / active : 0) + '</div><div class="d">' + active + ' חודשים פעילים</div></div>' +
      '<div><div class="l">קטגוריה מובילה</div><div class="v" style="font-size:15px">' + esc(cats[0] || '—') + '</div><div class="d">' + (cats[0] ? fmt(tot[cats[0]]) + ' · ' + Math.round(tot[cats[0]] / all * 100) + '%' : '') + '</div></div>' +
      '<div><div class="l">החודש הכבד</div>' + (function () { var mx = ms.slice().sort(function (a, b) { return exp(b) - exp(a); })[0]; return '<div class="v" style="font-size:15px">' + mName(mx, true) + '</div><div class="d">' + fmt(exp(mx)) + '</div>'; })() + '</div></div>', '');
    var cell = function (c, x) {
      var v = grid[x][c] || 0, mx = Math.max.apply(null, hms.map(function (y) { return grid[y][c] || 0; })) || 1, a = v > 0.5 ? 0.12 + 0.78 * v / mx : 0;
      return '<td class="c" data-cat="' + esc(c) + '" data-cm="' + x + '" style="background:' + (a ? 'rgba(231,102,36,' + a.toFixed(2) + ')' : 'var(--card-2)') + ';color:' + (a > 0.55 ? '#fff' : 'var(--text-2)') + '">' + (v > 0.5 ? kfmt(v) : '') + '</td>';
    };
    var hTot = {}, hAll = sum(hms, exp), hAct = hms.filter(function (x) { return exp(x) > 0; }).length || 1;
    hms.forEach(function (x) { Object.keys(grid[x]).forEach(function (c) { if (grid[x][c] > 0.5) hTot[c] = (hTot[c] || 0) + grid[x][c]; }); });
    var hCats = Object.keys(hTot).sort(function (a, b) { return hTot[b] - hTot[a]; });
    var table = '<div class="pills" style="margin:0 0 8px">' + [6, 12].map(function (n) { return '<button class="chip' + (S.hmN === n ? ' on' : '') + '" data-act="hm' + n + '">' + n + ' חודשים</button>'; }).join('') + '</div>' +
      '<div class="hm"><table><thead><tr><th class="sticky">קטגוריה <span class="mute">₪</span></th><th>סה"כ</th><th>ממוצע</th>' + hms.map(function (x) { return '<th>' + MSHORT[+x.slice(5, 7) - 1] + '</th>'; }).join('') + '</tr>' +
      '<tr class="allr"><td class="sticky"><b>הכל</b></td><td class="tot">' + kfmt(hAll) + '</td><td class="avg">' + kfmt(hAll / hAct) + '</td>' + hms.map(function (x) { return '<td class="c" data-m="' + x + '" style="background:var(--card-2);color:var(--text);font-weight:600">' + kfmt(exp(x)) + '</td>'; }).join('') + '</tr></thead><tbody>' +
      hCats.map(function (c) { return '<tr><td class="sticky"><span style="color:' + catCol(c) + '">' + catSvg(c) + '</span> ' + esc(c) + '</td><td class="tot">' + kfmt(hTot[c]) + '</td><td class="avg">' + kfmt(hTot[c] / hAct) + '</td>' + hms.map(function (x) { return cell(c, x); }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    h += box('hm', 'קטגוריה × חודש', 'צבע לפי השיא של כל שורה', table + '<div class="foot">גוללים לצדדים ולמטה; שורת "הכל" נשארת למעלה. לחיצה על תא פותחת את התנועות. ממוצע: על פני ' + hAct + ' החודשים הפעילים.</div>', '');
    // trend list: last 3 months vs previous 3
    var trend = cats.map(function (c) {
      var a = sum(ms.slice(1, 4), function (x) { return grid[x][c] || 0; }) / 3, b = sum(ms.slice(4, 7), function (x) { return grid[x][c] || 0; }) / 3;
      return { c: c, a: a, b: b, d: a - b };
    }).filter(function (t) { return Math.abs(t.d) >= 30; }).sort(function (x, y) { return y.d - x.d; });
    h += box('tr', 'מגמות', '3 חודשים אחרונים מול 3 שלפניהם', trend.length ? trend.slice(0, 4).map(function (t) {
      return row(esc(t.c), '<span class="' + (t.d > 0 ? 'bad' : 'good') + '">' + (t.d > 0 ? '▲ ' : '▼ ') + fmt(Math.abs(t.d)) + '</span>', 'מ-' + fmt(t.b) + ' ל-' + fmt(t.a) + ' בחודש', ' data-cat="' + esc(t.c) + '"');
    }).join('') : '<div class="empty">אין שינויים בולטים.</div>', trend.slice(4).map(function (t) {
      return row(esc(t.c), '<span class="' + (t.d > 0 ? 'bad' : 'good') + '">' + (t.d > 0 ? '▲ ' : '▼ ') + fmt(Math.abs(t.d)) + '</span>', 'מ-' + fmt(t.b) + ' ל-' + fmt(t.a) + ' בחודש', ' data-cat="' + esc(t.c) + '"');
    }).join(''), 'עוד מגמות');
    return h;
  }

  // ===== tab: מאקרו =====
  function tabMacro() {
    var D = S.data, years = Array.from(new Set(D.months.map(function (m) { return m.slice(0, 4); }))).sort();
    var y = S.year && years.indexOf(S.year) >= 0 ? S.year : cur().slice(0, 4);
    var ms = D.months.filter(function (m) { return m.slice(0, 4) === y && incKnown(m); });
    var h = header('מאקרו', 'הכנסות, הוצאות וחיסכון · ' + y, false);
    h += '<div class="chips">' + years.map(function (x) { return '<button class="chip' + (x === y ? ' on' : '') + '" data-y="' + x + '">' + x + '</button>'; }).join('') + '</div>';
    if (!ms.length) return h + box('mx0', 'אין נתונים', '', '<div class="empty">אין חודשים עם הכנסות ידועות בשנה הזו. ההכנסות מגיעות מהעו"ש' + (D.bankFull ? ', שיש לו ייצוא מ' + mName(D.bankFull) : ', ויופיעו כאן אחרי המשיכה הראשונה ממנו') + '.</div>', '');
    var I = sum(ms, inc), E = sum(ms, exp), N = I - E, goal = D.G.saveGoal;
    var monthsInYear = 12, expected = goal ? goal * ms.length / monthsInYear : null;
    h += box('mk', 'חיסכון ' + y, ms.length + ' חודשים: ' + mName(ms[0], true) + '–' + mName(ms[ms.length - 1], true), '<div class="strip s4">' +
      '<div><div class="l">נחסך (הכנסות פחות הוצאות)</div><div class="v num hero ' + (N < 0 ? 'bad' : 'good') + '">' + sfmt(N) + '</div><div class="d">' + fmt(N / ms.length) + ' בחודש</div></div>' +
      '<div><div class="l">שיעור חיסכון</div><div class="v num">' + (I ? Math.round(N / I * 100) : 0) + '%</div><div class="d">מתוך ' + fmt(I) + ' הכנסות</div></div>' +
      '<div><div class="l">יעד שנתי</div><div class="v num">' + (goal ? fmt(goal) : '—') + '</div><div class="d">' + (goal ? Math.round(N / goal * 100) + '% הושג' : 'עוד לא נקבע') + '</div></div>' +
      '<div><div class="l">פער מהיעד המצטבר</div><div class="v num ' + (expected != null ? (N >= expected ? 'good' : 'bad') : '') + '">' + (expected != null ? sfmt(N - expected) : '—') + '</div><div class="d">' + (expected != null ? 'צפוי עד עכשיו ' + fmt(expected) : 'יופיע אחרי שתקבע יעד') + '</div></div></div>',
      '<div class="foot">"נחסך" הוא הכנסות פחות הוצאות, וזה לא בהכרח הכסף שהועבר בפועל לחיסכון. העברות לחיסכון, לקרן הכספית ולפיקדונות הן תנועות פנימיות ולא נספרות כהוצאה. השנה הועברו לחיסכון והשקעות נטו ' + sils(sum(ms, internal)) + '.</div>', 'הסבר');
    var moved = sum(ms, internal);
    h += box('mv', 'נשאר מול הועבר בפועל', y, '<div class="strip" style="grid-template-columns:1fr 1fr"><div><div class="l">נשאר (הכנסות פחות הוצאות)</div><div class="v num">' + sfmt(N) + '</div><div class="d">' + fmt(N / ms.length) + ' בחודש</div></div>' +
      '<div><div class="l">הועבר בפועל לחיסכון והשקעות</div><div class="v num">' + sfmt(moved) + '</div><div class="d">' + fmt(moved / ms.length) + ' בחודש</div></div></div>' +
      '<div class="foot">' + (N - moved > 0 ? 'ההפרש, ' + ils(N - moved) + ', נשאר בעו"ש או יצא לחשבונות שלא במעקב.' : 'הועבר יותר ממה שנשאר: ' + ils(moved - N) + ' הגיעו מיתרה קודמת בעו"ש.') + '</div>', '');
    h += box('mc', 'חיסכון מצטבר', 'ממוצע ' + fmt(N / ms.length) + ' בחודש' + (goal ? ' · מול קו היעד' : ''), '<div class="chart t"><canvas id="ch-cum"></canvas></div>', '');
    // month by month, each expandable
    h += '<div class="card" id="c-mm"><h2><span>' + icon('mm') + 'חודש אחרי חודש</span><small>לחיצה פותחת פירוט</small></h2>' +
      '<div class="row" style="padding:9px 0"><span class="nm"><b>ממוצע</b> <span class="mute num">' + fmt(I / ms.length) + ' − ' + fmt(E / ms.length) + '</span></span><span class="am"><b>' + sfmt(N / ms.length) + '</b> <span class="mute" style="font-weight:400">' + (I ? Math.round(N / I * 100) : 0) + '%</span></span></div>' +
      ms.slice().reverse().map(function (m) {
      var i = inc(m), e = exp(m), n = i - e, incBy = {}, ex = rowsOf(m, 'הוצאה');
      rowsOf(m, 'הכנסה').forEach(function (r) { incBy[r.cat] = (incBy[r.cat] || 0) + r.amt; });
      var card = -sum(ex.filter(function (r) { return !isBank(r.source); }), function (r) { return r.amt; });
      var fixed = -sum(ex.filter(function (r) { return r.fixed; }), function (r) { return r.amt; });
      return '<details class="x" data-k="mm' + m + '"' + (S.open['mm' + m] ? ' open' : '') + ' style="margin-top:0"><summary style="justify-content:space-between;color:var(--text);font-size:13.5px;padding:9px 0">' +
        '<span>' + mName(m, true) + ' <span class="mute num">' + fmt(i) + ' − ' + fmt(e) + '</span></span><span class="num ' + (n < 0 ? 'bad' : 'good') + '" style="font-weight:600">' + sfmt(n) + ' <span class="mute" style="font-weight:400">' + (i ? Math.round(n / i * 100) : 0) + '%</span></span></summary>' +
        '<div style="padding:0 0 8px">' + Object.keys(incBy).map(function (k) { return row('הכנסה: ' + esc(k), ils(incBy[k])); }).join('') +
        row('הוצאות בכרטיסי אשראי', ils(card)) + row('הוצאות מהעו"ש ישירות', ils(e - card)) + row('<span class="mute">מתוכן קבועות</span>', '<span class="mute">' + ils(fixed) + '</span>') +
        (internal(m) ? row('הועבר לחיסכון והשקעות', sils(internal(m)), 'פנימי, לא נספר') : '') + '</div></details>';
    }).join('') + '</div>';
    // housing bills
    var bills = D.R.filter(function (r) { return r.type === 'הוצאה' && /(^|[\s\/\-])(ארנונה|חשמל|מים|תאגיד מים|שכר דירה|שכירות|ועד בית)($|[\s\/\-])/.test(r.desc + ' ' + r.cat); });
    h += box('bills', 'דיור וחשבונות', 'ארנונה, חשמל, מים, שכר דירה', bills.length ? bills.slice(0, 8).map(txRow).join('') :
      '<div class="empty">עוד אין חיובי דיור. כשיופיעו בעו"ש, הם יזוהו ויוצגו כאן לפי חודש.</div><button class="btn" data-tabgo="budget" data-scroll="c-scen">לתרחיש מעבר דירה</button>', '');
    return h;
  }

  // ===== tab: נכסים + ביטוחים =====
  function tabAssets() {
    var D = S.data, L = latestAssets();
    var counted = L.filter(function (a) { return a.counted; }), not = L.filter(function (a) { return !a.counted; });
    var total = sum(counted, function (a) { return a.v; });
    var groups = {}; counted.forEach(function (a) { groups[a.group] = (groups[a.group] || 0) + a.v; });
    var gk = Object.keys(groups).sort(function (a, b) { return groups[b] - groups[a]; });
    var oldest = counted.map(function (a) { return a.date; }).sort()[0];
    var h = header('נכסים וביטוחים', 'צילום מצב · הישן ביותר מ-' + (oldest ? dmy(oldest) + '/' + oldest.slice(2, 4) : '—'), false);
    if (!L.length) h += box('a0', 'אין נתונים', '', '<div class="empty">הנכסים נקראים מלשונית "נכסים" בגיליון.</div>', '');
    else {
      var frozen = sum(not, function (a) { return a.v; }), stale = counted.filter(function (a) { return -daysTo(a.date) > 14; });
      var prevTotal = netWorthAt(addDays(D.today, -30));
      h += box('ak', 'שווי נקי', 'רק מה שנסחר', '<div class="hero-n">' + ils(total) + '</div>' +
        (prevTotal ? '<div class="foot" style="margin:0 0 4px">' + (total >= prevTotal ? '<span class="good">▲ ' : '<span class="bad">▼ ') + fmt(Math.abs(total - prevTotal)) + '</span> מול לפני חודש (' + fmt(prevTotal) + ')</div>' : '') +
        '<div class="parts">' + gk.map(function (g, i) { return '<span><span class="dot" style="background:' + CAT[i] + '"></span>' + esc(g) + ' <b>' + fmt(groups[g]) + '</b> <span class="mute">' + Math.round(groups[g] / total * 100) + '%</span></span>'; }).join('') + '</div>' +
        '<div class="seg">' + gk.map(function (g, i) { return '<div title="' + esc(g) + '" style="flex:' + groups[g] + ';background:' + CAT[i] + '"></div>'; }).join('') + '</div>' +
        (frozen ? '<div class="foot">מוקפא ולא נספר: <b class="num" style="color:var(--text-2)">' + ils(frozen) + '</b> · ' + not.filter(function (a) { return a.v; }).map(function (a) { return esc(a.name); }).join(' ו-') + ', לפי השווי האחרון שנרשם.</div>' : '') +
        (stale.length ? '<div class="note warn" style="margin-top:8px">' + (stale.length === 1 ? 'מוצר אחד לא עודכן' : stale.length + ' מוצרים לא עודכנו') + ' יותר משבועיים: ' + stale.map(function (a) { return esc(a.name); }).join(', ') + '. כדאי להיכנס ולרשום שווי חדש.</div>' : ''),
        '<div class="chart"><canvas id="ch-nw"></canvas></div><div class="foot">שווי נקי לפי תאריכי העדכון. כל נקודה: השווי האחרון שנרשם לכל מוצר עד אותו יום. מוצר שנרשם לראשונה מאוחר יותר נספר לפי השווי הראשון שלו.</div>', 'שווי לאורך זמן');
      var aRow = function (a) {
        var hist = prevAsset(a), age = -daysTo(a.date), ln = linkOf(a);
        var delta = hist ? ' <span class="' + (a.v >= hist.v ? 'good' : 'bad') + '" style="font-size:11.5px">' + (a.v >= hist.v ? '▲' : '▼') + '</span>' : '';
        return '<div class="row tap" data-asset="' + esc(a.name + '|' + a.company) + '"><span class="nm">' + esc(a.name) + ' <span class="mute">· ' + esc(a.company) + '</span>' +
          (age > 14 ? ' <span class="tag w">לפני ' + (age > 60 ? Math.round(age / 30) + ' ח׳' : age + ' ימים') + '</span>' : '') + '</span>' +
          '<span class="am">' + fmt(a.v) + delta + (ln ? '<a class="go" href="' + esc(ln) + '" target="_blank" rel="noopener" aria-label="כניסה לאתר"><svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg></a>' : '') + '</span>' +
          '<span class="mt">נכון ל-' + dmy(a.date) + (/^יתרה צפויה/.test(a.note || '') ? ' · <span class="pv">' + esc(a.note) + '</span>' : '') + (hist ? ' · ' + (a.v >= hist.v ? '<span class="good">▲ ' : '<span class="bad">▼ ') + fmt(Math.abs(a.v - hist.v)) + '</span> מ-' + dmy(hist.date) : '') + (a.fee ? ' · דמי ניהול ' + esc(a.fee) : '') + (a.ytd != null ? ' · מתחילת השנה ' + (a.ytd * 100).toFixed(1) + '%' : '') + '</span></div>';
      };
      h += box('al', 'מוצרים', 'לחיצה: תשואות והיסטוריה · ↗ כניסה', counted.sort(function (a, b) { return b.v - a.v; }).map(aRow).join(''),
        (not.length ? '<div class="foot" style="margin:2px 0 4px">לא נספר בשווי הנקי</div>' + not.map(function (a) { return row('<span class="mute">' + esc(a.name) + ' · ' + esc(a.company) + '</span> <span class="tag w">מוקפא</span>', '<span class="mute">' + (a.v ? fmt(a.v) : '—') + '</span>', 'שווי אחרון, נכון ל-' + dmy(a.date) + (a.note ? ' · ' + esc(a.note) : ''), ' data-asset="' + esc(a.name + '|' + a.company) + '"'); }).join('') + (not.length > 1 ? row('<span class="mute">סה"כ מוקפא</span>', '<span class="mute">' + fmt(sum(not, function (a) { return a.v; })) + '</span>') : '') : '') +
        '<div class="foot">עדכון: שורה חדשה בלשונית "נכסים" עם תאריך, אותו שם מוצר ושווי. השורה הכי חדשה נספרת, והקודמות נשמרות להשוואה. העו"ש והקרן הכספית ב-One Zero מתעדכנים לבד פעם ביום. תיק אקסלנס מתעדכן מקובץ "יתרות מקוונות": תזכורת בטלגרם ב-1 לחודש, שולחים לי את הקובץ.</div>', 'מוקפא, ואיך מעדכנים');
      h += returnsCard(counted);
      h += fundCard();
      h += holdingsCard();
    }
    // insurance
    var act = D.I.filter(function (x) { return x.status === 'פעיל'; });
    var mCost = sum(act, function (x) { return x.cost; });
    var soon = act.filter(function (x) { return x.end && daysTo(x.end) >= 0 && daysTo(x.end) <= 30; });
    if (!D.I.length) return h + box('ik', 'ביטוחים', '', '<div class="empty">אין ביטוחים רשומים. אפשר לרשום אותם בלשונית "ביטוחים" בגיליון.</div>', '');
    var cats = {}; D.I.forEach(function (x) { (cats[x.cat] = cats[x.cat] || []).push(x); });
    h += box('ik', 'ביטוחים', '', '<div class="strip s4"><div><div class="l">עלות חודשית</div><div class="v num">' + ils(mCost) + '</div><div class="d">מעוגל; באגורות בפירוט</div></div>' +
      '<div><div class="l">בשנה</div><div class="v num">' + ils(mCost * 12) + '</div></div>' +
      '<div><div class="l">פוליסות פעילות</div><div class="v num">' + act.length + '</div><div class="d">מתוך ' + D.I.length + ' שורות</div></div>' +
      '<div><div class="l">מסתיים ב-30 יום</div><div class="v num ' + (soon.length ? 'warnc' : '') + '">' + soon.length + '</div><div class="d">' + esc(soon.map(function (x) { return x.name; }).join(', ')) + '</div></div></div>', '');
    var insRow = function (x) {
      var st = x.status === 'פעיל' ? 'g' : x.status === 'אין' ? 'c' : 'w';
      var end = x.end ? (daysTo(x.end) < 0 ? 'הסתיים ' + dmy(x.end) : 'עד ' + dmy(x.end) + (daysTo(x.end) <= 30 ? ', בקרוב' : '')) : '';
      return row(esc(x.name) + ' <span class="tag ' + st + '">' + esc(x.status) + '</span>', x.cost ? x.cost.toFixed(2) + ' ₪' : '—',
        [x.company, x.cover, end, x.note].filter(Boolean).map(esc).join(' · '));
    };
    var catKeys = Object.keys(cats);
    h += box('il', 'לפי תחום', catKeys.map(function (k) { return k + ' ' + cats[k].length; }).join(' · '),
      D.I.filter(function (x) { return x.status !== 'אין'; }).map(insRow).join(''),
      D.I.filter(function (x) { return x.status === 'אין'; }).map(insRow).join('') + '<div class="foot">מקור: הר הביטוח ומפת הנכסים. עריכה ותאריכי חידוש: לשונית "ביטוחים" בגיליון. זה מידע כללי, לא ייעוץ ביטוחי.</div>', 'מה אין לך');
    return h;
  }

  // ---------- v4 helpers ----------
  function stampLine() {
    var D = S.data, f = {}; D.fresh.forEach(function (x) { f[x.source] = x; });
    var card = f['כרטיסים (מקס וישראכרט)'], bank = f['עו"ש One Zero'];
    return (D.built ? 'נתונים מ-' + dmy(D.built.slice(0, 10)) + ' ' + D.built.slice(11, 16) : D.R.length ? 'נתונים מ-—' : 'עוד לא הייתה משיכה לילית') + (card && card.last ? ' · כרטיסים עד ' + dmy(card.last) : '') + (bank && bank.last ? ' · עו"ש עד ' + dmy(bank.last) : '') + (S.refreshing ? ' · מרענן…' : '');
  }
  function addDays(iso, k) { var d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + k); return d.toISOString().slice(0, 10); }
  function monthsBetween(a, b) { return (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7)); }
  // the learning report runs every other Sunday from 13/12/2026
  function nextReport() { var a = '2026-12-13'; while (a <= S.data.today) a = addDays(a, 14); return a; }
  // the one test for "is this row from a bank account": every bank account's source name holds עו"ש (עו"ש One Zero, עו"ש אוצר החייל…)
  function isBank(src) { return String(src || '').indexOf('עו"ש') >= 0; }
  function payKey(r) { return isCard(r) ? r.card : isBank(r.source) ? 'עו"ש' : r.source; }
  function payCol(k) { return k === 'עו"ש' ? '#00a888' : /^ישראכרט/.test(k) ? '#d28e05' : /^מקס/.test(k) ? '#e24d8b' : CGREY; }
  function payParts(m) {
    var o = {}; rowsOf(m, 'הוצאה').forEach(function (r) { var k = payKey(r); o[k] = (o[k] || 0) - r.amt; });
    return Object.keys(o).filter(function (k) { return o[k] > 0.5; }).sort(function (a, b) { return o[b] - o[a]; }).map(function (k) { return { k: k, label: k, v: o[k], col: payCol(k) }; });
  }
  // a category's target in month m; with rollover, last month's unused part (or overspend) moves into it
  function tgt(c, m) {
    var G = S.data.G; if (!G.cats.hasOwnProperty(c)) return null;
    var t = G.cats[c]; if (!S.roll || !(t > 0)) return t;
    var p = addM(m, -1); if (S.data.months.indexOf(p) < 0) return t;
    return Math.max(0, t + Math.max(-t, Math.min(t, t - catExp(p, c))));
  }
  // v5: the same split the server makes (Code.gs applySplits_): one row per part, the last one takes the remainder
  function localSplit(base, spec, cat, tags) {
    var R = S.data.R, grp = R.filter(function (x) { return (x.parent || x.id) === base; }); if (!grp.length) return;
    var p = grp[0], tot = Math.round(sum(grp, function (x) { return x.amt; }) * 100) / 100;
    S.data.R = R = R.filter(function (x) { return (x.parent || x.id) !== base; });
    var note = String(p.note || '').replace(/ · פוצל$|^פוצל$/, '');
    var L = String(spec || '').split(';').map(function (q) { var i = q.lastIndexOf(':'); return i < 0 ? null : [q.slice(0, i).trim(), Math.abs(+q.slice(i + 1)) || 0]; }).filter(function (x) { return x && x[0] && x[1] > 0; });
    if (!L.length) { R.push(Object.assign({}, p, { amt: tot, cat: cat, id: base, parent: '', tags: tags, note: note })); S.seen[base] = 1; return; }
    var sign = tot < 0 ? -1 : 1, left = Math.abs(tot);
    L.forEach(function (x, i) {
      var a = i === L.length - 1 ? left : Math.min(x[1], left); left = Math.round((left - a) * 100) / 100;
      R.push(Object.assign({}, p, { amt: sign * a, cat: x[0], id: base + '#' + (i + 1), parent: base, tags: tags, note: (note ? note + ' · ' : '') + 'פוצל', fixed: p.fixed && !NOFIX[x[0]] }));
      S.seen[base + '#' + (i + 1)] = 1;
    });
  }
  function findTx(id) { for (var i = 0; i < S.data.R.length; i++) if (S.data.R[i].id === id) return S.data.R[i]; return null; }
  function allCats() {
    var o = {}; Object.keys(CATSTYLE).concat(Object.keys(S.data.G.cats), S.data.ruleCats, S.data.R.map(function (r) { return r.cat; }), INCOME_CATS).forEach(function (c) { if (c) o[c] = 1; });
    return Object.keys(o).sort(function (a, b) { return a.localeCompare(b, 'he'); });
  }
  // the category picker: expenses, income, and the internal (not counted) ones, each in its own group
  function catOptions(sel) {
    var all = allCats(), inc = {}; INCOME_CATS.forEach(function (c) { inc[c] = 1; });
    var opt = function (c) { return '<option' + (c === sel ? ' selected' : '') + '>' + esc(c) + '</option>'; };
    return '<optgroup label="הוצאות">' + all.filter(function (c) { return !inc[c] && !INTERNAL_CATS[c]; }).map(opt).join('') + '</optgroup>' +
      '<optgroup label="הכנסות">' + INCOME_CATS.map(opt).join('') + '</optgroup>' +
      '<optgroup label="פנימי, לא נספר">' + all.filter(function (c) { return INTERNAL_CATS[c]; }).map(opt).join('') + '</optgroup>';
  }
  function tagList(r) { return r.tags ? r.tags.split(',').map(function (x) { return x.trim(); }).filter(Boolean) : []; }
  function allTags() { var o = {}; S.data.R.forEach(function (r) { tagList(r).forEach(function (t) { o[t] = (o[t] || 0) + 1; }); }); return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }); }
  function dayGroups(list, more) {
    var by = {}, order = [];
    list.forEach(function (r) { if (!by[r.date]) { by[r.date] = []; order.push(r.date); } by[r.date].push(r); });
    return order.map(function (d) {
      var ds = sum(by[d].filter(counted), function (r) { return r.amt; });
      return '<div class="dayh"><span>' + dayLabel(d) + '</span><b class="num">' + (ds ? sils(ds) : '') + '</b></div>' + by[d].map(function (r) { return txRow(r, true); }).join('');
    }).join('') + (more || '');
  }
  function rerender() { var y = window.scrollY; render(); window.scrollTo(0, y); }

  // review inbox: ids he has already seen live in this browser
  function loadSeen() {
    var raw = null; try { raw = localStorage.getItem('hk_seen'); } catch (e) {}
    S.seen = {};
    var ids = null; if (raw) try { ids = JSON.parse(raw); } catch (e) {} // a broken saved list counts as no list
    if (!Array.isArray(ids)) raw = null;
    if (!raw) { S.data.R.forEach(function (r) { S.seen[r.id] = 1; }); persistSeen(); }
    else ids.forEach(function (id) { S.seen[id] = 1; });
  }
  function persistSeen() {
    var live = {}; S.data.R.forEach(function (r) { live[r.id] = 1; });
    try { localStorage.setItem('hk_seen', JSON.stringify(Object.keys(S.seen).filter(function (k) { return live[k]; }))); } catch (e) {}
  }
  function reviewList() {
    return S.data.R.filter(function (r) { return !S.seen[r.id] || (r.cat === 'לא מסווג' && r.type === 'הוצאה'); }).sort(byDateDesc);
  }
  function reviewCard() {
    var L = reviewList(); if (!L.length) return '';
    var unc = L.filter(function (r) { return r.cat === 'לא מסווג'; }).length;
    return box('rv', 'לבדיקה', (L.length === 1 ? 'תנועה אחת' : L.length + ' תנועות') + (unc ? ' · ' + unc + ' בלי קטגוריה' : ''),
      dayGroups(L.slice(0, 5)) + '<div class="pills" style="margin-top:8px"><button class="tick" data-act="seenall">✓ ראיתי הכל</button>' + (L.length > 5 ? '<button class="tick" data-act="review">כל ה-' + L.length + '</button>' : '') + '</div>' +
      '<div class="foot">תנועות חדשות מאז הביקור הקודם, ותנועות בלי קטגוריה. לחיצה על תנועה: לשנות קטגוריה, שם או תגית.</div>', '');
  }

  // ---------- subscriptions: detected from repeating charges, he approves or rejects ----------
  var NOT_SUB = { 'טיפול אישי': 1, 'העברות לאחרים': 1, 'בין החשבונות שלי': 1, 'העברות מאחרים': 1, 'כבר בגיליון מהכרטיס': 1, 'קרן כספית / ני"ע': 1, 'חיסכון ופיקדונות': 1, 'סופר ומכולת': 1 };
  // one key per merchant, whatever the card adds to the description (numbers, *, country)
  function subKey(d) { var w = String(d).toUpperCase().replace(/[*\d\-.\/]+/g, ' ').trim().split(/\s+/); return w.slice(0, 2).join(' ') || String(d); }
  function detectSubs() {
    var D = S.data, c = cur(), prev = [1, 2, 3, 4].map(function (k) { return addM(c, -k); }), by = {};
    D.R.filter(function (r) { return r.type === 'הוצאה' && !r.inst && (r.month === c || prev.indexOf(r.month) >= 0); }).forEach(function (r) {
      var key = subKey(r.desc), o = by[key] || (by[key] = { desc: key, name: r.name, cat: r.cat, m: {}, last: r });
      o.m[r.month] = (o.m[r.month] || 0) - r.amt; if (r.date > o.last.date) o.last = r;
    });
    var out = [];
    Object.keys(by).forEach(function (k) {
      var o = by[k], st = D.subs[k], vals = prev.filter(function (x) { return o.m[x]; }).map(function (x) { return o.m[x]; }).sort(function (a, b) { return a - b; });
      var steady = vals.length >= 3 && vals[vals.length - 1] <= vals[0] * 1.3 + 2;
      var digital = o.cat === 'מנויים ודיגיטל' && vals.length + (o.m[c] ? 1 : 0) >= 2;
      if (!(st && st.status) && (NOT_SUB[o.cat] || !(steady || digital))) return;
      o.amt = st && st.amt ? st.amt : vals.length ? vals[Math.floor(vals.length / 2)] : (o.m[c] || 0);
      o.status = st ? st.status : ''; o.now = !!o.m[c];
      out.push(o);
    });
    return out.sort(function (a, b) { return b.amt - a.amt; });
  }
  function subsCard() {
    var L = detectSubs(), act = L.filter(function (o) { return o.status === 'פעיל'; }), pend = L.filter(function (o) { return !o.status; }), rest = L.filter(function (o) { return o.status && o.status !== 'פעיל'; });
    var t = sum(act, function (o) { return o.amt; });
    var line = function (o) {
      var tag = !o.status ? '<span class="tag w">לאשר</span>' : o.status === 'פעיל' ? '<span class="tag g">מנוי</span>' : '<span class="tag">' + esc(o.status) + '</span>';
      return row(catAv(o.cat) + '<span class="subnm">' + esc(o.name) + '</span> ' + tag, fmt(o.amt),
        'ירד לאחרונה ב-' + dmy(o.last.date) + (o.status === 'פעיל' && !o.now ? ' · <span class="warnc">עוד לא ירד החודש</span>' : '') + ' · לחיצה לעריכה',
        ' data-subedit="' + esc(o.desc) + '"');
    };
    return box('sub', 'מנויים פעילים', act.length ? ils(t) + ' בחודש · ' + ils(t * 12) + ' בשנה' : 'זוהו ' + L.length + ' חיובים חוזרים',
      (pend.length ? '<div class="foot" style="margin:0 0 2px">לאשר: ' + pend.length + ' חיובים שחוזרים כל חודש</div>' + pend.map(line).join('') : '') +
      (act.length ? '<div class="foot" style="margin:8px 0 2px">מאושרים</div>' + act.map(line).join('') : '') + (!L.length ? '<div class="empty">לא זוהו חיובים חוזרים.</div>' : ''),
      rest.map(line).join('') + '<div class="foot">הזיהוי: אותו בית עסק ב-3 מתוך 4 החודשים הקודמים בסכום דומה, או קטגוריית מנויים ודיגיטל. לחיצה על מנוי: שינוי שם, סכום וסטטוס. ההחלטות נשמרות בלשונית "מנויים".</div>', rest.length ? 'נדחו ובוטלו (' + rest.length + ')' : 'איך זה עובד');
  }

  /** One subscription: its name (as shown everywhere), its monthly amount and its status. */
  function subSheet(desc) {
    var o = detectSubs().filter(function (x) { return x.desc === desc; })[0]; if (!o) return;
    var stv = o.status, ST = [['פעיל', 'מנוי פעיל'], ['בוטל', 'בוטל'], ['לא מנוי', 'לא מנוי'], ['', 'בלי סימון']]; // '' = back to "to approve"
    openSheet('מנוי', '<label class="fld">שם</label><input class="inp" id="sb-n" maxlength="60" value="' + esc(o.name) + '">' +
      '<label class="fld">סכום חודשי ₪</label><input class="inp" type="number" inputmode="decimal" min="0" step="0.01" id="sb-a" value="' + (Math.round(o.amt * 100) / 100) + '">' +
      '<label class="fld">סטטוס</label><div class="pills" id="sb-s">' + ST.map(function (x) { return '<button class="chip' + (x[0] === stv ? ' on' : '') + '" data-v="' + esc(x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div class="foot">ירד לאחרונה ב-' + dmy(o.last.date) + ', ' + esc(o.last.desc) + '.</div><button class="btn pri" id="sb-save">שמירה</button>', function () {
      document.getElementById('sb-s').onclick = function (e) { var b = e.target.closest('.chip'); if (!b) return; stv = b.getAttribute('data-v'); [].forEach.call(this.children, function (c) { c.classList.toggle('on', c === b); }); };
      document.getElementById('sb-save').onclick = function () {
        var btn = this, nm = document.getElementById('sb-n').value.trim(), am = Math.abs(parseFloat(document.getElementById('sb-a').value));
        if (!(am >= 0)) { toast('סכום לא תקין'); return; }
        var jobs = [['saveSub', o.desc, stv, am]], raw = o.last.desc;
        if (nm && nm !== o.name) jobs.push(['saveName', raw, nm === autoName(raw) ? '' : nm]);
        btn.disabled = true; btn.textContent = 'שומר…';
        gsRun(jobs, function () {
          S.data.subs[o.desc] = { status: stv, amt: am };
          if (nm && nm !== o.name) { if (nm === autoName(raw)) { delete S.names[raw]; delete S.namesK[nameKey(raw)]; } else { S.names[raw] = nm; S.namesK[nameKey(raw)] = nm; } S.data.R.forEach(function (x) { if (nameKey(x.desc) === nameKey(raw)) x.name = dispName(x.desc); }); }
          closeSheet(); rerender(); buzz(12); toast('נשמר');
        }, function (e) { btn.disabled = false; btn.textContent = 'שמירה'; toast('השמירה נכשלה: ' + e); });
      };
    });
  }

  // ---------- goals with progress ----------
  function goalsCard() {
    var D = S.data, G = D.G.goals, L = latestAssets();
    var body = G.length ? G.map(function (g) {
      var a = g.track ? L.filter(function (x) { return (x.name + ' ' + x.company).indexOf(g.track) >= 0; }) : [];
      var have = a.length ? sum(a, function (x) { return x.v; }) : ytdSaved();
      var p = g.amt ? Math.min(1, have / g.amt) : 0, left = g.month ? monthsBetween(cur(), g.month) : 0;
      return row(esc(g.name) + (g.month ? ' <span class="mute">· עד ' + mName(g.month, true) + '</span>' : ''), fmt(have) + ' <span class="mute" style="font-weight:400">/ ' + fmt(g.amt) + '</span>',
        Math.round(p * 100) + '%' + (a.length ? ' · לפי ' + esc(a.map(function (x) { return x.name; }).join(', ')) : ' · לפי החיסכון מתחילת השנה') + (left > 0 && have < g.amt ? ' · חסר ' + fmt(g.amt - have) + ', ≈ ' + fmt((g.amt - have) / left) + ' בחודש' : have >= g.amt ? ' · <span class="good">הושג</span>' : ''),
        '', bulletBar(have, g.amt, Math.max(have, g.amt) * 1.02, '', 'var(--good)'));
    }).join('') : '<div class="empty">אין עדיין יעדים. מוסיפים שורה בלשונית "יעדים": סוג "יעד", שם (למשל "קרן חירום"), תאריך יעד (2027-12), סכום, ובעמודת ההערה שם המוצר למעקב (למשל "קרן כספית"). בלי מוצר, ההתקדמות נמדדת לפי החיסכון מתחילת השנה.</div>';
    return box('gl', 'יעדים', G.length ? G.length + ' יעדים' : '', body, '');
  }
  function ytdSaved() { var y = cur().slice(0, 4); return sum(S.data.months.filter(function (m) { return m.slice(0, 4) === y && incKnown(m); }), function (m) { return inc(m) - exp(m); }); }

  // ---------- assets ----------
  function latestAssets() {
    var latest = {}; S.data.A.forEach(function (a) { var k = a.name + '|' + a.company; if (!latest[k] || a.date > latest[k].date) latest[k] = a; });
    return Object.keys(latest).map(function (k) { return latest[k]; });
  }
  function prevAsset(a) { return S.data.A.filter(function (x) { return x.name === a.name && x.company === a.company && x.date < a.date; }).sort(function (x, y) { return x.date < y.date ? 1 : -1; })[0]; }
  function netWorthAt(d) {
    // each counted product: its last value up to d; a product first recorded later counts at its first value
    var o = {}; S.data.A.forEach(function (a) { if (!a.counted) return; var k = a.name + '|' + a.company, x = o[k];
      if (!x) o[k] = a; else if (a.date <= d ? (x.date > d || a.date > x.date) : (x.date > d && a.date < x.date)) o[k] = a; });
    var ks = Object.keys(o); return ks.length ? sum(ks, function (k) { return o[k].v; }) : 0;
  }
  var LINKS = [
    [/אנליסט/, 'https://amitim.analyst.co.il/auth/login?redirectUrl=%2Flobby'],
    [/מיטב/, 'https://customers.meitav.co.il/v2/login/loginAmit'],
    [/אקסלנס/, 'https://extradepro.xnes.co.il/app'],
    [/One ?Zero|וואן ?זירו/i, 'intent://#Intent;package=il.co.firstdigitalbank;S.browser_fallback_url=https%3A%2F%2Fplay.google.com%2Fstore%2Fapps%2Fdetails%3Fid%3Dil.co.firstdigitalbank;end']
  ];
  function linkOf(a) { var t = a.name + ' ' + a.company; for (var i = 0; i < LINKS.length; i++) if (LINKS[i][0].test(t)) return LINKS[i][1]; return ''; }
  function isFund(a) { return /כספית/.test(a.name) && /One ?Zero/i.test(a.company); }
  // published expense ratio of a known ETF (general info)
  var ETF_FEE = { 'SPDR S&P 500 ETF TRUST': 0.0945 };
  function feePct(a) {
    if (isFund(a)) { var F = S.data.F.info; return (num(F['דמי ניהול %']) || 0) + (num(F['דמי נאמנות %']) || 0); }
    var f = String(a.fee || ''), m = /([\d.]+)%\s*מצבירה/.exec(f) || (/%/.test(f) && !/מהפקדה/.test(f) ? /([\d.]+)%/.exec(f) : null);
    return m ? +m[1] : null;
  }
  function feeYear(a) {
    var p = feePct(a), v = p != null ? a.v * p / 100 : 0, note = p != null ? p + '% מהצבירה' : '';
    var m = /([\d.]+)\s*₪ לחודש/.exec(String(a.fee || '')); if (m) { v += +m[1] * 12; note = (note ? note + ' + ' : '') + m[1] + ' ₪ לחודש'; }
    if (/אקסלנס/.test(a.company)) { lastHold().forEach(function (x) { if (ETF_FEE[x.name]) { v += x.v * ETF_FEE[x.name] / 100; note += ' + ' + ETF_FEE[x.name] + '% בקרן הסל (בתוך המחיר)'; } }); }
    return { v: v, note: note, known: p != null || !!m };
  }
  // yearly return estimate: the fund's published 12 months, or a pension's year-to-date stretched to a year
  function retOf(a) {
    if (isFund(a)) { var F = S.data.F, ms = F.months.slice(-12).filter(function (x) { return x.ret != null; }); return { y: num(F.info['12 חודשים %']), m: ms.length ? sum(ms, function (x) { return x.ret; }) / ms.length : null, how: '12 חודשים אחרונים, מהקרן' }; }
    if (a.ytd != null) { var n = +a.date.slice(5, 7); if (n < 1) return null; var mm = Math.pow(1 + a.ytd, 1 / n) - 1; return { y: (Math.pow(1 + mm, 12) - 1) * 100, m: mm * 100, how: 'מתחילת השנה ' + (a.ytd * 100).toFixed(1) + '% ב-' + n + ' חודשים, בקצב שנתי' }; }
    if (/אקסלנס/.test(a.company)) { var H = lastHold().filter(function (x) { return !x.frozen && x.cost; }); if (!H.length) return null; var v = sum(H, function (x) { return x.v; }), pl = sum(H, function (x) { return x.pl || 0; }); return { cost: pl / (v - pl) * 100, how: 'מעלות הקנייה, לא שנתי' }; }
    return null;
  }
  function pct(v, d) { return v == null ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d == null ? 1 : d) + '%'; }
  function returnsCard(list) {
    var rows = list.slice().sort(function (a, b) { return b.v - a.v; }).map(function (a) {
      var r = retOf(a), f = feeYear(a);
      return row(esc(a.name) + ' <span class="mute">· ' + esc(a.company) + '</span>', r ? (r.y != null ? '<span class="' + (r.y >= 0 ? 'good' : 'bad') + '">' + pct(r.y) + '</span> <span class="mute" style="font-weight:400">בשנה</span>' : '<span class="' + (r.cost >= 0 ? 'good' : 'bad') + '">' + pct(r.cost) + '</span> <span class="mute" style="font-weight:400">מעלות</span>') : '<span class="mute">—</span>',
        (r ? (r.m != null ? 'בממוצע ' + pct(r.m, 2) + ' לחודש · ' : '') + r.how : 'אין נתוני תשואה') + ' · דמי ניהול ' + (f.known ? '≈ ' + ils(f.v) + ' בשנה' : 'לא ידוע'), ' data-asset="' + esc(a.name + '|' + a.company) + '"');
    });
    var fees = sum(list, function (a) { return feeYear(a).v; });
    return box('fee', 'תשואה ודמי ניהול', 'דמי ניהול ≈ ' + ils(fees) + ' בשנה', rows.join(''),
      '<div class="foot">התשואות כפי שפורסמו או מחושבות מהנתונים שרשמת, לפני מס. דמי הניהול בשקלים: אחוז מהצבירה כפול השווי הנוכחי, ועוד דמי ניהול קבועים. דמי ההפקדה בפנסיה לא נכללים. זה מידע כללי, לא ייעוץ השקעות.</div>', 'איך זה מחושב');
  }
  function lastHold() { var H = S.data.H; if (!H.length) return []; var d = H.map(function (x) { return x.date; }).sort().pop(); return H.filter(function (x) { return x.date === d; }); }
  function fundCard() {
    var F = S.data.F, I = F.info; if (!I['שם']) return '';
    var fee = (num(I['דמי ניהול %']) || 0) + (num(I['דמי נאמנות %']) || 0), mine = latestAssets().filter(isFund)[0];
    var ms = F.months.slice(-12), avgM = ms.length ? sum(ms, function (x) { return x.ret || 0; }) / ms.length : null;
    return box('fund', esc(I['שם']), 'עודכן ' + dmy(String(I['עודכן'] || '')) + ' · פעם בחודש', '<div class="strip">' +
      '<div><div class="l">דמי ניהול</div><div class="v num" style="font-size:17px">' + (+fee.toFixed(3)) + '%</div><div class="d">' + (mine ? '≈ ' + ils(mine.v * fee / 100) + ' בשנה' : '') + '</div></div>' +
      '<div><div class="l">מתחילת השנה</div><div class="v num good" style="font-size:17px">' + pct(num(I['מתחילת השנה %']), 2) + '</div><div class="d">החודש ' + pct(num(I['מתחילת החודש %']), 2) + '</div></div>' +
      '<div><div class="l">12 חודשים</div><div class="v num good" style="font-size:17px">' + pct(num(I['12 חודשים %']), 2) + '</div><div class="d">בממוצע ' + pct(avgM, 2) + ' לחודש</div></div></div>' +
      '<div class="chart" style="margin-top:8px"><canvas id="ch-fund"></canvas></div><div class="foot">תשואה לפי חודש. הקו: הממוצע החודשי.</div>',
      row('מסלול', esc(I['סיווג'] || '—')) + row('דמי ניהול / נאמנות / הוספה', esc(I['דמי ניהול %']) + '% / ' + esc(I['דמי נאמנות %']) + '% / ' + esc(I['דמי הוספה %']) + '%') +
      row('24 חודשים', pct(num(I['24 חודשים %']), 2)) + row('מח"מ', esc(I['מח"מ (שנים)'] || '—') + ' שנים') + row('מחיר', esc(I['מחיר']) + ' <span class="mute" style="font-weight:400">ל-' + dmy(String(I['נכון ל'] || '')) + '</span>') +
      row('גודל הקרן', fmt(num(I['גודל הקרן (מיליון ₪)']) || 0) + ' מיליון ₪') +
      ms.slice().reverse().map(function (x) { return row(mName(x.m), pct(x.ret, 2)); }).join('') +
      '<div class="foot">מקור: ' + esc(I['מקור']) + ', נמשך פעם בחודש בהרצה הלילית. תשואה חודשית: מחיר סוף החודש מול סוף החודש הקודם. מידע כללי, לא ייעוץ.</div>', 'פרטים ותשואה לפי חודש');
  }
  function holdingsCard() {
    var H = lastHold().slice(); if (!H.length) return '';
    var live = H.filter(function (x) { return !x.frozen; }), tot = sum(live, function (x) { return x.v; }), pl = sum(live, function (x) { return x.pl || 0; });
    H.sort(function (a, b) { return b.v - a.v; });
    return box('hold', 'אחזקות בתיק אקסלנס', 'נכון ל-' + dmy(H[0].date), H.map(function (x) {
      return row(esc(x.name) + (x.frozen ? ' <span class="tag w">מוקפא</span>' : ''), fmt(x.v),
        fmt(x.qty) + ' יח׳ × ' + (x.px != null ? pvw(x.px) : '—') + (x.chg != null ? ' · מעלות <span class="' + (x.chg >= 0 ? 'good' : 'bad') + '">' + pct(x.chg) + '</span>' : '') + (x.pl != null ? ' (' + sils(x.pl) + ')' : '') + (x.day != null ? ' · היום ' + pct(x.day, 2) : '') + (x.share != null ? ' · ' + Math.round(x.share) + '% מהתיק' : ''), '',
        bulletBar(x.v, null, H[0].v, '', x.frozen ? 'var(--text-3)' : 'var(--violet)'));
    }).join('') + '<div class="foot">סחיר: <b class="num" style="color:var(--text)">' + ils(tot) + '</b> · רווח מעלות <span class="' + (pl >= 0 ? 'good' : 'bad') + '">' + sils(pl) + '</span>. MCTA מושעית ולא נספרת בשווי הנקי.</div>', '');
  }
  function assetSheet(key) {
    var D = S.data, p = key.split('|'), hist = D.A.filter(function (x) { return x.name === p[0] && x.company === p[1]; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    if (!hist.length) return; var a = hist[0], r = retOf(a), f = feeYear(a), ln = linkOf(a);
    var body = '<div class="hero-n">' + ils(a.v) + '</div><div class="foot" style="margin:0 0 8px">נכון ל-' + dmy(a.date) + '/' + a.date.slice(2, 4) + (a.note ? ' · ' + esc(a.note) : '') + '</div>' +
      (ln ? '<a class="btn pri" href="' + esc(ln) + '" target="_blank" rel="noopener">כניסה ל-' + esc(a.company) + (/^intent:/.test(ln) ? ' (אפליקציה, באנדרואיד)' : '') + '</a>' : '') +
      '<div class="strip" style="margin-top:12px"><div><div class="l">תשואה שנתית</div><div class="v num" style="font-size:16px">' + (r ? (r.y != null ? pct(r.y) : pct(r.cost) + ' מעלות') : '—') + '</div></div>' +
      '<div><div class="l">ממוצע חודשי</div><div class="v num" style="font-size:16px">' + (r && r.m != null ? pct(r.m, 2) : '—') + '</div></div>' +
      '<div><div class="l">דמי ניהול בשנה</div><div class="v num" style="font-size:16px">' + (f.known ? '≈ ' + fmt(f.v) : '—') + '</div></div></div>' +
      (r ? '<div class="foot">' + r.how + (f.note ? ' · דמי ניהול: ' + esc(f.note) : '') + '</div>' : '');
    if (isFund(a)) body += '<div class="foot" style="margin:10px 0 2px">תשואה לפי חודש</div>' + D.F.months.slice(-12).reverse().map(function (x) { return row(mName(x.m), pct(x.ret, 2)); }).join('');
    body += '<div class="foot" style="margin:10px 0 2px">היסטוריית עדכונים</div>' + hist.map(function (x, i) {
      var pv = hist[i + 1]; return row(dmy(x.date) + '/' + x.date.slice(2, 4), fmt(x.v), pv ? (x.v >= pv.v ? '<span class="good">▲ ' : '<span class="bad">▼ ') + fmt(Math.abs(x.v - pv.v)) + ' (' + pct((x.v - pv.v) / (pv.v || 1) * 100) + ')</span> מהעדכון הקודם, כולל הפקדות ומשיכות' : 'העדכון הראשון');
    }).join('');
    openSheet(a.name + ' · ' + a.company, body);
  }

  // ---------- sheets: splits, transaction details, manual add, unclassified ----------
  function byCatList(L) { var o = {}; L.forEach(function (r) { o[r.cat] = (o[r.cat] || 0) - r.amt; }); return Object.keys(o).map(function (c) { return { c: c, v: o[c] }; }).sort(function (a, b) { return b.v - a.v; }); }
  function segSheet(kind, k) {
    var m = S.month, L = rowsOf(m, 'הוצאה').filter(function (r) { return kind === 'fx' ? (k === 'fixed') === !!r.fixed : payKey(r) === k; }).sort(byDateDesc);
    var t = -sum(L, function (r) { return r.amt; }), by = byCatList(L);
    openSheet((kind === 'fx' ? (k === 'fixed' ? 'הוצאות קבועות' : 'הוצאות משתנות') : k) + ' · ' + mName(m),
      '<div class="hero-n">' + ils(t) + '</div><div class="foot" style="margin:0 0 6px">' + L.length + ' תנועות</div>' +
      by.filter(function (x) { return x.v > 0.5; }).slice(0, 6).map(function (x) { return row(catTag(x.c), fmt(x.v), null, ' data-cat="' + esc(x.c) + '"', bulletBar(x.v, null, by[0].v, '', catCol(x.c))); }).join('') +
      '<div class="foot" style="margin:10px 0 0">התנועות</div>' + dayGroups(L));
  }
  function uncSheet(review) {
    var L = review ? reviewList() : S.data.R.filter(function (r) { return r.cat === 'לא מסווג'; }).sort(byDateDesc);
    openSheet(review ? 'לבדיקה' : 'לא מסווגות', (L.length ? dayGroups(L) : '<div class="empty">אין. הכל מסווג.</div>') +
      '<div class="foot">לחיצה על תנועה פותחת אותה לסיווג. אפשר לסמן שהסיווג יחול על כל התנועות מאותו בית עסק, גם בעתיד.</div>');
  }
  function txDetail(id) {
    var r = findTx(id); if (!r) return;
    var same = S.data.R.filter(function (x) { return x.desc === r.desc; }).sort(byDateDesc), tags = allTags();
    // v5: a split transaction is edited as a whole (its parts share the original id)
    var base = r.parent || r.id, parts = S.data.R.filter(function (x) { return (x.parent || x.id) === base; }), isSplit = !!r.parent;
    var total = Math.round(Math.abs(sum(parts, function (x) { return x.amt; })) * 100) / 100;
    var specOf = function (L) { return L.map(function (x) { return x[0] + ': ' + (+(+x[1]).toFixed(2)); }).join('; '); };
    var oldSpec = isSplit ? specOf(parts.map(function (x) { return [x.cat, Math.abs(x.amt)]; })) : '';
    var tot = -sum(same.filter(function (x) { return x.type === 'הוצאה'; }), function (x) { return x.amt; });
    var body = '<div style="display:flex;gap:12px;align-items:center;margin:4px 0 8px">' + catAv(r.cat, true) + '<div style="flex:1;min-width:0"><div style="font-size:16px;font-weight:700;overflow-wrap:anywhere">' + esc(r.name) + '</div>' +
      '<div class="foot" style="margin:1px 0 0">' + dayLabel(r.date) + ' · <span class="ctag">' + esc(r.card) + '</span> · ' + esc(r.type) + (r.fixed ? ' · קבועה' : '') + '</div></div>' +
      '<div class="num pv ' + (r.amt > 0 ? 'good' : '') + '" style="font-size:19px;font-weight:700;direction:ltr">' + (r.amt < 0 ? '−' : '+') + fmt(Math.abs(r.amt)) + '</div></div>' +
      '<div class="foot" style="margin:0">תיאור מקורי: ' + esc(r.desc) + (r.note ? ' · ' + esc(r.note) : '') + '</div>' +
      '<div id="td-one"' + (isSplit ? ' style="display:none"' : '') + '><label class="fld">קטגוריה</label><select class="inp" id="td-cat">' + catOptions(r.cat) + '</select>' +
      '<label class="chk"><input type="checkbox" id="td-rule"' + (same.length > 1 ? ' checked' : '') + '><span>להחיל על כל התנועות מבית העסק הזה (' + same.length + '), וגם על הבאות</span></label>' +
      '<div class="pills" style="margin-top:8px"><button class="tick" id="sp-on">✂ פיצול לכמה קטגוריות</button></div></div>' +
      '<div id="td-sp"' + (isSplit ? '' : ' style="display:none"') + '><label class="fld">פיצול בין קטגוריות <span class="mute">(סה"כ ' + ils(total) + ')</span></label><div id="sp-rows"></div>' +
      '<div class="pills" style="margin-top:8px"><button class="tick" id="sp-add">+ עוד קטגוריה</button><button class="tick" id="sp-off">בלי פיצול</button></div><div class="foot" id="sp-left"></div></div>' +
      '<label class="fld">תגיות <span class="mute">(מופרדות בפסיק)</span></label><input class="inp" id="td-tags" value="' + esc(r.tags) + '" placeholder="למשל: אילת 2027, יום הולדת לאמא">' +
      (tags.length ? '<div class="pills" id="td-tp">' + tags.slice(0, 10).map(function (t) { return '<button class="tick" data-tag="' + esc(t) + '">#' + esc(t) + '</button>'; }).join('') + '</div>' : '') +
      '<label class="fld">שם תצוגה</label><input class="inp" id="td-name" value="' + esc(r.name) + '" placeholder="' + esc(autoName(r.desc)) + '">' +
      '<button class="btn pri" id="td-save">שמירה</button>' +
      '<div class="foot">נשמר בגיליון: הקטגוריה והתגיות בלשונית "עקיפות" (נשארות גם אחרי הבנייה הלילית), החוק בלשונית "קטגוריות", השם בלשונית "שמות תצוגה".</div>' +
      '<div class="foot" style="margin:14px 0 2px">כל התנועות מ' + esc(r.name) + ': ' + same.length + (tot ? ' · ' + ils(tot) + ' סה"כ' : '') + '</div>' + same.slice(0, 15).map(function (x) { return txRow(x); }).join('');
    openSheet('פרטי תנועה', body, function () {
      var splitMode = isSplit, spRows = isSplit ? parts.map(function (x) { return [x.cat, Math.abs(x.amt)]; }) : [[r.cat, total], ['לא מסווג', 0]];
      var $ = function (x) { return document.getElementById(x); };
      var spLeft = function () {
        var left = Math.round((total - sum(spRows, function (x) { return +x[1] || 0; })) * 100) / 100;
        var a2 = function (v) { return pvw((+v.toFixed(2)).toLocaleString('en-US') + ' ₪'); };
        // agorot left over (under 1 ₪) go to the last category, as the server does
        $('sp-left').innerHTML = Math.abs(left) < 1 ? '<span class="good">✓ מתחלק' + (Math.abs(left) >= 0.01 ? ' (ההפרש של ' + a2(Math.abs(left)) + ' לשורה האחרונה)' : ' בדיוק') + '</span>' : left > 0 ? 'נשאר לחלק: <b>' + a2(left) + '</b>' : '<span class="bad">יותר מהסכום ב-' + a2(-left) + '</span>';
        return left;
      };
      var spDraw = function () {
        $('sp-rows').innerHTML = spRows.map(function (x, i) {
          return '<div class="sp-row"><select class="inp sp-c" data-i="' + i + '">' + catOptions(x[0]) + '</select><input class="inp sp-a" type="number" inputmode="decimal" step="0.01" min="0" data-i="' + i + '" value="' + (x[1] ? +(+x[1]).toFixed(2) : '') + '" placeholder="₪">' +
            (spRows.length > 2 ? '<button class="tick sp-x" data-i="' + i + '">✕</button>' : '') + '</div>'; }).join('');
        Array.prototype.forEach.call(document.querySelectorAll('#sp-rows .sp-c'), function (el) { el.onchange = function () { spRows[+el.getAttribute('data-i')][0] = el.value; }; });
        Array.prototype.forEach.call(document.querySelectorAll('#sp-rows .sp-a'), function (el) { el.oninput = function () { spRows[+el.getAttribute('data-i')][1] = Math.abs(parseFloat(el.value)) || 0; spLeft(); }; });
        Array.prototype.forEach.call(document.querySelectorAll('#sp-rows .sp-x'), function (el) { el.onclick = function () { spRows.splice(+el.getAttribute('data-i'), 1); spDraw(); }; });
        spLeft();
      };
      $('sp-on').onclick = function () { splitMode = true; $('td-one').style.display = 'none'; $('td-sp').style.display = ''; spRows[0][0] = $('td-cat').value; spDraw(); };
      $('sp-off').onclick = function () { splitMode = false; $('td-sp').style.display = 'none'; $('td-one').style.display = ''; };
      $('sp-add').onclick = function () { var l = spLeft(); spRows.push(['לא מסווג', l > 0 ? l : 0]); spDraw(); };
      if (isSplit) spDraw();
      Array.prototype.forEach.call(document.querySelectorAll('#td-tp [data-tag]'), function (b) { b.onclick = function () {
        var el = document.getElementById('td-tags'), cur = el.value.split(',').map(function (x) { return x.trim(); }).filter(Boolean), t = b.getAttribute('data-tag');
        if (cur.indexOf(t) < 0) cur.push(t); el.value = cur.join(', '); }; });
      document.getElementById('td-save').onclick = function () {
        var btn = this, cat = document.getElementById('td-cat').value, rule = document.getElementById('td-rule').checked && same.length > 1;
        var tg = document.getElementById('td-tags').value.split(',').map(function (x) { return x.trim(); }).filter(Boolean).join(', ');
        var nm = document.getElementById('td-name').value.trim(), jobs = [];
        var newSpec = '';
        if (splitMode) {
          var L = spRows.filter(function (x) { return x[1] > 0; });
          if (L.length < 2) { toast('בפיצול צריך לפחות שתי קטגוריות עם סכום'); return; }
          if (Math.abs(spLeft()) >= 1) { toast('הסכומים צריכים להסתכם ב-' + (+total.toFixed(2)) + ' ₪'); return; }
          newSpec = specOf(L); rule = false;
        }
        var ruleNeeded = rule && same.some(function (x) { return x.cat !== cat; }), splitChanged = newSpec !== oldSpec;
        if (splitChanged || (!splitMode && cat !== r.cat) || tg !== r.tags || ruleNeeded)
          jobs.push(['saveTx', { id: base, cat: splitMode ? '' : cat, tags: tg, desc: r.desc, rule: ruleNeeded, split: newSpec }]);
        if (nm && nm !== r.name) jobs.push(['saveName', r.desc, nm === autoName(r.desc) ? '' : nm]);
        if (!jobs.length) { S.seen[r.id] = 1; persistSeen(); closeSheet(); rerender(); return; }
        btn.disabled = true; btn.textContent = 'שומר…';
        gsRun(jobs, function () {
          if (splitChanged || isSplit) localSplit(base, newSpec, cat, tg);
          else { (ruleNeeded ? same : [r]).forEach(function (x) { x.cat = cat; x.type = typeFor(cat, x.type, x.amt); }); r.tags = tg; }
          if (nm && nm !== r.name) { if (nm === autoName(r.desc)) { delete S.names[r.desc]; delete S.namesK[nameKey(r.desc)]; } else { S.names[r.desc] = nm; S.namesK[nameKey(r.desc)] = nm; } same.forEach(function (x) { x.name = dispName(x.desc); }); }
          S.seen[r.id] = 1; persistSeen(); closeSheet(); rerender(); buzz(12); toast(ruleNeeded ? 'נשמר, לכל ' + same.length + ' התנועות מבית העסק' : 'נשמר');
        }, function (e) { btn.disabled = false; btn.textContent = 'שמירה'; toast('השמירה נכשלה: ' + e); });
      };
    });
  }
  function manualSheet() {
    var D = S.data;
    openSheet('תנועה ידנית', '<div class="pills" id="mn-t"><button class="chip on" data-v="הוצאה">הוצאה</button><button class="chip" data-v="הכנסה">הכנסה</button></div>' +
      '<div class="fgrid"><div><label class="fld">תאריך</label><input class="inp" type="date" id="mn-d" value="' + D.today + '" max="' + D.today + '"></div>' +
      '<div><label class="fld">סכום ₪</label><input class="inp" type="number" inputmode="decimal" min="0" step="0.01" id="mn-a" placeholder="0"></div></div>' +
      '<label class="fld">תיאור</label><input class="inp" id="mn-s" placeholder="למשל: העברה בנקאית, מזומן">' +
      '<label class="fld">קטגוריה</label><select class="inp" id="mn-c">' + catOptions('לא מסווג') + '</select>' +
      '<div class="fgrid"><div><label class="fld">מאיזה חשבון</label><select class="inp" id="mn-o">' + accOptions() + '</select></div><div><label class="fld">הערה</label><input class="inp" id="mn-n"></div></div>' +
      '<button class="btn pri" id="mn-save">הוספה</button>' +
      '<div class="foot">לתנועות שלא מגיעות לבד: מזומן, או תשלום מחשבון שלא במעקב (למשל דיסקונט). נשמר בלשונית "תנועות ידניות", נכנס לחישובים מיד ולטבלה המאוחדת בהרצה הלילית.</div>', function () {
      var type = 'הוצאה';
      Array.prototype.forEach.call(document.querySelectorAll('#mn-t .chip'), function (b) { b.onclick = function () { type = b.getAttribute('data-v');
        var mc = document.getElementById('mn-c'); if (type === 'הכנסה' && mc.value === 'לא מסווג') mc.value = 'הכנסות'; if (type === 'הוצאה' && mc.value === 'הכנסות') mc.value = 'לא מסווג';
        Array.prototype.forEach.call(document.querySelectorAll('#mn-t .chip'), function (x) { x.classList.toggle('on', x === b); }); }; });
      document.getElementById('mn-save').onclick = function () {
        var btn = this, d = document.getElementById('mn-d').value, a = Math.abs(parseFloat(document.getElementById('mn-a').value)), desc = document.getElementById('mn-s').value.trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !(a > 0) || !desc) { toast('חסר תאריך, סכום או תיאור'); return; }
        var p = { date: d, amount: type === 'הוצאה' ? -a : a, desc: desc, cat: document.getElementById('mn-c').value, source: document.getElementById('mn-o').value || 'ידני', note: document.getElementById('mn-n').value.trim() };
        btn.disabled = true; btn.textContent = 'שומר…';
        gsRun([['addManual', p]], function (id) {
          D.R.push({ date: d, month: d.slice(0, 7), source: p.source, desc: desc, name: dispName(desc), amt: p.amount, type: typeFor(p.cat, type, p.amount), cat: p.cat, fixed: false, note: 'נוסף ידנית', id: String(id), tags: '', card: p.source });
          if (D.months.indexOf(d.slice(0, 7)) < 0) { D.months.push(d.slice(0, 7)); D.months.sort(); }
          S.seen[String(id)] = 1; persistSeen(); closeSheet(); rerender(); buzz(12); toast('נוסף ל' + mName(d.slice(0, 7)));
        }, function (e) { btn.disabled = false; btn.textContent = 'הוספה'; toast('ההוספה נכשלה: ' + e); });
      };
    });
  }

  // ---------- sheets (bottom panels) ----------
  /** The accounts for a manual transaction: the profile's (banks first), then cash and "other". Without a profile: what the data shows. */
  function accOptions() {
    var A = (S.data.ACC || []).slice().sort(function (a, b) { return (a.kind === 'bank' ? 0 : 1) - (b.kind === 'bank' ? 0 : 1); });
    var L = A.map(function (a) { return a.kind === 'card' && a.last4 ? a.source + ' ' + a.last4 : a.source; }).filter(Boolean);
    if (!L.length) { var seen = {}; S.data.R.forEach(function (r) { var k = payKey(r); if (k && k !== 'מזומן' && !seen[k]) { seen[k] = 1; L.push(k); } }); }
    return L.concat(['מזומן', 'אחר']).map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('');
  }
  function openSheet(title, body, after) {
    document.getElementById('sh-t').textContent = title;
    document.getElementById('sh-b').innerHTML = body;
    document.getElementById('sheet').classList.add('on'); document.getElementById('scrim').classList.add('on');
    document.getElementById('sh-b').scrollTop = 0;
    if (after) after();
  }
  // the two lines of the month-end forecast that open a breakdown
  function eomPendSheet() {
    var a = latestAssets().filter(function (x) { return x.name === 'עובר ושב' && x.company === 'One Zero'; })[0]; if (!a) return;
    var pm = /^יתרה צפויה ([\d,]+) ₪ אחרי ([\d,]+) ₪/.exec(a.note || ''); if (!pm) return;
    // the bank gives only the total. The card's last days are listed beside it, as the likely source, not as a breakdown.
    var from = new Date(Date.parse(S.data.today) - 3 * 86400000).toISOString().slice(0, 10);
    var L = S.data.R.filter(function (r) { return r.type === 'הוצאה' && !isBank(r.source) && r.date >= from; }).sort(byDateDesc);
    openSheet('חיובים ממתינים',
      row('יתרה בעו"ש', ils(a.v), 'נכון ל-' + dmy(a.date)) + row('חיובים ממתינים', '−' + pm[2] + ' ₪') + row('יתרה צפויה', pm[1] + ' ₪', 'אחרי שהממתינים ירדו') +
      '<div class="foot">אלה עסקאות שאושרו בכרטיס והבנק כבר שריין להן כסף, אבל עוד לא ירדו מהחשבון. הבנק מוסר רק את הסכום הכולל, בלי רשימת העסקאות.</div>' +
      (L.length ? '<div class="foot" style="margin:14px 0 4px"><b>עסקאות הכרטיס מ-3 הימים האחרונים.</b> הממתינות הן בדרך כלל מהימים האלה. עסקה מהיום יכולה עוד לא להופיע כאן.</div>' + L.map(function (r) { return txRow(r); }).join('') : ''));
  }
  function eomDueSheet() {
    var due = fixedDue(cur());
    openSheet('קבועים שעוד צפויים · ' + mName(cur()),
      (due.length ? due.map(function (o) { return row(esc(o.name), '≈ ' + ils(o.last), 'ירד בפעם האחרונה ב-' + dmy(o.date)); }).join('') +
        row('<b>סך הכל</b>', '≈ ' + ils(sum(due, function (o) { return o.last; }))) : '<div class="empty">כל החיובים הקבועים כבר ירדו החודש.</div>') +
      '<div class="foot">חיוב קבוע שירד בלפחות שניים משלושת החודשים האחרונים ועוד לא ירד החודש. הסכום הוא של הפעם האחרונה.</div>');
  }
  function closeSheet() { document.getElementById('sheet').classList.remove('on'); document.getElementById('scrim').classList.remove('on'); if (S.shChart) { S.shChart.destroy(); S.shChart = null; } }
  function catSheet(c, m) {
    var D = S.data, t = D.G.cats.hasOwnProperty(c) ? D.G.cats[c] : null, list = rowsOf(m, 'הוצאה').filter(function (r) { return r.cat === c; });
    var v = -sum(list, function (r) { return r.amt; }), ms = []; for (var k = 11; k >= 0; k--) { var x = addM(cur(), -k); if (x >= D.months[0]) ms.push(x); }
    var avg = prev6(m).length ? sum(prev6(m), function (x) { return catExp(x, c); }) / prev6(m).length : null;
    var body = '<div class="strip"><div><div class="l">' + mOnly(m) + '</div><div class="v num">' + fmt(v) + '</div></div><div><div class="l">יעד</div><div class="v num">' + (t != null ? fmt(t) : '—') + '</div></div>' +
      '<div><div class="l">ממוצע 6 ח׳</div><div class="v num">' + (avg != null ? fmt(avg) : '—') + '</div></div></div>' +
      '<div class="chart" style="margin-top:10px"><canvas id="ch-sheet"></canvas></div>' +
      '<div class="foot" style="margin:8px 0 2px">' + list.length + ' תנועות ב' + mName(m) + '</div>' + (list.length ? dayGroups(list.sort(byDateDesc)) : '<div class="empty">אין.</div>');
    body += '<button class="btn" data-allc="1">כל התנועות בקטגוריה, בכל התקופה</button>';
    var canGoal = !!(window.HK && window.HK.call), gm = D.G.mode[c] === 'ידני' ? 'ידני' : '';
    if (canGoal) body += '<div class="foot" style="margin:16px 0 4px;color:var(--text-2);font-weight:600">היעד החודשי</div>' +
      '<div class="fgrid"><div><label class="fld">יעד ₪ בחודש</label><input class="inp" type="number" inputmode="decimal" min="0" step="10" id="gl-a" value="' + (t != null ? Math.round(t) : '') + '" placeholder="בלי יעד"></div>' +
      '<div><label class="fld">עדכון היעד</label><div class="pills" id="gl-m"><button class="chip' + (gm ? '' : ' on') + '" data-v="">לומד לבד</button><button class="chip' + (gm ? ' on' : '') + '" data-v="ידני">ידני</button></div></div></div>' +
      '<div class="foot">"לומד לבד": פעם בשבועיים היעד זז חצי דרך אל 90% מהממוצע. "ידני": נשאר כמו שקבעת.</div><button class="btn pri" id="gl-save">שמירת היעד</button>';
    openSheet(c, body, function () {
      var bb = document.querySelector('#sh-b [data-allc]'); if (bb) bb.onclick = function () { txSheet({ cat: c, scope: 'all' }); };
      if (canGoal) {
        document.getElementById('gl-m').onclick = function (e) { var b = e.target.closest('.chip'); if (!b) return; gm = b.getAttribute('data-v'); [].forEach.call(this.children, function (x) { x.classList.toggle('on', x === b); }); };
        document.getElementById('gl-save').onclick = function () {
          var btn = this, raw = document.getElementById('gl-a').value.trim(), a = raw === '' ? null : Math.round(Math.abs(parseFloat(raw)));
          if (raw !== '' && !(a >= 0)) { toast('סכום לא תקין'); return; }
          btn.disabled = true; btn.textContent = 'שומר…';
          gsRun([['saveGoal', { type: 'קטגוריה', name: c, month: '', amount: a, note: D.G.catNote[c] || '', mode: gm }]], function () {
            D.G.cats[c] = a; D.G.mode[c] = gm; closeSheet(); rerender(); buzz(12); toast('היעד נשמר');
          }, function (e) { btn.disabled = false; btn.textContent = 'שמירת היעד'; toast('השמירה נכשלה: ' + e); });
        };
      }
      if (!window.Chart) return;
      S.shChart = new Chart(document.getElementById('ch-sheet'), { type: 'bar', data: { labels: ms.map(function (x) { return MSHORT[+x.slice(5, 7) - 1]; }),
        datasets: [{ data: ms.map(function (x) { return Math.round(catExp(x, c)); }), backgroundColor: ms.map(function (x) { var cc = catCol(c); return x === m ? cc : cc + '99'; }), borderRadius: 4, maxBarThickness: 16 }] },
        options: lineGutter(baseOpts({ annotationLine: t, lines: [{ v: avg, label: 'ממוצע 6 ח׳', color: '#fbb315' }] })) });
    });
  }
  function txSheet(preset) {
    var D = S.data, st = Object.assign({ q: '', f: 'all', scope: 'month', card: '', cat: '', tag: '', from: '', to: '', n: 80 }, preset || {});
    var cards = {}; D.R.forEach(function (r) { cards[payKey(r)] = 1; });
    var opt = function (id, label, list) { return '<select class="inp" id="' + id + '"><option value="">' + label + '</option>' + list.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('') + '</select>'; };
    var draw = function () {
      var q = st.q.trim().toLowerCase(), ranged = st.from || st.to;
      var list = D.R.filter(function (r) {
        if (!ranged && st.scope === 'month' && r.month !== S.month) return false;
        if (st.from && r.date < st.from) return false; if (st.to && r.date > st.to) return false;
        if (st.f === 'exp' && r.type !== 'הוצאה') return false; if (st.f === 'inc' && r.type !== 'הכנסה') return false; if (st.f === 'fix' && !r.fixed) return false;
        if (st.card && payKey(r) !== st.card) return false; if (st.cat && r.cat !== st.cat) return false;
        if (st.tag && tagList(r).indexOf(st.tag) < 0) return false;
        return !q || (r.name + ' ' + r.desc + ' ' + r.cat + ' ' + r.note + ' ' + r.tags + ' ' + r.card).toLowerCase().indexOf(q) >= 0;
      }).sort(byDateDesc);
      var s2 = sum(list.filter(counted), function (r) { return r.amt; });
      document.getElementById('txl').innerHTML = '<div class="foot" style="margin:4px 0 2px">' + list.length + ' תנועות · ' + sils(s2) + (ranged ? ' · ' + (st.from ? 'מ-' + dmy(st.from) : '') + (st.to ? ' עד ' + dmy(st.to) : '') : st.scope === 'month' ? ' · ' + mName(S.month) : ' · כל התקופה') + '</div>' +
        dayGroups(list.slice(0, st.n)) + (list.length > st.n ? '<button class="btn" id="txm">עוד ' + (list.length - st.n) + '</button>' : '');
      var b2 = document.getElementById('txm'); if (b2) b2.onclick = function () { st.n += 150; draw(); };
    };
    openSheet('כל התנועות', '<input class="search" id="txq" placeholder="חיפוש: שם, בית עסק, קטגוריה, תגית או הערה" value="' + esc(st.q) + '">' +
      '<div class="chips" id="txs">' + [['month', mName(S.month)], ['all', 'כל התקופה']].map(function (b) { return '<button class="chip' + (st.scope === b[0] ? ' on' : '') + '" data-s="' + b[0] + '">' + b[1] + '</button>'; }).join('') + '<span style="width:8px"></span>' +
      [['all', 'הכל'], ['exp', 'הוצאות'], ['inc', 'הכנסות'], ['fix', 'קבועות']].map(function (b) { return '<button class="chip' + (st.f === b[0] ? ' on' : '') + '" data-f="' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div>' +
      '<div class="fgrid">' + opt('txc', 'כל הכרטיסים', Object.keys(cards).sort()) + opt('txk', 'כל הקטגוריות', allCats()) + opt('txt', 'כל התגיות', allTags()) +
      '<button class="inp" id="txr" style="text-align:center;cursor:pointer">ניקוי סינון</button>' +
      '<div><label class="fld" for="txfr">מתאריך</label><input class="inp" type="date" id="txfr"></div><div><label class="fld" for="txto">עד תאריך</label><input class="inp" type="date" id="txto"></div></div><div id="txl"></div>', function () {
        var $ = function (id) { return document.getElementById(id); };
        $('txc').value = st.card; $('txk').value = st.cat; $('txt').value = st.tag;
        $('txq').oninput = function (e) { st.q = e.target.value; st.n = 80; draw(); };
        $('txc').onchange = function (e) { st.card = e.target.value; draw(); }; $('txk').onchange = function (e) { st.cat = e.target.value; draw(); };
        $('txt').onchange = function (e) { st.tag = e.target.value; draw(); };
        $('txfr').onchange = function (e) { st.from = e.target.value; draw(); }; $('txto').onchange = function (e) { st.to = e.target.value; draw(); };
        $('txr').onclick = function () { txSheet(); };
        Array.prototype.forEach.call(document.querySelectorAll('#txs [data-f],#txs [data-s]'), function (b) { b.onclick = function () {
          var isS = b.hasAttribute('data-s'); if (isS) st.scope = b.getAttribute('data-s'); else st.f = b.getAttribute('data-f'); st.n = 80;
          Array.prototype.forEach.call(document.querySelectorAll(isS ? '#txs [data-s]' : '#txs [data-f]'), function (x) { x.classList.toggle('on', x === b); }); draw(); }; });
        draw();
      });
  }
  function inTelegram() { var w = window.Telegram && window.Telegram.WebApp; return !!(w && w.initData); }
  function freshSheet() {
    openSheet('עדכניות הנתונים', S.data.fresh.map(function (f) {
      var stale = f.status.indexOf('⚠') >= 0;
      return row('<span class="' + (stale ? 'warnc' : 'good') + '">' + esc(f.source) + '</span>', f.last ? dmy(f.last) : '—', esc(f.detail) + (f.ok ? ' · עודכן ' + esc(f.ok) : ''));
    }).join('') + '<div class="foot">הכרטיסים מתעדכנים לבד כל ערב. העו"ש מתעדכן לבד פעם ביום, דרך החיבור ל-One Zero. תיק אקסלנס: תזכורת בטלגרם ב-1 לחודש. קרן מור: נמשכת לבד פעם בחודש.</div>' +
      '<div class="foot" style="margin:14px 0 4px;color:var(--text-2);font-weight:600">הוספה למסך הבית</div>' +
      (inTelegram() ? '<div class="note">בתפריט של טלגרם (⋯ למעלה): Settings, "מכשירים מחוברים", ולמטה "הוספה למסך הבית".</div>' :
        '<div class="note">אנדרואיד (Chrome): לפתוח את הקישור של הדשבורד, ⋮ למעלה, "הוספה למסך הבית".</div>' +
        '<div class="note">אייפון (Safari): כפתור השיתוף ⬆, "הוספה למסך הבית".</div>') +
      '<div class="foot">טיפים: משיכה למטה בראש הדף מרעננת. בלשונית "החודש" החלקה הצידה עוברת בין חודשים. העין למעלה מסתירה סכומים.</div>');
  }

  // ---------- events ----------
  function bind() {
    var app = document.getElementById('app');
    app.onclick = function (e) {
      if (e.target.closest('a[target]')) return;
      var t = e.target.closest('[data-m],[data-cat],[data-act],[data-bm],[data-y],[data-tabgo],[data-tx],[data-seg],[data-sub],[data-subedit],[data-asset]'); if (!t) return;
      if (t.hasAttribute('data-subedit')) { subSheet(t.getAttribute('data-subedit')); return; }
      if (t.hasAttribute('data-tx')) { txDetail(t.getAttribute('data-tx')); return; }
      if (t.hasAttribute('data-seg')) { var sg = t.getAttribute('data-seg').split('|'); segSheet(sg[0], sg.slice(1).join('|')); return; }
      if (t.hasAttribute('data-asset')) { assetSheet(t.getAttribute('data-asset')); return; }
      if (t.hasAttribute('data-sub')) {
        var sp = t.getAttribute('data-sub').split('|'), st0 = sp.pop(), am = +sp.pop(), nm = sp.join('|');
        t.disabled = true;
        gsRun([['saveSub', nm, st0, am]], function () { if (st0) S.data.subs[nm] = { status: st0, amt: am }; else delete S.data.subs[nm]; rerender(); buzz(12); toast(st0 ? 'סומן: ' + st0 : 'הסימון בוטל'); },
          function (er) { t.disabled = false; toast('השמירה נכשלה: ' + er); });
        return;
      }
      if (t.hasAttribute('data-cat')) { catSheet(t.getAttribute('data-cat'), t.getAttribute('data-cm') || S.month); return; }
      if (t.hasAttribute('data-m')) { S.month = t.getAttribute('data-m'); S.tab = 'month'; save(); render(); window.scrollTo(0, 0); return; }
      if (t.hasAttribute('data-bm')) { S.bmonth = t.getAttribute('data-bm'); render(); return; }
      if (t.hasAttribute('data-y')) { S.year = t.getAttribute('data-y'); render(); return; }
      if (t.hasAttribute('data-tabgo')) { e.preventDefault(); S.pos[S.tab] = window.scrollY; S.tab = t.getAttribute('data-tabgo'); save(); render(); var el = document.getElementById(t.getAttribute('data-scroll')); if (el) el.scrollIntoView(); return; }
      var a = t.getAttribute('data-act');
      if (a) e.preventDefault();
      if (a === 'refresh') refresh();
      else if (a === 'priv') { S.priv = !S.priv; save(); rerender(); }
      else if (a === 'ni') { S.withNI = !S.withNI; save(); rerender(); }
      else if (a === 'unc') uncSheet(false);
      else if (a === 'review') uncSheet(true);
      else if (a === 'seenall') { S.data.R.forEach(function (r) { S.seen[r.id] = 1; }); persistSeen(); rerender(); }
      else if (a === 'manual') manualSheet();
      else if (a === 'roll') { S.roll = !S.roll; save(); rerender(); }
      else if (a === 'hm6' || a === 'hm12') { S.hmN = a === 'hm6' ? 6 : 12; save(); rerender(); }
      else if (a === 'fresh') freshSheet();
      else if (a === 'eom-pend') eomPendSheet();
      else if (a === 'eom-due') eomDueSheet();
      else if (a === 'alltx') txSheet();
      else if (a === 'scen') { S.scen = !S.scen; save(); render(); var el2 = document.getElementById('c-scen'); if (el2) el2.scrollIntoView({ block: 'center' }); }
    };
    app.onchange = function (e) {
      var t = e.target;
      if (t.hasAttribute('data-msel')) { S.month = t.value; render(); window.scrollTo(0, 0); }
      else if (t.hasAttribute('data-bmsel')) { S.bmonth = t.value; render(); var el3 = document.getElementById('c-chk'); if (el3) el3.scrollIntoView({ block: 'start' }); }
    };
    Array.prototype.forEach.call(app.querySelectorAll('details.x[data-k]'), function (d) {
      d.addEventListener('toggle', function () { S.open[d.getAttribute('data-k')] = d.open; save(); if (d.open) drawCharts(d, true); });
      // unfolds only when opened by hand (the toggle event also fires for details that are drawn already open)
      d.firstElementChild.addEventListener('click', function () { d.classList.toggle('opn', !still()); });
    });
    var on = app.querySelector('.chip.on[data-m]'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  function save() { try { localStorage.setItem('hk_tab', S.tab); localStorage.setItem('hk_open', JSON.stringify(S.open)); localStorage.setItem('hk_scen', S.scen ? '1' : '0');
    localStorage.setItem('hk_priv', S.priv ? '1' : '0'); localStorage.setItem('hk_ni', S.withNI ? '1' : '0'); localStorage.setItem('hk_roll', S.roll ? '1' : '0'); localStorage.setItem('hk_hmn', String(S.hmN)); } catch (e) {} }
  function refresh() { KEPT = null; S.refreshing = false; document.getElementById('app').innerHTML = SKEL; load(); }
  document.getElementById('scrim').onclick = closeSheet;
  document.getElementById('sh-x').onclick = closeSheet;
  // drag the sheet down by its handle or title bar: it follows the finger, closes past 110px or on a quick flick, otherwise settles back
  (function () {
    var sh = document.getElementById('sheet'), y0 = null, t0 = 0, dy = 0;
    var start = function (e) { if (!e.target.closest('.grab,.hd') || e.target.closest('button') || e.touches.length > 1) return; y0 = e.touches[0].clientY; t0 = e.timeStamp; dy = 0; };
    var move = function (e) { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); if (dy > 4) { sh.classList.add('drag'); sh.style.transform = 'translateY(' + dy + 'px)'; } };
    var end = function (e) {
      if (y0 == null) return; var fast = dy > 40 && dy / Math.max(1, e.timeStamp - t0) > 0.6; y0 = null;
      sh.classList.remove('drag'); sh.style.transform = '';
      if (dy > 110 || fast) closeSheet();
    };
    sh.addEventListener('touchstart', start, { passive: true }); sh.addEventListener('touchmove', move, { passive: true });
    sh.addEventListener('touchend', end); sh.addEventListener('touchcancel', end);
  })();
  // rows inside a bottom sheet open the transaction details / a category
  document.getElementById('sh-b').addEventListener('click', function (e) {
    var t = e.target.closest('[data-tx],[data-cat]'); if (!t) return;
    if (t.hasAttribute('data-tx')) txDetail(t.getAttribute('data-tx')); else catSheet(t.getAttribute('data-cat'), t.getAttribute('data-cm') || S.month);
  });
  // pull down at the top and hold for 2.5s to refresh (the ring fills while holding; letting go earlier does nothing); swipe sideways on "החודש" to change month
  (function () {
    var x0 = null, y0 = null, top = false, ptr = document.getElementById('ptr'), holdT = 0, HOLD_MS = 2500;
    var holdOff = function () { clearTimeout(holdT); holdT = 0; };
    var ptrHide = function (spin) { holdOff(); ptr.className = spin ? 'ptr rel rdy spin' : 'ptr rel'; if (spin) setTimeout(function () { ptr.style.transform = ''; ptr.className = 'ptr rel'; }, 450); else ptr.style.transform = ''; };
    document.addEventListener('touchstart', function (e) {
      if (document.getElementById('sheet').classList.contains('on') || e.touches.length > 1) { x0 = null; return; }
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; top = window.scrollY <= 0;
    }, { passive: true });
    document.addEventListener('touchcancel', function () { if (x0 != null) { x0 = null; ptrHide(false); } }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (x0 == null || !top) return; var dy = e.touches[0].clientY - y0;
      if (dy > 12 && Math.abs(e.touches[0].clientX - x0) < 50) {
        var rdy = dy > 90;
        ptr.style.transform = 'translateY(' + Math.round(-56 + Math.min(dy * 0.75, 86)) + 'px)';
        if (rdy && !holdT) {
          ptr.className = 'ptr'; void ptr.offsetWidth; ptr.className = 'ptr hold'; // the ring starts filling from empty
          holdT = setTimeout(function () { holdT = 0; if (x0 == null) return; x0 = null; buzz(12); ptrHide(true); refresh(); }, HOLD_MS);
        } else if (!rdy) { holdOff(); ptr.className = 'ptr'; }
      } else ptrHide();
    }, { passive: true });
    document.addEventListener('touchend', function (e) {
      if (x0 == null) return; var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; ptrHide(false);
      if (S.tab === 'month' && S.data && Math.abs(dx) > 70 && Math.abs(dy) < 45 && !e.target.closest('.hm,.chips,.chart,select,input,nav')) {
        var ms = S.data.months, i = ms.indexOf(S.month) + (dx < 0 ? 1 : -1);
        if (i >= 0 && i < ms.length) { S.month = ms[i]; render(); window.scrollTo(0, 0); toast(mName(S.month)); }
      }
      x0 = null;
    });
  })();

  // ---------- charts ----------
  var tip = { rtl: true, textDirection: 'rtl', backgroundColor: '#232735', borderColor: '#343949', borderWidth: 1, padding: 10, cornerRadius: 10, titleColor: '#eef0f6', bodyColor: '#eef0f6' };
  function baseOpts(o) {
    o = o || {};
    var opts = { maintainAspectRatio: false, animation: chDur() ? { duration: chDur(), easing: 'easeOutQuart' } : false, interaction: { mode: 'index', intersect: false },
      scales: { x: { reverse: false, grid: { display: false }, ticks: { maxRotation: 0, autoSkip: true, font: { size: 10.5 } } },
        y: { position: 'left', afterFit: function (a) { a.width = Math.min(a.width, 40); }, grid: { color: '#222635' }, border: { display: false }, ticks: { font: { size: 10.5 }, maxTicksLimit: 4, callback: function (v) { return kfmtT(v); } } } },
      plugins: { legend: { display: !!o.legend, rtl: true, labels: { boxWidth: 9, boxHeight: 9, font: { size: 11 } } },
        tooltip: Object.assign({}, tip, { callbacks: { label: function (c) { return ' ' + (c.dataset.label ? c.dataset.label + ': ' : '') + (c.raw == null ? '—' : fmtT(c.raw)); } } }) } };
    opts.plugins.targetLine = { lines: (o.lines || []).concat(o.annotationLine != null ? [{ v: o.annotationLine, label: 'יעד', color: '#eceef6' }] : []) };
    return opts;
  }
  // horizontal reference lines (average, target). The value sits in a narrow gutter right of the plot, never on the bars;
  // what each line means is in the card's subtitle or the sheet's header (yellow: average, white: target).
  function lineFont() { return '600 10.5px ' + Chart.defaults.font.family; }
  function lineText(L) { return L.fmt ? L.fmt(L.v) : kfmtT(L.v); }
  // reserves the gutter: as wide as the longest line value
  function lineGutter(opts) {
    var ls = (opts.plugins.targetLine.lines || []).filter(function (L) { return L.v != null; }); if (!ls.length) return opts;
    var ctx = document.createElement('canvas').getContext('2d'); ctx.font = lineFont();
    var w = Math.max.apply(null, ls.map(function (L) { return ctx.measureText(lineText(L)).width; }));
    opts.layout = { padding: { right: Math.ceil(w) + 8 } }; return opts;
  }
  var targetLinePlugin = { id: 'targetLine', afterDatasetsDraw: function (ch, a, opt) {
    if (!opt || !opt.lines || !opt.lines.length) return; var ctx = ch.ctx, A = ch.chartArea;
    var ls = opt.lines.filter(function (L) { return L.v != null; }).map(function (L) { return { L: L, y: ch.scales.y.getPixelForValue(L.v) }; });
    ls.forEach(function (o) {
      ctx.save(); ctx.strokeStyle = o.L.color; ctx.setLineDash(o.L.dash || [4, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(A.left, o.y); ctx.lineTo(A.right, o.y); ctx.stroke(); ctx.restore();
    });
    // labels: top to bottom, at least 12px apart, inside the plot's height
    ls.sort(function (p, q) { return p.y - q.y; });
    ls.forEach(function (o, i) { o.ty = Math.max(o.y, i ? ls[i - 1].ty + 12 : A.top + 5); });
    for (var i = ls.length - 1; i >= 0; i--) ls[i].ty = Math.min(ls[i].ty, i < ls.length - 1 ? ls[i + 1].ty - 12 : A.bottom - 5);
    ls.forEach(function (o) {
      ctx.save(); ctx.font = lineFont(); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.direction = 'ltr';
      ctx.fillStyle = o.L.color; ctx.fillText(lineText(o.L), A.right + 4, o.ty); ctx.restore();
    }); } };
  // scope: draw only the charts inside this element. animate: draw in (ms or true), otherwise appear at once
  function drawCharts(scope, animate) {
    if (!window.Chart || !S.data) return;
    if (!S.chartInit) { Chart.register(targetLinePlugin); Chart.defaults.color = '#a4a9bb'; Chart.defaults.font.family = getComputedStyle(document.body).fontFamily; S.chartInit = true; }
    chNext = animate && !still() ? (animate === true ? 300 : animate) : 0;
    // not drawn yet, visible (not inside a closed "more"), and inside the scope
    var need = function (id) { var el = document.getElementById(id); return el && !el.getAttribute('data-drawn') && el.offsetParent && (!scope || scope.contains(el)) ? el : null; };
    var mk = function (id, cfg) { var el = need(id); if (!el) return; el.setAttribute('data-drawn', '1'); lineGutter(cfg.options); charts.push(new Chart(el, cfg)); };
    var D = S.data, m = S.month;
    // pace: cumulative by day
    if (need('ch-pace')) {
      var n = dim(m), today = +D.today.slice(8, 10), days = []; for (var d = 1; d <= n; d++) days.push(d);
      var cumNow = [], acc = 0, byDay = {}; rowsOf(m, 'הוצאה').forEach(function (r) { var k = +r.date.slice(8, 10); byDay[k] = (byDay[k] || 0) - r.amt; });
      days.forEach(function (d) { acc += byDay[d] || 0; cumNow.push(d <= today ? Math.round(acc) : null); });
      var avgCum = days.map(function (d) { return Math.round(paceAvg(m, d) || 0); });
      mk('ch-pace', { type: 'line', data: { labels: days, datasets: [
        { label: 'החודש', data: cumNow, borderColor: C_EXP, backgroundColor: C_EXP, borderWidth: 2, pointRadius: 0, stepped: true },
        { label: 'חודש ממוצע', data: avgCum, borderColor: '#6f7594', borderDash: [4, 4], borderWidth: 1.5, pointRadius: 0, stepped: true }] },
        options: Object.assign(baseOpts({ legend: true }), {}) });
    }
    if (need('ch-six')) {
      var ms = []; for (var k = 5; k >= 0; k--) { var x = addM(m, -k); if (x >= D.months[0]) ms.push(x); }
      var nets = ms.map(function (x) { return incKnown(x) ? Math.round(inc(x) - exp(x)) : null; });
      var o6 = baseOpts({ lines: [{ v: avgLine(nets), label: 'ממוצע', color: '#fbb315' }] });
      o6.onClick = function (e, els) { if (els.length) { S.month = ms[els[0].index]; render(); window.scrollTo(0, 0); } };
      o6.plugins.tooltip.callbacks.afterLabel = function (c) { var x = ms[c.dataIndex]; return incKnown(x) ? 'הכנסות ' + fmtT(inc(x)) + ' · הוצאות ' + fmtT(exp(x)) : 'אין נתוני הכנסות'; };
      mk('ch-six', { type: 'bar', data: { labels: ms.map(function (x) { return MSHORT[+x.slice(5, 7) - 1]; }), datasets: [{ label: 'נטו', data: nets,
        backgroundColor: ms.map(function (x, i) { var c = nets[i] != null && nets[i] < 0 ? '#eb6263' : C_NET; return x === m ? c : c + '88'; }), borderRadius: 4, maxBarThickness: 26 }] }, options: o6 });
    }
    if (need('ch-nw')) {
      var ds = Array.from(new Set(D.A.filter(function (a) { return a.counted; }).map(function (a) { return a.date; }))).sort();
      mk('ch-nw', { type: 'line', data: { labels: ds.map(function (d) { return dmy(d) + '/' + d.slice(2, 4); }), datasets: [{ label: 'שווי נקי', data: ds.map(function (d) { return Math.round(netWorthAt(d)); }),
        borderColor: C_NET, backgroundColor: C_NET + '22', fill: true, borderWidth: 2, pointRadius: 4, tension: .2 }] }, options: baseOpts() });
    }
    if (need('ch-fund')) {
      var fm = D.F.months.slice(-12), fo = baseOpts({ lines: [{ v: avgLine(fm.map(function (x) { return x.ret; })), label: 'ממוצע', color: '#fbb315' }] });
      fo.scales.y.ticks.callback = function (v) { return v.toFixed(2) + '%'; };
      fo.plugins.tooltip.callbacks.label = function (c) { return ' ' + c.raw.toFixed(3) + '%'; };
      fo.plugins.targetLine.lines.forEach(function (L) { L.fmt = function (v) { return v.toFixed(2) + '%'; }; });
      mk('ch-fund', { type: 'bar', data: { labels: fm.map(function (x) { return MSHORT[+x.m.slice(5, 7) - 1]; }), datasets: [{ label: 'תשואה', data: fm.map(function (x) { return x.ret; }), backgroundColor: '#00a888', borderRadius: 4, maxBarThickness: 18 }] }, options: fo });
    }
    if (need('ch-cum')) {
      var y = S.year && S.year.length ? S.year : cur().slice(0, 4);
      var mm = D.months.filter(function (z) { return z.slice(0, 4) === y && incKnown(z); }), a2 = 0, cum = mm.map(function (z) { a2 += inc(z) - exp(z); return Math.round(a2); });
      var goal = D.G.saveGoal, sets = [{ label: 'בפועל', data: cum, borderColor: C_NET, backgroundColor: C_NET + '22', fill: true, borderWidth: 2, pointRadius: 3, tension: .25 }];
      var avgM = mm.length ? a2 / mm.length : 0;
      sets.push({ label: 'קצב ממוצע', data: mm.map(function (z, i) { return Math.round(avgM * (i + 1)); }), borderColor: '#fbb315', borderDash: [4, 4], borderWidth: 1.5, pointRadius: 0 });
      if (goal) sets.push({ label: 'יעד', data: mm.map(function (z, i) { return Math.round(goal * (i + 1) / 12); }), borderColor: '#a0a5bf', borderDash: [4, 4], borderWidth: 1.5, pointRadius: 0 });
      mk('ch-cum', { type: 'line', data: { labels: mm.map(function (z) { return MSHORT[+z.slice(5, 7) - 1]; }), datasets: sets }, options: baseOpts({ legend: true }) });
    }
    chNext = null;
  }

  // ---------- motion (UI layer only: nothing here reads or changes the numbers) ----------
  // Limits: tab change 400ms, transform + opacity only, always interruptible. Data appearing: 800ms at most, first appearance only.
  // Reduce motion or privacy mode: everything below turns into an instant change.
  var RM = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  function calm() { return !!(RM && RM.matches); }
  function still() { return calm() || !!S.priv; }
  var appEl = document.getElementById('app'), navEl = document.getElementById('nav');
  var shownTab = null, shownMonth = null, tabAt = -1e9, renderTick = 0, chNext = null, SEEN = {}, tweens = [], io = null, fastUntil = 0;
  function each(list, f) { Array.prototype.forEach.call(list, f); }
  function chDur() { return chNext != null ? chNext : still() ? 0 : 600; }
  function tabIdx(t) { for (var i = 0; i < TABS.length; i++) if (TABS[i][0] === t) return i; return 0; }

  // the tab bar is built once; switching only moves the indicator
  navEl.innerHTML = '<i class="ind"></i>' + TABS.map(function (t) {
    return '<button data-tab="' + t[0] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + t[2] + '</svg>' + t[1] + '</button>'; }).join('');
  var navInd = navEl.firstChild, navX = null;
  function navSync(anim) {
    var on = null;
    each(navEl.querySelectorAll('[data-tab]'), function (b) {
      var is = b.getAttribute('data-tab') === S.tab; b.classList.toggle('on', is);
      if (is) { b.setAttribute('aria-current', 'page'); on = b; } else b.removeAttribute('aria-current');
    });
    if (!on) return;
    var x = on.offsetLeft, first = navX == null;
    navInd.style.width = on.offsetWidth + 'px';
    if (x === navX) return;
    navX = x;
    if (!window.gsap) { navInd.style.transform = 'translateX(' + x + 'px)'; return; }
    if (anim && !first && !calm()) { gsap.to(navInd, { x: x, duration: 0.44, ease: 'power3.out', overwrite: true });
      gsap.fromTo(navInd, { scaleX: 1.22, scaleY: 0.9 }, { scaleX: 1, scaleY: 1, duration: 0.5, ease: 'back.out(2.2)', overwrite: false }); }
    else { gsap.killTweensOf(navInd); gsap.set(navInd, { x: x }); }
  }
  navEl.onclick = function (e) {
    var b = e.target.closest('[data-tab]'); if (!b) return;
    var nt = b.getAttribute('data-tab');
    if (nt === S.tab) { window.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); return; }
    if (!S.data) { S.tab = nt; save(); navSync(true); return; } // still loading: remember the choice
    buzz(8); S.pos[S.tab] = window.scrollY; S.tab = nt; save(); render(); window.scrollTo(0, S.pos[nt] || 0);
  };
  navSync(false);
  window.addEventListener('resize', function () { navX = null; navSync(false); });

  // tab change: the new tab is already in the page and usable; it only slides 18px and fades in.
  // RTL: the next tab sits to the left in the bar, so it arrives from the left, and the previous one from the right.
  function tabIn(from, to) {
    if (!window.gsap || calm()) return;
    var dir = tabIdx(to) > tabIdx(from) ? -1 : 1;
    tabAt = performance.now();
    gsap.fromTo(appEl, { opacity: 0, x: dir * 18 }, { opacity: 1, x: 0, duration: 0.4, ease: 'power2.out', overwrite: true, clearProps: 'opacity,transform' });
  }
  // another month in the same tab: a later month arrives from the left (the same way time runs in the charts), an earlier one from the right
  function monthIn(from, to) {
    if (!window.gsap || calm()) return;
    tabAt = performance.now();
    gsap.fromTo(appEl, { opacity: 0, x: (to > from ? -1 : 1) * 12 }, { opacity: 1, x: 0, duration: 0.36, ease: 'power2.out', overwrite: true, clearProps: 'opacity,transform' });
  }
  // called at the start of every render: whatever is running stops where it is
  function stopMotion() {
    tweens.forEach(function (t) { t.kill(); }); tweens = [];
    if (window.gsap) { gsap.killTweensOf(appEl); gsap.set(appEl, { clearProps: 'opacity,transform' }); }
    if (io) io.disconnect();
  }

  // a fast fling must never meet a number that is still counting: above ~2200px/s cards just appear
  (function () {
    var y0 = window.scrollY, t0 = 0;
    window.addEventListener('scroll', function () {
      var t = performance.now(), y = window.scrollY, dt = t - t0;
      if (dt > 0 && dt < 200 && Math.abs(y - y0) / dt > 2.2) fastUntil = t + 180;
      y0 = y; t0 = t;
    }, { passive: true });
  })();

  // numbers count up from 0 to the value already in the page (the text is restored exactly at the end)
  function countUp(el, delay, dur) {
    if (el.children.length || !el.offsetParent) return false;
    var txt = el.textContent, m = /\d[\d,]*(\.\d+)?/.exec(txt); if (!m) return false;
    var to = parseFloat(m[0].replace(/,/g, '')); if (!(to > 0)) return false;
    var dec = m[1] ? m[1].length - 1 : 0, pre = txt.slice(0, m.index), suf = txt.slice(m.index + m[0].length), o = { v: 0 }, last = '';
    var put = function () { var s = dec ? o.v.toFixed(dec) : String(Math.round(o.v)).replace(/\B(?=(\d{3})+$)/g, ','); if (s !== last) { last = s; el.textContent = pre + s + suf; } };
    put();
    tweens.push(gsap.to(o, { v: to, duration: dur, delay: delay, ease: 'power3.out', onUpdate: put, onComplete: function () { el.textContent = txt; } }));
    return true;
  }
  // one card appears: numbers count, bars and segments grow from their start, its charts draw in.
  // plan() only reads the page and run() only writes to it, so a render costs one layout however many cards are on screen.
  function plan(card) {
    var vis = function (el) { return !!el.offsetParent; }, pick = function (sel) { return Array.prototype.filter.call(card.querySelectorAll(sel), vis); };
    return { card: card, low: TL && card.getBoundingClientRect().top > window.innerHeight - 320, nums: window.gsap ? pick('.strip .v.num, .hero-n, #c-pace > div:first-of-type b.num').filter(function (el) { return !el.children.length; }) : [],
      bars: pick('.bar > i, .seg'), marks: pick('.bar > b') };
  }
  var TL = !!(window.CSS && CSS.supports && CSS.supports('animation-timeline: view()'));
  function unIn(e) { if (e.target === this) { this.classList.remove('cin'); this.removeEventListener('animationend', unIn); } }
  function run(p, i) {
    var d = Math.min(i, 2) * 0.08, k = 0;
    // the tab itself is moving, or the card is still low enough that the scroll position is bringing it up: only the rows cascade
    if (performance.now() - tabAt < 60 || (TL && p.low)) p.card.classList.add('cio');
    else { p.card.style.setProperty('--d', d.toFixed(2) + 's'); p.card.classList.add('cin'); p.card.addEventListener('animationend', unIn); }
    p.nums.forEach(function (el) { if (countUp(el, d + Math.min(k, 2) * 0.04, 0.56)) k++; });
    p.bars.forEach(function (el, j) { el.style.animationDelay = (d + Math.min(j, 2) * 0.04).toFixed(2) + 's'; el.classList.add('g'); });
    p.marks.forEach(function (el) { el.classList.add('g2'); });
  }
  function appear(cards, inst) {
    cards.forEach(function (c) { SEEN[S.tab + ':' + c.id] = 1; });
    if (!inst) cards.map(plan).forEach(run);
    cards.forEach(function (c, i) { drawCharts(c, inst ? false : Math.round(800 - Math.min(i, 2) * 80)); });
  }
  function onSee(entries) {
    var now = [];
    entries.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); now.push(e.target); } });
    if (now.length) appear(now, still() || performance.now() < fastUntil);
  }
  // after every render: cards on screen play now (before the first paint, so nothing flashes), the rest when they are about to scroll in.
  // A card that has been seen once in this visit never plays again: not on scroll back, tab change, month change or refresh.
  function reveal() {
    if (!S.data) return;
    if (INTRO.on) { INTRO.wait = true; return; }
    var vh = window.innerHeight, now = [], seen = [];
    if (!io && 'IntersectionObserver' in window) io = new IntersectionObserver(onSee, { rootMargin: '0px 0px 48px 0px' });
    each(appEl.querySelectorAll('.card[id]'), function (card) {
      if (SEEN[S.tab + ':' + card.id]) { seen.push(card); return; }
      var r = card.getBoundingClientRect();
      if (!io || (r.top < vh && r.bottom > 0)) now.push(card); else io.observe(card);
    });
    appear(now, still());
    seen.forEach(function (c) { drawCharts(c, false); });
  }
  // Chart.js and GSAP are preloaded in <head> and executed here: right after the entrance, or the moment data arrives, whichever is first
  var libsAsked = false;
  function loadLibs() {
    if (libsAsked) return; libsAsked = true;
    each(document.querySelectorAll('link[rel=preload][as=script]'), function (l) {
      var sc = document.createElement('script'); sc.src = l.href; sc.onload = function () { navX = null; navSync(false); if (S.data) reveal(); };
      document.head.appendChild(sc);
    });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { navX = null; navSync(false); charts.forEach(function (c) { c.update('none'); }); if (S.shChart) S.shChart.update('none'); });

  // ---------- entrance: "מאזן נודד" (drifting balance), seed 5787 ----------
  // One month of seeded money movements. Each movement is a few grains (income in the dashboard's aqua, spending in its orange)
  // that drift in along a seeded swirl and settle on the line of the running balance they add up to. Then the line gives way to the dashboard.
  // Closed-form in time (no simulation), so a slow phone drops frames but never runs long: 1700ms of drawing + 440ms of fade.
  // If the data is not here when the drawing ends, the finished line holds (its last point rings slowly) until the data arrives,
  // the load fails, or HOLD ms pass; then the same fade. A tap still skips at any moment.
  var SEED = 5787, INTRO = { on: document.documentElement.className === 'intro', wait: false, data: null, hold: false, fail: false, end: null };
  function intro() {
    var el = document.getElementById('intro'), cv = el.firstChild, ctx = INTRO.on && cv.getContext && cv.getContext('2d'), root = document.documentElement;
    if (!ctx) { INTRO.on = false; root.className = ''; el.parentNode.removeChild(el); loadLibs(); return; }
    var q = /[?&]seed=(\d+)/.exec(location.search), seed = q ? +q[1] : SEED;
    var rnd = function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    var by = el.lastChild, cap = by.previousSibling, capT = cap.textContent;
    cap.textContent = ''; capT.split('').forEach(function (ch, i) { var sp = document.createElement('span'); sp.textContent = ch; sp.style.setProperty('--i', i); cap.appendChild(sp); });
    cap.appendChild(by); cap.className = "icap show";
    var W = window.innerWidth, H = window.innerHeight, small = W < 700;
    // small screens: fewer grains and a lower pixel ratio
    var dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2), N = small ? 170 : 340, T = 1700, FADE = 440, HOLD = 10000;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.scale(dpr, dpr);

    // the month: income on the 1st and the 10th, one to three payments a day
    var DAYS = 30, bal = 0, lo = 0, hi = 0, B = [0], mv = [], sw = 0, d, j, a, k;
    for (d = 1; d <= DAYS; d++) {
      if (d === 1 || d === 10) { a = 1500 + rnd() * 700; mv.push([d, a]); bal += a; }
      for (k = 1 + (rnd() * 3 | 0), j = 0; j < k; j++) { a = -(6 + rnd() * rnd() * 140); mv.push([d, a]); bal += a; }
      B.push(bal); lo = Math.min(lo, bal); hi = Math.max(hi, bal);
    }
    var padX = W * 0.13, cy = H * 0.47, amp = Math.min(H * 0.15, 150);
    var px = function (dd) { return padX + dd / DAYS * (W - 2 * padX); }, py = function (b) { return cy + amp - (b - lo) / ((hi - lo) || 1) * 2 * amp; };
    mv.forEach(function (m) { sw += Math.sqrt(Math.abs(m[1])); });
    var P = [], p1 = rnd() * 6.28, p2 = rnd() * 6.28, reach = Math.max(W, H) * 0.55, SAND = '#dcc08e';
    mv.forEach(function (m) {
      var c = Math.max(1, Math.round(N * Math.sqrt(Math.abs(m[1])) / sw)), x0 = px(m[0] - 1), x1 = px(m[0]), y0 = py(B[m[0] - 1]), y1 = py(B[m[0]]);
      for (var i = 0; i < c; i++) {
        var f = rnd(), tx = x0 + (x1 - x0) * f, ty = y0 + (y1 - y0) * f + (rnd() - 0.5) * 5;
        P.push({ tx: tx, ty: ty, s: 1.3 + rnd() * 2, col: rnd() < 0.14 ? SAND : m[1] > 0 ? C_INC : C_EXP, al: 0.55 + rnd() * 0.45,
          ang: 6.28 * (Math.sin(tx * 0.009 + p1) + Math.cos(ty * 0.011 + p2)) + rnd() * 0.8, rad: (0.2 + rnd() * 0.8) * reach, swirl: (rnd() - 0.5) * 2.6,
          delay: Math.abs(tx / W - 0.5) * 2 * 340 + rnd() * 200, dur: 860 + rnd() * 280 });
      }
    });
    P.sort(function (u, v) { return u.col < v.col ? -1 : u.col > v.col ? 1 : 0; }); // one fillStyle change per colour

    var wash = ctx.createLinearGradient(0, cy - amp, 0, cy + amp + 16); wash.addColorStop(0, 'rgba(220,192,142,.02)'); wash.addColorStop(1, 'rgba(220,192,142,0)');
    var t0 = performance.now(), raf = 0, guard = 0;
    function frame(now) {
      var t = now - t0, th = t - T;
      if (t >= T) { if (!INTRO.hold) { finish(); if (!INTRO.on) return; } t = T; }
      ctx.globalAlpha = 1; ctx.fillStyle = t < 20 ? '#08090d' : 'rgba(8,9,13,.16)'; ctx.fillRect(0, 0, W, H); // short trails
      var la = Math.min(1, Math.max(0, (t - 600) / 880)), i, p, e, kk, an, col = '', base = cy + amp + 22, dd, f, hx, hy, rp;
      // the month's thirty days, as ticks under the line
      ctx.fillStyle = '#4a5068'; ctx.globalAlpha = 0.5 * Math.min(1, t / 440);
      for (i = 0; i <= DAYS; i++) ctx.fillRect(px(i) - 0.5, base, 1, i % 5 ? 3 : 7);
      if (la > 0) {
        // the balance line is drawn day by day behind a moving head, over a faint fill; when it arrives the last point rings once
        la = 1 - Math.pow(1 - la, 3); dd = la * DAYS; i = Math.min(DAYS - 1, dd | 0); f = dd - i;
        hx = px(i) + (px(i + 1) - px(i)) * f; hy = py(B[i]) + (py(B[i + 1]) - py(B[i])) * f;
        ctx.beginPath(); ctx.moveTo(px(0), py(B[0])); for (j = 1; j <= i; j++) ctx.lineTo(px(j), py(B[j])); ctx.lineTo(hx, hy);
        ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = SAND;
        ctx.globalAlpha = 0.04; ctx.lineWidth = 9; ctx.stroke();
        ctx.globalAlpha = 0.85; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.lineTo(hx, base - 6); ctx.lineTo(px(0), base - 6); ctx.closePath(); ctx.fillStyle = wash; ctx.globalAlpha = 1; ctx.fill();
        ctx.fillStyle = SAND; ctx.beginPath(); ctx.arc(hx, hy, 3.2, 0, 6.3); ctx.fill();
        rp = th > 0 ? (th % 1600) / 1600 : (t - 1440) / (T - 1440); // holding: one slow ring every 1.6s
        if (rp > 0 && rp < 1) { ctx.globalAlpha = 0.55 * (1 - rp); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(hx, hy, 4 + 26 * (1 - Math.pow(1 - rp, 2)), 0, 6.3); ctx.stroke(); }
      }
      for (i = 0; i < P.length; i++) {
        p = P[i]; e = (t - p.delay) / p.dur; if (e <= 0) continue; if (e > 1) e = 1;
        kk = Math.pow(1 - e, 3); an = p.ang + p.swirl * kk;
        if (p.col !== col) { col = p.col; ctx.fillStyle = col; }
        ctx.globalAlpha = p.al * Math.min(1, e * 4);
        ctx.fillRect(p.tx + Math.cos(an) * p.rad * kk - p.s / 2, p.ty + Math.sin(an) * p.rad * kk - p.s / 2, p.s, p.s);
      }
      raf = requestAnimationFrame(frame);
    }
    // how: 0 played through, 1 tapped (gone at once), 2 the tab was hidden
    function done(how) {
      if (!INTRO.on) return; INTRO.on = false;
      cancelAnimationFrame(raf); clearTimeout(guard); document.removeEventListener('visibilitychange', onVis); document.removeEventListener('keydown', onTap);
      var rm = function () { if (el.parentNode) el.parentNode.removeChild(el); root.className = ''; };
      if (how === 0) {
        el.className = 'out'; setTimeout(rm, FADE);
        appEl.classList.add('rise'); navEl.classList.add('nrise'); // the dashboard comes up as the line lets go, the tab bar from below
        setTimeout(function () { appEl.classList.remove('rise'); navEl.classList.remove('nrise'); }, 720);
      } else if (how === 1) {
        // invisible from this frame; it stays only until the same tap ends, so the tap cannot land on a button underneath
        el.className = 'gone'; el.addEventListener('click', rm); el.addEventListener('pointercancel', rm); setTimeout(rm, 350);
      } else rm();
      if (INTRO.wait) { INTRO.wait = false; reveal(); }
      // the fade runs on the compositor; one frame later the main thread is free to build the page under it
      var go = function () { loadLibs(); if (INTRO.data) { var d = INTRO.data; INTRO.data = null; init(d); } };
      requestAnimationFrame(function () { setTimeout(go, 0); }); setTimeout(go, 150); // the timer covers a hidden tab, where frames do not come
    }
    // the drawing is over: leave if the data is here, otherwise hold for it
    function finish() {
      if (INTRO.data || S.data || INTRO.fail || INTRO.hold) { if (!INTRO.hold) done(0); return; }
      INTRO.hold = true; clearTimeout(guard); guard = setTimeout(function () { done(0); }, HOLD);
    }
    INTRO.end = done;
    function onTap() { done(1); }
    function onVis() { if (document.hidden) done(2); }
    el.addEventListener('pointerdown', onTap); document.addEventListener('keydown', onTap); document.addEventListener('visibilitychange', onVis);
    guard = setTimeout(finish, T + 60); // frames may stall; the clock does not
    raf = requestAnimationFrame(frame);
  }

  loadKept();
  load();
  intro();
})();
