/* Glue for the public source. Runs before every other script.
   1. Builds the Quran data the pages ask for from Tanzil's own unchanged text files (/quran/text/).
   2. Answers requests for content or servers this copy does not have at once, on the device, without a network call.
   3. Shows one plain message (Arabic and English) where a tool's content is not part of the public source. */
(function (w, d) {
  'use strict';
  if (w.FawzOpen) return;
  var C = w.FAWZ_OPEN || {}, has = C.content || {}, API = String(C.api || '').replace(/\/$/, '');
  var PHONE = !!(w.Capacitor && w.Capacitor.isNativePlatform && w.Capacitor.isNativePlatform());
  if (PHONE) has.tasmee = false;       // the browser's speech model is not packed into the phone apps
  var SHA = '7f30c647331a61100ebf24a80507dc0fcdd9f2df97f1312b5b2dfcb982a7f326';           // sha256 of quran-uthmani.txt, filled in by the export
  var NAMES = ["الفاتحة", "البقرة", "آل عمران", "النساء", "المائدة", "الأنعام", "الأعراف", "الأنفال", "التوبة", "يونس", "هود", "يوسف", "الرعد", "إبراهيم", "الحجر", "النحل", "الإسراء", "الكهف", "مريم", "طه", "الأنبياء", "الحج", "المؤمنون", "النور", "الفرقان", "الشعراء", "النمل", "القصص", "العنكبوت", "الروم", "لقمان", "السجدة", "الأحزاب", "سبأ", "فاطر", "يس", "الصافات", "ص", "الزمر", "غافر", "فصلت", "الشورى", "الزخرف", "الدخان", "الجاثية", "الأحقاف", "محمد", "الفتح", "الحجرات", "ق", "الذاريات", "الطور", "النجم", "القمر", "الرحمن", "الواقعة", "الحديد", "المجادلة", "الحشر", "الممتحنة", "الصف", "الجمعة", "المنافقون", "التغابن", "الطلاق", "التحريم", "الملك", "القلم", "الحاقة", "المعارج", "نوح", "الجن", "المزمل", "المدثر", "القيامة", "الإنسان", "المرسلات", "النبأ", "النازعات", "عبس", "التكوير", "الانفطار", "المطففين", "الانشقاق", "البروج", "الطارق", "الأعلى", "الغاشية", "الفجر", "البلد", "الشمس", "الليل", "الضحى", "الشرح", "التين", "العلق", "القدر", "البينة", "الزلزلة", "العاديات", "القارعة", "التكاثر", "العصر", "الهمزة", "الفيل", "قريش", "الماعون", "الكوثر", "الكافرون", "النصر", "المسد", "الإخلاص", "الفلق", "الناس"];         // 114 surah names, filled in by the export
  var UTHMANI = '/quran/text/quran-uthmani.txt', SIMPLE = '/quran/text/quran-simple.txt';
  var net = w.fetch.bind(w), rows = {}, memo = {};

  // ---- Quran text ----
  // Tanzil puts the basmala in front of ayah 1. It is split off here, in memory; the file itself is never changed.
  function load(url) {
    return rows[url] || (rows[url] = net(url).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }).then(function (t) {
      var out = [], n = 0;
      t.split('\n').forEach(function (l) {
        var m = /^(\d+)\|(\d+)\|(.*)$/.exec(l); if (!m) return;
        var s = +m[1], a = +m[2], x = m[3].trim(); n++;
        if (a === 1 && s !== 1 && s !== 9) x = x.split(' ').slice(4).join(' ');
        (out[s - 1] = out[s - 1] || [])[a - 1] = x;
      });
      if (out.length !== 114 || n !== 6236) throw new Error('Quran text incomplete');
      return out;
    }).catch(function (e) { delete rows[url]; throw e; }));
  }
  var SRC = { name: 'Tanzil', publisher: 'Tanzil Project', source: 'tanzil.net', url: 'https://tanzil.net/', version: '1.1' };
  function reader() {
    return load(UTHMANI).then(function (q) {
      return { tafsir: SRC, surahs: q.map(function (v, i) { return { name: NAMES[i], verses: v.map(function (t) { return [t]; }) }; }) };
    });
  }
  function boot(s) {
    return load(UTHMANI).then(function (q) {
      return { v: 1, sourceHash: SHA, selected: s, meta: q.map(function (v, i) { return [NAMES[i], v.length]; }), tafsir: SRC,
        loaded: [{ s: s, from: 1, rows: q[s - 1].map(function (t) { return [t]; }) }] };
    });
  }

  // ---- requests answered here ----
  var MISSING = [
    ['adhkar', /^\/islam\/adhkar\/(data|audio)\//], ['aqeeda', /^\/islam\/aqeeda\/data\//], ['books', /^\/islam\/(books\/data|cards\/daily-books|learn\/data\/(shelf|starter|mutoon))/], ['tafsir', /^\/quran\/data\/muharrar/],
    ['daily', /^\/islam\/(today\/data|cards\/reviewed)/], ['feqh', /^\/islam\/feqh\/data\//], ['hadith', /^\/(islam\/)?hadith\/(data|sources|source-)/],
    ['mushaf', /^\/islam\/mushaf\//], ['recitations', /^\/islam\/mushafs\/(data|fonts|pv)\//], ['tajweed', /^\/(quran\/data\/tajweed|islam\/tajweed\/data)\//],
    ['translations', /^\/quran\/data\/tx\//], ['words', /^\/islam\/(words\/data|learn\/data\/(arabic|meaning))/], ['audio', /^\/quran\/(audio|wbw)\//],
    ['tasmee', /^\/islam\/tasmee\/(tilawa|ort)\//], ['photos', /^\/islam\/quran-media\/(photos|reciter-photos|art)/], ['timetables', /^\/islam\/(prayer-official\/|ui\/(uae-timetable|awqaf))/]
  ];
  var EMPTY = {   // adhkar page without its texts: the counter and the personal list still work
    'adhkar.json': { source: '', quick: [], groups: [], chapters: [{ t: '', z: [] }] },
    'collections.json': { v: 1, cats: [], quran: [], sunnah: [], names: [], namesHadith: '', namesList: [], qSourceNotes: {}, contentAudit: {} }
  };
  function json(o, status) { return new w.Response(typeof o === 'string' ? o : JSON.stringify(o), { status: status || 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } }); }
  function same(key, make) { return (memo[key] || (memo[key] = make().then(JSON.stringify).catch(function (e) { delete memo[key]; throw e; }))).then(function (t) { return json(t); }); }
  function missing(p) { for (var i = 0; i < MISSING.length; i++) if (!has[MISSING[i][0]] && MISSING[i][1].test(p)) return MISSING[i][0]; return ''; }
  w.fetch = function (input, init) {
    var u; try { u = new URL(typeof input === 'string' ? input : input && input.url || String(input), d.baseURI); } catch (e) { return net(input, init); }
    if (u.origin !== w.location.origin) return net(input, init);
    var p = u.pathname, m;
    if (p === '/islam/quran-data/reader-v1.json' || p === '/quran/data/quran.json') return same('reader', reader);
    if ((m = /^\/islam\/quran-data\/bootr-[0-9a-f]{16}-(\d{3})\.json$/.exec(p))) return same('b' + m[1], function () { return boot(+m[1]); });
    if (p === '/quran/data/imlaei.json') return same('simple', function () { return load(SIMPLE); });
    if (/^\/(islam\/)?api\//.test(p)) return API ? net(API + p + u.search, init) : Promise.resolve(json({ error: 'no server set' }, 404));
    if (!has.adhkar && (m = /^\/islam\/adhkar\/data\/([a-z-]+\.json)$/.exec(p))) return Promise.resolve(EMPTY[m[1]] ? json(EMPTY[m[1]]) : json({}, 404));
    if (missing(p)) return Promise.resolve(json({ error: 'not part of the public source' }, 404));
    return net(input, init);
  };

  // ---- the message ----
  var T = {
    ar: ['هذا المحتوى ليس ضمن المصدر المفتوح', 'الشيفرة هنا كاملة، أما هذا المحتوى فحقوقه لأصحابه، فلم نضعه. لإضافة محتواك اقرأ الملف docs/content.md.', 'الرئيسية'],
    en: ['This content is not part of the public source', 'The code is here, but this content belongs to others, so it is left out. To add your own, read docs/content.md.', 'Home'],
    sar: ['هذه الصفحة تحتاج خادمًا', 'هذه النسخة تعمل على جهازك وحده. لربط خادمك اضبط api في الملف open-config.js.', 'الرئيسية'],
    sen: ['This page needs a server', 'This copy works on your device only. To connect your own server, set api in open-config.js.', 'Home'],
    aar: ['نسخة المصدر المفتوح', 'هذه نسخة من المصدر المفتوح، وليس فيها الحديث والأذكار والتفسير والتلاوات والمصحف المطبوع. الوصف أدناه للتطبيق الكامل على jawna.app.'],
    aen: ['Public source copy', 'This copy is built from the public source. Hadith, adhkar, tafsir, recitations and the printed Mushaf are not in it. The text below describes the full app at jawna.app.'],
    par: ['نسخة المصدر المفتوح', 'هذه السياسة للتطبيق الكامل على jawna.app. هذه النسخة لا ترسل بياناتك إلى خادمنا، أما صور الخريطة فتأتي من OpenStreetMap وEsri عند فتح الخريطة، وفي صفحة أوقات الصلاة بعد اختيار مدينتك، وعنوانها يدل على المكان بالتقريب.'],
    pen: ['Public source copy', 'This policy is for the full app at jawna.app. This copy does not send your data to our server. Map pictures come from OpenStreetMap and Esri when you open a map, and on the prayer times page after you choose a city. Their address shows roughly which place it is.'],
    tar: ['التسميع يحتاج نموذج التعرف على التلاوة', 'نزّله مرة واحدة بالأمر: node scripts/setup-tilawa.mjs', 'الرئيسية'],
    ten: ['Recitation checking needs its speech model', 'Download it once with: node scripts/setup-tilawa.mjs', 'Home']
  };
  function lang() { try { var s = JSON.parse(w.localStorage.getItem('jawna.settings') || 'null'); if (s && s.ui && s.ui.lang) return s.ui.lang; } catch (e) {} return /^ar\b/i.test(w.navigator.language || '') ? 'ar' : 'en'; }
  function dark() {
    try { var a = (JSON.parse(w.localStorage.getItem('jawna.settings') || 'null') || {}).appearance || {};
      if (/^(white|paper|sepia|mint|rose|lavender)$/.test(a.palette)) return false;
      if (a.palette === 'auto') return w.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) {}
    return true;
  }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function part(l, t) { return '<div class="fo-part" lang="' + l + '" dir="' + (l === 'ar' ? 'rtl' : 'ltr') + '"><h2>' + esc(t[0]) + '</h2><p>' + esc(t[1]) + '</p></div>'; }
  function card(kind) {
    var k = kind || '', a = part('ar', T[k + 'ar']), e = part('en', T[k + 'en']);
    return '<div class="fo-card" data-no-i18n role="note">' + (lang() === 'ar' ? a + e : e + a) + '</div>';
  }
  function css() {
    var k = dark();
    return '.fo-card{box-sizing:border-box;max-width:560px;margin:24px auto;padding:8px 20px;border-radius:18px;background:' + (k ? '#1c1c1e' : '#fff') + ';color:' + (k ? '#f2f2f7' : '#1c1c1e') +
      ';font:400 16px/1.7 system-ui,sans-serif;text-align:start}.fo-part{padding:14px 0}.fo-part+.fo-part{border-top:1px solid rgba(128,128,128,.3)}.fo-card h2{font-size:18px;line-height:1.5;margin:0 0 6px}.fo-card p{margin:0;opacity:.85;overflow-wrap:anywhere}';
  }
  function style() { if (d.getElementById('fo-css')) return; var s = d.createElement('style'); s.id = 'fo-css'; s.textContent = css() + hide(); (d.head || d.documentElement).appendChild(s); }
  function wholePage(kind) {
    var l = lang() === 'ar' ? 'ar' : 'en', bg = dark() ? '#000' : '#f2f2f7', t = T[(kind || '') + l];
    function draw() {
      d.documentElement.innerHTML = '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>' + esc(t[0]) + '</title><style>' + css() +
        'body{margin:0;min-height:100vh;background:' + bg + ';padding:max(16px,env(safe-area-inset-top)) 16px 32px;box-sizing:border-box}.fo-home{display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:12px;background:#d4a437;color:#1c1c1e;text-decoration:none;font:600 16px system-ui,sans-serif}nav{max-width:560px;margin:0 auto}</style></head>' +
        '<body><nav><a class="fo-home" target="_top" href="/islam/home/">' + esc(t[2]) + '</a></nav>' + card(kind) + '</body>';
      if (/[?&]embed=1(&|$)/.test(w.location.search)) d.documentElement.classList.add('qt-embed');   // the sheet of the Quran page looks for this
      d.documentElement.lang = l; d.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    }
    d.write('<plaintext hidden>');             // the rest of this page becomes plain text, so none of its scripts run
    draw();
    d.addEventListener('DOMContentLoaded', function () { if (!d.querySelector('.fo-card') || d.querySelector('plaintext')) draw(); });
  }

  // The same message on top of a page, for a button whose content is missing.
  var CLOSE = { ar: 'إغلاق', en: 'Close' };
  function show(kind) {
    var old = d.getElementById('fo-back'); if (old) old.remove();
    var from = d.activeElement, b = d.createElement('div'); b.id = 'fo-back'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true');
    b.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px';
    b.innerHTML = '<div style="max-width:560px;max-height:90vh;overflow:auto;border-radius:18px;background:' + (dark() ? '#1c1c1e' : '#fff') + '">' + card(kind).replace('class="fo-card"', 'class="fo-card" style="margin:0"') +
      '<button type="button" data-no-i18n style="display:block;width:calc(100% - 40px);min-height:48px;margin:0 20px 20px;border:0;border-radius:12px;background:#d4a437;color:#1c1c1e;font:600 16px system-ui,sans-serif">' + CLOSE[lang() === 'ar' ? 'ar' : 'en'] + '</button></div>';
    function close() { b.remove(); d.removeEventListener('keydown', key, true); try { from && from.focus(); } catch (e) {} }
    function key(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
    b.addEventListener('click', function (e) { if (e.target === b || e.target.tagName === 'BUTTON') close(); }); d.addEventListener('keydown', key, true);
    d.body.appendChild(b); b.querySelector('button').focus();
  }

  // Choices that would lead nowhere are not shown.
  function hide() {
    var x = ['a[href^="/islam/helpers/"]', 'a[href^="/islam/download/"]', 'a[href^="/islam/lost/"]', '#fz-app-row'];
    if (!has.mushaf) x.push('[data-layout="book"]');
    if (!has.recitations) x.push('.q-font-row.ms-row');
    if (!has.books) x.push('.fl-mode');
    if (!has.adhkar) x.push('li:has(> [data-adhkar-reader])', '[data-adhkar-reader]');
    if (!has.daily) x.push('a[href="#course"]', 'a[href="#path"]');
    if (!has.words) x.push('a[href="#cards"]', 'a[href="#arabic"]');
    if (!has.tajweed) x.push('#tajweed-toggle');
    if (!has.words) x.push('a[href^="/islam/words/"]', '[data-qtool="words"]', '.qtb-row[href*="words=1"]', '.st-sec');
    if (!has.translations) x.push('[data-layout="tx"]', '.tx-open');
    if (!has.audio) x.push('section:has(#snd-quran)');
    return x.join(',') + '{display:none!important}';
  }

  var PAGES = { hadith: 'hadith', books: 'books', feqh: 'feqh', aqeeda: 'aqeeda', words: 'words', tajweed: 'tajweed', hajj: 'hajj', inspire: 'inspire' };
  var page = (/^\/islam\/([a-z-]+)\/(?:index\.html)?$/.exec(w.location.pathname) || [])[1] || '';
  w.FawzOpen = { has: function (k) { return !!has[k]; }, api: API, card: card, show: show, missing: missing };
  if (PAGES[page] && !has[PAGES[page]]) return wholePage('');
  if (page === 'tasmee' && !has.tasmee) return wholePage(PHONE ? '' : 't');
  if (page === 'contact' && !API) return wholePage('s');
  style();

  // Buttons on the Quran page that need recitations or the speech model.
  var BUTTONS = [];
  if (!has.audio) BUTTONS.push(['#toggle,.reciter-pick', '']);
  if (!has.tasmee) BUTTONS.push(['#mic-go,[data-qtool="tasmee"],[data-qtool="recite"],a[href^="/islam/tasmee/"]', PHONE ? '' : 't']);
  if (page === 'quran') ['pointerdown', 'mousedown', 'touchstart', 'click'].forEach(function (type) {
    w.addEventListener(type, function (e) {
      for (var i = 0; i < BUTTONS.length; i++) if (e.target.closest && e.target.closest(BUTTONS[i][0])) {
        if (type === 'click') e.preventDefault(); else if (type === 'mousedown') e.preventDefault();
        e.stopImmediatePropagation(); if (type === 'click') show(BUTTONS[i][1]); return;
      }
    }, { capture: true, passive: false });
  });
  // Any other way to start a missing recitation ends here too.
  var play = w.HTMLMediaElement && w.HTMLMediaElement.prototype.play;
  if (play && !has.audio) w.HTMLMediaElement.prototype.play = function () {
    var u; try { u = new URL(this.currentSrc || this.src, d.baseURI); } catch (e) {}
    if (!u || u.origin !== w.location.origin || missing(u.pathname) !== 'audio') return play.apply(this, arguments);
    if (!d.getElementById('fo-back')) show('');
    return Promise.reject(new w.DOMException('No recitation in the public source', 'NotSupportedError'));
  };

  if (page === 'hifz' && !has.books && /^#mutoon/.test(w.location.hash)) { w.history.replaceState(null, '', w.location.pathname + w.location.search); d.addEventListener('DOMContentLoaded', function () { show(''); }); }
  // Learning pages inside "Today" that are only content.
  if (page === 'today') { var inner = function () { if (/^#(course|path)\b/.test(w.location.hash) && !has.daily || /^#(cards|arabic)\b/.test(w.location.hash) && !has.words) { w.location.hash = ''; show(''); } }; w.addEventListener('hashchange', inner); d.addEventListener('DOMContentLoaded', inner); }

  // Parts of a page: the message takes the place of the empty part.
  var SPOTS = {
    adhkar: [['adhkar', '#v-home', 1], ['adhkar', '#v-cat', 1]],
    today: [['daily', '#verse-card', 1], ['daily', '#hadith-card', 1], ['daily', '#lesson', 2], ['daily', '#lesson-list', 2]],
    about: [['-', 'main', 0, 'a']], privacy: [['-', 'main', 0, 'p']]
  };
  (SPOTS[page] || []).forEach(function (s) {
    if (has[s[0]]) return;
    d.addEventListener('DOMContentLoaded', function () {
      var el = d.querySelector(s[1]); if (!el) return;
      var box = d.createElement('div'); box.innerHTML = card(s[3] || ''); box = box.firstChild; if (s[1] === 'main') box.style.marginTop = '76px'; if (s[2] === 2) { el.parentNode.insertBefore(box, el); el.style.setProperty('display', 'none', 'important'); return; }
      el.insertBefore(box, el.firstChild);
      if (s[2]) { var st = d.createElement('style'); st.textContent = s[1] + '>:not(.fo-card){display:none!important}'; d.head.appendChild(st); }
    });
  });
})(window, document);
