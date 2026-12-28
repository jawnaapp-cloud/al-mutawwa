

(function () {
  'use strict';
  var F = window.JawnaTasmeeFast;
  var ORT_BASE = '/islam/tasmee/ort/';
  var ORT_JS = ORT_BASE + 'ort.wasm.min.js?v=b8a78c408c40da65fdc8ba0846f7b2948e92a4c6d6b23cc8e4165e428ad95443';
  var ORT_PATHS = { mjs: ORT_BASE + 'ort-wasm-simd-threaded.mjs?v=30ed0b5cd1182ede931fea448afb567d4dc705ec957af09f108a2be5f770dac3', wasm: ORT_BASE + 'ort-wasm-simd-threaded.wasm?v=4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d' };
  var MODEL_URL = ORT_BASE + 'fawz-ctc-v1.onnx?v=58de6db034bb4f6516b3bc1c68e7a0ac4e77abffe603a550ee87b39dcd0c7ac6';
  var WIN = 400;             
  var FINAL_WIN = 1000;      
  var HOP = 120;             
  var MAX_STEP = 450;        
  var st = { backend: '', ready: false, initP: null, model:'quran-asr-tiny-int8', error:'', lastStepMs:0 };

  function plugin() {
    var C = window.Capacitor;
    try {
      if (!C || !C.isNativePlatform || !C.isNativePlatform() || !C.isPluginAvailable || !C.isPluginAvailable('FawzCtc')) return null;
      var Ps = C.Plugins || (C.Plugins = {});
      if (!Ps.FawzCtc && typeof C.registerPlugin === 'function') Ps.FawzCtc = C.registerPlugin('FawzCtc');
      return Ps.FawzCtc || null;
    } catch (_) { return null; }
  }
  var P = plugin();

  function loadScript(src) {
    return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.async = true; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  function b64(f32) {
    var u = new Uint8Array(f32.buffer, f32.byteOffset, f32.byteLength), s = '', CH = 0x8000;
    for (var i = 0; i < u.length; i += CH) s += String.fromCharCode.apply(null, u.subarray(i, i + CH));
    return btoa(s);
  }
  function testWave() { var w = new Float32Array(16000 * 3); for (var i = 0; i < w.length; i++) w[i] = Math.sin(i / 7) * 0.05 * Math.sin(i / 4000); return w; }

  function initNative() {
    return P.isAvailable().then(function (r) {
      if (!r || !r.available) { st.error=r&&r.reason||'native model unavailable';return false;}
      var f = new F.Frames(4); f.push(testWave());
      return P.reset().then(function () { return P.step({ frames: b64(f.slice(0, f.nf)), at: 0, from: 0 }); })
        .then(function () { return P.reset(); }).then(function () { st.backend = 'native'; st.error=''; return true; }, function(e) {st.error=String(e&&e.message||e); return false; });
    }, function () { return false; });
  }
  function wasmOk() {
    try { return typeof WebAssembly === 'object' && WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (_) { return false; }
  }
  

  var HAVE_KEY = 'fawz-ctc-have';
  function netOk() {
    try { if (localStorage.getItem(HAVE_KEY) === MODEL_URL) return true; } catch (_) {}
    var c = navigator.connection;
    if (!c) return true;
    if (c.saveData) return false;
    return c.type !== 'cellular';
  }
  function initWasm() {
    if (!wasmOk() || (navigator.deviceMemory && navigator.deviceMemory < 3)) return Promise.resolve(false);
    var ortP = window.ort ? Promise.resolve() : loadScript(ORT_JS);
    return ortP.then(function () {
      var ort = window.ort;
      ort.env.wasm.wasmPaths = ORT_PATHS;
      ort.env.wasm.numThreads = 1;
      ort.env.wasm.proxy = true;           
      return fetch(MODEL_URL, { cache: 'force-cache' }).then(function (r) { if (!r.ok) throw new Error('model ' + r.status); return r.arrayBuffer(); })
        .then(function (buf) { try { localStorage.setItem(HAVE_KEY, MODEL_URL); } catch (_) {} return F.load(ort, new Uint8Array(buf)); });
    }).then(function () {
      var f = new F.Frames(4); f.push(testWave());
      var t0 = performance.now();
      return F.runWasm(f.slice(0, f.nf).slice(), f.nf, 0).then(function () {
        t0 = performance.now();
        return F.runWasm(f.slice(0, f.nf).slice(), f.nf, 0);
      }).then(function () {
        var ms = performance.now() - t0;
        st.wasmMs = ms;
        if (ms > MAX_STEP) return false;
        st.backend = 'wasm'; return true;
      });
    }).catch(function () { return false; });
  }
  function init(o) {
    if (st.initP) return st.initP;
    if (!F) return (st.initP = Promise.resolve(false));
    if (o && o.preload && !P && !netOk()) { st.error = 'wait-wifi'; return Promise.resolve(false); }    
    st.initP = (P ? initNative() : Promise.resolve(false)).then(function (ok) { return ok || initWasm(); })
      .then(function (ok) { st.ready = !!ok; return st.ready; });
    return st.initP.then(function(ok){
      var row=document.getElementById('fawz-asr-debug');
      if(!row){row=document.createElement('small');row.id='fawz-asr-debug';row.setAttribute('data-no-i18n','');row.style.cssText='display:block;padding:6px 16px;font:11px ui-monospace;direction:ltr;overflow-wrap:anywhere';var host=document.querySelector('main');if(host)host.appendChild(row);}
      row.textContent='ASR: '+(st.backend==='native'?'FawzCtc on-device':st.backend||'unavailable')+' · '+st.model+(st.error?' · '+st.error:'');
      return ok;
    });
  }

  function begin(o) {
    var fr = new F.Frames(90), tr = new F.Tracker(o.expected, o.pos()), sent = 0, epoch = 0, busy = false, stopped = false, timer = null, lastStep = 0;
    var energy = [], blockAcc = 0, blockN = 0, base = 0;    
    function pauseNow() {
      if (energy.length < 15) return false;
      var last = energy.slice(-12), m = 0; for (var i = 0; i < last.length; i++) m += last[i]; m /= last.length;
      var s = energy.slice().sort(function (a, b) { return a - b; }), p95 = s[Math.floor(s.length * 0.95)] || 0;
      return p95 > 0.004 && m < 0.08 * p95;
    }
    function decode(from, to) {
      if (st.backend === 'native') {
        var at = Math.min(sent, to), frames = fr.slice(at, to);
        return P.step({ frames: b64(frames), at: at, from: from }).then(function (r) {
          sent = to; st.lastStepMs=r.ms||0; st.error='';
          var ws = r.words || [];
          if (r.lp && r.lpLen && r.lpV) {    
            try {
              var bin = atob(r.lp), q = new Int16Array(r.lpLen * r.lpV), d = new Float32Array(q.length);
              for (var k = 0; k < q.length; k++) { var u = bin.charCodeAt(2 * k) | (bin.charCodeAt(2 * k + 1) << 8); d[k] = (u > 32767 ? u - 65536 : u) / 500; }
              ws.lp = { d: d, len: r.lpLen, V: r.lpV, from: from };
            } catch (_) {}
          }
          return ws;
        });
      }
      return F.runWasm(fr.slice(from, to).slice(), to - from, from);
    }
    function step(final) {
      if (stopped || (busy && !final)) return Promise.resolve();
      var to = fr.nf;
      if (!final && to - Math.max(0, to - WIN) < 25) return Promise.resolve();
      busy = true; lastStep = Date.now();
      var from = Math.max(0, to - (final ? FINAL_WIN : WIN)), now = to / 100, pause = pauseNow();
      var cur = o.pos();
      if (cur !== tr.i) { tr = new F.Tracker(o.expected, cur); }           
      var ep = epoch;
      return decode(from, to).then(function (ws) {
        busy = false;
        if (stopped || ep !== epoch) return;
        var words = ws.map(function (x) { return { w: x.w, t0: x.f0 / 100, t1: x.f1 / 100 }; });
        if (ws.lp) words.lp = ws.lp;
        var marks = tr.feed(words, now, pause, !!final);
        if (marks.length) o.onMarks(marks);
        if (o.pos() !== tr.i) tr = new F.Tracker(o.expected, o.pos());     
        o.onTent(tr.tent);
      }, function(e) { busy = false;st.error=String(e&&e.message||e); });
    }
    function loop() { if (stopped) return; var wait = Math.max(0, HOP - (Date.now() - lastStep)); timer = setTimeout(function () { step().then(loop); }, busy ? HOP : wait); }
    loop();
    return {
      push: function (pcm) {
        if (stopped) return;
        if (fr.nf > 5000) {                
          var d = fr.rebase(1000); tr.shift(d / 100); sent = 0; epoch++;    
          if (st.backend === 'native') P.reset();
        }
        fr.push(pcm);
        var sc = pcm instanceof Int16Array ? 1 / 32768 : 1;
        for (var i = 0; i < pcm.length; i++) { var v = pcm[i] * sc; blockAcc += v * v; if (++blockN === 320) { energy.push(Math.sqrt(blockAcc / 320)); if (energy.length > 300) energy.shift(); blockAcc = 0; blockN = 0; } }
      },
      pause: function () { return step(true); },
      stop: function () { stopped = true; clearTimeout(timer); if (st.backend === 'native') { try { P.reset(); } catch (_) {} } }
    };
  }

  window.JawnaTasmeeStream = {
    init: init, begin: begin,
    ready: function () { return st.ready; },
    backend: function () { return st.ready ? st.backend : ''; },
    stats: function () { return { backend: st.backend, model:st.model, plugin:!!P, error:st.error, lastStepMs:st.lastStepMs, wasmMs: st.wasmMs }; },
    letters: function (text) { return F.normalize(text).join(''); }
  };
})();
