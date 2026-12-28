 
 
 
(function (root) {
  'use strict';

   
  function dayNumber(d) { return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
   
  function order(n, seed) { var a = [], r = rng(seed), i, j, t; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(n, seed, d) { if (!n) return -1; var o = order(n, seed), k = dayNumber(d) % n; return o[(k + n) % n]; }
  var SEEDS = { verse: 0x51A7E1, hadith: 0x4AD17, lesson: 0x1E550 };
  var core = { dayNumber: dayNumber, order: order, pick: pick, SEEDS: SEEDS, rng: rng };
  root.JawnaTodayCore = core;
  if (!root.document) return;

   
  var $ = function (id) { return document.getElementById(id); };
  var S = root.JawnaStreak || { mark: function () {}, get: function () { return { today: [], current: 0, best: 0, days: {} }; }, dayKey: function (d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }, addDays: function (k, n) { var p = k.split('-'), d = new Date(+p[0], p[1] - 1, +p[2] + n, 12); return this.dayKey(d); } };
  var V = '?v=7', HS_URL = '/islam/today/data/hadiths-short.json?v=1aff35acfdd7';      
   
  function ar(n) { return String(n).replace(/[٠-٩۰-۹]/g, function (d) { var i = '٠١٢٣٤٥٦٧٨٩'.indexOf(d); return String(i < 0 ? '۰۱۲۳۴۵۶۷۸۹'.indexOf(d) : i); }); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function svg(paths, cls) { return '<svg class="ji' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + paths + '</svg>'; }
  function sprite(name, cls) { return '<svg class="ji' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-' + name + '"/></svg>'; }
  var I = { tick: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', chev: '<path d="m15 5-7 7 7 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3Z"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6"/><path d="M12 17h.01"/>' };
  function readJSON(k, fb) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch (e) { return fb; } }
   
  var FZS = window.FawzSave || (window.FawzSave = (function () {
    var said = 0;
    function tell() {
      if (Date.now() - said < 10000) return; said = Date.now();
      var a = (document.documentElement.lang || 'ar').indexOf('ar') === 0;
      try { if (window.JawnaUI && window.JawnaUI.toast) window.JawnaUI.toast(a ? 'مساحة الجهاز ممتلئة، لم يُحفظ التغيير' : 'Phone storage is full. The change was not saved.', { icon: 'info' }); } catch (_) {}
    }
    return function (k, text, quiet) {
      var s; try { s = window.localStorage; if (!s) return false; } catch (e) { return false; }
      try { s.setItem(k, text); return true; } catch (e) {}
      try { for (var i = s.length - 1; i >= 0; i--) { var x = s.key(i); if (x && x.indexOf('jawna.words.') === 0) s.removeItem(x); } s.setItem(k, text); return true; } catch (e2) {}
      if (!quiet) tell(); return false;
    };
  })());
  function writeJSON(k, v) { return FZS(k, JSON.stringify(v)); }
  function getJSON(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  

  var DV_URL = '/islam/today/data/daily-verses-v1.json?v=c08d9b235bfb', DV_N = 379, HS_N = { a: 720, e: 60 }, CHUNK = 16, chunkP = {}, HT_LANGS = {"en":1,"ur":1,"id":1,"bn":1,"tr":1,"fr":1,"ms":1,"fa":1,"ru":1,"es":1,"de":1};  
  function stampOf(u) { return String(u).split('?v=')[1] || ''; }
  function chunk(dir, name, src, n) {
    var u = '/islam/today/data/' + dir + '/' + name + '.json?v=' + src;
    if (!chunkP[u]) chunkP[u] = getJSON(u).then(function (c) { if (!c || c.src !== src || c.n !== n) throw new Error('stale'); return c; });
    chunkP[u].catch(function () {});
    return chunkP[u];
  }
  function verseChunk(i) { return chunk('dv', String(Math.floor(i / CHUNK)), stampOf(DV_URL), DV_N).then(function (c) { var it = c.items[i % CHUNK]; if (!it) throw new Error('miss'); return { it: it, src: c.tafsir }; }); }
  function toast(t, ic) { if (root.JawnaUI) root.JawnaUI.toast(t, { icon: ic || 'check-circle', ms: 1900 }); }
  function copyText(text) {
    var done = function () { toast('تم النسخ'); };
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    fallback();
    function fallback() { var t = el('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { if (document.execCommand('copy')) done(); else toast(tx('تعذر النسخ', 'Could not copy'), 'info'); } catch (e) { toast('تعذر النسخ'); } t.remove(); }
  }
  function shareText(title, text) {
    if (navigator.share) { navigator.share({ title: title, text: text }).catch(function (e) { if (e.name !== 'AbortError') toast(tx('تعذّرت المشاركة', 'Could not share'), 'info'); }); return; }
    copyText(text);
  }
   

  var today = new Date(), todayKey = S.dayKey(today);
  var CACHE = 'jawna.today.cache', READ = 'jawna.today.read', QUIZ = 'jawna.today.quiz';
  var cache = readJSON(CACHE, null); if (!cache || cache.day !== todayKey) cache = { day: todayKey };
  function saveCache() { writeJSON(CACHE, cache); }

   
  function greeting(h) { return h >= 4 && h < 12 ? 'صباح الخير' : h >= 12 && h < 17 ? 'طاب نهارك' : h >= 17 && h < 22 ? 'مساء الخير' : 'ليلة طيبة'; }
   
  var OCC = {101:'رأس السنة الهجرية',109:'تاسوعاء',110:'عاشوراء',1001:'عيد الفطر',1208:'يوم التروية',1209:'يوم عرفة',1210:'عيد الأضحى',1211:'أيام التشريق',1212:'أيام التشريق',1213:'أيام التشريق'};
  function occasion(now, host, cls) {
    var o = ''; try { var h = window.JawnaSettings.hijriParts(now); o = OCC[h.m * 100 + h.d] || ''; } catch (e) {}
    var el = host.querySelector('.' + cls);
    if (!o) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('span'); el.className = cls; host.appendChild(el); }
    if (el.dataset.o !== o) { el.dataset.o = o; el.textContent = ''; var sp = document.createElement('span'); sp.setAttribute('aria-hidden', 'true'); sp.textContent = ' · '; var tx = document.createElement('span'); tx.textContent = o; el.appendChild(sp); el.appendChild(tx); }
  }
  function drawDay() {
    var now = new Date();
    $('greet').textContent = greeting(now.getHours());
    try { $('hijri').textContent = window.JawnaSettings.hijri(now,{locale:'ar-SA-u-ca-islamic-umalqura-nu-latn'}); } catch (e) { $('hijri').textContent = ''; }
    try { occasion(now, $('hijri'), 't-occ'); } catch (e) {}
    try { $('greg').textContent = new Intl.DateTimeFormat('ar-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now); } catch (e) { $('greg').textContent = now.toDateString(); }
  }
   
  var WEEK = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
   
   
  function wk84() { var lg = JawnaSettings.lang(), out = []; try { var f = new Intl.DateTimeFormat(lg === 'ku' ? 'ckb' : lg === 'pa' ? 'pa-Arab' : lg, { weekday: 'short', timeZone: 'UTC' }); for (var i = 0; i < 7; i++) out.push(f.format(new Date(Date.UTC(2024, 0, 6 + i))).replace(/\.$/, '')); return out; } catch (e) { return ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج']; } }
  var WEEK37 = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
  function day37(d) { var lg = (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang()) || 'ar'; if (lg === 'ar') return WEEK37[d.getDay()]; try { return new Intl.DateTimeFormat(lg, { weekday: 'short' }).format(d); } catch (e) { return WEEK[d.getDay()]; } }
  var monthAt = new Date(today.getFullYear(), today.getMonth(), 1);
  function plural(n, one, two, few, many) { return n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? ar(n) + ' ' + few : ar(n) + ' ' + many; }
   
  function dayWord82(n) { try { var l = window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang(); if (!l || l === 'ar' || l === 'en') return ''; var m = n === 0 && new Intl.PluralRules(l).select(0) === 'one' ? 5 : n, c = new Intl.PluralRules(l).select(m), J = JawnaSettings, ok = !J.i18nOk || J.i18nOk(), w = ok && J.t('يوم#' + c); if (!w || w === 'يوم#' + c) w = ok && J.t('يوم#other'); return w && w !== 'يوم#other' ? w : ''; } catch (e) { return ''; } }  
  try { root.addEventListener('jawna:i18n-ready', function () { drawStreak(); }); } catch (e) {}
  addEventListener('jawna:device-save', function (e) { try { var s = S.get(); if (e.detail && /^(saved|off)$/.test(e.detail.status) && !s.current && !s.best && !Object.keys(s.days || {}).length && sessionStorage.getItem('jawna.streak.seen1')) { sessionStorage.removeItem('jawna.streak.seen1'); drawStreak(); } } catch (_) {} });  
  function drawStreak() {
    var st = S.get(), k = st.day, doneToday = st.today.length > 0;
    $('cur').textContent = ar(st.current);
    var dw82 = dayWord82(st.current); $('cur-label').toggleAttribute('data-no-i18n', !!dw82);
    $('cur-label').textContent = dw82 ? dw82 : (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en')   ? (st.current === 1 ? 'day' : st.current === 0 ? 'days' : 'days in a row') : (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() !== 'ar' && st.current !== 1) ? (st.current === 0 ? 'أيام' : st.current <= 10 ? 'أيام متتالية' : 'يومًا متتاليًا')   : st.current === 0 ? 'أيام'   : st.current === 1 ? 'يوم' : st.current === 2 ? 'يومان متتاليان' : st.current >= 3 && st.current <= 10 ? 'أيام متتالية' : 'يومًا متتاليًا';
    $('best').textContent = ar(st.best); $('best').parentNode.classList.toggle('is-zero', !st.best || st.best <= st.current);    
    $('flame').classList.toggle('lit', doneToday);
    var isNew = !st.current && !st.best && !Object.keys(st.days || {}).length;
     
    try { if (!isNew) sessionStorage.setItem('jawna.streak.seen1', '1'); else if (sessionStorage.getItem('jawna.streak.seen1') === '1') isNew = false; } catch (e) {}
     
    $('flame').parentNode.parentNode.classList.toggle('t-new', isNew); $('t-first').hidden = !isNew;
     
    var hint = doneToday ? (st.current <= 1 ? 'بداية مباركة. عُد غدًا لتستمر.'   : '') : st.current > 0 ? 'سلسلتك مستمرة. أنجز عملًا واحدًا اليوم حتى لا تنقطع.' : '';
    $('streak-hint').textContent = hint; $('streak-hint').hidden = !hint;
     
    var rb = $('streak-repair'), rn = S.repairable ? S.repairable() : 0;
    if (rn && !rb) { rb = el('button', 'link-btn'); rb.id = 'streak-repair'; rb.type = 'button'; rb.addEventListener('click', function () { S.repair(); }); $('streak-hint').parentNode.insertBefore(rb, $('streak-hint').nextSibling); }
    if (rb) { rb.hidden = !rn; rb.textContent = 'أنقذ سلسلتك (' + ar(rn) + ' أيام): احسب أمس'; }
    var week = $('week'); week.textContent = '';
    for (var i = 6; i >= 0; i--) {
      var dk = S.addDays(k, -i), p = dk.split('-'), d = new Date(+p[0], p[1] - 1, +p[2], 12), on = st.days[dk] && st.days[dk].length;
      var li = el('li', (on ? 'on' : '') + (i === 0 ? ' today' : ''));
      var c = el('i'); if (on) c.innerHTML = '<svg viewBox="0 0 24 24">' + I.tick + '</svg>';
      var en12 = isEn();  
      li.appendChild(c); var lg42 = (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang()) || 'ar', oth42 = !en12 && lg42 !== 'ar';  
      li.appendChild(document.createTextNode(i === 0 && !oth42 ? (en12 ? 'Today' : 'اليوم') : en12 ? new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(d) : day37(d)));
      if (en12 || i || oth42) li.setAttribute('data-no-i18n', ''); var dn42 = ''; if (oth42) { try { dn42 = new Intl.DateTimeFormat(lg42, { weekday: 'long' }).format(d); } catch (e) {} } li.setAttribute('aria-label', dn42 ? dn42 + (on ? ' ✓' : '')   : en12 ? new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(d) + (on ? ': done' : ': not done') : new Intl.DateTimeFormat('ar', { weekday: 'long' }).format(d) + (on ? ': تم' : ': لم يتم'));
      week.appendChild(li);
    }
    if (!$('month').hidden) drawMonth();
  }
  function drawMonth() {
    var st = S.get(), y = monthAt.getFullYear(), m = monthAt.getMonth();
    $('m-title').textContent = new Intl.DateTimeFormat('ar-u-nu-latn', { month: 'long', year: 'numeric' }).format(monthAt);
    $('m-next').disabled = y === today.getFullYear() && m === today.getMonth();
    var oldest = S.addDays(st.day, -400).slice(0, 7), cur = y + '-' + ('0' + (m + 1)).slice(-2);
    $('m-prev').disabled = cur <= oldest;
     
    var days = $('m-days'); if (!days.childNodes.length) (isEn() ? ['Sa', 'Su', 'Mo', 'Tu', 'We', 'Th', 'Fr'] : isOther() ? wk84() : ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج']).forEach(function (w) { days.appendChild(el('span', '', w)); });
    var grid = $('m-grid'); grid.textContent = '';
    var first = (new Date(y, m, 1).getDay() + 1) % 7, count = new Date(y, m + 1, 0).getDate();
    for (var i = 0; i < first; i++) grid.appendChild(el('span', 'pad'));
    for (var d = 1; d <= count; d++) {
      var dk = cur + '-' + ('0' + d).slice(-2), n = (st.days[dk] || []).filter(function (x) { return x.indexOf('-') < 0; }).length;
      var lv = n === 0 ? 0 : n === 1 ? 1 : n <= 3 ? 2 : 3;
      var c = el('span', 'l' + lv + (dk === st.day ? ' today' : '') + (dk > st.day ? ' future' : ''), ar(d));
      c.setAttribute('role', 'gridcell');
      c.setAttribute('aria-label', isEn() ? new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric' }).format(new Date(y, m, d)) + ': ' + (n ? n + (n === 1 ? ' deed' : ' deeds') : 'nothing logged') : ar(d) + ': ' + (n ? plural(n, 'عمل واحد', 'عملان', 'أعمال', 'عملًا') : 'لا شيء'));  
      grid.appendChild(c);
    }
  }
  $('month-toggle').addEventListener('click', function () {
    var open = $('month').hidden; $('month').hidden = !open; this.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) drawMonth();
  });
  $('m-prev').addEventListener('click', function () { monthAt = new Date(monthAt.getFullYear(), monthAt.getMonth() - 1, 1); drawMonth(); });
  $('m-next').addEventListener('click', function () { monthAt = new Date(monthAt.getFullYear(), monthAt.getMonth() + 1, 1); drawMonth(); });

   
  

  var TODO = [
    { k: 'adhkar-m', t: 'أذكار الصباح', href: '/islam/adhkar/#q-morning' },
    { k: 'adhkar-e', t: 'أذكار المساء', href: '/islam/adhkar/#q-evening' },
    { k: 'quran', t: 'ورد القرآن', href: '/islam/quran/' },
    { k: 'verse', t: 'اقرأ آية اليوم', card: 'verse-card' },
    { k: 'hadith', t: 'اقرأ حديث اليوم', card: 'hadith-card' },
    { k: 'lesson', t: 'تعلّم درس اليوم', card: 'learn-today' },
    { k: 'kahf', t: 'سورة الكهف', href: '/islam/quran/#18', fri: true },  
    { k: 'hifz', t: 'مراجعة الحفظ', href: '/islam/hifz/', extra: true }
  ];
  function tx(a, e) { var l = uiLang(); return l === 'ar' ? a : l === 'en' ? e : dictWord(a, e); }
  function adhkarCount(tag) {
    var p = readJSON('jawna.adhkar.progress', null), d = new Date(), n = 0, re = new RegExp('^c\\d+' + tag + ':'), c;
    if (!p || !p.c || p.day !== d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate()) return 0;
    for (c in p.c) if (re.test(c) && p.c[c] > 0) n++;
    return n;
  }
  function txtOf(sel) { var e = document.querySelector(sel); return e && !e.querySelector('.j-skel') ? String(e.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
   
  function rowInfo(it, ok) {
    var r = { s: '', own: false, href: it.href, ok: ok, bar: -1 }, n;
    if (it.k === 'adhkar-m' || it.k === 'adhkar-e') { n = adhkarCount(it.k.slice(-1)); if (n && !ok) { r.s = tx('قرأت {n} حتى الآن', '{n} read so far').replace('{n}', ar(n)); r.own = true; } }
    else if (it.k === 'quran') {
      var K = root.JawnaKhatma, t = null, last = readJSON('jawna.quran.lastRead', null);
      try { if (K) { K.advance(); t = K.today(); if (last && last.look && K.places && K.places()[0]) last = K.places()[0];   } } catch (e) { t = null; }
      r.own = true;
      if (t && t.finished) { r.href = '/islam/quran/?khatma=1'; r.s = tx('أتممت الختمة، ابدأ من جديد', 'Khatma finished · start again'); }
      else if (t) {
        r.href = t.link; r.ok = t.doneToday; r.bar = t.perDay ? Math.min(1, t.readToday / t.perDay) : 0;
        r.s = t.doneToday ? tx('تمّ ورد اليوم', "Today's part is done") : tx('الصفحات {a}–{b} · بقي {n}', 'Pages {a}–{b} · {n} left').replace('{a}', ar(t.fromPage)).replace('{b}', ar(t.toPage)).replace('{n}', ar(t.left));
      } else if (last && last.key && last.key !== '1:1') {
        r.href = '/islam/quran/#' + last.key;
        try { n = K && K.readPage(last); } catch (e) { n = 0; }
        r.s = n ? tx('تابع من صفحة {n}', 'Continue from page {n}').replace('{n}', ar(n)) : tx('تابع القراءة', 'Continue reading');
      } else { r.href = '/islam/quran/?khatma=1'; r.s = tx('اختم في 30 يومًا · 21 صفحة يوميًا', 'Finish in 30 days · 21 pages a day'); }
    }
    else if (it.k === 'verse') r.s = txtOf('#verse-ref');
    else if (it.k === 'hadith') r.s = txtOf('#hadith-grade');
    else if (it.k === 'lesson') r.s = txtOf('#lesson .l-title');
    return r;
  }
  function cardOpen(id) { var c = $(id); return !!c && (c.tagName === 'DETAILS' ? c.open : !c.hidden); }
  function openCard(id, scroll, toggle) {
    var c = $(id); if (!c) return;
    var open = toggle && cardOpen(id) && c.tagName !== 'DETAILS' ? false : true;
    if (c.tagName === 'DETAILS') c.open = true; else c.hidden = !open;
    drawTodo();
    if (open && scroll) requestAnimationFrame(function () { c.scrollIntoView({ behavior: 'smooth', block: 'start' }); c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); });
  }
  function drawTodo() {
    var done = S.get().today, list = $('todo'), n = 0, total = 0, af = document.activeElement, fk = af && list.contains(af) ? af.dataset.k : ''; list.textContent = '';
    var eve = new Date().getHours() >= 15, items = TODO.slice();
    if (eve) { items[0] = TODO[1]; items[1] = TODO[0]; }  
    items.forEach(function (it) {
      var ok0 = it.k === 'hadith' ? hadithToday() : done.indexOf(it.k) >= 0;
      if (it.extra && !ok0) return;  
      if (it.fri && !ok0 && new Date().getDay() !== 5) return;  
      var r = rowInfo(it, ok0), ok = r.ok;
      total++; if (ok) n++;  
      var li = el('li', ok ? 'done' : ''), a;
      if (!it.card) { a = el('a', 'j-row'); a.href = r.href; }
      else { a = el('button', 'j-row is-card' + (cardOpen(it.card) ? ' is-open' : '')); a.type = 'button'; a.setAttribute('aria-controls', it.card); a.setAttribute('aria-expanded', cardOpen(it.card) ? 'true' : 'false'); a.addEventListener('click', function () { openCard(it.card, true, true); }); }
      a.innerHTML = '<span class="tick"><svg class="ji" viewBox="0 0 24 24">' + I.tick + '</svg></span>';
      var b = el('span', 'j-row__body'); b.appendChild(el('span', 'j-row__title t', it.t));
      if (r.s) { var sb = el('span', 'j-row__sub t-sub', r.s); if (r.own) sb.setAttribute('data-no-i18n', ''); b.appendChild(sb); }
      else if (it.card) { var sw = el('span', 'j-row__sub t-sub', '\u00a0'); sw.setAttribute('aria-hidden', 'true'); b.appendChild(sw); }  
      if (r.bar >= 0) { var bar = el('span', 't-bar'), fill = el('i'); fill.style.width = Math.round(r.bar * 100) + '%'; bar.appendChild(fill); bar.setAttribute('aria-hidden', 'true'); b.appendChild(bar); }
      a.appendChild(b);
      if (ok) a.appendChild(el('span', 'j-row__value', 'تم'));
      a.insertAdjacentHTML('beforeend', svg(I.chev, 'j-row__chev go'));
      a.setAttribute('aria-label', it.t + (r.s ? '، ' + r.s : '') + (ok ? '، تم' : ''));
      a.dataset.k = it.k; li.appendChild(a); list.appendChild(li);
      if (fk === it.k) try { a.focus({ preventScroll: true }); } catch (e) {}  
    });
    $('todo-count').textContent = n ? ar(n) + ' من ' + ar(total) : ''; $('todo-count').hidden = !n;  
  }

   
  

  var SAL_KEY = 'jawna.adhkar.salah.v1', SAL = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  var SAL_AR = { fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' }, SAL_EN = { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };
  function salDay(now) {
    var J = root.JawnaSettings; if (!J || !J.prayerTimes || !root.adhan) return null;
    try { var pl = J.place(), civil = J.prayerToday ? J.prayerToday(now, pl) : now; return { key: S.dayKey(civil), place: pl, t: J.prayerTimes(root.adhan, pl, civil) }; } catch (e) { return null; }
  }
  function salLoad() { var v = readJSON(SAL_KEY, null); return v && typeof v === 'object' && v.d && typeof v.d === 'object' ? v : { d: {} }; }
  function bitsN(b) { var n = 0; for (var i = 0; i < 5; i++) if (b & (1 << i)) n++; return n; }
  

  var PLOG = 'jawna.prayer.log', PQADA = 'jawna.prayer.qada';
  function plGet() { var l = readJSON(PLOG, {}); return l && typeof l === 'object' && !Array.isArray(l) ? l : {}; }
  function plMarks(l, k) { var s = String(l[k] || ''), o = []; for (var i = 0; i < 5; i++) { var v = +s.charAt(i); o.push(v >= 1 && v <= 5 ? v : 0); } return o; }
  function plBits(l, k) { var m = plMarks(l, k), b = 0; for (var i = 0; i < 5; i++) if (m[i] >= 1 && m[i] <= 3) b |= 1 << i; return b; }
  function plSet(k, i, v) { var l = plGet(), m = plMarks(l, k); m[i] = v; if (m.join('') === '00000') delete l[k]; else l[k] = m.join(''); var ks = Object.keys(l).sort(); while (ks.length > 400) delete l[ks.shift()]; writeJSON(PLOG, l); }
  function plQada(p, d) { var q = readJSON(PQADA, {}); if (!q || typeof q !== 'object') q = {}; q[p] = Math.max(0, (Math.round(+q[p]) || 0) + d); writeJSON(PQADA, q); }
  (function plMigrate() {
    try { if (localStorage.getItem('jawna.prayer.salahMig') === '1') return; } catch (e) { return; }
    var o = salLoad().d, l = plGet(), ch = false;
    Object.keys(o).forEach(function (k) { var b = +o[k] || 0, m; if (!b || !/^\d{4}-\d{2}-\d{2}$/.test(k)) return; m = plMarks(l, k); for (var i = 0; i < 5; i++) if ((b & (1 << i)) && !m[i]) { m[i] = 1; ch = true; } l[k] = m.join(''); });
    if (!ch || writeJSON(PLOG, l)) try { localStorage.setItem('jawna.prayer.salahMig', '1'); } catch (e) {}
  })();
  var logLoading = false, logSheet;
  function logDay(now, d) {
    return { today: d.key, due: SAL.map(function (p) { return !!d.t[p] && d.t[p] <= now; }) };
  }
  function currentLogDay() {
    var now = new Date(), d = salDay(now);
    return d && logDay(now, d);
  }
  function openLog() {
    if (logLoading || (logSheet && logSheet.updateDay)) return;
    if (!root.FawzPrayerLog) {
      logLoading = true;
      var sc = document.createElement('script'); sc.src = '/islam/ui/prayer-log.js?v=2b82caf34f80';
      sc.onload = function () { logLoading = false; if (root.FawzPrayerLog) openLog(); };
      sc.onerror = function () { logLoading = false; };
      document.head.appendChild(sc);
      return;
    }
    var day = currentLogDay(); if (!day) return;
    logSheet = root.FawzPrayerLog.open({ tx: tx, today: day.today, due: day.due,
      currentDay: currentLogDay, onClose: function () { logSheet = null; },
      names: SAL.map(function (p) { return uiLang() !== 'ar' ? tx(SAL_AR[p], SAL_EN[p]) : SAL_AR[p]; }), lang: uiLang(), onChange: function () { drawSalah(true); refresh(); } });
  }
   
   
  var salZone, salFormat, salH12;
  function salClock(at, place) {
    var J = root.JawnaSettings, text = J.clock(at, true), zone = place.tz;
    if (zone && at && !isNaN(+at) && !(J.hasTableClock && J.hasTableClock(at))) {
      var h12 = / [AP]M$/.test(text);
      try {
        if (zone !== salZone || h12 !== salH12) {
          salFormat = new Intl.DateTimeFormat(h12 ? 'en-US' : 'en-GB', {
            timeZone: zone, hour: h12 ? 'numeric' : '2-digit', minute: '2-digit', hour12: h12
          });
          salZone = zone; salH12 = h12;
        }
        text = salFormat.format(at).replace(/\s+/g, ' ');
      } catch (_) {}  
    }
    return uiLang() === 'ar' ? text.replace(/ AM$/, ' ص').replace(/ PM$/, ' م') : text;
  }
  var salTimer = 0, salSig = '';
  function drawSalah(force, now, d) {
    var box = $('salah'), row = $('salah-row'); if (!box || !row) return;
    now = now || new Date(); d = d || salDay(now);
    if (!d) { if (!salTimer) salTimer = setTimeout(function () { salTimer = 0; drawSalah(); }, 400); return; }
     
    if (logSheet && logSheet.updateDay) logSheet.updateDay(logDay(now, d));
    var lg = plGet(), bits = plBits(lg, d.key), sig = d.key + ':' + bits + ':' + SAL.map(function (p) { return d.t[p] && d.t[p] <= now ? 1 : 0; }).join('') + uiLang();
    if (!force && sig === salSig) return; salSig = sig;
    var en = uiLang() !== 'ar', nextI = -1;
    var focusIndex = Array.prototype.indexOf.call(row.children, document.activeElement);
    SAL.forEach(function (p, i) { if (nextI < 0 && d.t[p] && d.t[p] > now) nextI = i; });
    row.textContent = '';
    SAL.forEach(function (p, i) {
      var at = d.t[p], on = !!(bits & (1 << i)), came = !!at && at <= now, b = el('button', 'salah-p' + (on ? ' done' : came ? (i === nextI - 1 || (nextI < 0 && i === 4) ? ' now' : ' due') : ''));
      b.type = 'button'; b.disabled = !came && !on; b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var name = en ? tx(SAL_AR[p], SAL_EN[p]) : SAL_AR[p], clk = salClock(at, d.place);
      b.innerHTML = '<span class="o"><svg viewBox="0 0 24 24" aria-hidden="true">' + I.tick + '</svg></span>';
      var n = el('span', 'n', name), t = el('span', 't', ar(clk)); n.setAttribute('data-no-i18n', ''); t.setAttribute('data-no-i18n', ''); t.dir = 'ltr';
      b.appendChild(n); b.appendChild(t);
      b.setAttribute('aria-label', name + (clk ? ' ' + clk : '') + (on ? (en ? ', prayed' : '، صلّيتها') : !came ? (en ? ', not yet' : '، لم يحن وقتها') : ''));
      b.setAttribute('data-no-i18n', '');
      b.addEventListener('click', function () {
        var k = d.key, cur = plMarks(plGet(), k)[i], was = cur >= 1 && cur <= 3;
         
        var tap = new Date(), current = salDay(tap);
        if (!current || current.key !== k || (!was && !(current.t[p] && current.t[p] <= tap))) { drawSalah(true, tap, current); return; }
        if (cur === 5) plQada(p, -1);  
        plSet(k, i, was ? 0 : 1); var v = plBits(plGet(), k);
        if (v === 31) S.mark('salah');
        try { if ((v & (1 << i)) && navigator.vibrate) navigator.vibrate(12); } catch (_) {}
        drawSalah(true, tap, current); if (v === 31) refresh();
      });
      row.appendChild(b);
    });
    if (focusIndex >= 0 && !row.children[focusIndex].disabled) row.children[focusIndex].focus({ preventScroll: true });
    $('salah-h').textContent = tx('صلواتي اليوم', 'My prayers today');
    var mb = $('salah-more'); if (!mb) { mb = el('button', 'salah-more'); mb.id = 'salah-more'; mb.type = 'button'; mb.setAttribute('data-no-i18n', ''); mb.addEventListener('click', openLog); $('salah-title').appendChild(mb); }
    mb.innerHTML = ''; mb.appendChild(el('span', '', tx('كل الأيام', 'All days'))); mb.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true">' + I.chev + '</svg>');
    var n = bitsN(bits), c = $('salah-count');
    c.textContent = n ? (en ? tx('{n} من 5', '{n} of 5') : '{n} من 5').replace('{n}', ar(n)) : ''; c.hidden = !n;
     
    var wk = $('salah-week'), sum = 0, days = 0, full = 0, k2 = d.key, j;
    for (j = 0; j < 7; j++) { var bb = plBits(lg, k2); if (j && bb) days++; sum += bitsN(bb); k2 = S.addDays(k2, -1); }
    k2 = d.key; if (plBits(lg, k2) !== 31) k2 = S.addDays(k2, -1); while (plBits(lg, k2) === 31 && full < 400) { full++; k2 = S.addDays(k2, -1); }
    if (days) {
      wk.innerHTML = '';
      var line = full >= 2 ? (en ? tx('{d} أيام متتالية بالصلوات الخمس', '{d} days in a row with all five').replace('{d}', '<b>' + ar(full) + '</b>') : full === 2 ? '<b>يومان</b> متتاليان بالصلوات الخمس' : ('<b>' + ar(full) + '</b>' + (full % 100 >= 3 && full % 100 <= 10 ? ' أيام متتالية' : ' يومًا متتاليًا') + ' بالصلوات الخمس'))
        : (en ? tx('آخر 7 أيام: {n} من 35 صلاة', 'Last 7 days: {n} of 35 prayers') : 'آخر 7 أيام: {n} من 35 صلاة').replace('{n}', '<b>' + ar(sum) + '</b>');
      wk.innerHTML = line; wk.hidden = false;
    } else wk.hidden = true;
    box.hidden = false;
  }
  function refresh() { drawStreak(); drawTodo(); }
   
  var HD_KEY = 'jawna.today.hadithDay';
  function hadithToday() { try { return localStorage.getItem(HD_KEY) === S.get().day; } catch (e) { return false; } }
  function mark(kind) { if (kind === 'hadith') { try { localStorage.setItem(HD_KEY, S.get().day); } catch (e) {} } S.mark(kind); refresh(); }
  root.addEventListener('jawna-streak', refresh);

   
  function watchRead(node, kind) {
    if (!('IntersectionObserver' in root)) return;
    var timer = null;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && e.intersectionRatio >= 0.6) { if (!timer) timer = setTimeout(function () { mark(kind); io.disconnect(); }, 4000); }
        else { clearTimeout(timer); timer = null; }
      });
    }, { threshold: [0, 0.6, 1] });
    io.observe(node);
  }

   
   
  var cardBookIndex;
  function isEn() { return !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en'); }
   
  function uiLang() { try { return (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang()) || 'ar'; } catch (_) { return 'ar'; } }
  function isOther() { var L = uiLang(); return L !== 'ar' && L !== 'en'; }
  function dictWord(a, e) { try { var J = window.JawnaSettings; if (J && J.i18nOk && J.i18nOk() && J.t) { var o = J.t(a); if (o && o !== a) return o; } } catch (_) {} return e; }
  async function hadithTr(code, h) {
    if (!cardBookIndex) cardBookIndex = getJSON('/islam/cards/daily-books.json?v=88087c965a90').catch(function (e) { cardBookIndex = null; throw e; });
    var row = (await cardBookIndex)[h.n];
    if (!row || !window.crypto || !crypto.subtle) return null;
     
    var src = h.o || h.text;
    var hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(src));
    if (Array.from(new Uint8Array(hash), function (n) { return n.toString(16).padStart(2, '0'); }).join('') !== row[1]) return null;
     
    var pk = null, HT_L = HT_LANGS;
    if (h.c && HT_L[code] && window.JawnaTr) try {
      var te = await JawnaTr.entry(code), ti = te && te.items && te.items.hadith, rv = ti && String(ti.rev || te.rev || '1');
      if (rv) { var p = await getJSON('/islam/today/data/ht/' + code + '/' + h.c + '.json?v=' + encodeURIComponent(rv)); if (p && p.rev === rv && p.src === stampOf(HS_URL) && p.t && typeof p.t === 'object') { if (!p.t[h.n]) return null; pk = p; } }  
    } catch (_) {}
    return window.FawzCards.hadithTranslation(code, row[0], h.n, src, pk);
  }
  function enHonor(t) {
    return String(t)
      .replace(/\(\s*صلى الله عليه و\s?سلم\s*\)/g, 'ﷺ').replace(/صلى الله عليه و\s?سلم/g, 'ﷺ')
      .replace(/رضي الله عنهما/g, 'may Allah be pleased with them both').replace(/رضي الله عنهم/g, 'may Allah be pleased with them')
      .replace(/رضي الله عنها/g, 'may Allah be pleased with her').replace(/رضي الله عنه/g, 'may Allah be pleased with him')
      .replace(/عليهما السلام|السلام عليهما/g, 'peace be upon them both').replace(/عليهم السلام/g, 'peace be upon them').replace(/عليه السلام/g, 'peace be upon him')
      .replace(/عز وجل/g, 'the Mighty and Majestic').replace(/جل جلاله/g, 'Glorified be His Majesty').replace(/تعالى/g, 'the Most High');
  }
   
  function balQ(t){t=String(t).replace(/(['’])\s+(["”])\s*$/,'$1$2');var q=t.match(/["“”]/g)||[];if(q.length%2===0)return t;var i=t.search(/["“”]/),c=t.charAt(i),op=c==='“'||(c==='"'&&(i===0||/[\s(\[:,]/.test(t.charAt(i-1)))&&/\S/.test(t.charAt(i+1)||''));return op?t.replace(/\s*$/,'')+(c==='“'?'”':'"'):(c==='”'?'“':'"')+t}
  function showMeaning(kind, text) {
    var id = kind + '-mean', m = $(id), host = $(kind === 'v' ? 'verse' : 'hadith');
    if (!m) { m = el('p', 't-mean'); m.id = id; m.dir = 'ltr'; m.lang = 'en'; m.setAttribute('data-no-i18n', ''); host.parentNode.insertBefore(m, host.nextSibling); }
    var mL = (cache[kind + 'Mean'] && cache[kind + 'Mean'].l) || 'en'; m.lang = mL; m.dir = mL === 'en' ? 'ltr' : 'auto';  
    if (kind === 'v' && text) text = String(text).replace(/\s*\[\d+\]/g, '').replace(/(^|\n)\s*\d{1,3}\s*[.)]\s+/g, '$1');    
    if (kind === 'v' && text) text = balQ(text);
    if (text && mL === 'en') text = enHonor(text);  
    m.textContent = text || ''; m.hidden = !text;
     
    var long = !!text && text.length > 260, mb = $(id + '-more'); m.classList.toggle('t-mean--fold', long); m.classList.remove('is-open');
    if (long && !mb) { mb = el('button', 't-mean-more'); mb.id = id + '-more'; mb.type = 'button'; mb.setAttribute('data-no-i18n', ''); mb.setAttribute('aria-controls', id); m.parentNode.insertBefore(mb, m.nextSibling);
      mb.addEventListener('click', function () { var o = m.classList.toggle('is-open'); mb.textContent = o ? (isEn() ? 'Less' : dictWord('أقل', 'Less')) : (isEn() ? 'More' : dictWord('المزيد', 'More')); mb.setAttribute('aria-expanded', String(o)); }); }
    if (mb) { mb.hidden = !long; mb.textContent = isEn() ? 'More' : dictWord('المزيد', 'More'); mb.setAttribute('aria-expanded', 'false'); }
  }
  function loadMeaning(kind, key, get) {
    if (!isEn() && !isOther()) return;
    var L = uiLang(); key = (L === 'en' ? '' : L + ':') + key;  
    var c = cache[kind + 'Mean'];
    if (c && c.k === key && c.t) { showMeaning(kind, c.t); return; }
    var tries = 0;
    (function go() {
      if (!window.FawzCards || !window.JawnaTr) { if (++tries < 60) setTimeout(go, 150); return; }
      Promise.resolve().then(function () { return get(L); }).then(function (r) {
        var t = r && r.text ? String(r.text).trim() : '';
        cache[kind + 'Mean'] = { k: key, t: t, l: (r && r.l) || 'en' }; saveCache(); showMeaning(kind, t);
      }).catch(function () {});
    })();
  }
  var verse = null;  
  function verseRef(v) { return 'سورة ' + v.name + '، ' + (v.t > v.f ? 'الآيات ' + ar(v.f) + '–' + ar(v.t) : 'الآية ' + ar(v.f)); }
  function verseText(v) { return v.text.map(function (x, i) { return x.trim() + '\u00a0﴿' + ar(v.f + i) + '﴾'; }).join(' '); }  
  function drawVerse() {
    var p = $('verse'); p.textContent = '';
    verse.text.forEach(function (x, i) { p.appendChild(document.createTextNode(x.trim() + '\u00a0')); p.appendChild(el('span', 'n', '﴿' + ar(verse.f + i) + '﴾')); if (i < verse.text.length - 1) p.appendChild(document.createTextNode(' ')); });
    $('verse-ref').textContent = isEn() ? 'سورة ' + verse.name + ' ' + (verse.t > verse.f ? ar(verse.f) + '–' + ar(verse.t) : ar(verse.f)) : verseRef(verse);  
     
     
    function enRef27() { if (!isEn() || !verse) return; try { var sn26 = root.JawnaSettings && JawnaSettings.t ? JawnaSettings.t('سورة ' + verse.name) : ''; if (sn26 && /^Surah /.test(sn26)) { var vr26 = $('verse-ref'); vr26.textContent = sn26.replace(/^Surah /, '') + '\u00a0' + (verse.t > verse.f ? verse.f + '–' + verse.t : String(verse.f)); vr26.setAttribute('data-no-i18n', ''); vr26.setAttribute('aria-label', sn26 + ', ' + (verse.t > verse.f ? 'ayahs ' + verse.f + ' to ' + verse.t : 'ayah ' + verse.f)); } } catch (e26) {} }
    enRef27(); if (isEn() && !drawVerse.r27) { drawVerse.r27 = 1; root.addEventListener('jawna:i18n-ready', enRef27); }
    if (root.JawnaRefs) root.JawnaRefs.bind($('verse-ref'), verse.s, verse.f, verse.t);
    $('v-open').href = '/islam/quran/#' + verse.s + ':' + verse.f;
    watchRead($('verse-card'), 'verse');
    

    var v0 = verse; loadMeaning('v', 'sx:' + v0.s + ':' + v0.f + '-' + v0.t, function (L) {
      if (L && L !== 'en') return Promise.resolve().then(function () { return window.FawzCards.ayahTranslation(L, v0.s, v0.f, v0.t); }).catch(function () { return null; }).then(function (r) { if (r && r.text) { r.l = L; return r; } return enVerse(); });  
      return enVerse();
    });
    function enVerse() {
      var picked = null; try { picked = localStorage.getItem('jawna.quran.edition.en'); } catch (_) {}
      var tr = function () { return window.FawzCards.ayahTranslation('en', v0.s, v0.f, v0.t); };
      if (picked) return tr();
      return fetch('/quran/data/tx/en-sahih/' + ('00' + v0.s).slice(-3) + '.json?v=2026-10-08').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (a) {
        var out = []; for (var n = v0.f; n <= v0.t; n++) { var x = Array.isArray(a) ? a[n - 1] : null; if (typeof x !== 'string' || !x.trim()) throw 0; if (!/^@\d+$/.test(x.trim())) out.push(x.trim()); }
        return { text: out.join(' ') };
      }).catch(tr);
    }
  }
   
  var dailyVerseP = null;
  function dailyVersePayload() {
    if (!dailyVerseP) dailyVerseP = Promise.resolve().then(function () {
      return getJSON(DV_URL);
    }).then(function (value) { return { ok: true, value: value }; }, function () { return { ok: false }; });
    return dailyVerseP;
  }
  function validDailyPayload(p, refs) {
    var object = function (x) { return !!x && typeof x === 'object' && !Array.isArray(x); };
    var keys = function (x) { return Object.keys(x).sort().join(','); };
    if (!object(p) || keys(p) !== 'refs,source,surahs,tafsir,v' || p.v !== 1 || !Array.isArray(p.refs) || p.refs.length !== refs.length || !object(p.source) || !object(p.surahs) || !object(p.tafsir)) return false;
    var src = p.source;
    if (keys(src) !== 'canonicalVerseCount,quran,quranSha256,rangeCount,refs,refsSha256,surahCount,verseCount' || src.refs !== '/islam/today/data/verses.json' || src.quran !== '/quran/data/quran.json' || !/^[a-f0-9]{64}$/.test(src.refsSha256) || !/^[a-f0-9]{64}$/.test(src.quranSha256) || src.canonicalVerseCount !== 6236 || src.rangeCount !== refs.length || typeof p.tafsir.name !== 'string' || !p.tafsir.name.trim()) return false;
    if (Object.keys(p.tafsir).some(function (k) { return typeof p.tafsir[k] !== 'string'; })) return false;
    var wanted = Object.create(null), wantedSurahs = Object.create(null), total = 0;
    for (var i = 0; i < refs.length; i++) {
      var r = refs[i], copy = p.refs[i];
      if (!Array.isArray(r) || r.length !== 3 || !Array.isArray(copy) || copy.length !== 3) return false;
      for (var z = 0; z < 3; z++) if (r[z] !== copy[z] || !Number.isInteger(r[z])) return false;
      var s = r[0], f = r[1], t = r[2], su = p.surahs[s];
      if (s < 1 || s > 114 || f < 1 || t < f || !object(su) || keys(su) !== 'count,name,verses' || typeof su.name !== 'string' || !su.name.trim() || !Number.isInteger(su.count) || su.count < 1 || su.count > 286 || t > su.count || !object(su.verses)) return false;
      wantedSurahs[s] = true;
      for (var a = f; a <= t; a++) {
        var row = su.verses[a], key = s + ':' + a;
        if (!Array.isArray(row) || row.length !== 2 || typeof row[0] !== 'string' || !row[0].trim() || typeof row[1] !== 'string') return false;
        if (!wanted[key]) { wanted[key] = true; total++; }
      }
    }
    var ss = Object.keys(p.surahs);
    if (ss.length !== Object.keys(wantedSurahs).length || ss.length !== src.surahCount || total !== src.verseCount) return false;
    for (var j = 0; j < ss.length; j++) {
      var id = ss[j], item = p.surahs[id]; if (!wantedSurahs[id]) return false;
      var aa = Object.keys(item.verses);
      for (var k = 0; k < aa.length; k++) if (!/^[1-9][0-9]*$/.test(aa[k]) || !wanted[id + ':' + aa[k]]) return false;
    }
    return true;
  }
  function validCachedVerse(v, r, key) {
    var count = r[2] - r[1] + 1;
    return v && v.key === key && v.s === r[0] && v.f === r[1] && v.t === r[2] && typeof v.name === 'string' && !!v.name.trim() && typeof v.src === 'string' && Array.isArray(v.text) && v.text.length === count && v.text.every(function (s) { return typeof s === 'string' && !!s.trim(); }) && Array.isArray(v.tafsir) && v.tafsir.length === count && v.tafsir.every(function (s) { return typeof s === 'string'; });
  }
  function loadVerse(refs) {
    var r = refs[pick(refs.length, SEEDS.verse, today)], key = r.join(':');
    if (cache.verse) {
      if (validCachedVerse(cache.verse, r, key)) { verse = cache.verse; drawVerse(); return Promise.resolve(); }
      delete cache.verse;  
      return loadVerseLegacy(refs);
    }
    var ci = refs.indexOf(r);
    return (refs.length === DV_N ? verseChunk(ci) : Promise.reject(0)).then(function (x) {
      var it = x.it, n = r[2] - r[1] + 1, ok = function (a) { return Array.isArray(a) && a.length === n && a.every(function (t) { return typeof t === 'string'; }); };
      if (it[0] !== r[0] || it[1] !== r[1] || it[2] !== r[2] || typeof it[3] !== 'string' || !it[3].trim() || !ok(it[4]) || !ok(it[5]) || !it[4].every(function (t) { return !!t.trim(); }) || typeof x.src !== 'string') throw new Error('bad');
      verse = { key: key, s: r[0], f: r[1], t: r[2], name: it[3], text: it[4], tafsir: it[5], src: x.src };
      cache.verse = verse; saveCache(); drawVerse();
    }).catch(function () { return dailyVersePayload().then(function (result) {
      if (!result.ok || !validDailyPayload(result.value, refs)) return loadVerseLegacy(refs);
      var p = result.value, su = p.surahs[r[0]], text = [], tafsir = [];
      for (var a = r[1]; a <= r[2]; a++) { text.push(su.verses[a][0]); tafsir.push(su.verses[a][1]); }
      verse = { key: key, s: r[0], f: r[1], t: r[2], name: su.name, text: text, tafsir: tafsir, src: p.tafsir.name };
      cache.verse = verse; saveCache(); drawVerse();
    }); }).catch(function () { return loadVerseLegacy(refs); });
  }
   
  function loadVerseLegacy(refs) {
    var i = pick(refs.length, SEEDS.verse, today), r = refs[i], key = r.join(':');
    if (cache.verse && cache.verse.key === key) { verse = cache.verse; drawVerse(); return; }
    getJSON('/quran/data/quran.json?v=7bc5e61b5199').then(function (q) {
      var su = (q.data || q).surahs[r[0] - 1], vs = su.verses.slice(r[1] - 1, r[2]);
      verse = { key: key, s: r[0], f: r[1], t: r[2], name: su.name, text: vs.map(function (v) { return v[0]; }), tafsir: vs.map(function (v) { return v[1] || ''; }), src: ((q.data || q).tafsir || {}).name || '' };
      cache.verse = verse; saveCache(); drawVerse();
    }).catch(function () { $('verse').textContent = 'تعذر تحميل الآية. تحقق من الاتصال.'; });
  }
  $('v-tafsir').addEventListener('click', function () {
    if (!verse) return;
    var box = $('tafsir'), open = box.hidden;
    if (open && !box.childNodes.length) {
      verse.tafsir.forEach(function (t, i) { if (t) { var tp = el('p', '', (verse.tafsir.length > 1 ? '(' + ar(verse.f + i) + ') ' : '') + t); tp.lang = 'ar'; tp.dir = 'rtl'; box.appendChild(tp); } });  
      box.appendChild(el('small', '', verse.src || 'التفسير المختصر'));
      var more = el('a', 'more', 'افتح الآية في المصحف'); more.href = '/islam/quran/#' + verse.s + ':' + verse.f; box.appendChild(more);
    }
    box.hidden = !open; this.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) mark('verse');
  });
  $('v-copy').addEventListener('click', function () { if (!verse) return; copyText(verseShare69(verse)); mark('verse'); });
  $('v-share').addEventListener('click', function () { requestPicture('verse', true); });
  $('v-open').addEventListener('click', function () { mark('verse'); });

   
  var audio = null, seg = null;
  function pad3(n) { return ('00' + n).slice(-3); }
  function playState(s) { var b = $('v-play'); b.classList.toggle('playing', s === 'playing'); b.classList.toggle('loading', s === 'loading'); b.querySelector('span').textContent = s === 'playing' ? 'إيقاف' : 'استماع'; $('v-progress').hidden = s === 'idle' && !(seg && seg.pos); }
  function trySeek() {
    if (!seg || seg.start == null || !audio || audio.readyState < 1 || seg.ready) return;
    seg.ready = true;
    try { audio.currentTime = seg.start / 1000; } catch (e) {}
  }
  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio(); audio.preload = 'auto';
    audio.addEventListener('loadedmetadata', trySeek);
    audio.addEventListener('seeked', function () { if (seg && seg.ready) { audio.muted = false; playState(audio.paused ? 'idle' : 'playing'); } });
    audio.addEventListener('playing', function () { if (seg && seg.ready && !audio.muted) playState('playing'); });
    audio.addEventListener('pause', function () { if (seg && seg.ready) playState('idle'); });
    audio.addEventListener('timeupdate', function () {
      if (!seg || !seg.ready) return;
      var ms = audio.currentTime * 1000;
       
      if (audio.muted) { if (ms >= seg.start - 400 && ms < seg.end) { audio.muted = false; playState(audio.paused ? 'idle' : 'playing'); } else return; }
      var len = Math.max(1, seg.end - seg.start);
      seg.pos = Math.min(1, Math.max(0, (ms - seg.start) / len));
      $('v-progress').firstChild.style.width = (seg.pos * 100).toFixed(1) + '%';
      if (ms >= seg.end) { audio.pause(); seg.pos = 0; seg.finished = true; $('v-progress').firstChild.style.width = '100%'; playState('idle'); }
    });
    audio.addEventListener('error', function () { if (!seg) return; seg = null; playState('idle'); toast('تعذر تشغيل الصوت. تحقق من الاتصال.'); });
    return audio;
  }
  $('v-play').addEventListener('click', function () {
    if (!verse) return;
    var a = ensureAudio(), key = verse.key;
    mark('verse');
    if (seg && seg.key === key && seg.ready) {
      if (!a.paused) { a.pause(); return; }
      if (seg.finished || a.currentTime * 1000 >= seg.end - 80) { seg.finished = false; try { a.currentTime = seg.start / 1000; } catch (e) {} }
      a.play().catch(function () {}); return;
    }
    seg = { key: key, start: null, end: null, ready: false };
    playState('loading'); $('v-progress').hidden = false; $('v-progress').firstChild.style.width = '0';
     
    a.muted = true;
    a.src = '/quran/audio/7/' + pad3(verse.s) + '.mp3';
     
    if ('mediaSession' in navigator && window.MediaMetadata) try { navigator.mediaSession.metadata = new MediaMetadata({ title: $('verse-ref').textContent, artist: isEn() ? 'Mishary Alafasy' : 'مشاري العفاسي', album: isEn() ? 'Al Mutawwa' : 'المطوع', artwork: window.FawzReciterArt ? window.FawzReciterArt('7') : [] }); } catch (e) {}
    var pr = a.play(); if (pr && pr.catch) pr.catch(function () { if (seg && seg.key === key) { seg = null; playState('idle'); } });
    var mine = seg;
    getJSON('/quran/audio/7/' + pad3(verse.s) + '.json').then(function (t) {
      var T = t.timings || t;
      if (seg !== mine || !T[verse.t - 1]) return;
      seg.start = verse.f === 1 ? 0 : T[verse.f - 1][0];
      seg.end = T[verse.t - 1][1];
      trySeek();
    }).catch(function () { if (seg === mine) { a.pause(); seg = null; playState('idle'); toast('تعذر تحميل التلاوة.'); } });
  });

   
  var hadith = null;  
  function meanOf69(k) { var m = $(k + '-mean'); return m && !m.hidden ? String(m.textContent || '').trim() : ''; }
   
  function verseShare69(v) { var ar69 = !(isEn() || isOther()), r = $('verse-ref'), ref = ar69 || !r ? verseRef(v) : String(r.getAttribute('aria-label') || r.textContent || '').trim(), mn = ar69 ? '' : meanOf69('v'); return verseText(v) + '\n[' + ref + ']' + (mn ? '\n\n' + mn : ''); }
  function hadithShare() { var base = hadith.text + '\n[' + hadith.grade + (hadith.chapter ? '، ' + hadith.chapter : '') + ']'; if (!(isEn() || isOther())) return base; var mn = meanOf69('h'), hm = $('hadith-meta'), lb = hm ? String(hm.textContent || '').trim() : ''; return hadith.text + (mn ? '\n\n' + mn : '') + '\n[' + (lb || hadith.grade) + ']'; }
  function drawHadith() {
    $('hadith').textContent = hadith.text;
    $('hadith-grade').textContent = hadith.grade;
      if ((window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en')) { var hm = $('hadith-meta'); hm.textContent = 'Hadith ' + hadith.n; hm.setAttribute('data-no-i18n', ''); }  
    else if (isOther()) { var hm40 = $('hadith-meta'), hn40 = hadith.n, put40 = function () { hm40.textContent = dictWord('حديث', 'Hadith') + ' ' + hn40; }; hm40.setAttribute('data-no-i18n', ''); put40(); if (!drawHadith.r40) { drawHadith.r40 = 1; root.addEventListener('jawna:i18n-ready', function () { if (hadith) { hn40 = hadith.n; put40(); } }); } }  
    else $('hadith-meta').textContent = (hadith.chapter ? hadith.chapter + '، ' : '') + 'رقم ' + ar(hadith.n);
    $('h-open').href = '/islam/hadith/#' + hadith.n;
    watchRead($('hadith-card'), 'hadith');
    var h0 = hadith; loadMeaning('h', String(h0.n), function (L) {  
      if (L && L !== 'en') return hadithTr(L, h0).catch(function () { return null; }).then(function (r) { if (r && r.text) { r.l = L; return r; } return hadithTr('en', h0); });
      return hadithTr('en', h0); });
  }
  function loadHadith() {
     
    var en = isEn() || isOther();  
    if (cache.hadith && !!cache.hadithEn === en && cache.hadithV === HS_URL) { hadith = cache.hadith; drawHadith(); return; }
    var hk = en && HS_N.e ? 'e' : 'a', hi = pick(HS_N[hk], SEEDS.hadith, today);
    return chunk('hs', hk + Math.floor(hi / CHUNK), stampOf(HS_URL), HS_N[hk]).then(function (c) {
      var x = c.rows[hi % CHUNK]; if (!Array.isArray(x) || x.length !== 5 || !Number.isInteger(x[0]) || typeof x[1] !== 'string' || !x[1].trim()) throw new Error('bad');
      cache.hadithEn = en; cache.hadithV = HS_URL;
      hadith = { n: x[0], text: x[1], grade: x[2] || '', chapter: x[3] || '', o: x[4] || '' }; if (hk === 'e') hadith.c = 'e' + Math.floor(hi / CHUNK);
      cache.hadith = hadith; saveCache(); drawHadith();
    }).catch(function () { return getJSON(HS_URL).then(function (d) {
      var h = en && d.en && d.en.length ? d.h[d.en[pick(d.en.length, SEEDS.hadith, today)]] : d.h[pick(d.h.length, SEEDS.hadith, today)];
      cache.hadithEn = en; cache.hadithV = HS_URL;
      hadith = { n: h[0], text: h[1], grade: d.grades[h[2]] || '', chapter: d.chapters[h[3]] || '', o: (d.o && d.o[h[0]]) || '' };
      cache.hadith = hadith; saveCache(); drawHadith();
    }); });
  }
  $('h-copy').addEventListener('click', function () { if (hadith) { copyText(hadithShare()); mark('hadith'); } });
  var pictureLoads = {}, pictureRequest = 0;
  function loadPictureSource(kind) {
    if (pictureLoads[kind]) return pictureLoads[kind];
    var load = kind === 'verse' ? getJSON('/islam/today/data/verses.json?v=03083ff95d42').then(loadVerse) : loadHadith();
    pictureLoads[kind] = Promise.resolve(load).then(function () {
      return !!(kind === 'verse' ? verse : hadith);
    }, function () {
      $(kind).textContent = kind === 'verse' ? 'تعذر تحميل الآية. تحقق من الاتصال.' : 'تعذر تحميل الحديث. تحقق من الاتصال.';
      return false;
    }).then(function (ok) { delete pictureLoads[kind]; return ok; });
    return pictureLoads[kind];
  }
  function requestPicture(kind, markRead) {
    var request = ++pictureRequest, until = Date.now() + 30000;
    function show() { openShare(kind); if (markRead) mark(kind); }
    if (kind === 'verse' ? verse : hadith) { show(); return; }
    var english = root.JawnaSettings && root.JawnaSettings.lang() === 'en';
    toast(english ? 'Loading the original text…' : 'جارٍ تحميل النص الأصلي…');
    loadPictureSource(kind).then(function (ok) {
      if (request !== pictureRequest || document.hidden || Date.now() > until || S.dayKey(new Date()) !== todayKey) return;
      if (ok) show(); else toast(english ? 'Could not load the text. Tap Share to retry.' : 'تعذر تحميل النص. اضغط مشاركة للمحاولة مجددًا.');
    });
  }
  root.addEventListener('pagehide', function () { pictureRequest++; });
  $('h-share').addEventListener('click', function () { requestPicture('hadith', true); });
  $('share-day').addEventListener('click', function () { requestPicture(!verse && hadith ? 'hadith' : 'verse', false); });

   
  var FONT_UI = '"SF Arabic","Noto Naskh Arabic","Geeza Pro","Segoe UI",Tahoma,sans-serif';
  var FONT_Q = '"Jawna Hafs","KFGQPC Uthmanic Script HAFS","Amiri Quran","Amiri",serif';
  var cards = {};
  function fontLoad(spec, sample) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.race([document.fonts.load(spec, sample).catch(function () {}), new Promise(function (r) { setTimeout(r, 2500); })]);
  }
  function wrapLines(ctx, text, maxW) {
    var words = text.split(/\s+/).filter(Boolean), lines = [], line = '';
    words.forEach(function (w) { var t = line ? line + ' ' + w : w; if (line && ctx.measureText(t).width > maxW) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line);
    return lines;
  }
  function starLattice(ctx, W, H) {
    ctx.save(); ctx.strokeStyle = 'rgba(233,199,121,.07)'; ctx.lineWidth = 2;
    var step = 120;
    for (var y = -step; y < H + step; y += step) for (var x = (y / step) % 2 ? step / 2 : 0; x < W + step; x += step) {
      ctx.beginPath();
      for (var k = 0; k < 16; k++) { var a = k * Math.PI / 8, r = k % 2 ? 22 : 46; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
      ctx.closePath(); ctx.stroke();
    }
    ctx.restore();
  }
  function hijriText() { try { return window.JawnaSettings.hijri(new Date(),{locale:'ar-SA-u-ca-islamic-umalqura-nu-latn'}); } catch (e) { return ''; } }
  function renderCard(kind) {
    var W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
    var ctx = c.getContext('2d'), isV = kind === 'verse';
    var main = isV ? verseText(verse) : hadith.text, sub = isV ? verseRef(verse) : (hadith.grade + '، رقم ' + ar(hadith.n));
    return Promise.all([fontLoad('700 34px ' + FONT_UI, 'آية'), isV ? fontLoad('60px "Jawna Hafs"', main) : null]).then(function () {
      var g = ctx.createLinearGradient(0, 0, W * .3, H); g.addColorStop(0, '#0f5540'); g.addColorStop(.55, '#0a3a2c'); g.addColorStop(1, '#041d15');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      var glow = ctx.createRadialGradient(W * .82, H * .08, 0, W * .82, H * .08, W * .8); glow.addColorStop(0, 'rgba(233,199,121,.28)'); glow.addColorStop(1, 'rgba(233,199,121,0)');
      ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
      starLattice(ctx, W, H);
       
      ctx.strokeStyle = 'rgba(233,199,121,.35)'; ctx.lineWidth = 2; ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(54, 54, W - 108, H - 108, 44); else ctx.rect(54, 54, W - 108, H - 108);
      ctx.stroke();
      ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
       
      ctx.fillStyle = '#e9c779'; ctx.font = '700 40px ' + FONT_UI;
      var head = isV ? 'آية اليوم' : 'حديث اليوم', hw = ctx.measureText(head).width;
      ctx.fillText(head, W / 2, 170);
      ctx.globalAlpha = .6; ctx.fillRect(W / 2 + hw / 2 + 24, 170, 70, 2); ctx.fillRect(W / 2 - hw / 2 - 94, 170, 70, 2); ctx.globalAlpha = 1;
      ctx.font = '500 30px ' + FONT_UI; ctx.fillStyle = 'rgba(244,241,232,.7)'; var hjT = hijriText();   if (!/[\u0600-\u06FF]/.test(hjT)) ctx.direction = 'ltr'; ctx.fillText(hjT, W / 2, 226); ctx.direction = 'rtl';
       
      var top = 300, bottom = H - 300, maxW = W - 220, fs = isV ? 78 : 58, lh = isV ? 1.95 : 1.75, lines;
      for (;;) {
        ctx.font = (isV ? fs + 'px ' + FONT_Q : '600 ' + fs + 'px ' + FONT_UI);
        lines = wrapLines(ctx, isV ? main : '«' + main + '»', maxW);
        if (lines.length * fs * lh <= bottom - top || fs <= 30) break;
        fs -= 2;
      }
      var maxLines = Math.floor((bottom - top) / (fs * lh));
      if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] += ' …'; }
      var blockH = lines.length * fs * lh, y0 = top + (bottom - top - blockH) / 2;
      ctx.fillStyle = '#f4f1e8';
      lines.forEach(function (l, i) { ctx.fillText(l, W / 2, y0 + (i + .5) * fs * lh); });
       
      var oy = y0 + blockH + 46;
      ctx.fillStyle = '#e9c779'; ctx.beginPath();
      for (var k = 0; k < 16; k++) { var a = k * Math.PI / 8 - Math.PI / 2, r = k % 2 ? 6 : 14; ctx.lineTo(W / 2 + Math.cos(a) * r, oy + Math.sin(a) * r); }
      ctx.closePath(); ctx.fill();
      ctx.font = '700 34px ' + FONT_UI; ctx.fillText(sub, W / 2, oy + 62);
       
      ctx.font = '600 28px ' + FONT_UI; ctx.fillStyle = 'rgba(244,241,232,.6)'; ctx.direction = 'ltr';
      ctx.fillText('المطوع · jawna.app', W / 2, H - 120);
      return new Promise(function (res, rej) { c.toBlob(function (b) { c.width = 0; c.height = 0; if (b) res(b); else rej(new Error('toBlob')); }, 'image/png'); });
    });
  }
  function cardFor(kind) {
    var key = kind + ':' + todayKey;
    if (!cards[key]) { cards[key] = renderCard(kind).then(function (b) { cards[key].blob = b; return b; }); cards[key].catch(function () { delete cards[key]; }); }
    return cards[key];
  }
  function downloadBlob(b, name) {
    var u = URL.createObjectURL(b), a = el('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 8000);
  }
  function openShare(kind) {
    var cards=root.FawzCards;
    if(!cards || (kind==='verse' ? !verse : !hadith))return openClassicShare(kind);
    if(kind==='verse'){
      var v=verse;
      var vrEn=isEn()&&$('verse-ref')?$('verse-ref').textContent:''; if(/[\u0600-\u06ff]/.test(vrEn))vrEn='';  
      cards.open({kind:'ayah',text:v.text.join('\n'),reference:verseRef(v),referenceLang:'ar',referenceEn:vrEn,
        textAction:function(){shareText(verseRef(v),verseShare69(v));},
        translation:function(code){return cards.ayahTranslation(code,v.s,v.f,v.t);},
        advanced: function(){openClassicShare(kind);},advancedLabel:cards.dailyLabel()});
    } else {
      var h=hadith;
      cards.open({kind:'hadith',text:h.text,reference:[h.chapter,String(h.n),h.grade].filter(Boolean).join(' · '),referenceLang:'ar',referenceEn:(function(){var g='';try{g=h.grade&&root.JawnaSettings&&JawnaSettings.t?JawnaSettings.t(h.grade):'';}catch(_){}return 'Hadith '+h.n+(g&&!/[\u0600-\u06ff]/.test(g)?' · '+g:'');})(),  
        textAction:function(){shareText(h.grade,hadithShare());},
        translation:async function(code){
          return hadithTr(code,h);
        },advanced:function(){openClassicShare(kind);},advancedLabel:cards.dailyLabel()});
    }
  }
  function openClassicShare(kind) {
    if (!root.JawnaUI) { shareText(kind === 'verse' ? 'آية اليوم' : 'حديث اليوم', kind === 'verse' ? verseShare69(verse) : hadithShare()); return; }
    var box = el('div', 'share-sheet'), seg = el('div', 'j-seg');
    seg.innerHTML = '<button value="verse">آية اليوم</button><button value="hadith">حديث اليوم</button>';
    seg.querySelector('[value="' + kind + '"]').setAttribute('aria-checked', 'true');
    if (!verse) seg.querySelector('[value="verse"]').disabled = true;
    if (!hadith) seg.querySelector('[value="hadith"]').disabled = true;
    var prev = el('div', 'share-prev'); prev.innerHTML = '<span class="j-skel"></span>';
    var ul = el('ul', 'j-list has-icons share-list');
    function row(ic, color, title, fn) {
      var li = el('li'), b = el('button', 'j-row'); b.type = 'button';
      b.innerHTML = '<span class="j-row__icon" style="--c:var(--j-c-' + color + ')">' + sprite(ic) + '</span><span class="j-row__body"><span class="j-row__title"></span></span>';
      b.querySelector('.j-row__title').textContent = title; b.addEventListener('click', fn); li.appendChild(b); ul.appendChild(li);
    }
    box.appendChild(seg); box.appendChild(prev); box.appendChild(ul);
    var url = null;
    function name() { return 'jawna-' + kind + '-' + todayKey + '.png'; }
    function show() {
      prev.innerHTML = '<span class="j-skel"></span>';
      var mine = kind;
      cardFor(kind).then(function (b) {
        if (mine !== kind) return;
        if (url) URL.revokeObjectURL(url);
        url = URL.createObjectURL(b);
        var img = el('img'); img.alt = kind === 'verse' ? 'بطاقة آية اليوم' : 'بطاقة حديث اليوم'; img.src = url;
        prev.textContent = ''; prev.appendChild(img);
      }, function () { prev.innerHTML = ''; prev.appendChild(el('p', 'j-empty__text', 'تعذّر إنشاء البطاقة.')); });
    }
    function withBlob(fn) {
      var pr = cardFor(kind);
      if (pr.blob) { fn(pr.blob); return; }       
      pr.then(fn, function () { toast('تعذّر إنشاء البطاقة', 'warning'); });
    }
    row('share', 'blue', 'مشاركة البطاقة', function () {
      withBlob(function (b) {
        var file = null; try { file = new File([b], name(), { type: 'image/png' }); } catch (e) {}
        if (file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: kind === 'verse' ? 'آية اليوم' : 'حديث اليوم' }).catch(function (err) {
            if (err && err.name === 'NotAllowedError') toast('البطاقة جاهزة، اضغط مرة أخرى', 'info');
          });
        } else { downloadBlob(b, name()); toast('تم حفظ البطاقة'); }
      });
    });
    row('download', 'green', 'حفظ الصورة', function () { withBlob(function (b) { downloadBlob(b, name()); toast('تم حفظ البطاقة'); }); });
    row('doc', 'gray', 'مشاركة كنص', function () { sh.close(); shareText(kind === 'verse' ? 'آية اليوم' : 'حديث اليوم', kind === 'verse' ? verseShare69(verse) : hadithShare()); });
    var sh = root.JawnaUI.sheet({ title: 'شارك بطاقة اليوم', body: box, detents: ['large'], onClose: function () { if (url) setTimeout(function () { URL.revokeObjectURL(url); }, 1000); } });
    root.JawnaUI.wire(box);
    seg.addEventListener('change', function (e) { kind = e.detail.value; show(); });
    show();
    if (kind === 'verse' && hadith) cardFor('hadith'); else if (verse) cardFor('verse');
  }
  $('h-open').addEventListener('click', function () { mark('hadith'); });

   
  var L = null, catName = {}, readSet = readJSON(READ, []), answers = readJSON(QUIZ, {});
  if (!Array.isArray(readSet)) readSet = [];
  if (!answers || typeof answers !== 'object') answers = {};
  function isRead(id) { return readSet.indexOf(id) >= 0; }
  function setRead(id, on) {
    var i = readSet.indexOf(id);
    if (on && i < 0) readSet.push(id); if (!on && i >= 0) readSet.splice(i, 1);
    writeJSON(READ, readSet);
  }
   
  function choiceOrder(lesson) { var s = 0; for (var i = 0; i < lesson.id.length; i++) s = s * 31 + lesson.id.charCodeAt(i) | 0; return order(lesson.c.length, s); }
  function lessonNode(lesson, isToday) {
    var box = document.createDocumentFragment();
    box.appendChild(el('span', 'l-cat', catName[lesson.cat] || ''));
    box.appendChild(el('h3', 'l-title', lesson.t));
    var body = el('div', 'l-body');
    lesson.b.split('\n').forEach(function (p) { if (p.trim()) body.appendChild(el('p', '', p.trim())); });
    box.appendChild(body);
     
    if (isToday && lesson.b.length > 420) { body.classList.add('l-body--fold'); var lm = el('button', 't-mean-more l-more'); lm.type = 'button'; lm.setAttribute('data-no-i18n', ''); lm.setAttribute('aria-expanded', 'false'); var lt = function (a) { if (isEn()) return a === 'أقل' ? 'Less' : 'More'; return window.JawnaSettings && JawnaSettings.t ? JawnaSettings.t(a) : a; }; lm.textContent = lt('المزيد');
      lm.addEventListener('click', function () { var o = body.classList.toggle('is-open'); lm.textContent = lt(o ? 'أقل' : 'المزيد'); lm.setAttribute('aria-expanded', String(o)); }); box.appendChild(lm); }
    var key = el('div', 'key'); key.innerHTML = svg(I.bulb); key.appendChild(el('span', '', lesson.k)); box.appendChild(key);
    if (lesson.e) {
      var ev = el('div', 'evi');
      if (lesson.e.q) {
        var qp74 = el('p', 'quran'), qm74 = /^([\s\S]*?)\s*\uFD3F([^\uFD3E]+)\uFD3E\s*$/.exec(lesson.e.q);  
        if (qm74) { qp74.appendChild(document.createTextNode(qm74[1] + ' ')); qp74.appendChild(el('span', 'n', '﴿' + qm74[2] + '﴾')); } else qp74.textContent = lesson.e.q;
        ev.appendChild(qp74); var src = el('small'), a;
        if (root.JawnaRefs) { a = el('button', 'evi-ref', lesson.e.ref); a.type = 'button'; root.JawnaRefs.bind(a, lesson.e.s, lesson.e.a); }
        else { a = el('a', '', lesson.e.ref); a.href = '/islam/quran/#' + lesson.e.s + ':' + lesson.e.a; }
        src.appendChild(a); ev.appendChild(src);
      }
      else {
         
        var sm145 = isOther() && /^(.*?)\s*(رواه [^.،]+|متفق عليه)(، وهو صحيح)?\.?$/.exec(lesson.e.h);
        if (sm145 && sm145[1]) { var hq145 = el('p', '', sm145[1].replace(/[.،]\s*$/, '')); hq145.setAttribute('lang', 'ar'); hq145.setAttribute('dir', 'rtl'); ev.appendChild(hq145); var hs145 = el('small', 'evi-src'); hs145.appendChild(el('span', '', sm145[2])); if (sm145[3]) { hs145.appendChild(document.createTextNode(' · ')); hs145.appendChild(el('span', '', 'صحيح')); } ev.appendChild(hs145); }
        else ev.appendChild(el('p', '', lesson.e.h));
         
        if (lesson.e.n) { var hs = el('small'), ha = el('a', 'evi-ref', isEn() ? 'Hadith ' + lesson.e.n + ' in the hadith library' : 'الحديث ' + ar(lesson.e.n) + ' في مكتبة الأحاديث'); if (isEn()) ha.setAttribute('data-no-i18n', '');   ha.href = '/islam/hadith/#' + lesson.e.n; hs.appendChild(ha); ev.appendChild(hs); }
      }
      box.appendChild(ev);
    }
     
    var quiz = el('div', 'quiz'); quiz.innerHTML = '<h3>' + svg(I.quiz) + 'سؤال سريع</h3>';
    quiz.appendChild(el('p', 'qq', lesson.q));
    var fb = el('p', 'feedback'), buttons = [];
    choiceOrder(lesson).forEach(function (ci) {
      var b = el('button', 'choice'); b.type = 'button';
      b.innerHTML = '<span class="mk"></span>'; b.appendChild(el('span', '', lesson.c[ci]));
      b.addEventListener('click', function () { answers[lesson.id] = ci; writeJSON(QUIZ, answers); showAnswer(ci); if (!isRead(lesson.id)) { setRead(lesson.id, true); syncReadBtn(); } markLesson(); });
      b._ci = ci; buttons.push(b); quiz.appendChild(b);
    });
    quiz.appendChild(fb);
    function showAnswer(ci) {
      buttons.forEach(function (b) {
        b.disabled = true;
        if (b._ci === lesson.a) { b.classList.add('right'); b.querySelector('.mk').innerHTML = '<svg viewBox="0 0 24 24">' + I.tick + '</svg>'; }
        else if (b._ci === ci) { b.classList.add('wrong'); b.querySelector('.mk').innerHTML = '<svg viewBox="0 0 24 24">' + I.x + '</svg>'; }
      });
      fb.className = 'feedback ' + (ci === lesson.a ? 'ok' : 'no');
      fb.textContent = ci === lesson.a ? 'أحسنت، إجابة صحيحة.' : 'الإجابة الصحيحة: ' + lesson.c[lesson.a];
    }
    if (answers[lesson.id] != null) showAnswer(answers[lesson.id]);
    box.appendChild(quiz);
    var rb = el('button', 'read-btn'); rb.type = 'button';
    function syncReadBtn() { var on = isRead(lesson.id); rb.classList.toggle('is-read', on); rb.innerHTML = svg(I.tick) + (on ? 'قرأت هذا الدرس' : 'تمّت القراءة');   try { if (!on && window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'ar') rb.innerHTML = svg(I.tick) + 'تحديد كمقروء'; } catch (e26) {} if (isEn()) { rb.setAttribute('data-no-i18n', ''); rb.innerHTML = svg(I.tick) + (on ? 'I read this lesson' : 'Mark as read'); }   rb.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    function markLesson() { if (isToday || lesson.id === todayLessonId) mark('lesson'); }
    rb.addEventListener('click', function () { var on = !isRead(lesson.id); setRead(lesson.id, on); syncReadBtn(); if (on) { markLesson(); toast('بارك الله فيك'); } });
    syncReadBtn(); box.appendChild(rb);
    if (root.FawzLearn) root.FawzLearn.afterLesson(box, lesson);  
    return box;
  }
  var todayLessonId = null;
  function drawTodayLesson(lesson) {
    var box = $('lesson'); box.textContent = '';
    box.appendChild(lessonNode(lesson, true));
  }
  function lessonsReady(d) {
    L = d; d.cats.forEach(function (c) { catName[c.id] = c.name; });
    if (root.FawzLearn) root.FawzLearn.lessons(d, { lessonNode: lessonNode, isRead: isRead, setRead: setRead });  
    var lesson = d.lessons[pick(d.lessons.length, SEEDS.lesson, today)];
    todayLessonId = lesson.id;
    cache.lesson = { lesson: lesson, cat: catName[lesson.cat], lang: uiLang() }; saveCache();
    if (sliceDrawn !== lesson.id) drawTodayLesson(lesson);
    route();
  }
  function enMerge(l, x) {
    ['t', 'b', 'k', 'q'].forEach(function (k) { if (x[k]) l[k] = x[k]; });
    if (x.c && l.c && x.c.length === l.c.length) l.c = x.c;
    if (x.e_h && l.e && l.e.h) l.e.h = x.e_h;
    l.en = true;
  }
  

  var LES_URL = '/islam/today/data/lessons.json?v=b25ebcacc844', LEN_URL = '/islam/today/data/lessons-en.json?v=39bf37095c1a', sliceDrawn = null;
  function loadIdx() {
    var la = stampOf(LES_URL), le = stampOf(LEN_URL), en = isEn(), lang = uiLang();
    getJSON('/islam/today/data/lx/idx.json?v=' + la).then(function (ix) {
      if (!ix || ix.src !== la || !ix.lessons || !ix.lessons.length) throw new Error('stale');
      ix.cats.forEach(function (c) { catName[c.id] = c.name; });
      if (root.FawzLearn && root.FawzLearn.lessonsIdx) root.FawzLearn.lessonsIdx(ix, { lessonNode: lessonNode, isRead: isRead, setRead: setRead }, loadLessons);
      var id = ix.lessons[pick(ix.lessons.length, SEEDS.lesson, today)].id;
      if (cache.lesson && cache.lesson.lang === lang && cache.lesson.lesson && cache.lesson.lesson.id === id) { todayLessonId = id; return; }
      return Promise.all([
        getJSON('/islam/today/data/lx/ar/' + id + '.json?v=' + la),
        en ? getJSON('/islam/today/data/lx/en/' + id + '.json?v=' + le) : null
      ]).then(function (r) {
        var a = r[0], x = r[1];
        if (!a || a.src !== la || !a.lesson || a.lesson.id !== id) throw new Error('stale');
        if (en && (!x || x.src !== le || !x.x)) throw new Error('stale');
        var lesson = a.lesson; if (en) enMerge(lesson, x.x);
        if (L) return;  
        todayLessonId = id; sliceDrawn = id;
        cache.lesson = { lesson: lesson, cat: catName[lesson.cat], lang: lang }; saveCache();
        drawTodayLesson(lesson);
      });
    }).catch(function (e) {
       
      if (e && e.message !== 'stale' && !cache.lesson && $('lesson').querySelector('.j-skel')) $('lesson').textContent = 'تعذر تحميل الدرس. تحقق من الاتصال.';
      loadLessons();
    });
  }
  var lessonsLoading = null;
  function loadLessons() {
    if (!lessonsLoading) lessonsLoading = Promise.all([
      getJSON('/islam/today/data/lessons.json?v=b25ebcacc844'),
       
      window.JawnaSettings && JawnaSettings.lang && (JawnaSettings.lang() === 'en' || isOther()) ? getJSON('/islam/today/data/lessons-en.json?v=39bf37095c1a').catch(function () { return null; }) : null,
      isOther() && JawnaSettings.whenI18nReady ? JawnaSettings.whenI18nReady().catch(function () { return false; }) : null
    ]).then(function (r) {
      var d = r[0], en = r[1] && r[1].lessons;
       
      if (en && isOther()) { if (r[2]) d.lessons.forEach(function (l) {
        var x = en[l.id]; if (!x) return;
        var has = function (v) { v = String(v || '').trim(); if (!v || !/[\u0621-\u064a]/.test(v)) return true; try { var o = JawnaSettings.t(v); return !!o && o !== v; } catch (_) { return true; } };
        ['t', 'k', 'q'].forEach(function (k) { if (x[k] && l[k] && !has(l[k])) l[k] = x[k]; });
        if (x.b && l.b) { var pa = l.b.split('\n'), pe = x.b.split('\n'); if (pa.length === pe.length) l.b = pa.map(function (q, i) { return has(q) ? q : pe[i]; }).join('\n'); else if (!pa.every(has)) l.b = x.b; }
        if (x.c && l.c && x.c.length === l.c.length) l.c = l.c.map(function (q, i) { return has(q) ? q : x.c[i]; });
      }); en = null; }
      if (en) d.lessons.forEach(function (l) { if (en[l.id]) enMerge(l, en[l.id]); });
      return d;
    }).then(lessonsReady).catch(function () { lessonsLoading = null; if (!cache.lesson) $('lesson').textContent = 'تعذر تحميل الدرس. تحقق من الاتصال.'; });
    return lessonsLoading;
  }

   
  var filter = 'all';
  function drawLibrary() {
    var total = L.lessons.length, n = L.lessons.filter(function (l) { return isRead(l.id); }).length;
    $('read-count').textContent = ar(n) + ' من ' + ar(total);
    $('ring-fg').style.strokeDashoffset = (113.1 * (1 - n / total)).toFixed(1);
    var chips = $('cat-chips'); chips.textContent = '';
    [{ id: 'all', name: 'الكل' }].concat(L.cats).forEach(function (c) {
      var b = el('button', 'j-chip', c.name); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', filter === c.id ? 'true' : 'false'); b.setAttribute('aria-pressed', filter === c.id ? 'true' : 'false');
      b.addEventListener('click', function () { filter = c.id; drawLibrary(); });
      chips.appendChild(b);
    });
    var list = $('lesson-list'); list.textContent = '';
    L.cats.forEach(function (c) {
      if (filter !== 'all' && filter !== c.id) return;
      var items = L.lessons.filter(function (l) { return l.cat === c.id; });
      var h = el('h2', 'cat-title', c.name); h.appendChild(el('small', '', ar(items.filter(function (l) { return isRead(l.id); }).length) + ' من ' + ar(items.length)));
      list.appendChild(h);
      var rows = el('div', 'rows');
      items.forEach(function (l, i) {
        var a = el('a', isRead(l.id) ? 'done' : ''); a.href = '#lesson/' + l.id;
        a.appendChild(el('span', 'no', ar(i + 1)));
        a.appendChild(el('span', 't', l.t));
        if (l.id === todayLessonId) a.appendChild(el('span', 'today-tag', 'اليوم'));
        a.insertAdjacentHTML('beforeend', '<span class="tick"><svg viewBox="0 0 24 24">' + I.tick + '</svg></span>');
        rows.appendChild(a);
      });
      list.appendChild(rows);
    });
  }
  function drawOne(id) {
    var idx = -1; L.lessons.forEach(function (l, i) { if (l.id === id) idx = i; });
    if (idx < 0) { location.hash = 'lessons'; return; }
    var box = $('lesson-one'); box.textContent = ''; box.appendChild(lessonNode(L.lessons[idx], false));
    $('l-prev').disabled = idx === 0; $('l-next').disabled = idx === L.lessons.length - 1;
    function go(i) { var h = 'lesson/' + L.lessons[i].id; stack[stack.length - 1] = h; location.replace('#' + h); }
    $('l-prev').onclick = function () { go(idx - 1); };
    $('l-next').onclick = function () { go(idx + 1); };
  }
   
  var stack = [location.hash.slice(1)];
  function track() { var h = location.hash.slice(1); if (stack.length > 1 && stack[stack.length - 2] === h) stack.pop(); else if (stack[stack.length - 1] !== h) stack.push(h); }
  function show(view, title) {
    ['home', 'lessons-view', 'lesson-view', 'learn-view'].forEach(function (v) { if ($(v)) $(v).hidden = v !== view; });  
    $('title').textContent = title; $('nav-title').textContent = title;
    var back = $('back');
    back.setAttribute('href', view === 'home' ? '/islam/home/'       : view === 'lesson-view' ? '#lessons' : '#');
    $('back-label').textContent = view === 'home' ? 'القائمة' : view === 'lesson-view' ? 'الدروس' : 'اليوم';
    $('share-day').hidden = view !== 'home';
    document.title = (view === 'home' ? 'اليوم' : title) + ' · المطوع';
  }
  function route() {
    var h = decodeURIComponent(location.hash.slice(1)), m;
    if (root.FawzLearn && root.FawzLearn.owns(h)) { show('learn-view', root.FawzLearn.title(h)); root.FawzLearn.draw(h); scrollTo(0, 0); return; }  
    if (h === 'lessons' || (m = /^lesson\/(\w+)$/.exec(h))) {
      if (!L) { loadLessons(); return; }
      if (m) { show('lesson-view', 'درس'); drawOne(m[1]); }
      else { show('lessons-view', 'الدروس'); drawLibrary(); }
      scrollTo(0, 0); return;
    }
    var wasSub = !$('home').hidden ? false : true;
    show('home', 'اليوم');
    if (h === 'verse-card' || h === 'hadith-card' || h === 'learn-today') setTimeout(function () { openCard(h, true); }, 0);  
    if (wasSub && L && cache.lesson) drawTodayLesson(L.lessons.filter(function (l) { return l.id === todayLessonId; })[0] || cache.lesson.lesson);
    if (wasSub) refresh();
    if (wasSub && root.FawzLearn) root.FawzLearn.home();  
  }
  $('back').addEventListener('click', function (e) {
    if (!location.hash || location.hash === '#' || !$('home').hidden) return;  
    e.preventDefault();
    var parent = /^#lesson\//.test(location.hash) ? 'lessons' : root.FawzLearn ? root.FawzLearn.parent(location.hash.slice(1)) : '';  
    if (stack.length > 1 && stack[stack.length - 2] === parent) history.back(); else location.replace('#' + parent);
  });
  root.addEventListener('hashchange', function () { track(); route(); });

   
  drawDay(); refresh();
  drawSalah(true);
   
  root.JawnaSettings.on('prayer', function () { drawSalah(true); });
  root.addEventListener('storage', function (e) { if (!e.key || e.key === PLOG || e.key === 'jawna-alarm-place') drawSalah(true); });  
   
  $('t-first-go').addEventListener('click', function () { openCard('verse-card', true); });
  (function () {
    var box = $('learn-today'), t = 0;
    function moveLearn() { var fl = $('fl-learn'); if (fl && box && fl.parentNode !== box) box.appendChild(fl); }
    function later() { clearTimeout(t); t = setTimeout(drawTodo, 120); }
    moveLearn();
    if ('MutationObserver' in root) {
      new MutationObserver(moveLearn).observe($('home'), { childList: true });
      var mo = new MutationObserver(later);
      ['verse-ref', 'hadith-grade', 'lesson'].forEach(function (id) { if ($(id)) mo.observe($(id), { childList: true, characterData: true, subtree: true }); });
    }
    if (box) box.addEventListener('toggle', function () { drawTodo(); });
    root.addEventListener('storage', function (e) { if (!e.key || /^jawna\.(quran\.|adhkar\.progress)/.test(e.key)) later(); });
  })();
  if (cache.lesson) { catName[cache.lesson.lesson.cat] = cache.lesson.cat; todayLessonId = cache.lesson.lesson.id; drawTodayLesson(cache.lesson.lesson); }
  if (!cache.verse) verseChunk(pick(DV_N, SEEDS.verse, today)).catch(function () {});  
   
  if (isEn() && !(cache.hMean && cache.hMean.t && cache.hadith && cache.hMean.k === String(cache.hadith.n))) (function warmMean(n) {
    if (!cardBookIndex) { cardBookIndex = getJSON('/islam/cards/daily-books.json?v=88087c965a90').catch(function (e) { cardBookIndex = null; throw e; }); cardBookIndex.catch(function () {}); }
    if (window.FawzCards && FawzCards.warm) FawzCards.warm('en'); else if (n < 20) setTimeout(function () { warmMean(n + 1); }, 100);
  })(0);
  loadPictureSource('verse');
  loadPictureSource('hadith');
  if (isOther()) loadLessons(); else loadIdx();
  route();
   
  root.JawnaSettings.on('prayer.hijriAdjust',drawDay);
  setInterval(function () {
    if (S.dayKey(new Date()) !== todayKey) { location.reload(); return; }
    drawDay(); drawSalah();
  }, 30000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { if (S.dayKey(new Date()) !== todayKey) location.reload(); else { drawDay(); refresh(); drawSalah(true); } } });
})(typeof window !== 'undefined' ? window : globalThis);
 
