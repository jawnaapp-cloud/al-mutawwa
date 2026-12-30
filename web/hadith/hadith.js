 
 
 
 
 
 
(function () {
  'use strict';
  var DATA = '/hadith/data/', PAGE = 30, LONG = 640;
  var LENGTHS = ['tiny', 'short', 'normal', 'full'];
  var FS = [15, 17, 19, 21, 24, 27], FS_DEFAULT = 2;
  var SPRITE = '/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21';
  var doc = document, root = doc.documentElement;
  var $ = function (id) { return doc.getElementById(id); };
  var UI = window.JawnaUI || null, S = window.JawnaSettings || null;
   
  (function () { var L = S && typeof S.lang === 'function' ? S.lang() : 'ar', v = L === 'en' ? 'Back to top' : 'العودة إلى الأعلى'; if (L !== 'en' && L !== 'ar') { v = 'Back to top'; try { if (S.i18nOk && S.i18nOk()) { var o = S.t('العودة إلى الأعلى'); if (o && o !== 'العودة إلى الأعلى') v = o; } } catch (e) {} if (v === 'Back to top') window.addEventListener('jawna:i18n-ready', function () { var o = S.t('العودة إلى الأعلى'); if (o && o !== 'العودة إلى الأعلى') $('nav-title').setAttribute('aria-label', o); }, { once: true }); } $('nav-title').setAttribute('aria-label', v); })();  
  var list = $('list'), search = $('search'), bar = $('bar'), nav = $('nav');
  if ($('h-first-tr')) $('h-first-tr').remove();  
   
  var snapOn = list.hasAttribute('data-snap'), snapKeep = false, snapSeen = snapOn, snapWaitMeta = snapOn && !list.hasAttribute('data-tr-preview') && !!list.querySelector('.h-title'), bookDone = {};
  var reduce = window.matchMedia && matchMedia("(width < 0px)").matches;

   
  function readableText(text) { var words = {"﵀":"رحمه الله","﵁":"رضي الله عنه","﵂":"رضي الله عنها","﵃":"رضي الله عنهم","﵄":"رضي الله عنهما","﵅":"رضي الله عنهن","﵆":"صلى الله عليه وآله","﵇":"عليه السلام","﵈":"عليهم السلام","﵉":"عليهما السلام","﵊":"عليه الصلاة والسلام","﵋":"قدس سره","﵌":"صلى الله عليه وآله وسلم","﵍":"عليها السلام","﵎":"تبارك وتعالى","﵏":"رحمهم الله","﷾":"سبحانه وتعالى","﷿":"عز وجل"}; return String(text == null ? '' : text).replace(/[ \t]*[-–—][ \t]*([\uFD40-\uFD4F\uFDFA\uFDFB\uFDFE\uFDFF])[ \t]*[-–—][ \t]*/g, ' $1 ').replace(/([\uFD40-\uFD4F\uFDFA\uFDFB\uFDFE\uFDFF]) ([:،؛.,])/g, '$1$2')  .replace(/[\uFD40-\uFD4F\uFDFE\uFDFF]/g, function (c) { return words[c]; }); }

   
  var arabicDigits = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/\d/g, function (d) { return arabicDigits[d]; }); }
  function arN(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (_) { return ar(n); } }
  function toLatin(s) { return s.replace(/[٠-٩]/g, function (d) { return arabicDigits.indexOf(d); }).replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }); }
  function esc(s) { return readableText(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ic(name, cls) {
    var href = name.indexOf('h-') === 0 ? '#' + name : SPRITE + '#i-' + name;
    return '<svg class="ji' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="' + href + '"/></svg>';
  }
   
  function quietFocus(el) { el.setAttribute('tabindex', '-1'); el.setAttribute('autofocus', ''); el.classList.add('h-quiet'); }
  function haptic() { if (UI) UI.haptic(); else try { navigator.vibrate && navigator.vibrate(8); } catch (_) {} }
  function toast(text, icon) { if (UI) UI.toast(text, { icon: icon || 'check-circle' }); }
  function plural(n, word) {
     
    var f = word === 'mark' ? ['علامة واحدة', 'علامتان', 'علامات', 'علامة'] : word === 'guide' ? ['إرشاد واحد', 'إرشادان', 'إرشادات', 'إرشادًا'] : word === 'riwaya' ? ['رواية واحدة', 'روايتان', 'روايات', 'رواية'] : ['حديث واحد', 'حديثان', 'أحاديث', 'حديثًا'];
    if (n === 1) return f[0]; if (n === 2) return f[1];
    return arN(n) + ' ' + (n % 100 >= 3 && n % 100 <= 10 ? f[2] : f[3]);
  }
  function stripNum(s) { return String(s || '').replace(/^[\d٠-٩]+\s*-\s*/, ''); }

   
   
  var DIAC = /[ً-ٰٟـۖ-ۭ]/;
  var FOLD = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ة': 'ه', 'ؤ': 'و', 'ئ': 'ي' };
  function normalize(s) {
    s = readableText(s);
    return s.replace(/[ً-ٰٟـۖ-ۭ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').toLowerCase();
  }
  function normMap(s) {
    var out = '', map = [];
    for (var i = 0; i < s.length; i++) { var c = s[i]; if (DIAC.test(c)) continue; out += (FOLD[c] || c).toLowerCase(); map.push(i); }
    return { text: out, map: map };
  }
  function needlesOf(q) { return normalize(q).split(/\s+/).filter(function (w) { return w.length > 0; }); }
  function numberQuery(q) { var t = toLatin(q.trim()); return /^\d{1,5}$/.test(t) ? Number(t) : 0; }
   
   
  function enStem(w) {
    if (!/^[a-z]{5,}$/.test(w)) return w;
    var t = w.replace(/(ently|ence|ent|ance|ant|ings|ing|ness|fully|ful|edly|ed|ies|es|s|ly)$/, '');
    return t.length >= 4 ? t : w;
  }
   
  function enAt(t, w, from) {
    var s = enStem(w), at = t.indexOf(s, from || 0);
    if (s === w) return at;
    while (at > 0 && /[a-z]/.test(t[at - 1])) at = t.indexOf(s, at + 1);
    return at;
  }
  function highlight(text, needles, hit) {
    text = readableText(text);
    if (!needles.length) return esc(text);
    var nm = normMap(text), ranges = ranked && window.FzEngine ? FzEngine.marks(text, q) : [];
    var firstExact = Infinity;
    needles.forEach(function (w) {
      var from = 0, at, lat = /^[a-z]+$/.test(w), w0 = w; w = enStem(w);
      while ((at = lat ? enAt(nm.text, w0, from) : nm.text.indexOf(w, from)) >= 0) {
        var a = nm.map[at], b = nm.map[at + w.length - 1] + 1;
        while (b < text.length && DIAC.test(text[b])) b++;
        if (lat) while (b < text.length && /[a-z]/i.test(text[b])) b++;
        firstExact = Math.min(firstExact, a);
        ranges.push([a, b]); from = at + w.length;
      }
    });
    if (!ranges.length) return esc(text);
    ranges.sort(function (x, y) { return x[0] - y[0]; });
    var merged = [ranges[0]];
    for (var i = 1; i < ranges.length; i++) { var l = merged[merged.length - 1]; if (ranges[i][0] <= l[1]) l[1] = Math.max(l[1], ranges[i][1]); else merged.push(ranges[i]); }
    var html = '', pos = 0;
     
     
    if (hit) hit.at = esc(text.slice(0, firstExact === Infinity ? merged[0][0] : firstExact)).length;
    merged.forEach(function (r) {
      var mark = hit && r[0] <= firstExact && firstExact < r[1] ? '<mark data-exact>' : '<mark>';
      html += esc(text.slice(pos, r[0])) + mark + esc(text.slice(r[0], r[1])) + '</mark>'; pos = r[1];
    });
    return html + esc(text.slice(pos));
  }
  function veryShort(text) {
    text = readableText(text);
    var quoted = /"([^"]{12,})"/.exec(text) || /«([^»]{12,})»/.exec(text);
    var core = quoted ? quoted[1] : text;
    return core.length > 220 ? core.slice(0, 220).replace(/\s+\S*$/, '') + '…' : core;
  }
  function gradeClass(name) { return /حسن/.test(name) ? 'hasan' : /متفق/.test(name) ? 'muttafaq' : /صحيح/.test(name) ? 'sahih' : ''; }

   
  function lsGet(k) { try { return localStorage.getItem('jawna.hadith.' + k); } catch (_) { return null; } }
  function lsSet(k, v) { try { if (v == null || v === '') localStorage.removeItem('jawna.hadith.' + k); else localStorage.setItem('jawna.hadith.' + k, v); return true; } catch (_) { return false; } }
  function notSaved() { toast(UIEN ? 'The change was not saved.' : 'لم يُحفظ التغيير', 'info'); }
  function readIds(k) { var s = lsGet(k); return s ? s.split(',').map(function (x) { return parseInt(x, 36); }).filter(function (n) { return n > 0; }) : []; }
   
  function IdList(key) { var self = this; this.key = key; this.arr = []; this.map = {}; readIds(key).forEach(function (n) { if (!self.map[n]) { self.map[n] = 1; self.arr.push(n); } }); }
  IdList.prototype.has = function (n) { return !!this.map[n]; };
  IdList.prototype.set = function (n, on) {
    if (on === this.has(n)) return on;
    var next = on ? this.arr.concat(n) : this.arr.filter(function (x) { return x !== n; });
    if (!lsSet(this.key, next.map(function (x) { return x.toString(36); }).join(','))) { notSaved(); return null; }
    this.arr = next;
    if (on) this.map[n] = 1; else delete this.map[n];
    return on;
  };
  var fav = new IdList('fav'), hidden = new IdList('hide');
  window.addEventListener('storage', function (e) {
    if (e.key === 'jawna.hadith.fav') fav = new IdList('fav');
    if (e.key === 'jawna.hadith.hide') hidden = new IdList('hide');
  });
   
  var readMap = {}, readCount = 0, readTimer = null;
  (function () {
    var s = lsGet('read'); if (!s) return;
    s.split(',').forEach(function (r) { var p = r.split('-'), a = parseInt(p[0], 36), b = p[1] ? parseInt(p[1], 36) : a; if (a > 0 && b >= a && b - a < 20000) for (var i = a; i <= b; i++) if (!readMap[i]) { readMap[i] = 1; readCount++; } });
  })();
  function saveRead() {
    readTimer = null;
    var ns = Object.keys(readMap).map(Number).sort(function (a, b) { return a - b; }), out = [];
    for (var i = 0; i < ns.length; i++) { var a = ns[i], b = a; while (i + 1 < ns.length && ns[i + 1] === b + 1) b = ns[++i]; out.push(a === b ? a.toString(36) : a.toString(36) + '-' + b.toString(36)); }
    lsSet('read', out.join(','));
  }
   
  var marks = [];
  function loadMarks() {
    marks = [];
    try { (JSON.parse(lsGet('marks')) || []).forEach(function (m) { var n = parseInt(m[0], 36); if (n > 0 && !markOf(n)) marks.push({ n: n, t: (parseInt(m[1], 36) || 0) * 1000, note: String(m[2] || '').slice(0, 140) }); }); } catch (_) {}
  }
  loadMarks();
  function markOf(n) { for (var i = 0; i < marks.length; i++) if (marks[i].n === n) return marks[i]; return null; }
  function saveMarks() {
    if (lsSet('marks', marks.length ? JSON.stringify(marks.map(function (m) { var r = [m.n.toString(36), Math.round(m.t / 1000).toString(36)]; if (m.note) r.push(m.note); return r; })) : '')) return true;
    loadMarks(); notSaved(); return false;
  }
  var last = parseInt(lsGet('last') || '', 36) || 0, lastTimer = null;
  var opts = { hr: 0, sh: 0, st: 0 };  
  try { var o = JSON.parse(lsGet('opt')); if (o) { opts.hr = o.hr ? 1 : 0; opts.sh = o.sh ? 1 : 0; opts.st = o.st ? 1 : 0; } } catch (_) {}
  function saveOpts() { lsSet('opt', opts.hr || opts.sh || opts.st ? JSON.stringify(opts) : ''); }
  var fsIdx = parseInt(lsGet('fs'), 10); if (!(fsIdx >= 0 && fsIdx < FS.length)) fsIdx = FS_DEFAULT;
  var length = 'short';
  (function () {
    var v = lsGet('length'); if (LENGTHS.indexOf(v) < 0 && S) v = S.get('hadith.length');
    if (LENGTHS.indexOf(v) >= 0) length = v;
  })();
  if (!S) { try { var theme = localStorage.getItem('jawna.theme'); if (theme === 'dark' || theme === 'light') root.setAttribute('data-theme', theme); } catch (_) {} }

   
  var data = null, byNum = {}, books = [], normReady = false;
   
  var originalByNumber = Object.create(null);
  function prepareReaderText(h) {
    var original=h[1],readable=readableText(original);
    if(readable!==original)originalByNumber[h[0]]=original;
    else delete originalByNumber[h[0]];
    h[1]=readable;
  }

  var view = 'all', q = '', grade = '', book = '', pin = 0;
  var matches = [], lo = 0, hi = 0, token = 0, busy = false, expanded = {};
  var details = {};
  function viewName(v) { if (UIEN) return { all: 'Hadith', prac: 'Practical', fav: 'Favorites', marks: 'Bookmarks', hidden: 'Hidden' }[v];   var a80 = { all: 'الأحاديث', prac: 'عملي', fav: 'المفضلة', marks: 'العلامات', hidden: 'المخفية' }[v]; try { if (S && S.lang && S.lang() !== 'ar' && S.t) { var t80 = S.t(a80); if (t80 && t80 !== a80) return t80; } } catch (_) {} return a80; }  
   
  var META_URL = '/hadith/data/hadith-meta.json?v=2401ae079de9', PRAC_URL = '/hadith/data/practical.json?v=d2a6a5fc9950';  
   
  var headTitles = {}; try { headTitles = JSON.parse($("h-first-titles").textContent); } catch (_) {}
  var meta = null, metaP = null, metaNorm = null, topicLabel = {}, topicOrder = [], topicCount = {};
  var prac = null, pracP = null, pracFail = false, pTopicCount = {};
  var topic = '', pty = '', ptp = '', psort = lsGet('psort') === 'book' ? 'book' : 'w', pdoneOnly = false;
  var pm = [], phi = 0, pOpen = {}, pY = 0, pLastKey = null, heroShown = false;

   
  var BOOK_URLS = {"/hadith/data/book-0.json":"/hadith/data/book-0.json?v=c8a42eff0b6a","/hadith/data/book-1.json":"/hadith/data/book-1.json?v=5ad209f5e282","/hadith/data/book-2.json":"/hadith/data/book-2.json?v=f1accc4d53c8","/hadith/data/book-3.json":"/hadith/data/book-3.json?v=ea4645fec842","/hadith/data/book-4.json":"/hadith/data/book-4.json?v=2d62f6c28e92","/hadith/data/book-5.json":"/hadith/data/book-5.json?v=0b1ba99e36b1","/hadith/data/book-6.json":"/hadith/data/book-6.json?v=550fc4e172cb","/hadith/data/book-7.json":"/hadith/data/book-7.json?v=2f4cadbc1717","/hadith/data/book-8.json":"/hadith/data/book-8.json?v=e376ad894c23","/hadith/data/book-9.json":"/hadith/data/book-9.json?v=824eb35c91f0","/hadith/data/book-10.json":"/hadith/data/book-10.json?v=614734066e61","/hadith/data/book-11.json":"/hadith/data/book-11.json?v=6e96ad982a3c","/hadith/data/book-12.json":"/hadith/data/book-12.json?v=dd6b99a9bee0","/hadith/data/book-13.json":"/hadith/data/book-13.json?v=0e9c02f50bfc","/hadith/data/book-14.json":"/hadith/data/book-14.json?v=7b69909b181f","/hadith/data/book-15.json":"/hadith/data/book-15.json?v=e9bf028e3d15","/hadith/data/book-16.json":"/hadith/data/book-16.json?v=9edacdfd787c","/hadith/data/book-17.json":"/hadith/data/book-17.json?v=0f4b9b769547","/hadith/data/book-18.json":"/hadith/data/book-18.json?v=3120e97adc12","/hadith/data/book-19.json":"/hadith/data/book-19.json?v=ff4ecbf4a55a","/hadith/data/book-20.json":"/hadith/data/book-20.json?v=01b8323d858f","/hadith/data/book-21.json":"/hadith/data/book-21.json?v=4ba942bce356","/hadith/data/book-22.json":"/hadith/data/book-22.json?v=aae3182d94a3","/hadith/data/book-23.json":"/hadith/data/book-23.json?v=21618bf512c9","/hadith/data/book-24.json":"/hadith/data/book-24.json?v=6389703f74b8","/hadith/data/book-25.json":"/hadith/data/book-25.json?v=d6f147881279","/hadith/data/book-26.json":"/hadith/data/book-26.json?v=d6710519b067","/hadith/data/book-27.json":"/hadith/data/book-27.json?v=11f53d0804da","/hadith/data/book-28.json":"/hadith/data/book-28.json?v=05521ad82722","/hadith/data/book-29.json":"/hadith/data/book-29.json?v=efeb12fb8754","/hadith/data/book-30.json":"/hadith/data/book-30.json?v=e2619c4900b9","/hadith/data/book-31.json":"/hadith/data/book-31.json?v=78f95f0f9637","/hadith/data/book-32.json":"/hadith/data/book-32.json?v=7386578f64fc","/hadith/data/book-33.json":"/hadith/data/book-33.json?v=c02e44c926cd","/hadith/data/book-34.json":"/hadith/data/book-34.json?v=5fe8e39c9499","/hadith/data/book-35.json":"/hadith/data/book-35.json?v=a8f4d1323661","/hadith/data/book-36.json":"/hadith/data/book-36.json?v=5eebea9de4d2","/hadith/data/book-37.json":"/hadith/data/book-37.json?v=5a2102387e85","/hadith/data/book-38.json":"/hadith/data/book-38.json?v=94d4549891ca","/hadith/data/book-39.json":"/hadith/data/book-39.json?v=14966ecbab66","/hadith/data/book-40.json":"/hadith/data/book-40.json?v=5505ad312e75","/hadith/data/book-41.json":"/hadith/data/book-41.json?v=0bf98c621534","/hadith/data/book-42.json":"/hadith/data/book-42.json?v=e6dca888d1bf","/hadith/data/book-43.json":"/hadith/data/book-43.json?v=7a997d036a92","/hadith/data/book-44.json":"/hadith/data/book-44.json?v=d8e4ed9b947d","/hadith/data/book-45.json":"/hadith/data/book-45.json?v=ddf567f5301c","/hadith/data/book-46.json":"/hadith/data/book-46.json?v=9574f6e144a8","/hadith/data/book-47.json":"/hadith/data/book-47.json?v=b264af5058ca","/hadith/data/book-48.json":"/hadith/data/book-48.json?v=4579fd5441a7","/hadith/data/book-49.json":"/hadith/data/book-49.json?v=41899974e0be","/hadith/data/book-50.json":"/hadith/data/book-50.json?v=15d68c04c4b1","/hadith/data/book-51.json":"/hadith/data/book-51.json?v=8683a466660e","/hadith/data/book-52.json":"/hadith/data/book-52.json?v=4a91afb80b93","/hadith/data/book-53.json":"/hadith/data/book-53.json?v=9f30b573ece9","/hadith/data/book-54.json":"/hadith/data/book-54.json?v=fd5e3e85e1e4","/hadith/data/book-55.json":"/hadith/data/book-55.json?v=787109beb948","/hadith/data/book-56.json":"/hadith/data/book-56.json?v=41519c3e9abe","/hadith/data/book-57.json":"/hadith/data/book-57.json?v=d686fec82d71","/hadith/data/book-58.json":"/hadith/data/book-58.json?v=07184f98c87c","/hadith/data/book-59.json":"/hadith/data/book-59.json?v=dee70b4eb3be","/hadith/data/book-60.json":"/hadith/data/book-60.json?v=b565c9ffa2cc","/hadith/data/book-61.json":"/hadith/data/book-61.json?v=e2b2e76579aa","/hadith/data/book-62.json":"/hadith/data/book-62.json?v=0b747c0c54f3","/hadith/data/book-63.json":"/hadith/data/book-63.json?v=950a672e0bd5","/hadith/data/book-64.json":"/hadith/data/book-64.json?v=f12963f6beb3"};
  function loadBook(b) {
    var key = Math.max(b, 0);
    if (!details[key]) details[key] = fetch(BOOK_URLS[DATA + 'book-' + key + '.json'] || DATA + 'book-' + key + '.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) { bookDone[key] = j; return j; }).catch(function () { delete details[key]; return {}; });
    return details[key];
  }
   
   
  var TR = window.JawnaTr || null, trE = null, trBooks = {}, trData = {}, trFail = {}, trTitles = null, trTitlesP = null, trNorm = {}, trAllP = null, trAllDone = false;
   
   
  var trNoteCopy = {
    ar: ['عرض ترجمة الحديث باللغة {lang}', 'ترجمة الحديث باللغة {lang} قريبًا — يُعرض النص العربي.', 'عرض الإنجليزية', 'إخفاء'],
    en: ['Show hadith translation in {lang}', '{lang} hadith translation coming soon — showing Arabic.', 'Show English', 'Hide'],
    ur: ['{lang} میں حدیث کا ترجمہ دکھائیں', '{lang} میں حدیث کا ترجمہ جلد آ رہا ہے — فی الحال عربی متن دکھایا جا رہا ہے۔', 'انگریزی دکھائیں', 'چھپائیں'],
    id: ['Tampilkan terjemahan hadis dalam {lang}', 'Terjemahan hadis dalam {lang} segera hadir — menampilkan bahasa Arab.', 'Tampilkan bahasa Inggris', 'Sembunyikan'],
    bn: ['{lang} ভাষায় হাদিসের অনুবাদ দেখান', '{lang} ভাষায় হাদিসের অনুবাদ শীঘ্রই আসছে — আরবি দেখানো হচ্ছে।', 'ইংরেজি দেখান', 'লুকান'],
    tr: ['Hadis çevirisini {lang} dilinde göster', '{lang} hadis çevirisi yakında — Arapça gösteriliyor.', 'İngilizce göster', 'Gizle'],
    fa: ['نمایش ترجمهٔ حدیث به {lang}', 'ترجمهٔ حدیث به {lang} به‌زودی می‌آید — متن عربی نمایش داده می‌شود.', 'نمایش انگلیسی', 'پنهان کردن'],
    fr: ['Afficher la traduction des hadiths en {lang}', 'Traduction des hadiths en {lang} bientôt disponible — texte arabe affiché.', 'Afficher en anglais', 'Masquer'],
    ms: ['Tunjukkan terjemahan hadis dalam {lang}', 'Terjemahan hadis dalam {lang} akan datang — teks Arab dipaparkan.', 'Tunjukkan bahasa Inggeris', 'Sembunyikan'],
    ha: ['Nuna fassarar hadisi a {lang}', 'Fassarar hadisi a {lang} na tafe — ana nuna Larabci.', 'Nuna Turanci', 'Ɓoye'],
    sw: ['Onyesha tafsiri ya hadithi kwa {lang}', 'Tafsiri ya hadithi kwa {lang} inakuja hivi karibuni — Kiarabu kinaonyeshwa.', 'Onyesha Kiingereza', 'Ficha'],
    ru: ['Показать перевод хадисов на {lang}', 'Перевод хадисов на {lang} скоро появится — пока показан арабский текст.', 'Показать на английском', 'Скрыть'],
    de: ['Hadith-Übersetzung auf {lang} anzeigen', 'Hadith-Übersetzung auf {lang} folgt bald — arabischer Text wird angezeigt.', 'Englisch anzeigen', 'Ausblenden'],
    es: ['Mostrar la traducción de los hadices en {lang}', 'La traducción de los hadices en {lang} llegará pronto — se muestra el árabe.', 'Mostrar en inglés', 'Ocultar'],
    hi: ['{lang} में हदीस का अनुवाद दिखाएँ', '{lang} में हदीस का अनुवाद जल्द आएगा — अभी अरबी दिखाई जा रही है।', 'अंग्रेज़ी दिखाएँ', 'छिपाएँ'],
    ps: ['په {lang} کې د حدیث ژباړه وښایئ', 'په {lang} کې د حدیث ژباړه ژر راځي — اوس عربي متن ښودل کېږي.', 'انګلیسي وښایئ', 'پټول'],
    so: ['Ku muuji tarjumaadda xadiiska {lang}', 'Tarjumaadda xadiiska ee {lang} dhowaan bay imanaysaa — Carabi ayaa la muujinayaa.', 'Muuji Ingiriisi', 'Qari'],
    ku: ['وەرگێڕانی فەرموودە بە {lang} پیشان بدە', 'وەرگێڕانی فەرموودە بە {lang} بەم زووانە دێت — ئێستا دەقی عەرەبی پیشان دەدرێت.', 'ئینگلیزی پیشان بدە', 'بیشارەوە'],
    uz: ['Hadis tarjimasini {lang} tilida koʻrsatish', '{lang} tilidagi hadis tarjimasi tez kunda — hozir arabcha matn koʻrsatilmoqda.', 'Inglizcha koʻrsatish', 'Yashirish'],
    az: ['Hədis tərcüməsini {lang} dilində göstər', '{lang} dilində hədis tərcüməsi tezliklə gələcək — ərəb mətni göstərilir.', 'İngiliscə göstər', 'Gizlət'],
    sq: ['Shfaq përkthimin e haditheve në {lang}', 'Përkthimi i haditheve në {lang} vjen së shpejti — po shfaqet arabisht.', 'Shfaq anglisht', 'Fshih'],
    pt: ['Mostrar tradução dos hadiths em {lang}', 'Tradução dos hadiths em {lang} em breve — exibindo o árabe.', 'Mostrar em inglês', 'Ocultar'],
    it: ['Mostra la traduzione degli hadith in {lang}', 'Traduzione degli hadith in {lang} in arrivo — viene mostrato il testo arabo.', 'Mostra in inglese', 'Nascondi'],
    nl: ['Hadithvertaling in {lang} tonen', 'Hadithvertaling in {lang} komt binnenkort — Arabisch wordt getoond.', 'Engels tonen', 'Verbergen'],
    bs: ['Prikaži prijevod hadisa na {lang}', 'Prijevod hadisa na {lang} uskoro dolazi — prikazuje se arapski tekst.', 'Prikaži engleski', 'Sakrij'],
    pl: ['Pokaż tłumaczenie hadisów na {lang}', 'Tłumaczenie hadisów na {lang} już wkrótce — wyświetlany jest tekst arabski.', 'Pokaż po angielsku', 'Ukryj'],
    ml: ['{lang} ഭാഷയിൽ ഹദീസ് വിവർത്തനം കാണിക്കുക', '{lang} ഭാഷയിലെ ഹദീസ് വിവർത്തനം ഉടൻ വരും — അറബി കാണിക്കുന്നു.', 'ഇംഗ്ലീഷ് കാണിക്കുക', 'മറയ്ക്കുക'],
    ta: ['{lang} மொழியில் ஹதீஸ் மொழிபெயர்ப்பைக் காட்டு', '{lang} மொழியில் ஹதீஸ் மொழிபெயர்ப்பு விரைவில் வரும் — அரபு காட்டப்படுகிறது.', 'ஆங்கிலத்தில் காட்டு', 'மறை'],
    te: ['{lang} భాషలో హదీస్ అనువాదం చూపించు', '{lang} భాషలో హదీస్ అనువాదం త్వరలో వస్తుంది — అరబిక్ చూపబడుతోంది.', 'ఆంగ్లంలో చూపించు', 'దాచు'],
    gu: ['{lang} ભાષામાં હદીસનો અનુવાદ બતાવો', '{lang} ભાષામાં હદીસનો અનુવાદ ટૂંક સમયમાં આવશે — અરબી બતાવવામાં આવે છે.', 'અંગ્રેજી બતાવો', 'છુપાવો'],
    pa: ['{lang} وچ حدیث دا ترجمہ وکھاؤ', '{lang} وچ حدیث دا ترجمہ چھیتی آ ریا اے — ہن عربی متن وکھایا جا ریا اے۔', 'انگریزی وکھاؤ', 'لکاؤ'],
    sd: ['{lang} ۾ حديث جو ترجمو ڏيکاريو', '{lang} ۾ حديث جو ترجمو جلد اچي رهيو آهي — في الحال عربي متن ڏيکاريو پيو وڃي.', 'انگريزي ڏيکاريو', 'لڪايو'],
    zh: ['显示{lang}圣训译文', '{lang}圣训译文即将推出 — 目前显示阿拉伯语。', '显示英语', '隐藏'],
    th: ['แสดงคำแปลหะดีษเป็นภาษา{lang}', 'คำแปลหะดีษภาษา{lang}จะมาเร็ว ๆ นี้ — ขณะนี้แสดงภาษาอาหรับ', 'แสดงภาษาอังกฤษ', 'ซ่อน'],
    vi: ['Hiển thị bản dịch hadith bằng {lang}', 'Bản dịch hadith bằng {lang} sắp có — hiện đang hiển thị tiếng Ả Rập.', 'Hiển thị tiếng Anh', 'Ẩn'],
    tl: ['Ipakita ang salin ng hadith sa {lang}', 'Paparating na ang salin ng hadith sa {lang} — Arabic muna ang ipinapakita.', 'Ipakita sa Ingles', 'Itago'],
    am: ['የሐዲስ ትርጉም በ{lang} አሳይ', 'የሐዲስ ትርጉም በ{lang} በቅርቡ ይመጣል — አሁን የአረብኛ ጽሑፍ ይታያል።', 'እንግሊዝኛ አሳይ', 'ደብቅ'],
    yo: ['Fi ìtumọ̀ hadisi ní {lang} hàn', 'Ìtumọ̀ hadisi ní {lang} ń bọ̀ láìpẹ́ — èdè Lárúbáwá ni a ń fi hàn.', 'Fi Gẹ̀ẹ́sì hàn', 'Fi pamọ́'],
    kk: ['Хадис аудармасын {lang} көрсету', '{lang} хадис аудармасы жақында шығады — әзірге арабша көрсетіледі.', 'Ағылшынша көрсету', 'Жасыру'],
    ky: ['Хадистин котормосун {lang} көрсөтүү', '{lang} хадис котормосу жакында чыгат — азыр арабча көрсөтүлүүдө.', 'Англисче көрсөтүү', 'Жашыруу'],
    tg: ['Намоиши тарҷумаи ҳадис ба забони {lang}', 'Тарҷумаи ҳадис ба забони {lang} ба зудӣ меояд — ҳоло матни арабӣ нишон дода мешавад.', 'Намоиш ба англисӣ', 'Пинҳон кардан'],
    ug: ['ھەدىس تەرجىمىسىنى {lang} تىلىدا كۆرسىتىش', '{lang} تىلىدىكى ھەدىس تەرجىمىسى پات يېقىندا تەمىنلىنىدۇ — ھازىر ئەرەبچە كۆرسىتىلىۋاتىدۇ.', 'ئىنگلىزچە كۆرسىتىش', 'يوشۇرۇش']
  };
  var trNoteLang = String((S && S.get && S.get('ui.lang')) || root.lang || 'ar').toLowerCase().split('-')[0];
  var trNoteKey = 'jawna.hadith.trnote.' + trNoteLang, trNoteHidden = false, trNoteData = null, trNoteP = null;
  try { trNoteHidden = localStorage.getItem(trNoteKey) === 'x'; } catch (_) {}
  function trNoteWanted() { return TR && trNoteLang !== 'ar' && !TR.lang() && !trNoteHidden; }
  function prepareTrNote() {
    if (!trNoteWanted()) return Promise.resolve();
    if (!trNoteP) trNoteP = Promise.all([
      TR.index(),
      fetch('/islam/i18n/ui-langs.json?v=d509449bd3ef').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(function () { return {}; })
    ]).then(function (all) { trNoteData = { entries: all[0], languages: all[1].languages || [] }; }, function () {});
    return trNoteP;
  }
  var partialHadithCopy = {
    ar: '{count} من أصل {total} حديثًا مترجمًا. تُعرض بقية الأحاديث بالعربية.',
    en: '{count} of {total} hadiths translated. The rest are shown in Arabic.',
    hi: '{total} में से {count} हदीसों का अनुवाद उपलब्ध है। बाकी अरबी में हैं।',
    ha: 'An fassara hadisai {count} daga cikin {total}. Sauran suna cikin Larabci.',
    sw: 'Hadithi {count} kati ya {total} zimetafsiriwa. Zilizobaki zinaonyeshwa kwa Kiarabu.',
    so: '{count} ka mid ah {total} xadiis ayaa la turjumay. Inta kale waxaa lagu soo bandhigaa Carabi.',
    ps: 'له {total} حدیثونو څخه {count} ژباړل شوي دي. پاتې په عربي ښودل کېږي.',
    ku: '{count} لە {total} فەرموودە وەرگێڕدراون. ئەوانی تر بە عەرەبی پیشان دەدرێن.',
    uz: '{total} hadisdan {count} tasi tarjima qilingan. Qolganlari arab tilida ko‘rsatiladi.',
    az: '{total} hədisdən {count}-i tərcümə edilib. Qalanları ərəbcə göstərilir.',
    sq: 'Janë përkthyer {count} nga {total} hadithe. Të tjerat shfaqen në arabisht.',
    kk: '{total} хадистің {count}-і аударылған. Қалғандары араб тілінде көрсетіледі.'
  };
  function addPartialHadithCoverage(box, entry) {
    var coverage = entry && entry.items && entry.items.hadith;
    if (!coverage || !coverage.partial || !Number.isInteger(coverage.count) ||
        !Number.isInteger(coverage.total) || coverage.count >= coverage.total) return false;
    var lang = Object.hasOwn(partialHadithCopy, trNoteLang) ? trNoteLang : 'en';
    var text = doc.createElement('span');
    text.lang = lang;
    text.dir = /^(ar|ps|ku)$/.test(lang) ? 'rtl' : 'ltr';
    text.textContent = partialHadithCopy[lang].replace('{count}', coverage.count.toLocaleString(lang))
      .replace('{total}', coverage.total.toLocaleString(lang));
    box.lang = lang;
    box.dir = text.dir;
    box.appendChild(text);
    box.hidden = false;
    return true;
  }
  function renderTrNote() {
    var box = $('h-trnote'); if (!box) return;
    box.hidden = true; box.textContent = '';
    if (view !== 'all' && view !== 'prac') return;
    if (trE && addPartialHadithCoverage(box, trE)) return;
    if (!trNoteWanted() || !trNoteData) return;
    var entries = trNoteData.entries;
    var available = entries.find(function (e) { return e.code === trNoteLang && e.items && e.items.hadith; });
     
    if (!entries.length) return;
    var english = entries.some(function (e) { return e.code === 'en' && e.items && e.items.hadith; });
    var meta = trNoteData.languages.filter(function (e) { return e.code === trNoteLang; })[0];
    var name = meta && meta.native;
    if (!name) { try { name = new Intl.DisplayNames([trNoteLang], { type: 'language' }).of(trNoteLang); } catch (_) {} }
    name = name || trNoteLang;
    if (/^(es|fr|pt|it|ru|pl|bs|sq)$/.test(trNoteLang)) name = name.toLocaleLowerCase(trNoteLang);  
    var copy = trNoteCopy[trNoteLang] || trNoteCopy.en;
    box.lang = trNoteLang; box.dir = meta ? meta.dir : /^(ar|ur|fa|ps|ku|pa|sd|ug)$/.test(trNoteLang) ? 'rtl' : 'ltr';
    if (available) addPartialHadithCoverage(box, available);
    else { var text = doc.createElement('span'); text.textContent = copy[1].replace('{lang}', name); box.appendChild(text); }
    if (available || english) {
      var b = doc.createElement('button'); b.type = 'button'; b.className = 'h-trnote__action';
      b.textContent = available ? copy[0].replace('{lang}', name) : copy[2];
      b.addEventListener('click', function () { TR.set(available ? trNoteLang : 'en'); }); box.appendChild(b);
    }
    var x = doc.createElement('button'); x.type = 'button'; x.className = 'j-icon-btn'; x.textContent = '×'; x.setAttribute('aria-label', copy[3]);
    x.addEventListener('click', function () { trNoteHidden = true; try { localStorage.setItem(trNoteKey, 'x'); } catch (_) {} renderTrNote(); });
    box.appendChild(x); box.hidden = false;
  }

  function loadTr(b) {
    var key = Math.max(b, 0), e = trE;
    if (!e) return Promise.resolve(null);
    if (!trBooks[key]) trBooks[key] = TR.hadithBook(e, key).then(function (j) {
      if (e === trE) { trData[key] = j && typeof j === 'object' ? j : {}; delete trFail[key]; }
      return j;
    }, function () { if (e === trE) { delete trBooks[key]; trFail[key] = 1; } return null; });
    return trBooks[key];
  }
  function trText(h) { var all = trData[Math.max(h[3], 0)]; return all ? all[h[0]] : undefined; }
  function trHTML(h, needles, full) {
    if (!trE) return '';
    var n = h[0], key = Math.max(h[3], 0), t = trText(h);
    if (!trData[key]) return trFail[key] ? '<div class="h-tr is-na"><p class="jtr-na">تعذّر تحميل الترجمة. تحقق من الاتصال.</p></div>'
      : '<div class="h-tr" data-trwait="' + n + '"' + (full ? ' data-trfull="1"' : '') + ' aria-hidden="true"><span class="jtr-skel" style="width:92%"></span><span class="jtr-skel" style="width:64%"></span></div>';
    var published = (trData[key]._he || []).indexOf(n) >= 0;
    if (TR.flagged(trE, 'h:' + n) || !TR.usable(trE, t)) {
      var sourceLink = published ? '<div class="h-tr__foot">' + TR.pillHTML(trE, 'he', key, n) + '</div>' : '';
      return '<div class="h-tr is-na">' + TR.naHTML() + sourceLink + '</div>';
    }
    if (length === 'tiny') t = veryShort(t);
    if (t.indexOf('\uFD3F') >= 0 && !/[\u0600-\u06FF]/.test(t.replace(/\uFD3F[^\uFD3E]*\uFD3E/g, ''))) t = t.replace(/\uFD3F/g, '\u0001').replace(/\uFD3E/g, '\uFD3F').replace(/\u0001/g, '\uFD3E');  
    var clamp = !full && t.length > 170;
    return '<div class="h-tr' + (clamp ? ' is-clamp' : '') + '"><p class="h-tr__text jtr-text" translate="no" data-no-i18n data-keep-digits' + TR.attrs(trE) + '>' + highlight(t, needles) + '</p>' +
      '<div class="h-tr__foot">' + (clamp ? '<button class="h-tr__more" type="button" data-act="trmore" aria-expanded="false">المزيد</button>' : '') + TR.pillHTML(trE, published ? 'he' : 'hadith', key, n) + '</div></div>';  
  }
   
  function fillTrWaits(scope) {
    if (!trE || !scope) return;
    Array.prototype.forEach.call(scope.querySelectorAll('[data-trwait]'), function (box) {
      var h = H(+box.getAttribute('data-trwait')); if (!h) return;
      loadTr(h[3]).then(function () {
        if (!box.isConnected || !trE) return;
        var tpl = doc.createElement('template'); tpl.innerHTML = trHTML(h, numberQuery(q) ? [] : needlesOf(q), box.hasAttribute('data-trfull'));
        if (tpl.content.firstChild && !tpl.content.firstChild.hasAttribute('data-trwait')) box.replaceWith(tpl.content.firstChild);
      });
    });
  }
  function trSearching() { return !!(trE && opts.st && q && !numberQuery(q)); }
  function trHas(h, w) {
    var tn = trNorm[h[0]];
    if (tn === undefined) { var t = trText(h); if (t === undefined) return false; tn = trNorm[h[0]] = TR.flagged(trE, 'h:' + h[0]) || !TR.usable(trE, t) ? '' : t.toLowerCase(); }
    return enAt(tn, w) >= 0;
  }
   
  function trAll() {
    if (!trAllP) { var e = trE; trAllP = Promise.all(books.map(function (b) { return loadTr(b.i); })).then(function () { if (e === trE) { trAllDone = true; if (trSearching() && view === 'all') apply(true); } }); }
    return trAllP;
  }
  

  var uiCode = S && S.lang ? S.lang() : 'ar', UIEN = uiCode === 'en', uiT = null, uiCatalog = null, uiDir = 'ltr', UIT_URL = DATA + 'tr/en/titles.json?v=30d35ce631dfaebb', uiJ = null;
   
  var ACT_URL = { de: '/hadith/data/tr/de/practical.json?v=50788dfdf164', ru: '/hadith/data/tr/ru/practical.json?v=2bbda0fa3206', fr: '/hadith/data/tr/fr/practical.json?v=4f6242c4a8ba', tr: '/hadith/data/tr/tr/practical.json?v=daa49c56d4d2', id: '/hadith/data/tr/id/practical.json?v=0d13cb78de51', ur: '/hadith/data/tr/ur/practical.json?v=28501a635fca', es: '/hadith/data/tr/es/practical.json?v=2c7564b0fdb5', hi: '/hadith/data/tr/hi/practical.json?v=a9b4d703b12e', bn: '/hadith/data/tr/bn/practical.json?v=77b3c841bb33', fa: '/hadith/data/tr/fa/practical.json?v=13f911fef992', ms: '/hadith/data/tr/ms/practical.json?v=04961536232e', ha: '/hadith/data/tr/ha/practical.json?v=686f24970452', kk: '/hadith/data/tr/kk/practical.json?v=88ce0d49a88b', az: '/hadith/data/tr/az/practical.json?v=b9efade3d794', ku: '/hadith/data/tr/ku/practical.json?v=f4cb591d10af', uz: '/hadith/data/tr/uz/practical.json?v=d5ff098d600d', ps: '/hadith/data/tr/ps/practical.json?v=bc7c87121ede', so: '/hadith/data/tr/so/practical.json?v=d097e8085be9', sq: '/hadith/data/tr/sq/practical.json?v=cbdd1609a0a2', sw: '/hadith/data/tr/sw/practical.json?v=f00a40841ab1', pt: '/hadith/data/tr/pt/practical.json?v=12a56429e88c' };  
  function sameTitleLanguage() { return !!(uiT && trE && trE.code === uiCode); }
  function titleAttrs() {
    return ' lang="' + esc(uiCode) + '" dir="' + uiDir + '"';
  }
   
  var firstEnglish = null;
  if (UIEN) try { firstEnglish = JSON.parse($('h-first-en').textContent); } catch (_) {}
  var firstHeadings = ["النية في الأعمال", "بدء الوحي على النبي ﷺ", "أعظم معجزات النبي ﷺ الوحي"];
  function interfaceHeading(n, source) {
    var titles = uiT || firstEnglish;
    if (UIEN && titles && titles.h && titles.h[n]) return {text:titles.h[n], lang:'en', dir:'ltr'};
    if (uiCode !== 'ar' && uiCode !== 'en' && firstHeadings[n - 1] === source && S && S.tExact) {
      var label = S.tExact(source);
      if (label !== source) return {text:label, lang:uiCode, dir:root.dir};
    }
    return {text:source, lang:'ar', dir:'rtl'};
  }
  function refreshInterfaceHeadings() {
    var needles = numberQuery(q) ? [] : needlesOf(q);
    Array.prototype.forEach.call(doc.querySelectorAll('.h-card .h-title'), function (el) {
      var n = +el.closest('.h-card').getAttribute('data-n');
      if (n < 1 || n > firstHeadings.length) return;
      var mt = (meta && meta.h[n]) || headTitles[n];
      if (!mt || !mt.t) return;
      var heading = interfaceHeading(n, mt.t);
      if (el.textContent === heading.text && el.lang === heading.lang && el.dir === heading.dir) return;
      el.innerHTML = highlight(heading.text, needles); el.lang = heading.lang; el.dir = heading.dir;
    });
  }
  window.addEventListener('jawna:i18n-ready', refreshInterfaceHeadings);
   
   
  function displayBook(i) {
    return stripNum((!uiT && firstEnglish && firstEnglish.books[i]) || data.books[i]);
  }
  function bookTrail(bk, ch) {
    return esc(bk) + (ch ? '<span aria-hidden="true"> › </span>' + esc(ch) : '');
  }
  function enData() {
    if (!uiT || !data || data.booksAr) return;
    data.booksAr = data.books.slice(); data.chaptersAr = data.chapters.slice();
    data.books = data.books.map(function (b, i) { return (uiT.books && uiT.books[i]) || b; });
    data.chapters = data.chapters.map(function (c, i) { var e = uiT.chapters && uiT.chapters[i]; return e ? e.replace(/^(\s*\d+\s*-\s*)?(chapter|bab)\s*:\s*/i, '$1') : c; });
  }
  function enMeta(m) {
    if (!uiT || !m || !m.h || m.en) return; m.en = 1;
    var hs = uiT.h || {}, tps = uiT.topics || {};
    for (var k in m.h) if (hs[k] && m.h[k].t) { m.h[k].ta = m.h[k].t; m.h[k].t = hs[k]; }
    var as = uiT.a || {}; for (var j in m.h) if (as[j] && m.h[j].a) { m.h[j].aa = m.h[j].a; m.h[j].a = as[j]; }  
    (m.topics || []).forEach(function (t) { if (tps[t[0]]) t[1] = tps[t[0]]; });
  }
  function enAct(it) { if (uiT && uiT.a && uiT.a[it.n] && !it.aa) { it.aa = it.a; it.a = uiT.a[it.n]; if (it.norm) it.norm += ' ' + normalize(it.a); } }  
  function enHead() { if (!uiT || !uiT.h) return; for (var k in headTitles) if (uiT.h[k]) headTitles[k] = { t: uiT.h[k] }; }
   
  function enLate() {
    enData();
    books.forEach(function (b) {
      b.name = stripNum(data.books[b.i]);
      b.norm = normalize(b.name + ' ' + stripNum(data.booksAr[b.i]));
      b.chapters.forEach(function (c) {
        c.name = stripNum(data.chapters[c.ci]) || b.name;
        c.norm = normalize(c.name + ' ' + stripNum(data.chaptersAr[c.ci]));
      });
    });
    if (meta) { enMeta(meta); meta.topics.forEach(function (t) { topicLabel[t[0]] = t[1]; }); metaNorm = null; metaWarm = null; }
    Array.prototype.forEach.call(doc.querySelectorAll('.h-card'), function (li) {
      var n = +li.getAttribute('data-n'), h = H(n), heading = li.querySelector('.h-title');
      if (heading && uiT.h && uiT.h[n]) {
        heading.textContent = uiT.h[n]; heading.lang = uiCode; heading.dir = uiDir;
      }
      var trail = li.querySelector('.h-ch:not(.h-chtr)'), second = li.querySelector('.h-chtr');
      if (h && trail) {
        trail.innerHTML = bookTrail(stripNum(data.books[h[3]]), stripNum(data.chapters[h[4]]));
        trail.lang = uiCode; trail.dir = uiDir;
      }
      if (second && sameTitleLanguage()) second.remove();
    });
    if (prac) { prac.items.forEach(enAct); if (view === 'prac') { pLastKey = null; renderPrac(); } }  
    updateScroll();
  }
  function trBook(i) { if (sameTitleLanguage()) return ''; return trTitles && trTitles.books ? stripNum(trTitles.books[i]) : ''; }
  function trChapter(ci) { if (sameTitleLanguage()) return ''; return trTitles && trTitles.chapters ? stripNum(trTitles.chapters[ci]).replace(/^(chapter|bab)\s*:\s*/i, '') : ''; }
  function chTr(b, c) { var tb = trBook(b), tc = trChapter(c); return tb || tc ? trLine(tb + (tc ? ' › ' + tc : '')) : ''; }
  function fillChTr() { if (!trTitles) return; Array.prototype.forEach.call(doc.querySelectorAll('.h-chtr'), function (p) { if (!p.firstChild) p.innerHTML = chTr(+p.getAttribute('data-bk'), +p.getAttribute('data-ci')); }); }
  function trLine(text) { return text ? '<span class="h-trt"><bdi' + TR.attrs(trE) + '>' + esc(text) + '</bdi></span>' : ''; }
  function loadTitles() {
    if (!trE) return Promise.resolve(null);
     
    if (!trTitlesP) { var e = trE, src = uiJ && e.code === 'en' ? uiJ.catch(function () { return TR.titles(e); }) : TR.titles(e); trTitlesP = src.then(function (t) { if (e === trE) { trTitles = t; fillChTr(); } return t; }, function () { trTitlesP = null; return null; }); }
    return trTitlesP;
  }
  var latePreview = null;
  function trSet(code) {
    return (code ? TR.entry(code) : Promise.resolve(null)).then(function (e) {
      if (e && !(e.items && e.items.hadith)) e = null;
      if (code !== TR.lang()) return;
      if (!started && snapOn && list.hasAttribute('data-tr-preview') && list.dataset.trPreview !== code) {
        snapDrop(); $('loading').hidden = false;
      }
      if (e === trE) return;
      trE = e; trBooks = {}; trData = {}; trFail = {}; trTitles = null; trTitlesP = null; trNorm = {}; trAllP = null; trAllDone = false;
      root.classList.toggle('h-has-tr', !!e);
      renderTrNote();
      if (e && e.items.hadith.titles) loadTitles();
      if (!started || !data) { if (e) headPreview(); return; }
      if (view === 'prac') { pLastKey = null; if (prac) renderPrac(); return; }
      var keep = topN; matches = computeMatches(); count();
      var idx = keep ? indexAtOrAfter(keep) : 0;
       
       
      var late = latePreview && latePreview.token === token && code === trFirst && e ? latePreview : null;
      latePreview = null;
      renderFrom(idx, function () {
        if (late) late.restore();
        if (keep) scrollToCard(keep);
        updateScroll();
      }, late ? STEP : PAGE);
    }, function () {});
  }

   
  var normAt = 0, normQueued = false;
  function ensureNorm() {
    if (normReady) return;
    for (; normAt < data.hadiths.length; normAt++) { var h = data.hadiths[normAt]; h.norm = normalize(h[1]); }
    normReady = true;
  }
  function warmNorm(deadline) {
    normQueued = false;
    if (normReady || !data) return;
    if (normAt >= data.hadiths.length) { normReady = true; return; }
    var until = performance.now() + 6;
    do {
      var h = data.hadiths[normAt++]; h.norm = normalize(h[1]);
    } while (normAt < data.hadiths.length && performance.now() < until && (!deadline || deadline.timeRemaining() > 1));
    if (normAt >= data.hadiths.length) normReady = true;
    if (!normReady) queueNorm(); else warmMeta(deadline);
  }
   
  var metaWarm = null;
  function warmMeta(deadline) {
    if (metaNorm || !meta) return;
    var w = metaWarm && metaWarm.m === meta ? metaWarm : (metaWarm = { m: meta, o: {}, keys: Object.keys(meta.h), at: 0 });
    var until = performance.now() + 6;
    while (w.at < w.keys.length && performance.now() < until && (!deadline || deadline.timeRemaining() > 1)) { var k = w.keys[w.at++]; w.o[k] = metaText(meta.h[k]); }
    if (w.at >= w.keys.length) { metaNorm = w.o; metaWarm = null; }
    else if (window.requestIdleCallback) window.requestIdleCallback(warmMeta, { timeout: 250 });
    else setTimeout(function () { warmMeta(); }, 0);
  }
  function queueNorm() {
    if (normQueued || normReady || !data) return;
    normQueued = true;
    if (window.requestIdleCallback) window.requestIdleCallback(warmNorm, { timeout: 250 });
    else setTimeout(function () { warmNorm(); }, 0);
  }
  function H(n) { var i = byNum[n]; return i == null ? null : data.hadiths[i]; }

  function idsForView() {
    if (view === 'fav') return fav.arr.slice().reverse();
    if (view === 'hidden') return hidden.arr.slice().reverse();
    if (view === 'marks') return marks.slice().sort(function (a, b) { return b.t - a.t; }).map(function (m) { return m.n; });
    return null;
  }
  function filtered() { return !!(q || grade !== '' || book !== '' || topic !== ''); }
  

  var rank = null, ranked = false;
  function fzRank(qq, done) {
    var fired = false; function go() { if (!fired) { fired = true; done(); } }
    if (!qq || numberQuery(qq) || !window.FzFind || view === 'prac') return go();
    if (rank && rank.q === qq) return go();
    var t = setTimeout(go, 900);
    window.FzFind.search(qq, { types: ['hadith'], k: 30 }).then(function (r) {
      rank = { q: qq, n: r.rows.map(function (x) { var m = /#(\d+)/.exec(x.link || ''); return m ? +m[1] : 0; }).filter(Boolean) };
      clearTimeout(t); if (!fired) go(); else if (q === qq && view === 'all' && scrollY < 600) apply(true);
    }, function () { clearTimeout(t); go(); });
  }
  function fzAll() {
    var el = $('h-fzall'); if (!el) return;
    var show = !!(q && !numberQuery(q) && view !== 'prac' && window.FzFind && hi >= matches.length);
    el.hidden = !show; if (show && el.getAttribute('data-q') !== q) { el.innerHTML = window.FzFind.allRow(q); el.setAttribute('data-q', q); }
  }
  function computeMatches() {
    ranked = false;
    var ids = idsForView(), src = ids ? ids.map(H).filter(Boolean) : data.hadiths;
    var num = numberQuery(q);
    if (num) return src.filter(function (h) { return h[0] === num; });
    var needles = needlesOf(q); if (needles.length) { ensureNorm(); ensureMetaNorm(); }
    var g = grade === '' ? -1 : +grade, b = book === '' ? -1 : +book, tp = topic !== '' && meta ? topic : '';
    var trs = needles.length && trSearching();
    if (trs && !trAllDone) trAll();
    function base(h) {
      if (g >= 0 && h[2] !== g) return false;
      if (b >= 0 && h[3] !== b) return false;
      if (tp) { var mt = meta.h[h[0]]; if (!mt || !mt.tp || mt.tp.indexOf(tp) < 0) return false; }
      if (view === 'all') { if (!opts.sh && hidden.map[h[0]]) return false; if (opts.hr && readMap[h[0]]) return false; }
      return true;
    }
    var out = src.filter(function (h) {
      if (h[0] === pin) return true;
      if (!base(h)) return false;
       
      var mn = metaNorm && metaNorm[h[0]];
      for (var i = 0; i < needles.length; i++) if (h.norm.indexOf(needles[i]) < 0 && !(mn && enAt(mn, needles[i]) >= 0) && !(trs && trHas(h, needles[i]))) return false;
      return true;
    });
    var rn = view === 'all' && !ids && needles.length && rank && rank.q === q ? rank.n : null;
    if (!rn || !rn.length) return out;
    var top = [], seen = {};
    rn.forEach(function (n) { var h = H(n); if (h && !seen[n] && base(h)) { seen[n] = 1; top.push(h); } });
    if (!top.length) return out;
    ranked = true;
    return top.concat(out.filter(function (h) { return !seen[h[0]]; }));
  }
   
  function indexAtOrAfter(n) {
    if (view !== 'all' || ranked) { for (var k = 0; k < matches.length; k++) if (matches[k][0] === n) return k; return 0; }
    var a = 0, b = matches.length;
    while (a < b) { var m = (a + b) >> 1; if (matches[m][0] < n) a = m + 1; else b = m; }
    return Math.min(a, Math.max(0, matches.length - 1));
  }

   
   
  var editionCitations = {"8232":{"chapter":3,"verse":59,"printed":36,"scan":"https://archive.org/details/04-161394/07_161397/page/n558/mode/1up"},"8336":{"chapter":3,"verse":186,"printed":null,"scan":"https://archive.org/details/04-161394/08_161398/page/n65/mode/1up"},"15601":{"chapter":80,"verse":34,"verse_end":37,"printed":35,"scan":"https://archive.org/details/04-161394/12_161402/page/n447/mode/1up"}};
  function citationText(n) {
    var item = editionCitations[n];
    if (!item) return '';
    var name = item.chapter === 3 ? 'آل عمران' : 'عبس';
    return (item.verse_end ? 'الآيات المقتبسة من ' : 'الآية المقتبسة من ') + name + ': ' + ar(item.verse) + (item.verse_end ? '–' + ar(item.verse_end) : '');
  }
  function citationHTML(n) {
    var item = editionCitations[n];
    if (!item) return '';
    var lang = S && S.lang ? S.lang() : 'ar';
    var labels = lang === 'ar' ? ['الآية المقتبسة', 'الطبعة المطبوعة'] :
      lang === 'en' ? ['Quoted ayah', 'Printed edition'] : [S.t('الآية'), S.t('المصدر')];
    var format = function (v) { return lang === 'ar' ? ar(v) : String(v); };
    if (item.verse_end && lang === 'ar') labels[0] = 'الآيات المقتبسة';
    if (item.verse_end && lang === 'en') labels[0] = 'Quoted ayahs';
    var location = format(item.chapter) + ':' + format(item.verse) + (item.verse_end ? '–' + format(item.verse_end) : '');
    var printed = item.printed == null ? (lang === 'en' ? 'verse number omitted' : lang === 'ar' ? 'بلا رقم للآية' : format(item.chapter) + ':…') :
      format(item.chapter) + ':' + format(item.printed);
    return '<p class="h-edition-citation"><a href="/islam/quran/#' + item.chapter + ':' + item.verse + '">' +
      esc(labels[0]) + ' <bdi dir="ltr" data-keep-digits>' + esc(location) + '</bdi></a>' +
      '<a href="' + esc(item.scan) + '" target="_blank" rel="noopener noreferrer">' +
      esc(labels[1]) + ' <bdi data-keep-digits>' + esc(printed) + '</bdi></a></p>';
  }

  function cardHTML(h, info, needles, inSheet) {
    var n = h[0], gName = data.grades[h[2]] || '', mk = markOf(n), isFav = fav.has(n), isHid = hidden.has(n), isRead = !!readMap[n];
    var text = length === 'tiny' ? veryShort(h[1]) : h[1];
    var long = length !== 'tiny' && text.length > LONG && !inSheet;
    var hit = { at: -1 }, textHTML = highlight(text, needles, hit);
    var open = long && (expanded[n] || (expanded[n] !== false && hit.at > 300));  
    var cls = 'h-card' + (isRead ? ' is-read' : '') + (isHid ? ' is-hidden' : '') + (long ? ' is-long' : '') + (open ? ' is-open' : '') + (mk ? ' is-marked' : '');
    var s = '<li class="' + cls + '" data-n="' + n + '"' + (inSheet ? '' : ' id="h' + n + '"') + '>';
    s += '<div class="h-head"><a class="h-num j-num" href="#' + n + '" data-act="more" aria-label="الحديث رقم ' + n + '، خيارات">' + ar(n) + '</a>';
    if (gName) s += '<span class="h-grade g-' + gradeClass(gName) + '">' + esc(gName) + '</span>';
     
    var mt = (meta && meta.h[n]) || headTitles[n];
    if (mt && mt.t) {
      var heading = interfaceHeading(n, mt.t);
      s += '<h2 class="h-title" lang="' + esc(heading.lang) + '" dir="' + heading.dir + '">' + highlight(heading.text, needles) + '</h2>';
    }
    s += '<span class="h-state">';
    if (isHid) s += '<span class="h-tag">' + ic('eye-slash') + 'مخفي</span>';
    s += '<span class="h-readmark" title="مقروء">' + ic('h-check-read') + '</span>';
    s += '</span>';
    if (mk) s += '<span class="h-ribbon" aria-label="عليه علامة">' + ic('bookmark-fill') + '</span>';
    s += '</div>';
    if (length !== 'tiny') {
      var earlyChapter = !uiT && firstEnglish && firstEnglish.chapters[h[4]];
      var bk = displayBook(h[3]), ch = stripNum(earlyChapter || data.chapters[h[4]]);
      if (earlyChapter) ch = ch.replace(/^(chapter|bab)\s*:\s*/i, '');
      if (bk || ch) s += '<p class="h-ch"' + (uiT || earlyChapter ? titleAttrs() : ' lang="ar" dir="rtl"') + '>' + bookTrail(bk, ch) + '</p>';
      if ((bk || ch) && trE && !sameTitleLanguage()) s += '<p class="h-ch h-chtr" data-bk="' + h[3] + '" data-ci="' + h[4] + '">' + (trTitles ? chTr(h[3], h[4]) : '') + '</p>';  
    }

    s += '<div class="h-body"><p class="h-text" lang="ar" dir="rtl" translate="no" data-no-i18n data-keep-digits>' + textHTML + '</p></div>';
    if (long) s += '<button class="h-readmore" type="button" data-act="expand" aria-expanded="' + (open ? 'true' : 'false') + '">' + (open ? 'عرض أقل' : 'اقرأ المزيد') + '</button>';
    s += citationHTML(n);
    if (trE) s += trHTML(h, needles, inSheet);
    if (info && (length === 'normal' || length === 'full') && info[0]) s += '<p class="h-source">' + esc(info[0]) + '</p>';
    if (info && length === 'full' && info[1]) s += '<div class="h-notes">' + esc(info[1]) + '</div>';
    if (mk && mk.note) s += '<button class="h-note" type="button" data-act="note">' + ic('pencil') + '<span>' + esc(mk.note) + '</span></button>';
    if (view === 'marks' && mk && !inSheet) s += '<p class="h-when">' + ic('clock') + 'أضيفت ' + esc(ago(mk.t)) + '</p>';
    s += '<div class="h-acts">';
    s += '<button class="h-ib h-fav" type="button" data-act="fav" aria-pressed="' + isFav + '" aria-label="المفضلة">' + ic(isFav ? 'h-heart-fill' : 'heart') + '</button>';
    s += '<button class="h-ib h-mk" type="button" data-act="mark" aria-pressed="' + !!mk + '" aria-label="وضع علامة">' + ic(mk ? 'bookmark-fill' : 'bookmark') + '</button>';
    s += '<button class="h-ib" type="button" data-act="copy" aria-label="نسخ النص">' + ic('copy') + '</button>';
    s += '<button class="h-ib" type="button" data-act="share" aria-label="مشاركة">' + ic('share') + '</button>';
    if (!isHid) s += '<button class="h-ib h-hide" type="button" data-act="hide" aria-label="إخفاء من القائمة">' + ic('eye-slash') + '</button>';  
    s += '<span class="j-spacer"></span>';
    if (isHid) s += '<button class="j-btn j-btn--secondary j-btn--sm h-unhide" type="button" data-act="unhide">' + ic('h-eye') + 'إظهار</button>';
     
    s += '</div></li>';
    return s;
  }
  function ago(t) {
    if (!t) return '';
    var d = Math.round((Date.now() - t) / 86400000);
    try { var f = new Intl.RelativeTimeFormat('ar', { numeric: 'auto' }); if (d < 1) return 'اليوم'; if (d < 30) return f.format(-d, 'day'); if (d < 365) return f.format(-Math.round(d / 30), 'month'); return f.format(-Math.round(d / 365), 'year'); } catch (_) { return ''; }
  }
   
  function build(slice) {
    var needDetails = length === 'normal' || length === 'full';
    var bks = needDetails ? slice.map(function (h) { return h[3]; }).filter(function (b, i, all) { return all.indexOf(b) === i; }) : [];
    var needles = numberQuery(q) ? [] : needlesOf(q);
     
    var tbs = trE ? slice.map(function (h) { return h[3]; }).filter(function (b, i, all) { return all.indexOf(b) === i; }) : [];
    return Promise.all(bks.map(loadBook).concat(tbs.map(loadTr))).then(function (all) {
      var loaded = all.slice(0, bks.length);
      var html = slice.map(function (h) { return cardHTML(h, needDetails ? (loaded[bks.indexOf(h[3])] || {})[h[0]] : null, needles); }).join('');
      var tpl = doc.createElement('template'); tpl.innerHTML = html; return tpl.content;
    });
  }

  

  function fitLong(kids) {
    if (length === 'tiny' || !kids.length) return;
     
    var lh = 0, txs = kids.map(function (li) { return li.id && li.querySelector('.h-body > .h-text'); });
    var tx0 = txs.filter(Boolean)[0]; if (!tx0) return;
    var cs = getComputedStyle(tx0); lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.95; if (!lh) return;
    var hs = txs.map(function (tx) { return tx ? tx.scrollHeight : 0; });
    var mk = txs.map(function (tx, i) { var m = tx && hs[i] / lh > 10.5 && (tx.querySelector('mark[data-exact]') || tx.querySelector('mark')); return m ? m.offsetTop : -1; });
    kids.forEach(function (li, i) {
      var tx = txs[i]; if (!tx) return;
      var n = +li.dataset.n, lines = hs[i] / lh, long = li.classList.contains('is-long'), b = li.querySelector('.h-readmore');
      if (!long && lines > 10.5) {
        var open = !!expanded[n] || (expanded[n] !== false && mk[i] > lh * 7);
        li.classList.add('is-long'); li.classList.toggle('is-open', open);
        b = doc.createElement('button'); b.className = 'h-readmore'; b.type = 'button'; b.setAttribute('data-act', 'expand');
        b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'عرض أقل' : 'اقرأ المزيد';
        tx.parentNode.parentNode.insertBefore(b, tx.parentNode.nextSibling);
      } else if (long && lines <= 10.5) {
        li.classList.remove('is-long', 'is-open'); if (b) b.remove();
      }
    });
  }
   
  function renderFrom(idx, done, first) {
    var t = ++token; busy = false;
    var anim = !snapOn && list.children.length > 0 && doc.activeElement !== search;  
    lo = hi = Math.max(0, Math.min(idx, matches.length)); topPad = 0; padTop();
    list.classList.toggle('h-anim', anim); if (anim) { clearTimeout(renderFrom.t); renderFrom.t = setTimeout(function () { list.classList.remove('h-anim'); }, 600); }
    if (snapOn) { if (lo >= matches.length) snapDrop(); else snapKeep = true; } else list.textContent = '';  
    showEmpty();
    loadDown(function () { if (t === token && done) done(); }, first);
  }
   
  var STEP = 10;
  function loadDown(done, first) {
    if (busy || hi >= matches.length) { sentinels(); if (done) done(); return; }
    busy = true; var t = token, slice = matches.slice(hi, hi + (done ? first || PAGE : STEP));
    build(slice).then(function (frag) {
      if (t !== token) return;
      var restoreFolds = snapKeep && list.restorePreviewFolds, focus = restoreFolds && previewFocus();
      if (restoreFolds && !trE && trFirst && list.dataset.trPreview === trFirst)
        latePreview = { token: t, restore: restoreFolds };
      if (snapKeep) snapDrop();
      var sk = $('loading'); if (sk && !sk.hidden) sk.hidden = true;
      var kids1 = [].slice.call(frag.children); observeCards(frag); list.appendChild(frag); fitLong(kids1); hi += slice.length; busy = false;
      if (restoreFolds) restoreFolds(focus, function (n, choice, button) {
        if (button && button.dataset.act === 'expand') expanded[n] = choice.open;
        if (choice.read && H(n)) setRead(n, true);
      });
      sentinels(); trimList(); if (done) done(); requestAnimationFrame(checkEdges);
    });
  }
  function loadUp() {
    if (busy || lo <= 0) return;
    busy = true; var t = token, from = Math.max(0, lo - STEP), slice = matches.slice(from, lo);
    build(slice).then(function (frag) {
      if (t !== token) return;
      var anchor = list.firstElementChild, before = anchor ? anchor.getBoundingClientRect().top : 0;
      var kids2 = [].slice.call(frag.children); observeCards(frag); list.insertBefore(frag, list.firstChild); fitLong(kids2); lo = from;
      sentinels(); if (lo <= 0) topPad = 0; padTop();
      if (anchor) { var d0 = anchor.getBoundingClientRect().top - before; if (topPad > 0 && d0 > 0) { topPad -= Math.min(topPad, d0); padTop(); } var d1 = anchor.getBoundingClientRect().top - before; if (Math.abs(d1) > 0.5) window.scrollBy(0, d1); }
      busy = false; trimList(); requestAnimationFrame(checkEdges);
    });
  }
  

  var topPad = 0, MAXC = 120;
  function padTop() { var s = $('top-sentinel'); if (!s) return; s.style.height = topPad > 0 ? (64 + topPad) + 'px' : ''; s.style.placeItems = topPad > 0 ? 'end center' : ''; }
  function dropCard(li) { if (!li) return; if (readObs) readObs.unobserve(li); if (li._rt) { clearTimeout(li._rt); li._rt = 0; } list.removeChild(li); }
  function trimList() {
    if (busy || snapOn || view === 'prac') return;
    var kids = list.children, n = kids.length; if (n <= MAXC) return;
    var drop = 0; while (n - drop > MAXC && kids[drop].getBoundingClientRect().bottom < -2500) drop++;
    if (drop) { var anchor = kids[drop], before = anchor.getBoundingClientRect().top; for (var i = 0; i < drop; i++) dropCard(list.firstElementChild); lo += drop; sentinels(); topPad += before - anchor.getBoundingClientRect().top; padTop(); var r = anchor.getBoundingClientRect().top - before; if (Math.abs(r) > 0.5) window.scrollBy(0, r); }
    n = kids.length; var cut = 0, vh = innerHeight; while (n - cut > MAXC && kids[n - 1 - cut].getBoundingClientRect().top > vh + 2500) cut++;
    if (cut) { for (var k = 0; k < cut; k++) dropCard(list.lastElementChild); hi -= cut; sentinels(); }
  }
  function sentinels() {
    $('top-sentinel').hidden = lo <= 0;
    $('bottom-sentinel').hidden = hi >= matches.length;
    $('more').hidden = !!window.IntersectionObserver || hi >= matches.length;
    fzAll();
  }
  function checkEdges() {
    if (busy) return;
    var vh = innerHeight;
    if (hi < matches.length && $('bottom-sentinel').getBoundingClientRect().top < vh + 1400) return loadDown();
    if (lo > 0 && $('top-sentinel').getBoundingClientRect().bottom > -900) loadUp();
  }
  if (window.IntersectionObserver) {
    var edgeObs = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) checkEdges(); }); }, { rootMargin: '1400px 0px 1400px 0px' });
    edgeObs.observe($('bottom-sentinel')); edgeObs.observe($('top-sentinel'));
  }
  $('more').addEventListener('click', function () { loadDown(); });

   
  var readObs = window.IntersectionObserver ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var li = e.target, n = +li.getAttribute('data-n');
      var need = Math.min(e.boundingClientRect.height * 0.6, innerHeight * 0.42);
      if (engaged && e.isIntersecting && e.intersectionRect.height >= need && view !== 'hidden') {
        var h = H(n), dwell = Math.min(8000, 1500 + (h ? h[1].length : 200) * 12);
        if (!li._rt) li._rt = setTimeout(function () { li._rt = 0; if (li.isConnected) setRead(n, true); readObs.unobserve(li); }, dwell);
      } else if (li._rt) { clearTimeout(li._rt); li._rt = 0; }
    });
  }, { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] }) : null;
   
  var engaged = false, startY = null;
  function engage() { if (engaged) return; engaged = true; Array.prototype.forEach.call(list.querySelectorAll('.h-card:not(.is-read)'), function (li) { if (readObs) { readObs.unobserve(li); readObs.observe(li); } }); }
  list.addEventListener('pointerdown', engage, { passive: true });
  window.addEventListener('scroll', function () { if (startY == null) startY = scrollY; else if (Math.abs(scrollY - startY) > 60) engage(); }, { passive: true });
  function observeCards(frag) { if (!readObs) return; Array.prototype.forEach.call(frag.querySelectorAll ? frag.querySelectorAll('.h-card:not(.is-read)') : [], function (li) { readObs.observe(li); }); }

  var streaked = false;
  function streak() { if (streaked) return; streaked = true; try { window.JawnaStreak && window.JawnaStreak.mark('hadith'); } catch (_) {} }

  function setRead(n, on) {
    if (!!readMap[n] === on) return;
    if (on) { readMap[n] = 1; readCount++; streak(); } else { delete readMap[n]; readCount--; }
    clearTimeout(readTimer); readTimer = setTimeout(saveRead, 900);
    eachCard(n, function (li) { li.classList.toggle('is-read', on); if (!on && readObs && li.id) readObs.observe(li); });
    subtitle();
  }
  function eachCard(n, fn) { Array.prototype.forEach.call(doc.querySelectorAll('.h-card[data-n="' + n + '"]'), fn); }
  function refreshCard(n) {
    var h = H(n); if (!h) return;
    eachCard(n, function (li) {
      var inSheet = !li.id, info = null;
      var bk = details[Math.max(h[3], 0)];
      var finish = function (inf) {
        var tpl = doc.createElement('template'); tpl.innerHTML = cardHTML(h, inf, inSheet ? [] : (numberQuery(q) ? [] : needlesOf(q)), inSheet);
        var fresh = tpl.content.firstChild; li.replaceWith(fresh); fitLong([fresh]); fillTrWaits(fresh);
        if (readObs && !inSheet && !fresh.classList.contains('is-read')) readObs.observe(fresh);
      };
      if ((length === 'normal' || length === 'full') && bk) bk.then(function (all) { finish(all[n]); }); else finish(info);
    });
  }

   
  function apply(keepScroll) {
    panes();
    if (view === 'prac') { pracApply(keepScroll); return; }
    if (!data) return;  
    matches = computeMatches();
    count(); chips(); optsDot(); resumeCard();
    renderFrom(0, function () { if (!keepScroll) scrollToListTop(); updateScroll(); }, STEP);  
  }
  var formHint = {
    ar:'يشمل البحث صيغًا أخرى للكلمة', en:'Search includes related word forms',
    am:'ፍለጋው ሌሎች የቃሉን ቅርጾች ያካትታል', az:'Axtarış sözün digər formalarını da əhatə edir',
    bn:'শব্দের অন্য রূপও খোঁজা হয়', bs:'Pretraga uključuje i druge oblike riječi',
    de:'Die Suche umfasst auch andere Wortformen', es:'Se incluyen otras formas de la palabra',
    fa:'جستجو شکل‌های دیگر واژه را هم در بر می‌گیرد', fr:'La recherche inclut les variantes du mot',
    gu:'શબ્દનાં અન્ય રૂપો પણ શોધાય છે', ha:'Ana kuma nemo wasu siffofin kalmar',
    hi:'शब्द के अन्य रूप भी खोजे जाते हैं', id:'Pencarian mencakup bentuk kata lain',
    it:'La ricerca include altre forme della parola', kk:'Сөздің басқа түрлері де ізделеді',
    ku:'گەڕان شێوەکانی تری وشەکەش دەگرێتەوە', ky:'Сөздүн башка түрлөрү да изделет',
    ml:'വാക്കിന്റെ മറ്റു രൂപങ്ങളും തിരയുന്നു', ms:'Carian termasuk bentuk kata lain',
    nl:'Ook andere woordvormen worden gezocht', pa:'لفظ دیاں ہور شکلاں وی لبھیاں جاندیاں نیں',
    pl:'Wyszukiwanie obejmuje też inne formy słowa', ps:'لټون د کلمې نورې بڼې هم رانغاړي',
    pt:'A pesquisa inclui outras formas da palavra', ru:'Поиск учитывает другие формы слова',
    sd:'ڳولا ۾ لفظ جون ٻيون صورتون به شامل آهن', so:'Raadintu waxay ku jirtaa qaabab kale oo erayga ah',
    sq:'Kërkimi përfshin edhe forma të tjera të fjalës', sw:'Utafutaji unajumuisha maumbo mengine ya neno',
    ta:'சொல்லின் பிற வடிவங்களும் தேடப்படும்', te:'పదం ఇతర రూపాలను కూడా వెతుకుతాము',
    tg:'Шаклҳои дигари калима низ ҷустуҷӯ мешаванд', th:'ค้นหารูปคำอื่นด้วย',
    tl:'Kasama sa paghahanap ang iba pang anyo ng salita', tr:'Sözcüğün diğer biçimleri de aranır',
    ug:'سۆزنىڭ باشقا شەكىللىرىمۇ ئىزدەلىدۇ', ur:'لفظ کی دوسری صورتیں بھی تلاش کی جاتی ہیں',
    uz:'So‘zning boshqa shakllari ham qidiriladi', vi:'Tìm cả các dạng khác của từ',
    yo:'Àwárí tún ní àwọn ìrísí ọ̀rọ̀ mìíràn', zh:'搜索也包括该词的其他形式'
  };
  function count() {
    var c = $('count'), n = matches.length, num = numberQuery(q);
    var t = '';
    if (view === 'prac') { t = prac && pFiltered() && pm.length ? plural(pm.length, 'guide') + (pdoneOnly ? ' طبّقتها' : '') : ''; c.textContent = t; c.hidden = !t; return; }
    if (num) t = n ? 'الحديث رقم ' + ar(num) : '';
    else if (view === 'all') t = filtered() || opts.hr ? (n ? (S && typeof S.lang === 'function' && S.lang() === 'en' ? n.toLocaleString('en') + (n === 1 ? ' result' : ' results') : (n === 1 ? 'نتيجة واحدة' : n === 2 ? 'نتيجتان' : arN(n) + (n % 100 >= 3 && n % 100 <= 10 ? ' نتائج' : ' نتيجة'))) : '')     : '';
    else if (view === 'fav') t = n ? (UIEN ? n.toLocaleString('en') + ' hadith in favorites' : plural(n, 'hadith') + ' في المفضلة') : '';  
    else if (view === 'marks') t = n ? plural(n, 'mark') : '';
    else if (view === 'hidden' && n && !UIEN && uiCode !== 'ar' && S.t && S.t('المخفية') !== 'المخفية') t = S.t('المخفية') + ': ' + n.toLocaleString(uiCode);  
    else if (view === 'hidden') t = n ? (UIEN ? n.toLocaleString('en') + ' hidden from the list' : plural(n, 'hadith') + (n === 1 ? ' مخفيّ' : n === 2 ? ' مخفيّان' : (n % 100 >= 3 && n % 100 <= 10) ? ' مخفيّة' : ' مخفيًّا') + ' عن القائمة') : '';  
    if (trSearching() && !trAllDone) t = (t ? t + ' · ' : '') + 'جارٍ البحث في الترجمة…';
    c.textContent = t; c.hidden = !t;
    if (ranked && q && !num && n && formHint[uiCode]) {
      var hint = doc.createElement('span');
      hint.setAttribute('data-no-i18n', '');
      hint.textContent = ' · ' + formHint[uiCode];
      c.appendChild(hint);
    }
  }
  function showEmpty() {
    var box = $('empty'), n = matches.length;
    box.hidden = !!n || !data;
    if (n || !data) return;
    var icon, title, text, btn = null, act = null;
    var emptyView = (view === 'fav' && !fav.arr.length) || (view === 'marks' && !marks.length) || (view === 'hidden' && !hidden.arr.length);  
    if (!emptyView && numberQuery(q)) { icon = 'h-hash'; title = 'لا يوجد حديث بهذا الرقم'; text = UIEN ? 'Hadith numbers run from 1 to ' + data.hadiths[data.hadiths.length - 1][0].toLocaleString('en') + '.' : 'أرقام الأحاديث من ١ إلى ' + arN(data.hadiths[data.hadiths.length - 1][0]) + '.';   btn = 'مسح البحث'; act = clearAll; }
    else if (!emptyView && trSearching() && !trAllDone) { icon = 'search'; title = 'جارٍ البحث في الترجمة…'; text = 'نحمّل ترجمة كل الكتب مرة واحدة، ثم تُحفظ على جهازك.'; }
    else if (!emptyView && (q || grade !== '' || book !== '' || topic !== '')) { icon = 'search'; title = 'لا نتائج'; text = q ? 'لم نجد «' + q + '». جرّب كلمة أخرى أو جزءًا منها.' : 'لا توجد أحاديث تطابق هذه التصفية.'; btn = 'مسح البحث والتصفية'; act = clearAll; }
    else if (view === 'fav') { icon = 'heart'; title = 'لا توجد مفضلة بعد'; text = 'اضغط على القلب في أي حديث ليُحفظ هنا وتعود إليه متى شئت.'; btn = 'تصفّح الأحاديث'; act = function () { setView('all'); }; }
    else if (view === 'marks') { icon = 'bookmark'; title = 'لا توجد علامات'; text = 'ضع علامة على حديث لتكمل منه لاحقًا، ويمكنك إضافة ملاحظة لكل علامة.'; btn = 'تصفّح الأحاديث'; act = function () { setView('all'); }; }
    else if (view === 'hidden') { icon = 'eye-slash'; title = 'لا أحاديث مخفية'; text = 'أخفِ ما حفظته أو ما لا تريد رؤيته الآن من قائمة «…» في الحديث، وسيظهر هنا لتعيده متى شئت.'; }
    else { icon = 'h-check-read'; title = 'أتممت القراءة'; text = 'كل الأحاديث هنا مقروءة. أوقف «إخفاء المقروءة» من خيارات العرض لرؤيتها.'; btn = 'إظهار المقروءة'; act = function () { opts.hr = 0; saveOpts(); apply(); }; }
    box.innerHTML = '<div class="j-empty__icon">' + ic(icon) + '</div><p class="j-empty__title"></p><p class="j-empty__text"></p>' + (btn ? '<button class="j-btn j-btn--secondary j-btn--md" type="button"></button>' : '');
    box.querySelector('.j-empty__title').textContent = title;
    box.querySelector('.j-empty__text').textContent = text;
    if (btn) { var b = box.querySelector('button'); b.textContent = btn; b.addEventListener('click', act); }
  }
  function clearAll() { q = ''; search.value = ''; grade = ''; book = ''; topic = ''; pin = 0; syncClear(); apply(); }
  function syncClear() { var c = bar.querySelector('.j-search__clear'); if (c) c.hidden = !search.value; }
  function setView(v, keep) {
    if (view === v && !keep) return;
    leavePrac(); view = v; pin = 0;
    var seg = $('views'); if (seg.jSet) seg.jSet(v); else Array.prototype.forEach.call(seg.children, function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-value') === v)); });
    apply();
  }
  $('views').addEventListener('change', function (e) { var v = e.detail && e.detail.value; if (v) { leavePrac(); view = v; pin = 0; apply(); } });
   
  if (!UI) Array.prototype.forEach.call($('views').children, function (b) { b.addEventListener('click', function () { setView(b.getAttribute('data-value')); }); });

  var searchTimer;
  search.addEventListener('input', function () {
    clearTimeout(searchTimer); syncClear();
    searchTimer = setTimeout(function () { var qq = search.value.trim(); fzRank(qq, function () { if (search.value.trim() !== qq) return; q = qq; pin = 0; apply(); }); }, 220);
  });
  search.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { var num = numberQuery(search.value); search.blur(); if (num && H(num) && view !== 'prac') { e.preventDefault(); jumpTo(num, true); } }
  });
  bar.querySelector('.j-search__clear').addEventListener('click', function () { if (!UI) { search.value = ''; search.dispatchEvent(new Event('input')); } });

  function chips() {
    var box = $('chips'); box.textContent = '';
     
    if (view !== 'all') chip(viewName(view), function () { leavePrac(); view = 'all'; pin = 0; var sg = $('views'); if (sg.jSet) sg.jSet('all'); });
    if (view === 'prac') {
      if (pdoneOnly) chip('ما طبّقته فقط', function () { pdoneOnly = false; });
      box.hidden = !box.children.length; return;
    }
    function chip(label, clear) {
      var b = doc.createElement('button'); b.type = 'button'; b.className = 'j-chip h-chip';
      b.innerHTML = '<span></span>' + ic('xmark');
      b.firstChild.textContent = label; b.setAttribute('aria-label', 'إزالة: ' + label);
      b.addEventListener('click', function () { clear(); haptic(); apply(); }); box.appendChild(b);
    }
    if (grade !== '') chip(data.grades[+grade], function () { grade = ''; });
    if (book !== '') chip(stripNum(data.books[+book]), function () { book = ''; });
    if (topic !== '' && topicLabel[topic]) chip(topicLabel[topic], function () { topic = ''; });
    if (view === 'all' && opts.hr) chip('بدون المقروءة', function () { opts.hr = 0; saveOpts(); });
    if (view === 'all' && opts.sh) chip('مع المخفية', function () { opts.sh = 0; saveOpts(); });
    box.hidden = !box.children.length;
  }
  function optsDot() { $('opts-dot').hidden = !(grade !== '' || book !== '' || topic !== '' || opts.hr || opts.sh); }

  function subtitle() {
    if (!data) return;
     
    var S58 = window.JawnaSettings, L58 = ''; try { L58 = S58 && S58.lang ? S58.lang() : ''; } catch (_) {}
    if (L58 && L58 !== 'ar' && L58 !== 'en' && !readCount && S58.t) {
      var w58 = S58.t('أحاديث');
      if (w58 && w58 !== 'أحاديث') { var n58 = data.hadiths.length, p84 = null; try { n58 = n58.toLocaleString(L58); } catch (_) {} try { p84 = S58.plural && S58.plural(data.hadiths.length, '{n} حديث'); } catch (_) {} $('sub').textContent = p84 ? p84.replace(String(data.hadiths.length), n58) : n58 + ' ' + w58; return; }  
      if (!subtitle.w58 && S58.whenI18nReady) { subtitle.w58 = 1; S58.whenI18nReady().then(function () { subtitle(); }); }
    }
    var t = arN(data.hadiths.length) + ' حديثًا صحيحًا';
    if (readCount > 0) t += ' · قرأت ' + arN(readCount);
    $('sub').textContent = t;
  }

   
  function stickyBottom() { return bar.getBoundingClientRect().bottom; }
  function stickyHeight() {
    var navH = nav.getBoundingClientRect().height;
    return navH + (bar.classList.contains('is-tucked') ? 0 : bar.offsetHeight);
  }
  function scrollToListTop() {
    var y = list.getBoundingClientRect().top + scrollY - stickyHeight() - 52;
    var barTop = bar.getBoundingClientRect().top + scrollY - nav.getBoundingClientRect().height;
    if (scrollY > barTop) window.scrollTo(0, Math.max(barTop, Math.min(y, scrollY)));
  }
  function scrollToCard(n, flash, offset) {
    var li = $('h' + n); if (!li) return;
    bar.classList.remove('is-tucked');
    var y = li.getBoundingClientRect().top + scrollY - (offset != null ? offset : stickyHeight() + 12);
    window.scrollTo(0, Math.max(0, y));
    if (flash && !reduce) { li.classList.remove('is-flash'); void li.offsetWidth; li.classList.add('is-flash'); }
  }
  function jumpTo(n, flash) {
    if (!H(n)) { toast('لا يوجد حديث بهذا الرقم', 'info'); return; }
    var changed = view !== 'all' || filtered();
    leavePrac(); view = 'all'; q = ''; search.value = ''; grade = ''; book = ''; topic = ''; pin = n; syncClear();
    var seg = $('views'); if (seg.jSet) seg.jSet('all');
    panes();
    matches = computeMatches(); count(); chips(); optsDot();
    $('resume').textContent = '';
    var idx = indexAtOrAfter(n);
    renderFrom(idx, function () { scrollToCard(matches[idx] ? matches[idx][0] : n, flash); updateScroll(); });
    streak();
    return changed;
  }
  window.addEventListener('hashchange', function () { var n = Number(location.hash.slice(1)); if (data && n) jumpTo(n, true); });

   
  function resumeCard() {
    var box = $('resume'); box.textContent = '';
    if (!data || !last || !H(last) || filtered()) return;
    if (view === 'all' && (resumeDismissed || last <= data.hadiths[0][0])) return;
    if (view !== 'all' && view !== 'marks') return;
    var h = H(last);
    var a = doc.createElement('div'); a.className = 'h-resume j-card' + (snapSeen ? '' : ' j-rise');
    a.innerHTML = '<button class="h-resume__main" type="button"><span class="h-resume__icon">' + ic('bookmark-fill') + '</span><span class="h-resume__body"><span class="h-resume__eyebrow">' + (view === 'marks' ? 'آخر قراءة' : 'تابع من حيث توقفت') + '</span><span class="h-resume__title"></span><span class="h-resume__sub"></span></span>' + ic('chevron-right', 'j-row__chev') + '</button>' +
      (view === 'all' ? '<button class="j-icon-btn j-icon-btn--filled h-resume__x" type="button" aria-label="إخفاء">' + ic('xmark') + '</button>' : '');
    a.querySelector('.h-resume__title').textContent = 'الحديث ' + ar(last);
    a.querySelector('.h-resume__sub').textContent = stripNum(data.books[h[3]]) + ' · ' + stripNum(data.chapters[h[4]]);
    a.querySelector('.h-resume__main').addEventListener('click', function () { haptic(); jumpTo(last, true); });
    var x = a.querySelector('.h-resume__x'); if (x) x.addEventListener('click', function () { resumeDismissed = true; box.textContent = ''; });
    box.appendChild(a);
  }
  var resumeDismissed = false;

   
  var lastY = scrollY, ticking = false, saveTimer = null, topN = 0;
  function topCardIndex() {
    var kids = list.children, y = stickyBottom() + 4, a = 0, b = kids.length - 1, ans = -1;
    while (a <= b) { var m = (a + b) >> 1; if (kids[m].getBoundingClientRect().bottom > y) { ans = m; b = m - 1; } else a = m + 1; }
    return ans;
  }
  function updateScroll() {
    ticking = false;
    if (snapOn && !data) return;  
    var y = scrollY, navH = nav.getBoundingClientRect().height;
    var stuck = bar.getBoundingClientRect().top <= navH + 0.5;
    bar.classList.toggle('is-stuck', stuck);
    doc.body.classList.toggle('h-stuck', stuck);
     
    var dy = y - lastY;
    if (!stuck || y < 140 || doc.activeElement === search) bar.classList.remove('is-tucked');
    else if (dy > 6) bar.classList.add('is-tucked');
    else if (dy < -6) bar.classList.remove('is-tucked');
    doc.body.classList.toggle('h-tucked', bar.classList.contains('is-tucked'));
    lastY = y;
    if (view === 'prac') {
      var dh = doc.documentElement.scrollHeight - innerHeight;
      $('prog').style.setProperty('--p', dh > 0 ? Math.min(1, y / dh).toFixed(4) : 0);
      var pt = $('nav-title'), pn = viewName('prac'); if (pt.textContent !== pn) pt.textContent = pn;  
      pCheck();
      clearTimeout(saveTimer); saveTimer = setTimeout(saveSession, 300);
      return;
    }
    var i = topCardIndex();
    if (i >= 0) {
      var li = list.children[i], n = +li.getAttribute('data-n'), h = H(n), at = lo + i;
      topN = n;
      $('prog').style.setProperty('--p', matches.length ? ((at + 1) / matches.length).toFixed(4) : 0);
      var title = view === 'all' && h ? displayBook(h[3]) : viewName(view);
      var t = $('nav-title'); if (t.textContent !== title) t.textContent = title;
      if (engaged && view === 'all' && !q && n !== last) { last = n;   clearTimeout(lastTimer); lastTimer = setTimeout(function () { lsSet('last', last.toString(36)); }, 1200); }
    }
    clearTimeout(saveTimer); saveTimer = setTimeout(saveSession, 300);
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(updateScroll); } }, { passive: true });
  window.addEventListener('resize', function () { requestAnimationFrame(updateScroll); });
  search.addEventListener('focus', function () { bar.classList.remove('is-tucked'); });
  $('nav-title').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
   
  (function () {
    var els = [$('nav-title'), $('sub')].filter(Boolean), raf = 0;
    function fit() { raf = 0; els.forEach(function (e) { e.classList.remove('is-2l'); if (e.scrollWidth > e.clientWidth + 1) e.classList.add('is-2l'); }); }
    function soon() { if (!raf) raf = requestAnimationFrame(fit); }
    if (window.MutationObserver) els.forEach(function (e) { new MutationObserver(soon).observe(e, { childList: true, characterData: true, subtree: true }); });
    window.addEventListener('resize', soon); if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(soon); soon();
  })();

   
  try { history.scrollRestoration = 'manual'; } catch (_) {}
  function saveSession() {
    if (!data) return;
    var li = topN ? $('h' + topN) : null;
    var st = { v: view, q: q, g: grade, b: book, tp: topic, pt: pty, pp: ptp, pd: pdoneOnly ? 1 : 0, n: view === 'prac' ? 0 : topN, off: li ? Math.round(li.getBoundingClientRect().top) : 0, y: scrollY };
    try { sessionStorage.setItem('jawna.hadith.ui', JSON.stringify(st)); } catch (_) {}
    snapSave();
  }
  doc.addEventListener('visibilitychange', function () { if (doc.visibilityState === 'hidden') saveSession(); });
  window.addEventListener('pagehide', function () { saveSession(); if (readTimer) { clearTimeout(readTimer); saveRead(); } if (lastTimer) { clearTimeout(lastTimer); lsSet('last', last.toString(36)); } });
  function restore() {
    var st = null; try { st = JSON.parse(sessionStorage.getItem('jawna.hadith.ui')); } catch (_) {}
    if (!st || typeof st !== 'object') return false;
     
    if (st.tp && !meta && !restore.waited) { restore.waited = true; loadMeta().then(function () { if (!restore.done) restore(); }); return true; }
    restore.done = true;
    view = ['all', 'prac', 'fav', 'marks', 'hidden'].indexOf(st.v) >= 0 ? st.v : 'all';
    topic = st.tp && topicLabel[st.tp] ? st.tp : '';
    pty = st.pt === 'do' || st.pt === 'avoid' ? st.pt : ''; ptp = typeof st.pp === 'string' ? st.pp : ''; pdoneOnly = !!st.pd;
    q = typeof st.q === 'string' ? st.q : ''; search.value = q; syncClear();
    grade = st.g != null && data.grades[+st.g] != null && st.g !== '' ? String(st.g) : '';
    book = st.b != null && data.books[+st.b] != null && st.b !== '' ? String(st.b) : '';
    var seg = $('views'); if (seg.jSet) seg.jSet(view);
    var ps = $('p-type'); if (ps.jSet) ps.jSet(pty);
    panes();
    if (view === 'prac') {
      chips(); optsDot(); renderPrac();
      loadPrac().then(function () {
        if (view !== 'prac') return;
        renderPrac(); var y = st.y || 0;
        while (phi < pm.length && doc.documentElement.scrollHeight < y + innerHeight * 2) pMore();
        window.scrollTo(0, y); updateScroll();
      });
      return true;
    }
    matches = computeMatches(); count(); chips(); optsDot();
    if (!st.n || !st.y) { resumeCard(); renderFrom(0, updateScroll); return true; }
    var idx = indexAtOrAfter(st.n);
    renderFrom(idx, function () { scrollToCard(st.n, false, st.off); updateScroll(); });
    return true;
  }

   
   
   
  var pendingPicture = null;
  window.addEventListener('pagehide', function () { pendingPicture = null; });
  function openPendingPicture() {
    var request = pendingPicture;
    pendingPicture = null;
    if (request && Date.now() <= request.until && !doc.hidden && H(request.number)) share(request.number);
  }
  function onCardClick(e) {
    pendingPicture = null;
    var b = e.target.closest('[data-act]');
    if (snapOn) {
      e.preventDefault();
      var row = b && b.closest('[data-n]');
      if (row && b.getAttribute('data-act') === 'share') {
        var number = Number(row.getAttribute('data-n'));
        if (data && H(number)) share(number);
        else if (Number.isInteger(number) && number > 0) {
          pendingPicture = { number: number, until: Date.now() + 30000 };
          toast(UIEN ? 'Loading the original Hadith…' : 'جارٍ تحميل نص الحديث الأصلي…');
        }
      }
      return;
    }
    if (!b) return;
    var li = b.closest('[data-n]'); if (!li) return;
    e.preventDefault();
    var n = +li.getAttribute('data-n'), act = b.getAttribute('data-act');
    if (act === 'fav') toggleFav(n);
    else if (act === 'mark') toggleMark(n);
    else if (act === 'share') share(n);
    else if (act === 'copy') copyText(n);
    else if (act === 'more') actions(n);
    else if (act === 'note') editNote(n);
    else if (act === 'unhide') setHidden(n, false);
    else if (act === 'hide') setHidden(n, true);  
    else if (act === 'expand') {
      var open = !li.classList.contains('is-open');
      expanded[n] = open; li.classList.toggle('is-open', open);
      b.textContent = open ? 'عرض أقل' : 'اقرأ المزيد'; b.setAttribute('aria-expanded', String(open));
      if (!open && li.getBoundingClientRect().top < stickyBottom()) scrollToCard(n);
      if (open) setRead(n, true);
    } else if (act === 'trmore') {
      var tr = b.closest('.h-tr'), full = !tr.classList.contains('is-full');
      tr.classList.toggle('is-full', full);
      b.textContent = full ? 'أقل' : 'المزيد'; b.setAttribute('aria-expanded', String(full));
      if (!full && tr.getBoundingClientRect().top < stickyBottom()) scrollToCard(n);
    }
  }
  list.addEventListener('click', onCardClick);
   
  function lpBind(box) {
    var t = null, sx = 0, sy = 0, fired = false;
    function clear() { if (t) { clearTimeout(t); t = null; } }
    function okTarget(tg) { return !tg.closest('button,a,input,textarea,select,.h-text,.h-tr__text') && tg.closest('.h-card[data-n]'); }
    box.addEventListener('touchstart', function (e) {
      clear(); fired = false; if (e.touches.length !== 1) return;
      var li = okTarget(e.target); if (!li) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
      t = setTimeout(function () { t = null; fired = true; haptic(); actions(+li.getAttribute('data-n')); }, 520);
    }, { passive: true });
    box.addEventListener('touchmove', function (e) { if (t && (Math.abs(e.touches[0].clientX - sx) > 10 || Math.abs(e.touches[0].clientY - sy) > 10)) clear(); }, { passive: true });
    box.addEventListener('touchend', function (e) { clear(); if (fired && e.cancelable) e.preventDefault(); });
    box.addEventListener('touchcancel', clear);
    box.addEventListener('contextmenu', function (e) { var li = okTarget(e.target); if (!li) return; e.preventDefault(); if (fired) return; actions(+li.getAttribute('data-n')); });
  }
  lpBind(list);

  function toggleFav(n) {
    var on = fav.set(n, !fav.has(n)); if (on === null) return; haptic(); streak();
    eachCard(n, function (li) { var b = li.querySelector('[data-act="fav"]'); if (b) { b.setAttribute('aria-pressed', String(on)); b.innerHTML = ic(on ? 'h-heart-fill' : 'heart'); if (on && !reduce) { b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop'); } } });
    Array.prototype.forEach.call(doc.querySelectorAll('.p-card[data-p="' + n + '"] [data-pact="fav"]'), function (b) { b.setAttribute('aria-pressed', String(on)); b.innerHTML = ic(on ? 'h-heart-fill' : 'heart'); if (on && !reduce) { b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop'); } });
    if (!on && view === 'fav') removeCard(n, 'أُزيل من المفضلة', function () { fav.set(n, true); apply(true); });
    else toast(on ? 'أُضيف إلى المفضلة' : 'أُزيل من المفضلة', on ? 'heart' : 'heart');
  }
  function toggleMark(n, quiet) {
    var mk = markOf(n), on = !mk;
    if (on) marks.push({ n: n, t: Date.now(), note: '' }); else marks.splice(marks.indexOf(mk), 1);
    if (!saveMarks()) return; haptic(); streak();
    if (!on && view === 'marks') { var saved = mk; removeCard(n, 'أُزيلت العلامة', function () { marks.push(saved); saveMarks(); apply(true); }); return; }
    refreshCard(n);
    if (!quiet) toast(on ? 'أُضيفت علامة' : 'أُزيلت العلامة', on ? 'bookmark-fill' : 'bookmark');
  }
  function setHidden(n, on) {
    if (hidden.set(n, on) === null) return; haptic();
    if (on && view === 'all' && !opts.sh) removeCard(n, 'أُخفي الحديث', function () { hidden.set(n, false); apply(true); });
    else if (!on && view === 'hidden') removeCard(n, 'عاد الحديث إلى القائمة', function () { hidden.set(n, true); apply(true); });
    else { refreshCard(n); toast(on ? 'أُخفي الحديث' : 'عاد الحديث إلى القائمة', on ? 'eye-slash' : 'check-circle'); }
  }
   
  function removeCard(n, text, undo) {
    var li = $('h' + n);
    var i = -1; for (var k = 0; k < matches.length; k++) if (matches[k][0] === n) { i = k; break; }
    if (i >= 0) { matches.splice(i, 1); if (i < lo) lo--; else if (i < hi) hi--; }
    count();
    var gone = function () { if (li && li.parentNode) li.remove(); showEmpty(); requestAnimationFrame(checkEdges); };
    if (li && !reduce) {
      li.style.height = li.offsetHeight + 'px'; void li.offsetHeight;
      li.classList.add('is-leaving'); li.style.height = '0px';
      setTimeout(gone, 320);
    } else gone();
    undoToast(text, undo);
  }
  var undoEl = null, undoTimer = null;
  function undoToast(text, undo) {
    if (!undoEl) { undoEl = doc.createElement('div'); undoEl.className = 'j-toast h-undo'; undoEl.setAttribute('role', 'status'); doc.body.appendChild(undoEl); }
    undoEl.innerHTML = '<span></span><button type="button">تراجع</button>';
    undoEl.firstChild.textContent = text;
    undoEl.querySelector('button').addEventListener('click', function () { undoEl.classList.remove('is-on'); clearTimeout(undoTimer); haptic(); undo(); });
    requestAnimationFrame(function () { undoEl.classList.add('is-on'); });
    clearTimeout(undoTimer); undoTimer = setTimeout(function () { undoEl.classList.remove('is-on'); }, 4200);
  }

  function linkOf(n) { return 'https://jawna.app/islam/hadith/#' + n; }  
  function plainText(n) {
    var h = H(n); if (!h) return '';
    if (S && S.lang && S.lang() !== 'ar' && S.t) {  
      var tt = trE ? trText(h) : undefined, okT = tt && !TR.flagged(trE, 'h:' + n) && TR.usable(trE, tt);
      return readableText(h[1]) + (okT ? '\n\n' + tt : '') + '\n\n— ' + (data.grades[h[2]] ? S.t(data.grades[h[2]]) + ' · ' : '') + S.t('حديث') + ' ' + n;
    }
    return readableText(h[1]) + '\n\n— ' + (data.grades[h[2]] ? data.grades[h[2]] + ' · ' : '') + 'الجامع الكامل في الحديث الصحيح، رقم ' + ar(n) + (editionCitations[n] ? '\n' + citationText(n) : '');
  }
  function clip(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, bad) {
      var t = doc.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0;top:0';
      doc.body.appendChild(t); t.select(); try { doc.execCommand('copy') ? ok() : bad(); } catch (e) { bad(e); } t.remove();
    });
  }
  function copyText(n) { clip(plainText(n)).then(function () { haptic(); toast('نُسخ نص الحديث', 'copy'); }, function () { toast('تعذّر النسخ', 'warning'); }); }
  function copyLink(n) { clip(linkOf(n)).then(function () { haptic(); toast('نُسخ رابط الحديث', 'copy'); }, function () { toast('تعذّر النسخ', 'warning'); }); }
   
  function share(n) {
    var h = H(n);
    if (window.FawzCards && h) {
      var original=originalByNumber[h[0]] || h[1];
      var parts = [stripNum((data.booksAr || data.books)[h[3]]), stripNum((data.chaptersAr || data.chapters)[h[4]]), String(h[0]), data.grades[h[2]]].filter(Boolean);
      if (editionCitations[n]) parts.push(citationText(n));
       
      var gEn = data.grades[h[2]] && window.JawnaSettings && JawnaSettings.t ? JawnaSettings.t(data.grades[h[2]]) : '';
      var refEn = data.booksAr ? [stripNum(data.books[h[3]]), stripNum(data.chapters[h[4]]), String(h[0]), /[\u0600-\u06ff]/.test(gEn) ? '' : gEn].filter(Boolean).join(' · ') : '';
      if (refEn && /[\u0600-\u06ff]/.test(refEn)) refEn = '';
      FawzCards.open({kind:'hadith', text:original, reference:parts.join(' · '), referenceLang:'ar', referenceEn:refEn,
        textAction:function(){shareText(n);},
        translation:function(code){return FawzCards.hadithTranslation(code,Math.max(0,h[3]),n,original);}});
      return;
    }
    if (!UI) return shareText(n);
    var box = doc.createElement('div'), sh;
    function then(fn) { return function () { sh.close(); setTimeout(fn, 60); }; }
    box.appendChild(rowsList([
      { icon: 'image', tone: 'tint', label: 'صورة', sub: 'بطاقة مزخرفة للحديث', fn: then(function () { shareImage(n); }) },
      { icon: 'copy', label: 'نص', sub: 'نص الحديث مع الرابط', fn: then(function () { shareText(n); }) }
    ]));
    sh = UI.sheet({ title: 'مشاركة الحديث', body: box, detents: ['fit'] });
  }
  function hsWrap(ctx, text, w) {
    var out = [];
    String(text).split(/\n+/).forEach(function (para) {
      var line = '';
      para.split(/\s+/).forEach(function (wd) { if (!wd) return; var t = line ? line + ' ' + wd : wd; if (line && ctx.measureText(t).width > w) { out.push(line); line = wd; } else line = t; });
      if (line) out.push(line);
    });
    return out;
  }
  function shareImage(n) {
    streak();
    var h = H(n); if (!h) return shareText(n);
    var text = String(h[1]).replace(/\s+/g, ' ').trim(), cut = text.length > 1100; if (cut) text = text.slice(0, 1100).replace(/\s+\S*$/, '') + ' …';
    var mt = (meta && meta.h[n]) || headTitles[n], title = mt && mt.t ? mt.t : '', grade = data.grades[h[2]] || '';
    var dark = matchMedia('(prefers-color-scheme: dark)').matches || doc.documentElement.getAttribute('data-theme') === 'dark';
    var P = dark ? { bg1: '#1d1a16', bg2: '#12100d', ink: '#f3eadb', gold: '#c9a35a', soft: 'rgba(201,163,90,.16)', mute: '#b5a58a' } : { bg1: '#fbf5e8', bg2: '#f1e6cf', ink: '#2e2418', gold: '#a67c32', soft: 'rgba(166,124,50,.12)', mute: '#7b6a50' };
    var tEl = doc.querySelector('.h-text'), fam = (tEl && getComputedStyle(tEl).fontFamily) || 'serif';
    var W = 1080, pad = 120, fs = text.length < 220 ? 52 : text.length < 450 ? 46 : text.length < 750 ? 40 : 35, lh = Math.round(fs * 1.85);
    var cv = doc.createElement('canvas'), ctx = cv.getContext('2d'); ctx.direction = 'rtl'; ctx.font = fs + 'px ' + fam;
    var lines = hsWrap(ctx, text, W - pad * 2);
    ctx.font = 'bold 44px ' + fam; var tl = title ? hsWrap(ctx, title, W - pad * 2) : [];
    var top = 250, CH = Math.max(1080, top + tl.length * 66 + (tl.length ? 40 : 0) + lines.length * lh + 300);
    cv.width = W; cv.height = CH; ctx = cv.getContext('2d'); ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var g = ctx.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, P.bg1); g.addColorStop(1, P.bg2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, CH);
    function rr(x, y, w, hh, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hh, r); ctx.arcTo(x + w, y + hh, x, y + hh, r); ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    ctx.strokeStyle = P.gold; ctx.lineWidth = 4; rr(40, 40, W - 80, CH - 80, 36); ctx.stroke();
    ctx.lineWidth = 1.5; rr(58, 58, W - 116, CH - 116, 26); ctx.stroke();
    function star(cx, cy, r) { ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = P.gold; for (var k = 0; k < 2; k++) { ctx.rotate(Math.PI / 4); ctx.fillRect(-r / 2, -r / 2, r, r); } ctx.restore(); ctx.fillStyle = P.bg1; ctx.beginPath(); ctx.arc(cx, cy, r * .28, 0, 7); ctx.fill(); }
    [[58, 58], [W - 58, 58], [58, CH - 58], [W - 58, CH - 58]].forEach(function (p) { star(p[0], p[1], 30); });
    ctx.fillStyle = P.gold; ctx.font = '600 40px ' + fam; ctx.fillText('قال رسول الله ﷺ', W / 2, 150);
    ctx.strokeStyle = P.gold; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - 230, 200); ctx.lineTo(W / 2 - 30, 200); ctx.moveTo(W / 2 + 30, 200); ctx.lineTo(W / 2 + 230, 200); ctx.stroke(); star(W / 2, 200, 16);
    var y = top + 30;
    if (tl.length) { ctx.fillStyle = P.ink; ctx.font = 'bold 44px ' + fam; tl.forEach(function (l) { ctx.fillText(l, W / 2, y); y += 66; }); y += 40; }
    ctx.fillStyle = P.ink; ctx.font = fs + 'px ' + fam; lines.forEach(function (l) { ctx.fillText(l, W / 2, y); y += lh; });
    y += 40; var foot = (grade ? grade + ' · ' : '') + 'حديث رقم ' + ar(n);
    ctx.font = '600 30px ' + fam; var fw = ctx.measureText(foot).width + 60; ctx.fillStyle = P.soft; rr(W / 2 - fw / 2, y - 28, fw, 56, 28); ctx.fill(); ctx.fillStyle = P.gold; ctx.fillText(foot, W / 2, y);
    ctx.fillStyle = P.mute; ctx.font = '28px ' + fam; ctx.fillText((window.JawnaSettings && JawnaSettings.APP_NAME) || 'المطوع', W / 2, CH - 110);
    cv.toBlob(function (b) {
      if (!b) return shareText(n);
      var f = new File([b], 'hadith-' + n + '.png', { type: 'image/png' });
      var CP = window.Capacitor, fm = CP && CP.isNativePlatform && CP.isNativePlatform() && CP.Plugins && CP.Plugins.FawzMedia, ns = fm && CP.Plugins.Share;  
      if (fm && ns && typeof fm.saveImage === 'function') { var rd = new FileReader(); rd.onload = function () { fm.saveImage({ base64: String(rd.result).split(',')[1] }).then(function (sv) { if (!sv || !sv.uri) throw Error('image'); return ns.share({ title: 'حديث رقم ' + ar(n), files: [sv.uri], dialogTitle: 'مشاركة الحديث' }); }).catch(function (e) { if (!/cancel/i.test(String(e && e.message || e))) toast('تعذّرت المشاركة', 'warning'); }); }; rd.onerror = function () { toast(UIEN ? 'Could not share' : 'تعذّرت المشاركة', 'warning'); }; rd.readAsDataURL(b); return; }
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'حديث رقم ' + ar(n) }).catch(function (e) { if (e.name !== 'AbortError') toast(UIEN ? 'Could not share' : 'تعذّرت المشاركة', 'warning'); });
      else { var a = doc.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; doc.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); toast('حُفظت صورة الحديث', 'share'); }
    }, 'image/png');
  }
  function shareText(n) {
    streak();
    var payload = { title: S && S.lang && S.lang() !== 'ar' && S.t ? S.t('حديث') + ' ' + n : 'حديث رقم ' + ar(n), text: plainText(n), url: linkOf(n) };  
    if (navigator.share) navigator.share(payload).catch(function (e) { if (e.name !== 'AbortError') toast(UIEN ? 'Could not share' : 'تعذّرت المشاركة', 'warning'); });
    else clip(payload.text + '\n' + payload.url).then(function () { toast('نُسخ الحديث مع الرابط', 'share'); }, function () { toast(UIEN ? 'Could not copy' : 'تعذّر النسخ', 'warning'); });
  }

   
  function rowsList(rows) {
    var ul = doc.createElement('ul'); ul.className = 'j-list h-menu';
    rows.forEach(function (r) {
      if (!r) return;
      var li = doc.createElement('li'), b = doc.createElement('button');
      b.type = 'button'; b.className = 'j-row' + (r.danger ? ' j-row--destructive' : '');
      b.innerHTML = '<span class="j-row__body"><span class="j-row__title"></span>' + (r.sub ? '<span class="j-row__sub"></span>' : '') + '</span>' + ic(r.icon, 'h-menu__ic' + (r.tone ? ' tone-' + r.tone : ''));
      b.querySelector('.j-row__title').textContent = r.label;
      if (r.sub) b.querySelector('.j-row__sub').textContent = r.sub;
      b.addEventListener('click', r.fn);
      li.appendChild(b); ul.appendChild(li);
    });
    return ul;
  }
  function actions(n) {
    if (!UI) return;
    var h = H(n); if (!h) return;
    var mk = markOf(n), isFav = fav.has(n), isHid = hidden.has(n), isRead = !!readMap[n];
    var box = doc.createElement('div'); box.className = 'h-actsheet'; quietFocus(box);
    var pv = doc.createElement('div'); pv.className = 'h-preview';
    pv.innerHTML = '<span class="h-preview__meta"><b class="j-num"></b><span></span></span><p></p>';
    pv.querySelector('b').textContent = 'الحديث ' + ar(n);
    pv.querySelector('.h-preview__meta span').textContent = data.grades[h[2]] || '';
    pv.querySelector('p').textContent = veryShort(h[1]);
    try { var pvt = trE && trText(h); if (pvt && TR.usable(trE, pvt) && !TR.flagged(trE, 'h:' + h[0])) { var pvp = pv.querySelector('p'); pvp.textContent = veryShort(pvt); pvp.dir = 'auto'; pvp.setAttribute('translate', 'no'); pvp.setAttribute('data-no-i18n', ''); } } catch (e) {}  
    box.appendChild(pv);
    var sh;
    function then(fn) { return function () { sh.close(); setTimeout(fn, 60); }; }
    box.appendChild(rowsList([
      { icon: isFav ? 'h-heart-fill' : 'heart', tone: 'pink', label: isFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة', fn: then(function () { toggleFav(n); }) },
      { icon: mk ? 'bookmark-fill' : 'bookmark', tone: 'tint', label: mk ? 'إزالة العلامة' : 'وضع علامة', fn: then(function () { toggleMark(n); }) },
      { icon: 'pencil', label: mk && mk.note ? 'تعديل الملاحظة' : 'إضافة ملاحظة', fn: then(function () { editNote(n); }) },
      { icon: 'h-check-read', label: isRead ? 'تمييز كغير مقروء' : 'تمييز كمقروء', fn: then(function () { setRead(n, !isRead); toast(isRead ? 'مُيّز كغير مقروء' : 'مُيّز كمقروء'); }) }
    ]));
    box.appendChild(rowsList([
      (view !== 'all' || filtered()) ? { icon: 'h-list', label: 'عرضه في موضعه من الكتاب', fn: then(function () {
         
        var prev = { q: q, grade: grade, book: book, topic: topic, view: view, y: scrollY };
        jumpTo(n, true);
        if (prev.view === 'prac' || !UI || !UI.toast) return;
        var arUi = uiCode === 'ar';
        UI.toast(arUi ? 'عُرض في موضعه من الكتاب' : 'Shown in its place in the book', { icon: 'h-list', action: { label: arUi ? 'العودة إلى النتائج' : 'Back to results', fn: function () {
          q = prev.q; search.value = q; grade = prev.grade; book = prev.book; topic = prev.topic; pin = 0; syncClear();
          if (prev.view !== 'all') setView(prev.view, true); else apply();
          setTimeout(function () { window.scrollTo(0, prev.y); }, 60);
        } } });
      }) } : null,
      { icon: 'copy', label: 'نسخ النص', fn: then(function () { copyText(n); }) },
      { icon: 'h-link', label: 'نسخ الرابط', fn: then(function () { copyLink(n); }) },
      { icon: 'share', label: 'مشاركة', fn: then(function () { share(n); }) },
      window.FawzHadithLib ? window.FawzHadithLib.row(n, h[1], then) : null  
    ]));
    box.appendChild(rowsList([
      isHid ? { icon: 'h-eye', label: 'إظهار في القائمة', fn: then(function () { setHidden(n, false); }) }
            : { icon: 'eye-slash', label: 'إخفاء من القائمة', sub: 'لما حفظته أو لا تريد رؤيته الآن', danger: true, fn: then(function () { setHidden(n, true); }) }
    ]));
    sh = UI.sheet({ title: 'الحديث ' + ar(n), body: box, detents: ['fit'] });
  }

  function editNote(n) {
    if (!UI) return;
    var mk = markOf(n);
    var box = doc.createElement('div'); box.className = 'h-notesheet'; quietFocus(box);
    box.innerHTML = '<div class="j-list h-notebox"><textarea maxlength="140" rows="4" placeholder="مثلًا: أحفظه هذا الأسبوع، أو فائدة أعجبتني…" aria-label="الملاحظة"></textarea></div><p class="j-section-footer h-notecount"></p><button class="j-btn j-btn--primary j-btn--block" type="button">حفظ</button>' + (mk && mk.note ? '<button class="j-btn j-btn--ghost j-btn--block h-notedel" type="button">حذف الملاحظة</button>' : '');
    var ta = box.querySelector('textarea'), cnt = box.querySelector('.h-notecount');
    ta.value = mk ? mk.note : '';
    function upd() { cnt.textContent = ar(ta.value.length) + ' / ١٤٠ · تُحفظ مع العلامة'; }
    ta.addEventListener('input', upd); upd();
    var sh = UI.sheet({ title: mk && mk.note ? 'تعديل الملاحظة' : 'ملاحظة على الحديث ' + ar(n), body: box, detents: ['fit'] });
    setTimeout(function () { try { ta.focus(); } catch (_) {} }, 350);
    box.querySelector('.j-btn--primary').addEventListener('click', function () {
      var note = ta.value.trim().slice(0, 140), m = markOf(n);
      if (!m) { m = { n: n, t: Date.now(), note: '' }; marks.push(m); }
      m.note = note; if (!saveMarks()) return; sh.close(); refreshCard(n); haptic(); toast(note ? 'حُفظت الملاحظة' : 'حُفظت العلامة', 'bookmark-fill');
    });
    var del = box.querySelector('.h-notedel');
    if (del) del.addEventListener('click', function () { var m = markOf(n); if (m) { m.note = ''; if (!saveMarks()) return; } sh.close(); refreshCard(n); });
  }

  function segHTML(name, items, value) {
    return '<div class="j-seg j-seg--lg" data-name="' + name + '">' + items.map(function (it) { return '<button type="button" data-value="' + it[0] + '" aria-checked="' + (it[0] === value) + '">' + it[1] + '</button>'; }).join('') + '</div>';
  }
  function optionsSheet() {
    if (!UI || !data) return;
    var box = doc.createElement('div'); box.className = 'h-opts'; quietFocus(box);
    var gCount = data.grades.map(function () { return 0; }); data.hadiths.forEach(function (h) { gCount[h[2]]++; });
    box.innerHTML =
      '<section class="j-section"><h3 class="j-section-header">طول العرض</h3>' + segHTML('length', [['tiny', 'قصير جدًا'], ['short', 'قصير'], ['normal', 'عادي'], ['full', 'كامل']], length) +
      '<p class="j-section-footer" id="len-hint"></p></section>' +
      '<section class="j-section"><ul class="j-list"><li><a class="j-row" href="/islam/settings/?section=hadith#h-look"><span class="j-row__body"><span class="j-row__title">المظهر</span></span>' + ic('chevron-right', 'j-row__chev') + '</a></li></ul></section>' +
      '<section class="j-section"><h3 class="j-section-header">التصفية</h3><ul class="j-list">' +
      '<li><button class="j-row" type="button" data-pick="grade"><span class="j-row__body"><span class="j-row__title">درجة الحديث</span></span><span class="j-row__value" id="o-grade"></span>' + ic('chevron-updown', 'j-row__chev h-updown') + '</button></li>' +
      '<li><button class="j-row" type="button" data-pick="book"><span class="j-row__body"><span class="j-row__title">الكتاب</span></span><span class="j-row__value" id="o-book"></span>' + ic('chevron-updown', 'j-row__chev h-updown') + '</button></li>' +
      '<li><button class="j-row" type="button" data-pick="topic"><span class="j-row__body"><span class="j-row__title">الموضوع</span></span><span class="j-row__value" id="o-topic"></span>' + ic('chevron-updown', 'j-row__chev h-updown') + '</button></li>' +
      '<li><label class="j-row"><span class="j-row__body"><span class="j-row__title">إخفاء المقروءة</span></span><input class="j-switch is-tinted" type="checkbox" role="switch" data-opt="hr"></label></li>' +
      '<li><label class="j-row"><span class="j-row__body"><span class="j-row__title">إظهار المخفية في القائمة</span></span><input class="j-switch is-tinted" type="checkbox" role="switch" data-opt="sh"></label></li>' +
      '</ul><p class="j-section-footer" id="o-progress"></p></section>' +
      (trE ? '<section class="j-section"><h3 class="j-section-header">الترجمة</h3><ul class="j-list">' +
        '<li><a class="j-row" href="/islam/settings/#content-tr"><span class="j-row__body"><span class="j-row__title">لغة الترجمة</span></span><span class="j-row__value"><bdi' + TR.attrs(trE) + '>' + esc(trE.name) + '</bdi></span>' + ic('chevron-right', 'j-row__chev') + '</a></li>' +
        '<li><label class="j-row"><span class="j-row__body"><span class="j-row__title">البحث في الترجمة أيضًا</span><span class="j-row__sub">تُحمَّل ترجمة كل الكتب عند أول بحث ثم تُحفظ على جهازك</span></span><input class="j-switch is-tinted" type="checkbox" role="switch" data-tropt="st"></label></li>' +
        '</ul><p class="j-section-footer">ترجمة آلية قد تحتوي على أخطاء؛ النص العربي هو المرجع.</p></section>' : '') +
      '<section class="j-section"><ul class="j-list"><li><button class="j-row j-row--center" type="button" data-do="reset">إعادة ضبط العرض والتصفية</button></li><li><button class="j-row j-row--center j-row--destructive" type="button" data-do="clear-read">مسح سجل القراءة</button></li></ul></section>';
    var hint = { tiny: 'كلام النبي ﷺ فقط، بلا إسناد ولا تخريج.', short: 'الحديث مع راويه، بلا تخريج — مناسب للقراءة اليومية.',     normal: 'نص الحديث مع التخريج.', full: 'النص مع التخريج وتعليقات المؤلف.' };
    function sync() {
      box.querySelector('#len-hint').textContent = hint[length];
      box.querySelector('#o-grade').textContent = grade === '' ? 'الكل' : data.grades[+grade];
      box.querySelector('#o-book').textContent = book === '' ? 'كل الكتب' : stripNum(data.books[+book]);
      box.querySelector('#o-topic').textContent = topic === '' || !topicLabel[topic] ? 'كل المواضيع' : topicLabel[topic];
      box.querySelector('[data-opt="hr"]').checked = !!opts.hr;
      box.querySelector('[data-opt="sh"]').checked = !!opts.sh;
      var stSw = box.querySelector('[data-tropt="st"]'); if (stSw) stSw.checked = !!opts.st;
      box.querySelector('#o-progress').textContent = 'قرأت ' + arN(readCount) + ' من ' + arN(data.hadiths.length) + ' (' + ar((readCount / data.hadiths.length * 100).toFixed(readCount ? 1 : 0)).replace('.', '٫') + '٪) · المفضلة ' + arN(fav.arr.length) + ' · العلامات ' + arN(marks.length) + ' · المخفية ' + arN(hidden.arr.length);
    }
    var sh = UI.sheet({ title: 'خيارات العرض', body: box, detents: ['medium', 'large'] });  
    UI.wire(box); sync();
    box.querySelector('[data-name="length"]').addEventListener('change', function (e) { setLength(e.detail.value); sync(); });
    Array.prototype.forEach.call(box.querySelectorAll('[data-opt]'), function (sw) {
      sw.addEventListener('change', function () { opts[sw.getAttribute('data-opt')] = sw.checked ? 1 : 0; saveOpts(); haptic(); if (view !== 'all') setView('all'); else apply(); sync(); });
    });
    var stIn = box.querySelector('[data-tropt="st"]');
    if (stIn) stIn.addEventListener('change', function () { opts.st = stIn.checked ? 1 : 0; saveOpts(); haptic(); if (q && view === 'all') apply(true); sync(); });
    box.querySelector('[data-pick="grade"]').addEventListener('click', function () {
      UI.pick({ title: 'درجة الحديث', value: grade, detents: ['fit'], options: [{ value: '', label: 'الكل', sub: arN(data.hadiths.length) + ' حديثًا' }].concat(data.grades.map(function (g, i) { return { value: String(i), label: g, sub: arN(gCount[i]) + ' حديثًا' }; })) })
        .then(function (v) { if (v === undefined) return; grade = v; if (view !== 'all') setView('all'); else apply(); sync(); });
    });
    box.querySelector('[data-pick="book"]').addEventListener('click', function () {
      UI.pick({ title: 'الكتاب', value: book, detents: ['large'], options: [{ value: '', label: 'كل الكتب' }].concat(books.map(function (b) { return { value: String(b.i), label: b.name, sub: plural(b.count, 'hadith') }; })) })
        .then(function (v) { if (v === undefined) return; book = v; if (view !== 'all') setView('all'); else apply(); sync(); });
    });
    box.querySelector('[data-pick="topic"]').addEventListener('click', function () {
      loadMeta().then(function (m) {
        if (!m) { toast('تعذّر تحميل المواضيع', 'warning'); return; }
        UI.pick({ title: 'الموضوع', value: topic, detents: ['large'], options: [{ value: '', label: 'كل المواضيع' }].concat(topicOrder.map(function (t) { return { value: t, label: topicLabel[t], sub: plural(topicCount[t] || 0, 'hadith') }; })) })
          .then(function (v) { if (v === undefined) return; topic = v; if (view !== 'all') setView('all'); else apply(); sync(); });
      });
    });
    box.querySelector('[data-do="reset"]').addEventListener('click', function () { grade = ''; book = ''; topic = ''; opts.hr = 0; opts.sh = 0; saveOpts(); setLength('short'); apply(); sync(); toast('أُعيد ضبط العرض'); });
    box.querySelector('[data-do="clear-read"]').addEventListener('click', function () {
      UI.confirm({ title: 'مسح سجل القراءة؟', text: 'تعود كل الأحاديث غير مقروءة. لا يؤثر ذلك على المفضلة والعلامات.', ok: 'مسح السجل', destructive: true }).then(function (yes) {
        if (!yes) return; readMap = {}; readCount = 0; saveRead(); subtitle(); apply(true); sync(); toast('مُسح سجل القراءة');
      });
    });
  }
  function setLength(v) {
    if (LENGTHS.indexOf(v) < 0 || v === length) return;
    length = v; lsSet('length', v); if (S) try { S.set('hadith.length', v); } catch (_) {}
    if (data) { var keep = topN; matches = computeMatches(); var idx = keep ? indexAtOrAfter(keep) : 0; renderFrom(idx, function () { if (keep) scrollToCard(keep); updateScroll(); }); }
  }
  root.style.setProperty('--h-fs','calc(19px * var(--fz,1) * var(--fawz-legacy,1))');

   
  var tocMode = 'books', TOPIC_TONES = ['emerald', 'teal', 'blue', 'indigo', 'purple', 'pink', 'orange', 'gold', 'green', 'brown', 'red'];
  function topicInitial(label) { var w = String(label || '').replace(/^ال/, ''); return w.charAt(0); }
  function tocSheet() {
    if (!UI || !data) return;
    var box = doc.createElement('div'); box.className = 'h-toc'; quietFocus(box);
    var sh = UI.sheet({ title: 'الفهرس', body: box, detents: ['large'] });
    var titleEl = sh.el.querySelector('.j-sheet__title');
    var cur = topN && H(topN) ? H(topN)[3] : -1, redraw = null;
    function refreshTitles() {
      if (!box.isConnected || !redraw) return;
      var active = doc.activeElement, searchClass = active && box.contains(active) && active.closest('.h-tocsearch, .h-jump');
      var selector = searchClass && (searchClass.classList.contains('h-tocsearch') ? '.h-tocsearch input' : '.h-jump input');
      var typed = selector && active.value, caret = selector && active.selectionStart;
      redraw();
      if (selector) {
        var field = box.querySelector(selector);
        if (field) { field.value = typed; field.focus({preventScroll:true}); if (caret != null) field.setSelectionRange(caret, caret); }
      }
    }
    var pending = [];
    if (uiCatalog && !uiT) pending.push(uiCatalog);
    if (trE && !trTitles) pending.push(loadTitles());
    if (pending.length) Promise.all(pending).then(refreshTitles);
    function showBooks(filter) {
      redraw = function () { var fv = box.querySelector('.h-tocsearch input'), st = sh.body.scrollTop; showBooks(fv ? fv.value : filter); sh.body.scrollTop = st; };
      titleEl.textContent = 'الفهرس';
      box.innerHTML =
        '<form class="h-jump" autocomplete="off"><label class="j-list h-jump__field">' + ic('h-hash') + '<input type="text" inputmode="numeric" enterkeyhint="go" placeholder="انتقل إلى رقم حديث" aria-label="رقم الحديث"></label><button class="j-btn j-btn--primary j-btn--md" type="submit">اذهب</button></form>' +
        '<button class="j-btn j-btn--secondary j-btn--block h-randbtn" type="button">' + ic('h-shuffle') + 'حديث عشوائي</button>' +
        '<div class="j-seg j-seg--lg h-tocseg" aria-label="طريقة التصفح"><button type="button" data-value="books" aria-checked="' + (tocMode === 'books') + '">الكتب</button><button type="button" data-value="topics" aria-checked="' + (tocMode === 'topics') + '">المواضيع</button></div>' +
        '<label class="j-search h-tocsearch">' + ic('search') + '<input type="search" aria-label="البحث في الفهرس"><button class="j-search__clear" type="button" aria-label="مسح" hidden>' + ic('xmark') + '</button></label>' +
        '<div class="h-tocres"></div>';
      UI.wire(box);
      var input = box.querySelector('.h-jump input'), res = box.querySelector('.h-tocres'), fin = box.querySelector('.h-tocsearch input');
      function placeholder() { fin.placeholder = tocMode === 'topics' ? 'ابحث عن موضوع' : 'ابحث عن كتاب أو باب'; }
      placeholder();
      box.querySelector('.h-tocseg').addEventListener('change', function (e) { tocMode = e.detail.value; placeholder(); haptic(); draw(); });
      box.querySelector('.h-jump').addEventListener('submit', function (e) {
        e.preventDefault(); var n = Number(toLatin(input.value.trim()));
        if (!H(n)) { input.select(); toast('لا يوجد حديث بهذا الرقم', 'info'); return; }
        sh.close(); setTimeout(function () { jumpTo(n, true); }, 80);
      });
      box.querySelector('.h-randbtn').addEventListener('click', function () { sh.close(); setTimeout(randomSheet, 300); });
      function draw() {
        var f = normalize(fin.value.trim());
        if (tocMode === 'topics') return drawTopics(f);
        if (!f) {
          res.innerHTML = '<h3 class="j-section-header">الكتب <span>' + arN(books.length) + '</span></h3><ul class="j-list h-books">' + books.map(function (b) {
            return '<li><button class="j-row" type="button" data-book="' + b.i + '"><span class="h-bk-n j-num">' + ar(b.i + 1) + '</span><span class="j-row__body"><span class="j-row__title">' + esc(b.name) + '</span>' + (trTitles ? trLine(trBook(b.i)) : '') + '<span class="j-row__sub">' + esc(plural(b.count, 'hadith')) + ' · ' + arN(b.chapters.length) + ' بابًا</span></span>' + (b.i === cur ? '<span class="j-badge j-badge--soft">هنا</span>' : '') + ic('chevron-right', 'j-row__chev') + '</button></li>';
          }).join('') + '</ul>';
        } else {
          var tf = trTitles ? fin.value.trim().toLowerCase() : '';
          var bk = books.filter(function (b) { return b.norm.indexOf(f) >= 0 || (tf && trBook(b.i).toLowerCase().indexOf(tf) >= 0); });
          var chs = []; books.forEach(function (b) { b.chapters.forEach(function (c) { if (chs.length < 120 && (c.norm.indexOf(f) >= 0 || (tf && trChapter(c.ci).toLowerCase().indexOf(tf) >= 0))) chs.push({ b: b, c: c }); }); });
          res.innerHTML = (bk.length ? '<h3 class="j-section-header">الكتب</h3><ul class="j-list h-books">' + bk.map(function (b) { return '<li><button class="j-row" type="button" data-book="' + b.i + '"><span class="h-bk-n j-num">' + ar(b.i + 1) + '</span><span class="j-row__body"><span class="j-row__title">' + esc(b.name) + '</span>' + (trTitles ? trLine(trBook(b.i)) : '') + '<span class="j-row__sub">' + esc(plural(b.count, 'hadith')) + '</span></span>' + ic('chevron-right', 'j-row__chev') + '</button></li>'; }).join('') + '</ul>' : '') +
            (chs.length ? '<h3 class="j-section-header">الأبواب</h3><ul class="j-list">' + chs.map(function (x) { return '<li><button class="j-row" type="button" data-jump="' + x.c.first + '"><span class="j-row__body"><span class="j-row__title">' + esc(x.c.name) + '</span>' + (trTitles ? trLine(trChapter(x.c.ci)) : '') + '<span class="j-row__sub">' + esc(x.b.name) + ' · ' + esc(plural(x.c.count, 'hadith')) + '</span></span>' + ic('chevron-right', 'j-row__chev') + '</button></li>'; }).join('') + '</ul>' : '') +
            (!bk.length && !chs.length ? '<div class="j-empty"><div class="j-empty__icon">' + ic('search') + '</div><p class="j-empty__title">لا نتائج</p><p class="j-empty__text">جرّب كلمة أخرى، مثل «الصلاة» أو «الصيام».</p></div>' : '');
        }
      }
       
      function drawTopics(f) {
        if (!meta) {
          res.innerHTML = metaFailed
            ? '<div class="j-empty j-empty--error"><div class="j-empty__icon">' + ic('wifi-off') + '</div><p class="j-empty__title">تعذّر تحميل المواضيع</p><p class="j-empty__text">تحقق من الاتصال ثم حاول مرة أخرى.</p><button class="j-btn j-btn--secondary j-btn--md" type="button" data-retry>إعادة المحاولة</button></div>'
            : '<h3 class="j-section-header">المواضيع</h3><ul class="j-list h-topics">' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<li><div class="j-row"><span class="j-skel" style="width:30px;height:30px;border-radius:8px"></span><span class="j-row__body"><span class="j-skel j-skel--text" style="width:' + (40 + (i * 13) % 35) + '%"></span><span class="j-skel" style="width:28%;height:10px;margin-top:4px"></span></span></div></li>'; }).join('') + '</ul>';
          loadMeta().then(function () { if (box.isConnected && tocMode === 'topics') draw(); });
          return;
        }
        if (!prac && !pracP) loadPrac().then(function () { if (box.isConnected && tocMode === 'topics') draw(); });
        var list = topicOrder.filter(function (t) { return topicCount[t] && (!f || normalize(topicLabel[t]).indexOf(f) >= 0); });
        if (!list.length) { res.innerHTML = '<div class="j-empty"><div class="j-empty__icon">' + ic('search') + '</div><p class="j-empty__title">لا نتائج</p><p class="j-empty__text">جرّب كلمة أخرى، مثل «الصلاة» أو «الأخلاق».</p></div>'; return; }
        res.innerHTML = '<h3 class="j-section-header">المواضيع <span>' + arN(list.length) + '</span></h3><ul class="j-list h-topics">' + list.map(function (t) {
          var k = topicOrder.indexOf(t), pc = pTopicCount[t] || 0;
          return '<li><button class="j-row" type="button" data-topic="' + t + '"><span class="h-tp-ic" style="--c:var(--j-c-' + TOPIC_TONES[k % TOPIC_TONES.length] + ')" aria-hidden="true">' + esc(topicInitial(topicLabel[t])) + '</span><span class="j-row__body"><span class="j-row__title">' + esc(topicLabel[t]) + '</span><span class="j-row__sub">' + esc(plural(topicCount[t], 'hadith')) + (pc ? ' · ' + esc(plural(pc, 'guide')) + ' عمليًا' : '') + '</span></span>' + (t === topic && view === 'all' ? '<span class="j-badge j-badge--soft">مُفعّل</span>' : '') + ic('chevron-right', 'j-row__chev') + '</button></li>';
        }).join('') + '</ul><p class="j-section-footer h-tpnote">التصنيف مساعدة آلية للتنظيم؛ النص الأصلي للحديث لم يُغيَّر.</p>';
      }
      fin.addEventListener('input', draw);
      if (filter) { fin.value = filter; fin.dispatchEvent(new Event('input')); } else draw();
      res.addEventListener('click', function (e) {
        var b = e.target.closest('[data-book]'), j = e.target.closest('[data-jump]'), tb = e.target.closest('[data-topic]'), rt = e.target.closest('[data-retry]');
        if (rt) { metaFailed = false; draw(); return; }
        if (tb) {
          haptic(); sh.close(); var t = tb.getAttribute('data-topic');
          leavePrac(); view = 'all'; var seg = $('views'); if (seg.jSet) seg.jSet('all');
          topic = t; book = ''; q = ''; search.value = ''; pin = 0; syncClear(); apply(); toast(topicLabel[t], 'sliders');
          return;
        }
        if (b) { haptic(); showChapters(books[+b.getAttribute('data-book')], fin.value); }
        else if (j) { haptic(); sh.close(); var n = +j.getAttribute('data-jump'); setTimeout(function () { jumpTo(n, true); }, 80); }
      });
      if (!filter && cur >= 0 && tocMode === 'books') { var curRow = res.querySelector('[data-book="' + cur + '"]'); if (curRow) setTimeout(function () { curRow.scrollIntoView({ block: 'center' }); }, 30); }
    }
    function showChapters(b, backFilter) {
      redraw = function () { var st = sh.body.scrollTop; showChapters(b, backFilter); sh.body.scrollTop = st; };
      titleEl.textContent = b.name;
      box.innerHTML = '<button class="j-back h-tocback" type="button">' + ic('chevron-right') + 'الفهرس</button>' +
        '<div class="h-bookhead"><span class="h-bk-n lg j-num">' + ar(b.i + 1) + '</span><div><p class="j-title3"></p>' + (trTitles ? trLine(trBook(b.i)) : '') + '<p class="j-subhead j-secondary">' + esc(plural(b.count, 'hadith')) + ' · ' + arN(b.chapters.length) + ' بابًا · من ' + ar(b.firstN) + ' إلى ' + ar(b.lastN) + '</p></div></div>' +
        '<div class="h-bookbtns"><button class="j-btn j-btn--primary j-btn--md" type="button" data-do="read">' + ic('hadith') + 'اقرأ من البداية</button><button class="j-btn j-btn--secondary j-btn--md" type="button" data-do="filter">' + ic('sliders') + 'هذا الكتاب فقط</button></div>' +
        '<h3 class="j-section-header">الأبواب</h3><ul class="j-list h-chapters">' + b.chapters.map(function (c, k) {
          return '<li><button class="j-row" type="button" data-jump="' + c.first + '"><span class="h-ch-n j-num">' + ar(k + 1) + '</span><span class="j-row__body"><span class="j-row__title">' + esc(c.name) + '</span>' + (trTitles ? trLine(trChapter(c.ci)) : '') + '<span class="j-row__sub">' + esc(plural(c.count, 'hadith')) + ' · من ' + ar(c.first) + '</span></span>' + ic('chevron-right', 'j-row__chev') + '</button></li>';
        }).join('') + '</ul>';
      box.querySelector('.j-title3').textContent = b.name;
      sh.body.scrollTop = 0;
      box.querySelector('.h-tocback').addEventListener('click', function () { showBooks(backFilter); });
      box.querySelector('[data-do="read"]').addEventListener('click', function () { sh.close(); setTimeout(function () { jumpTo(b.firstN, true); }, 80); });
      box.querySelector('[data-do="filter"]').addEventListener('click', function () { sh.close(); view = 'all'; var seg = $('views'); if (seg.jSet) seg.jSet('all'); book = String(b.i); q = ''; search.value = ''; syncClear(); apply(); toast('عرض ' + b.name + ' فقط', 'sliders'); });
      box.querySelector('.h-chapters').addEventListener('click', function (e) { var j = e.target.closest('[data-jump]'); if (!j) return; haptic(); sh.close(); var n = +j.getAttribute('data-jump'); setTimeout(function () { jumpTo(n, true); }, 80); });
    }
    showBooks('');
  }

  function randomSheet() {
    if (!UI || !data) return;
    var box = doc.createElement('div'); box.className = 'h-random'; quietFocus(box);
    box.innerHTML = '<ol class="h-list h-randlist"></ol><div class="h-randbtns"><button class="j-btn j-btn--primary j-btn--block" type="button" data-do="next">' + ic('h-shuffle') + 'حديث آخر</button><button class="j-btn j-btn--gray j-btn--block" type="button" data-do="open">اعرضه في موضعه</button></div>';
    var ol = box.querySelector('ol'), curN = 0;
    function pick() {
      var pool = data.hadiths, h, tries = 0;
      do { h = pool[Math.floor(Math.random() * pool.length)]; tries++; } while ((hidden.has(h[0]) || h[1].length > 900) && tries < 40);
      curN = h[0];
      var needDetails = length === 'normal' || length === 'full';
      (needDetails ? loadBook(h[3]) : Promise.resolve(null)).then(function (all) {
        ol.innerHTML = cardHTML(h, all ? all[h[0]] : null, [], true);
        if (!reduce) { ol.firstChild.classList.add('j-fade'); }
        fillTrWaits(ol);
      });
      streak();
    }
    ol.addEventListener('click', onCardClick); lpBind(ol);  
    var sh = UI.sheet({ title: 'حديث عشوائي', body: box, detents: ['fit'] });
    box.querySelector('[data-do="next"]').addEventListener('click', function () { haptic(); pick(); sh.body.scrollTop = 0; });
    box.querySelector('[data-do="open"]').addEventListener('click', function () { var n = curN; sh.close(); setTimeout(function () { jumpTo(n, true); }, 80); });
    pick();
  }

  $('btn-opts').addEventListener('click', optionsSheet);
  $('btn-toc').addEventListener('click', tocSheet);
  $('btn-random').addEventListener('click', function () { if (view === 'prac' && prac) pRandom(); else randomSheet(); });
  

  var LIBSVG = '<svg class="ji" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round"><path d="M4.5 4h3v16h-3zM9.5 4h3v16h-3z"/><path d="m14.6 5.2 2.9-.8 3.9 15-2.9.8z"/></svg>';
  function moreSheet() {
    if (!UI) return;
    var box = doc.createElement('div'); box.className = 'h-more'; quietFocus(box);
    var V = [['all', 'grid', '\u0627\u0644\u0643\u0644'], ['prac', 'checklist', '\u0639\u0645\u0644\u064a'], ['fav', 'heart', '\u0627\u0644\u0645\u0641\u0636\u0644\u0629'], ['marks', 'bookmark', '\u0627\u0644\u0639\u0644\u0627\u0645\u0627\u062a'], ['hidden', 'eye-slash', '\u0627\u0644\u0645\u062e\u0641\u064a\u0629']];
    function row(attr, icon, label, tail) { return '<li><button class="j-row" type="button" ' + attr + '><span class="j-row__icon">' + icon + '</span><span class="j-row__body"><span class="j-row__title">' + label + '</span></span>' + (tail || '') + '</button></li>'; }
    var lib = window.FawzHadithLib && FawzHadithLib.open;
    box.innerHTML = '<section class="j-section"><ul class="j-list has-icons h-more__views">' + V.map(function (v) { return row('data-view="' + v[0] + '" aria-pressed="' + (view === v[0]) + '"', ic(v[1]), v[2], view === v[0] ? ic('check', 'h-more__on') : ''); }).join('') + '</ul></section>' +
      '<section class="j-section"><ul class="j-list has-icons">' +
      row('data-do="random"', ic('h-shuffle'), '\u062d\u062f\u064a\u062b \u0639\u0634\u0648\u0627\u0626\u064a') +
      (lib ? row('data-do="lib"', LIBSVG, '\u0627\u0644\u0645\u0643\u062a\u0628\u0629') : '') +
      row('data-do="opts"', ic('textformat'), '\u062e\u064a\u0627\u0631\u0627\u062a \u0627\u0644\u0639\u0631\u0636', $('opts-dot').hidden ? '' : '<i class="h-dot h-more__dot" aria-hidden="true"></i>') +
      '</ul></section>';
    var sh = UI.sheet({ title: '\u0627\u0644\u0645\u0632\u064a\u062f', body: box, detents: ['fit'] });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var v = b.getAttribute('data-view'), act = b.getAttribute('data-do');
      haptic();
      if (v) { sh.close(); if (v !== view) setView(v); else scrollToListTop(); return; }
       
      var done = 0; function go() { if (done) return; done = 1; removeEventListener('popstate', go); setTimeout(function () { if (act === 'random') $('btn-random').click(); else if (act === 'lib') FawzHadithLib.open(); else optionsSheet(); }, 30); }
      addEventListener('popstate', go); setTimeout(go, 450); sh.close();
    });
  }
  (function () {
    var mb = $('btn-more'); if (!mb) return;
    mb.addEventListener('click', moreSheet);
    var od = $('opts-dot'), md = $('more-dot');
    function dot() { if (md) md.hidden = od.hidden; }
    if (od && window.MutationObserver) new MutationObserver(dot).observe(od, { attributes: true, attributeFilter: ['hidden'] }); dot();
  })();
  doc.addEventListener('keydown', function (e) {
    if (e.key === '/' && doc.activeElement !== search && !/input|textarea/i.test(doc.activeElement.tagName)) { e.preventDefault(); search.focus(); }
  });

   
   
   
  var metaFailed = false;
   
   
  var pdone = (function () {
    var map = {}, n = 0;
    (function () {
      var s = lsGet('pdone') || '', acc = 0, prev = 0;
      for (var i = 0; i < s.length; i++) {
        var c = s.charCodeAt(i);
        if (c >= 97 && c <= 122) acc = acc * 26 + (c - 97);
        else if (c >= 65 && c <= 90) { prev += acc * 26 + (c - 65); acc = 0; if (prev > 0 && !map[prev]) { map[prev] = 1; n++; } }
        else return;
      }
    })();
    function save() {
      var ns = Object.keys(map).map(Number).sort(function (a, b) { return a - b; }), out = '', prev = 0;
      ns.forEach(function (x) {
        var d = x - prev, digits = []; prev = x;
        do { digits.unshift(d % 26); d = Math.floor(d / 26); } while (d > 0);
        digits.forEach(function (v, i) { out += String.fromCharCode((i === digits.length - 1 ? 65 : 97) + v); });
      });
      lsSet('pdone', out);
    }
    return {
      has: function (x) { return !!map[x]; },
      size: function () { return n; },
      set: function (x, on) { if (!!map[x] === on) return on; if (on) { map[x] = 1; n++; } else { delete map[x]; n--; } save(); return on; }
    };
  })();

  function cachedJSON(url) {
    var saved = window.caches ? caches.open(CACHE).then(function (c) { return c.match(url); }).then(function (hit) { return hit ? hit.json() : null; }).catch(function () { return null; }) : Promise.resolve(null);
    return saved.then(function (json) {
      if (json) { refreshLater(url); return json; }
      var net = fetch(url).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        if (window.caches) { var copy = r.clone(); caches.open(CACHE).then(function (c) { return c.put(url, copy).then(function () { return dropOld(c, url); }); }).catch(function () {}); }
        return r.json();
      });
       
      if (json) { net.catch(function () {}); return json; }
      return net;
    });
  }
  function loadMeta() {
    if (!metaP) metaP = cachedJSON(META_URL).then(function (json) {
      if (!json || !json.h || !json.topics) throw new Error('meta');
      enMeta(json); meta = json; metaFailed = false;  
      json.topics.forEach(function (t) { topicLabel[t[0]] = t[1]; topicOrder.push(t[0]); topicCount[t[0]] = 0; });
      for (var k in json.h) { var tp = json.h[k].tp; if (tp && byNum[k] != null) for (var i = 0; i < tp.length; i++) if (topicCount[tp[i]] != null) topicCount[tp[i]]++; }
      onMeta();
      return meta;
    }).catch(function () { metaP = null; metaFailed = true; if (view === 'prac' && !prac) renderPrac(); return null; });
    return metaP;
  }
  function ensureMetaNorm() {
    if (metaNorm || !meta) return;
    var w = metaWarm && metaWarm.m === meta ? metaWarm : { o: {}, keys: Object.keys(meta.h), at: 0 };
    for (; w.at < w.keys.length; w.at++) { var k = w.keys[w.at]; w.o[k] = metaText(meta.h[k]); }
    metaNorm = w.o; metaWarm = null;
  }
  function metaText(m) { return normalize((m.ta ? m.ta + ' ' : '') + (m.t || '') + ' ' + (m.a || '') + (m.aa ? ' ' + m.aa : ''));     }
  function onMeta() {
    if (view === 'all' && q && !numberQuery(q)) { metaNorm = null; metaWarm = null; apply(true); }  
    else patchTitles();
    if (normReady && !metaNorm) setTimeout(warmMeta, 1500);  
  }
   
  function patchTitles() {
    var i = view === 'prac' ? -1 : topCardIndex(), anchor = i >= 0 ? list.children[i] : null, before = anchor ? anchor.getBoundingClientRect().top : 0;
    var needles = numberQuery(q) ? [] : needlesOf(q);
    Array.prototype.forEach.call(doc.querySelectorAll('.h-card'), function (li) {
      if (li.querySelector('.h-title')) return;
      var mt = meta.h[li.getAttribute('data-n')], body = li.querySelector('.h-body'); if (!mt || !mt.t || !body) return;
      var heading = interfaceHeading(+li.getAttribute('data-n'), mt.t);
      var el = doc.createElement('h2'); el.className = 'h-title' + (reduce ? '' : ' j-fade');
      el.innerHTML = highlight(heading.text, needles); el.lang = heading.lang; el.dir = heading.dir;
      var head = li.querySelector('.h-head');
      if (head) head.insertBefore(el, head.querySelector('.h-state')); else li.insertBefore(el, body);
    });
    if (anchor) { var d = anchor.getBoundingClientRect().top - before; if (d) window.scrollBy(0, d); }
  }
  function loadPrac() {
    if (!pracP) pracP = Promise.all([loadMeta(), cachedJSON(PRAC_URL)]).then(function (r) {
      var json = r[1];
      if (!r[0] || !json || !json.items) throw new Error('practical');
      var items = json.items.filter(function (it) { return it && H(it.n) && it.a; });
      prac = { items: items, byN: {} }; pTopicCount = {};
      items.forEach(function (it) {
        it.i = byNum[it.n]; it.v = (it.v || []).filter(function (v) { return v !== it.n && H(v); }); it.tp = it.tp || []; it.w = +it.w || 1;
        var mt = meta.h[it.n]; enAct(it);  
        it.norm = normalize(it.a + (it.aa ? ' ' + it.aa : '') + ' ' + (mt && mt.t || '') + ' ' + it.tp.map(function (t) { return topicLabel[t] || ''; }).join(' '));
        it.tp.forEach(function (t) { pTopicCount[t] = (pTopicCount[t] || 0) + 1; });
        prac.byN[it.n] = it;
      });
      pracFail = false;
      if (view === 'prac') { pLastKey = null; renderPrac(); }
      return prac;
    }).catch(function () { pracP = null; pracFail = true; if (view === 'prac') renderPrac(); return null; });
    return pracP;
  }

  function panes() {
    renderTrNote();
    var p = view === 'prac';
    $('feed').hidden = p && !!data;
    $('prac').hidden = !p || !data;
    $('pctl').hidden = !p;
    search.placeholder = p ? 'ابحث في الإرشادات العملية' : 'ابحث بكلمة أو برقم الحديث';
    search.setAttribute('aria-label', p ? 'البحث في الإرشادات العملية' : 'البحث في الأحاديث');
    doc.body.classList.toggle('is-prac', p);
  }
  function leavePrac() { if (view === 'prac') pY = scrollY; }
  function pFiltered() { return !!(q || pty || ptp || pdoneOnly); }
  function pKey() { return [q, pty, ptp, psort, pdoneOnly ? 1 : 0].join('|'); }
  function pScrollTop() {
    var barTop = bar.getBoundingClientRect().top + scrollY - nav.getBoundingClientRect().height;
    if (scrollY > barTop) window.scrollTo(0, Math.max(0, barTop));
  }
  function pracApply(keepScroll) {
    chips(); optsDot(); $('resume').textContent = '';
    if (!prac) loadPrac();
     
    if (prac && pLastKey === pKey() && $('p-list').children.length) {
      count(); hero(); window.scrollTo(0, pY); requestAnimationFrame(updateScroll); return;
    }
    renderPrac();
    if (!keepScroll) pScrollTop();
    requestAnimationFrame(updateScroll);
  }
  function pracMatches() {
    var num = numberQuery(q), needles = num ? [] : needlesOf(q);
    var out = prac.items.filter(function (it) {
      if (pty && it.ty !== pty) return false;
      if (ptp && it.tp.indexOf(ptp) < 0) return false;
      if (pdoneOnly && !pdone.has(it.n)) return false;
      if (num) return it.n === num || it.v.indexOf(num) >= 0;
      for (var i = 0; i < needles.length; i++) if (it.norm.indexOf(needles[i]) < 0) return false;
      return true;
    });
    out.sort(psort === 'w' ? function (a, b) { return b.w - a.w || a.i - b.i; } : function (a, b) { return a.i - b.i; });
    return out;
  }
  function pSkeleton() {
    var s = '';
    for (var i = 0; i < 4; i++) s += '<li class="p-card p-skelcard" aria-hidden="true"><div class="p-top"><span class="j-skel" style="width:76px;height:24px;border-radius:12px"></span><span class="j-skel" style="width:64px;height:20px;border-radius:10px"></span></div><span class="j-skel" style="width:' + [72, 54, 80, 60][i] + '%;height:22px;margin:14px 0 6px"></span><div class="p-acts"><span class="j-skel" style="width:92px;height:34px;border-radius:17px"></span></div></li>';
    return s;
  }
  function renderPrac() {
    var ol = $('p-list'), em = $('p-empty');
    sortLabel(); pChips();
    if (!prac) {
      phi = 0; pm = []; $('p-sentinel').hidden = true; count();
      if (pracFail) {
        $('p-hero').textContent = ''; ol.textContent = ''; em.hidden = false;
        em.className = 'j-empty j-empty--error';
        em.innerHTML = '<div class="j-empty__icon">' + ic('wifi-off') + '</div><p class="j-empty__title">تعذّر تحميل الإرشادات</p><p class="j-empty__text">تحقق من الاتصال بالإنترنت ثم حاول مرة أخرى.</p><button class="j-btn j-btn--secondary j-btn--md" type="button">إعادة المحاولة</button>';
        em.querySelector('button').addEventListener('click', function () { pracFail = false; metaFailed = false; renderPrac(); loadPrac(); });
      } else {
        em.hidden = true;
        $('p-hero').innerHTML = '<div class="p-hero p-hero--skel" aria-hidden="true"><span class="j-skel" style="width:30%;height:14px"></span><span class="j-skel" style="width:70%;height:26px;margin-top:14px"></span><span class="j-skel" style="width:44%;height:12px;margin-top:10px"></span></div>';
        ol.innerHTML = pSkeleton();
      }
      return;
    }
    pLastKey = pKey();
    pm = pracMatches(); phi = 0; ol.textContent = '';
    hero(); count();
    if (!pm.length) pEmpty(); else em.hidden = true;
    pMore(true);
  }
  function pEmpty() {
    var em = $('p-empty'), icon, title, text, btn, act;
    if (pdoneOnly && !q && !pty && !ptp) { icon = 'check-circle'; title = 'لم تسجّل شيئًا بعد'; text = 'اضغط «طبّقتها» على أي إرشاد عملت به ليظهر هنا، فتراجع ما ثبّتّه من السنن.'; btn = 'كل الإرشادات'; act = function () { pdoneOnly = false; apply(); }; }
    else { icon = 'search'; title = 'لا إرشادات مطابقة'; text = q ? '' : 'لا يوجد ما يطابق هذه التصفية. جرّب موضوعًا آخر.'; btn = 'مسح البحث والتصفية'; act = function () { q = ''; search.value = ''; syncClear(); pty = ''; ptp = ''; pdoneOnly = false; var ps = $('p-type'); if (ps.jSet) ps.jSet(''); apply(); }; }
    em.className = 'j-empty'; em.hidden = false;
    em.innerHTML = '<div class="j-empty__icon">' + ic(icon) + '</div><p class="j-empty__title"></p><p class="j-empty__text"></p><button class="j-btn j-btn--secondary j-btn--md" type="button"></button>';
    em.querySelector('.j-empty__title').textContent = title;
    var message = em.querySelector('.j-empty__text');
    if (q) {
       
      var term = doc.createElement('bdi');
      term.setAttribute('translate', 'no'); term.textContent = q;
      message.append('لم نجد', ' «', term, '» ', 'في الإرشادات. جرّب كلمة أخرى، أو ابحث في «الكل».');
    } else message.textContent = text;
    var b = em.querySelector('button'); b.textContent = btn; b.addEventListener('click', function () { haptic(); act(); });
  }
  function pMore(first) {
    if (!prac || phi >= pm.length) { $('p-sentinel').hidden = true; return; }
    var slice = pm.slice(phi, phi + 24), needles = numberQuery(q) ? [] : needlesOf(q);
    var tpl = doc.createElement('template');
    tpl.innerHTML = slice.map(function (it, k) { return pcardHTML(it, needles, false, first && !reduce && k < 6 ? k + 1 : 0); }).join('');
    $('p-list').appendChild(tpl.content); phi += slice.length;
    if (trE) fillTrWaits($('p-list'));
    $('p-sentinel').hidden = phi >= pm.length;
    requestAnimationFrame(pCheck);
  }
  function pCheck() { if (view === 'prac' && prac && phi < pm.length && $('p-sentinel').getBoundingClientRect().top < innerHeight + 1400) pMore(); }
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) pCheck(); }); }, { rootMargin: '1400px 0px 1400px 0px' }).observe($('p-sentinel'));

  function typeLabel(it) { return it.ty === 'avoid' ? 'منهي عنه' : 'مأمور به'; }
  function pcardHTML(it, needles, inSheet, rise) {
    var n = it.n, done = pdone.has(n), open = inSheet || !!pOpen[n], isAvoid = it.ty === 'avoid', isFav = fav.has(n);
    var s = '<li class="p-card ' + (isAvoid ? 'is-avoid' : 'is-do') + (done ? ' is-done' : '') + (open ? ' is-open' : '') + (inSheet ? ' in-sheet' : '') + (rise ? ' j-rise' : '') + '" data-p="' + n + '"' + (inSheet ? '' : ' id="p' + n + '"') + (rise ? ' style="--d:' + (rise - 1) + '"' : '') + '>';
    s += '<div class="p-top"><span class="p-badge">' + ic(isAvoid ? 'h-avoid' : 'h-do') + '<span>' + typeLabel(it) + '</span></span>';
    if (it.w >= 3 && (psort === 'book' || inSheet)) s += '<span class="p-key" role="img" aria-label="من أهم الإرشادات" title="من أهم الإرشادات">' + ic('h-star-fill') + '</span>';
    s += '<span class="p-tps">' + it.tp.slice(0, 2).map(function (t) { return topicLabel[t] ? '<button type="button" class="p-tp' + (t === ptp ? ' is-on' : '') + '" data-ptopic="' + t + '" aria-label="تصفية: ' + esc(topicLabel[t]) + '">' + esc(topicLabel[t]) + '</button>' : ''; }).join('') + '</span></div>';
    var id = (inSheet ? 'ps' : 'pd') + n;
    s += inSheet ? '<div class="p-main"><span class="p-action">' + highlight(it.a, needles) + '</span></div>'
      : '<button class="p-main" type="button" data-pact="toggle" aria-expanded="' + open + '" aria-controls="' + id + '"><span class="p-action">' + highlight(it.a, needles) + '</span>' + ic('chevron-down', 'p-chev') + '</button>';
    s += '<div class="p-detail" id="' + id + '"><div class="p-detail__in">' + (open ? pdetailHTML(it, needles) : '') + '</div></div>';
    s += '<div class="p-acts"><button class="p-done" type="button" data-pact="done" aria-pressed="' + done + '">' + ic(done ? 'check-circle-fill' : 'check-circle') + '<span>طبّقتها</span></button><span class="j-spacer"></span>';
    if (it.v.length && !open) s += '<span class="p-vc">' + esc(plural(it.v.length + 1, 'riwaya')) + '</span>';
    s += '<button class="h-ib h-fav" type="button" data-pact="fav" aria-pressed="' + isFav + '" aria-label="المفضلة">' + ic(isFav ? 'h-heart-fill' : 'heart') + '</button>';
    s += '<button class="h-ib" type="button" data-pact="share" aria-label="مشاركة">' + ic('share') + '</button></div></li>';
    return s;
  }
  function pdetailHTML(it, needles) {
    var h = H(it.n), mt = meta && meta.h[it.n], gName = data.grades[h[2]] || '', long = h[1].length > 520, s = '';
    if (mt && mt.t) s += '<p class="p-ttl">' + highlight(mt.t, needles) + '</p>';
    s += '<blockquote class="p-quote' + (long ? ' is-long' : '') + '"><p class="h-text" lang="ar" dir="rtl" translate="no" data-no-i18n data-keep-digits>' + highlight(h[1], needles) + '</p></blockquote>';
    s += citationHTML(it.n);
    if (long) s += '<button class="h-readmore p-more" type="button" data-pact="more" aria-expanded="false">النص كاملًا</button>';
    if (trE) s += trHTML(h, needles, !long);  
    s += '<div class="p-src">' + (gName ? '<span class="h-grade g-' + gradeClass(gName) + '">' + esc(gName) + '</span>' : '') + '<span class="p-crumb">' + esc(stripNum(data.books[h[3]])) + '</span>' +
      '<button class="p-open" type="button" data-pact="open" data-n="' + it.n + '" aria-label="فتح الحديث رقم ' + it.n + ' في موضعه">الحديث ' + ar(it.n) + ic('chevron-right', 'ji-dir') + '</button></div>';
    if (it.v.length) {
      s += '<button class="p-vbtn" type="button" data-pact="vars" aria-expanded="false"><span>وروايات أخرى (' + ar(it.v.length) + ')</span>' + ic('chevron-down', 'p-chev') + '</button>';
      s += '<div class="p-vars"><div class="p-vars__in"><ul class="j-list p-vlist">' + it.v.map(function (v) {
        var hv = H(v);
        return '<li><button class="j-row" type="button" data-pact="go" data-n="' + v + '"><span class="h-num j-num">' + ar(v) + '</span><span class="j-row__body"><span class="j-row__title p-vtxt">' + esc(lead(hv[1])) + '</span><span class="j-row__sub">' + esc((data.grades[hv[2]] ? data.grades[hv[2]] + ' · ' : '') + stripNum(data.books[hv[3]])) + '</span></span>' + ic('chevron-right', 'j-row__chev') + '</button></li>';
      }).join('') + '</ul></div></div>';
    }
    return s;
  }
  function lead(text) { var t = veryShort(text); return t.length > 150 ? t.slice(0, 150).replace(/\s+\S*$/, '') + '…' : t; }

  function onPracClick(e, sheet) {
    var tb = e.target.closest('[data-ptopic]');
    if (tb) { e.preventDefault(); if (sheet) sheet.close(); setPTopic(tb.getAttribute('data-ptopic'), true); return; }
    var b = e.target.closest('[data-pact]'); if (!b) return;
    var li = b.closest('[data-p]'); if (!li || !prac) return;
    e.preventDefault();
    var n = +li.getAttribute('data-p'), it = prac.byN[n], act = b.getAttribute('data-pact');
    if (!it) return;
    if (act === 'toggle') pToggle(li, it);
    else if (act === 'done') pDone(n);
    else if (act === 'fav') toggleFav(n);
    else if (act === 'share') pShare(it);
    else if (act === 'more') {
      var qd = li.querySelector('.p-quote'), o = !qd.classList.contains('is-open');
      qd.classList.toggle('is-open', o); b.textContent = o ? 'عرض أقل' : 'النص كاملًا'; b.setAttribute('aria-expanded', String(o));
    } else if (act === 'vars') {
      var box = li.querySelector('.p-vars'), o2 = !box.classList.contains('is-open');
      box.classList.toggle('is-open', o2); b.setAttribute('aria-expanded', String(o2)); haptic();
    } else if (act === 'open' || act === 'go') {
      var to = +b.getAttribute('data-n'); haptic();
      if (sheet) { sheet.close(); setTimeout(function () { jumpTo(to, true); }, 80); } else jumpTo(to, true);
    }
  }
  $('p-list').addEventListener('click', function (e) { onPracClick(e, null); });
  function pToggle(li, it) {
    var open = !li.classList.contains('is-open'), inner = li.querySelector('.p-detail__in');
    pOpen[it.n] = open;
    if (open && !inner.firstChild) { inner.innerHTML = pdetailHTML(it, numberQuery(q) ? [] : needlesOf(q)); fillTrWaits(inner); }
    void inner.offsetHeight;
    li.classList.toggle('is-open', open);
    li.querySelector('.p-main').setAttribute('aria-expanded', String(open));
    var vc = li.querySelector('.p-vc'); if (vc) vc.hidden = open;
    haptic();
    if (open) { setRead(it.n, true); streak(); }
    else if (li.getBoundingClientRect().top < stickyBottom()) window.scrollBy(0, li.getBoundingClientRect().top - stickyBottom() - 12);
  }
  function pDone(n) {
    var on = pdone.set(n, !pdone.has(n)); if (on === null) return; haptic(); streak();
    Array.prototype.forEach.call(doc.querySelectorAll('.p-card[data-p="' + n + '"]'), function (li) {
      li.classList.toggle('is-done', on);
      var b = li.querySelector('[data-pact="done"]'); if (!b) return;
      b.setAttribute('aria-pressed', String(on)); b.innerHTML = ic(on ? 'check-circle-fill' : 'check-circle') + '<span>طبّقتها</span>';
      if (on && !reduce) { b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop'); }
    });
    if (pdoneOnly) {
      pLastKey = null;
      if (view === 'prac') {
        var shown = phi;
        renderPrac();
        while (phi < shown && phi < pm.length) pMore();
      }
    }
    heroSync();
    if (on) toast('بارك الله فيك', 'check-circle');
  }
  function pShare(it) {
    streak();
    var payload = { title: it.a, text: it.a + '\n\n' + plainText(it.n), url: linkOf(it.n) };
    if (navigator.share) navigator.share(payload).catch(function (e) { if (e.name !== 'AbortError') toast(UIEN ? 'Could not share' : 'تعذّرت المشاركة', 'warning'); });
    else clip(payload.text + '\n' + payload.url).then(function () { toast('نُسخ الإرشاد مع الحديث', 'share'); }, function () { toast(UIEN ? 'Could not copy' : 'تعذّر النسخ', 'warning'); });
  }

   
  function pChips() {
    var box = $('p-topics');
    if (!prac && pracFail) { box.textContent = ''; box._built = false; return; }
    if (!prac) { if (!box.querySelector('.j-skel')) box.innerHTML = [64, 90, 72, 84, 70].map(function (w) { return '<span class="j-skel" style="flex:none;width:' + w + 'px;height:32px;border-radius:16px"></span>'; }).join(''); return; }
    if (!box._built) {
      box._built = true;
      var ts = topicOrder.filter(function (t) { return pTopicCount[t]; }).sort(function (a, b) { return pTopicCount[b] - pTopicCount[a]; });
      box.innerHTML = '<button class="j-chip" type="button" data-pt="">كل المواضيع</button>' + ts.map(function (t) { return '<button class="j-chip" type="button" data-pt="' + t + '">' + esc(topicLabel[t]) + '<span class="p-chipn">' + arN(pTopicCount[t]) + '</span></button>'; }).join('');
    }
    Array.prototype.forEach.call(box.children, function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-pt') === ptp)); });
  }
  function setPTopic(t, fromCard) {
    ptp = fromCard && t === ptp ? '' : t; haptic();
    renderPrac(); pScrollTop();
    var box = $('p-topics'), c = box.querySelector('[data-pt="' + ptp + '"]');
    if (c) { var br = box.getBoundingClientRect(), cr = c.getBoundingClientRect(); box.scrollBy({ left: (cr.left + cr.width / 2) - (br.left + br.width / 2), behavior: reduce ? 'auto' : 'smooth' }); }
    requestAnimationFrame(updateScroll);
  }
  $('p-topics').addEventListener('click', function (e) { var c = e.target.closest('[data-pt]'); if (c) setPTopic(c.getAttribute('data-pt'), false); });
  $('p-type').addEventListener('change', function (e) { pty = (e.detail && e.detail.value) || ''; haptic(); renderPrac(); pScrollTop(); requestAnimationFrame(updateScroll); });
  if (!UI) Array.prototype.forEach.call($('p-type').children, function (b) { b.addEventListener('click', function () { pty = b.getAttribute('data-value'); Array.prototype.forEach.call($('p-type').children, function (x) { x.setAttribute('aria-checked', String(x === b)); }); renderPrac(); }); });
  function sortLabel() { $('p-sort-l').textContent = psort === 'w' ? 'الأهم أولًا' : 'ترتيب الكتاب'; }
  $('p-sort').addEventListener('click', function () {
    if (!UI) { psort = psort === 'w' ? 'book' : 'w'; lsSet('psort', psort === 'book' ? 'book' : ''); renderPrac(); return; }
    UI.pick({ title: 'ترتيب الإرشادات', value: psort, detents: ['fit'], options: [
      { value: 'w', label: 'الأهم أولًا', sub: 'الإرشادات الأساسية والأوسع أثرًا في البداية' },
      { value: 'book', label: 'ترتيب الكتاب', sub: 'كما وردت في أبواب الجامع الكامل' }
    ] }).then(function (v) { if (!v || v === psort) return; psort = v; lsSet('psort', v === 'book' ? 'book' : ''); renderPrac(); pScrollTop(); });
  });

   
  function dailyItem() {
    var pool = prac.items.filter(function (it) { return it.w >= 3; }); if (!pool.length) pool = prac.items;
    var d = new Date(), day = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5);
    return pool[(day * 7919) % pool.length];
  }
  function hero() {
    var box = $('p-hero');
    if (!prac || pFiltered()) { box.textContent = ''; return; }
    var it = dailyItem(), mt = meta && meta.h[it.n];
    box.innerHTML = '<section class="p-hero' + (heroShown || reduce ? '' : ' j-rise') + '" aria-label="إرشاد اليوم">' +
      '<svg class="p-hero__orn" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4 61 27 86 22 79 46 96 61 72 69 72 94 50 82 28 94 28 69 4 61 21 46 14 22 39 27Z"/><circle cx="50" cy="50" r="17"/></svg>' +
      '<p class="p-hero__eyebrow">' + ic('sparkles') + '<span>إرشاد اليوم</span></p>' +
      '<p class="p-hero__action"></p><p class="p-hero__sub"></p>' +
      '<div class="p-hero__btns"><button class="p-hero__btn is-primary" type="button" data-hact="read">' + ic('hadith') + 'اقرأ الحديث</button><button class="p-hero__btn" type="button" data-hact="done"></button></div>' +
      '<div class="p-hero__prog"><div class="p-hero__bar" aria-hidden="true"><i></i></div><button class="p-hero__count" type="button" data-hact="mine"></button></div></section>';
    heroShown = true;
    box.querySelector('.p-hero__action').textContent = it.a;
    var hd = mt && mt.t ? interfaceHeading(it.n, mt.t) : null; if (hd && hd.lang === 'ar' && uiCode !== 'ar') hd = null;  
    box.querySelector('.p-hero__sub').textContent = [hd && hd.text, it.tp[0] && topicLabel[it.tp[0]]].filter(Boolean).join(' · ');
    box.firstChild.setAttribute('data-p', it.n);
    heroSync();
  }
  function heroSync() {
    var h = $('p-hero').firstChild; if (!h || !h.getAttribute || !h.getAttribute('data-p') || !prac) return;
    var n = +h.getAttribute('data-p'), on = pdone.has(n), total = prac.items.length, mine = 0;
    prac.items.forEach(function (it) { if (pdone.has(it.n)) mine++; });
    var b = h.querySelector('[data-hact="done"]');
    b.setAttribute('aria-pressed', String(on)); b.innerHTML = ic(on ? 'check-circle-fill' : 'check-circle') + 'طبّقتها';
    h.querySelector('.p-hero__bar i').style.setProperty('--p', total ? Math.max(mine ? 0.015 : 0, mine / total).toFixed(4) : 0);
    var c = h.querySelector('[data-hact="mine"]');
    c.innerHTML = mine ? 'طبّقت ' + arN(mine) + ' من ' + arN(total) + ' ' + ic('chevron-right', 'ji-dir') : arN(total) + ' إرشادًا عمليًا من السنة';
    c.disabled = !mine;
  }
  $('p-hero').addEventListener('click', function (e) {
    var b = e.target.closest('[data-hact]'); if (!b || !prac) return;
    var n = +$('p-hero').firstChild.getAttribute('data-p'), act = b.getAttribute('data-hact');
    haptic();
    if (act === 'read') pSheet(prac.byN[n], 'إرشاد اليوم');
    else if (act === 'done') pDone(n);
    else if (act === 'mine') { pdoneOnly = true; apply(); }
  });
  function pSheet(it, title, next) {
    if (!UI || !it) return;
    var box = doc.createElement('div'); box.className = 'p-sheet'; quietFocus(box);
    var ol = doc.createElement('ol'); ol.className = 'p-list'; box.appendChild(ol);
    var sh;
    function draw(x) { ol.innerHTML = pcardHTML(x, [], true); if (!reduce) ol.firstChild.classList.add('j-fade'); fillTrWaits(ol); setRead(x.n, true); }
    if (next) {
      var b = doc.createElement('button'); b.type = 'button'; b.className = 'j-btn j-btn--secondary j-btn--block p-sheetnext';
      b.innerHTML = ic('h-shuffle') + 'إرشاد آخر';
      b.addEventListener('click', function () { haptic(); draw(next()); sh.body.scrollTop = 0; });
      box.appendChild(b);
    }
    ol.addEventListener('click', function (e) { onPracClick(e, sh); });
    sh = UI.sheet({ title: title, body: box, detents: ['large'] });
    draw(it); streak();
  }
  function pRandom() {
    function pick() { var pool = pm.length ? pm : prac.items; return pool[Math.floor(Math.random() * pool.length)]; }
    pSheet(pick(), 'إرشاد عشوائي', pick);
  }

   
   
   
  var CACHE = 'jawna-hadith-v1', URL_ALL = '/hadith/data/hadiths.json?v=4a1dcf3bfc79', KEY_ALL = DATA + 'hadiths.json', VER_K = 'jawna-hadith-ver2', started = false, waits = [2000, 4000, 8000, 15000, 30000], attempt = 0, retryTimer = null;
   
   
  var trGate = null;
  if (TR) {
    var trFirst = TR.lang();
    if (trFirst) trGate = Promise.race([trSet(trFirst), new Promise(function (ok) { setTimeout(ok, 1500); })]);
    TR.on(function (code) { renderTrNote(); prepareTrNote().then(renderTrNote); trSet(code); });
    if (trNoteWanted()) {
      var noteGate = prepareTrNote();
      trGate = trGate ? Promise.all([trGate, noteGate]) : noteGate;
    }
  }
  function applyInterfaceTitles(j) {
    if (!j || !j.books) return;
    uiT = j; enHead(); if (started && data) enLate();
  }
  if (UIEN) {
    uiJ = fetch(UIT_URL).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    var uiP = uiJ.then(applyInterfaceTitles, function () {});
    var uiG = Promise.race([uiP, new Promise(function (ok) { setTimeout(ok, 2500); })]);
    trGate = trGate ? Promise.all([trGate, uiG]) : uiG;
  } else if (uiCode !== 'ar' && TR) {
    uiCatalog = TR.entry(uiCode).then(function (e) {
      var hasT = !!(e && e.items && e.items.hadith && e.items.hadith.titles);
      if (!hasT && !ACT_URL[uiCode]) return;
      uiDir = (e ? e.dir === 'rtl' : /^(ur|fa|ps)$/.test(uiCode)) ? 'rtl' : 'ltr';
      var actP = ACT_URL[uiCode] ? fetch(ACT_URL[uiCode]).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }) : null;
       
      return Promise.all([hasT ? TR.titles(e) : {books: [], chapters: []}, actP]).then(function (r) {
         
        var j = r[0]; if (j) applyInterfaceTitles({books:j.books, chapters:j.chapters, a:r[1] || undefined});
      });
    }).catch(function () {});
  }
  function start(json) {
    if (started || start.waiting) return;
    if (trGate) { start.waiting = true; trGate.then(function () { start.waiting = false; trGate = null; start(json); }); return; }
    started = true;
    var pre = json.__rd; delete json.__rd;  
    data = json; enData();  
     
     
    var printCorrections = {};
    data.hadiths.forEach(function (h, i) {
      var fix = printCorrections[h[0]];
      if (pre) {
        byNum[h[0]] = i; var o = pre[h[0]], raw = o !== undefined ? o : h[1];
        if (o !== undefined) originalByNumber[h[0]] = o; else delete originalByNumber[h[0]];
        if (!fix || raw !== fix[0]) return;
        h[1] = raw;  
      }
      if (fix && h[1] === fix[0]) h[1] = h[1].replace(fix[1], fix[2]);
      prepareReaderText(h); byNum[h[0]] = i;
    });
     
    var map = {};
    books = data.books.map(function (name, i) { var b = { i: i, name: stripNum(name), count: 0, chapters: [], firstN: 0, lastN: 0 }; b.norm = normalize(b.name + (data.booksAr ? ' ' + stripNum(data.booksAr[i]) : '')); return b; });  
    data.hadiths.forEach(function (h) {
      var b = books[h[3]]; if (!b) return;
      if (!b.count) b.firstN = h[0]; b.count++; b.lastN = h[0];
      var key = h[3] + ':' + h[4], c = map[key];
      if (!c) { c = map[key] = { name: stripNum(data.chapters[h[4]]) || b.name, count: 0, first: h[0], ci: h[4] }; c.norm = normalize(c.name + (data.chaptersAr ? ' ' + stripNum(data.chaptersAr[h[4]]) : '')); b.chapters.push(c); }
      c.count++;
    });
    books = books.filter(function (b) { return b.count > 0; });
    if (snapWaitMeta && !meta) { var fin = function () { if (fin.d) return; fin.d = 1; startDraw(); }; loadMeta().then(fin, fin); setTimeout(fin, 2500); return; }
    startDraw();
  }
  

  function resumeSeed() {
    try {
      if (sessionStorage.getItem('jawna.hadith.ui')) return;
      if (!last || !H(last) || last <= data.hadiths[0][0]) return;
      sessionStorage.setItem('jawna.hadith.ui', JSON.stringify({ v: 'all', q: '', g: '', b: '', tp: '', n: last, off: Math.round(nav.getBoundingClientRect().height + bar.offsetHeight + 12), y: 1, fzr: 1 }));
    } catch (_) {}
  }
  function startDraw() {
    openPendingPicture();
    renderTrNote();
    var skel = $('loading'); $('error').hidden = true;  
    subtitle();
    var hashN = /^#\d+$/.test(location.hash) ? Number(location.hash.slice(1)) : 0;
    if (hashN && H(hashN)) { skel.hidden = true; jumpTo(hashN, true); }
    else if ((resumeSeed(), !restore())) {
      skel.keepTill = 1; matches = computeMatches(); count(); chips(); optsDot(); resumeCard();
       
       
      renderFrom(0, updateScroll, list.hasAttribute('data-tr-preview') && !filtered() ? STEP : PAGE);
    }
    if (!skel.keepTill) skel.hidden = true; else setTimeout(function () { skel.hidden = true; }, 6000);
    setTimeout(queueNorm, 1500);
     
    setTimeout(function () { loadMeta().then(function (m) { if (m) setTimeout(loadPrac, 400); }); }, 350);
    if (snapOn && !snapKeep) snapDrop();
    setTimeout(snapSave, 3000); window.addEventListener('pagehide', function () { try { snapSave(); } catch (_) {} });    
  }
   
  var sourceDatabase;
  function corpusDatabase() {
    if (!sourceDatabase) sourceDatabase = new Promise(function (resolve, reject) {
      var request = indexedDB.open('jawna-hadith-source', 1);
      request.onupgradeneeded = function () { request.result.createObjectStore('sources'); };
      request.onsuccess = function () {
        var db = request.result;
        db.onversionchange = function () { db.close(); sourceDatabase = null; };
        resolve(db);
      };
      request.onerror = function () { reject(request.error); };
      request.onblocked = function () { reject(new Error('Hadith storage busy')); };
    }).catch(function (error) { sourceDatabase = null; throw error; });
    return sourceDatabase;
  }
  

  var WORKER_URL = '/hadith/corpus-worker.js?v=500aeeedc9e0';
  function parseCorpus(bytes) {
    return new Promise(function (resolve, reject) {
      var w, settled = false, timer;
      function fin(fn, v) { if (settled) return; settled = true; clearTimeout(timer); try { w && w.terminate(); } catch (_) {} fn(v); }
      function local() { try { fin(resolve, parseCorpusMain(bytes)); } catch (x) { fin(reject, x); } }
      try {
        if (!window.Worker) return local();
        w = new Worker(WORKER_URL);
        w.onmessage = function (e) { var d = e.data || {}; if (d.j) fin(resolve, d.j); else fin(reject, new Error(d.e || 'Invalid Hadith corpus')); };
        w.onerror = function (ev) { try { ev.preventDefault(); } catch (_) {} local(); };
        timer = setTimeout(local, 20000);
        w.postMessage(bytes);
      } catch (_) { local(); }
    });
  }
  function parseCorpusMain(bytes) {
    var json = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(bytes));
    if (!json || !Array.isArray(json.hadiths) || !json.hadiths.length ||
        !Array.isArray(json.books) || !Array.isArray(json.chapters) || !Array.isArray(json.grades)) throw new Error('Invalid Hadith corpus');
    return json;
  }
  function persistCorpus(bytes) {
    return corpusDatabase().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction('sources', 'readwrite');
        tx.objectStore('sources').put(bytes, KEY_ALL);
        tx.oncomplete = resolve;
        tx.onabort = function () { reject(tx.error); };
      });
    }).catch(function () {
      if (!window.caches) throw new Error('Offline storage unavailable');
      return caches.open(CACHE).then(function (cache) {
        return cache.put(KEY_ALL, new Response(bytes, {headers:{'Content-Type':'application/json'}}));
      });
    });
  }
  function existingCorpus() {
    return corpusDatabase().then(function (db) {
      return new Promise(function (resolve, reject) {
        var r = db.transaction('sources').objectStore('sources').get(KEY_ALL);
        r.onsuccess = function () { resolve(r.result); };
        r.onerror = function () { reject(r.error); };
      });
    }).then(function (bytes) { return bytes ? parseCorpus(bytes) : null; }).catch(function () { return null; }).then(function (saved) {
      if (saved || !window.caches) return saved;
      return caches.open(CACHE).then(function (cache) { return cache.match(KEY_ALL); }).then(function (hit) {
        return hit ? hit.arrayBuffer() : null;
      }).then(function (bytes) {
        if (!bytes) return null;
        return parseCorpus(bytes).then(function (json) { persistCorpus(bytes).catch(function () {}); return json; });
      }).catch(function () { return null; });
    });
  }
  function downloadCorpus() {
    var isNew = true;
    return (window.FawzFresh ? FawzFresh(KEY_ALL, URL_ALL.split('?v=')[1]) : Promise.resolve(true)).then(function (ok) { isNew = ok; return fetch(URL_ALL); }).then(function (response) {  
      if (!response.ok) throw new Error('Hadith request ' + response.status);
      return response.arrayBuffer();
    }).then(function (bytes) {
      return parseCorpus(bytes).then(function (json) {
        persistCorpus(bytes).then(function () { if (isNew) try { localStorage.setItem(VER_K, URL_ALL); } catch (_) {} }).catch(function () {});
        return json;
      });
    });
  }
  function network() {
    clearTimeout(retryTimer);
    return downloadCorpus().then(function (json) { start(json); }, function () {
      if (started) return;
      $('loading').hidden = true; $('error').hidden = false; $('bottom-sentinel').hidden = true;  
      retryTimer = setTimeout(network, waits[Math.min(attempt++, waits.length - 1)]);
    });
  }
  if (!trFirst) {
    if (list.hasAttribute('data-tr-preview')) { snapDrop(); root.classList.remove('h-has-tr'); $('loading').hidden = false; }
    headPreview();
  }
  $('retry').addEventListener('click', function () { attempt = 0; $('error').hidden = true; $('loading').hidden = false; network(); });
  existingCorpus()
    .then(function (saved) { if (saved && saved.hadiths) { start(saved); if (lsVer() !== URL_ALL) setTimeout(function () { downloadCorpus().catch(function () {}); }, 6000); } else network(); });

   
  var SNAP_KEY = 'jawna-hadith-snap-print35-narrators', snapStore = null;  
  function snapDrop() { snapOn = false; snapKeep = false; list.removeAttribute('data-snap'); list.removeAttribute('data-tr-preview'); list.textContent = ''; }
  function snapCards(idx) {
    var needDetails = length === 'normal' || length === 'full', needles = numberQuery(q) ? [] : needlesOf(q), keep = expanded, html = '', k = 0, i = idx;
    expanded = {};
    try {
      for (; i < matches.length && k < 6 && html.length < 60000; i++, k++) {
        var h = matches[i], info = null;
        if (needDetails) { var bd = bookDone[Math.max(h[3], 0)]; if (!bd) break; info = bd[h[0]]; }
        html += cardHTML(h, info, needles);
      }
    } finally { expanded = keep; }
    return k ? { html: html, up: idx > 0, down: i < matches.length } : null;
  }
  function snapResume() {
    if (!last || !H(last) || filtered() || (view !== 'all' && view !== 'marks') || (view === 'all' && last <= data.hadiths[0][0])) return '';
    var h = H(last);
    return '<div class="h-resume j-card"><button class="h-resume__main" type="button"><span class="h-resume__icon">' + ic('bookmark-fill') + '</span><span class="h-resume__body"><span class="h-resume__eyebrow">' + (view === 'marks' ? 'آخر قراءة' : 'تابع من حيث توقفت') + '</span><span class="h-resume__title">' + esc('الحديث ' + ar(last)) + '</span><span class="h-resume__sub">' + esc(stripNum(data.books[h[3]]) + ' · ' + stripNum(data.chapters[h[4]])) + '</span></span>' + ic('chevron-right', 'j-row__chev') + '</button>' +
      (view === 'all' ? '<button class="j-icon-btn j-icon-btn--filled h-resume__x" type="button" aria-label="إخفاء">' + ic('xmark') + '</button>' : '') + '</div>';
  }
  function snapSave() {
    if (!data || snapOn || view === 'prac' || topic !== '') return;
    try {
      if (!snapStore) { try { snapStore = JSON.parse(localStorage.getItem(SNAP_KEY)); } catch (_) {} if (!snapStore || snapStore.v !== 1 || !snapStore.slots) snapStore = { v: 1, slots: {} }; }
      var env = [lsGet('opt') || '', lsGet('hide') || '', lsGet('length') || '', lsGet('fs') || '', uiCode, TR ? TR.lang() || '' : ''].join('|');
      var cnt = $('count').hidden ? '' : $('count').textContent, sub = $('sub').textContent;
      var top = view === 'all' && matches[0] ? displayBook(matches[0][3]) : viewName(view);
      var mk = function (idx, title, resume) { var c = snapCards(idx); if (!c) return null; c.env = env; c.fs = FS[fsIdx] + 'px'; c.tr = !!trE; c.sub = sub; c.count = cnt; c.title = title; c.resume = resume; return c; };
      var n = topN && scrollY ? topN : 0, key = [view, q, grade, book, n].join('|'), dk = 'all||||0', slots = {};
      var cur = n ? mk(indexAtOrAfter(n), $('nav-title').textContent, '') : mk(0, top, snapResume());
      if (cur) slots[key] = cur;
      if (key !== dk) {
        if (view === 'all' && !filtered()) { var c0 = mk(0, top, snapResume()); if (c0) slots[dk] = c0; }
        else if (snapStore.slots[dk] && snapStore.slots[dk].env === env) slots[dk] = snapStore.slots[dk];
      }
      snapStore.slots = slots;
      localStorage.setItem(SNAP_KEY, JSON.stringify(snapStore));
    } catch (_) { try { localStorage.removeItem(SNAP_KEY); } catch (_) {} snapStore = null; }
  }
   
   
  function previewFocus() {
    var b = doc.activeElement;
    var row = b && list.contains(b) && b.matches('.h-readmore, .h-tr__more') && b.closest('.h-card');
    return row && +row.dataset.n;
  }
  

  var dictLate = false, dictWait = 0;
  function headPreview() {
    if (trNoteWanted() || started || data || /^#\d+$/.test(location.hash)) return;
    if (uiCode !== 'ar' && !dictLate && S && S.i18nOk && !S.i18nOk()) {
      if (!dictWait) { dictWait = setTimeout(function () { dictLate = true; headPreview(); }, 4000); window.addEventListener('jawna:i18n-ready', function () { clearTimeout(dictWait); dictLate = true; headPreview(); }, { once: true }); }
      return;
    }
    if (snapOn && !(trE && list.dataset.trPreview === trE.code)) return;
    try { if (sessionStorage.getItem('jawna.hadith.ui')) return; } catch (_) {}
    if ((length !== 'short' && length !== 'tiny') || opts.hr || view !== 'all' || filtered()) return;
    if (trE && last > 1) return;
     
     
    if (trE && !trData[0]) {
      var entry = trE;
      loadTr(0).then(function (book) {
        if (book && entry === trE && TR.lang() === entry.code) headPreview();
      });
      return;
    }
    var el = $('h-head'), head = null; if (!el) return;
    try { head = JSON.parse(el.textContent); } catch (_) { return; }
    if (!head || !head.hadiths || !head.hadiths.length || (last && last > head.hadiths[0][0])) return;  
    var keepNum = byNum, keepTitles = uiT; data = head; byNum = {};
    try {
      if (trE) {
        if (UIEN && !uiT) uiT = firstEnglish;
         
        if (uiT) { head.chapters = Object.assign([], head.chapters); enData(); }
      }
      head.hadiths.forEach(function (h, i) { prepareReaderText(h); byNum[h[0]] = i; });
      var m = computeMatches().slice(0, 6);
      if (m.length < 3) return;
      var focus = previewFocus();
      list.innerHTML = m.map(function (h) { return cardHTML(h, null, []); }).join('');
      list.setAttribute('data-snap', ''); snapOn = snapSeen = true;
      $('loading').hidden = true; $('count').hidden = true; $('bottom-sentinel').hidden = false;
      if (trE) {
        list.setAttribute('data-tr-preview', trE.code);
        fitLong([].slice.call(list.children));
        var stuck = bar.getBoundingClientRect().top <= nav.getBoundingClientRect().height + 0.5;
        bar.classList.toggle('is-stuck', stuck);
        doc.body.classList.toggle('h-stuck', stuck);
      }
      if (list.restorePreviewFolds) list.restorePreviewFolds(focus);
      var t = arN(head.n) + ' حديثًا صحيحًا'; if (readCount > 0) t += ' · قرأت ' + arN(readCount);
      $('sub').textContent = t; $('nav-title').textContent = stripNum(head.books[m[0][3]]);
    } catch (_) {} finally { data = null; byNum = keepNum; uiT = keepTitles; }
  }
   
  function chkStamp(url) { try { var K = 'jawna-hadith-chk', m = JSON.parse(localStorage.getItem(K) || '{}') || {}; m[url] = Date.now(); localStorage.setItem(K, JSON.stringify(m)); } catch (_) {} }
   
  function lsVer() { try { return localStorage.getItem(VER_K); } catch (_) { return null; } }
  function dropOld(c, url) { var path = url.split('?')[0]; return c.keys().then(function (ks) { ks.forEach(function (k) { var u = new URL(k.url); if (u.pathname === path && u.pathname + u.search !== url) c.delete(k); }); }); }
  function refreshLater(url) {
    if (url.indexOf('?v=') > 0) return;
    var K = 'jawna-hadith-chk', get = function () { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (_) { return {}; } };
    if ((!window.caches && url !== URL_ALL) || Date.now() - (get()[url] || 0) < 6 * 3600 * 1000) return;
    setTimeout(function () {
      if (url === URL_ALL) { downloadCorpus().catch(function () {}); return; }
      fetch(url, { cache: 'no-cache' }).then(function (r) {
        if (!r.ok) return;
        return caches.open(CACHE).then(function (c) { return c.put(url, r); }).then(function () { var m = get(); m[url] = Date.now(); try { localStorage.setItem(K, JSON.stringify(m)); } catch (_) {} });
      }).catch(function () {});
    }, 6000);
  }
})();

 
