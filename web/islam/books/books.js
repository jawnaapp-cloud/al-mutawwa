

(function (root) {
  'use strict';
  var doc = document, $ = function (id) { return doc.getElementById(id); };
   
  var BOOKS = [];
  var STORIES = {"am": "ታሪኮች", "az": "Hekayələr", "bn": "কাহিনি", "bs": "Priče", "de": "Geschichten", "es": "Historias", "fa": "داستان‌ها", "fr": "Récits", "gu": "કથાઓ", "ha": "Labarai", "hi": "क़िस्से", "id": "Kisah", "it": "Racconti", "kk": "Қиссалар", "ku": "چیرۆکەکان", "ky": "Окуялар", "ml": "കഥകൾ", "ms": "Kisah", "nl": "Verhalen", "pa": "ਕਿੱਸੇ", "pl": "Opowieści", "ps": "کیسې", "pt": "Histórias", "ru": "Рассказы", "sd": "قصا", "so": "Sheekooyin", "sq": "Tregime", "sw": "Visa", "ta": "கதைகள்", "te": "కథలు", "tg": "Қиссаҳо", "th": "เรื่องเล่า", "tl": "Mga kuwento", "tr": "Kıssalar", "ug": "قىسسەلەر", "ur": "قصے", "uz": "Qissalar", "vi": "Câu chuyện", "yo": "Ìtàn", "zh": "故事"};  
  var CATS = [['all', 'الكل', 'All'], ['tazkiya', 'القلب والرقائق', 'Heart & soul'], ['hadith', 'الحديث', 'Hadith'], ['adhkar', 'الأذكار والدعاء', 'Dhikr & dua'], ['seerah', 'السيرة', 'Seerah'], ['stories', 'القصص', 'Stories'], ['aqeedah', 'العقيدة', 'Belief'], ['fiqh', 'الفقه', 'Fiqh'], ['quran', 'القرآن', 'Quran'], ['tajweed', 'التجويد', 'Tajweed'], ['adab', 'الآداب', 'Manners']];
  var BID = (/[?&]b=([a-z0-9]{2,16})/.exec(location.search) || [])[1] || (/^#c=/.test(location.hash) ? 'daa' : '');
  var META = null; BOOKS.forEach(function (b) { if (b.id === BID) META = b; });
  var DATA = META ? '/islam/books/data/' + META.id + '.json?v=' + META.v : '', KEY = 'jawna.books.' + (META ? META.id : 'daa'), PKEY = 'jawna.books.prefs';
  function bookHref(id) { return '/islam/books/?b=' + id; }
  var SPRITE = '/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-';
  function uiLang() { try { return (root.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang()) || 'ar'; } catch (_) { return 'ar'; } }
  function en() { return uiLang() !== 'ar'; }  
  function PL(n, base, fb) { var g = uiLang(); if (g !== 'ar' && g !== 'en') { try { var o = JawnaSettings.plural && JawnaSettings.plural(n, base); if (o) return o; } catch (_) {} } return fb; }  
  function metaLine(ch, h) { var a = PL(ch, '{n} فصل', ''), b = a && PL(h, 'نحو {n} ساعة', ''); return a && b ? a + ' · ' + b : ''; }
  function LK(a, c, e) { var g = uiLang(); if (g === 'ar') return a; if (g !== 'en') { try { var k = a + '#' + c, o = JawnaSettings.t(k); if (o && o !== k) return o; } catch (_) {} } return e; }  
  function L(a, e) { var g = uiLang(); if (g === 'ar') return a; if (g !== 'en') { try { var o = JawnaSettings.t(a); if (o && o !== a) return o; } catch (_) {} } return e; }  
   
  function pgLabel(n) { var g = ''; try { g = (root.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang()) || ''; } catch (_) {} if (!g || /^(ar|ur|fa|ps|sd|ug|ku)$/.test(g)) return 'ص ' + ar(n); if (g === 'en') return 'p. ' + n; var P = { de: 'S.', es: 'pág.', pt: 'pág.', tr: 's.', ru: 'с.', id: 'hlm.', ms: 'hlm.', pl: 's.' }; return (P[g] || 'p.') + ' ' + n; }
  var D = '٠١٢٣٤٥٦٧٨٩'; function ar(n) { return en() ? String(n) : String(n).replace(/\d/g, function (d) { return D[d]; }); }
  function el(t, c, x) { var n = doc.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function icon(n) { return '<svg class="ji" aria-hidden="true"><use href="' + SPRITE + n + '"/></svg>'; }
  function rj(k, fb) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch (_) { return fb; } }
  function wj(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } }
  function toast(t, ic) { if (root.JawnaUI) JawnaUI.toast(t, { icon: ic || 'check-circle' }); }
  function haptic() { try { if (root.JawnaUI && JawnaUI.haptic) JawnaUI.haptic(); } catch (_) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var HARAKAT = /[ً-ْٰـ]/g;
  function plain(s) { return String(s).replace(HARAKAT, ''); }
  function norm(s) { return plain(s).replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي'); }
  function chAr(n) { var r = n % 100; return n === 1 ? 'فصل واحد' : n === 2 ? 'فصلان' : ar(n) + (r >= 3 && r <= 10 ? ' فصول' : r >= 11 ? ' فصلًا' : ' فصل'); }  
  function hrsAr(n) { var r = n % 100; return n === 1 ? 'نحو ساعة' : n === 2 ? 'نحو ساعتين' : 'نحو ' + ar(n) + (r >= 3 && r <= 10 ? ' ساعات' : ' ساعة'); }  
  function bookMeta(ch, h) { return metaLine(ch, h) || L(chAr(ch) + ' · ' + hrsAr(h), ch + (ch === 1 ? ' chapter' : ' chapters') + ' · about ' + h + (h === 1 ? ' hour' : ' hours')); }  
  function mins(chars) { return Math.max(1, Math.round(chars / 1000)); }
  function locNum() { var g = uiLang(); return (g === 'ku' ? 'ckb' : g) + '-u-nu-latn'; }
   
  function minsText(n) { if (uiLang() === 'en') return n + ' min'; if (en()) { try { return new Intl.NumberFormat(locNum(), { style: 'unit', unit: 'minute', unitDisplay: 'short' }).format(n); } catch (_) { return n + ' min'; } } return n === 1 ? 'دقيقة' : n === 2 ? 'دقيقتان' : ar(n) + (n <= 10 ? ' دقائق' : ' دقيقة'); }

   
  function LT(a, e, v) { var s = L(a, e); for (var k in v) s = s.split('{' + k + '}').join(v[k]); return s; }
  function pctT(p) { var g = uiLang(); if (g === 'ar') return ar(p) + '٪'; if (g === 'en') return p + '%'; try { return new Intl.NumberFormat(locNum(), { style: 'percent', maximumFractionDigits: 0 }).format(p / 100); } catch (_) { return p + '%'; } }
   
  var BOOKW = { de: { one: 'Buch', other: 'Bücher' }, es: { one: 'libro', other: 'libros' }, fr: { one: 'livre', other: 'livres' }, pt: { one: 'livro', other: 'livros' }, it: { one: 'libro', other: 'libri' }, nl: { one: 'boek', other: 'boeken' }, ru: { one: 'книга', few: 'книги', many: 'книг', other: 'книги' }, pl: { one: 'książka', few: 'książki', many: 'książek', other: 'książki' }, bs: { one: 'knjiga', few: 'knjige', other: 'knjiga' }, sq: { one: 'libër', other: 'libra' }, id: { other: 'buku' }, ms: { other: 'buku' }, tr: { other: 'kitap' }, az: { other: 'kitab' }, kk: { other: 'кітап' }, ky: { other: 'китеп' }, uz: { other: 'ta kitob' }, tg: { other: 'китоб' }, ug: { other: 'كىتاب' }, fa: { other: 'کتاب' }, ur: { one: 'کتاب', other: 'کتابیں' }, pa: { one: 'کتاب', other: 'کتاباں' }, sd: { other: 'ڪتاب' }, ps: { one: 'کتاب', other: 'کتابونه' }, ku: { other: 'کتێب' }, hi: { one: 'किताब', other: 'किताबें' }, bn: { other: '{n}টি বই' }, gu: { one: 'પુસ્તક', other: 'પુસ્તકો' }, ml: { one: 'പുസ്തകം', other: 'പുസ്തകങ്ങൾ' }, ta: { one: 'நூல்', other: 'நூல்கள்' }, te: { one: 'పుస్తకం', other: 'పుస్తకాలు' }, th: { other: '{n} เล่ม' }, zh: { other: '{n} 本书' }, vi: { other: '{n} cuốn sách' }, tl: { other: '{n} aklat' }, sw: { one: 'kitabu {n}', other: 'vitabu {n}' }, ha: { one: 'littafi {n}', other: 'littattafai {n}' }, yo: { other: 'ìwé {n}' }, so: { other: '{n} buug' }, am: { one: '{n} መጽሐፍ', other: '{n} መጻሕፍት' } };
   
  function booksAr(n) { var p = 'other'; try { p = new Intl.PluralRules('ar').select(n); } catch (e) {} return p === 'one' ? 'كتاب واحد' : p === 'two' ? 'كتابان' : ar(n) + (p === 'few' ? ' كتب' : p === 'many' ? ' كتابًا' : ' كتاب'); }
  function booksN(n) { var g = uiLang(), w = BOOKW[g]; if (!w) return n + ' ' + L('كتب', 'books').toLowerCase(); var c = 'other'; try { c = new Intl.PluralRules(g === 'ku' ? 'ckb' : g).select(n); } catch (_) {} var s = w[c] || w.other; return s.indexOf('{n}') >= 0 ? s.replace('{n}', n) : n + ' ' + s; }
   
  function st() { var s = rj(KEY, null); if (!s || typeof s !== 'object') s = {}; s.read = s.read || {}; s.bm = Array.isArray(s.bm) ? s.bm : []; s.hl = s.hl || {}; s.notes = s.notes || {}; return s; }
  function save(s) {
    if (saveProgress(s)) return true;
    toast(L('لم يُحفظ التغيير', 'The change was not saved.'), 'info');
    return false;
  }
  function saveProgress(s) {   try { if (book && book.ch && book.len) s.pc = pctDone(s); } catch (e) {} return wj(KEY, s); }
  function prefs() { var p = rj(PKEY, null) || {}; return { fs: Math.max(15, Math.min(34, +p.fs || 20)), hk: p.hk !== false, font: ['sys', 'lateef'].indexOf(p.font) >= 0 ? p.font : 'naskh', mode: p.mode === 'page' ? 'page' : 'scroll', lh: [1.7, 1.95, 2.25].indexOf(+p.lh) >= 0 ? +p.lh : 1.95, bg: ['app', 'paper', 'night', 'dim'].indexOf(p.bg) >= 0 ? p.bg : 'app', wake: p.wake !== false }; }
  function savePrefs(p) { wj(PKEY, p); applyPrefs(); }
  function applyPrefs() {
    var p = prefs(), h = doc.documentElement;
    h.style.setProperty('--bk-fs', p.fs + 'px'); h.style.setProperty('--bk-lh', String(p.lh));
    h.classList.toggle('bk-font-sys', p.font === 'sys'); h.classList.toggle('bk-font-lateef', p.font === 'lateef'); h.classList.toggle('bk-mode-page', p.mode === 'page');
    h.classList.toggle('bk-bg-paper', p.bg === 'paper'); h.classList.toggle('bk-bg-night', p.bg === 'night'); h.classList.toggle('bk-bg-dim', p.bg === 'dim');
    h.classList.toggle('bk-nohk', !p.hk);
    if (book && cur.c != null && !$('bk-read').hidden) { var keep = topPara(); drawChapter(cur.c, keep, true); }
    wake();
  }

  var book = null, cur = { c: null }, flat = null;
   
  var TE = [];
  function ct(c) { return en() && c.te ? c.te : c.t; }
  function ctl(c) { return en() && c.te ? ' lang="en" data-no-i18n' : ' lang="ar" dir="rtl"'; }  
  

  var REMOTE = ''; try { var FN0 = root.FawzNative; if (FN0 && FN0.remote && location.origin !== FN0.remote) REMOTE = FN0.remote; } catch (_) {}
  var SAVED = 'jawna.books.saved';
  function bdb() { if (bdb.p) return bdb.p; bdb.p = new Promise(function (ok, no) { if (!root.indexedDB) return no(new Error('idb')); var r = indexedDB.open('fawz-books', 1); r.onupgradeneeded = function () { r.result.createObjectStore('b'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); bdb.p.catch(function () { bdb.p = null; }); return bdb.p; }
  function btx(mode, fn) { return bdb().then(function (d) { return new Promise(function (ok, no) { var tx = d.transaction('b', mode), q = fn(tx.objectStore('b')); tx.oncomplete = function () { ok(q && q.result); }; tx.onerror = tx.onabort = function () { no(tx.error); }; }); }); }
  function savedMap() { var m = rj(SAVED, null); return m && typeof m === 'object' ? m : {}; }
  function isSaved(b) { return !b.h || savedMap()[b.id] === b.v; }
  function setSaved(b, on) { var m = savedMap(); if (on) m[b.id] = b.v; else delete m[b.id]; wj(SAVED, m); }
  function fetchBook(b) {
    var k = b.id + '@' + b.v, url = REMOTE && b.h ? REMOTE + '/islam/app-bundle/files/' + b.h : '/islam/books/data/' + b.id + '.json?v=' + b.v;
    return (b.h ? btx('readonly', function (o) { return o.get(k); }).catch(function () { return null; }) : Promise.resolve(null)).then(function (hit) {
      if (hit) { if (!isSaved(b)) setSaved(b, true); return JSON.parse(hit); }
      return fetch(url, REMOTE && b.h ? { mode: 'cors', credentials: 'omit' } : undefined).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (t) {
        var j = JSON.parse(t);
        if (b.h) btx('readwrite', function (o) { for (var ov = 1; ov < b.v; ov++) o.delete(b.id + '@' + ov); return o.put(t, k); }).then(function () { setSaved(b, true); }, function () {});  
        return j;
      });
    });
  }
  function unsave(b) { setSaved(b, false); return btx('readwrite', function (o) { return o.delete(b.id + '@' + b.v); }).catch(function () {}); }
  function load() {
    return fetchBook(META).then(function (j) {
      book = j;
      j.ch.forEach(function (c, i) { c.i = i; var dup = /^(.{4,}) \1$/.exec(c.t); if (dup) c.t = dup[1];   c.te = j.id === 'daa' || !j.id ? TE[i] || '' : ''; if (/^تتمة\s*\([٠-٩0-9]+\)$/.test(c.t.trim())) try { var hh = c.p.filter(function (x) { return typeof x !== 'string'; }), tb = '', k = 0; for (; k < hh.length - 1; k++) if (/^[٠-٩0-9]+ - باب$/.test(hh[k][1].trim())) { tb = 'باب ' + hh[k + 1][1].trim(); break; } if (!tb) { var fps = c.p.filter(function (x) { return typeof x === 'string' && x.trim().split(/\s+/).length >= 3; }), fp = fps.filter(function (x) { return !/^(وزارة|\(\*\)|بسم الله|الحمد لله)/.test(x.trim().replace(/[\u064B-\u0652\u0670\u0640]/g, '')); })[0] || fps[0];   if (fp) { var w = fp.trim().split(/\s+/); tb = w.length > 7 ? w.slice(0, 7).join(' ').replace(/[\s\-–—:،,.؛"«(]+$/, '') + '…' : w.join(' '); } } if (tb) c.t = tb.length > 80 ? tb.slice(0, 79) + '…' : tb; } catch (_) {}   var n = 0; c.p.forEach(function (x) { n += plain(typeof x === 'string' ? x : x[1]).length; }); c.len = n; });
      book.len = j.ch.reduce(function (a, c) { c.off = a; return a + c.len; }, 0);
      try { var s0 = st(); if (s0.n !== j.ch.length) { s0.n = j.ch.length; saveProgress(s0); } wj('jawna.books.last', META.id); } catch (_) {}
      return j;
    });
  }
  function ptext(x) { return typeof x === 'string' ? x : x[1]; }
  function shown(s) { return prefs().hk ? s : plain(s); }
  function fmt(s) {
     
    return esc(shown(s)).replace(/﴿[^﴾]{0,900}﴾/g, function (m) { return '<span class="bk-q">' + m + '</span>'; }).replace(/«[^»]{0,1500}»/g, function (m) { return '<span class="bk-hd">' + m + '</span>'; });
  }
  function pctDone(s0) {
    if (!book) return 0; var s = s0 || st(), n = 0;
    book.ch.forEach(function (c) { if (s.read[c.i]) n += c.len; });
     
    var pc = s.pos && book.ch[s.pos.c]; if (pc && !s.read[pc.i] && pc.p.length) n += pc.len * Math.min(1, (s.pos.p || 0) / pc.p.length);
    var v = 100 * n / book.len; return n > 0 && v < 1 ? 1 : Math.round(v);
  }

   
  var homeTab = 'ch', query = ''; var bkIO = null;
  function drawHome() {
    var box = $('bk-home'); box.innerHTML = '';
    var isDaa = book.id === 'daa' || !book.id;
    $('bk-navtitle').textContent = isDaa ? L('الداء والدواء', 'Al-Da’ wal-Dawa’') : L(book.title, META.e); try { document.title = (isDaa ? L('الداء والدواء', 'Al-Da’ wal-Dawa’') : L(book.title, META.e)) + L(' · المطوع', ' · Al Mutawwa'); } catch (e) {}  
    setBack('/islam/books/', L('المكتبة', 'Library'));
    $('bk-listen').hidden = true; $('bk-bar').style.width = '0';
    var s = st(), pct = pctDone();
    var hero = el('section', 'bk-hero');
    hero.innerHTML = isDaa ? '<img class="bk-cover" src="/islam/ui/tab-art/books-v1.webp?v=c42a08179799" alt="" width="84" height="84">' +
      '<div class="bk-hero__txt"><h1 class="bk-title" lang="ar">الداء والدواء</h1>' + L('<p class="bk-sub" lang="ar">الجواب الكافي لمن سأل عن الدواء الشافي</p>', '<p class="bk-sub" data-no-i18n>The Disease and the Cure</p>') +
      '<p class="bk-author">' + L('<span lang="ar">ابن قيم الجوزية</span>', '<span data-no-i18n>Ibn Qayyim al-Jawziyyah</span>') + ' <span style="white-space:nowrap">' + esc(en() ? '(d. 751 AH)' : '· ٧٥١هـ') + '</span></p>'   +  
      '<p class="bk-meta">' + esc(bookMeta(book.ch.length, Math.max(1, Math.round(book.len / 60000)))) + '</p></div>' :
      '<img class="bk-cover" src="/islam/ui/tab-art/books-v1.webp?v=c42a08179799" alt="" width="84" height="84">' +
      '<div class="bk-hero__txt"><h1 class="bk-title" lang="ar"><span dir="rtl" style="unicode-bidi:isolate">' + esc(book.title).replace(/ (\([^()]{1,24}\))$/, ' <span lang="ar" data-no-i18n style="white-space:nowrap">$1</span>')   + '</span></h1>' + (en() ? '<p class="bk-sub" data-no-i18n>' + esc(book.en || META.e) + '</p>' : (book.full ? '<p class="bk-sub" lang="ar">' + esc(book.full) + '</p>' : '')) +
      '<p class="bk-author">' + (en() ? '<span data-no-i18n>' + esc(book.authorEn) + '</span>' : '<span lang="ar">' + esc(book.author) + '</span>') + ' <span style="white-space:nowrap">' + esc(en() ? '(d. ' + book.diedEn + ' AH)' : '· ' + book.died) + '</span></p>' +
      '<p class="bk-meta">' + esc(bookMeta(book.ch.length, Math.max(1, Math.round(book.len / 60000)))) + '</p></div>';
    box.appendChild(hero);
     
    try { var nv = document.querySelector('.bk-nav'), bt = hero.querySelector('.bk-title'); if (nv && bt && 'IntersectionObserver' in window) { nv.classList.add('bk-nt-off'); if (bkIO) bkIO.disconnect(); bkIO = new IntersectionObserver(function (es) { nv.classList.toggle('bk-nt-off', es[es.length - 1].isIntersecting); }, { rootMargin: '-' + Math.round(nv.getBoundingClientRect().height || 56) + 'px 0px 0px 0px' }); bkIO.observe(bt); } } catch (e) {}
    var prog = el('div', 'bk-prog'); prog.innerHTML = '<div class="bk-prog__bar"><i style="width:' + pct + '%"></i></div><span>' + esc(LT('قرأت {p}', '{p} read', { p: pctT(pct) })) + '</span>';
    box.appendChild(prog);
    var go = el('button', 'j-btn j-btn--primary j-btn--block bk-go'); go.type = 'button';
    var pos = resumePos(s), pc = pos && book.ch[pos.c];
    go.innerHTML = icon('quran') + '<span>' + esc(pc ? L('متابعة القراءة', 'Continue reading') : L('ابدأ القراءة', 'Start reading')) + '</span>' + (pc ? '<small' + ctl(pc) + '>' + esc(ct(pc)) + '</small>' : '');
    go.addEventListener('click', function () { openAt(pc ? pos.c : 0, pc ? pos.p : 0); });
    box.appendChild(go);
    if (META.h && REMOTE) {  
      var off = el('div', 'bk-offl'); box.appendChild(off);
      var paintOff = function () { var on = isSaved(META); off.innerHTML = icon(on ? 'check-circle-fill' : 'download') + '<span>' + esc(on ? L('محفوظ في جهازك: يعمل دون إنترنت', 'Saved on this phone: works offline') : L('يُحفظ في جهازك للقراءة دون إنترنت', 'Saving for offline reading…')) + '</span>' + (on ? '<button type="button" class="bk-offl__x">' + esc(L('حذف', 'Remove')) + '</button>' : ''); var x = off.querySelector('button'); if (x) x.addEventListener('click', function () { unsave(META).then(function () { paintOff(); toast(L('حُذف من الجهاز', 'Removed from this phone'), 'trash'); }); }); };
      paintOff(); if (!isSaved(META)) setTimeout(paintOff, 1500);
    }

    var sr = el('div', 'j-search bk-search');
    sr.innerHTML = icon('search') + '<input type="search" enterkeyhint="search" autocomplete="off" placeholder="' + esc(L('ابحث في الكتاب كله', 'Search the whole book')) + '" aria-label="' + esc(L('ابحث في الكتاب كله', 'Search the whole book')) + '"><button class="j-search__clear" type="button" aria-label="' + esc(L('مسح', 'Clear')) + '" hidden>' + icon('xmark') + '</button>';
    box.appendChild(sr);
    var inp = sr.querySelector('input'); inp.value = query;
    if (root.JawnaUI) JawnaUI.wire(box);
    var seg = el('div', 'j-seg bk-seg');
    var nb = s.bm.length + Object.keys(s.hl).length + Object.keys(s.notes).length;
    seg.innerHTML = '<button type="button" value="ch" aria-checked="' + (homeTab === 'ch') + '">' + esc(L('الفصول', 'Chapters')) + '</button><button type="button" value="mine" aria-checked="' + (homeTab === 'mine') + '">' + esc(L('علاماتي', 'My marks')) + (nb ? ' (' + ar(nb) + ')' : '') + '</button>';
    box.appendChild(seg);
    if (root.JawnaUI) JawnaUI.wire(box);
    var list = el('div', 'bk-listbox'); box.appendChild(list);
    function paint() { if (query.trim().length >= 2) { seg.hidden = true; drawSearch(list, query); } else { seg.hidden = false; if (homeTab === 'mine') drawMine(list); else drawToc(list); } }
    var t = null;
    inp.addEventListener('input', function () { query = inp.value; clearTimeout(t); t = setTimeout(paint, 180); });
    seg.addEventListener('change', function (e) { homeTab = e.detail.value; paint(); });
    paint();
    var foot = el('p', 'bk-foot');
    var prn = book.printed !== false;  
    foot.textContent = isDaa ? L('النص: ' + book.edition + ' · ' + book.source + '. ترقيم الصفحات موافق للمطبوع.', 'Text: Dar al-Ma’rifa print (1418 AH) via al-Shamela / Turath. Page numbers follow the print.') : L('النص: ' + (book.edition ? book.edition + ' · ' : '') + book.source + (prn ? '. ترقيم الصفحات موافق للمطبوع.' : '.'), 'Text: al-Shamela / Turath' + (prn ? '. Page numbers follow the print.' : '.'));
    box.appendChild(foot);
  }
   
  function resumePos(s) { var pos = s.pos; if (pos && s.read[pos.c] && book.ch[pos.c + 1] && !s.read[pos.c + 1]) return { c: pos.c + 1, p: 0 }; return pos; }
  function drawToc(list) {
    var s = st(), pos = resumePos(s); list.innerHTML = '';
    var ul = el('ul', 'j-list bk-toc');
    book.ch.forEach(function (c) {
      var li = el('li'); var b = el('button', 'j-row bk-tocrow'); b.type = 'button';
      var done = !!s.read[c.i], here = pos && pos.c === c.i;
      b.innerHTML = '<span class="bk-num' + (done ? ' is-done' : '') + '">' + (done ? icon('check') : ar(c.i + 1)) + '</span><span class="j-row__body"><span class="j-row__title"' + ctl(c) + '>' + esc(ct(c)) + '</span><span class="j-row__sub">' + esc(pgLabel(c.pg)) + ' · ' + esc(minsText(mins(c.len))) + (here ? ' · <b class="bk-here">' + esc(L('وصلت هنا', 'You are here')) + '</b>' : '') + '</span></span>';
      b.addEventListener('click', function () { openAt(c.i, here ? pos.p : 0); });
      li.appendChild(b); ul.appendChild(li);
    });
    list.appendChild(ul);
  }
  function snippet(t, at, len) { var a = Math.max(0, at - 45), b = Math.min(t.length, at + len + 60); return (a ? '…' : '') + t.slice(a, b) + (b < t.length ? '…' : ''); }
  function drawMine(list) {
    var s = st(), rows = []; list.innerHTML = '';
    s.bm.forEach(function (b) { rows.push({ k: 'bm', c: b.c, p: b.p, at: b.at || 0 }); });
    Object.keys(s.hl).forEach(function (k) { var a = k.split('.'); rows.push({ k: 'hl', c: +a[0], p: +a[1], at: s.hl[k] || 0 }); });
    Object.keys(s.notes).forEach(function (k) { var a = k.split('.'); rows.push({ k: 'note', c: +a[0], p: +a[1], at: s.notes[k].at || 0, note: s.notes[k].t }); });
    rows = rows.filter(function (r) { return book.ch[r.c] && book.ch[r.c].p[r.p] != null; }).sort(function (a, b) { return a.c - b.c || a.p - b.p; });
    if (!rows.length) { var e = el('div', 'bk-empty'); e.innerHTML = icon('bookmark') + '<p>' + esc(L('اضغط على أي فقرة أثناء القراءة لتضع علامة أو تظلل أو تكتب ملاحظة.', 'Tap any paragraph while reading to bookmark, highlight or add a note.')) + '</p>'; list.appendChild(e); return; }
    var ul = el('ul', 'j-list bk-toc');
    rows.forEach(function (r) {
      var li = el('li'), b = el('button', 'j-row bk-tocrow'); b.type = 'button';
      var t = plain(ptext(book.ch[r.c].p[r.p])), ic = r.k === 'bm' ? 'bookmark-fill' : r.k === 'hl' ? 'paintbrush' : 'pencil';
      b.innerHTML = '<span class="bk-num bk-num--' + r.k + '">' + icon(ic) + '</span><span class="j-row__body"><span class="j-row__title bk-clip" lang="ar">' + esc(r.note || t.slice(0, 140)) + '</span><span class="j-row__sub"' + ctl(book.ch[r.c]) + '>' + esc(ct(book.ch[r.c])) + (r.note ? ' · <span lang="ar">' + esc(t.slice(0, 50)) + '…</span>' : '') + '</span></span>';  
      b.addEventListener('click', function () { openAt(r.c, r.p, true); });
      li.appendChild(b); ul.appendChild(li);
    });
    list.appendChild(ul);
  }
  function drawSearch(list, q) {
    list.innerHTML = '';
     
    if (en() && /[a-z]/i.test(q)) {
      var lq = q.trim().toLowerCase(), chs = book.ch.filter(function (c) { return c.te && c.te.toLowerCase().indexOf(lq) >= 0; });
      list.appendChild(el('p', 'bk-count', chs.length ? (uiLang() === 'en' ? chs.length + (chs.length === 1 ? ' chapter' : ' chapters') : LT('الفصول: {n}', 'Chapters: {n}', { n: chs.length })) : L('لا فصل بهذا العنوان. اكتب بالعربية للبحث في النص.', 'No chapter titles match. Type Arabic to search the text.')));  
      var ul0 = el('ul', 'j-list bk-toc');
      chs.forEach(function (c) { var li = el('li'), b = el('button', 'j-row bk-tocrow'); b.type = 'button'; b.innerHTML = '<span class="bk-num">' + (c.i + 1) + '</span><span class="j-row__body"><span class="j-row__title"' + ctl(c) + '>' + esc(ct(c)) + '</span><span class="j-row__sub">' + esc(pgLabel(c.pg)) + ' · ' + esc(minsText(mins(c.len))) + '</span></span>'; b.addEventListener('click', function () { openAt(c.i, 0); }); li.appendChild(b); ul0.appendChild(li); });
      list.appendChild(ul0); return;
    }
    if (!flat) { flat = []; book.ch.forEach(function (c) { c.p.forEach(function (x, i) { var p = plain(ptext(x)); flat.push({ c: c.i, p: i, t: p, n: norm(p) }); }); }); }
    var nq = norm(q.trim()).replace(/\s+/g, ' '), hits = [], total = 0;
    flat.forEach(function (f) { var at = f.n.indexOf(nq); if (at < 0) return; total++; if (hits.length < 150) hits.push({ f: f, at: at }); });
    var h = el('p', 'bk-count', total ? PL(total, '{n} نتيجة', L(total === 1 ? 'نتيجة واحدة' : total === 2 ? 'نتيجتان' : ar(total) + (total % 100 >= 3 && total % 100 <= 10 ? ' نتائج' : ' نتيجة'), total + (total === 1 ? ' result' : ' results')))   : L('لا نتائج. جرّب كلمة أخرى.', 'No results. Try another word.'));
    list.appendChild(h);
    var ul = el('ul', 'j-list bk-toc');
    hits.forEach(function (x) {
      var li = el('li'), b = el('button', 'j-row bk-tocrow'); b.type = 'button';
      var sn = snippet(x.f.t, x.at, nq.length), off = sn.indexOf(x.f.t.slice(x.at, x.at + nq.length));
      var html = off >= 0 ? esc(sn.slice(0, off)) + '<mark>' + esc(sn.slice(off, off + nq.length)) + '</mark>' + esc(sn.slice(off + nq.length)) : esc(sn);
      b.innerHTML = '<span class="j-row__body"><span class="j-row__title bk-clip" lang="ar" dir="rtl" data-no-i18n>'   + html + '</span><span class="j-row__sub"' + ctl(book.ch[x.f.c]) + '>' + esc(ct(book.ch[x.f.c])) + '</span></span>';
      b.addEventListener('click', function () { openAt(x.f.c, x.f.p, true); });
      li.appendChild(b); ul.appendChild(li);
    });
    list.appendChild(ul);
  }

   
  function openAt(c, p, flash) { var h = '#c=' + (c + 1) + (p ? '.' + (p + 1) : ''); pendingFlash = !!flash; if (location.hash === h) route(); else location.hash = h; }
  var pendingFlash = false;
  function setBack(href, text) { var b = $('bk-back'); b.setAttribute('href', href); var sp = b.querySelector('span'); if (sp) sp.textContent = text; }
  function drawChapter(ci, pi, quiet) {
    var c = book.ch[ci]; if (!c) return;
    cur.c = ci; $('bk-home').hidden = true; var box = $('bk-read'); box.hidden = false; box.innerHTML = ''; doc.documentElement.classList.remove('bk-imm'); doc.documentElement.classList.add('bk-reading');
    box.setAttribute('lang', 'ar'); box.setAttribute('dir', 'rtl');
    if (bkIO) { bkIO.disconnect(); bkIO = null; } var nv0 = document.querySelector('.bk-nav'); if (nv0) nv0.classList.remove('bk-nt-off');
    $('bk-navtitle').textContent = ct(c); if (en() && c.te) $('bk-navtitle').setAttribute('data-no-i18n', '');
    setBack('#', L('الفهرس', 'Contents'));
    $('bk-listen').hidden = !canSay;
    var s = st();
    var head = el('header', 'bk-chead');
    head.innerHTML = '<span class="bk-ckick">' + esc(LT('الفصل {n} من {t}', 'Chapter {n} of {t}', { n: ar(ci + 1), t: ar(book.ch.length) })) + '</span><h2 class="bk-ctitle">' + esc(c.t) + '</h2>' + (en() && c.te ? '<span class="bk-cen" lang="en" data-no-i18n>' + esc(c.te) + '</span>' : '') + '<span class="bk-cmeta" dir="auto">'   + esc(pgLabel(c.pg)) + ' · ' + esc(minsText(mins(c.len))) + '</span>';
    box.appendChild(head);
    c.p.forEach(function (x, i) {
      var n;
      if (typeof x === 'string') { n = el('p', 'bk-p'); n.innerHTML = fmt(x); }
      else if (x[0] === 'v') { n = el('p', 'bk-p bk-verse'); n.innerHTML = fmt(x[1]).split(/\s*\.\.\.\s*/).map(function (h) { return '<span>' + h + '</span>'; }).join(''); }
      else { n = el('h3', 'bk-p bk-sh'); n.innerHTML = fmt(x[1]); }
      n.setAttribute('data-p', i);
      var k = ci + '.' + i;
      if (s.hl[k]) n.classList.add('is-hl');
      if (s.bm.some(function (b) { return b.c === ci && b.p === i; })) n.classList.add('is-bm');
      if (s.notes[k]) { n.classList.add('has-note'); var nt = el('span', 'bk-note', s.notes[k].t); nt.setAttribute('dir', 'auto'); n.appendChild(nt); }
      box.appendChild(n);
    });
    var nav = el('nav', 'bk-next');
    if (ci + 1 < book.ch.length) { var nx = el('button', 'j-btn j-btn--primary j-btn--block'); nx.type = 'button'; nx.innerHTML = '<span>' + esc(L('الفصل التالي', 'Next chapter')) + '</span><small' + ctl(book.ch[ci + 1]) + '>' + esc(ct(book.ch[ci + 1])) + '</small>'; nx.addEventListener('click', function () { markRead(ci); openAt(ci + 1, 0); }); nav.appendChild(nx); }
    else { var fin = el('p', 'bk-fin', L('تمّ الكتاب بحمد الله', 'You finished the book, alhamdulillah')); nav.appendChild(fin); }
    var row = el('div', 'bk-next__row');
    if (ci > 0) { var pv = el('button', 'j-btn j-btn--gray j-btn--sm'); pv.type = 'button'; pv.textContent = L('الفصل السابق', 'Previous'); pv.addEventListener('click', function () { openAt(ci - 1, 0); }); row.appendChild(pv); }
    var tc = el('button', 'j-btn j-btn--gray j-btn--sm'); tc.type = 'button'; tc.textContent = L('الفهرس', 'Contents'); tc.addEventListener('click', function () { location.hash = ''; }); row.appendChild(tc);
    nav.appendChild(row); box.appendChild(nav);
    var target = pi ? box.querySelector('[data-p="' + pi + '"]') : null;
    var top = target ? target.getBoundingClientRect().top + root.scrollY - navH() - 12 : 0;
    root.scrollTo(0, Math.max(0, top));
    if (target && pendingFlash && !quiet) { target.classList.add('is-flash'); setTimeout(function () { target.classList.remove('is-flash'); }, 1800); }
    pendingFlash = false;
    lastY = root.scrollY; onScroll(); wake();
  }
  function navH() { var n = doc.querySelector('.j-nav'); return n ? n.getBoundingClientRect().bottom : 60; }
  function topPara() {
    var ps = $('bk-read').querySelectorAll('[data-p]'), y = navH() + 8;
    for (var i = 0; i < ps.length; i++) { if (ps[i].getBoundingClientRect().bottom > y) return +ps[i].getAttribute('data-p'); }
    return 0;
  }
  function markRead(ci) { var s = st(); if (!s.read[ci]) { s.read[ci] = Date.now(); saveProgress(s); } }
  var saveT = null;
  function onScroll() {
    if (cur.c == null || $('bk-read').hidden) return;
    var se = doc.scrollingElement || doc.documentElement, max = se.scrollHeight - root.innerHeight;
    $('bk-bar').style.width = (max > 0 ? Math.min(100, 100 * root.scrollY / max) : 100) + '%';
    rbarPaint(max > 0 ? Math.min(1, Math.max(0, root.scrollY / max)) : 1);
     
    var y = root.scrollY, hc = doc.documentElement.classList; if (prefs().mode !== 'page') { if (y > lastY + 14 && y > 140) hc.add('bk-imm'); else if (y < lastY - 14 || y < 60) hc.remove('bk-imm'); } if (Math.abs(y - lastY) > 14) lastY = y;
    clearTimeout(saveT);
    saveT = setTimeout(function () {
      if (cur.c == null || $('bk-read').hidden) return;
      var s = st(); s.pos = { c: cur.c, p: topPara(), at: Date.now() };
      if (max <= 0 || root.scrollY >= max - 40) s.read[cur.c] = s.read[cur.c] || Date.now();
      saveProgress(s);
      var h = '#c=' + (cur.c + 1) + (s.pos.p ? '.' + (s.pos.p + 1) : '');
      if (location.hash !== h) try { history.replaceState(null, '', h); lastHash = h; } catch (_) {}
    }, 350);
  }

   
  function paraText(ci, pi) { return shown(ptext(book.ch[ci].p[pi])); }
  function cite(ci, pi) { return paraText(ci, pi) + '\n\n— ' + (META ? META.a + '، ' + META.t : 'ابن القيم، الداء والدواء') + ' (ص ' + ar(book.ch[ci].pg) + ')\n' + location.origin + '/islam/books/' + (META && META.id !== 'daa' ? '?b=' + META.id : '') + '#c=' + (ci + 1) + '.' + (pi + 1); }
  function copy(t) { (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast(L('نُسخ', 'Copied')); }, function () { var ta = el('textarea'); ta.value = t; doc.body.appendChild(ta); ta.select(); try { if (!doc.execCommand('copy')) throw Error(); toast(L('نُسخ', 'Copied')); } catch (_) { toast(L('تعذّر النسخ', 'Could not copy'), 'info'); } ta.remove(); }); }
  function share(t) { if (navigator.share) navigator.share({ text: t }).catch(function (e) { if (e.name !== 'AbortError') toast(L('تعذّرت المشاركة', 'Could not share'), 'info'); }); else copy(t); }
  function paraSheet(n) {
    var ci = cur.c, pi = +n.getAttribute('data-p'), k = ci + '.' + pi, s = st();
    var isBm = s.bm.some(function (b) { return b.c === ci && b.p === pi; }), isHl = !!s.hl[k], note = s.notes[k];
    var acts = [
      ['bm', isBm ? 'bookmark-fill' : 'bookmark', isBm ? L('إزالة العلامة', 'Remove bookmark') : LK('علامة', 'زر', 'Bookmark')],
      ['hl', 'paintbrush', isHl ? L('إزالة التظليل', 'Remove highlight') : L('تظليل', 'Highlight')],
      ['note', 'pencil', note ? L('تعديل الملاحظة', 'Edit note') : L('ملاحظة', 'Note')],
      ['copy', 'copy', L('نسخ', 'Copy')],
      ['share', 'share', L('مشاركة', 'Share')],
      ['pic', 'image', L('صورة اقتباس', 'Quote picture')]
    ];
    if (canSay) acts.push(['say', 'headphones', L('استمع من هنا', 'Listen from here')]);
    var body = el('div', 'bk-acts');
    var pv = el('p', 'bk-actprev', plain(ptext(book.ch[ci].p[pi])).slice(0, 160) + '…'); pv.setAttribute('lang', 'ar'); pv.setAttribute('dir', 'rtl');   body.appendChild(pv);
    var grid = el('div', 'bk-actgrid'); body.appendChild(grid);
    var sh = JawnaUI.sheet({ title: L('الفقرة', 'Paragraph'), body: body, detents: ['fit'] });
    acts.forEach(function (a) {
      var b = el('button', 'bk-act'); b.type = 'button'; b.innerHTML = icon(a[1]) + '<span>' + esc(a[2]) + '</span>';
      b.addEventListener('click', function () {
        var s2 = st(); haptic();
        if (a[0] === 'bm') { if (isBm) s2.bm = s2.bm.filter(function (x) { return !(x.c === ci && x.p === pi); }); else s2.bm.push({ c: ci, p: pi, at: Date.now() }); if (!save(s2)) return; n.classList.toggle('is-bm', !isBm); toast(isBm ? L('أُزيلت العلامة', 'Bookmark removed') : L('وُضعت علامة', 'Bookmarked'), 'bookmark'); sh.close(); }
        else if (a[0] === 'hl') { if (isHl) delete s2.hl[k]; else s2.hl[k] = Date.now(); if (!save(s2)) return; n.classList.toggle('is-hl', !isHl); sh.close(); }
        else if (a[0] === 'note') { sh.close(); setTimeout(function () { noteSheet(n, ci, pi); }, 250); }
        else if (a[0] === 'copy') { copy(cite(ci, pi)); sh.close(); }
        else if (a[0] === 'share') { sh.close(); share(cite(ci, pi)); }
        else if (a[0] === 'say') { sh.close(); sayFrom(ci, pi); }
        else if (a[0] === 'pic') { sh.close(); quotePic(ci, pi); }
      });
      grid.appendChild(b);
    });
  }
  function noteSheet(n, ci, pi) {
    var k = ci + '.' + pi, s = st(), body = el('div', 'bk-notebox');
    var ta = el('textarea', 'j-input bk-ta'); ta.rows = 5; ta.setAttribute('dir', 'auto'); ta.placeholder = L('اكتب ما استفدته من هذه الفقرة…', 'What did you take from this paragraph…'); ta.value = s.notes[k] ? s.notes[k].t : '';
    body.appendChild(ta);
    var row = el('div', 'bk-noterow');
    var ok = el('button', 'j-btn j-btn--primary'); ok.type = 'button'; ok.textContent = L('حفظ', 'Save');
    row.appendChild(ok);
    if (s.notes[k]) { var del = el('button', 'j-btn j-btn--gray'); del.type = 'button'; del.textContent = L('حذف', 'Delete'); row.appendChild(del); del.addEventListener('click', function () {   var go = function () { var s2 = st(); delete s2.notes[k]; if (!save(s2)) return; sh.close(); drawChapter(cur.c, topPara(), true); }; if (!root.JawnaUI || !JawnaUI.confirm) return go(); JawnaUI.confirm({ title: L('حذف الملاحظة؟', 'Delete this note?'), text: String((s.notes[k] && s.notes[k].t) || '').slice(0, 120), ok: L('حذف', 'Delete'), cancel: L('إلغاء', 'Cancel'), destructive: true }).then(function (ok) { if (ok) go(); }); }); }
    body.appendChild(row);
    var sh = JawnaUI.sheet({ title: L('ملاحظة', 'Note'), body: body, detents: ['fit'] });
    ok.addEventListener('click', function () { var v = ta.value.trim(), s2 = st(); if (v) s2.notes[k] = { t: v.slice(0, 2000), at: Date.now() }; else delete s2.notes[k]; if (!save(s2)) return; sh.close(); drawChapter(cur.c, topPara(), true); toast(L('حُفظت الملاحظة', 'Note saved'), 'pencil'); });
    setTimeout(function () { try { ta.focus(); } catch (_) {} }, 350);
  }

   
  var lastY = 0;
  function rbarPaint(frac) {
    var c = book && cur.c != null && book.ch[cur.c], t = $('bk-rtext'); if (!c || !t) return;
    var pct = Math.min(100, Math.floor(100 * (c.off + c.len * frac) / book.len)), left = Math.ceil(c.len * (1 - frac) / 1000);
    t.textContent = LT('قرأت {p} من الكتاب', '{p} of the book', { p: pctT(pct) }) + ' · ' + (frac >= 0.995 ? L('آخر الفصل', 'end of chapter') : LT('بقي {m} في الفصل', '{m} left in chapter', { m: minsText(Math.max(1, left)) }));  
  }
  function tocSheet() {
    if (!book) return;
    var s = st(), body = el('div', 'bk-tocsheet'), ul = el('ul', 'j-list bk-toc'), sh = null;
    book.ch.forEach(function (c) {
      var li = el('li'), b = el('button', 'j-row bk-tocrow' + (c.i === cur.c ? ' is-cur' : '')); b.type = 'button';
      b.innerHTML = '<span class="bk-num' + (s.read[c.i] ? ' is-done' : '') + '">' + (s.read[c.i] ? icon('check') : ar(c.i + 1)) + '</span><span class="j-row__body"><span class="j-row__title"' + ctl(c) + '>' + esc(ct(c)) + '</span><span class="j-row__sub">' + esc(pgLabel(c.pg)) + ' · ' + esc(minsText(mins(c.len))) + (c.i === cur.c ? ' · <b class="bk-here">' + esc(L('أنت هنا', 'You are here')) + '</b>' : '') + '</span></span>';
      b.addEventListener('click', function () { if (sh) sh.close(); setTimeout(function () { openAt(c.i, 0); }, 180); });
      li.appendChild(b); ul.appendChild(li);
    });
    body.appendChild(ul);
    sh = JawnaUI.sheet({ title: L('الفهرس', 'Contents') + ' · ' + (en() && uiLang() !== 'en' ? LT('الفصول: {n}', 'Chapters: {n}', { n: book.ch.length }) : L(chAr(book.ch.length), book.ch.length + (book.ch.length === 1 ? ' chapter' : ' chapters'))),   body: body, detents: ['large'] });
    setTimeout(function () { var x = body.querySelector('.is-cur'); if (x) try { x.scrollIntoView({ block: 'center' }); } catch (_) {} }, 80);
  }
  function turn(d) {
    var se = doc.scrollingElement || doc.documentElement, max = se.scrollHeight - root.innerHeight, step = root.innerHeight - Math.max(70, navH() + 24);
    doc.documentElement.classList.add('bk-imm'); act();
    if (d > 0 && root.scrollY >= max - 4) { if (cur.c + 1 < book.ch.length) { markRead(cur.c); openAt(cur.c + 1, 0); } else toast(L('تمّ الكتاب بحمد الله', 'You finished the book, alhamdulillah'), 'check-circle'); return; }
    if (d < 0 && root.scrollY <= 4) { if (cur.c > 0) openAt(cur.c - 1, 0); return; }
    root.scrollTo(0, Math.max(0, Math.min(max, root.scrollY + d * step)));
  }
  function np(name, method) { var C = root.Capacitor, hd = C && C.PluginHeaders && C.PluginHeaders.find(function (h) { return h.name === name; }); if (!C || !C.isNativePlatform || !C.isNativePlatform() || !hd || !hd.methods || !hd.methods.some(function (m) { return m.name === method; })) return null; return (C.Plugins && C.Plugins[name]) || (C.registerPlugin && C.registerPlugin(name)); }
  function quotePic(ci, pi) {
    var raw = shown(ptext(book.ch[ci].p[pi])).replace(/\s+/g, ' ').trim(); if (raw.length > 560) raw = raw.slice(0, 540).replace(/\s+\S*$/, '') + ' …';
    var W = 1080, H = 1350, cv = el('canvas'), g = cv.getContext('2d'); cv.width = W; cv.height = H;
    var night = doc.documentElement.classList.contains('bk-bg-night') || doc.documentElement.classList.contains('bk-bg-dim'), bg = night ? '#141412' : '#f5eedd', ink = night ? '#e6dfcf' : '#3a2e20', acc = night ? '#d9b65a' : '#1d6b4b';
    var ready = doc.fonts && doc.fonts.load ? Promise.all([doc.fonts.load('52px "Fawz naskh"'), doc.fonts.load('700 40px "Fawz naskh"')]).catch(function () {}) : Promise.resolve();
    ready.then(function () {
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.strokeStyle = acc; g.globalAlpha = 0.5; g.lineWidth = 3; g.strokeRect(48, 48, W - 96, H - 96); g.globalAlpha = 0.25; g.strokeRect(62, 62, W - 124, H - 124); g.globalAlpha = 1;
      g.fillStyle = acc; g.font = '700 120px "Fawz naskh", serif'; g.textAlign = 'center'; g.fillText('❝', W / 2, 210);
      g.direction = 'rtl'; var fs = 54, lines = [], lh;
      for (; fs >= 30; fs -= 2) {
        g.font = fs + 'px "Fawz naskh", "Noto Naskh Arabic", serif'; lh = Math.round(fs * 1.9); lines = []; var line = '';
        raw.split(' ').forEach(function (w) { var t = line ? line + ' ' + w : w; if (g.measureText(t).width > W - 220 && line) { lines.push(line); line = w; } else line = t; });
        if (line) lines.push(line);
        if (lines.length * lh <= 760) break;
      }
      g.fillStyle = ink; var y0 = 300 + Math.max(0, (760 - lines.length * lh) / 2) + fs;
      lines.forEach(function (l, i) { g.fillText(l, W / 2, y0 + i * lh); });
      g.fillStyle = acc; g.fillRect(W / 2 - 60, 1120, 120, 4);
      g.fillStyle = ink; g.font = '700 42px "Fawz naskh", serif'; g.fillText(book.title || META.t, W / 2, 1185);
      g.globalAlpha = 0.7; g.font = '32px "Fawz naskh", serif'; g.fillText((book.author || META.a) + ' · ' + pgLabel(book.ch[ci].pg), W / 2, 1232); g.globalAlpha = 0.5; g.font = '26px "Fawz naskh", serif'; g.fillText('المطوع', W / 2, 1272); g.globalAlpha = 1;
      cv.toBlob(function (blob) { if (!blob) return; sharePic(cv, blob); }, 'image/png');
    });
  }
  function sharePic(cv, blob) {
    var name = 'fawz-' + (META ? META.id : 'book') + '-quote.png', file = null; try { file = new File([blob], name, { type: 'image/png' }); } catch (_) {}
    var media = np('FawzMedia', 'shareImage'), store = np('FawzMedia', 'saveImage'), sheet = np('Share', 'share'), b64 = function () { return cv.toDataURL('image/png').split(',')[1]; };
    var done = function () {}, fail = function (e) { if (e && (e.name === 'AbortError' || /cancel|dismiss/i.test(String(e.message)))) return; dl(); };
    function dl() { var u = URL.createObjectURL(blob), a = el('a'); a.href = u; a.download = name; doc.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 10000); toast(L('حُفظت الصورة', 'Picture saved'), 'image'); }
    try {
      if (media) media.shareImage({ base64: b64(), filename: name, title: META ? META.t : '' }).then(done, fail);
      else if (store && sheet) store.saveImage({ base64: b64(), filename: name }).then(function (r) { return sheet.share({ files: [r.uri], title: META ? META.t : '' }); }).then(done, fail);
      else if (file && navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: META ? META.t : '' }).then(done, fail);
      else dl();
    } catch (e) { dl(); }
  }

   
  function aaSheet() {
    var p = prefs(), body = el('div', 'bk-aa');
    function seg(label, key, opts) {
      var w = el('div', 'bk-aarow'); w.appendChild(el('span', 'bk-aalab', label));
      var sg = el('div', 'j-seg'); opts.forEach(function (o) { var b = el('button', null, o[1]); if (o[2]) { b.setAttribute('data-no-i18n', ''); b.setAttribute('lang', 'ar'); } b.type = 'button'; b.value = String(o[0]); b.setAttribute('aria-checked', String(String(p[key]) === String(o[0]))); sg.appendChild(b); });
      sg.addEventListener('change', function (e) { var v = e.detail.value; p[key] = key === 'lh' ? +v : key === 'hk' || key === 'wake' ? v === 'true' : v; savePrefs(p); if (key === 'mode' && v === 'page') toast(L('اضغط يسار الشاشة للصفحة التالية ويمينها للسابقة، ووسطها لإخفاء الأزرار. ضغطة مطوّلة على فقرة تفتح خياراتها.', 'Tap the left side for the next page, the right side to go back, the middle to hide the buttons. Long-press a paragraph for its options.'), 'info'); });
      w.appendChild(sg); body.appendChild(w);
    }
    var sz = el('div', 'bk-aarow'); sz.appendChild(el('span', 'bk-aalab', L('حجم الخط', 'Text size')));
    var sb = el('div', 'bk-size');
    var glyph = /^(ar|ur|fa|ps|sd|ug)$/.test(uiLang()) ? 'ع' : 'A';  
    var minus = el('button', 'j-icon-btn j-icon-btn--filled'); minus.type = 'button'; minus.innerHTML = '<span aria-hidden="true" style="font-size:14px;font-weight:700">' + glyph + '</span>'; minus.setAttribute('aria-label', L('أصغر', 'Smaller'));
    var pct = function () { return ar(Math.round(p.fs / 20 * 100)) + (uiLang() === 'ar' ? '٪' : '%'); }, val = el('span', 'bk-sizev', pct());  
    var plus = el('button', 'j-icon-btn j-icon-btn--filled'); plus.type = 'button'; plus.innerHTML = '<span aria-hidden="true" style="font-size:22px;font-weight:700">' + glyph + '</span>'; plus.setAttribute('aria-label', L('أكبر', 'Bigger'));
    function lim() { minus.disabled = p.fs <= 15; plus.disabled = p.fs >= 34; }
    function bump(d) { p.fs = Math.max(15, Math.min(34, p.fs + d)); val.textContent = pct(); lim(); savePrefs(p); haptic(); }
    lim();
    minus.addEventListener('click', function () { bump(-1); }); plus.addEventListener('click', function () { bump(1); });
    sb.appendChild(minus); sb.appendChild(val); sb.appendChild(plus); sz.appendChild(sb); body.appendChild(sz);
    var fontA = /^(fa|ur|ps|sd|ku|ug|pa)$/.test(uiLang()), fontN = function (a, e) { return fontA || uiLang() === 'ar' ? a : e; };  
    seg(L('التشكيل', 'Harakat'), 'hk', [[true, L('مع التشكيل', 'Show')], [false, LK('بدون', 'تشكيل', 'Hide')]]);
    seg(L('الخط', 'Font'), 'font', [['naskh', fontN('نسخ', 'Naskh'), fontA], ['lateef', fontN('لطيف', 'Lateef'), fontA], ['sys', L('خط الجهاز', 'System')]]);
    seg(L('تباعد الأسطر', 'Line spacing'), 'lh', [[1.7, LK('ضيق', 'سطر', 'Tight')], [1.95, LK('عادي', 'سطر', 'Normal')], [2.25, LK('واسع', 'سطر', 'Wide')]]);
    seg(L('لون الصفحة', 'Page'), 'bg', [['app', LK('التطبيق', 'لون', 'App')], ['paper', LK('ورقي', 'لون', 'Paper')], ['night', L('ليلي', 'Night')], ['dim', LK('خافت', 'لون', 'Dim')]]);
    seg(L('طريقة القراءة', 'Reading'), 'mode', [['scroll', L('تمرير', 'Scroll')], ['page', L('صفحات بالضغط', 'Tap pages')]]);
    if ('wakeLock' in navigator) seg(L('إبقاء الشاشة', 'Keep screen on'), 'wake', [[true, LK('نعم', 'شاشة', 'On')], [false, LK('لا', 'شاشة', 'Off')]]);
    JawnaUI.sheet({ title: L('شكل القراءة', 'Reading look'), body: body, detents: ['fit'] });
    if (root.JawnaUI) JawnaUI.wire(body);
  }
  var wl = null;
  function wake() {
    var want = prefs().wake && cur.c != null && !$('bk-read').hidden && doc.visibilityState === 'visible';
    if (want && !wl && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { wl = l; l.addEventListener('release', function () { wl = null; }); }).catch(function () {});
    else if (!want && wl) { try { wl.release(); } catch (_) {} wl = null; }
  }

   
  var canSay = false, saying = null;
  function sayFrom(ci, pi) {
    if (!root.FawzSay) return;
    if (cur.c !== ci) drawChapter(ci, pi, true);
    saying = { c: ci, p: pi, paused: false }; $('bk-player').hidden = false; doc.documentElement.classList.add('bk-saying');
    sayPara();
  }
  function sayPara() {
    if (!saying) return;
    var c = book.ch[saying.c];
    if (saying.p >= c.p.length) {
      markRead(saying.c);
      if (saying.c + 1 >= book.ch.length) return stopSay();
      saying.c++; saying.p = 0; drawChapter(saying.c, 0, true);
    }
    var me = saying, n = $('bk-read').querySelector('[data-p="' + me.p + '"]');
    $('bk-read').querySelectorAll('.is-say').forEach(function (x) { x.classList.remove('is-say'); });
    if (n) { n.classList.add('is-say'); var r = n.getBoundingClientRect(); if (r.top < navH() || r.bottom > root.innerHeight - 90) root.scrollTo({ top: r.top + root.scrollY - navH() - 16, behavior: 'smooth' }); }
    $('bk-ptext').textContent = L('يقرأ:', 'Reading:') + ' ' + ct(c);
    FawzSay.speak(plain(ptext(c.p[me.p])), { lang: 'ar', rate: 0.95, onend: function (ok) { if (saying !== me || me.paused) return; if (ok) { me.p++; sayPara(); } else stopSay(); } });
  }
  function stopSay() { saying = null; try { FawzSay.stop(true); } catch (_) {} $('bk-player').hidden = true; doc.documentElement.classList.remove('bk-saying'); var r = $('bk-read'); if (r) r.querySelectorAll('.is-say').forEach(function (x) { x.classList.remove('is-say'); }); setPP(false); }
  function setPP(paused) { $('bk-pp').innerHTML = icon(paused ? 'play' : 'pause'); $('bk-pp').setAttribute('aria-label', paused ? L('متابعة', 'Resume') : L('إيقاف مؤقت', 'Pause')); }

   
  var lastHash = null;

  

  var shelfCat = 'all', shelfQ = '', shelfAu = '';
   
  var AUD = {};
  function scholars() { var m = {}, o = []; BOOKS.forEach(function (b) { if (!m[b.a]) { m[b.a] = { a: b.a, ae: b.ae, n: 0 }; o.push(m[b.a]); } m[b.a].n++; }); return o.filter(function (x) { return x.n >= 2; }).sort(function (x, y) { return y.n - x.n; }); }
  function bookState(b) { var s = rj('jawna.books.' + b.id, null) || {}, nRead = s.read ? Object.keys(s.read).length : 0, tot = s.n || 0; return { pct: typeof s.pc === 'number' ? Math.min(100, s.pc) : tot ? Math.min(100, Math.round(nRead / tot * 100)) : 0, started: !!(s.pos || nRead), at: (s.pos && s.pos.at) || 0 }; }
  function drawShelf() {
    doc.documentElement.classList.remove('bk-reading', 'bk-imm');
    var box = $('bk-home'); box.innerHTML = ''; $('bk-read').hidden = true; box.hidden = false;
    $('bk-navtitle').textContent = L('المكتبة', 'Library'); try { document.title = L('المكتبة', 'Library') + L(' · المطوع', ' · Al Mutawwa'); } catch (e) {}
    setBack('/islam/home/', L('القائمة', 'Menu')); $('bk-listen').hidden = true; $('bk-bar').style.width = '0';
    var nv = doc.querySelector('.bk-nav'); if (nv) nv.classList.remove('bk-nt-off');
    box.appendChild(goalCard());
    var started = BOOKS.map(function (b) { return { b: b, st: bookState(b) }; }).filter(function (x) { return x.st.started && x.st.pct < 100; }).sort(function (x, y) { return y.st.at - x.st.at; }).slice(0, 8);
    if (started.length) {
      box.appendChild(el('h2', 'bk-shh', L('متابعة القراءة', 'Continue reading')));
      var row = el('div', 'bk-cont');
      started.forEach(function (x) {
        var a = el('a', 'bk-contc'); a.href = bookHref(x.b.id);
        a.innerHTML = '<b lang="ar">' + esc(x.b.t) + '</b><small>' + (en() ? '<span data-no-i18n>' + esc(x.b.ae) + '</span>' : esc(x.b.a)) + '</small><span class="bk-prog__bar"><i style="width:' + Math.max(3, x.st.pct) + '%"></i></span><small>' + esc(x.st.pct ? LT('قرأت {p}', '{p} read', { p: pctT(x.st.pct) }) : L('بدأته', 'Started')) + '</small>';
        row.appendChild(a);
      });
      box.appendChild(row);
    }
    box.appendChild(el('h2', 'bk-shh', L('العلماء', 'Scholars')));
    var aus = el('div', 'bk-cont bk-aus');
    scholars().forEach(function (x) {
      var bt = el('button', 'bk-contc bk-auc'); bt.type = 'button'; bt.value = x.a; bt.setAttribute('aria-pressed', String(shelfAu === x.a));
      bt.innerHTML = '<b lang="ar" data-no-i18n>' + esc(x.a) + '</b>' + (en() ? '<small data-no-i18n>' + esc(x.ae) + '</small>' : '') + (AUD[x.a] ? '<small>' + esc(LT('ت {n}هـ', 'd. {n} AH', { n: ar(AUD[x.a]) })) + '</small>' : '') + '<small>' + esc(uiLang() === 'ar' || uiLang() === 'en' ? L(booksAr(x.n), x.n + (x.n === 1 ? ' book' : ' books')) : booksN(x.n)) + '</small>';
      aus.appendChild(bt);
    });
    box.appendChild(aus);
        var sr = el('div', 'j-search bk-search');
    sr.innerHTML = icon('search') + '<input type="search" enterkeyhint="search" autocomplete="off" placeholder="' + esc(L('ابحث عن كتاب أو مؤلف', 'Search a book or author')) + '" aria-label="' + esc(L('ابحث عن كتاب أو مؤلف', 'Search a book or author')) + '"><button class="j-search__clear" type="button" aria-label="' + esc(L('مسح', 'Clear')) + '" hidden>' + icon('xmark') + '</button>';
    box.appendChild(sr);
    var chips = el('div', 'bk-chips'); chips.setAttribute('role', 'tablist');
    CATS.forEach(function (c) {
      var n = c[0] === 'all' ? BOOKS.length : BOOKS.filter(function (b) { return b.c === c[0]; }).length;
      var bt = el('button', 'bk-chip'); bt.type = 'button'; bt.setAttribute('role', 'tab'); bt.setAttribute('aria-selected', String(shelfCat === c[0])); bt.value = c[0];
      bt.innerHTML = esc(c[0] === 'stories' && uiLang() !== 'ar' ? (STORIES[uiLang()] || c[2]) : L(c[1], c[2]))   + ' <small>' + esc(ar(n)) + '</small>'; chips.appendChild(bt);
    });
    box.appendChild(chips);
    var cnt = el('p', 'bk-count'); box.appendChild(cnt);
    var ul = el('ul', 'j-list bk-toc bk-shelf'); box.appendChild(ul);
    var inp = sr.querySelector('input'); inp.value = shelfQ;
    if (root.JawnaUI) JawnaUI.wire(box);
    var paintGen = 0, io = null, tail = null, curChunk = function () {};
    function paint() {
      var q = norm(shelfQ.trim().toLowerCase());
      var list = BOOKS.filter(function (b) { if (shelfCat !== 'all' && b.c !== shelfCat) return false; if (shelfAu && b.a !== shelfAu) return false; if (!q) return true; return norm([b.t, b.a, b.s].join(' ')).indexOf(q) >= 0 || [b.e, b.ae, b.se].join(' ').toLowerCase().indexOf(q) >= 0; });
      cnt.textContent = uiLang() === 'ar' || uiLang() === 'en' ? L(booksAr(list.length), list.length + (list.length === 1 ? ' book' : ' books')) : uiLang() === 'tr' ? list.length + ' kitap'   : booksN(list.length);    
      ul.innerHTML = '';
      if (!list.length) { var e = el('li', 'bk-empty'); e.innerHTML = icon('search') + '<p>' + esc(L('لا كتاب بهذا الاسم. جرّب كلمة أخرى.', 'No book by that name. Try another word.')) + '</p>'; ul.appendChild(e); return; }
      

      var gen = ++paintGen, at = 0;
      function row(b) {
        var x = bookState(b), li = el('li'), a = el('a', 'j-row bk-tocrow'); a.href = bookHref(b.id);
        var offl = REMOTE && isSaved(b) && b.h ? ' · <span class="bk-offb">' + icon('check-circle-fill') + esc(L('دون إنترنت', 'Offline')) + '</span>' : '';
        a.innerHTML = '<span class="bk-num' + (x.pct >= 100 ? ' is-done' : '') + '">' + (x.pct >= 100 ? icon('check') : ar(BOOKS.indexOf(b) + 1)) + '</span><span class="j-row__body"><span class="j-row__title" lang="ar" data-no-i18n>' + esc(b.t) + '</span><span class="j-row__sub">' +
          (en() ? '<span data-no-i18n dir="ltr">'   + esc(b.e) + (/^Part \d+/.test(b.se || '') ? ' · ' + esc(b.se.match(/^Part \d+/)[0]) : '')   + ' · <span class="bk-au" style="display:inline-block">' + esc(b.ae) + '</span></span>' : esc(b.a + ' · ' + b.s)) +
          (x.started ? ' · <b class="bk-here">' + esc(x.pct ? LT('قرأت {p}', '{p} read', { p: pctT(x.pct) }) : L('بدأته', 'Started')) + '</b>' : '') + offl + '</span></span><svg class="ji j-row__chev" aria-hidden="true"><use href="' + SPRITE + 'chevron-right"/></svg>';
        li.appendChild(a); return li;
      }
      function chunk(n) {
        if (gen !== paintGen) return;
        var f = document.createDocumentFragment(), end = Math.min(list.length, at + n);
        for (; at < end; at++) f.appendChild(row(list[at]));
        ul.appendChild(f);
        if (at < list.length) { ul.appendChild(tail); if (!io) chunk(n); else { io.unobserve(tail); io.observe(tail); } } else if (tail.parentNode) tail.remove();
      }
      if (!tail) { tail = el('li', 'bk-more'); tail.setAttribute('aria-hidden', 'true'); }
      if (!io && root.IntersectionObserver) io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) curChunk(80); }, { rootMargin: '1200px 0px' });
      curChunk = chunk;
      if (io) io.disconnect();
      chunk(40);
    }
    var t = null;
    inp.addEventListener('input', function () { shelfQ = inp.value; clearTimeout(t); t = setTimeout(paint, 120); });
    aus.addEventListener('click', function (e) { var bt = e.target.closest('.bk-auc'); if (!bt) return; shelfAu = shelfAu === bt.value ? '' : bt.value; aus.querySelectorAll('.bk-auc').forEach(function (x) { x.setAttribute('aria-pressed', String(x.value === shelfAu)); }); haptic(); paint(); try { cnt.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (_) {} });
    chips.addEventListener('click', function (e) { var bt = e.target.closest('.bk-chip'); if (!bt) return; shelfCat = bt.value; chips.querySelectorAll('.bk-chip').forEach(function (x) { x.setAttribute('aria-selected', String(x === bt)); }); haptic(); paint(); });
    paint(); root.scrollTo(0, 0);
  }

   
  var STATS = 'jawna.books.stats';
  function dkey(d) { d = d || new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function stats() { var s = rj(STATS, null); if (!s || typeof s !== 'object') s = {}; s.d = s.d && typeof s.d === 'object' ? s.d : {}; s.goal = [5, 10, 15, 20, 30, 60].indexOf(+s.goal) >= 0 ? +s.goal : 10; return s; }
  function streak(s) { var n = 0, d = new Date(), need = s.goal * 60; if ((s.d[dkey(d)] || 0) < need) d.setDate(d.getDate() - 1); while ((s.d[dkey(d)] || 0) >= need && n < 999) { n++; d.setDate(d.getDate() - 1); } return n; }
  function goalCard() {
    var s = stats(), mt = Math.floor((s.d[dkey()] || 0) / 60), pct = Math.min(100, Math.round(100 * mt / s.goal)), sk = streak(s);
    var c = el('button', 'bk-goal'); c.type = 'button';
    c.innerHTML = '<span class="bk-goal__ring" style="--p:' + pct + '">' + (pct >= 100 ? icon('check') : '<b>' + esc(ar(mt)) + '</b>') + '</span><span class="bk-goal__txt"><b>' + esc(pct >= 100 ? L('أتممت هدف اليوم', 'Today’s goal done') : (uiLang() !== 'ar' && uiLang() !== 'en' ? L('هدف اليوم', 'Today’s goal') + (uiLang() === 'fr' ? '\u202f: ' : ': ')   + mt + ' / ' + s.goal + ' ' + L('دقائق', 'min')   : L('قراءة اليوم: ' + ar(mt) + ' من ' + ar(s.goal) + (s.goal <= 10 ? ' دقائق' : ' دقيقة')  , 'Read today: ' + mt + ' of ' + s.goal + ' min'))) + '</b><small>' + (sk ? icon('flame-fill') + esc(PL(sk, '{n} يوم متتالٍ', L(sk === 1 ? 'يوم واحد' : sk === 2 ? 'يومان متتاليان' : ar(sk) + (sk % 100 >= 3 && sk % 100 <= 10 ? ' أيام متتالية' : ' يومًا متتاليًا'),   sk + (sk === 1 ? ' day' : ' days') + ' in a row'))) : esc(L('اقرأ كل يوم قليلًا. اضغط لتغيير الهدف.', 'Read a little every day. Tap to change the goal.'))) + '</small></span>';
    c.addEventListener('click', goalSheet);
    return c;
  }
  function goalSheet() {
    var s = stats(), body = el('div', 'bk-aa'), w = el('div', 'bk-aarow'); w.appendChild(el('span', 'bk-aalab', L('هدف القراءة اليومي (دقائق)', 'Daily reading goal (minutes)')));
    var sg = el('div', 'j-seg'); [5, 10, 15, 30, 60].forEach(function (m) { var b = el('button', null, L(ar(m), String(m))); b.setAttribute('aria-label', L(ar(m) + (m <= 10 ? ' دقائق' : ' دقيقة'), m + ' minutes')); b.type = 'button';   b.value = String(m); b.setAttribute('aria-checked', String(s.goal === m)); sg.appendChild(b); });
    w.appendChild(sg); body.appendChild(w);
    var days = el('div', 'bk-week'), d = new Date(); d.setDate(d.getDate() - 6);
    for (var i = 0; i < 7; i++) { var m = Math.floor((s.d[dkey(d)] || 0) / 60), cell = el('span', 'bk-day' + (m >= s.goal ? ' is-met' : '') + (i === 6 ? ' is-today' : '')); var lg80 = 'ar'; try { lg80 = JawnaSettings.lang() || 'ar'; } catch (_) {} var dn80 = ''; try { dn80 = new Intl.DateTimeFormat(lg80 === 'ku' ? 'ckb' : lg80, { weekday: lg80 === 'ar' ? 'long' : 'short' }).format(d); if (lg80 === 'ar') dn80 = 'حنثرخجس'.charAt(d.getDay()); } catch (_) {} cell.innerHTML = '<i style="height:' + Math.max(4, Math.min(100, Math.round(100 * m / Math.max(1, s.goal)))) + '%"></i><small>' + esc(ar(m)) + '</small><small class="bk-dn" data-no-i18n>' + esc(dn80) + '</small>';   days.appendChild(cell); d.setDate(d.getDate() + 1); }
    body.appendChild(el('span', 'bk-aalab', L('آخر ٧ أيام (دقائق)', 'Last 7 days (minutes)'))); body.appendChild(days);
    sg.addEventListener('change', function (e) { var s2 = stats(); s2.goal = +e.detail.value; wj(STATS, s2); if (!META) drawShelf(); });
    JawnaUI.sheet({ title: L('هدف القراءة', 'Reading goal'), body: body, detents: ['fit'] });
    if (root.JawnaUI) JawnaUI.wire(body);
  }
  var lastAct = Date.now();
  function act() { lastAct = Date.now(); }
  function tickRead() {
    if (cur.c == null || $('bk-read').hidden || doc.visibilityState !== 'visible') return;
    if (Date.now() - lastAct > 120000 && !saying) return;  
    var s = stats(), k = dkey(), before = s.d[k] || 0; s.d[k] = before + 15;
    var keys = Object.keys(s.d); if (keys.length > 70) keys.sort(function (x, y) { return new Date(x) - new Date(y); }).slice(0, keys.length - 70).forEach(function (x) { delete s.d[x]; });
    wj(STATS, s);
    if (before < s.goal * 60 && s.d[k] >= s.goal * 60) toast(L('أتممت هدف القراءة اليوم، بارك الله فيك', 'You reached today’s reading goal'), 'flame-fill');
  }

  function route() {
    if (!META) { drawShelf(); return; }
    if (!book) return;
    var m = /^#c=(\d{1,3})(?:\.(\d{1,4}))?$/.exec(location.hash);
    lastHash = location.hash;
    if (m && book.ch[+m[1] - 1]) { drawChapter(+m[1] - 1, m[2] ? +m[2] - 1 : 0); }
    else { if (saying) stopSay(); cur.c = null; doc.documentElement.classList.remove('bk-reading', 'bk-imm'); $('bk-read').hidden = true; $('bk-home').hidden = false; drawHome(); root.scrollTo(0, 0); wake(); }
  }

  function start() {
    applyPrefs();
    var home = $('bk-home');
    home.innerHTML = '<div class="bk-loading"><span class="j-skel j-skel--text"></span><span class="j-skel j-skel--text" style="width:70%"></span></div>';
    $('bk-back').addEventListener('click', function (e) { if (cur.c != null && !$('bk-read').hidden) { e.preventDefault(); location.hash = ''; } });
    $('bk-aa').addEventListener('click', aaSheet);
    $('bk-listen').addEventListener('click', function () { if (saying) stopSay(); else sayFrom(cur.c, topPara()); });
    $('bk-pp').addEventListener('click', function () { if (!saying) return; if (saying.paused) { saying.paused = false; setPP(false); sayPara(); } else { saying.paused = true; try { FawzSay.stop(true); } catch (_) {} setPP(true); } });
    $('bk-pstop').addEventListener('click', stopSay);
    var rb = el('div', 'bk-rbar'); rb.id = 'bk-rbar'; rb.innerHTML = '<button type="button" class="j-icon-btn" id="bk-rtoc" aria-label="' + esc(L('الفهرس', 'Contents')) + '">' + icon('checklist') + '</button><span id="bk-rtext"></span>'; doc.body.appendChild(rb);
    $('bk-rtoc').addEventListener('click', tocSheet);
    $('bk-navtitle').addEventListener('click', function () { if (cur.c != null && !$('bk-read').hidden) tocSheet(); });
    var lp = null, lpFired = false, tx0 = 0, ty0 = 0, tt0 = 0;
    $('bk-read').addEventListener('click', function (e) {
      act();
      if (lpFired) { lpFired = false; return; }
      if (e.target.closest('button,a,textarea,input')) return;
      var sel = root.getSelection && root.getSelection(); if (sel && String(sel).trim()) return;
      if (prefs().mode === 'page') { var x = e.clientX / root.innerWidth; if (x < 0.3) turn(1); else if (x > 0.7) turn(-1); else doc.documentElement.classList.toggle('bk-imm'); return; }
      var n = e.target.closest('[data-p]'); if (!n) return;
      paraSheet(n);
    });
     
    $('bk-read').addEventListener('touchstart', function (e) { var t = e.touches[0]; tx0 = t.clientX; ty0 = t.clientY; tt0 = Date.now(); lpFired = false; clearTimeout(lp); if (prefs().mode !== 'page') return; var n = e.target.closest('[data-p]'); if (n) lp = setTimeout(function () { lpFired = true; haptic(); paraSheet(n); }, 520); }, { passive: true });
    $('bk-read').addEventListener('touchmove', function (e) { var t = e.touches[0]; if (Math.abs(t.clientX - tx0) > 10 || Math.abs(t.clientY - ty0) > 10) clearTimeout(lp); }, { passive: true });
    $('bk-read').addEventListener('touchend', function (e) { clearTimeout(lp); if (prefs().mode !== 'page') return; var t = e.changedTouches[0], dx = t.clientX - tx0, dy = t.clientY - ty0; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy) && Date.now() - tt0 < 700) { lpFired = true; setTimeout(function () { lpFired = false; }, 400); turn(dx > 0 ? 1 : -1); } }, { passive: true });
    $('bk-read').addEventListener('contextmenu', function (e) { if (prefs().mode !== 'page') return; var n = e.target.closest('[data-p]'); if (n) { e.preventDefault(); if (!lpFired) paraSheet(n); } });
    doc.addEventListener('keydown', function (e) { act(); if (cur.c == null || $('bk-read').hidden || prefs().mode !== 'page' || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) || doc.querySelector('.j-sheet')) return; if (e.key === 'ArrowLeft' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); turn(1); } else if (e.key === 'ArrowRight' || e.key === 'PageUp') { e.preventDefault(); turn(-1); } });
    ['touchstart', 'pointerdown', 'wheel'].forEach(function (t) { root.addEventListener(t, act, { passive: true }); });
    setInterval(tickRead, 15000);
    root.addEventListener('scroll', function () { act(); onScroll(); }, { passive: true });
    root.addEventListener('hashchange', function () { if (location.hash !== lastHash) route(); });
    doc.addEventListener('visibilitychange', wake);
    if (root.FawzSay) FawzSay.ready('ar').then(function (ok) { canSay = !!ok; if (cur.c != null) $('bk-listen').hidden = !canSay; });
    var g0 = uiLang(); if (g0 !== 'ar' && g0 !== 'en' && root.JawnaSettings && JawnaSettings.whenI18nReady) JawnaSettings.whenI18nReady().then(function () { if (!META) drawShelf(); else if (book && cur.c == null) drawHome(); });  
    if (!META) { drawShelf(); return; }
    load().then(route, function () {
      home.innerHTML = '';
      var e = el('div', 'bk-empty'); e.innerHTML = icon('wifi-off') + '<p>' + esc(L('افتح الكتاب مرة واحدة مع الاتصال، وبعدها يعمل دون إنترنت.', 'Open the book once online, then it works offline.')) + '</p>';
      home.appendChild(e);
      root.addEventListener('online', function () { load().then(route); }, { once: true });
    });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
})(window);
