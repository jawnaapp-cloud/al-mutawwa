

(function () {
  'use strict';
  var d = document, W = window;
  var holdDone; (W.fawzHolds = W.fawzHolds || []).push(new Promise(function (ok) { holdDone = ok; setTimeout(ok, 2000); }));  
  var inp = d.getElementById('fs-q'), form = d.getElementById('fs-form'), xb = d.getElementById('fs-x');
  var chipsEl = d.getElementById('fs-chips'), out = d.getElementById('fs-out'), home = d.getElementById('fs-home');
  if (!inp || !out) return;
  var PAGE = 20, RK = 'fzfind.recent', BK = 'fzfind.back';
  var GROUPS = [['all', '\u0627\u0644\u0643\u0644'], ['quran', '\u0627\u0644\u0642\u0631\u0622\u0646'], ['hadith', '\u0627\u0644\u062d\u062f\u064a\u062b'], ['dua', '\u0627\u0644\u0623\u062f\u0639\u064a\u0629'], ['fiqh', '\u0627\u0644\u0641\u0642\u0647'], ['books', '\u0627\u0644\u0643\u062a\u0628'], ['app', '\u0627\u0644\u062a\u0637\u0628\u064a\u0642']];
   
  var TI = { surah: ['quran-fill', 'emerald'], ayah: ['quran', 'emerald'], hadith: ['hadith', 'brown'], dcat: ['adhkar', 'green'], dch: ['hands', 'green'], qdua: ['hands', 'teal'], name: ['star8', 'gold'], feqh: ['checklist', 'teal'], aqeeda: ['doc', 'indigo'], book: ['bookmark', 'brown'], tool: ['gear', 'blue'], lesson: ['book-open-check', 'teal'] };
  var T = {
    more: '\u0639\u0631\u0636 \u0627\u0644\u0645\u0632\u064a\u062f', ar: '\u0639\u0631\u0628\u064a',
    none: '\u0644\u0627 \u062a\u0648\u062c\u062f \u0646\u062a\u0627\u0626\u062c',
    tip: '\u062c\u0631\u0651\u0628 \u0643\u0644\u0645\u0629 \u0623\u0642\u0635\u0631 \u0623\u0648 \u0643\u0644\u0645\u0629 \u0628\u0645\u0639\u0646\u0649 \u0642\u0631\u064a\u0628\u060c \u0623\u0648 \u0627\u0643\u062a\u0628 \u0631\u0642\u0645 \u0627\u0644\u0622\u064a\u0629 \u0645\u062b\u0644 2:255.',
    allg: '\u0639\u0631\u0636 \u0643\u0644 \u0627\u0644\u0646\u062a\u0627\u0626\u062c',
    ask: '\u0627\u0633\u0623\u0644 \u0639\u0646 \u0641\u062a\u0648\u0649',
    fail: '\u062a\u0639\u0630\u0651\u0631 \u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u0628\u062d\u062b. \u062a\u062d\u0642\u0651\u0642 \u0645\u0646 \u0627\u0644\u0627\u062a\u0635\u0627\u0644 \u0648\u062d\u0627\u0648\u0644 \u0645\u0631\u0629 \u0623\u062e\u0631\u0649.',
    retry: '\u0625\u0639\u0627\u062f\u0629 \u0627\u0644\u0645\u062d\u0627\u0648\u0644\u0629',
    off: '\u0623\u0646\u062a \u063a\u064a\u0631 \u0645\u062a\u0635\u0644. \u0627\u062a\u0635\u0644 \u0628\u0627\u0644\u0625\u0646\u062a\u0631\u0646\u062a \u0644\u062a\u0643\u0645\u0644 \u0627\u0644\u0628\u062d\u062b.',
    recent: '\u0639\u0645\u0644\u064a\u0627\u062a \u0627\u0644\u0628\u062d\u062b \u0627\u0644\u0623\u062e\u064a\u0631\u0629', clear: '\u0645\u0633\u062d',
    try_: '\u062c\u0631\u0651\u0628', tools: '\u0627\u0644\u0623\u0642\u0633\u0627\u0645',
    loading: '\u062c\u0627\u0631\u064d \u0627\u0644\u0628\u062d\u062b\u2026'
  };
  var lang = 'ar';
  function L() { if (F()) lang = F().lang() === 'ar' ? 'ar' : 'en'; return lang; }
  function F() { return W.FzFind; }
   
  var needP = null;
  function need() {
    return needP || (needP = new Promise(function (ok, no) {
      var o = d.querySelector('script[src*="/islam/search/fzfind.js"]'), s = d.createElement('script');
      s.src = o ? o.src : '/islam/search/fzfind.js'; s.onload = function () { if (F()) ok(); else no(); }; s.onerror = function () { s.remove(); no(); }; d.head.appendChild(s);
    }).catch(function (e) { needP = null; throw e; }));
  }
  var SP = (function () { var u = d.querySelector('use[href*="/islam/ui/icons.svg"]'), h = u && u.getAttribute('href'); return h ? h.split('#')[0] + '#i-' : '/islam/ui/icons.svg#i-'; })();
  function ic(id, cls) { return '<svg class="ji' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="' + SP + id + '"/></svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ls(k, v) { try { if (arguments.length > 1) { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return v; } return JSON.parse(localStorage.getItem(k) || 'null'); } catch (_) { return null; } }
  function ss(k, v) { try { if (arguments.length > 1) { sessionStorage.setItem(k, JSON.stringify(v)); return v; } return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (_) { return null; } }

  var st = { q: '', g: 'all', seq: 0, rows: [], links: {}, res: null };

   
  function hijri() { try { var p = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric', day: 'numeric' }).formatToParts(new Date()), o = {}; p.forEach(function (x) { o[x.type] = +x.value; }); return o; } catch (_) { return {}; } }
  function examples() {
    var now = new Date(), h = now.getHours(), wd = now.getDay(), hj = hijri(), x = [];
    if (hj.month === 9) x.push(['\u062f\u0639\u0627\u0621 \u0627\u0644\u0625\u0641\u0637\u0627\u0631', 'iftar dua'], ['\u0644\u064a\u0644\u0629 \u0627\u0644\u0642\u062f\u0631', 'laylat al-qadr']);
    if (hj.month === 12 && hj.day <= 13) x.push(['\u064a\u0648\u0645 \u0639\u0631\u0641\u0629', 'day of arafah'], ['\u0627\u0644\u0623\u0636\u062d\u064a\u0629', 'udhiyah']);
    if (hj.month === 1 && hj.day <= 10) x.push(['\u0635\u064a\u0627\u0645 \u0639\u0627\u0634\u0648\u0631\u0627\u0621', 'ashura fasting']);
    if (wd === 5 || (wd === 4 && h >= 18)) x.push(['\u0633\u0648\u0631\u0629 \u0627\u0644\u0643\u0647\u0641', 'surah al-kahf'], ['\u064a\u0648\u0645 \u0627\u0644\u062c\u0645\u0639\u0629', 'friday']);
    if (h >= 4 && h < 11) x.push(['\u0623\u0630\u0643\u0627\u0631 \u0627\u0644\u0635\u0628\u0627\u062d', 'morning adhkar']);
    else if (h >= 15 && h < 20) x.push(['\u0623\u0630\u0643\u0627\u0631 \u0627\u0644\u0645\u0633\u0627\u0621', 'evening adhkar']);
    else if (h >= 20 || h < 4) x.push(['\u062f\u0639\u0627\u0621 \u0627\u0644\u0646\u0648\u0645', 'dua before sleep']);
    [['\u0622\u064a\u0629 \u0627\u0644\u0643\u0631\u0633\u064a', 'ayat al-kursi'], ['\u062f\u0639\u0627\u0621 \u0627\u0644\u0647\u0645 \u0648\u0627\u0644\u062d\u0632\u0646', 'dua for anxiety'], ['\u0646\u0648\u0627\u0642\u0636 \u0627\u0644\u0648\u0636\u0648\u0621', 'what breaks wudu'], ['\u0627\u0644\u0635\u0628\u0631', 'patience'], ['\u0628\u0631 \u0627\u0644\u0648\u0627\u0644\u062f\u064a\u0646', 'honouring parents'], ['\u0627\u0644\u0627\u0633\u062a\u062e\u0627\u0631\u0629', 'istikhara'], ['\u0627\u0644\u063a\u0636\u0628', 'anger']]
      .forEach(function (e) { if (x.length < 6) x.push(e); });
    return x.slice(0, 6);
  }
  var QUICK = [['/islam/quran/', 'quran-fill', '\u0627\u0644\u0642\u0631\u0622\u0646', 'emerald'], ['/islam/prayer/', 'mosque', '\u0645\u0648\u0627\u0642\u064a\u062a \u0627\u0644\u0635\u0644\u0627\u0629', 'green'], ['/islam/adhkar/', 'adhkar', '\u0627\u0644\u0623\u0630\u0643\u0627\u0631', 'emerald'], ['/islam/hadith/', 'hadith', '\u0627\u0644\u062d\u062f\u064a\u062b', 'brown'], ['/islam/qibla/', 'compass', '\u0627\u0644\u0642\u0628\u0644\u0629', 'gold'], ['/islam/feqh/', 'checklist', '\u062a\u0639\u0644\u0651\u0645 \u0627\u0644\u0641\u0642\u0647', 'teal'], ['/islam/aqeeda/', 'doc', '\u062a\u0639\u0644\u0651\u0645 \u0627\u0644\u0639\u0642\u064a\u062f\u0629', 'indigo'], ['/islam/books/', 'bookmark', '\u0627\u0644\u0645\u0643\u062a\u0628\u0629', 'brown']];
  function exChips(list) {
    return '<div class="fs-ex">' + list.map(function (e) { return '<button type="button" class="j-chip fs-ex__b" data-q-ar="' + esc(e[0]) + '" data-q-en="' + esc(e[1]) + '">' + ic('search') + '<span>' + esc(e[0]) + '</span></button>'; }).join('') + '</div>';
  }
  function showHome() {
    st.seq++; st.res = null; st.rows = []; st.links = {};
    out.innerHTML = ''; chipsEl.hidden = true; chipsEl.innerHTML = ''; home.hidden = false;
    var rec = (ls(RK) || []).filter(function (s) { return typeof s === 'string' && s; }).slice(0, 8), h = '';
    if (rec.length) {
      h += '<section class="fs-sec"><div class="fs-sec__h"><h2 class="j-section-header">' + T.recent + '</h2><button type="button" class="fs-clear" id="fs-rclear">' + T.clear + '</button></div>' +
        '<ul class="j-list fs-rec">' + rec.map(function (s) { return '<li><a class="j-row fs-rec__a" href="' + esc(F() ? F().href(s) : '?q=' + encodeURIComponent(s)) + '" data-q="' + esc(s) + '">' + ic('clock', 'fs-rec__ic') + '<bdi class="fs-rec__t" data-no-i18n>' + esc(s) + '</bdi></a></li>'; }).join('') + '</ul></section>';
    }
    h += '<section class="fs-sec"><h2 class="j-section-header">' + T.try_ + '</h2>' + exChips(examples()) + '</section>';
    h += '<section class="fs-sec"><h2 class="j-section-header">' + T.tools + '</h2><div class="fs-quick">' + QUICK.map(function (t) { return '<a class="fs-quick__a" href="' + t[0] + '"><span class="j-row__icon j-row__icon--soft" style="--c:var(--j-c-' + t[3] + ')">' + ic(t[1]) + '</span><span class="fs-quick__t">' + t[2] + '</span></a>'; }).join('') + '</div></section>';
    home.innerHTML = h;
    holdDone();
  }
  function addRecent(q) {
    q = String(q || '').trim(); if (q.length < 2) return;
    var r = (ls(RK) || []).filter(function (s) { return s !== q; }); r.unshift(q); ls(RK, r.slice(0, 8));
  }

   
  function setURL() {
    var u = st.q ? '?q=' + encodeURIComponent(st.q) + (st.g !== 'all' ? '&g=' + st.g : '') : W.location.pathname;
    try { if (W.location.search !== (st.q ? u : '')) history.replaceState(history.state, '', u); } catch (_) {}
  }
  function chips(c) {
    var h = '';
    GROUPS.forEach(function (g) {
      var n = g[0] === 'all' ? c.all : c[g[0]] || 0; if (!n && g[0] !== 'all' && g[0] !== st.g) return;
      var on = g[0] === st.g;
      h += '<button type="button" role="tab" class="j-chip fs-chip' + (on ? ' is-on' : '') + '" aria-selected="' + on + '" data-g="' + g[0] + '"><span>' + g[1] + '</span><span class="fs-chip__n" data-no-i18n>' + (n > 999 ? '999+' : n) + '</span></button>';
    });
    chipsEl.innerHTML = h; chipsEl.hidden = !c.all;
  }
  function source(r) {
    var s = r.src || '';
    if (r.url && /dorar\.net/.test(r.url) && s.indexOf('dorar.net') < 0) s += (s ? ' \u00b7 ' : '') + 'dorar.net';
    return s;
  }
  function rowHTML(r, i) {
    var t = TI[r.type] || TI.tool, icon = r.type === 'tool' && r.icon ? r.icon : t[0], ar = r.arOnly || lang === 'ar';
    var la = ar ? ' lang="ar" dir="rtl"' : ' dir="auto"', q = st.q, mk = F() ? F().mark : esc;
    var src = source(r);
    return '<a class="fs-row" href="' + esc(r.link) + '" data-i="' + i + '">' +
      '<span class="j-row__icon j-row__icon--soft fs-row__ic" style="--c:var(--j-c-' + (r.type === 'tool' ? (t[1]) : t[1]) + ')">' + ic(icon) + '</span>' +
      '<span class="fs-row__b">' +
        '<span class="fs-row__t" data-no-i18n' + la + '>' + mk(r.title, q) + '</span>' +
        (r.sub ? '<span class="fs-row__s" data-no-i18n' + la + '>' + mk(r.sub, q) + '</span>' : '') +
        (src || (r.arOnly && lang !== 'ar') ? '<span class="fs-row__src">' + (r.arOnly && lang !== 'ar' ? '<span class="fs-tag">' + T.ar + '</span>' : '') + (src ? '<span data-no-i18n' + (r.arOnly ? ' lang="ar" dir="rtl"' : ' dir="auto"') + '>' + esc(src) + '</span>' : '') + '</span>' : '') +
      '</span></a>';
  }
  function noneHTML(res) {
    var h = '<div class="fs-none"><p class="fs-none__h">' + T.none + '</p><p class="fs-none__p">' + T.tip + '</p>';
    if (st.g !== 'all' && res && res.counts && res.counts.all) h += '<button type="button" class="j-btn fs-none__b" data-g="all">' + T.allg + '</button>';
    h += exChips(examples().slice(0, 4));
    h += '<a class="fs-none__ask" href="/islam/fatwa/">' + ic('globe') + '<span>' + T.ask + '</span></a></div>';
    return h;
  }
   
   
  function bn(s) {
    return ' ' + String(s || '').toLowerCase().replace(/[\u064b-\u0652\u0670\u0640]/g, '').replace(/[\u0623\u0625\u0622]/g, '\u0627')
      .replace(/\u0629/g, '\u0647').replace(/\u0649/g, '\u064a').replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064a').replace(/\u0621/g, '')
      .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').trim().split(' ').map(function (w) { return w.replace(/^(\u0648\u0627\u0644|\u0628\u0627\u0644|\u0627\u0644)(?=\S{2})/, ''); }).join(' ') + ' ';
  }
  var LES = { th: ['\u0627\u0644\u0637\u0647\u0627\u0631\u0629', 'Purification'], sl: ['\u0627\u0644\u0635\u0644\u0627\u0629', 'Prayer'],
    th2: ['فروض الوضوء', 'The Obligatory Parts of Wudu'], th3: ['سنن الوضوء', 'The Sunnahs of Wudu'], th4: ['نواقض الوضوء', 'What Invalidates Wudu'],
    th5: ['الغسل وصفته', 'Ghusl and How It Is Done'], th6: ['التيمم رخصة ورحمة', 'Tayammum: A Concession and a Mercy'],
    sl1: ['منزلة الصلاة', 'The Standing of Prayer'], sl2: ['شروط الصلاة', 'Conditions of Prayer'], sl3: ['أركان الصلاة', 'Pillars of Prayer'],
    sl9: ['سجود السهو', 'The Prostration of Forgetfulness'] };
  var BETS = [
    { ids: ['th2', 'th3', 'th4'], has: ['wudu', 'wudhu', 'wudoo', 'wuzu', 'wuzoo', 'ablution', 'ablutions', 'وضو', 'توضا', 'اتوضا', 'يتوضا', 'نتوضا'] },
    { ids: ['sl3', 'sl2', 'sl1'], full: ['pray', 'how pray'], has: ['how to pray', 'how do i pray', 'how do you pray', 'how to perform salah', 'how to perform salat', 'how to perform prayer',
      'how to do salah', 'how to offer salah', 'how to offer prayer', 'how to pray salah', 'how to read namaz', 'learn to pray', 'learn how to pray', 'pillars of prayer', 'conditions of prayer',
      'كيف اصلي', 'كيف نصلي', 'كيف يصلي', 'كيفيه صلاه', 'صفه صلاه', 'طريقه صلاه', 'اركان صلاه', 'شروط صلاه', 'تعلم صلاه'] },
    { ids: ['th5'], has: ['ghusl', 'ghusul', 'غسل', 'اغتسال'] },
    { ids: ['th6'], has: ['tayammum', 'tayamum', 'tayammam', 'تيمم'] },
    { ids: ['sl9'], has: ['sahw', 'sujud as sahw', 'سجود سهو', 'سهو'] }
  ];
  BETS.forEach(function (b) { b.has = (b.has || []).map(bn); b.full = (b.full || []).map(bn); });
  var NOBET = '.fs-row:not([href^="/islam/today/#lesson/"])';  
  function bets(q) {
    if (st.g !== 'all') return [];
    var n = bn(q), out = [], en = (F() ? L() : (d.documentElement.lang || 'ar').slice(0, 2)) !== 'ar';
    BETS.forEach(function (b) {
      if (b.full.indexOf(n) < 0 && !b.has.some(function (p) { return n.indexOf(p) >= 0; })) return;
      b.ids.forEach(function (id) { var c = LES[id.slice(0, 2)]; out.push({ type: 'lesson', link: '/islam/today/#lesson/' + id, title: LES[id][en ? 1 : 0], sub: en ? 'Lesson \u00b7 ' + c[1] : '\u062f\u0631\u0633 \u00b7 ' + c[0] }); });
    });
    return out;
  }
  function render(res, append) {
    st.res = res; st.next = res.next; home.hidden = true; home.innerHTML = '';
    chips(res.counts);
    var add = [];
    if (!append) { st.rows = []; st.links = {}; }
    (append ? res.rows : bets(st.q).concat(res.rows)).forEach(function (r) { if (st.links[r.link]) return; st.links[r.link] = 1; add.push(r); });
    var base = st.rows.length; st.rows = st.rows.concat(add);
    var html = add.map(function (r, k) { return rowHTML(r, base + k); }).join('');
    var list = out.querySelector('.fs-list');
    if (append && list) list.insertAdjacentHTML('beforeend', html);
     
    else out.innerHTML = (res.wait ? '<p class="fs-wait" role="status">' + T.loading + '</p>' : res.offline ? '<div class="fs-none"><p class="fs-none__h">' + T.off + '</p><button type="button" class="j-btn fs-retry">' + T.retry + '</button></div>' : '') + (st.rows.length ? '<div class="fs-list j-list">' + html + '</div>' : noneHTML(res));
    var mb = out.querySelector('.fs-more'); if (mb) mb.parentNode.removeChild(mb);
    if (res.more && st.rows.length) out.insertAdjacentHTML('beforeend', '<button type="button" class="j-btn fs-more">' + T.more + '</button>');
    holdDone();
  }
  function fail(seq) {
    if (seq !== st.seq) return;
    chipsEl.hidden = true; home.hidden = true;
    var msg = '<div class="fs-none"><p class="fs-none__h">' + (navigator.onLine === false ? T.off : T.fail) + '</p><button type="button" class="j-btn fs-retry">' + T.retry + '</button></div>';
     
    var open = W.FawzOpen && !FawzOpen.has('hadith');
    return localQuran(seq, open ? '' : msg).catch(function () { if (seq !== st.seq) return; out.innerHTML = open ? '<div class="fs-none"><p class="fs-none__h">' + T.none + '</p></div>' + FawzOpen.card('') : msg; holdDone(); });
  }
  var qP = null;
  function qNorm(s) { return String(s).replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g, '').replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627').replace(/\u0649/g, '\u064a').replace(/\u0629/g, '\u0647').replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064a').replace(/\s+/g, ' ').trim(); }
  function qText() {
    return qP || (qP = new Promise(function (ok, no) {
      if (W.JawnaQuranMeta) return ok();
      var s = d.createElement('script'); s.src = '/islam/ui/jawna-quran-meta.js?v=7aae95ca7e4d'; s.onload = ok; s.onerror = no; d.head.appendChild(s);
    }).then(function () { return fetch('/quran/data/imlaei.json'); }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (q) {
      var all = []; q.forEach(function (sura, si) { sura.forEach(function (t, ai) { all.push([si + 1, ai + 1, t, qNorm(t)]); }); }); return all;
    }).catch(function (e) { qP = null; throw e; }));
  }
  function localQuran(seq, msg) {
    var q = qNorm(inp.value), words = q.split(' ').filter(function (w) { return w.length > 1; });
    if (!words.length || !/[\u0621-\u064a]/.test(q)) return Promise.reject(0);
    return qText().then(function (all) {
      if (seq !== st.seq) return;
      var hit = [], part = [];
      all.forEach(function (a) { if (a[3].indexOf(q) >= 0) hit.push(a); else if (words.length > 1 && words.every(function (w) { return a[3].indexOf(w) >= 0; })) part.push(a); });
      hit = hit.concat(part);
      if (!hit.length) throw 0;
      var M = W.JawnaQuranMeta, dg = function (n) { return String(n).replace(/\d/g, function (x) { return String.fromCharCode(0x660 + +x); }); };
      st.rows = hit.slice(0, 60).map(function (a) { var nm = M.names[a[0] - 1]; return { type: 'ayah', title: nm + ' \u00b7 ' + dg(a[1]), sub: a[2], link: '/islam/quran/#' + a[0] + ':' + a[1], src: '\u0627\u0644\u0642\u0631\u0622\u0646 \u0627\u0644\u0643\u0631\u064a\u0645 \u00b7 \u0633\u0648\u0631\u0629 ' + nm + ' \u00b7 \u0627\u0644\u0622\u064a\u0629 ' + dg(a[1]), arOnly: true }; });
      st.links = {}; st.res = null;
      out.innerHTML = msg + '<div class="fs-list j-list">' + st.rows.map(function (r, i) { return rowHTML(r, i); }).join('') + '</div>';
      holdDone();
    });
  }
  var slowT = 0, liefiT = 0;
  function run(opt) {
    opt = opt || {};
    var q = inp.value.trim(); st.q = q; setURL();
    if (!q) { showHome(); return Promise.resolve(); }
    var seq = ++st.seq;
     
    if (bets(q).length) { render({ rows: [], counts: {}, wait: 1 }, false); st.res = null; }
     
     
    clearTimeout(liefiT); liefiT = setTimeout(function () {
      if (seq !== st.seq || st.res || out.querySelector(NOBET)) return;
      var wait = '<p class="fs-wait" role="status">' + T.loading + '</p>';
      (F() && F().quick ? F().quick(q, { lang: L(), k: opt.k || (opt.live ? 10 : PAGE), group: st.g, live: !!opt.live }) : Promise.reject(0)).then(function (res) {
        if (seq !== st.seq || st.res || !res.rows.length) throw 0;
        res.wait = 1; st.live = !!opt.live; st.pq = q; render(res, false);
      }).catch(function () { if (seq === st.seq && !st.res) return localQuran(seq, wait); }).catch(function () {});
    }, 2500);
    if (!F()) return need().then(function () { if (seq === st.seq) return run(opt); }, function () { clearTimeout(liefiT); fail(seq); });
    clearTimeout(slowT); slowT = setTimeout(function () { if (seq === st.seq && !st.res && !out.querySelector('.fs-row')) out.innerHTML = '<p class="fs-wait" role="status">' + T.loading + '</p>'; }, 350);
     
    return F().search(q, { lang: L(), k: opt.k || (opt.live ? 10 : PAGE), group: st.g, live: !!opt.live }).then(function (res) {
      if (seq !== st.seq) return; clearTimeout(slowT); clearTimeout(liefiT);
      return new Promise(function (ok) { setTimeout(ok, 0); }).then(function () { if (seq !== st.seq) return;  
      if (opt.live && !res.total) {  
        var lw = q.split(/\s+/).pop().replace(/^(\u0648?\u0627\u0644|\u0648)/, '');
        if (lw.length < 3 && out.querySelector('.fs-row')) return;
        if (q.length < 4) { out.innerHTML = ''; chipsEl.hidden = true; home.hidden = true; holdDone(); return; }
      }
      st.live = !!opt.live; st.pq = q; render(res, false);
      W.__fzLast = { q: q, ms: res.msAll, rank: res.msRank, total: res.total };  
      });
    }, function () { clearTimeout(slowT); clearTimeout(liefiT); fail(seq); });
  }
  function more() {
    var seq = st.seq, b = out.querySelector('.fs-more'); if (b) b.disabled = true;
     
    F().search(st.pq, { lang: L(), k: PAGE, offset: st.next, group: st.g, live: st.live }).then(function (res) { if (seq !== st.seq) return; var n = st.rows.length; render(res, true); if (st.rows.length === n && res.more) more(); }, function () { if (b) b.disabled = false; });
  }

   
  var typeT = 0, lastV = null;
  function onType() {
    var v = inp.value; xb.hidden = !v; if (v === lastV) return; lastV = v;
    clearTimeout(typeT);
    if (!v.trim()) { st.res = null; run(); return; }
    st.res = null;
    if (v.trim().length < 2) return;  
    typeT = setTimeout(function () { run({ live: true }); }, 140);
  }
  inp.addEventListener('input', onType);
  inp.addEventListener('focus', function () { if (F()) F().warm(); }, { once: true });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); clearTimeout(typeT); lastV = inp.value;
    var q = inp.value.trim(); if (!q) return;
    addRecent(q); st.res = null; run({ live: false }); inp.blur();
  });
  xb.addEventListener('click', function () { inp.value = ''; lastV = ''; xb.hidden = true; st.g = 'all'; run(); inp.focus(); });
  chipsEl.addEventListener('click', function (e) {
    var b = e.target.closest('.fs-chip'); if (!b || b.getAttribute('data-g') === st.g) return;
    st.g = b.getAttribute('data-g'); st.res = null; run({ live: false }).then(function () { var top = chipsEl.getBoundingClientRect().top; if (top < 0) W.scrollBy(0, top - 60); });
  });
  function useQ(q) { inp.value = q; lastV = q; xb.hidden = !q; st.g = 'all'; st.res = null; addRecent(q); run({ live: false }); }
  function pickEx(b) { return lang === 'en' || (L() === 'en') ? b.getAttribute('data-q-en') : b.getAttribute('data-q-ar'); }
  d.addEventListener('click', function (e) {
    var t = e.target, b;
    if ((b = t.closest('.fs-ex__b'))) { useQ(pickEx(b)); return; }
    if ((b = t.closest('.fs-more'))) { more(); return; }
    if ((b = t.closest('.fs-retry'))) { st.res = null; run({ live: false }); return; }
    if ((b = t.closest('.fs-none__b'))) { st.g = 'all'; st.res = null; run({ live: false }); return; }
    if ((b = t.closest('#fs-rclear'))) { ls(RK, null); showHome(); return; }
    if ((b = t.closest('.fs-rec__a'))) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); useQ(b.getAttribute('data-q')); return; }
    if ((b = t.closest('.fs-row'))) { addRecent(st.q); save(); }
  });
   
  function save() { if (st.q) ss(BK, { q: st.q, g: st.g, n: st.rows.length, y: Math.round(W.scrollY), t: Date.now(), l: st.live && st.pq === st.q ? 1 : 0 }); }
  W.addEventListener('pagehide', save);

   
  function start() {
    L();
    var p = new URLSearchParams(W.location.search), q = (p.get('q') || '').slice(0, 200), g = p.get('g') || 'all';
    if (!GROUPS.some(function (x) { return x[0] === g; })) g = 'all';
    st.g = g;
    if (q) {
      inp.value = q; lastV = q; xb.hidden = false;
      var b = ss(BK), back = b && b.q === q.trim() && b.g === g && Date.now() - b.t < 6 * 3600e3;
      run({ k: back ? Math.max(PAGE, Math.min(b.n, 200)) : PAGE, live: !!(back && b.l) }).then(function () { if (back && b.y) W.scrollTo(0, b.y); });
    } else {
      showHome();
      var nav = W.performance && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
      

      var tapped = nav && nav.type === 'navigate' && ((d.referrer && d.referrer.indexOf(W.location.origin) === 0) || W.history.length > 1);
      if (tapped) try { inp.focus({ preventScroll: true }); } catch (_) {}
      (W.requestIdleCallback || setTimeout)(function () { if (F()) F().warm(); });
    }
     
    setTimeout(function () {
      try {
        var c = navigator.connection;
        if (W.Capacitor || navigator.onLine === false || (c && c.saveData) || !W.caches || !navigator.serviceWorker || !navigator.serviceWorker.controller) return;
        caches.match('/quran/data/imlaei.json').then(function (hit) { if (!hit) fetch('/quran/data/imlaei.json').catch(function () {}); }).catch(function () {});
      } catch (_) {}
    }, 3000);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
  W.addEventListener('pageshow', function (e) { if (e.persisted && inp.value !== lastV) onType(); });
})();
