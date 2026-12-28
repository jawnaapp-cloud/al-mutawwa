

(function () {
  'use strict';
   
  var FN = window.FawzNative, ORIGIN = FN && FN.remote && location.origin !== FN.remote ? FN.remote : location.origin;
  var BASE = ORIGIN + '/islam/tasmee/tilawa/', LS = 'fawz.tilawa.', DAY = 864e5;
  var KEEP = 240000;  
   
   
  var MODE = (function () {
    var m = '';
    try { m = (new URLSearchParams(location.search).get('engine') || '').toLowerCase(); } catch (_) {}
    if (m === 'tilawa' || m === 'ours' || m === 'both') { try { sessionStorage.setItem(LS + 'engine', m); } catch (_) {} }
    else { try { m = sessionStorage.getItem(LS + 'engine') || ''; } catch (_) {} }
    return m === 'tilawa' || m === 'ours' ? m : 'both';
  })();
  var badge = null;
  function paintBadge() {
    if (MODE === 'both' && !/[?&]engine=/.test(location.search)) return;
    if (!badge) {
      badge = document.createElement('div');
      badge.setAttribute('dir', 'ltr');
      badge.style.cssText = 'position:fixed;left:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 4px);z-index:2147483000;font:600 11px/1.2 system-ui,-apple-system,sans-serif;padding:4px 8px;border-radius:10px;background:rgba(0,0,0,.72);color:#fff;pointer-events:none';
      (document.body || document.documentElement).appendChild(badge);
    }
    var t = MODE === 'ours' ? 'Engine: ours only' : (MODE === 'tilawa' ? 'Engine: Tilawa only' : 'Engine: both');
    if (MODE !== 'ours') {
      t += ' · ' + (st.tier || 'lite') + ' · ' + (st.state === 'ready' ? 'ready' : st.state === 'loading' ? 'downloading ' + Math.round(st.progress * 100) + '%' : st.state === 'idle' ? 'starting' : st.state + (st.error ? ' (' + st.error.slice(0, 60) + ')' : ''));
      if (st.version) t += ' · v' + st.version;
      var b = cur || (last.pushed ? last : null);
      if (b && b.words) t += (cur ? ' · listening' : ' · last') + ' · heard ' + (Math.round((b.pushed || 0) / 1600) / 10) + ' s audio · word ' + (b.at || 0) + '/' + b.words.length + ' · ' + (b.n || 0) + ' marks';  
    }
    badge.textContent = t;
  }
  var last = { n: 0, ev: 0 }, man = null, T = null, loadP = null, asked = false, cur = null, st = { state: 'idle', version: null, tier: null, progress: 0, first: false, error: '' };
  function lsGet(k) { try { return localStorage.getItem(LS + k); } catch (_) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(LS + k); else localStorage.setItem(LS + k, v); } catch (_) {} }

   
   
  function boots(v) { var b = String(lsGet('boot') || '').split('|'); return b[0] === v && Date.now() - b[2] < 7 * DAY ? +b[1] || 0 : 0; }
  function capable() {
    try {
      if (typeof WebAssembly !== 'object' || !window.crypto || !crypto.subtle || !('caches' in window)) return false;
      if (navigator.deviceMemory && navigator.deviceMemory < 2) return false;
      return boots(String(lsGet('boot') || '').split('|')[0]) < 3;
    } catch (_) { return false; }
  }
   
  function usable() { return MODE !== 'ours' && st.state !== 'broken' && capable() && (MODE === 'tilawa' || !tooSlow()); }
   
  function tooSlow() { var b = String(lsGet('mslow') || '').split('|'); return +b[0] >= 2 && Date.now() - b[1] < 30 * DAY; }
  function have() { return !!T || !!lsGet('have'); }
   
  function netOk(v) {
    if (lsGet('have') === v) return true;
    var c = navigator.connection;
    if (!c) return true;
    if (c.saveData) return false;
    return c.type !== 'cellular';
  }
  function manifest() {
    var cached = null;
    try { cached = JSON.parse(lsGet('man') || 'null'); } catch (_) {}
    if (cached && cached.at && Date.now() - cached.at < DAY) return Promise.resolve(cached.m);
    return fetch(BASE + 'manifest.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('manifest ' + r.status); return r.json(); })
      .then(function (m) { if (!m || !m.versions || !m.current) throw new Error('bad manifest'); lsSet('man', JSON.stringify({ at: Date.now(), m: m })); return m; })
      .catch(function (e) { if (cached) return cached.m; throw e; });
  }
   
  function pronOn(m) { var i = m && m.versions && m.versions[m.current]; return !!(i && i.pron) && !lsGet('noteslow'); }
   
  function href(info, f) { var h = info.files && info.files[f]; return ORIGIN + info.dir + f + (h ? '?v=' + h : ''); }
  function tell(name) { var c = cur; if (c && c.o.state) try { c.o.state(name, { progress: st.progress, first: st.first, mb: st.mb, stall: !!(NET && NET.stall), again: !!(NET && NET.again) }); } catch (_) {} }
  

  var NET = null, ofetch = null, STALL_MS = 8000;
  function netWait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function wfetch(u, init) {
    var url = typeof u === 'string' ? u : u instanceof URL ? u.href : null;
    if (!NET || !url || url.indexOf(NET.pre) !== 0 || (init && init.method && init.method !== 'GET') || typeof ReadableStream !== 'function' || typeof AbortController !== 'function') return ofetch.apply(window, arguments);
    return counted(NET, url, init && init.signal);
  }
  function netOn(pre) {
    if (NET) return;
    NET = { pre: pre, got: 0, at: Date.now(), open: 0, any: false, list: [], stall: false, kick: 0, again: false };
    if (window.fetch !== wfetch) { ofetch = window.fetch; window.fetch = wfetch; }
    NET.iv = setInterval(watch, 1000);
  }
  function netOff() { if (!NET) return; clearInterval(NET.iv); NET = null; if (window.fetch === wfetch) window.fetch = ofetch; }
  function watch() {
    var N = NET; if (!N || st.state !== 'loading') return;
    var idle = Date.now() - N.at;
    if (idle > STALL_MS && (N.open > 0 || !N.any)) {
      if (!N.stall) { N.stall = true; tell('stall'); }
      if (Date.now() - N.kick > 15000) netKick(false);
    } else if (N.stall && idle < STALL_MS) { N.stall = false; tell('loading'); }
  }
   
  function netKick(person) {
    var N = NET; if (!N) return false;
    N.kick = Date.now();
    N.list.forEach(function (e) { if (!e.done) { if (person) e.tries = 0; try { e.ac.abort(); } catch (_) {} } });
    return true;
  }
  function counted(N, url, sig) {
    var e = { got: 0, tries: 0, done: false, ac: null, rd: null }, skip = 0;
    N.open++; N.any = true; N.list.push(e);
    function fin() { if (!e.done) { e.done = true; N.open--; } }
    function ask(from) {
      e.ac = new AbortController();
      if (sig) { if (sig.aborted) e.ac.abort(); else sig.addEventListener('abort', function () { try { e.ac.abort(); } catch (_) {} }); }
      return ofetch.call(window, url, from ? { signal: e.ac.signal, headers: { Range: 'bytes=' + from + '-' }, cache: 'no-store' } : { signal: e.ac.signal, credentials: 'same-origin' });
    }
    function again(err) {
      if ((sig && sig.aborted) || NET !== N || ++e.tries > 12) throw err;
      return netWait(e.tries === 1 ? 300 : Math.min(8000, 500 * Math.pow(2, e.tries))).then(function () { return ask(e.got); }).then(function (r) {
        var cr = r.headers.get('content-range') || '';
        if (r.status === 206 && cr.indexOf('bytes ' + e.got + '-') === 0 && r.body) { skip = 0; e.rd = r.body.getReader(); }
        else if (r.status === 200 && r.body) { skip = e.got; N.again = true; e.rd = r.body.getReader(); tell('loading'); }
        else throw err;
        return read();
      }, again);
    }
    function read() {
      return e.rd.read().then(function (x) {
        if (x.done) return null;
        var v = x.value; N.at = Date.now();
        if (skip) { if (v.length <= skip) { skip -= v.length; return read(); } v = v.subarray(skip); skip = 0; }
        e.got += v.length; N.got += v.length; e.tries = 0;
        return v;
      }, again);
    }
    return ask(0).then(function (r) {
      if (r.status !== 200 || !r.body) { fin(); return r; }
      e.rd = r.body.getReader(); N.at = Date.now();
      var body = new ReadableStream({
        pull: function (ctrl) { return read().then(function (v) { if (v) ctrl.enqueue(v); else { fin(); ctrl.close(); } }, function (err) { fin(); ctrl.error(err); }); },
        cancel: function () { fin(); try { e.ac.abort(); } catch (_) {} }
      });
      return new Response(body, { status: 200, statusText: r.statusText, headers: r.headers });
    }, function (err) { fin(); throw err; });
  }
   
  function retry() { if (netKick(true)) { NET.at = Date.now(); if (NET.stall) { NET.stall = false; tell('loading'); } return true; } if (st.state === 'failed' && cur) { load(true); return true; } return false; }
  function loadVersion(v) {
    var info = man.versions[v], pron = !!info && !!info.pron && !lsGet('noteslow');
    if (!info) return Promise.reject(new Error('no version ' + v));
    st.state = 'loading'; st.version = v; st.progress = 0; st.first = lsGet('have') !== v;
    var lite = info.tiers && info.tiers.lite, M = 'ort/ort-wasm-simd-threaded.mjs', W = 'ort/ort-wasm-simd-threaded.wasm';
    st.mb = Math.round(((lite ? lite.bytes : 25e6) * 0.77 + 4e6 + (info.verifier && (pron || info.verifier.must) ? info.verifier.bytes : 0)) / 1e6);  
    if (st.first) netOn(ORIGIN + info.dir);  
    tell('loading');
    if (st.first) [W, M].forEach(function (Wf) { var Wu = href(info, Wf); fetch(Wu).then(function (r) { if (!r.ok || !r.body) return; var rd = r.body.getReader(); return (function d() { return rd.read().then(function (x) { if (!x.done) return d(); }); })(); }).catch(function () {}); });  
    return import(href(info, 'tilawa.mjs')).then(function (m) {
      try { m.ortEnv.wasm.proxy = !!window.Worker; m.ortEnv.wasm.numThreads = 1; } catch (_) {}  
      return m.createTilawa({
        assetBase: ORIGIN + info.dir, tier: 'lite', providers: ['wasm'], threads: 1,
        telemetry: false, wordVerifier: pron ? undefined : false,  
        wasmPaths: info.files && info.files[M] && info.files[W] ? { mjs: href(info, M), wasm: href(info, W) } : ORIGIN + info.dir + 'ort/',
        onProgress: function (p) {
          if (p.stage === 'model') { st.progress = p.fraction * 0.9; if (p.fraction >= 1) st.mdone = v; if (p.fraction >= 1) lsSet('boot', v + '|' + (boots(v) + 1) + '|' + Date.now()); }
          else if (st.mdone === v)   st.progress = p.stage === 'reference' ? 0.9 + 0.05 * p.fraction : 0.96;
          paintBadge(); tell('loading');
        }
      });
    }).then(function (t) {
      T = t; st.state = 'ready'; st.tier = t.model && t.model.tier; st.progress = 1; st.error = '';
      lsSet('good', v); lsSet('have', v); lsSet('boot', null);
      netOff(); paintBadge();
      return t;
    }, function (e) { netOff(); throw e; });
  }
   
  function load(now) {
    if (now) asked = true;
    if (T) return Promise.resolve(T);
    if (loadP && (!now || st.state === 'loading')) return loadP;
    if (MODE === 'ours' || !capable() || (!now && (+lsGet('slow') || 0) >= 2)) { st.state = 'off'; paintBadge(); return Promise.resolve(null); }
    if (navigator.onLine === false && !lsGet('have')) { st.state = 'failed'; st.error = 'offline'; paintBadge(); return Promise.resolve(null); }  
    st.state = 'loading'; st.progress = 0; st.first = !lsGet('have');
    var p = loadP = manifest().then(function (m) {
      man = m;
      var want = m.current, good = lsGet('good');
      if (!asked && MODE !== 'tilawa' && !netOk(want)) { if (good && good !== want && m.versions[good]) want = good; else { st.state = 'wait-wifi'; return null; } }
      return loadVersion(want).catch(function (e) {
        st.error = String(e && e.message || e);
        if (good && good !== want && m.versions[good]) return loadVersion(good);
        throw e;
      });
    }).catch(function (e) { st.state = 'failed'; st.error = String(e && e.message || e); paintBadge(); T = null; if (loadP === p) loadP = null; return null; });
    return p;
  }
  function ready() { return !!T; }

   
   
  function place(c, L) {
    if (!L || !c.words.length || L.surah !== c.su) return null;
    var h = c.head[L.ayah];
    return h == null ? (L.ayah < c.words[0].a ? -1 : -2) : h + Math.min(L.word - 1, c.len[L.ayah] - 1);
  }
  function within(c, L) { var j = place(c, L); return j == null ? -1 : j; }
  var MEMO = { wrong_word: 1, omitted_word: 1, added_word: 1, skipped_passage: 1 };
   
  var SND = { a: '\u064e', i: '\u0650', u: '\u064f', A: '\u064e\u0627', I: '\u0650\u064a', U: '\u064f\u0648', '\u06ba': '\u0646\u0652', '~': '', '|': ' ' };
  function said(p) { return String(p || '').split('').map(function (x) { return x in SND ? SND[x] : x; }).join('').trim(); }

   
   
  function oneVowel(x, o) {
    if (x.length !== o.length) return null;
    var at = -1; for (var i = 0; i < x.length; i++) if (x[i] !== o[i]) { if (at >= 0) return null; at = i; }
    return at >= 0 && 'aiu'.indexOf(x[at]) >= 0 && 'aiu'.indexOf(o[at]) >= 0 ? [x[at], o[at]] : null;
  }
  function note(c, e) {
    var j = within(c, e.location); if (j < 0 || c.sess !== c.getSess()) return;
    if (e.state !== 'confirmed') { delete c.notes[e.id]; return; }
    var wd = c.words[j], n = { k: e.errorClass, j: j, a: wd.a, w: wd.w, x: e.expected || '', o: e.observed || '', t: real(c, c.t0 + (e.at ? e.at[0] : Math.max(0, e.timeMs - 1200))), u: real(c, c.t0 + (e.at ? e.at[1] : e.timeMs)) };
    if (n.x.length > 1 && e.errorClass === 'short_vowel') { var v = oneVowel(n.x, n.o); if (!v) return; n.x = v[0]; n.o = v[1]; }  
    if (e.madd) n.h = [e.madd.held, e.madd.expected.min, e.madd.expected.max];
    c.notes[e.id] = n;
  }
   
  function notes(sess) {
    var c = cur && cur.sess === sess ? cur : last && last.sess === sess ? last : null; if (!c || !c.cfg) return null;
    var bad = {}; (sess.mistakes || []).forEach(function (m) { for (var j = m.j; j < m.j + (m.n || 1); j++) bad[j] = 1; });
    return Object.keys(c.notes).map(function (k) { return c.notes[k]; }).filter(function (n) { return !bad[n.j] && !(c.main && (n.j < c.start || sess.status[n.j] === 0)); }).sort(function (x, y) { return x.j - y.j; });
  }
   
  function hears(t) { var m = t && t.model; return !!(m && (m.wordVerifier || (m.verifier && pronOn(man)))); }
   
  function noteCfg() { var p = man && man.versions[man.current].pron, o = { off: false }; if (p && p.length) o.classes = p; return o; }
  function canNote() {
    if (MODE === 'ours' || !capable()) return false;
    if (T) return hears(T);
    var m = man; if (!m) try { m = (JSON.parse(lsGet('man') || 'null') || {}).m; } catch (_) {}
    return pronOn(m);
  }

   
  function mark(c, e) {
    var C = window.JawnaTasmeeCore, sess = c.sess; if (!C || !sess || c.sess !== c.getSess()) return null;
    var ST = C.ST, j = within(c, e.location); if (j < 0) return null;
    var wd = c.words[j];
    if (e.errorClass === 'added_word') {
      var ex = { type: 'extra', j: j, s: wd.s, a: wd.a, w: wd.w, heard: said(e.observed), t: e.timeMs, src: 'tilawa' };
      sess.extras.push(ex); sess.mistakes.push(ex); c.marked[e.id] = ex;
      return { changed: [], mistakes: [ex], done: false, held: 0 };
    }
    var s = sess.status[j];
    if (s !== ST.hidden && s !== ST.correct && s !== ST.unsure) return null;  
    var type = e.errorClass === 'wrong_word' ? 'incorrect' : 'missed';
    sess.status[j] = type === 'incorrect' ? ST.incorrect : ST.missed;
    var mk = { type: type, j: j, s: wd.s, a: wd.a, w: wd.w, heard: '', t: e.timeMs, src: 'tilawa' };
    sess.mistakes.push(mk); c.marked[e.id] = mk;
    var stop = !!sess.opt.stopAtMistake;
    if (stop) { sess.pos = j; sess.carry = []; sess.carryT = []; sess.carryX = []; }
    return { changed: [j], mistakes: [mk], done: false, held: 0, stopped: stop };
  }
  function unmark(c, e) {
    var C = window.JawnaTasmeeCore, mk = c.marked[e.id], sess = c.sess;
    if (!mk || !C || mk.type === 'extra' || sess !== c.getSess()) return null;
    var s = sess.status[mk.j];
    if (s !== C.ST.incorrect && s !== C.ST.missed) return null;
    sess.status[mk.j] = C.ST.corrected; mk.corrected = true;
    return { changed: [mk.j], mistakes: [], done: false, held: 0 };
  }

   
   
   
   
   
  function res() { return { changed: [], mistakes: [], done: false, held: 0 }; }
  function put(c, r, j, v) { if (c.sess.status[j] === v) return; c.sess.status[j] = v; if (r.changed.indexOf(j) < 0) r.changed.push(j); }
  function clock(c) { return c.t0 + c.s.now(); }
   
  function real(c, t) { var cut = 0; (c.breaks || []).forEach(function (b) { if (t > b[0]) cut += Math.min(b[1], t - b[0]); }); return t - cut; }
  function onPlace(c, r, e) {
    var ST = c.ST, t = clock(c), n = c.words.length, force = false;
    (e.withdrawn || []).forEach(function (L) { var j = within(c, L); if (j >= 0 && c.sess.status[j] === ST.correct) put(c, r, j, ST.hidden); force = true; });
    if (e.state !== 'locked' || !e.observed || !e.observed[0]) {  
      if (e.state === 'acquiring' && !c.run && n - c.d0 <= 3 && e.observed && e.observed[0] && e.observed[0].confidence >= 0.4) { var s1 = place(c, e.observed[0].word), s0 = e.observed[0].span ? place(c, e.observed[0].span.start) : s1; if (s0 === c.d0 && s1 >= s0) c.few = { i0: s0, i1: s1 }; }
      return;
    }
    var o = e.observed[0], i1 = place(c, o.word), i0 = place(c, o.span ? o.span.start : o.word), R = c.run;
    if (i1 === null) { elsewhere(c, r, o, t); return; }  
    if (i1 === -1) { c.away = c.away || t; return; }     
    c.el = null;
    if (i0 === null || i0 === -1) i0 = 0;
    if (i1 === -2) { if (i0 < 0) return; i1 = n - 1; }
    c.away = 0; c.conf = o.confidence; if (i1 + 1 > (c.at || 0)) c.at = i1 + 1;
    if (e.relocated && R) {  
      var f = place(c, e.relocated.from), g = place(c, e.relocated.to);
      if (f !== g) { force = true; for (var q = Math.max(0, f === null ? 0 : f, R.i0); q <= R.i1; q++) if (c.by[q] === R.id && c.sess.status[q] === ST.correct) put(c, r, q, ST.hidden); }
    }
    if (R && i0 === R.i0 && i1 >= R.i1 && !force) {
      c.pend = null; if (i1 <= R.i1) return;
       
      if (o.confidence < LOST && i1 - R.i1 <= 3) { c.lost = { run: R.id, i1: i1, t: t }; return; }
      c.lost = null; show(c, r, i1, t);
    }
    else {
      var P = c.pend;
      if (!P || P.i0 !== i0 || i1 < P.i1) P = c.pend = { i0: i0, i1: i1 };
      else if (i1 > P.i1) { P.i1 = i1; P.grew = true; }
      if (o.confidence >= LOST) P.sure = true;
      if (force || ((P.sure || !R) && proven(c, P))) turn(c, r, P, t);
    }
    if (c.later.length && c.run) { var l = c.later; c.later = []; l.forEach(function (x) { onCheck(c, r, x); }); }
  }
   
   
  function elsewhere(c, r, o, t) {
    var A = o.span ? o.span.start : o.word, Z = o.word;
    if (A.surah !== Z.surah) A = { surah: Z.surah, ayah: 1, word: 1 };  
    var k = A.surah + ':' + A.ayah + ':' + A.word, z = Z.ayah * 1000 + Z.word, E = c.el;
    c.away = c.away || t; c.lost = null;
    if (!E || E.k !== k) E = c.el = { k: k, t: t, z: 0, n: 0 };
    if (z > E.z) { E.z = z; E.n++; }
    if (E.told || Z.ayah === A.ayah && (A.surah === 1 && A.ayah === 1 || A.surah === 27 && A.ayah === 30 || A.surah === 16 && A.ayah === 98)) return;
    if (E.n < (c.run ? 3 : 2) || (Z.ayah === A.ayah && Z.word - A.word < (c.run ? 4 : 3)) || (c.run && o.confidence < 0.2)) return;
    E.told = true; c.pend = null;
    if (c.run) {  
      var l = c.run.i1, lone = c.words[l].w <= 1 && l + 1 < c.words.length && c.words[l + 1].a === c.words[l].a ? l - c.words[l].w : l + 1;
      for (var j = l; j >= c.run.i0 && (j >= lone || (c.tw[j] > E.t - 12000 && c.cf[j] < 0.2)); j--) if (c.sess.status[j] === c.ST.correct) put(c, r, j, c.ST.hidden);
    }
    if (c.o.away) r.away = { s: A.surah, a: A.ayah, w: A.word - 1, t: E.t };
  }
  function proven(c, P) {
    var R = c.run, k = P.i1 - P.i0 + 1, off = R ? (P.i0 > c.hi ? P.i0 - c.hi : R.i0 - P.i0) : Math.abs(P.i0 - c.d0);
    if (off > 12 && !(c.expect != null && P.i0 <= c.expect && P.i1 >= c.expect)) return k >= 5 || (k >= 4 && !!P.grew);  
    if (!R) return P.i0 === c.d0 || k >= 3 || (k >= 2 && P.grew);
    if (c.expect != null && P.i0 <= c.expect && P.i1 >= c.expect) return true;                               
    if (P.i0 === R.i1 + 1 || P.i0 === c.hi + 1) return true;                                                 
    if ((P.i0 > R.i1 && P.i0 <= R.i1 + 4) || (P.i0 > c.hi && P.i0 <= c.hi + 4)) return k >= 2;  
    if (P.i0 <= R.i1 && P.i1 <= R.i1 && k < 3) return false;                                                 
    return k >= 3 || (k >= 2 && P.grew);
  }
  function turn(c, r, P, t) {
    var old = c.run, N = c.run = { id: c.runs.length + 1, i0: P.i0, i1: P.i0 - 1, prev: old ? old.id : 0 }; c.pend = null; c.expect = null; c.runs.push(N);
    if (!old) { c.start = c.sess.start = P.i0; }
    else {
      if (P.i0 < c.start) c.start = c.sess.start = P.i0;
      if (P.i0 <= old.i1) {  
        var since = t - (P.i1 - P.i0 + 1) * 900 - 500;
        for (var j = Math.max(P.i1 + 1, old.i0); j <= old.i1; j++) if (c.by[j] === old.id && c.tw[j] >= since && c.sess.status[j] === c.ST.correct) put(c, r, j, c.ST.hidden);
      } else if (P.i0 > old.i1 + 1) {
        c.gaps.push({ a: old.i1 + 1, b: P.i0 - 1, t: t });
        if (P.i0 - old.i1 > c.far && c.o.jump) r.jump = [old.i1, P.i0];
      }
    }
    show(c, r, P.i1, t);
    if (!old) { var w = c.wait; c.wait = []; w.forEach(function (e) { onCheck(c, r, e); }); }
  }
  function show(c, r, i1, t) {
    var R = c.run, ST = c.ST, sess = c.sess, j;
    if (c.lost && c.lost.run !== R.id) c.lost = null;
    for (j = R.i1 + 1; j <= i1; j++) {
      var s = sess.status[j], m = c.mk[j];
      if (m && (s === ST.missed || s === ST.incorrect)) { if (m.run !== R.id) { if (m.type === 'missed') mend(c, r, j); else R.redo = (R.redo || []).concat(j); } }
      else if (s === ST.hidden || s === ST.unsure) put(c, r, j, c.was[j] ? ST.corrected : ST.correct);
      c.tw[j] = t; c.by[j] = R.id; c.cf[j] = c.conf;
    }
    R.i1 = i1; if (i1 > c.hi) c.hi = i1;
    if (R.redo) R.redo = R.redo.filter(function (q) { if (i1 < Math.min(q + 3, c.words.length - 1) || open(c, q)) return true; mend(c, r, q); return false; });  
    sess.pos = i1 + 1; r.said = [R.i0, i1];
    if (sess.pos >= c.words.length) r.done = true;
  }
  function open(c, j) { for (var id in c.sus) if (c.sus[id] === j) return true; return false; }
   
  function mend(c, r, j) {
    var m = c.mk[j]; if (!m) return;
    put(c, r, j, c.ST.corrected); m.left--; delete c.mk[j];
    if (m.left <= 0) m.out.corrected = true;
  }
  function add(c, r, e, type, js, heard, t) {
    var wd = c.words[js[0]], z = c.words[js[js.length - 1]], sess = c.sess;
    var mk = { type: type, j: js[0], s: wd.s, a: wd.a, w: wd.w, heard: heard || '', t: Math.max(0, Math.round(real(c, t))), src: 'tilawa' };
    if (js.length > 1) { mk.n = js.length; mk.a2 = z.a; mk.w2 = z.w; }
    if (heard && type === 'incorrect') sess.heard[js[0]] = heard;
    sess.mistakes.push(mk); r.mistakes.push(mk);
    var m = c.marked[e.id] = { type: type, js: js, left: js.length, out: mk, run: c.by[js[0]] && type === 'incorrect' ? c.by[js[0]] : c.run.id };
    if (type !== 'extra') { js.forEach(function (j) { c.mk[j] = m; put(c, r, j, type === 'missed' ? c.ST.missed : c.ST.incorrect); });
      if (sess.opt.stopAtMistake && !c.closing) { sess.pos = c.expect = js[0]; sess.carry = []; sess.carryT = []; sess.carryX = []; r.stopped = true; } }
    return m;
  }
   
  function miss(c, r, e, j) {
    if (c.pend && c.pend.sure && c.pend.i0 > j && !(c.run.i0 > j)) turn(c, r, c.pend, clock(c));
    var N = null, ST = c.ST, js = [];
    c.runs.forEach(function (x) { if (x.i0 > j && (!N || x.i0 <= N.i0)) N = x; });
    if (!N && c.run.i1 <= j + 1) { c.later.push(e); return; }    
    if (N && N.i0 - j > c.far) { c.marked[e.id] = { type: 'none' }; return; }  
    for (var q = j, end = N ? N.i0 - 1 : j; q <= end; q++) {
      var s = c.sess.status[q];
      if (s === ST.hidden || s === ST.unsure || (s === ST.correct && (N ? !N.miss && c.by[q] === N.prev && c.tw[N.i0] - c.tw[q] < 8000 : e.state === 'confirmed' && near(c, q, e)))) js.push(q);  
      else if (js.length) break;
    }
    if (js.length && N) N.miss = true;  
     
    if (!js.length && e.state === 'confirmed' && c.sess.status[j] === ST.correct && !c.mk[j] && c.tw[j] != null && c.tw[j] <= c.t0 + (c.seen[e.id] != null ? c.seen[e.id] : e.timeMs) + 500 && near(c, j, e)) { js.push(j); N = null; }
    if (js.length) add(c, r, e, 'missed', js, '', N && c.tw[N.i0] != null ? c.tw[N.i0] : c.t0 + e.timeMs); else c.marked[e.id] = { type: 'none' };
  }
   
  function near(c, j, e) {
    var t = c.t0 + (c.seen[e.id] != null ? c.seen[e.id] : e.timeMs);
    if (c.tw[j] != null) return Math.abs(c.tw[j] - t) < 15000;
    for (var q = j - 2; q <= j + 2; q++) if (c.tw[q] != null && Math.abs(c.tw[q] - t) < 8000) return true;
    return false;
  }
  function drop(c, m) {  
    var l = c.sess.mistakes, i = l.indexOf(m.out); if (i >= 0) l.splice(i, 1);
    i = c.sess.extras.indexOf(m.out); if (i >= 0) c.sess.extras.splice(i, 1);
  }
   
  var TWIN = {}; ['\u0635\u0633\u062b', '\u0637\u062a', '\u0636\u062f\u0638', '\u0642\u0643', '\u062d\u0647', '\u0639\u0621', '\u0630\u0632\u0638', '\u0646\u0645\u06ba', '\u062f\u062a', '\u0628\u0645', '\u063a\u062e'].forEach(function (g) { g.split('').forEach(function (a) { g.split('').forEach(function (b) { TWIN[a + b] = 1; }); }); });
  function bones(p) { return String(p || '').replace(/[^\u0621-\u064a\u06ba]/g, ''); }
   
  function apart(x, y) {
    var A = bones(x), B = bones(y), d = [], i, k, f = 0; if (!A || !B) return [0, 0, 0];
    function sub(i, k) { return A[i - 1] === B[k - 1] ? 0 : TWIN[A[i - 1] + B[k - 1]] ? 0.5 : 1; }
    for (i = 0; i <= A.length; i++) { d[i] = [i]; for (k = 1; k <= B.length; k++) d[i][k] = i ? Math.min(d[i - 1][k] + 1, d[i][k - 1] + 1, d[i - 1][k - 1] + sub(i, k)) : k; }
    for (i = A.length, k = B.length; i || k;) {
      if (i && k && d[i][k] === d[i - 1][k - 1] + sub(i, k)) { f += sub(i, k); i--; k--; }
      else if (i && d[i][k] === d[i - 1][k] + 1) i--;
      else { f++; k--; }
    }
    return [d[A.length][B.length], d[A.length][B.length] / Math.max(A.length, B.length), f];
  }
  function clearlyOther(c, e) {
    if (e.state !== 'uncertain' || e.errorClass !== 'wrong_word' || e.timeMs - (c.seen[e.id] != null ? c.seen[e.id] : e.timeMs) < 2000) return false;  
    var a = apart(e.expected, e.observed);
    return a[2] >= OTHER.foreign && a[1] >= OTHER.share && e.confidence >= OTHER.conf;
  }
  var OTHER = { foreign: 2, share: 0.4, conf: 0.55 }, LOST = 0.05;
  function onCheck(c, r, e) {
    if (clearlyOther(c, e)) { var f = {}; for (var k in e) f[k] = e[k]; f.state = 'confirmed'; e = f; }
    var ST = c.ST, j = within(c, e.location), m = c.marked[e.id], cls = e.errorClass;
    if (c.seen[e.id] == null) c.seen[e.id] = e.timeMs;
    if (e.state === 'suspected' && cls === 'wrong_word') c.sus[e.id] = j; else if (e.state !== 'suspected') delete c.sus[e.id];
     
     
    if (cls === 'skipped_passage' && e.state === 'uncertain' && T && T.model && T.model.verifier) {
      if (m && m.type === 'missed' && m.js.length > 5) { delete c.om[e.id]; return; }    
      if (!m && c.om[e.id] && longGap(c, j)) { c.om[e.id].kept = true; return; }
    }
    if (cls === 'omitted_word' || cls === 'skipped_passage') { if (e.state === 'suspected') c.om[e.id] = e; else delete c.om[e.id]; }
    if (e.state === 'suspected' && !e.due) return;
    if (c.later.length && !e.due) c.later = c.later.filter(function (x) { return x.id !== e.id; });
    if (!c.run) { c.wait.push(e); return; }
    if (j < c.start) return;                                   
    if (e.state === 'confirmed' || e.due) {
      if (cls === 'omitted_word' || cls === 'skipped_passage') { if (!m) miss(c, r, e, j); return; }
      if (e.state !== 'confirmed' || j > c.run.i1 + 1 || !near(c, j, e)) return;  
      if (cls === 'added_word') { if (!m && j <= c.run.i1) { var x = add(c, r, e, 'extra', [j], said(e.observed), c.t0 + e.timeMs); c.sess.extras.push(x.out); } return; }
      var was = c.sess.status[j];
      if (m) {  
        if (m.type === 'missed' && m.js.length === 1 && was === ST.missed) { m.type = 'incorrect'; m.out.type = 'incorrect'; m.out.heard = c.sess.heard[j] = said(e.observed); put(c, r, j, ST.incorrect); }
        return;
      }
      if (was === ST.missed || was === ST.incorrect) return;
      add(c, r, e, 'incorrect', [j], said(e.observed), c.tw[j] != null ? c.tw[j] : c.t0 + e.timeMs);
      return;
    }
    if (!m || !m.js || m.type === 'extra') return;              
    var back = e.state === 'resolved' && (c.pend && c.pend.i0 <= m.js[0] || c.run.id !== m.run && c.run.i0 <= m.js[0]);
    m.js.forEach(function (q) {
      if (c.mk[q] !== m) return; delete c.mk[q];
      if (back) { c.was[q] = 1; put(c, r, q, q <= c.run.i1 && q >= c.run.i0 ? ST.corrected : ST.hidden); }  
      else put(c, r, q, m.js.length <= 3 ? ST.unsure : ST.hidden);
    });
    if (back) m.out.corrected = true; else drop(c, m);
  }
  function longGap(c, j) { return c.gaps.some(function (g) { return j >= g.a - 4 && j <= g.b && g.b - g.a >= 5; }); }
   
  function age(c, r, all) {
    var t = clock(c);
    c.gaps = c.gaps.filter(function (g) {
      if (!all && t - g.t < 12000) return true;
      for (var id in c.om) { var oj = within(c, c.om[id].location); if (oj >= g.a - 4 && oj <= g.b && !c.marked[id] && !(c.om[id].kept && c.run.i0 <= g.b)) { miss(c, r, c.om[id], oj); if (c.marked[id]) return false; } }  
      if (g.b - g.a < 3) for (var j = g.a; j <= g.b; j++) if (c.sess.status[j] === c.ST.hidden && !c.mk[j]) { put(c, r, j, c.ST.unsure); (r.unsure || (r.unsure = [])).push(j); }
      return false;
    });
  }
  function flush(c, r) {
    if (c.gaps.length) age(c, r);
    if (!r.changed.length && !r.mistakes.length && !r.said && !r.stopped && !r.away) return;
    if (r.mistakes.length) c.n += r.mistakes.length;
    if (r.jump) try { c.o.jump(r.jump[0], r.jump[1]); } catch (_) {}
    if (r.changed.length || r.mistakes.length || r.said || r.stopped) try { c.apply(r); } catch (e) { try { console.error('[tilawa]', e); } catch (_) {} }
    if (r.away) try { c.o.away(r.away); } catch (e) { try { console.error('[tilawa]', e); } catch (_) {} }
  }
  function onMain(c, e) {
    if (c.sess !== c.getSess() || (c.ok && !c.ok())) return;
    var r = res();
    if (e.type === 'position') onPlace(c, r, e);
    else if (e.type === 'checker') { if (MEMO[e.errorClass]) { c.ev++; onCheck(c, r, e); } else if (c.cfg) note(c, e); }
    flush(c, r);
  }
   
  function finish(c) {
    if (!c.main || !c.s || c.sess !== c.getSess()) return;
    var r = res(), P = c.pend;
    if (P && (P.sure || !c.run) && (P.i1 - P.i0 >= 2 || (P.i1 > P.i0 && c.run))) turn(c, r, P, clock(c));
    if (!c.run && c.few) turn(c, r, c.few, clock(c));
    if (c.run && c.run.redo) { c.run.redo.forEach(function (q) { if (!open(c, q) && c.run.i1 > q) mend(c, r, q); }); c.run.redo = null; }
    age(c, r, true); r.said = null; flush(c, r);
  }

   
  function start(getSess, words, range, apply, ok, opts) {
    end();
    var o = opts && typeof opts === 'object' ? opts : { notes: !!opts };
    if (MODE === 'ours' || !range || !words.length) return false;
    var main = !!o.main || MODE === 'tilawa', C = window.JawnaTasmeeCore;
    if (!T && !main) return false;
    var c = cur = { s: null, o: o, main: main, sess: getSess(), getSess: getSess, words: words, range: range, apply: apply, ok: ok, ST: C && C.ST, su: words[0].s, head: {}, len: {},
      buf: [], kept: 0, t0: 0, pushed: 0, marked: {}, notes: {}, cfg: null, n: 0, ev: 0, worst: 0,
      run: null, runs: [], pend: null, hi: -1, start: 0, d0: 0, tw: {}, by: {}, mk: {}, was: {}, sus: {}, gaps: [], wait: [], later: [], expect: null, seen: {}, om: {}, cf: {}, conf: 1, lost: null, el: null, far: o.far || 1e9 };
    for (var j = 0; j < words.length; j++) { if (c.head[words[j].a] == null) c.head[words[j].a] = j; c.len[words[j].a] = j - c.head[words[j].a] + 1; }
    c.d0 = c.head[range.a1] || 0;
    begin(c, function () { return T.startMemorization({ surah: range.s, fromAyah: range.a1, toAyah: range.a2 }, c.cfg ? { pronunciation: c.cfg } : undefined); });
    return true;
  }
   
  function free(on) {
    end();
    if (!usable()) return false;
    var c = cur = { s: null, o: { fail: function (why, live) { on(null, live); }, state: on.state }, free: on, words: [], buf: [], kept: 0, t0: 0, pushed: 0, notes: {}, n: 0, ev: 0, worst: 0 };
    begin(c, function () { return T.startFreeRecitation(); });
    return true;
  }
  function begin(c, make) {
    function go() {
      c.cfg = c.main !== undefined && c.o.notes && hears(T) ? noteCfg() : null;
      try { c.s = make(); } catch (e) { st.error = String(e && e.message || e); if (cur === c) cur = null; if (c.o.fail) c.o.fail(st.error); return; }
      c.s.subscribe(function (e) {
        if (cur !== c) return;
        if (c.free) { if (e.type === 'position') c.free(e); return; }
        if (c.main) { onMain(c, e); return; }
        if (e.type === 'position' && e.observed && e.observed[0]) { var pj = within(c, e.observed[0].word); if (pj + 1 > (c.at || 0)) { c.at = pj + 1; paintBadge(); } }
        if (e.type !== 'checker') return;
        if (!MEMO[e.errorClass]) { if (c.cfg) note(c, e); return; }
        c.ev++; if (c.ok && !c.ok()) return;
        var r = e.state === 'confirmed' ? mark(c, e) : e.state === 'resolved' ? unmark(c, e) : null;
        if (r) { c.n++; try { c.apply(r); } catch (_) {} paintBadge(); }
      });
      var b = c.buf; c.buf = null; c.late = !!(b && b.length);  
      (b || []).forEach(function (p) { feed(c, p); });
      tell('on'); paintBadge();
    }
    if (T) { go(); return; }
    load(true).then(function (t) {
      if (cur !== c) return;
      if (t) { go(); return; }
      cur = null; if (c.o.fail) c.o.fail(st.error || st.state);
    });
    tell('loading');
  }
  function feed(c, pcm) {
    if (c.s.state !== 'active') return;
    c.pushed += pcm.length;
    var f = new Float32Array(pcm.length), k = pcm instanceof Int16Array ? 1 / 32768 : 1;  
    for (var i = 0; i < pcm.length; i++) f[i] = pcm[i] * k;
    c.s.pushAudio(f, 16000).catch(function (e) { broke(c, e); });
  }
   
  function broke(c, e) {
    if (cur !== c) return;
    st.error = String(e && e.message || e); c.closing = true;
    try { finish(c); } catch (_) {}
    if (cur === c) end();
    if (c.o.fail) c.o.fail(st.error, true);
  }
  function push(pcm) {
    var c = cur; if (!c || !pcm || !pcm.length) return;
    if (!c.s) { c.buf.push(pcm); c.kept += pcm.length; while (c.kept > KEEP * 16) { var x = c.buf.shift(); c.kept -= x.length; c.t0 += x.length / 16; } return; }
    if (c.s.state !== 'active') return;
    if (!c.bt || Date.now() - c.bt > 1000) { c.bt = Date.now(); paintBadge(); }
    var lag = c.pushed / 16 - c.s.now(); if (c.late && lag < 600) c.late = false;  
    if (!c.late && lag > c.worst) c.worst = lag;
     
    if (c.cfg && !c.cfg.out && c.cfg.off !== lag > (c.cfg.off ? 600 : 1500)) { c.cfg.off = !c.cfg.off; if (c.cfg.off && !c.late) c.rests = (c.rests || 0) + 1; }
    if (lag > 4000 && !c.late) {
      if (c.cfg && !c.cfg.out) { lsSet('noteslow', '1'); st.error = 'notes slow'; c.cfg.out = c.cfg.off = true; if (!c.main) { end(); return; } }  
      else if (!c.main && !c.free) {  
        var n = (+lsGet('slow') || 0) + 1; lsSet('slow', String(n));
        if (n >= 2) { st.state = 'off'; st.error = 'slow'; var t = T; T = null; loadP = null; end(); try { t.dispose(); } catch (_) {} return; }
        end(); return;
      }
      else if (lag > 10000 && !c.told) {  
        c.told = true; tell('slow');
        if (c.main) { var b = String(lsGet('mslow') || '').split('|'); lsSet('mslow', (Date.now() - (b[1] || 0) < 30 * DAY ? +b[0] + 1 : 1) + '|' + Date.now()); }
      }
    }
    feed(c, pcm);
  }
   
  function rest() {
    var c = cur; if (!c || !c.s || c.s.state !== 'active') return;
    (c.breaks = c.breaks || []).push([c.t0 + c.pushed / 16, 800]); feed(c, new Int16Array(12800));
  }
  function lag() { var c = cur; return c && c.s ? Math.max(0, Math.round(c.pushed / 16 - c.s.now())) : c ? Math.round(c.kept / 16) : 0; }
   
  function mineIs(c, own) { return !own || c.sess === own || c.free === own; }
  function end(own) {
    var c = cur; if (c && !mineIs(c, own)) return; cur = null; if (!c) { paintBadge(); return; }
    last = c; setTimeout(paintBadge, 0);
    if (c.cfg && c.rests >= 3) lsSet('noteslow', '1');  
     
    if (c.s) try { c.s.end().then(function () { c.s.dispose(); }, function () { c.s.dispose(); }); } catch (_) {}
  }
   
   
  function settle(ms, own) {
    var c = cur; if (!c || !mineIs(c, own)) return null;
    c.closing = true; ms = ms || 3000;
    if (!c.s) ms = Math.max(ms, c.kept / 16 * 1.5 + 3000);
    var t0 = Date.now();
    return (c.s ? Promise.resolve() : Promise.race([load(true).then(function () { return new Promise(function (r) { setTimeout(r, 0); }); }), stalled(c)]))
      .then(function () { return c.s && cur === c ? Promise.race([c.s.end().catch(function () {}), new Promise(function (r) { setTimeout(r, ms); })]) : null; })
      .then(function () { c.took = Date.now() - t0; if (cur === c) finish(c); });
  }
   
  var STALL = 45000;
  function stalled(c) {
    return new Promise(function (r) {
      var p = st.progress, at = Date.now(), iv = setInterval(function () {
        if (st.progress !== p) { p = st.progress; at = Date.now(); }
        if (c.s || cur !== c || Date.now() - at > STALL) { clearInterval(iv); r(); }
      }, 500);
    });
  }
  function info() {
    var b = cur || last;
    return { notes: b.notes ? Object.keys(b.notes).length : 0, rests: b.rests || 0, mode: MODE, state: st.state, version: st.version, tier: st.tier, progress: st.progress, first: st.first, mb: st.mb, error: st.error, stall: !!(NET && NET.stall), again: !!(NET && NET.again), gotBytes: NET ? NET.got : 0,
      active: !!cur, main: !!b.main, marks: b.n, events: b.ev, worstLagMs: Math.round(b.worst || 0), heardMs: cur && cur.s ? Math.round(cur.s.now()) : 0, pushedMs: cur ? Math.round((cur.pushed || 0) / 16) : 0 };
  }

  function mode() { return MODE; }
  window.JawnaTilawa = { usable: usable, have: have, ready: ready, load: load, start: start, push: push, rest: rest, settle: settle, end: end, lag: lag, info: info, retry: retry, mode: mode, notes: notes, canNote: canNote, free: free };
   
  if (window.JawnaTilawaLazy) return;
  var kick = function () { paintBadge(); load(); };
  var wait = MODE === 'tilawa' ? 0 : 1500;
  if (document.readyState === 'complete') setTimeout(kick, wait); else window.addEventListener('load', function () { setTimeout(kick, wait); });
})();
