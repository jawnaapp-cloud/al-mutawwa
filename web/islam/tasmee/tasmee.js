

(function () {
  'use strict';
  var C = window.JawnaTasmeeCore, ASR = window.JawnaTasmeeAsr;
  var $ = function (id) { return document.getElementById(id); };
   
  var asrDebugStyle = document.createElement('style');
  asrDebugStyle.textContent = '#fawz-asr-debug{display:none!important}';
  (document.head || document.documentElement).appendChild(asrDebugStyle);
  var DIGITS = '٠١٢٣٤٥٦٧٨٩';
  var RLM = String.fromCharCode(0x200F), SEP = (document.documentElement.lang === 'en' ? String.fromCharCode(0x200E) + '، ' + String.fromCharCode(0x200E) : document.documentElement.lang && document.documentElement.dir !== 'rtl' ? String.fromCharCode(0x200E) + ' · ' + String.fromCharCode(0x200E) : RLM + '، ' + RLM);    
  function ar(n) { return String(n).replace(/\d/g, function (d) { return DIGITS[d]; }); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
   
  function txt(s) { return document.createTextNode(s); }
  function arWord(s, cls) { var n = el('span', cls || '', s); n.setAttribute('lang', 'ar'); n.setAttribute('data-no-i18n', ''); return n; }
  function heardTo(n, h, label, cls) { n.appendChild(txt((label || 'سُمع') + ': ')); n.appendChild(arWord(h, cls)); return n; }
  function svg(path, cls) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'icon' + (cls ? ' ' + cls : '')); s.setAttribute('aria-hidden', 'true'); s.innerHTML = path; return s; }
  var KEY = 'jawna.tasmee.';
  function load(k, def) { try { var v = localStorage.getItem(KEY + k); return v == null ? def : JSON.parse(v); } catch (_) { return def; } }
  function notSaved() { toast(window.JawnaSettings && JawnaSettings.lang() === 'en' ? 'The change was not saved.' : 'لم يُحفظ التغيير'); }
  function save(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); return true; } catch (_) { notSaved(); return false; } }
   
  var quickEntry = new URLSearchParams(location.search).get('go') === '1', autoAttempt = false, entryMic = null;
  function tapToStart() {
    autoAttempt = false;
    document.documentElement.classList.remove('tsm-go');  
    $('start').classList.add('tasmee-tap-needed');
    requestAnimationFrame(function () { $('start').scrollIntoView({ block: 'center' }); });
  }
  function autoRange() {
    function valid(r) { return r && Number.isInteger(+r.s) && +r.s >= 1 && +r.s <= 114 && Number.isInteger(+r.a1) && +r.a1 >= 1 && +r.a1 <= verseCount(+r.s) && Number.isInteger(+r.a2) && +r.a2 >= +r.a1 && +r.a2 <= verseCount(+r.s); }
    var resume = load('resume', null), list = load('sessions', []), r = null;
    if (resume) {
      var span = Math.max(1, Math.min(286, +load('span', 5) || 5));
      r = { s: +resume.s, a1: +resume.a, a2: Math.min(data.surahs[+resume.s - 1] ? verseCount(+resume.s) : 0, +resume.a + span - 1) };
      if (valid(r)) return r;
    }
    if (Array.isArray(list)) for (var i = list.length - 1; i >= 0; i--) if (valid(list[i])) return list[i];
    return { s: 1, a1: 1, a2: 7 };
  }
  if (quickEntry && window.top === window) {
    var returnTo = '/islam/home/';
    try {
      var source = new URL(new URLSearchParams(location.search).get('returnTo') || document.referrer || returnTo, location.origin);
      if (source.origin === location.origin && /^\/islam\//.test(source.pathname) && !/^\/islam\/tasmee(?:\/|$)/.test(source.pathname)) returnTo = source.pathname + source.search + source.hash;
    } catch (_) {}
    window.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.j-back,.fz-menufloat'); if (!b) return;
      e.preventDefault(); e.stopImmediatePropagation();
       
      if (document.referrer === new URL(returnTo, location.origin).href && history.length > 1) history.back();
      else location.replace(returnTo);
    }, true);
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
   
  var H12 = (function () { try { var o = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions(); return o.hourCycle ? /^h1[12]$/.test(o.hourCycle) : o.hour12 !== false; } catch (e) { return true; } })();
  function clock(d) { var h = d.getHours(), m = pad(d.getMinutes()); if (!H12) return pad(h) + ':' + m; return (h % 12 || 12) + ':' + m + ' ' + (h < 12 ? 'AM' : 'PM'); }
  var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function dateLabel(ms) {
    var d = new Date(ms), today = new Date(), y = new Date(); y.setDate(y.getDate() - 1);
    var day = d.toDateString() === today.toDateString() ? 'اليوم' : d.toDateString() === y.toDateString() ? 'أمس' : (function () { try { if (window.JawnaSettings && JawnaSettings.lang() === 'en') return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (_) {} return DAYS[d.getDay()] + ' ' + ar(d.getDate()) + ' ' + MONTHS[d.getMonth()]; })();  
    return day + SEP + clock(d);
  }
  function mmss(ms) { var s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + pad(s % 60); }
  function durLabel(ms) { var m = Math.round(ms / 60000); return m < 1 ? 'أقل من دقيقة' : ar(m) + ' د'; }
  function qsCnt(n, one, two, few, many) { n = Number(n) || 0; return n === 1 ? one : n === 2 ? two : ar(n) + ' ' + (n % 100 >= 3 && n % 100 <= 10 ? few : many); }  
  function ayahWord(n) { return n === 1 ? 'آية' : n === 2 ? 'آيتان' : n <= 10 ? 'آيات' : 'آية'; }

  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var UA = navigator.userAgent || '';
  var IOS = /iP(hone|ad|od)/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  var NATIVE = (function () { try { return !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()); } catch (_) { return false; } })();  
  var BRAVE = !!navigator.brave;
  var CAN_RECORD = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  var CAN_CAPTURE = !!(ASR && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext));
  var settings = { stop: false, sound: true, vibe: true, record: CAN_RECORD && !IOS, precise: true, notes: true  , volunteer: false   };
  var saved = load('settings', null); if (saved) for (var k in saved) if (k in settings) settings[k] = !!saved[k];
   
  var server = { ok: false, checked: false };
  function fastMode() { var FS = window.JawnaTasmeeStream; return !!(FS && FS.ready() && settings.precise && CAN_CAPTURE && !server.net); }    
   
  var tlBad = 0;  
  function tlMain() { var TL = window.JawnaTilawa; return !!(TL && TL.usable && TL.usable() && settings.precise && CAN_CAPTURE && !server.net && Date.now() - tlBad > 60000); }
  function serverMode() { return (server.ok || fastMode() || tlMain()) && settings.precise && CAN_CAPTURE; }
   
  function checkServer() {
    var OD = window.JawnaTasmeeOnDevice;
    var net = checkServerNet();  
    if (!OD) return net;
    return OD.init().then(function () {
      if (OD.ready()) { server.ok = true; server.checked = true; server.device = true; return true; }
      server.device = false; return net;
    }, function () { return net; });
  }
  function checkServerNet() {
    return new Promise(function (resolve) {
      var done = false, finish = function (ok) { if (done) return; done = true; server.net = ok; server.ok = ok || !!server.device; server.checked = true; resolve(ok); };
      setTimeout(function () { finish(false); }, 8000);  
      try {
        fetch('/islam/api/asr/health' + (settings.volunteer ? '?helpers=1' : '')  , { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
          .then(function (j) { finish(!!(j && j.ok)); }, function () { finish(false); });
      } catch (_) { finish(false); }
    });
  }
  if (!CAN_RECORD || (load('recCompat', '') === 'no' && !tlMain())) settings.record = false;  

  var I = {
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
    warn: '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17h.01"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    play: '<path d="M8 5.5v13l10-6.5z"/>',
    pause: '<path d="M9 6v12M15 6v12"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6"/>',
    chev: '<path d="m15 5-7 7 7 7"/>'
  };

   
  var data = null;
  function surahName(s) { return data ? data.surahs[s - 1].name : ''; }
  function verseCount(s) { return data ? data.surahs[s - 1].verses.length : 0; }
  function verseText(s, a) { var su = data && data.surahs[s - 1], v = su && su.verses[a - 1]; return v ? v[0] : ''; }  
  var wordCache = {};
  function ayahWords(s, a) { var k = s + ':' + a; return wordCache[k] || (wordCache[k] = C.buildWords([{ s: s, a: a, text: verseText(s, a) }])); }
  function wordText(s, a, w) { var ws = ayahWords(s, a); return ws[w] ? ws[w].text : ''; }

   
  function notice(kind, title, html) {
    var n = $('support'); n.className = 'notice ' + (kind || ''); n.textContent = '';
    n.appendChild(svg(kind === 'warn' ? I.warn : I.info));
    var body = el('div'); if (title) body.appendChild(el('strong', '', title));
    if (html) { var p = el('div'); p.innerHTML = html; body.appendChild(p); }
    n.appendChild(body); n.hidden = false;
  }
  function clearNotice() { $('support').hidden = true; }
  function supportCheck() {
    if (serverMode()) {
      if (!window.isSecureContext) { notice('warn', 'الميكروفون يحتاج اتصالًا آمنًا', 'افتح الصفحة عبر https.'); return false; }
      clearNotice(); return true;
    }
    if (!SR && NATIVE) { notice('warn', 'خدمة التسميع غير متاحة الآن', 'تحقّق من اتصالك بالإنترنت، وسنعيد المحاولة تلقائيًا.'); return false; }  
    if (!SR) { notice('warn', 'هذا المتصفح لا يدعم التعرّف على الكلام', server.checked && !server.ok && CAN_CAPTURE ? 'خدمة التعرّف الدقيق غير متاحة الآن، والمتصفح لا يدعم التعرّف المدمج. أعد المحاولة بعد قليل، أو افتح الصفحة في <b>Safari</b> أو <b>Chrome</b>.' : 'التسميع يعتمد على خدمة التعرّف المدمجة في المتصفح. افتح الصفحة في <b>Safari</b> على iPhone وiPad، أو <b>Chrome</b> على Android والكمبيوتر.'); return false; }
    if (!window.isSecureContext) { notice('warn', 'الميكروفون يحتاج اتصالًا آمنًا', 'افتح الصفحة عبر https.'); return false; }
    if (BRAVE) notice('warn', 'متصفح Brave قد يحجب خدمة التعرّف', 'إن لم تظهر الكلمات أثناء التلاوة فاستخدم Safari أو Chrome.');
    return true;
  }
  function micHelp(kind) {
    if (kind === 'service') { notice('warn', 'خدمة الإملاء غير مفعّلة', 'على iPhone: الإعدادات › عام › لوحة المفاتيح › فعّل <b>الإملاء</b>، ثم أعد المحاولة.'); return; }
    if (NATIVE) { notice('warn', 'لم يُسمح بالوصول إلى الميكروفون', IOS ? '<ol><li>افتح الإعدادات › المطوع › الميكروفون › <b>فعّل</b>.</li><li>ارجع إلى التطبيق وأعد المحاولة.</li></ol>' : '<ol><li>افتح الإعدادات › التطبيقات › المطوع › الأذونات › الميكروفون › <b>سماح</b>.</li><li>ارجع إلى التطبيق وأعد المحاولة.</li></ol>'); return; }  
    var steps = IOS ? '<ol><li>الإعدادات › Safari › الميكروفون › <b>سماح</b>.</li><li>أو اضغط «أa» في شريط العنوان › إعدادات الموقع › الميكروفون.</li><li>أعد تحميل الصفحة.</li></ol>'
      : '<ol><li>اضغط رمز القفل بجانب عنوان الموقع.</li><li>الميكروفون › <b>سماح</b>.</li><li>أعد تحميل الصفحة.</li></ol>';
    notice('warn', 'لم يُسمح بالوصول إلى الميكروفون', steps);
  }

   
  function paintSwitches() {
    document.querySelectorAll('[data-set]').forEach(function (b) { b.setAttribute('aria-checked', String(!!settings[b.getAttribute('data-set')])); });
    var note = $('rec-note');
    var TLU = window.JawnaTilawa && JawnaTilawa.usable && JawnaTilawa.usable() && !server.net;  
    $('row-precise').hidden = !((server.ok || TLU) && CAN_CAPTURE);
    var psub = $('precise-sub'), ptx = TLU ? 'يعمل على جهازك، ولا يخرج صوتك منه.' : 'يُرسل المقطع للتحليل ثم يُحذف فورًا.';
    if (psub && psub.getAttribute('data-t') !== ptx) { psub.setAttribute('data-t', ptx); psub.textContent = ptx; }
    (function () {  
      var row = $('row-volunteer'); if (!row) return;
      row.hidden = !CAN_CAPTURE || !settings.precise || !(server.ok || settings.volunteer);
      if (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en') row.querySelectorAll('[data-en]').forEach(function (n) { if (n.textContent !== n.getAttribute('data-en')) n.textContent = n.getAttribute('data-en'); });
    })();
    $('row-notes').hidden = !(CAN_CAPTURE && settings.precise && window.JawnaTilawa && window.JawnaTilawa.canNote && window.JawnaTilawa.canNote());  
    if (!CAN_RECORD) note.textContent = 'التسجيل غير مدعوم في هذا المتصفح.';
    else if (serverMode()) note.textContent = 'لتسمع تلاوتك عند كل خطأ، آخر ١٠ جلسات على جهازك';
    else if (load('recCompat', '') === 'no') note.textContent = 'هذا الجهاز لا يسمح بالتسجيل والتعرّف معًا، لذلك يعمل التسميع بدون تسجيل.';
    else if (IOS) note.textContent = 'على iPhone قد لا يعمل التسجيل مع التعرّف معًا؛ إن تعارضا نكمل بدون تسجيل.';
    else note.textContent = 'لتسمع تلاوتك عند كل خطأ، آخر ١٠ جلسات على جهازك';
  }
  document.querySelectorAll('[data-set]').forEach(function (b) {
    b.addEventListener('click', function () {
      var key = b.getAttribute('data-set');
      if (key === 'record' && !CAN_RECORD) { toast('التسجيل غير مدعوم في هذا المتصفح'); return; }
      if (key === 'record' && !settings.record) { try { localStorage.removeItem(KEY + 'recCompat'); } catch (_) {} }
      settings[key] = !settings[key]; if (!save('settings', settings)) settings[key] = !settings[key]; paintSwitches();
      if (key === 'precise' && !active) { supportCheck(); $('start').disabled = !SR && !serverMode(); }
      if (key === 'stop' && sess) sess.opt.stopAtMistake = settings.stop;
      if (key === 'volunteer' && !active) checkServer().then(function () { paintSwitches(); supportCheck(); $('start').disabled = !SR && !serverMode(); });  
    });
  });
  if (!('vibrate' in navigator)) $('row-vibe').hidden = true;

   
  var selSurah = $('surah'), selFrom = $('from'), selTo = $('to');
  function fillAyahs(sel, from, to, value) {
    sel.textContent = '';
    for (var a = from; a <= to; a++) { var o = el('option', '', ar(a)); o.value = String(a); sel.appendChild(o); }
    sel.value = String(Math.min(Math.max(value, from), to));
  }
  function setRange(s, a1, a2) {
    selSurah.value = String(s);
    var n = verseCount(s);
    a1 = Math.min(Math.max(1, a1 || 1), n);
    a2 = Math.min(Math.max(a1, a2 || a1), n);
    fillAyahs(selFrom, 1, n, a1); fillAyahs(selTo, a1, n, a2);
    rangeInfo();
  }
  function current() { return { s: +selSurah.value, a1: +selFrom.value, a2: +selTo.value }; }
  function passageLinks(s, a, end) {
    var nav = document.getElementById('passage-links');
    if (!nav) return;
    nav.hidden = !s || !a;
    if (nav.hidden) return;
    nav.querySelector('bdi').textContent = s + ':' + a + (end > a ? '–' + end : '');
    var query = '?s=' + s + '&a=' + a + '&to=' + end;
    nav.querySelectorAll('a').forEach(function (link) {
      var tool = link.dataset.tool;
      if (tool === 'tasmee') link.href = '/islam/quran/?tool=tasmee&go=0&fromReader=1&' + query.slice(1);
      else if (tool === 'words') link.href = '/islam/words/#' + s + ':' + a;
      else link.href = '/islam/hifz/' + query + '&fromReader=1&tab=player';
    });
  }
  function rangeInfo() {
    var r = current(), words = 0;
    for (var a = r.a1; a <= r.a2; a++) words += ayahWords(r.s, a).length;
    var n = r.a2 - r.a1 + 1;
    $('range-info').textContent = qsCnt(n, 'آية واحدة', 'آيتان', 'آيات', 'آية') + SEP + qsCnt(words, 'كلمة واحدة', 'كلمتان', 'كلمات', 'كلمةً');
    passageLinks(r.s, r.a1, r.a2);
    save('last', r);
  }
  selSurah.addEventListener('change', function () { var s = +selSurah.value; setRange(s, 1, Math.min(verseCount(s), 5)); });
  selFrom.addEventListener('change', function () { var s = +selSurah.value, a1 = +selFrom.value, a2 = +selTo.value; if (a2 < a1) a2 = Math.min(verseCount(s), a1 + 4); setRange(s, a1, a2); });
  selTo.addEventListener('change', rangeInfo);

  function paintResume() {
    var r = load('resume', null), b = $('resume');
    if (!r || !data || !data.surahs[r.s - 1] || r.a > verseCount(r.s)) { b.hidden = true; return; }
    $('resume-label').textContent = 'سورة ' + surahName(r.s) + SEP + 'من الآية ' + ar(r.a);
    b.hidden = false;
  }
  $('resume').addEventListener('click', function () {
    var r = load('resume', null); if (!r) return;
    var span = load('span', 5);
    setRange(r.s, r.a, Math.min(verseCount(r.s), r.a + span - 1));
    begin();
  });

   
  function showTab(which) {
    var rec = which === 'recite';
    $('tab-recite').setAttribute('aria-selected', String(rec)); $('tab-history').setAttribute('aria-selected', String(!rec));
    $('view-recite').hidden = !rec; $('view-history').hidden = rec;
    if (!rec) renderHistory();
    window.scrollTo(0, 0);
  }
  $('tab-recite').addEventListener('click', function () { showTab('recite'); });
  $('tab-history').addEventListener('click', function () { if (active) { toast('أنهِ الجلسة أولًا'); return; } showTab('history'); });
  window.addEventListener('scroll', function () { $('top').classList.toggle('scrolled', window.scrollY > 4); }, { passive: true });

   
  var toastT = null;
  function toast(msg, ms) {
    if (window.JawnaUI) { JawnaUI.toast(msg, { icon: 'info', ms: ms || 2600 }); return; }
    var t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, ms || 2600);
  }
  var pop = $('pop');
  function hidePop() { pop.hidden = true; }
  function showPop(anchor, nodes) {
    pop.textContent = ''; nodes.forEach(function (n) { pop.appendChild(n); }); pop.hidden = false;
    var r = anchor.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    var x = Math.min(window.innerWidth - pw - 12, Math.max(12, r.left + r.width / 2 - pw / 2));
    var y = r.top - ph - 8; if (y < 60) y = r.bottom + 8;
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
  }
  document.addEventListener('pointerdown', function (e) { if (!pop.hidden && !pop.contains(e.target)) hidePop(); }, true);
  window.addEventListener('scroll', hidePop, { passive: true });

   
  var actx = null, lastAlert = 0;
  function ensureAudioCtx() {
    try { if (!actx) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); } if (actx && actx.state === 'suspended') actx.resume(); } catch (_) {}
  }
  function chime() {
    if (!actx) return;
    try {
      var t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(620, t); o.frequency.exponentialRampToValueAtTime(410, t + 0.18);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.08, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.32);
    } catch (_) {}
  }
  function alertMistake() {
    var now = Date.now(); if (now - lastAlert < 700) return; lastAlert = now;
    if (settings.vibe && navigator.vibrate) { try { navigator.vibrate(35); } catch (_) {} }
    if (settings.sound) chime();
  }

   
  var sess = null, feeder = null, words = [], range = null, wordEls = [], markEls = {}, tent = {}, engine = 'browser';
  var active = false, listening = false, stopped = false, sessionId = 0, startedWall = 0, peekPresses = 0, peekWords = [];
  var activeMs = 0, runStart = 0, running = false, timerT = null;
  function clockNow() { return Math.round(activeMs + (running ? performance.now() - runStart : 0)); }
  function clockRun(on) { if (on && !running) { runStart = performance.now(); running = true; } else if (!on && running) { activeMs += performance.now() - runStart; running = false; } }

  function renderText() {
    var box = $('text'); box.textContent = ''; wordEls = []; markEls = {}; tent = {};
    if (range.a1 === 1 && range.s !== 1 && range.s !== 9) box.appendChild(el('p', 'basm', 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ'));
    var ay = null, curA = 0;
    function closeAyah() { if (!ay) return; var m = el('span', 'mark', ar(curA)); markEls[curA] = m; ay.appendChild(document.createTextNode(' ')); ay.appendChild(m); box.appendChild(document.createTextNode(' ')); }
    words.forEach(function (w, j) {
      if (w.a !== curA) { closeAyah(); ay = el('span', 'ay'); ay.setAttribute('data-a', w.a); box.appendChild(ay); curA = w.a; }
      else ay.appendChild(document.createTextNode(' '));
      var sp = el('span', 'w', w.text + w.tail); sp.setAttribute('data-j', j); sp.setAttribute('aria-hidden', 'true');
      ay.appendChild(sp); wordEls[j] = sp;
    });
    closeAyah();
  }
  function paint(j) {
    var sp = wordEls[j]; if (!sp) return;
    var st = sess.status[j], c = 'w';
    if (st === C.ST.correct) c += ' ok';
    else if (st === C.ST.incorrect || st === C.ST.missed) c += stopped && j === sess.pos ? ' badh' : st === C.ST.incorrect ? ' bad' : ' miss';
    else if (st === C.ST.corrected) c += ' fix';
    else if (st === C.ST.tashkeel) c += ' tsh';
    else if (st === C.ST.unsure) c += ' uns';  
    else if (tent[j]) c += ' tent';
    if (st === C.ST.hidden && j === sess.pos && active && !tent[j]) c += ' cur';
    if (sess.peeked[j] && st !== C.ST.hidden) c += ' hint';
    if (sp.className !== c) sp.className = c;
    sp.setAttribute('aria-hidden', String(st === C.ST.hidden));
  }
  var lastCur = -1;
  function paintCursor() {
    if (lastCur >= 0) paint(lastCur);
    lastCur = sess.pos; if (lastCur < words.length) paint(lastCur);
     
    var done = {};
    words.forEach(function (w, j) { if (done[w.a] === undefined) done[w.a] = true; if (sess.status[j] !== C.ST.correct && sess.status[j] !== C.ST.corrected) done[w.a] = false; });
    for (var a in markEls) markEls[a].classList.toggle('done', !!done[a]);
    keepInView(wordEls[Math.min(sess.pos, words.length - 1)]);
  }
  function keepInView(node) {
    if (!node) return;
    var r = node.getBoundingClientRect(), dock = $('dock').getBoundingClientRect().top || window.innerHeight;
    if (r.bottom > dock - 24 || r.top < 70) window.scrollBy({ top: r.top - Math.max(90, (dock - 90) * 0.4), behavior: 'smooth' });
  }
  function paintTent(list) {
    var next = {}; (list || []).forEach(function (j) { next[j] = true; });
    var old = tent; tent = next;
    for (var j in old) if (!next[j]) paint(+j);
    for (j in next) if (!old[j]) paint(+j);
    if (list && list.length) keepInView(wordEls[list[list.length - 1]]);
  }
  function addExtraMarker(x) {
    var m = el('span', 'xm'); m.setAttribute('role', 'button'); m.setAttribute('aria-label', 'كلمة زائدة: ' + x.heard);
    m._x = x;
    var before = wordEls[x.j];
    if (before) before.parentNode.insertBefore(m, before);
    else { var last = wordEls[words.length - 1]; last.parentNode.insertBefore(m, last.nextSibling); }
  }
   
  (function () { try { var b = $('c-ok'), t = b && b.nextSibling; if (t && t.nodeType === 3 && window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en') t.nodeValue = ' Matched'; } catch (e) {} })();
  function updateChips() {
    var s = sess.summary();
    $('c-ok').textContent = ar(s.correct + s.corrected);
    $('c-bad').textContent = ar(s.incorrect + s.missed + s.extra + (s.tashkeel || 0));
    $('c-peek').textContent = ar(peekPresses);
  }
  function setLive(state, text) {
    var d = $('live-dot'); d.className = 'live-dot' + (state ? ' ' + state : '');
    if (text != null) { var lt = $('live-text');  
      if (state === 'speak' && text) { lt.setAttribute('data-no-i18n', ''); lt.setAttribute('lang', 'ar'); } else { lt.removeAttribute('data-no-i18n'); lt.removeAttribute('lang'); }
      lt.textContent = text; }
  }

   
  function begin() {
    if (active) return;
    if (!data || !supportCheck()) return;
    var r = current();
    range = r; save('span', r.a2 - r.a1 + 1);
    var verses = []; for (var a = r.a1; a <= r.a2; a++) verses.push({ s: r.s, a: a, text: verseText(r.s, a) });
    words = C.buildWords(verses);
    if (window.JawnaTasmeeCheck) window.JawnaTasmeeCheck.prepare(words);  
    engine = serverMode() ? 'server' : 'browser';
    srv.useTl = engine === 'server' && tlMain(); srv.tlWait = false; srv.prep = false; prepHide();  
    srv.useFast = engine === 'server' && !srv.useTl && fastMode();  
    var svOnly = engine === 'server' && !srv.useFast && !srv.useTl;
    sess = new C.Session(words, { stopAtMistake: settings.stop, tashkeel: svOnly, lenientEdges: svOnly });
    feeder = new C.Feeder(sess);
    sessionId = Date.now(); startedWall = Date.now(); peekPresses = 0; peekWords = []; activeMs = 0; running = false; stopped = false; lastCur = -1;
    recording = false; recBlobPromise = null; recPeak = 0; firstWordAt = 0; silentChecked = false;
    $('stage-title').textContent = 'سورة ' + surahName(r.s);
    $('stage-sub').textContent = (r.a1 === r.a2 ? 'الآية ' + ar(r.a1) : 'من الآية ' + ar(r.a1) + ' إلى ' + ar(r.a2)) + SEP + qsCnt(words.length, 'كلمة واحدة', 'كلمتان', 'كلمات', 'كلمةً');
    renderText();
    $('lg-tsh').hidden = !svOnly;  
    $('setup').hidden = true; $('stage').hidden = false; $('dock').hidden = false; $('stopbar').hidden = true;
    document.body.classList.add('reciting'); document.documentElement.classList.remove('tsm-go');  
    active = true; updateChips(); paintCursor();
    window.scrollTo(0, 0);
    if (settings.sound || (settings.record && CAN_RECORD) || engine === 'server') ensureAudioCtx();
    wake(true);
    timerT = setInterval(function () { $('timer').textContent = mmss(clockNow()); }, 500);
    $('timer').textContent = '0:00';
    var qsSid = sessionId;  
    var go = function () { if (!active || qsSid !== sessionId) { dropRecording(); return; } clockRun(true); listening = true; $('mic').classList.add('live'); $('mic').setAttribute('aria-label', 'إيقاف مؤقت'); recStart(); };
    if (engine === 'server') {
      setLive('', 'جارٍ تجهيز الميكروفون…');
      srvStart().then(function () {
        if (!active || qsSid !== sessionId) { srvStop(); return; }  
        listening = true; clearNotice();  
        if (srv.useTl && window.JawnaTilawa && !window.JawnaTilawa.ready()) { srv.prep = true; prepShow(window.JawnaTilawa.info()); }
        else { clockRun(true); micLive(true); setLive('on', 'أستمع… ابدأ التلاوة'); }
        if (window.JawnaTilawa && engine === 'server') {  
          var mine = function () { return active && qsSid === sessionId; };
          var tlOk = window.JawnaTilawa.start(function () { return sess; }, words, range, applyCommit, function () { return mine() && !stopped; }, !srv.useTl ? settings.notes : {
            main: true, notes: settings.notes,
            state: function (name, i) { if (mine()) tlState(name, i); },
            fail: function (why, live) { if (mine()) tlFail(live); }
          });
          if (!tlOk && srv.useTl) { tlFail(); return; }
        }
        if (window.JawnaMua && engine === 'server' && !srv.useTl) window.JawnaMua.start(function () { return sess; }, words, applyCommit, function () { return active && !stopped && qsSid === sessionId; });  
      }, function (err) {
        if (!active || qsSid !== sessionId) return;  
        if (err && (err.name === 'NotAllowedError' || err.name === 'SecurityError')) { micHelp(); endSession(false); return; }
        if (SR) { toast('نستخدم التعرّف الصوتي في هاتفك'); srvStop(); engine = 'browser'; sess.opt.tashkeel = false; sess.opt.lenientEdges = false; $('lg-tsh').hidden = true; go(); return; }
        notice('warn', 'تعذّر تشغيل الميكروفون', 'تأكد من السماح بالميكروفون ثم أعد المحاولة.'); endSession(false);
      });
      return;
    }
    if (settings.record && CAN_RECORD) {
      setLive('', 'جارٍ تجهيز الميكروفون…');
      startRecording().then(go, function (err) {
        if (!active || qsSid !== sessionId) return;  
        if (err && (err.name === 'NotAllowedError' || err.name === 'SecurityError')) { micHelp(); endSession(false); return; }
        toast('تعذّر بدء التسجيل، نكمل بدون تسجيل'); go();
      });
    } else go();
  }

   
  function tlState(name, i) {
    if (name === 'loading' || name === 'stall') {
      if (!i.first && !srv.prep) return;
      if (i.first) srv.tlWait = true;
      prepShow(i);
    } else if (name === 'on') {
      if (srv.tlWait) { srv.tlWait = false; if (settings.vibe && navigator.vibrate) try { navigator.vibrate(20); } catch (_) {} }
      prepHide();
      if (srv.prep) { srv.prep = false; if (listening && !stopped && !finishing) { clockRun(true); micLive(true); } }  
      if (finishing) setLive('on', 'جارٍ تحليل آخر مقطع…'); else if (listening && !stopped) setLive('on', sess.pos ? 'أستمع…' : 'أستمع… ابدأ التلاوة');
    } else if (name === 'slow') toast('تظهر الكلمات متأخرة قليلًا على هذا الجهاز', 3600);
  }
  

  function micLive(on) { $('mic').classList.toggle('live', !!on); $('mic').setAttribute('aria-label', on ? 'إيقاف مؤقت' : 'متابعة'); }
  function prepHide() { var b = $('prep'); if (b) b.hidden = true; }
  function prepShow(i) {
    var b = $('prep');
    if (!i.first) { if (b) b.hidden = true; setLive('', 'جارٍ تجهيز مدقّق التلاوة…'); return; }
    setLive(i.stall ? 'err' : '', i.stall ? 'توقّف التنزيل، نحاول من جديد…' : i.again ? 'بدأ التنزيل من جديد، مرة واحدة فقط' : 'تجهيز مدقّق التلاوة، مرة واحدة فقط');
    if (!b) return;
    var mb = i.mb || 23, p = Math.min(0.99, Math.max(0, i.progress || 0)), got = Math.min(mb, Math.round(p * mb)), en = !(window.JawnaSettings && JawnaSettings.lang) || JawnaSettings.lang() !== 'ar';
    b.hidden = false; b.classList.toggle('stall', !!i.stall);
    $('prep-fill').style.width = Math.round(p * 100) + '%';
    $('prep-mb').textContent = en ? got + ' / ' + mb + ' MB' : ar(got) + ' / ' + ar(mb) + ' م.ب';
    $('prep-note').hidden = !!i.stall || finishing;
    $('prep-retry').hidden = !i.stall;
  }
  $('prep-retry').addEventListener('click', function () { if (window.JawnaTilawa && window.JawnaTilawa.retry) window.JawnaTilawa.retry(); });
  function tlFail(live) {
    tlBad = Date.now();
    if (live && (sess.summary().read || sess.mistakes.length)) { finishing = false; pauseListening(''); applyCommit(sess.flush()); endSession(true); return; }  
    var ending = finishing; finishing = false;
    endSession(false);
    if (!ending && (serverMode() || SR)) { begin(); return; }  
    tlBad = 0; supportCheck();
    notice('warn', 'تعذّر تنزيل مدقّق التلاوة', 'تحقق من الاتصال ثم أعد المحاولة.');
  }

  function pauseListening(reason) {
    listening = false; gen++;
    if (rec) { try { rec.abort(); } catch (_) {} rec = null; }
    clearTimeout(restartT); clearTimeout(settleT);
     
    if (engine === 'server') srvPause();
    else if (feeder) feeder.settle(clockNow()).forEach(applyCommit);
    paintTent([]);
    clockRun(false);
    if (recorder && recorder.state === 'recording') { try { recorder.pause(); } catch (_) {} }
    $('mic').classList.remove('live'); $('mic').setAttribute('aria-label', 'متابعة');
    setLive('', reason || 'متوقف مؤقتًا · اضغط الميكروفون للمتابعة');
  }
  function resumeListening() {
    if (!active) return;
    if (srv.prep) { listening = true; if (engine === 'server') srvResume(); prepShow(window.JawnaTilawa.info()); return; }  
    clockRun(true);
    if (recorder && recorder.state === 'paused') { try { recorder.resume(); } catch (_) {} }
    listening = true; $('mic').classList.add('live'); $('mic').setAttribute('aria-label', 'إيقاف مؤقت');
    if (engine === 'server') { srvResume(); setLive('on', 'أستمع…'); return; }
    recStart();
  }
  $('mic').addEventListener('click', function () {
    if (!active || finishing) return;
    ensureAudioCtx();
    if (srv.prep && listening) return;  
    if (stopped) { doRetry(); return; }
    if (listening) pauseListening(); else resumeListening();
  });
  $('finish').addEventListener('click', function () {
    if (!active) return;
    if (finishing) { if (srv.useTl && !window.JawnaTilawa.ready() && Date.now() - finishAt > (srv.tlWait ? 1000 : 10000)) { finishing = false; endSession(false); } return; }  
    finish();
  });

  var finishing = false, finishAt = 0, earlyRec = null;
  function finish() {
    if (!active || finishing) return;
    pauseListening('');
    var tlMs = srv.useTl && window.JawnaTilawa.lag ? Math.max(3000, Math.min(20000, window.JawnaTilawa.lag() * 1.5 + 2000)) : 3000;
    var tlP = window.JawnaTilawa && window.JawnaTilawa.settle ? window.JawnaTilawa.settle(tlMs) : null;  
    var muP = window.JawnaMua && window.JawnaMua.settle ? window.JawnaMua.settle(3000) : null;  
    if (muP) tlP = tlP ? Promise.all([tlP, muP]) : muP;
    var tlDone = !tlP;
    if (tlP) tlP.then(function () { tlDone = true; }, function () { tlDone = true; });
    if ((engine === 'server' && srv.pending > 0) || !tlDone) {
       
      finishing = true; finishAt = Date.now(); if (srv.tlWait) tlState('loading', window.JawnaTilawa.info()); else setLive('on', 'جارٍ تحليل آخر مقطع…');
      if (srv.useTl && !window.JawnaTilawa.ready()) {  
        earlyRec = stopRecording();
        if (srv.stream && srv.stream !== recStream) srv.stream.getTracks().forEach(function (t) { try { t.stop(); } catch (_) {} });
      }
      var t0 = Date.now(), fSid = sessionId;
      (function wait() {
        if (!active || !finishing || fSid !== sessionId) { if (fSid === sessionId) finishing = false; return; }
        if (!tlDone || (srv.pending > 0 && Date.now() - t0 < Math.max(8000, tlMs + 500))) { setTimeout(wait, 100); return; }  
        if (srv.useTl && !window.JawnaTilawa.ready()) { tlFail(); return; }
        finishing = false; applyCommit(sess.flush()); endSession(true);
      })();
      return;
    }
    applyCommit(sess.flush());
    endSession(true);
  }
  function endSession(keep) {
    active = false; listening = false; stopped = false; gen++; srv.prep = false; prepHide();
    clearInterval(timerT); clearTimeout(flushT); clearTimeout(settleT); clearTimeout(restartT);
    wake(false);
    document.body.classList.remove('reciting');
    $('dock').hidden = true; $('stage').hidden = true; $('setup').hidden = false; $('stopbar').hidden = true;
    var dur = clockNow(); clockRun(false);
    srvStop();
    var stopRec = earlyRec || stopRecording(); earlyRec = null;
    if (!keep) { stopRec.then(function () {}); if (autoAttempt) tapToStart(); return; }
    if (!sess.summary().read && !sess.mistakes.length) { stopRec.then(function () {}); toast('لم يُسمع شيء في هذه الجلسة'); return; }
    var nts = window.JawnaTilawa && window.JawnaTilawa.notes ? window.JawnaTilawa.notes(sess) : null;  
    var record = C.record(sess, { id: sessionId, at: startedWall, range: range, dur: dur, engine: srv.useTl ? 'tilawa' : engine, peeks: peekPresses, p: peekWords, notes: nts });  
     
    var next = null;
    for (var j = 0; j < words.length; j++) if (!sess.status[j] || sess.status[j] === C.ST.unsure) { next = { s: range.s, a: words[j].a }; break; }
    if (!next) next = range.a2 < verseCount(range.s) ? { s: range.s, a: range.a2 + 1 } : (range.s < 114 ? { s: range.s + 1, a: 1 } : null);
    if (next) save('resume', next); else { try { localStorage.removeItem(KEY + 'resume'); } catch (_) {} }
    try { if (window.JawnaStreak) window.JawnaStreak.mark('hifz'); } catch (_) {}
    var list = load('sessions', []); list.push(record); if (list.length > 500) list = list.slice(-500); var stored = save('sessions', list);
    paintResume();
    showSummary(record, true);
    stopRec.then(function (blob) {
      if (!stored || !blob || blob.size < 2000) return;
      putAudio(record.id, blob).then(function () {
        var l = load('sessions', []); l.forEach(function (x) { if (x.id === record.id) x.audio = true; }); save('sessions', l);
        record.audio = true; audioKeys[record.id] = true;
        if (!$('sheet').hidden && sheetRecord && sheetRecord.id === record.id) showSummary(record, true);
      }, notSaved);
    });
  }
  window.addEventListener('pagehide', function () { if (active) { try { pauseListening(''); applyCommit(sess.flush()); endSession(true); } catch (_) {} } });

   
  var rec = null, gen = 0, restartT = null, settleT = null, flushT = null, restarts = [], heardSinceStart = false;
  function recStart() {
    if (engine === 'server' || !SR || !listening || !active) return;
    var r; try { r = new SR(); } catch (e) { if (autoAttempt) { endSession(false); return; } pauseListening('تعذّر تشغيل التعرّف على الكلام'); return; }
    var g = ++gen; rec = r; heardSinceStart = false;
    r.lang = 'ar-SA'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
    r.onstart = function () { if (g === gen) { autoAttempt = false; clearNotice(); setLive('on', stopped ? '' : (sess.pos ? 'أستمع…' : 'أستمع… ابدأ التلاوة')); } };
    r.onspeechstart = function () { if (g === gen) setLive('speak'); };
    r.onresult = function (e) { if (g === gen) onResults(e, g); };
    r.onerror = function (e) { if (g === gen) onRecError(e.error || 'unknown'); };
    r.onend = function () {
      if (g !== gen) return;
      rec = null;
      if (!listening) return;
      var now = Date.now(); restarts = restarts.filter(function (t) { return now - t < 15000; }); restarts.push(now);
      if (restarts.length > 7 && !heardSinceStart) { pauseListening('توقف التعرّف · اضغط الميكروفون للمتابعة'); return; }
      restartT = setTimeout(recStart, 150);
    };
    try { r.start(); } catch (e) { if (autoAttempt) { endSession(false); return; } restartT = setTimeout(recStart, 500); }
  }
  function onRecError(err) {
    if (err === 'no-speech' || err === 'aborted') return;  
    if (err === 'audio-capture' && recording) { recConflict(); return; }
    if (err === 'not-allowed') {
      if (autoAttempt) { micHelp(); endSession(false); return; }
      if (recording && IOS) { recConflict(); return; }
      pauseListening('لا يوجد إذن للميكروفون'); setLive('err'); micHelp(); return;
    }
    if (err === 'service-not-allowed') { pauseListening('خدمة التعرّف غير متاحة'); setLive('err'); if (IOS) micHelp('service'); else notice('warn', 'خدمة التعرّف غير متاحة في هذا المتصفح', BRAVE ? 'متصفح Brave يحجبها. استخدم Safari أو Chrome.' : 'جرّب Safari أو Chrome.'); return; }
    if (err === 'network') { pauseListening('لا يوجد اتصال بخدمة التعرّف'); setLive('err'); notice('warn', 'التعرّف على الكلام يحتاج اتصالًا بالإنترنت', BRAVE ? 'متصفح Brave يحجب الخدمة عادةً. استخدم Safari أو Chrome.' : 'تحقق من الاتصال ثم اضغط الميكروفون للمتابعة.'); return; }
    if (err === 'language-not-supported') { pauseListening('العربية غير متاحة للتعرّف هنا'); setLive('err'); notice('warn', 'التعرّف بالعربية غير متاح على هذا الجهاز', 'جرّب Chrome أو Safari بإصدار حديث.'); return; }
    if (err === 'audio-capture') { pauseListening('لا يوجد ميكروفون'); setLive('err'); notice('warn', 'لم نجد ميكروفونًا', 'تأكد من توصيل الميكروفون وأنه غير مستخدم في تطبيق آخر.'); }
  }
   
  function recConflict() {
    save('recCompat', 'no'); settings.record = false; paintSwitches();
    dropRecording();
    toast('هذا الجهاز لا يسمح بالتسجيل والتعرّف معًا، نكمل بدون تسجيل', 4200);
    if (listening) { gen++; if (rec) { try { rec.abort(); } catch (_) {} rec = null; } restartT = setTimeout(recStart, 300); }
  }
  function onResults(e, g) {
    clearTimeout(flushT);
    var now = clockNow(), preview = null, interimText = '', finalText = '';
    for (var i = e.resultIndex; i < e.results.length; i++) {
      var res = e.results[i], txt = res[0] ? res[0].transcript : '';
      if (!txt) continue;
      heardSinceStart = true;
      if (!firstWordAt) firstWordAt = Date.now();
      var out = feeder.result(g + ':' + i, txt, res.isFinal, now, res[0].confidence);
      out.commits.forEach(function (c) { if (!stopped) applyCommit(c); });  
      if (stopped) break;
      if (res.isFinal) finalText = txt; else { interimText = txt; preview = out.preview; }
    }
    paintTent(preview || []);
    var shown = (interimText || finalText).trim().split(/\s+/).slice(-7).join(' ');
    if (shown && !stopped) setLive('speak', shown);
    clearTimeout(settleT);
    if (feeder.hasPending()) settleT = setTimeout(function () { if (!active || stopped) return;   feeder.settle(clockNow()).forEach(applyCommit); paintTent([]); }, 1900);
    checkSilentRecording();
  }
   
  var unsureAt = 0;
  function unsureHint() { var now = Date.now(); if (now - unsureAt < 20000) return; unsureAt = now; toast('لم تتضح بعض الكلمات، أعد الآية للتأكد', 3200); }
  function applyCommit(r) {
    if (!r || !sess) return;
    if (window.JawnaMua && window.JawnaMua.recheck) window.JawnaMua.recheck(sess, r);  
    r.changed.forEach(paint);
    r.mistakes.forEach(function (m) {
      if (m.type === 'extra') addExtraMarker(m);
      alertMistake();
    });
    if (r.said) { if (!firstWordAt) firstWordAt = Date.now(); if (!stopped && active) setLive(listening ? 'speak' : '', words.slice(Math.max(r.said[0], r.said[1] - 6), r.said[1] + 1).map(function (w) { return w.text; }).join(' ')); }  
    updateChips(); paintCursor();
    if (r.unsure && r.unsure.length) unsureHint();  
    if (r.held) { clearTimeout(flushT); flushT = setTimeout(function settleHeld() {
      if (!active) return;
       
       
      if (engine === 'server' && srv.seg && srv.seg.seg) { flushT = setTimeout(settleHeld, 200); return; }
      if (engine === 'server' && window.JawnaTasmeeCheck) { var fg = srv.gen; srv.chain = srv.chain.then(function () { if (!active || fg !== srv.gen || !sess.carry.length) return; return window.JawnaTasmeeCheck.flush(sess).then(function (fr) { if (active && fg === srv.gen) applyCommit(fr); }); }); return; }  
      applyCommit(sess.flush());
    }, engine === 'server' ? 1200 : 2600); }  
    if (r.stopped) { onStop(); return; }
    if (r.done && active) {
      var completedSession = sess;
      setTimeout(function finishAfterPause() {
        if (!active || sess !== completedSession || sess.pos < words.length) return;
         
         
        if (engine === 'server' && ((srv.seg && srv.seg.seg) || srv.pending > 0 || sess.carry.length)) { setTimeout(finishAfterPause, 200); return; }
        finish();
      }, 900);
    }
  }

   
   
   
   
  var srv = { stream: null, src: null, node: null, sink: null, rs: null, seg: null, chain: null, pending: 0, gen: 0, fails: 0, previewBusy: false, previewT: null, lastPreviewLen: 0, levelAt: 0, live: null };
  function srvStart() {
    var gestureMic = entryMic; entryMic = null;
     
     
    ensureAudioCtx();
    var captureReady = actx && actx.audioWorklet && window.AudioWorkletNode
      ? actx.audioWorklet.addModule('/islam/tasmee/asr-worklet.js?v=419faa2d9a11').then(function () { return true; }, function () { return false; })
      : Promise.resolve(false);
    return captureReady.then(function (workletLoaded) {
    return (gestureMic || navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } })).then(function (stream) {
      srv.stream = stream; srv.gen++; srv.fails = 0; srv.pending = 0; srv.holdFrom = null; srv.chain = Promise.resolve(); srv.verifyChain = Promise.resolve();
      ensureAudioCtx();
      if (!actx) throw new Error('no audio context');
      srv.rs = new ASR.Resampler(actx.sampleRate);
      srv.seg = new ASR.Segmenter({ endSilence: 600, detectStall: true, keepFull: !srv.useFast && !srv.useTl && !!server.net, onSegment: function (g) { if (!srv.fast) srvSend(g); } });  
      srv.fast = srv.useFast && !tlOnly() ? fastBegin() : null;  
      var liveGen = srv.gen;
      srv.live = !srv.fast && !tlOnly() && server.net && ASR.Streaming ?   new ASR.Streaming(srv.seg, {
        enabled: function () { return liveGen === srv.gen && active && listening && !stopped && server.net; },
        transcribe: function (pcm) { return postChunkNet(pcm, ''); },
        agree: function (a, b, k, ws, context) {
          var current = C.normHeard(a.w), prior = C.normHeard(b.w);
          if (current === prior) return true;
          var all = (context || []).concat(ws).map(function (w) { return C.normHeard(w.w); }), index = (context || []).length + k;
          return C.align(words, sess.pos, all).events.some(function (e) {
            return (e.type === 'correct' || e.type === 'repeat') && !e.split && !e.merged && e.i === index && e.ni === index + 1 && e.nj === e.j + 1 && C.matchCost(current, words[e.j].v) === 0 && C.matchCost(prior, words[e.j].v) === 0;
          });
        },
        boundary: function (ws, n, context) { return C.streamBoundary(words, sess.pos, ws, n, context); },
        tail: function (ws, context, history, t0) {
          if (ws.length && window.JawnaTasmeeCheck && window.JawnaTasmeeCheck.boundary &&
              window.JawnaTasmeeCheck.boundary(sess, ws.slice(-1), 1, (context || []).concat(ws.slice(0, -1)), history, t0) === 0) return false;
          var all = (context || []).concat(ws).map(function (w) { return C.normHeard(w.w); });
          return C.align(words, sess.pos, all).events.some(function (e) {
            return e.type === 'correct' && !e.split && !e.merged && e.ni === all.length && e.i === all.length - 1 && e.nj === e.j + 1 && e.j >= sess.pos && C.matchCost(all[e.i], words[e.j].v) === 0;
          });
        },
        commit: function (g) { srvQueue(g, Promise.resolve({ words: g.words, context: g.context, lookahead: g.lookahead, codec: g.codec })); },
        heard: function (ws) {
          var text = ws.map(function (w) { return w.w; }).join(' ');
          paintTent(sess.preview(text)); if (text && !stopped) setLive('speak', text.split(/\s+/).slice(-7).join(' '));
        }
      }) : null;
      srv.src = actx.createMediaStreamSource(stream);
      srv.sink = actx.createGain(); srv.sink.gain.value = 0; srv.sink.connect(actx.destination);
      var onBlock = function (f) { if (!listening || !srv.seg) return; var pcm = srv.rs.push(f); srv.seg.push(pcm); if (srv.fast) srv.fast.push(pcm); if (window.JawnaTilawa) window.JawnaTilawa.push(pcm); if (window.JawnaMua) window.JawnaMua.push(pcm);   srvLevel(); };    
      var viaProcessor = function () {
        var sp = actx.createScriptProcessor(4096, 1, 1);
        sp.onaudioprocess = function (e) { onBlock(new Float32Array(e.inputBuffer.getChannelData(0))); };
        srv.src.connect(sp); sp.connect(srv.sink); srv.node = sp;
      };
      var started = workletLoaded
        ? Promise.resolve().then(function () {
            var n = new AudioWorkletNode(actx, 'jawna-capture', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1 });
            n.port.onmessage = function (e) { onBlock(e.data); };
            srv.src.connect(n); n.connect(srv.sink); srv.node = n;
          }).catch(viaProcessor)
        : Promise.resolve(viaProcessor());
      return started.then(function () {
        clearInterval(srv.previewT); if (!srv.fast) srv.previewT = setInterval(srvPreview, srv.live ? 400 : 1000);
        if (settings.record && CAN_RECORD) return startRecording(stream).catch(function () { toast('تعذّر بدء التسجيل، نكمل بدون تسجيل'); });
      }).then(function () {
        if (autoAttempt && actx.state !== 'running') throw new DOMException('Tap to enable audio', 'NotAllowedError');
        if (actx.state !== 'running') return actx.resume();
        autoAttempt = false;
      });
    });
    });
  }
  function srvLevel() {
    var now = Date.now(); if (now - srv.levelAt < 250 || stopped || srv.prep) return; srv.levelAt = now;  
    var d = $('live-dot'), speaking = srv.seg && srv.seg.seg !== null;
    d.className = 'live-dot ' + (speaking ? 'speak' : 'on');
  }
  function srvPause() { if (srv.fast) srv.fast.pause(); if (srv.seg) srv.seg.flush(); if (srv.useTl && window.JawnaTilawa.rest) window.JawnaTilawa.rest();   if (window.JawnaMua) window.JawnaMua.flush();   paintTent([]); }  
  function srvResume() { try { if (actx && actx.state !== 'running') actx.resume(); } catch (_) {} }
  function srvStop() {
    if (window.JawnaTilawa) window.JawnaTilawa.end();  
    if (window.JawnaMua) window.JawnaMua.end();  
    if (srv.live) srv.live.end({});
    if (srv.fast) { srv.fast.stop(); srv.fast = null; }  
    clearInterval(srv.previewT); srv.previewT = null;
    try { if (srv.node) { srv.node.disconnect(); if (srv.node.port) srv.node.port.onmessage = null; else srv.node.onaudioprocess = null; } } catch (_) {}
    try { if (srv.src) srv.src.disconnect(); if (srv.sink) srv.sink.disconnect(); } catch (_) {}
    srv.node = srv.src = srv.sink = null; srv.seg = null; srv.live = null;
    if (srv.stream && srv.stream !== recStream) srv.stream.getTracks().forEach(function (t) { try { t.stop(); } catch (_) {} });
    srv.stream = null;
  }
   
  function fastBegin() {
    var FS = window.JawnaTasmeeStream;
    return FS.begin({
      expected: words.map(function (w) { return C.letters(w.sourceSpelling || w.text); }),
      pos: function () { return sess ? sess.pos : 0; },
      onMarks: function (marks) {
        if (!sess || !active || stopped) return;
        if (!firstWordAt) firstWordAt = Date.now();
         
        var r = { changed: [], mistakes: [], done: false, stopped: false, held: 0 }, now = clockNow(), said = [];
        for (var k = 0; k < marks.length; k++) {
          var m = marks[k], j = m.i;
          if (j !== sess.pos || j >= words.length) continue;
          var st = sess.status[j];
          if (m.kind === 'unsure' || m.kind === 'ok' && C.wordEvidence(words[j], m.heard, m.confidence, false) === 'unsure') {
            if (st === C.ST.hidden) { sess.status[j] = C.ST.unsure; r.changed.push(j); (r.unsure || (r.unsure = [])).push(j); }
            sess.pos = j + 1;
            continue;
          }
          if (m.kind === 'ok') {
            if (st === C.ST.hidden) { sess.status[j] = C.ST.correct; r.changed.push(j); }
            said.push(words[j].text);
            sess.pos = j + 1;
            continue;
          }
          if (st === C.ST.hidden) {
            var wd = words[j], mk = { type: m.kind === 'wrong' ? 'incorrect' : 'missed', j: j, s: wd.s, a: wd.a, w: wd.w, heard: m.heard || '', t: now };
            sess.status[j] = m.kind === 'wrong' ? C.ST.incorrect : C.ST.missed;
            if (m.heard) sess.heard[j] = m.heard;
            sess.mistakes.push(mk); r.mistakes.push(mk); r.changed.push(j);
            if (m.heard) said.push(m.heard);
          }
          if (sess.opt.stopAtMistake) { r.stopped = true; break; }    
          sess.pos = j + 1;
        }
        sess.carry = []; sess.carryT = []; sess.carryX = [];
        r.done = sess.pos >= words.length;
        if (!r.changed.length && !r.stopped) return;
        applyCommit(r);
        if (said.length && !stopped && active) setLive(listening ? 'speak' : '', said.slice(-7).join(' '));
      },
      onTent: function (upTo) {
        if (!sess || !active || stopped) return;
        var a = []; for (var j = sess.pos; j < upTo && j < words.length; j++) a.push(j);
        paintTent(a);
      }
    });
  }
  function postChunk(pcm, finalAudio) {  
    var OD = window.JawnaTasmeeOnDevice, od = !!(OD && OD.ready());
     
    if (od && !server.net) return OD.transcribe(pcm, '', { preview: !finalAudio });
    if (!od) return postChunkNet(pcm, finalAudio);
    return postChunkNet(pcm, finalAudio).catch(function () { server.net = false; return OD.transcribe(pcm, '', { preview: !finalAudio }); });
  }
  function postChunkNet(pcm, finalAudio) {
    var ctl = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    var codec = !finalAudio && !settings.volunteer && ASR.encodeWavMulaw ? 'mulaw' : 'pcm';
    var headers = { 'Content-Type': 'audio/wav' };
    if (settings.volunteer) headers['X-Asr-Helpers'] = '1';  
    return fetch('/islam/api/asr', { method: 'POST', headers: headers, body: (!finalAudio && !settings.volunteer && ASR.encodeWavMulaw ? ASR.encodeWavMulaw : ASR.encodeWav)(pcm, ASR.RATE)  , signal: ctl ? ctl.signal : undefined, cache: 'no-store' })
      .then(function (r) { clearTimeout(timer); if (!r.ok) { var e = new Error('asr ' + r.status); e.status = r.status; throw e; } return r.json().then(function (j) { j.codec = codec; return j; }); },
        function (e) { clearTimeout(timer); throw e; });
  }
   
   
   
  function independentWords(pcm, result, decode, current) {
    var ws = result.words || [];
    if (!ws.length || !current()) return Promise.resolve(result);
    var groups = [[], []], gap = 5600, rate = 16000;
    ws.forEach(function (w, i) {
      if (!Number.isFinite(w.start) || !Number.isFinite(w.end) || w.end <= w.start) return;
      var prev = ws[i - 1], next = ws[i + 1];
      var left = prev ? (prev.end + w.start) / 2 : w.start - 0.28;
      var right = next ? (w.end + next.start) / 2 : w.end + 0.40;
      var lo = Math.max(0, Math.round(Math.max(w.start - 0.38, Math.min(w.start, left)) * rate));
      var hi = Math.min(pcm.length, Math.round(Math.min(w.end + 0.50, Math.max(w.end, right)) * rate));
      if (hi > lo) groups[i % 2].push({ i: i, lo: lo, hi: hi });
    });
    function run(group) {
      if (!group.length || !current()) return;
      var n = group.reduce(function (sum, w) {return sum + w.hi - w.lo + gap;}, gap);
      if (n > 28 * rate) {
        var half = Math.floor(group.length / 2);
        if (!half) return;
        return Promise.resolve(run(group.slice(0, half))).then(function () { return run(group.slice(half)); });
      }
      var audio = new Int16Array(n), at = gap;
      group.forEach(function (w) {
        audio.set(pcm.subarray(w.lo,w.hi), at);
        w.start = at / rate; at += w.hi - w.lo; w.end = at / rate; at += gap;
      });
      return decode(audio).then(function (separated) {
        if (!current()) return;
        var observations = separated.words || [];
        group.forEach(function (slot) {
          var found = observations.filter(function (w) {
            var centre = (w.start + w.end) / 2;
            return centre >= slot.start - 0.08 && centre <= slot.end + 0.08;
          });
          if (found.length === 1 && Number.isFinite(found[0].p) && found[0].p >= 0.80) {
            ws[slot.i].isolated = found[0].w;
          }
        });
      }, function () {});
    }
    return Promise.resolve(run(groups[0])).then(function () { return run(groups[1]); }).then(function () { return result; });
  }
  function tlOnly() { return !!srv.useTl || !!(window.JawnaTilawa && window.JawnaTilawa.mode && window.JawnaTilawa.mode() === 'tilawa'); }  
  function srvSend(g) {  
    if (!sess || tlOnly()) return;
    if (srv.live) {
      srv.live.end(g); g.streaming = !!server.net;
      if (g.why === 'pause' || g.why === 'flush') {
        var deadlineGen = srv.gen, deadlineSession = sess, deadlineFrom = srv.holdFrom == null ? sess.pos : srv.holdFrom;
        var deadlineAt = Date.now() + 20;
        var settleObserved = function () {
          if (active && !stopped && deadlineGen === srv.gen && sess === deadlineSession && window.JawnaTasmeeCheck && window.JawnaTasmeeCheck.finalize) applyCommit(window.JawnaTasmeeCheck.finalize(sess, g.hypotheses, deadlineFrom));
        };
        setTimeout(settleObserved, 20);
         
         
        if (g.evidenceReady) g.evidenceReady.then(function () { if (Date.now() >= deadlineAt) settleObserved(); });
      }
    }
    var gen = srv.gen;
    var req = postChunk(g.pcm, true).catch(function (e) { if (gen !== srv.gen || !active) throw e; return postChunk(g.pcm, true); });
    if (g.fullPcm && window.JawnaTasmeeCheck && window.JawnaTasmeeCheck.confirm) {
       
       
       
      g.fullReq = postChunk(g.fullPcm, '').then(function (full) {
        return independentWords(g.fullPcm, full, function (audio) { return postChunkNet(audio, false); },
          function () { return server.net && gen === srv.gen && active && !stopped; });
      });
       
      g.fullReq = g.fullReq.then(function (r) { return r; }, function () { return null; });
    }
    srvQueue(g, req);
  }
  function srvQueue(g, req) {
    var gen = srv.gen, live = srv.live, queuedSession = sess;
    if (g.fullReq) req = Promise.all([req, g.fullReq]).then(function (results) {
      if (!results[1]) return results[0];
      g.applyPcm = g.fullPcm; g.applyT0 = g.fullT0;
      return results[1];
    });
    srv.pending++;
    srv.chain = srv.chain.then(function () {
      return req.then(function (res) {
        srv.fails = 0;
        if (gen !== srv.gen || sess !== queuedSession || !active || stopped) return;
        if (live && g.streaming) res = live.result(res, g.applyPcm ? { t0: g.applyT0, fence: g.fence } : g);
        res.completePhrase = !!g.applyPcm;
        if (srv.holdFrom == null) srv.holdFrom = sess.pos;
        var from = srv.holdFrom;
        return Promise.resolve(srvApply(res, (g.applyPcm ? g.applyT0 : g.t0) / 16, g.why, g.applyPcm || g.pcm, g.streaming || g.why === 'stream', g.hypotheses)).then(function () {
          if (!g.fullReq || gen !== srv.gen || sess !== queuedSession || !active || stopped) return;
          srv.holdFrom = null;
           
           
          srv.pending++;
          srv.verifyChain = srv.verifyChain.then(function () {
          return Promise.all([g.fullReq, g.evidenceReady]).then(function (results) {
            var full = results[0];
            if (!full || gen !== srv.gen || sess !== queuedSession || !active || stopped) return;
            return window.JawnaTasmeeCheck.confirm(queuedSession, full, g.fullPcm, from, g.fullT0 / 16, function () { return gen === srv.gen && sess === queuedSession && active && !stopped; }, g.why, g.hypotheses, function (r) { if (gen === srv.gen && sess === queuedSession && active && !stopped) applyCommit(r); }).then(function (r) { if (gen === srv.gen && sess === queuedSession && active && !stopped && !r.published) applyCommit(r); });
          });
          }).catch(function () {}).then(function () { if (gen === srv.gen) srv.pending = Math.max(0, srv.pending - 1); });
        });
      }, function (err) {
        if (gen !== srv.gen || sess !== queuedSession || !active || stopped) return;
        srvFailed(err);
      });
    }).catch(function () {}).then(function () { if (gen === srv.gen) srv.pending = Math.max(0, srv.pending - 1); });
  }
  function srvApply(res, t0, why, pcm, streaming, hypotheses) {
     
     
    if (res.completePhrase) { sess.carry = []; sess.carryT = []; sess.carryX = []; }
    var kept = (res.words || []).filter(function (w) { return w.p == null || w.p >= 0.5; });
    if (!kept.length) {
      if (window.JawnaTasmeeCheck && window.JawnaTasmeeCheck.holdAudio) window.JawnaTasmeeCheck.holdAudio(sess, pcm);
      return;
    }
    if (hypotheses && window.JawnaTasmeeCheck && window.JawnaTasmeeCheck.boundary) {
      window.JawnaTasmeeCheck.boundary(sess, kept, kept.length, res.context || [], hypotheses, t0 * 16);
    }
    var ws = kept.map(function (w, k) { return { w: w.w, isolated: w.isolated, alt: w.alt, p: w.p, t: Math.round(t0 + (w.start || 0) * 1000), pause: k === kept.length - 1 && why !== 'cut' && why !== 'stream', edge: k === 0 || k === kept.length - 1 }; });
    if (!firstWordAt) firstWordAt = Date.now();
    paintTent([]);
    var text = ws.map(function (w) { return w.w; }).join(' '), gen = srv.gen, scoringSession = sess;
    if (window.JawnaTasmeeCheck && pcm) {  
      return window.JawnaTasmeeCheck.commit(scoringSession, text, { words: ws, codec: res.codec, reconcile: !!res.completePhrase, lookahead: res.lookahead, context: streaming ? res.context || [] : null, stream: !!streaming, flush: !!streaming && why !== 'stream' && why !== 'cut' }, pcm, function () { return gen === srv.gen && sess === scoringSession && active && !stopped; }).then(function (r) {
        if (gen !== srv.gen || sess !== scoringSession || !active || stopped) return;
        applyCommit(r);
        if (!stopped && active) setLive(listening ? 'on' : '', ws.slice(-7).map(function (w) { return w.w; }).join(' '));
      });
    }
    applyCommit(sess.commit(text, { words: ws }));
    if (!stopped && active) setLive(listening ? 'on' : '', ws.slice(-7).map(function (w) { return w.w; }).join(' '));
  }
  function srvFailed(err) {
    srv.fails++;
    if (srv.fails < 2) { toast('تأخّر التحليل، نحاول مجددًا…'); return; }
     
    server.ok = false;
    if (SR) {
      toast('خدمة التعرّف الدقيق غير متاحة الآن، نكمل بالتعرّف المدمج', 4200);
      srvStop(); engine = 'browser'; sess.opt.tashkeel = false; sess.opt.lenientEdges = false; $('lg-tsh').hidden = true;
      if (listening) recStart();
      return;
    }
    pauseListening('خدمة التعرّف غير متاحة الآن'); setLive('err');
    notice('warn', 'تعذّر الاتصال بخدمة التعرّف', 'تحقق من الاتصال ثم اضغط الميكروفون للمتابعة.');
    server.ok = true; srv.fails = 0;
  }
   
  function srvPreview() {
    if (tlOnly()) return;  
    if (srv.live && server.net) { srv.live.preview(); return; }
    if (!active || !listening || stopped || srv.previewBusy || !srv.seg || srv.pending > 0) return;  
    var cur = srv.seg.current(1200); if (!cur || cur.len - srv.lastPreviewLen < 25) return;
    srv.previewBusy = true; srv.lastPreviewLen = cur.len;
    var gen = srv.gen, t0 = cur.t0;
    postChunk(cur.pcm, '').then(function (res) {
      srv.previewBusy = false;
      if (gen !== srv.gen || !active || !srv.seg || !srv.seg.seg || srv.seg.seg.t0 !== t0) return;
      var text = (res.words || []).filter(function (w) { return w.p == null || w.p >= 0.5; }).map(function (w) { return w.w; }).join(' ');
      if (!text) return;
      paintTent(sess.preview(text));
      if (!stopped) setLive('speak', text.split(/\s+/).slice(-7).join(' '));
    }, function () { srv.previewBusy = false; });
  }
  setInterval(function () { if (srv.seg && !srv.seg.seg) srv.lastPreviewLen = 0; }, 500);

   
  function onStop() {
    stopped = true; if (feeder) feeder.pending = {}; clearTimeout(settleT);  
    pauseListening('');
    var j = sess.pos, w = words[j], st = sess.status[j];
    srv.gen++;  
    $('stop-title').textContent = st === C.ST.missed ? 'نقصت كلمة هنا' : st === C.ST.tashkeel ? 'خطأ في التشكيل' : 'خطأ في هذه الكلمة';
    var ssub = $('stop-sub'); ssub.textContent = ''; if ((st === C.ST.incorrect || st === C.ST.tashkeel) && sess.heard[j]) { heardTo(ssub, sess.heard[j]); ssub.appendChild(txt(SEP + 'الآية ' + ar(w.a))); } else ssub.textContent = 'الآية ' + ar(w.a) + SEP + 'أعد من هذه الكلمة';  
    $('stopbar').hidden = false;
    setLive('err', 'متوقف عند الخطأ');
    paint(j); paintCursor();
  }
  function doRetry() {
    stopped = false; $('stopbar').hidden = true;
    paint(sess.pos);
    resumeListening();
  }
  $('retry').addEventListener('click', function () { ensureAudioCtx(); doRetry(); });
  $('skip').addEventListener('click', function () {
    var j = sess.pos; stopped = false; sess.skip(); paint(j); $('stopbar').hidden = true; paintCursor();
    if (sess.pos >= words.length) { finish(); return; }
    resumeListening();
  });

   
  var peekT = null, peekShown = [];
  function peekShow(list) {
    list.forEach(function (j) { if (!sess.status[j] && wordEls[j]) { wordEls[j].classList.add('peeking'); wordEls[j].classList.remove('cur'); if (!sess.peeked[j]) { sess.peeked[j] = true; peekWords.push([words[j].a, words[j].w]); } peekShown.push(j); } });
  }
  function peekEnd() {
    clearTimeout(peekT); $('peek').classList.remove('held');
    peekShown.forEach(function (j) { if (wordEls[j]) wordEls[j].classList.remove('peeking'); paint(j); });
    peekShown = [];
  }
  function peekStart() {
    if (!active || sess.pos >= words.length) return;
    $('peek').classList.add('held');
    peekPresses++; updateChips();
    var j = sess.pos; peekShow([j]);
     
    peekT = setTimeout(function () { var a = words[j].a, more = []; for (var k = j + 1; k < words.length && words[k].a === a; k++) more.push(k); peekShow(more); }, 850);
  }
  var peekBtn = $('peek');
  peekBtn.addEventListener('pointerdown', function (e) { e.preventDefault(); try { peekBtn.setPointerCapture(e.pointerId); } catch (_) {} peekStart(); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { peekBtn.addEventListener(t, peekEnd); });
  peekBtn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  peekBtn.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); peekStart(); } });
  peekBtn.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') peekEnd(); });

   
  var lpT = null, lpWord = null;
  var textBox = $('text');
  textBox.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  textBox.addEventListener('pointerdown', function (e) {
    var w = e.target.closest('.w'); if (!w || !sess) return;
    var j = +w.getAttribute('data-j');
    if (sess.status[j]) return;
    lpWord = j;
    lpT = setTimeout(function () { if (lpWord === j) { peekPresses++; updateChips(); peekShow([j]); } }, 420);
  });
  function lpEnd() { clearTimeout(lpT); if (lpWord != null) { var j = lpWord; lpWord = null; setTimeout(function () { var i = peekShown.indexOf(j); if (i >= 0) { peekShown.splice(i, 1); if (wordEls[j]) wordEls[j].classList.remove('peeking'); paint(j); } }, 700); } }
  textBox.addEventListener('pointerup', lpEnd); textBox.addEventListener('pointercancel', lpEnd); textBox.addEventListener('pointerleave', lpEnd);
  textBox.addEventListener('click', function (e) {
    if (!sess) return;
    var x = e.target.closest('.xm');
    if (x && x._x) { showPop(x, [el('div', 'k extra', 'كلمة زائدة'), heardTo(el('div'), x._x.heard || '—')]); return; }
    var w = e.target.closest('.w'); if (!w) return;
    var j = +w.getAttribute('data-j'), st = sess.status[j];
    if (st === C.ST.incorrect) showPop(w, [el('div', 'k bad', 'كلمة خاطئة'), el('div', 'q', words[j].text), heardTo(el('div'), sess.heard[j] || '—')]);
    else if (st === C.ST.missed) showPop(w, [el('div', 'k miss', 'كلمة ناقصة'), el('div', 'q', words[j].text), el('div', 'muted', 'لم تُقرأ')]);
    else if (st === C.ST.tashkeel) showPop(w, [el('div', 'k tsh', 'خطأ في التشكيل'), el('div', 'q', words[j].text), heardTo(el('div'), sess.heard[j] || '—', '', 'heard')]);
    else if (st === C.ST.unsure) showPop(w, [el('div', 'k uns', 'لم تتضح'), el('div', 'q', words[j].text), el('div', 'muted', 'أعد الآية للتأكد')]);  
    else if (st === C.ST.corrected) showPop(w, [el('div', 'k fix', 'صُحّحت'), el('div', 'q', words[j].text), sess.heard[j] ? heardTo(el('div', 'muted'), sess.heard[j], 'سُمع أولًا') : el('div', 'muted', 'أُعيدت قراءتها صحيحة')]);
  });

   
  var recorder = null, recStream = null, chunks = [], recMime = '', recording = false, recBlobPromise = null, analyser = null, recPeak = 0, firstWordAt = 0, silentChecked = false, meterT = null;
  function startRecording(shared) {
    var got = shared ? Promise.resolve(shared) : navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    return got.then(function (stream) {
      recStream = stream;
      var types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/aac'], mime = '';
      for (var i = 0; i < types.length; i++) { try { if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(types[i])) { mime = types[i]; break; } } catch (_) {} }
      recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      chunks = [];
      recorder.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      recorder.start(1000);
      recMime = recorder.mimeType || mime || 'audio/webm';
      recording = true;
       
      try {
        if (actx) {
          var src = actx.createMediaStreamSource(stream); analyser = actx.createAnalyser(); analyser.fftSize = 512; src.connect(analyser);
          var buf = new Float32Array(analyser.fftSize);
          meterT = setInterval(function () { if (!analyser || !running) return; analyser.getFloatTimeDomainData(buf); for (var k = 0; k < buf.length; k++) { var v = Math.abs(buf[k]); if (v > recPeak) recPeak = v; } }, 250);
        }
      } catch (_) { analyser = null; }
    });
  }
  function checkSilentRecording() {
    if (engine === 'server' || !recording || silentChecked || !analyser || !firstWordAt) return;
    if (Date.now() - firstWordAt < 9000) return;
    silentChecked = true;
    if (recPeak < 0.004) recConflict();
  }
  function cleanupStream() {
    clearInterval(meterT); meterT = null; analyser = null;
    if (recStream) { recStream.getTracks().forEach(function (t) { try { t.stop(); } catch (_) {} }); recStream = null; }
    recording = false;
  }
  function dropRecording() {
    if (recorder) { recorder.ondataavailable = null; try { if (recorder.state !== 'inactive') recorder.stop(); } catch (_) {} }
    recorder = null; chunks = []; cleanupStream();
  }
  function stopRecording() {
    return new Promise(function (resolve) {
      if (!recorder || recorder.state === 'inactive') { cleanupStream(); recorder = null; resolve(null); return; }
      var r = recorder;
      r.onstop = function () { var blob = chunks.length ? new Blob(chunks, { type: recMime }) : null; chunks = []; recorder = null; cleanupStream(); resolve(blob); };
      try { if (r.state === 'paused') r.resume(); r.stop(); } catch (_) { recorder = null; cleanupStream(); resolve(null); }
    });
  }

   
  var dbp = null, audioKeys = {};
  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      if (!window.indexedDB) { rej(new Error('no idb')); return; }
      var r; try { r = indexedDB.open('jawna-tasmee', 1); } catch (e) { rej(e); return; }
      r.onupgradeneeded = function () { r.result.createObjectStore('audio', { keyPath: 'id' }); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
    dbp.catch(function () { dbp = null; });
    return dbp;
  }
  function tx(mode, fn) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction('audio', mode), req = fn(t.objectStore('audio'));
        t.oncomplete = function () { res(req && 'result' in req ? req.result : undefined); };
        t.onerror = t.onabort = function () { rej(t.error); };
      });
    });
  }
  function putAudio(id, blob) {
    return tx('readwrite', function (st) { return st.put({ id: id, blob: blob, type: blob.type, at: Date.now() }); }).then(pruneAudio);
  }
  function pruneAudio() {
    return tx('readonly', function (st) { return st.getAllKeys(); }).then(function (keys) {
      keys.sort(function (a, b) { return a - b; });
      var drop = keys.slice(0, Math.max(0, keys.length - 10));
      audioKeys = {}; keys.slice(drop.length).forEach(function (k) { audioKeys[k] = true; });
      if (!drop.length) return;
      return tx('readwrite', function (st) { drop.forEach(function (k) { st.delete(k); }); return null; });
    });
  }
  function loadAudioKeys() { return tx('readonly', function (st) { return st.getAllKeys(); }).then(function (keys) { audioKeys = {}; (keys || []).forEach(function (k) { audioKeys[k] = true; }); }, function () { audioKeys = {}; }); }
  function getAudio(id) { return tx('readonly', function (st) { return st.get(id); }); }

   
  var player = new Audio(), playId = null, playUrl = null, stopAt = 0, playBtn = null, pendingSeek = null;
  player.preload = 'auto';
  function setPlayBtn(b, on) { if (!b) return; b.classList.toggle('on', on); b.textContent = ''; b.appendChild(svg(on ? I.pause : I.play)); }
  function stopPlayback() { try { player.pause(); } catch (_) {} setPlayBtn(playBtn, false); playBtn = null; }
  player.addEventListener('timeupdate', function () { if (playBtn && player.currentTime >= stopAt) stopPlayback(); });
  player.addEventListener('ended', stopPlayback);
  function seekPlay(from) {
    var go = function () { try { player.currentTime = from; } catch (_) {} var p = player.play(); if (p && p.catch) p.catch(function () { stopPlayback(); }); };
    if (player.readyState >= 1 && isFinite(player.duration)) { go(); return; }
    pendingSeek = from;
    var onMeta = function () {
      player.removeEventListener('loadedmetadata', onMeta);
       
      if (!isFinite(player.duration)) {
        var fix = function () { player.removeEventListener('durationchange', fix); go(); };
        player.addEventListener('durationchange', fix);
        try { player.currentTime = 1e7; } catch (_) { go(); }
      } else go();
    };
    player.addEventListener('loadedmetadata', onMeta);
    player.load();
  }
  function playAround(id, t, btn, end) {
    if (playBtn === btn) { stopPlayback(); return; }
    stopPlayback();
    getAudio(id).then(function (row) {
      if (!row || !row.blob) { toast('التسجيل لم يعد محفوظًا (نحتفظ بآخر ١٠ جلسات)'); return; }
      playBtn = btn; setPlayBtn(btn, true);
      var from = Math.max(0, t / 1000 - (end ? 0.5 : 2.5)); stopAt = end ? end / 1000 + 0.6 : t / 1000 + 1.8;  
      if (playId !== id) { if (playUrl) URL.revokeObjectURL(playUrl); playUrl = URL.createObjectURL(row.blob); playId = id; player.src = playUrl; seekPlay(from); }
      else seekPlay(from);
    }, function () { toast('تعذّر فتح التسجيل'); });
  }

   
  var sheetRecord = null;
  function closeSheet() { $('sheet').hidden = true; sheetRecord = null; stopPlayback(); document.body.style.overflow = ''; }
  $('sheet').addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeSheet(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('sheet').hidden) closeSheet(); });
   
  function XW() { try { return window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en' ? 'Extra' : 'زيادة'; } catch (_) { return 'زيادة'; } }
  try { var lgx = document.querySelector('.legend .lg-extra'); if (lgx && lgx.nextSibling && XW() === 'Extra') lgx.nextSibling.nodeValue = 'Extra'; } catch (_) {}
  var TYPE = { incorrect: 'خطأ', missed: 'نقص', extra: XW(), tashkeel: 'تشكيل' };
   
  function spanText(s, m) {
    var out = [], a = m.a, w = m.w, n = Math.min(m.n, m.n > 5 ? 4 : 5);
    while (out.length < n) { var t = wordText(s, a, w); if (t) { out.push(t); w++; } else { a++; w = 0; if (a > (m.a2 || m.a)) break; } }
    return out.join(' ') + (m.n > out.length ? ' …' : '');
  }
  function mistakeList(rec) {
    var ul = el('ul', 'mlist');
    rec.m.forEach(function (m) {
      var li = el('li');
      li.appendChild(el('span', 'tag ' + m.k, TYPE[m.k] || m.k));
      var mw = el('span', 'mw');
      var word = m.w >= 0 ? m.n > 1 ? spanText(rec.s, m) : wordText(rec.s, m.a, m.w) : '';
      if (m.k === 'extra') { mw.appendChild(el('span', 'q', m.h || '—')); var sx = el('small'); sx.appendChild(txt('قبل ')); sx.appendChild(arWord('«' + word + '»')); sx.appendChild(txt(SEP + 'الآية ' + ar(m.a))); mw.appendChild(sx); }  
      else {
        mw.appendChild(el('span', 'q', word));
        var sm = el('small'); if ((m.k === 'incorrect' || m.k === 'tashkeel') && m.h) { heardTo(sm, m.h); sm.appendChild(txt(SEP)); } sm.appendChild(txt('الآية ' + ar(m.a) + (m.n > 1 && m.a2 !== m.a ? '–' + ar(m.a2) : '')));  
        if (m.n > 1) sm.appendChild(txt(SEP + qsCnt(m.n, 'كلمة واحدة', 'كلمتان', 'كلمات', 'كلمةً')));  
        if (m.c) { sm.appendChild(document.createTextNode(SEP)); sm.appendChild(el('span', 'fixed', 'صُحّحت')); }
        if (window.JawnaRefs) JawnaRefs.bind(sm, rec.s, m.a);
        mw.appendChild(sm);
      }
      li.appendChild(mw);
      if ((rec.audio || audioKeys[rec.id]) && m.t != null) {
        var b = el('button', 'play'); b.type = 'button'; b.setAttribute('aria-label', 'استمع إلى هذا الموضع'); b.appendChild(svg(I.play));
        b.addEventListener('click', function () { playAround(rec.id, m.t, b); });
        li.appendChild(b);
      }
      ul.appendChild(li);
    });
    return ul;
  }
  function ring(acc) {
    var wrap = el('div', 'ring'), r = 42, c = 2 * Math.PI * r;
    var col = acc >= 90 ? 'var(--accent)' : acc >= 70 ? 'var(--fix)' : 'var(--bad)';
    wrap.innerHTML = '<svg viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="' + r + '" fill="none" stroke="var(--chip)" stroke-width="8"/><circle cx="48" cy="48" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + (c * acc / 100).toFixed(1) + ' ' + c.toFixed(1) + '"/></svg>';
    wrap.appendChild(el('b', '', ar(acc) + '٪'));
    return wrap;
  }
  function showSummary(rec, fresh) {
    sheetRecord = rec;
    var body = $('sheet-body'); body.textContent = '';
    $('sheet-title').textContent = fresh ? 'نتيجة التسميع' : dateLabel(rec.at);
    var res = el('div', 'result'); if (Number.isFinite(rec.acc)) res.appendChild(ring(rec.acc));
    var t = el('div');
    t.appendChild(el('h3', '', rec.unsure ? 'أعد الآية للتأكد' : rec.acc >= 95 ? 'ما شاء الله، تسميع متقن' : rec.acc >= 80 ? 'أحسنت، بقيت مواضع قليلة' : 'تحتاج هذه الآيات إلى مراجعة'));
    t.appendChild(el('p', '', 'سورة ' + surahName(rec.s) + SEP + (rec.a1 === rec.a2 ? 'الآية ' + ar(rec.a1) : 'الآيات ' + ar(rec.a1) + '–' + ar(rec.a2))));
    t.appendChild(el('p', '', 'المدة ' + mmss(rec.dur) + (rec.read < rec.words ? SEP + 'قُرئت ' + ar(rec.read) + ' من ' + ar(rec.words) + (rec.words % 100 >= 3 && rec.words % 100 <= 10 ? ' كلمات' : ' كلمةً') : '')));
    res.appendChild(t); body.appendChild(res);
    var hasTsh = rec.tsh != null;
    var g = el('div', 'grid' + (hasTsh ? ' g7' : ''));
    var cells = [['ok', rec.ok + rec.fix, rec.unsure != null ? 'تطابقت الحروف' : 'صحيحة'], ['bad', rec.bad, 'خطأ'], ['miss', rec.miss, 'نقص'], ['extra', rec.extra, XW()], ['peek', rec.peeks, 'نظرات'], ['fix', rec.fix, 'صُحّحت']];
    if (rec.unsure) cells.push(['uns', rec.unsure, 'لم تتضح']);
    if (hasTsh) cells.splice(4, 0, ['tsh', rec.tsh, 'تشكيل']);
    cells.forEach(function (c) {
      var d = el('div', 'cell ' + c[0]); d.appendChild(el('b', '', ar(c[1]))); d.appendChild(el('span', '', c[2])); g.appendChild(d);
    });
    body.appendChild(g);
    if (rec.m.length) {
      body.appendChild(mistakeList(rec));
      if (!rec.audio && !audioKeys[rec.id]) body.appendChild(el('p', 'muted small center', fresh && settings.record ? 'يُحفظ التسجيل…' : 'لا يوجد تسجيل صوتي لهذه الجلسة.'));
    } else if (!rec.unsure) body.appendChild(el('p', 'empty', 'لا أخطاء في هذه الجلسة.'));
    var acts = el('div', 'sheet-actions');
    var wrongAyahs = rec.m.filter(function (m) { return !m.c; }).map(function (m) { return m.a; });
    if (wrongAyahs.length) {
      var b1 = el('button', 'primary wide', 'أعد المواضع الخاطئة'); b1.type = 'button';
      b1.addEventListener('click', function () { closeSheet(); showTab('recite'); setRange(rec.s, Math.min.apply(null, wrongAyahs), Math.max.apply(null, wrongAyahs)); begin(); });
      acts.appendChild(b1);
    }
    if (rec.a2 < verseCount(rec.s)) {
      var span = rec.a2 - rec.a1 + 1, n1 = rec.a2 + 1, n2 = Math.min(verseCount(rec.s), rec.a2 + span);
      var b2 = el('button', wrongAyahs.length ? 'ghost' : 'primary wide', 'المقطع التالي: ' + (n1 === n2 ? 'الآية ' + ar(n1) : ar(n1) + '–' + ar(n2))); b2.type = 'button';
      b2.addEventListener('click', function () { closeSheet(); showTab('recite'); setRange(rec.s, n1, n2); begin(); });
      acts.appendChild(b2);
    }
    var b3 = el('button', 'ghost', 'تم'); b3.type = 'button'; b3.setAttribute('data-close', '');
    acts.appendChild(b3);
    body.appendChild(acts);
    $('sheet').hidden = false; document.body.style.overflow = 'hidden';
  }

   
  function aggregate(list) {
    var wordsMap = {}, ayahs = {}, read = {};
    list.forEach(function (r) {
      for (var a = r.a1; a <= r.a2; a++) read[r.s + ':' + a] = true;
      r.m.forEach(function (m) {
        for (var ma = m.a; ma <= (m.a2 || m.a); ma++) { var ak = r.s + ':' + ma; ayahs[ak] = ayahs[ak] || { m: 0, p: 0 }; ayahs[ak].m += m.k === 'extra' || m.k === 'tashkeel' ? 0.5 : 1; }
        if (m.k === 'extra' || m.w < 0) return;
        var wk = r.s + ':' + m.a + ':' + m.w;
        var o = wordsMap[wk] || (wordsMap[wk] = { s: r.s, a: m.a, w: m.w, n: 0, last: 0, heard: {} });
        o.n++; o.last = Math.max(o.last, r.at); if (m.h) o.heard[m.h] = (o.heard[m.h] || 0) + 1;
      });
      (r.p || []).forEach(function (p) { var ak = r.s + ':' + p[0]; ayahs[ak] = ayahs[ak] || { m: 0, p: 0 }; ayahs[ak].p++; });
    });
    return { words: wordsMap, ayahs: ayahs, read: read };
  }
  function practice(s, a1, a2) {
    showTab('recite'); setRange(s, a1, a2 || a1);
    toast('اضغط «ابدأ التسميع» للتدرّب على هذا الموضع');
    $('start').focus();
  }
  function renderHistory() {
    if (!data) return;
    var list = load('sessions', []);
    loadAudioKeys().then(function () { renderSessions(list); });
    var st = $('h-stats'); st.textContent = '';
    var recent = list.filter(function (r) { return Number.isFinite(r.acc); }).slice(-20), avg = recent.length ? Math.round(recent.reduce(function (x, r) { return x + r.acc; }, 0) / recent.length) : 0;
    var total = list.reduce(function (x, r) { return x + (r.dur || 0); }, 0);
    [[ar(list.length), (function (n) { var e = window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en'; return e ? (n === 1 ? 'session' : 'sessions') : n === 1 || n > 10 ? 'جلسة' : 'جلسات'; })(list.length)],   [recent.length ? ar(avg) + '٪' : '—', (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en') ? 'Accuracy' : 'متوسط الدقة']  , [total ? (Math.round(total / 60000) < 1 ? '<' + ar(1) + ' د' : durLabel(total)) : '—', 'وقت التسميع']  ].forEach(function (c) {
      var d = el('div', 'stat'); d.appendChild(el('b', '', c[0])); d.appendChild(el('span', '', c[1])); st.appendChild(d);
    });
    var agg = aggregate(list);
     
    var freq = $('freq'); freq.textContent = '';
    var items = Object.keys(agg.words).map(function (k) { return agg.words[k]; }).sort(function (x, y) { return y.n - x.n || y.last - x.last; }).slice(0, 25);
    $('freq-count').textContent = items.length ? qsCnt(items.length, 'موضع واحد', 'موضعان', 'مواضع', 'موضعًا') : '';
    if (!items.length) freq.appendChild(el('li', 'empty', list.length ? 'لا أخطاء متكررة حتى الآن.' : 'ستظهر هنا الكلمات التي تخطئ فيها كثيرًا.'));
    items.forEach(function (o) {
      var li = el('li');
      li.appendChild(el('span', 'n', ar(o.n)));
      var mw = el('span', 'mw'); mw.appendChild(el('span', 'q', wordText(o.s, o.a, o.w)));
      var heard = Object.keys(o.heard).sort(function (x, y) { return o.heard[y] - o.heard[x]; })[0];
      var refEl = el('small', '', 'سورة ' + surahName(o.s) + SEP + 'الآية ' + ar(o.a)); if (heard) { refEl.appendChild(txt(SEP)); heardTo(refEl, heard); }  
      if (window.JawnaRefs) JawnaRefs.bind(refEl, o.s, o.a);    
      mw.appendChild(refEl);
      li.appendChild(mw);
      var b = el('button', 'ghost sm', 'تدرّب'); b.type = 'button';
      b.addEventListener('click', function () { practice(o.s, o.a); });
      li.appendChild(b);
      freq.appendChild(li);
    });
     
    var hs = $('heat-surah');
    var sN73 = function(n){try{var J=window.JawnaSettings,lg=J&&J.lang&&J.lang();if(!lg||lg==='ar'||!J.t)return n;var k='سورة '+n,v=J.t(k);if(!v||v===k)return n;if(/[؀-ۿ]/.test(v))return v;var w=v.replace(/^(Surah|Sourate|Sure|Sura|Surata|Surja|Suuradda|Suratul|Soera|Súrà|Сура|Сураи|सूरह|সূরা|সুরা|સૂરહ|സൂറത്തുൽ|സൂറത്ത്|ஸூரா|சூரா|సూరహ్|సూరా|ሱረቱል|ሱረቱ|ซูเราะฮ์)\s*/,'').replace(/\s+(suresi|Suresi|surəsi|сүресі|сүрөсү|surasi)$/,'').replace(/^«(.*)»$/,'$1');return w||v;}catch(e){return n}} ;  
    if (!hs.options.length) data.surahs.forEach(function (s, i) { var o = el('option', '', ar(i + 1) + ' - ' + sN73(s.name)); o.value = String(i + 1); hs.appendChild(o); });
    if (!hs._picked) { hs.value = String(list.length ? list[list.length - 1].s : +selSurah.value || 1); }
    renderHeat(agg);
  }
  function renderHeat(agg) {
    agg = agg || aggregate(load('sessions', []));
    var s = +$('heat-surah').value, n = verseCount(s), box = $('heat'); box.textContent = '';
    for (var a = 1; a <= n; a++) {
      var k = s + ':' + a, v = agg.ayahs[k] ? agg.ayahs[k].m + agg.ayahs[k].p * 0.5 : 0;
      var lv = v <= 0 ? 0 : v < 1.5 ? 1 : v < 3 ? 2 : v < 6 ? 3 : 4;
      var b = el('button', lv ? 'h' + lv : (agg.read[k] ? 'ok' : ''), ar(a)); b.type = 'button';
      b.setAttribute('aria-label', 'الآية ' + ar(a) + (v ? SEP + ar(Math.round(v)) + ' أخطاء' : agg.read[k] ? SEP + 'بلا أخطاء' : ''));
      (function (aa) { b.addEventListener('click', function () { practice(s, aa); }); })(a);
      box.appendChild(b);
    }
  }
  $('heat-surah').addEventListener('change', function () { $('heat-surah')._picked = true; renderHeat(); });
  var shownSessions = 30;
  function renderSessions(list) {
    var ol = $('sessions'); ol.textContent = '';
    if (!list.length) { ol.appendChild(el('li', 'empty', 'لا جلسات بعد. ابدأ أول تسميع من تبويب «التسميع».')); return; }
    list.slice().reverse().slice(0, shownSessions).forEach(function (r) {
      var li = el('li');
      var head = el('button', 's-head'); head.type = 'button';
      if (Number.isFinite(r.acc)) head.appendChild(el('span', 'acc' + (r.acc >= 90 ? '' : r.acc >= 70 ? ' mid' : ' low'), ar(r.acc) + '٪'));
      var t = el('span', 's-txt');
      t.appendChild(el('strong', '', 'سورة ' + surahName(r.s) + SEP + (r.a1 === r.a2 ? ar(r.a1) : ar(r.a1) + '–' + ar(r.a2))));
      var errs = r.bad + r.miss + r.extra + (r.tsh || 0);
      t.appendChild(el('small', '', dateLabel(r.at) + SEP + (errs ? ((function () { try { return JawnaSettings.lang() === 'en'; } catch (_) { return false; } })() ? errs + (errs === 1 ? ' error' : ' errors')   : qsCnt(errs, 'خطأ واحد', 'خطآن', 'أخطاء', 'خطأً')) : r.unsure ? 'لم تتضح' : 'بلا أخطاء') + (r.peeks ? SEP + qsCnt(r.peeks, 'نظرة واحدة', 'نظرتان', 'نظرات', 'نظرةً') : '') + SEP + durLabel(r.dur)  ));
      head.appendChild(t);
      if (r.audio && audioKeys[r.id]) { var mic = svg(I.mic, 'chev-l'); mic.setAttribute('aria-label', 'فيها تسجيل'); head.appendChild(mic); }
      head.appendChild(svg(I.chev, 'chev-l'));
      head.addEventListener('click', function () { if (!audioKeys[r.id]) r.audio = false; showSummary(r, false); });
      li.appendChild(head);
      ol.appendChild(li);
    });
    if (list.length > shownSessions) {
      var more = el('li'); var b = el('button', 'ghost sm', 'عرض المزيد'); b.type = 'button'; b.style.margin = '10px auto'; b.style.display = 'flex';
      b.addEventListener('click', function () { shownSessions += 30; renderSessions(list); }); more.appendChild(b); ol.appendChild(more);
    }
  }

   
  $('export').addEventListener('click', function () {
    try {
    var payload = { app: 'jawna-tasmee', version: 1, exported: new Date().toISOString(), sessions: load('sessions', []), settings: settings, resume: load('resume', null) };
    var blob = new Blob([JSON.stringify(payload, null, 1)], { type: 'application/json' });
    var a = el('a'); a.href = URL.createObjectURL(blob); var d = new Date();
    a.download = 'jawna-tasmee-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '.json';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    } catch (_) { toast(window.JawnaSettings && JawnaSettings.lang() === 'en' ? 'Could not export' : 'تعذّر التصدير'); }
  });
  $('import-file').addEventListener('change', function () {
    var f = this.files && this.files[0]; this.value = '';
    if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var j = JSON.parse(rd.result);
        var incoming = Array.isArray(j) ? j : j && Array.isArray(j.sessions) ? j.sessions : null;
        if (!incoming) throw new Error('bad');
        var valid = incoming.filter(function (r) { return r && typeof r.id === 'number' && Number.isInteger(r.s) && r.s >= 1 && r.s <= 114 && r.a1 >= 1 && r.a2 >= r.a1 && (!data || r.a2 <= data.surahs[r.s - 1].verses.length) && typeof r.at === 'number' && (Number.isFinite(r.acc) || r.acc === null && Number.isInteger(r.unsure) && r.unsure > 0) && Array.isArray(r.m); });  
        var list = load('sessions', []), have = {}, added = 0;
        list.forEach(function (r) { have[r.id] = true; });
        valid.forEach(function (r) { if (!have[r.id]) { have[r.id] = 2; r.audio = false; list.push(r); } });
        list.sort(function (a, b) { return a.at - b.at; }); if (list.length > 500) list = list.slice(-500);
        added = list.filter(function (r) { return have[r.id] === 2; }).length;
        if (!save('sessions', list)) return;
        if (j.resume && !load('resume', null) && !save('resume', j.resume)) { renderHistory(); return; }
        renderHistory(); paintResume();
        toast(added ? 'أُضيفت ' + qsCnt(added, 'جلسة واحدة', 'جلستان', 'جلسات', 'جلسةً') : 'لا جلسات جديدة في الملف');
      } catch (e) { toast('الملف غير صالح'); }
    };
    rd.onerror = function () { toast(window.JawnaSettings && JawnaSettings.lang() === 'en' ? 'Could not open file' : 'تعذّر فتح الملف'); };
    rd.readAsText(f);
  });
  $('clear').addEventListener('click', function () {
    var ask = window.JawnaUI ? JawnaUI.confirm({ title: 'مسح السجل؟', text: 'ستُمسح كل جلسات التسميع والتسجيلات من هذا الجهاز.', ok: 'مسح السجل', destructive: true })
      : Promise.resolve(window.confirm('مسح كل جلسات التسميع والتسجيلات من هذا الجهاز؟'));
    ask.then(function (ok) {
      if (!ok) return;
      var sessions = load('sessions', []), resume = load('resume', null);
       
      var textOnly = !window.indexedDB && sessions.every(function (r) { return r.audio === false; });
      var cleared = textOnly ? Promise.resolve() : tx('readwrite', function (st) { return st.clear(); });
      cleared.then(function () {
        if (!textOnly) audioKeys = {};
        if (JSON.stringify(load('sessions', [])) !== JSON.stringify(sessions) ||
            JSON.stringify(load('resume', null)) !== JSON.stringify(resume)) {
          notSaved(); renderHistory(); paintResume(); return;
        }
        if (!save('sessions', [])) return;
        try { localStorage.removeItem(KEY + 'resume'); } catch (_) { notSaved(); renderHistory(); return; }
        renderHistory(); paintResume(); toast('مُسح السجل');
      }, notSaved);
    });
  });

   
  var lock = null;
  function wake(on) {
    try {
      if (on && navigator.wakeLock && !lock) navigator.wakeLock.request('screen').then(function (l) { lock = l; l.addEventListener('release', function () { lock = null; }); }, function () {});
      if (!on && lock) { lock.release(); lock = null; }
    } catch (_) {}
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden' && active && listening && !stopped) pauseListening();  
    if (document.visibilityState === 'visible' && active) { wake(true); if (engine === 'server') { try { if (actx && actx.state !== 'running') actx.resume(); } catch (_) {} } else if (listening && !rec) recStart(); }
  });

   
  window.JawnaTasmeeHook = {
    data: function () { return data; }, active: function () { return active; }, record: function () { return sheetRecord; },
    surahName: surahName, verseCount: verseCount, wordText: wordText, ayahLen: function (s, a) { return data ? ayahWords(s, a).length : 0; },
    setRange: setRange, begin: begin, showTab: showTab, render: renderHistory, closeSheet: closeSheet, showSummary: showSummary, practice: practice, paintResume: paintResume,
    getAudio: getAudio, hasAudio: function (id) { return !!audioKeys[id]; }, loadAudioKeys: loadAudioKeys, playAround: playAround, toast: toast, recording: function () { return !!settings.record; }, canRecord: function () { return !!CAN_RECORD; },  
    delAudio: function (id) { delete audioKeys[id]; return tx('readwrite', function (st) { return st.delete(id); }); }
  };
   
  paintSwitches();
  $('start').addEventListener('click', function () {
    autoAttempt = false; $('start').classList.remove('tasmee-tap-needed');
     
    if (quickEntry && serverMode() && CAN_CAPTURE) {
      entryMic = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
      entryMic.catch(function () {});
    }
    begin();
  });
  var entryReady = checkServer().then(function () {
    paintSwitches();
    if (!active && data) supportCheck();  
    if (data) $('start').disabled = !SR && !serverMode();
  });
   
  window.addEventListener('jawna-ondevice-asr', function () {
    checkServer().then(function () { paintSwitches(); if (!active) supportCheck(); if (data) $('start').disabled = !SR && !serverMode(); });
  });
  if (window.JawnaTasmeeStream && CAN_CAPTURE && !tlMain() && !(navigator.connection && navigator.connection.saveData))  
    window.JawnaTasmeeStream.init({ preload: true }).then(function (ok) { if (!ok) return; paintSwitches(); if (!active) supportCheck(); if (data) $('start').disabled = !SR && !serverMode(); });
  if (SR) supportCheck();
  function qsRecheck() {   if (active || SR || serverMode() || document.hidden) return; checkServer().then(function () { paintSwitches(); if (!active && data) supportCheck(); if (data) $('start').disabled = !SR && !serverMode(); }); }
  window.addEventListener('online', qsRecheck); setInterval(qsRecheck, 15000);
   
  function tasmeePayload(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
      if (!j || !Array.isArray(j.surahs) || j.surahs.length !== 114 || j.surahs.reduce(function (n, s) { return n + (Array.isArray(s.verses) ? s.verses.length : 0); }, 0) !== 6236) throw new Error('Quran payload incomplete');
      return j;
    });
  }
   
  function parentQuran() {
    try { var P = window.parent; if (P === window || !/[?&]embed=1/.test(location.search) || !P.FawzReader || typeof P.FawzReader.fullQuran !== 'function') return null; return P.FawzReader.fullQuran(); } catch (e) { return null; }
  }
  function tasmeeOwn() { return tasmeePayload('/islam/quran-data/reader-v1.json?v=7f30c647331a61100ebf24a80507dc0fcdd9f2df97f1312b5b2dfcb982a7f326').catch(function () { return tasmeePayload('/quran/data/quran.json'); }); }
  function tasmeeData() {
    var p = parentQuran();
    if (!p) return tasmeeOwn();
    return p.then(function (j) {
      if (!j || !Array.isArray(j.surahs) || j.surahs.length !== 114 || j.surahs.reduce(function (n, s) { return n + (Array.isArray(s.verses) ? s.verses.length : 0); }, 0) !== 6236) throw new Error('Quran payload incomplete');
      return j;
    }).catch(function () { return tasmeeOwn(); });
  }
  tasmeeData().then(function (json) {
    data = json;
    if (window.JawnaRefs) JawnaRefs.setQuran(json);
     
    var sEn26 = false; try { sEn26 = !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en' && JawnaSettings.t); } catch (_) {}
    data.surahs.forEach(function (s, i) { var tx = ar(i + 1) + ' - سورة ' + s.name, o; if (sEn26) { var tn = JawnaSettings.t('سورة ' + s.name); if (/^Surah /.test(tn || '')) tx = (i + 1) + ' - ' + tn.replace(/^Surah /, ''); } o = el('option', '', tx); if (tx.charAt(0) !== ar(i + 1).charAt(0) || sEn26 && /^[0-9]+ - [A-Z]/.test(tx)) o.setAttribute('data-no-i18n', ''); o.value = String(i + 1); selSurah.appendChild(o); });
     
    if (sEn26) try { window.addEventListener('jawna:i18n-ready', function rl27() { window.removeEventListener('jawna:i18n-ready', rl27); Array.prototype.forEach.call(selSurah.options, function (o, i) { var s = data.surahs[i]; if (!s) return; var tn = JawnaSettings.t('سورة ' + s.name); if (/^Surah /.test(tn || '')) { o.textContent = (i + 1) + ' - ' + tn.replace(/^Surah /, ''); o.setAttribute('data-no-i18n', ''); } }); }); } catch (_) {}
    var last = load('last', null);
    if (last && last.s >= 1 && last.s <= 114) setRange(last.s, last.a1, last.a2); else setRange(1, 1, 7);
    $('start').disabled = !SR && !serverMode();
    if (server.checked && !active) supportCheck();  
    paintResume();
    loadAudioKeys();
     
    try {
      var q = new URLSearchParams(location.search), s = +q.get('s');
      if (quickEntry && !(s >= 1 && s <= 114)) { var selected = autoRange(); setRange(selected.s, selected.a1, selected.a2); }
      if (s >= 1 && s <= 114 && (quickEntry || !(q.get('embed') && q.get('fromReader') !== '1' && last && last.s >= 1 && last.s <= 114))) { var a = +q.get('a') || 1; setRange(s, a, +q.get('to') || a); }
    } catch (_) {}
    try { if (new URLSearchParams(location.search).get('tab') === 'last') { var lastRec = load('sessions', []).pop(); if (lastRec && lastRec.s >= 1 && lastRec.s <= 114) { showTab('history'); loadAudioKeys().then(function () { showSummary(lastRec); }); } } } catch (_) {}  
    if (quickEntry) Promise.race([entryReady, new Promise(function (r) { setTimeout(r, 3000); })]).then(function () {  
      if (document.hidden) { tapToStart(); return; }
      autoAttempt = true; begin();
      if (!active) tapToStart();
    }).catch(function () { document.documentElement.classList.remove('tsm-go'); });  
  }).catch(function () {
    document.documentElement.classList.remove('tsm-go');
    notice('warn', 'تعذّر تحميل نص القرآن', 'تحقق من الاتصال ثم أعد تحميل الصفحة.');
  });
})();
