

(function () {
  'use strict';
  var FN = window.FawzNative, ORIGIN = FN && FN.remote && location.origin !== FN.remote ? FN.remote : location.origin;
  var URL_ = ORIGIN + '/islam/api/asr/mua';
  var FR = 320, CTX = 3, AHEAD = 21, MAX_S = 12;
  var off = false, fails = 0, cur = null, last = { n: 0, sent: 0 };
  function mode() { return window.JawnaTilawa && window.JawnaTilawa.mode ? window.JawnaTilawa.mode() : 'both'; }

  function start(getSess, words, apply, ok) {
    end();
    if (off || mode() !== 'both' || !words || !words.length || !window.fetch) return false;
    cur = { getSess: getSess, sess: getSess(), words: words, apply: apply, ok: ok, at: 0, buf: [], len: 0, rest: null,
      floor: 0, sil: 0, speech: 0, frames: 0, pushed: 0, q: [], busy: false, carry: null, settling: false, n: 0, sent: 0, marked: {} };
    return true;
  }
   
  function push(pcm) {
    var c = cur; if (!c || !pcm || !pcm.length) return;
    var k = pcm instanceof Int16Array ? 1 : 32767, a = new Int16Array(pcm.length);
    for (var i = 0; i < pcm.length; i++) a[i] = k === 1 ? pcm[i] : Math.max(-32768, Math.min(32767, Math.round(pcm[i] * k)));
    c.pushed += a.length;
    if (c.rest) { var m = new Int16Array(c.rest.length + a.length); m.set(c.rest); m.set(a, c.rest.length); a = m; c.rest = null; }
    var o = 0;
    for (; o + FR <= a.length; o += FR) {
      var f = a.subarray(o, o + FR), e = 0;
      for (var j = 0; j < FR; j++) e += f[j] * f[j];
      var rms = Math.sqrt(e / FR) / 32768 + 1e-6;
      c.floor = !c.floor ? rms : Math.min(c.floor * 1.002, rms);
      var sp = rms > Math.max(c.floor * 3, 0.008);
      if (sp) { c.speech++; c.sil = 0; } else c.sil++;
      c.buf.push(new Int16Array(f)); c.len += FR; c.frames++;
      if (c.speech * 0.02 >= 0.8 && c.sil * 0.02 >= 0.45) cut(c, c.buf.length);
      else if (c.frames * 0.02 >= MAX_S) cut(c, quietest(c), false, true);
    }
    if (o < a.length) c.rest = new Int16Array(a.subarray(o));
  }
  function quietest(c) {
    var lo = Math.max(0, c.buf.length - 150), best = c.buf.length, bv = Infinity;
    for (var i = lo; i < c.buf.length; i++) { var f = c.buf[i], e = 0; for (var j = 0; j < FR; j += 4) e += f[j] * f[j]; if (e < bv) { bv = e; best = i + 1; } }
    return best;
  }
   
  function cut(c, upto, last, forced) {
    var parts = c.buf.slice(0, upto), n = parts.length * FR;
    c.buf = c.buf.slice(upto); c.len = c.buf.length * FR; c.frames = c.buf.length; c.speech = 0; c.sil = 0;
    if (n < 0.3 * 16000 && !last) { c.buf = parts.concat(c.buf); c.len = c.buf.length * FR; c.frames = c.buf.length; return; }
    var pcm = new Int16Array(n); parts.forEach(function (p, i) { pcm.set(p, i * FR); });
    c.q.push({ pcm: pcm, t: Math.round((c.pushed - c.len) / 16), fin: !!last, cut: !!forced });
    if (c.q.length > 3) c.q.shift();           
    pump(c);
  }
  function flush(last) { var c = cur; if (c && (c.buf.length || (last && c.carry))) cut(c, c.buf.length, last); }

   
  function pump(c) {
    if (c.busy || !c.q.length || cur !== c) return;
    var g = c.q.shift(), sess = c.getSess();
    if (!sess || sess !== c.sess) return;
    if (sess.pos > c.at + 6) c.at = sess.pos;    
    var st = Math.max(0, c.at - CTX), win = c.words.slice(st, st + CTX + AHEAD), ctx = c.at - st;
    if (ctx >= win.length) return;
    var pcm = g.pcm, tail = 0;
    if (c.carry) { pcm = new Int16Array(c.carry.length + g.pcm.length); pcm.set(c.carry); pcm.set(g.pcm, c.carry.length); tail = c.carry.length / 16000; c.carry = null; }
    if (pcm.length < 0.3 * 16000) return pump(c);
    g.ctx = ctx;
    var head = JSON.stringify({ w: win.map(function (w) { return [w.s, w.a, w.w]; }), ctx: ctx, tail: tail, fin: g.fin ? 1 : 0, cut: g.cut ? 1 : 0 });
    var hb = new TextEncoder().encode(head), wav = window.JawnaTasmeeAsr.encodeWav(pcm, 16000);
    var body = new Uint8Array(4 + hb.length + wav.length);
    new DataView(body.buffer).setUint32(0, hb.length, false); body.set(hb, 4); body.set(wav, 4 + hb.length);
    c.busy = true; c.sent++;
    var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
    fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'application/x-jawna-mua' }, body: body, cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then(function (r) {
        clearTimeout(tm);
        if (r.status === 404 || r.status === 405 || r.status === 415) { off = true; throw new Error('off'); }
        if (!r.ok) throw new Error('mua ' + r.status);
        return r.json();
      })
      .then(function (j) { fails = 0; got(c, st, g, j, pcm); }, function () { clearTimeout(tm); if (++fails >= 3) off = true; })
      .then(function () { c.busy = false; if (off) { c.q = []; return; } pump(c); });
  }
  function got(c, st, g, j, pcm) {
    if (cur !== c || !j || !Array.isArray(j.marks)) return;
    var k = Math.min(pcm.length, Math.round((+j.keep || 0) * 16000));
    if (k > 0 && !g.fin) { c.carry = pcm.slice(pcm.length - k); if (c.settling && !c.q.length) c.q.push({ pcm: new Int16Array(0), t: g.t, fin: true }); }
    if (j.heard > 0 && j.next > 0) c.at = Math.max(c.at, st + j.next);
    if (c.ok && !c.ok()) return;
    j.marks.forEach(function (m) {
      var r = mark(c, st + (m.i | 0), m.t, g.t);
      if (r) { c.n++; try { c.apply(r); } catch (_) {} }
    });
    clean(c, st, g.ctx | 0, j);
  }
  

  function clean(c, st, ctx, j) {
    var C = window.JawnaTasmeeCore, sess = c.sess; if (!C || !sess || sess !== c.getSess() || !(j.heard > 0)) return;
    var n = (j.next | 0) - ctx, marked = {};
    j.marks.forEach(function (m) { marked[st + (m.i | 0)] = 1; });
    if (n <= 0 || j.heard < n - j.marks.length) return;    
    var ok = sess.muaOk || (sess.muaOk = {}), changed = [];
    for (var k = st + ctx; k < st + (j.next | 0); k++) {
      if (marked[k] || c.marked[k] || !c.words[k]) continue;
      ok[k] = 1;
      if (promote(sess, k)) changed.push(k);
    }
    if (changed.length) try { c.apply({ changed: changed, mistakes: [], done: false, held: 0 }); } catch (_) {}
  }
   
  function promote(sess, k) {
    var ST = window.JawnaTasmeeCore.ST;
    if (!sess.muaOk || !sess.muaOk[k] || sess.status[k] !== ST.unsure || sess.heard[k] || (sess.contradictions || {})[k]) return false;
    sess.status[k] = ST.correct; return true;
  }
  function mark(c, j, t, ms) {
    var C = window.JawnaTasmeeCore, sess = c.sess; if (!C || !sess || sess !== c.getSess() || !c.words[j] || c.marked[j]) return null;
    var ST = C.ST, wd = c.words[j];
    if (t === 'extra') {
      var ex = { type: 'extra', j: j, s: wd.s, a: wd.a, w: wd.w, heard: '', t: ms, src: 'mua' };
      sess.extras.push(ex); sess.mistakes.push(ex); c.marked[j] = ex;
      return { changed: [], mistakes: [ex], done: false, held: 0 };
    }
    var s = sess.status[j];
    if (s !== ST.hidden && s !== ST.correct && s !== ST.unsure) return null;    
    var type = t === 'missed' ? 'missed' : 'incorrect';
    sess.status[j] = type === 'incorrect' ? ST.incorrect : ST.missed;
    var mk = { type: type, j: j, s: wd.s, a: wd.a, w: wd.w, heard: '', t: ms, src: 'mua' };
    sess.mistakes.push(mk); c.marked[j] = mk;
    var stop = !!sess.opt.stopAtMistake;
    if (stop) { sess.pos = j; sess.carry = []; sess.carryT = []; sess.carryX = []; }
    return { changed: [j], mistakes: [mk], done: false, held: 0, stopped: stop };
  }
   
  function settle(ms) {
    var c = cur; if (!c) return null;
    c.settling = true; flush(true);
    var t0 = Date.now();
    return new Promise(function (res) { (function w() { if (cur !== c || (!c.busy && !c.q.length) || Date.now() - t0 > (ms || 3000)) res(); else setTimeout(w, 100); })(); });
  }
  function end() { var c = cur; cur = null; if (c) last = { n: c.n, sent: c.sent }; }
  function info() { return { off: off, active: !!cur, marks: cur ? cur.n : last.n, sent: cur ? cur.sent : last.sent, at: cur ? cur.at : 0 }; }
   
  function recheck(sess, r) {
    if (!r || !sess || !sess.muaOk || !window.JawnaTasmeeCore) return;
    (r.changed || []).forEach(function (k) { promote(sess, k); });
    if (r.unsure) r.unsure = r.unsure.filter(function (k) { return sess.status[k] === window.JawnaTasmeeCore.ST.unsure; });
  }
  window.JawnaMua = { recheck: recheck, start: start, push: push, flush: flush, settle: settle, end: end, info: info };
})();
