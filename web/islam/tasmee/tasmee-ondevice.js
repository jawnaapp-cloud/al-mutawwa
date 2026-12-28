

(function () {
  'use strict';
  var DIGITS = '٠١٢٣٤٥٦٧٨٩';
  var EN = false; try { EN = !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() !== 'ar'); } catch (_) {}  
  function L(a, e) { return EN ? e : a; }
  function ar(n) { return EN ? String(n) : String(n).replace(/\d/g, function (d) { return DIGITS[d]; }); }
  function plugin() {
    var C = window.Capacitor;
    try {
      if (!C || !C.isNativePlatform || !C.isNativePlatform()) return null;
       
      if (!C.isPluginAvailable || !C.isPluginAvailable('FawzAsr')) return null;
      var Ps = C.Plugins || (C.Plugins = {});
      if (!Ps.FawzAsr && typeof C.registerPlugin === 'function') Ps.FawzAsr = C.registerPlugin('FawzAsr');
      return Ps.FawzAsr || null;
    } catch (_) { return null; }
  }
  var P = plugin();
  var st = { available: false, installed: false, downloading: false, done: 0, total: 0, size: 0, error: '', fails: 0, off: false };
  var listeners = [], inflight = 0, lastMs = 0, initP = null, wasReady = false;
  function ready() { return !!(P && st.available && st.installed && !st.off); }
  function changed() {
    var r = ready();
    listeners.forEach(function (fn) { try { fn(st); } catch (_) {} });
    if (r !== wasReady) { wasReady = r; try { window.dispatchEvent(new Event('jawna-ondevice-asr')); } catch (_) {} }
    paint();
  }
  function apply(s) {
    if (!s) return;
    st.available = !!s.available; st.installed = !!s.installed; st.downloading = !!s.downloading;
    if (s.model && s.model.size) st.size = +s.model.size;
    if (s.downloading) { st.done = +s.done || 0; st.total = +s.total || st.size; }
  }
  function init() {
    if (initP) return initP;
    if (!P) { initP = Promise.resolve(st); return initP; }
    initP = Promise.race([
      P.isAvailable().then(function (s) { apply(s); wasReady = ready(); return st; }, function () { return st; }),
      new Promise(function (res) { setTimeout(function () { res(st); }, 2500); })
    ]);
    try {
      P.addListener('modelProgress', function (e) {
        if (!e) return;
        if (e.state === 'running') { st.downloading = true; st.done = +e.done || 0; st.total = +e.total || st.size; st.error = ''; }
        else if (e.state === 'done') { st.downloading = false; st.installed = true; st.error = ''; st.fails = 0; st.off = false; }
        else if (e.state === 'cancelled') { st.downloading = false; }
        else if (e.state === 'error') { st.downloading = false; st.error = e.error || 'error'; }
        changed();
      });
    } catch (_) {}
    return initP;
  }

   
  function b64(bytes) {
    var s = '', CH = 0x8000;
    for (var i = 0; i < bytes.length; i += CH) s += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    return btoa(s);
  }
  function transcribe(pcm, prompt, opt) {
    opt = opt || {};
    if (!ready()) return Promise.reject(new Error('not ready'));
     
    if (opt.preview && (inflight > 0 || lastMs > 2200)) return Promise.resolve({ text: '', words: [], ms: 0, device: 'skip', duration: 0 });
    var ASR = window.JawnaTasmeeAsr;
    var wav = ASR.encodeWav(pcm, ASR.RATE);
    inflight++;
    var t0 = Date.now();
    return P.transcribe({ wav: b64(wav), prompt: prompt || '', fast: !!opt.preview }).then(function (res) {
      inflight--;
      if (opt.preview) lastMs = Date.now() - t0;
      st.fails = 0;
      return res;
    }, function (e) {
      inflight--;
      var code = e && (e.code || (e.data && e.data.code));
      if (code !== 'CANCELLED') {
         
        if (++st.fails >= 2) { st.off = true; changed(); }
      }
      throw e;
    });
  }

   
  var row = null;
  function mb(bytes) { return ar(Math.max(1, Math.round(bytes / 1e6))); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function mount() {
    if (row || !P || !st.available) return;
    var after = document.getElementById('row-precise');
    if (!after || !after.parentNode) return;
    var css = el('style');
    css.textContent = '#row-ondevice .od-act{display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex:none}' +
      '#row-ondevice .od-btn{--h:34px;min-height:34px;padding:0 14px;font-size:var(--j-fs-subhead,15px)}' +
      '#row-ondevice .od-bar{width:100%;height:4px;margin-top:6px;border-radius:2px;background:var(--j-fill-3,rgba(120,120,128,.16));overflow:hidden}' +
      '#row-ondevice .od-bar>i{display:block;height:100%;width:0;background:var(--j-tint,#0d4a37);transition:width .25s}' +
      '#row-ondevice .od-sub.err{color:var(--j-c-red,#ff3b30)}';
    document.head.appendChild(css);
    row = el('li', 'row'); row.id = 'row-ondevice';
    var r = el('div', 'j-row');
    var ic = el('span', 'j-row__icon'); ic.style.setProperty('--c', 'var(--j-c-green)');
    ic.innerHTML = '<svg class="ji" aria-hidden="true" viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M12 7.5v6M9.5 11l2.5 2.5 2.5-2.5M10 18h4"/></svg>';
    var body = el('span', 'j-row__body');
    body.appendChild(el('span', 'j-row__title', 'التسميع على جهازك'));
    var sub = el('span', 'j-row__sub od-sub'); body.appendChild(sub);
    var bar = el('span', 'od-bar'); bar.appendChild(el('i')); bar.hidden = true; body.appendChild(bar);
    var act = el('span', 'od-act');
    var btn = el('button', 'j-btn od-btn'); btn.type = 'button'; act.appendChild(btn);
    r.appendChild(ic); r.appendChild(body); r.appendChild(act); row.appendChild(r);
    after.parentNode.insertBefore(row, after.nextSibling);
    btn.addEventListener('click', function () {
      if (st.downloading) { cancel(); return; }
      if (st.installed) {
        var q = L('حذف نموذج التعرّف من جهازك؟', 'Delete the recogniser from your phone?'), qt = L('يمكنك تنزيله مرة أخرى في أي وقت.', 'You can download it again any time.');
        if (window.JawnaUI && JawnaUI.confirm) JawnaUI.confirm({ title: q, text: qt, ok: L('حذف', 'Delete'), cancel: L('إلغاء', 'Cancel'), destructive: true }).then(function (ok) { if (ok) remove(); });
        else if (window.confirm(q + '\n' + qt)) remove();
        return;
      }
      download();
    });
    row._sub = sub; row._bar = bar; row._btn = btn;
    paint();
  }
  function paint() {
    if (!row) { if (st.available) mount(); return; }
    var sub = row._sub, bar = row._bar, btn = row._btn, size = st.size || st.total;
    sub.classList.remove('err');
    row.hidden = !!(st.installed && !st.off && !st.downloading && !st.error);  
    bar.hidden = !st.downloading;
    btn.classList.toggle('j-btn--primary', !st.installed && !st.downloading);
    if (st.downloading) {
      var pct = st.total ? Math.min(100, Math.round(100 * st.done / st.total)) : 0;
      bar.firstChild.style.width = pct + '%';
      sub.textContent = L('جارٍ التنزيل… ' + mb(st.done) + ' من ' + mb(st.total || size) + ' ميغابايت', 'Downloading… ' + mb(st.done) + ' of ' + mb(st.total || size) + ' MB');
      btn.textContent = L('إلغاء', 'Cancel');
    } else if (st.installed && st.off) {
      sub.textContent = L('تعذّر تشغيل النموذج الآن، نستخدم خدمة التعرّف عبر الإنترنت.', 'The phone model can’t run right now; using the online check.');
      btn.textContent = L('حذف', 'Delete');
    } else if (st.installed) {
      sub.textContent = L('النموذج على جهازك (' + mb(size) + ' ميغابايت). يعمل التسميع بدون إنترنت ولا يُرسل صوتك.', 'On your phone (' + mb(size) + ' MB). Works offline; your voice stays on the phone.');
      btn.textContent = L('حذف', 'Delete');
    } else if (st.error) {
      sub.textContent = L('تعذّر التنزيل. تحقق من الاتصال ثم أعد المحاولة.', 'Download failed. Check your connection and try again.');
      sub.classList.add('err');
      btn.textContent = L('إعادة', 'Retry');
    } else {
      sub.textContent = L('نزّل نموذج التعرّف مرة واحدة (' + mb(size) + ' ميغابايت) ليعمل التسميع بدون إنترنت ويبقى صوتك على جهازك. يُفضّل استخدام Wi-Fi.', 'Download once (' + mb(size) + ' MB) to check recitation offline and keep your voice on the phone. Wi-Fi is best.');
      btn.textContent = L('تنزيل', 'Download');
    }
    btn.setAttribute('aria-label', btn.textContent + ' ' + L('نموذج التعرّف', 'recogniser'));
     
    var note = document.querySelector('#row-precise .j-row__sub');
    if (note) {
      if (!note.dataset.odNet) note.dataset.odNet = note.textContent;
      note.textContent = ready() ? L('كشف أخطاء التشكيل قريبًا. التعرّف الحالي يتابع الكلمات فقط.', 'Vowel mistakes coming soon; the check follows words only for now.') : note.dataset.odNet;
    }
  }
  function download() {
    if (!P || st.downloading) return;
    st.downloading = true; st.error = ''; st.done = 0; st.total = st.size; changed();
    P.ensureModel({}).then(function (r) {
      st.downloading = false; st.installed = true; st.off = false; st.fails = 0; st.error = '';
      if (r && r.bytes) st.size = +r.bytes;
      changed();
    }, function (e) {
      st.downloading = false;
      var code = e && (e.code || (e.data && e.data.code));
      st.error = code === 'CANCELLED' ? '' : (code === 'NO_SPACE' ? 'space' : 'error');
      changed();
      if (code === 'NO_SPACE' && row) { row._sub.textContent = L('لا توجد مساحة كافية على جهازك لتنزيل النموذج.', 'Not enough space on your phone for the download.'); row._sub.classList.add('err'); }
    });
  }
  function cancel() { if (P) P.cancelDownload().catch(function () {}); }
  function remove() {
    if (!P) return;
    P.deleteModel().then(function () { st.installed = false; st.off = false; st.fails = 0; changed(); }, function () {});
  }
   
  window.addEventListener('pagehide', function () { if (P && st.installed) { try { P.unload(); } catch (_) {} } });

  window.JawnaTasmeeOnDevice = {
    init: init, ready: ready, transcribe: transcribe, download: download, cancel: cancel, remove: remove,
    status: function () { return st; },
    onChange: function (fn) { listeners.push(fn); }
  };
  if (P) {
    var go = function () { init().then(function () { paint(); }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
})();
