

(function () {
  'use strict';
  if (window.__jawnaQSearch) return; window.__jawnaQSearch = 1;
  var $ = function (id) { return document.getElementById(id); };
  var q = $('search-q'), results = $('search-results'), count = $('search-count'), hint = $('search-hint'), panel = $('search');
  if (!q || !results || !panel) return;
  var EN = false; try { EN = !!(window.JawnaSettings && window.JawnaSettings.lang() === 'en'); } catch (_) {}
  function L(a, e) { return EN ? e : a; }
  var DIG = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { n = String(n); return EN ? n : n.replace(/\d/g, function (d) { return DIG[d]; }); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  var SVG = {
    mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>',
    stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2.5" fill="currentColor" stroke="none"/></svg>'
  };
  var css = el('style'); css.id = 'jawna-hifzplus-qs';
  css.textContent =
    ".qs-mic{flex:0 0 auto;display:grid;place-items:center;width:34px;height:34px;margin-inline-end:-6px;border:0;border-radius:50%;background:transparent;color:var(--tint-ink);cursor:pointer}.qs-mic svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.qs-mic.on{background:var(--accent);color:var(--on-accent)}.qs-box{max-width:760px;margin:8px auto 0}.qs-box[hidden]{display:none}.qs-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:10px 0 6px;padding:0 4px;color:var(--s-ink2);font-size:13px;font-weight:600}.qs-head button{min-height:36px;border:0;background:none;color:var(--tint-ink);font-size:15px;font-weight:500;cursor:pointer;padding:0 4px}.qs-list li{display:flex;align-items:center}.qs-list li+li{box-shadow:inset 0 .5px 0 var(--s-sep)}.qs-list li button.qs-item{display:flex;align-items:center;gap:10px;flex:1;min-width:0;box-shadow:none!important;min-height:46px;padding:8px 16px;font-size:17px;color:var(--s-ink)}.qs-item svg{flex:0 0 18px;width:18px;height:18px;fill:none;stroke:var(--s-ink2);stroke-width:2;stroke-linecap:round}.qs-item b{flex:1;min-width:0;font-weight:400;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.qs-list li button.qs-del{flex:0 0 44px;width:44px;height:44px;padding:0;display:grid;place-items:center;box-shadow:none!important;color:var(--s-ink2)}.qs-del svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}.qs-listen{display:flex;flex-direction:column;align-items:center;gap:10px;margin:18px auto 0;padding:22px 16px;max-width:760px;border-radius:12px;background:var(--s-pcell);text-align:center;color:var(--s-ink)}.qs-listen[hidden]{display:none}.qs-dot{width:56px;height:56px;border-radius:50%;display:grid;place-items:center;background:var(--accent);color:var(--on-accent);animation:qs-pulse 1.3s ease-in-out infinite}.qs-dot svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}.qs-listen.busy .qs-dot{animation:none;opacity:.6}@keyframes qs-pulse{0%,100%{box-shadow:0 0 0 0 color-mix(in srgb,var(--accent) 45%,transparent)}50%{box-shadow:0 0 0 14px transparent}}.qs-listen b{font-size:17px}.qs-listen p{margin:0;color:var(--s-ink2);font-size:15px;line-height:1.6;max-width:320px}.qs-heard{font-family:var(--qfont);font-size:20px;line-height:1.9;color:var(--s-ink)}.qs-stop{min-height:40px;padding:0 18px;border:0;border-radius:999px;background:var(--s-fill);color:var(--s-ink);font-size:15px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px}.qs-stop svg{width:16px;height:16px}";
  document.head.appendChild(css);

   
  var KEY = 'jawna.quran.searchRecent', MAX = 15;
  function recent() { try { var v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string' && x; }) : []; } catch (_) { return []; } }
  function setRecent(l) { try { localStorage.setItem(KEY, JSON.stringify(l.slice(0, MAX))); } catch (_) {} }
  function remember(text) {
    text = String(text || '').replace(/\s+/g, ' ').trim(); if (text.length < 2 || text.length > 120) return;
    var k = plain(text), l = recent().filter(function (x) { return plain(x) !== k; }); l.unshift(text); setRecent(l);
  }
  var box = el('div', 'qs-box'); box.id = 'qs-recent';
  results.parentNode.insertBefore(box, results);
  function paintRecent() {
    var l = recent(), empty = q.value.trim().length < 2 && listen.hidden && fuzzy.hidden;
    box.textContent = '';
    if (!l.length || !empty) { box.hidden = true; if (empty && hint) hint.hidden = false; return; }
    var head = el('div', 'qs-head'); head.appendChild(el('span', '', L('عمليات البحث الأخيرة', 'Recent searches')));
    var clr = el('button', '', L('مسح', 'Clear')); clr.type = 'button';
    clr.addEventListener('click', function () { setRecent([]); paintRecent(); });
    head.appendChild(clr); box.appendChild(head);
    var ol = el('ol', 'results qs-list');
    l.forEach(function (text, i) {
      var li = el('li'), b = el('button', 'qs-item'); b.type = 'button'; b.innerHTML = SVG.clock; var qsB = el('b', '', text); qsB.setAttribute('data-no-i18n', ''); b.appendChild(qsB);  
      b.addEventListener('click', function () { q.value = text; q.dispatchEvent(new Event('input', { bubbles: true })); remember(text); paintRecent(); });
      var d = el('button', 'qs-del'); d.type = 'button'; d.setAttribute('aria-label', L('إزالة', 'Remove')); d.innerHTML = SVG.x;
      d.addEventListener('click', function () { var x = recent(); x.splice(i, 1); setRecent(x); paintRecent(); });
      li.appendChild(b); li.appendChild(d); ol.appendChild(li);
    });
    box.appendChild(ol); box.hidden = false;
    if (hint) hint.hidden = true;
  }
   
  results.addEventListener('click', function (e) { if (e.target.closest('button')) remember(q.value); }, true);
  q.addEventListener('keydown', function (e) { if (e.key === 'Enter') remember(q.value); });
  q.addEventListener('input', function () { fuzzy.hidden = true; setTimeout(paintRecent, 0); });
   
  if (hint) new MutationObserver(function () { if (!hint.hidden && (!box.hidden || !fuzzy.hidden || !listen.hidden)) hint.hidden = true; }).observe(hint, { attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(function () { if (!panel.hidden) { stopListening(true); fuzzy.hidden = true; paintRecent(); } else stopListening(true); }).observe(panel, { attributes: true, attributeFilter: ['hidden'] });

   
  function plain(s) {
    return String(s).replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, '').replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[اء]/g, '').replace(/[^؀-ۿ\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var quran = null, index = null;
  function getQuran() {
    if (quran) return quran;
    quran = (window.FawzReader && typeof FawzReader.fullQuran === 'function' ? FawzReader.fullQuran() : Promise.reject(0))  
      .catch(function () { return fetch('/islam/quran-data/reader-v1.json?v=7f30c647331a61100ebf24a80507dc0fcdd9f2df97f1312b5b2dfcb982a7f326').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }).catch(function () { return fetch('/quran/data/quran.json?v=7bc5e61b5199').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }).then(function (d) {
      index = d.surahs.map(function (s) { return s.verses.map(function (v) { return plain(v[0]); }); }); return d;
    });
    quran.catch(function () { quran = null; });
    return quran;
  }
   
  function best(text, max) {
    var qw = plain(text).split(' ').filter(function (w) { return w.length >= 2; }).slice(0, 14);
    if (!qw.length) return [];
    var out = [];
    for (var s = 0; s < index.length; s++) for (var a = 0; a < index[s].length; a++) {
      var line = index[s][a], words = line.split(' '), hit = 0, run = 0, bestRun = 0, at = -1;
      for (var i = 0; i < qw.length; i++) {
        var w = qw[i], found = -1;
        for (var j = 0; j < words.length; j++) {
          var x = words[j];
          if (x === w || (w.length >= 3 && x.length >= 3 && (x.indexOf(w) === 0 || w.indexOf(x) === 0 || x.indexOf(w) >= 0 && w.length >= 4))) { found = j; if (j > at) break; }
        }
        if (found >= 0) { hit++; run = found > at ? run + 1 : 1; at = found; if (run > bestRun) bestRun = run; } else run = 0;
      }
      if (!hit) continue;
      var score = (hit + bestRun * 0.6) / (qw.length * 1.6) - Math.max(0, words.length - qw.length * 3) * 0.004;
      if (hit / qw.length >= 0.5) out.push({ s: s + 1, a: a + 1, score: score });
    }
    out.sort(function (x, y) { return y.score - x.score; });
    return out.slice(0, max || 6);
  }
  var fuzzy = el('div', 'qs-box'); fuzzy.hidden = true;
  results.parentNode.insertBefore(fuzzy, results.nextSibling);
  function showMatches(text) {
    getQuran().then(function (d) {
      var p = plain(text), exact = 0;
      if (p.length >= 2) for (var s = 0; s < index.length && !exact; s++) for (var a = 0; a < index[s].length; a++) if (index[s][a].indexOf(p) >= 0) { exact++; break; }
      fuzzy.textContent = '';
      if (exact) { fuzzy.hidden = true; q.value = text; q.dispatchEvent(new Event('input', { bubbles: true })); remember(text); return; }
      q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true }));  
      var list = best(text, 6);
      var head = el('div', 'qs-head'); head.appendChild(el('span', '', L('أقرب الآيات لما سمعناه', 'Closest ayahs to what we heard'))); fuzzy.appendChild(head);
      var qsH = el('p', 'qs-heard', '«' + text + '»'); qsH.setAttribute('data-no-i18n', ''); fuzzy.appendChild(qsH);  
      if (!list.length) { fuzzy.appendChild(el('p', 'search-count', L('لم نجد آية قريبة. أعد المحاولة واقرأ بصوت أوضح، أو اكتب كلمة منها.', 'No close ayah found. Try again a little louder, or type a word from it.'))); fuzzy.hidden = false; return; }
      var ol = el('ol', 'results');
      list.forEach(function (m) {
        var li = el('li'), b = el('button'); b.type = 'button';
        var sname = d.surahs[m.s - 1].name;
        b.appendChild(el('small', '', (EN ? sname + ' · ayah ' + m.a : 'سورة ' + sname + ' · الآية ' + ar(m.a))));
        var t = d.surahs[m.s - 1].verses[m.a - 1][0]; b.appendChild(el('span', '', t.length > 220 ? t.slice(0, 220) + '…' : t));
        b.addEventListener('click', function () { remember(text); var c = $('search-close'); if (c) c.click(); setTimeout(function () { location.hash = '#' + m.s + ':' + m.a; }, 30); });
        li.appendChild(b); ol.appendChild(li);
      });
      fuzzy.appendChild(ol); fuzzy.hidden = false;
      if (hint) hint.hidden = true; box.hidden = true;
    }, function () { toast(L('تعذّر تحميل نص القرآن', 'Could not load the Quran text')); });
  }

   
  var field = q.closest('.search-field') || q.parentNode;
  var mic = el('button', 'qs-mic'); mic.type = 'button'; mic.innerHTML = SVG.mic; mic.setAttribute('aria-label', L('بحث بالصوت', 'Voice search')); mic.title = L('بحث بالصوت', 'Voice search');
  field.appendChild(mic);
  var listen = el('div', 'qs-listen'); listen.hidden = true;
  listen.innerHTML = '<div class="qs-dot">' + SVG.mic + '</div><b></b><p></p>';
  var stopB = el('button', 'qs-stop'); stopB.type = 'button'; stopB.innerHTML = SVG.stop + '<span></span>'; stopB.lastChild.textContent = L('إيقاف', 'Stop');
  listen.appendChild(stopB);
  results.parentNode.insertBefore(listen, box);
  function setListen(title, sub, busy) { listen.querySelector('b').textContent = title; listen.querySelector('p').textContent = sub || ''; listen.classList.toggle('busy', !!busy); stopB.hidden = !!busy; }
  function toast(t) { setListen(t, '', true); listen.hidden = false; setTimeout(function () { if (!run) { listen.hidden = true; paintRecent(); } }, 2600); }
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var CAN_CAPTURE = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext));
  var health = null;
  function serverUp() {
    if (health) return health;
    health = new Promise(function (res) {
      var done = false, fin = function (v) { if (!done) { done = true; res(v); } };
      setTimeout(function () { fin(false); }, 2500);
      fetch('/islam/api/asr/health', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { fin(!!(j && j.ok)); }, function () { fin(false); });
    });
    health.then(function (ok) { if (!ok) setTimeout(function () { health = null; }, 60000); });
    return health;
  }
  function asrLib() {
    if (window.JawnaTasmeeAsr) return Promise.resolve(window.JawnaTasmeeAsr);
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = '/islam/tasmee/tasmee-asr.js?v=06465fa3608d'; s.async = true;
      s.onload = function () { window.JawnaTasmeeAsr ? res(window.JawnaTasmeeAsr) : rej(new Error('asr lib')); };
      s.onerror = function () { rej(new Error('asr lib')); };
      document.head.appendChild(s);
    });
  }
  

  var run = null;  
  function withMic(me, use) {
    var gum = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }), ctx = null;
    function off(s) { s.getTracks().forEach(function (t) { try { t.stop(); } catch (_) {} }); }
    me.stop = function (silent) { gum.then(off, function () {}); listen.hidden = true; if (!silent) paintRecent(); };
    return Promise.all([asrLib(), gum]).then(function (x) {
      if (run !== me) { off(x[1]); return; }
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      use(x[0], x[1], ctx);
      if (ctx.state !== 'running') { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); }
    }).catch(function (e) { gum.then(off, function () {}); if (ctx && ctx.state !== 'closed') ctx.close(); throw e; });
  }
  function stopListening(silent) {
    if (!run) return; var r = run; run = null;
    mic.classList.remove('on');
    try { r.stop(silent); } catch (_) {}
    if (silent) listen.hidden = true;
  }
  function micError(err) {
    var denied = err && (err.name === 'NotAllowedError' || err.name === 'SecurityError' || err === 'not-allowed' || err === 'service-not-allowed');
    toast(denied ? L('لم يُسمح بالميكروفون. فعّله من إعدادات المتصفح.', 'Microphone not allowed. Turn it on in browser settings.') : L('تعذّر تشغيل الميكروفون', 'Could not start the microphone'));
  }
  function finishText(text) {
    run = null; mic.classList.remove('on');
    text = String(text || '').replace(/\s+/g, ' ').trim();
    listen.hidden = true;
    if (!text) { toast(L('لم نسمع شيئًا. اقرأ جزءًا من الآية بصوت واضح.', 'We heard nothing. Recite part of the ayah clearly.')); return; }
    showMatches(text);
  }
  function viaServer(me) {
    return withMic(me, function (A, stream, ctx) {
      var rs = new A.Resampler(ctx.sampleRate), src = ctx.createMediaStreamSource(stream), sp = ctx.createScriptProcessor(4096, 1, 1), sink = ctx.createGain();
      sink.gain.value = 0; var parts = [], total = 0, t0 = Date.now(), voiced = 0, quiet = 0, ended = false, tmo = 0;
      function cleanup() { clearTimeout(tmo); try { sp.disconnect(); src.disconnect(); sink.disconnect(); } catch (_) {} stream.getTracks().forEach(function (t) { try { t.stop(); } catch (_) {} }); if (ctx.state !== 'closed') ctx.close(); }
      function send() {
        if (ended) return; ended = true; cleanup();
        if (run !== me) return;
        if (total < 16000 * 0.6 || !voiced) { finishText(''); return; }
        var pcm = new Int16Array(total), o = 0; parts.forEach(function (p) { pcm.set(p, o); o += p.length; });
        setListen(L('جارٍ التعرّف…', 'Recognizing…'), '', true);
        var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
        fetch('/islam/api/asr', { method: 'POST', headers: { 'Content-Type': 'audio/wav' }, body: A.encodeWav(pcm, A.RATE), signal: ctl ? ctl.signal : undefined, cache: 'no-store' })
          .then(function (r) { clearTimeout(tm); if (!r.ok) throw new Error('asr ' + r.status); return r.json(); })
          .then(function (j) { if (run === me) finishText((j.words || []).filter(function (w) { return w.p == null || w.p >= 0.4; }).map(function (w) { return w.w; }).join(' ') || j.text || ''); },
            function () { clearTimeout(tm); health = null; if (run !== me) return; run = null; mic.classList.remove('on'); if (SR) { start(true); } else toast(L('خدمة التعرّف غير متاحة الآن', 'The recognizer is not available right now')); });
      }
      sp.onaudioprocess = function (e) {
        if (ended) return;
        var f = e.inputBuffer.getChannelData(0), sum = 0; for (var i = 0; i < f.length; i++) sum += f[i] * f[i];
        var rms = Math.sqrt(sum / f.length), ms = 1000 * f.length / ctx.sampleRate;
        var out = rs.push(new Float32Array(f)); if (out && out.length) { parts.push(out); total += out.length; }
        if (rms > 0.02) { voiced += ms; quiet = 0; } else if (voiced > 300) quiet += ms;
        if ((voiced > 600 && quiet > 1500) || Date.now() - t0 > 12000) send();
      };
      src.connect(sp); sp.connect(sink); sink.connect(ctx.destination);
      tmo = setTimeout(send, 14000);  
      me.stop = function (silent) { if (silent) { ended = true; cleanup(); } else { run = me; send(); } };
      mic.classList.add('on');
      setListen(L('أستمع…', 'Listening…'), L('اقرأ جزءًا من الآية التي تبحث عنها', 'Recite part of the ayah you are looking for'));
      listen.hidden = false; box.hidden = true; fuzzy.hidden = true; if (hint) hint.hidden = true;
    });
  }
  

  var tlP = null;
  function phoneLib() {
    if (window.JawnaTilawa) return Promise.resolve(true);
    window.JawnaTilawaLazy = true;
    return tlP || (tlP = new Promise(function (res) { var s = document.createElement('script'); s.src = '/islam/tasmee/tasmee-tilawa.js?v=9e1db871ed73'; s.async = true; s.onload = function () { res(!!window.JawnaTilawa); }; s.onerror = function () { tlP = null; res(false); }; document.head.appendChild(s); }));
  }
  function phoneUp() { return !CAN_CAPTURE ? Promise.resolve(false) : phoneLib().then(function (ok) { var T = window.JawnaTilawa; return !!(ok && T.usable() && (T.have() || !SR)); }); }
  function showPlaces(list) {
    run = null; mic.classList.remove('on'); listen.hidden = true;
    getQuran().then(function (d) {
      q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); fuzzy.textContent = '';
      var head = el('div', 'qs-head'); head.appendChild(el('span', '', L('أقرب الآيات لما سمعناه', 'Closest ayahs to what we heard'))); fuzzy.appendChild(head);
      var ol = el('ol', 'results');
      list.forEach(function (m) {
        var li = el('li'), b = el('button'), sname = d.surahs[m.s - 1].name, t = d.surahs[m.s - 1].verses[m.a - 1][0]; b.type = 'button';
        b.appendChild(el('small', '', (EN ? sname + ' · ayah ' + m.a : 'سورة ' + sname + ' · الآية ' + ar(m.a)))); b.appendChild(el('span', '', t.length > 220 ? t.slice(0, 220) + '…' : t));
        b.addEventListener('click', function () { var c = $('search-close'); if (c) c.click(); setTimeout(function () { location.hash = '#' + m.s + ':' + m.a; }, 30); });
        li.appendChild(b); ol.appendChild(li);
      });
      fuzzy.appendChild(ol); fuzzy.hidden = false; if (hint) hint.hidden = true; box.hidden = true;
    }, function () { toast(L('تعذّر تحميل نص القرآن', 'Could not load the Quran text')); });
  }
  function viaPhone(me) {
    var T = window.JawnaTilawa;
    return withMic(me, function (A, stream, ctx) {
      var rs = new A.Resampler(ctx.sampleRate), src = ctx.createMediaStreamSource(stream), sp = ctx.createScriptProcessor(4096, 1, 1), sink = ctx.createGain();
      sink.gain.value = 0; var found = [], ended = false, closing = false, ready = T.ready(), t0 = Date.now(), voiced = 0, quiet = 0, first = false, pr = 0, prAt = Date.now(), tmo = 0;
       
      function tick() {
        if (ended || closing) return;
        if (ready) { if (Date.now() - t0 > 16000) close(); return; }
        var p = T.info().progress; if (p !== pr) { pr = p; prAt = Date.now(); }
        if (Date.now() - prAt > 45000) { on(null); T.end(on); }
      }
      function mics() { try { sp.disconnect(); src.disconnect(); sink.disconnect(); } catch (_) {} stream.getTracks().forEach(function (t) { try { t.stop(); } catch (_) {} }); if (ctx.state !== 'closed') ctx.close(); }
      function finish() { if (ended) return; ended = true; clearInterval(tmo); mics(); T.end(on); if (run !== me) return; if (found.length) showPlaces(found); else finishText(''); }
      function close() { if (ended || closing) return; closing = true; mics(); if (ready || !first) busy(); var p = T.settle(Math.min(12000, 3000 + T.lag() * 1.5), on); function end() { if (ready) finish(); else if (!ended) { on(null); T.end(on); } } if (p) p.then(end, end); else end(); }
      function on(e) {
        if (ended) return;
        if (!e) { if (found.length) { finish(); return; } ended = true; clearInterval(tmo); mics(); if (run !== me) return; run = null; mic.classList.remove('on'); if (SR) viaBrowser(me); else toast(L('خدمة التعرّف غير متاحة الآن', 'The recognizer is not available right now')); return; }
        var o = e.observed || []; if (!o.length) return;
        found = []; o.slice(0, 6).forEach(function (h) { var w = (h.span && h.span.start) || h.word; if (!found.some(function (m) { return m.s === w.surah && m.a === w.ayah; })) found.push({ s: w.surah, a: w.ayah }); });
        var a = o[0].span && o[0].span.start, z = o[0].word, n = a ? (a.ayah === z.ayah ? z.word - a.word + 1 : 4) : 1;
        if (e.state === 'locked' && n >= 4 && o[0].confidence >= 0.3) finish();  
      }
      on.state = function (name, i) {
        if (ended || run !== me) return;
        if (name === 'loading' && i.first) { first = true; setListen(L('تنزيل مدقّق التلاوة مرة واحدة', 'One-time download') + ' ' + Math.min(99, Math.round((i.progress || 0) * 100)) + '%', ''); }
        else if (name === 'on') { ready = true; t0 = Date.now(); if (closing) busy(); else hint2(); }
      };
      function busy() { setListen(L('جارٍ التعرّف…', 'Recognizing…'), '', true); }
      function hint2() { setListen(L('أستمع…', 'Listening…'), L('اقرأ جزءًا من الآية التي تبحث عنها', 'Recite part of the ayah you are looking for')); }
      sp.onaudioprocess = function (e) {
        if (ended || closing) return;
        var f = e.inputBuffer.getChannelData(0), sum = 0; for (var i = 0; i < f.length; i++) sum += f[i] * f[i];
        var rms = Math.sqrt(sum / f.length), ms = 1000 * f.length / ctx.sampleRate, out = rs.push(new Float32Array(f)); if (out && out.length) T.push(out);
        if (rms > 0.02) { voiced += ms; quiet = 0; } else if (voiced > 300) quiet += ms;
        if ((voiced > 600 && quiet > 1800) || (ready && Date.now() - t0 > 15000)) close();  
      };
      src.connect(sp); sp.connect(sink); sink.connect(ctx.destination);
      tmo = setInterval(tick, 1000);
      me.stop = function (silent) {
        if (!silent && !closing && (ready || voiced > 300)) { run = me; mic.classList.add('on'); close(); return; }
        if (!silent && closing && ready) { run = me; mic.classList.add('on'); return; }  
        ended = true; clearInterval(tmo); mics(); T.end(on); listen.hidden = true; if (!silent) paintRecent();  
      };
      mic.classList.add('on'); hint2(); listen.hidden = false; box.hidden = true; fuzzy.hidden = true; if (hint) hint.hidden = true;
      if (!T.free(on)) on(null);
    });
  }
  function viaBrowser(me) {
    run = me;
    var r = new SR(), finalText = '', interim = '', ended = false, tmo = null;
    r.lang = 'ar-SA'; r.continuous = false; r.interimResults = true; r.maxAlternatives = 1;
    r.onresult = function (e) {
      interim = '';
      for (var i = e.resultIndex; i < e.results.length; i++) { var t = e.results[i][0] ? e.results[i][0].transcript : ''; if (e.results[i].isFinal) finalText += ' ' + t; else interim += ' ' + t; }
      var shown = (finalText + ' ' + interim).trim(); if (shown) setListen(L('أستمع…', 'Listening…'), shown);
    };
    r.onerror = function (e) { if (ended) return; ended = true; clearTimeout(tmo); if (run !== me) return; run = null; mic.classList.remove('on'); if (e.error === 'no-speech' || e.error === 'aborted') finishText(''); else micError(e.error); };
    r.onend = function () { if (ended) return; ended = true; clearTimeout(tmo); if (run === me) finishText((finalText + ' ' + interim).trim()); };
    me.stop = function (silent) { if (silent) { ended = true; clearTimeout(tmo); try { r.abort(); } catch (_) {} } else { run = me; try { r.stop(); } catch (_) {} } };
    try { r.start(); } catch (e) { run = null; mic.classList.remove('on'); micError(e); return; }
    tmo = setTimeout(function () { try { r.stop(); } catch (_) {} }, 12000);
    mic.classList.add('on');
    setListen(L('أستمع…', 'Listening…'), L('اقرأ جزءًا من الآية التي تبحث عنها', 'Recite part of the ayah you are looking for'));
    listen.hidden = false; box.hidden = true; fuzzy.hidden = true; if (hint) hint.hidden = true;
  }
  function start(browserOnly, at) {
    if (!window.isSecureContext) { toast(L('الميكروفون يحتاج اتصالًا آمنًا (https)', 'The microphone needs a secure (https) page')); return; }
    var hz = $('hz-live'); if (hz && !hz.hidden) hz.click();  
    getQuran();
    var me = run = { at: at || performance.now(), stop: function (silent) { listen.hidden = true; if (!silent) paintRecent(); } }; mic.classList.add('on');
    function lost(e) { if (run !== me) return; run = null; mic.classList.remove('on'); if (SR && !(e && e.name === 'NotAllowedError')) viaBrowser(me); else micError(e); }
    (browserOnly || !CAN_CAPTURE ? Promise.resolve(false) : serverUp()).then(function (up) {
      if (run !== me) return;
      if (up) { viaServer(me).catch(lost); return; }
      (browserOnly ? Promise.resolve(false) : phoneUp()).then(function (phone) {
        if (run !== me) return;
        if (phone) { viaPhone(me).catch(lost); return; }
        if (SR) { viaBrowser(me); return; }
        run = null; mic.classList.remove('on');
        toast(L('البحث بالصوت غير مدعوم في هذا المتصفح', 'Voice search is not supported in this browser'));
      });
    });
  }
  mic.addEventListener('click', function (e) { if (run) { if (e.timeStamp - run.at > 700) stopListening(false); return; }   q.blur(); start(false, e.timeStamp); });
  stopB.addEventListener('click', function () { stopListening(false); });
  paintRecent();
  window.JawnaQuranSearchPlus = { match: showMatches, recent: recent };
})();
