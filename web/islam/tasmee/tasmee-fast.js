

(function (root) {
  'use strict';
  var RATE = 16000, SHIFT = 160, LEN = 400, NFFT = 512, BINS = 80, EPS = 1.1920928955078125e-07;
  var VOCAB = ['', 'ء', 'ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي', ' '];
  var SEP = 30, FRAME_S = 0.04;  

   
  function melf(f) { return 1127 * Math.log(1 + f / 700); }
  var BANKS = (function () {
    var bins = NFFT / 2, width = RATE / NFFT, lo = melf(20), hi = melf(RATE / 2 - 400), d = (hi - lo) / (BINS + 1);
    var out = [];
    for (var b = 0; b < BINS; b++) {
      var l = lo + b * d, c = lo + (b + 1) * d, r = lo + (b + 2) * d, row = { start: -1, w: [] };
      for (var i = 0; i < bins; i++) {
        var m = melf(width * i), v = 0;
        if (m > l && m < r) v = m <= c ? (m - l) / (c - l) : (r - m) / (r - c);
        if (v > 0) { if (row.start < 0) row.start = i; row.w[i - row.start] = Math.fround(v); }
        else if (row.start >= 0 && row.w.length && i > row.start) {   }
      }
      for (var k = 0; k < row.w.length; k++) if (row.w[k] === undefined) row.w[k] = 0;
      out.push(row);
    }
    return out;
  })();
  var WIN = (function () {
    var w = new Float32Array(LEN);
    for (var i = 0; i < LEN; i++) w[i] = Math.pow(0.5 - 0.5 * Math.cos(2 * Math.PI * i / (LEN - 1)), 0.85);
    return w;
  })();
   
  var REV = new Uint16Array(NFFT), COS = new Float64Array(NFFT / 2), SIN = new Float64Array(NFFT / 2);
  (function () {
    var bits = Math.log2(NFFT);
    for (var i = 0; i < NFFT; i++) { var r = 0; for (var b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b); REV[i] = r; }
    for (var k = 0; k < NFFT / 2; k++) { COS[k] = Math.cos(-2 * Math.PI * k / NFFT); SIN[k] = Math.sin(-2 * Math.PI * k / NFFT); }
  })();
  var re = new Float64Array(NFFT), im = new Float64Array(NFFT), frame = new Float64Array(LEN);
  function fft() {
    for (var i = 0; i < NFFT; i++) { var j = REV[i]; if (j > i) { var t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (var size = 2; size <= NFFT; size <<= 1) {
      var half = size >> 1, step = NFFT / size;
      for (var s = 0; s < NFFT; s += size) {
        for (var k = 0; k < half; k++) {
          var c = COS[k * step], sn = SIN[k * step], a = s + k, b = a + half;
          var tr = re[b] * c - im[b] * sn, ti = re[b] * sn + im[b] * c;
          re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        }
      }
    }
  }
   
  function fbank(wave) {
    var n = wave.length, T = Math.floor((n + SHIFT / 2) / SHIFT), out = new Float32Array(T * BINS);
    for (var t = 0; t < T; t++) {
      var base = t * SHIFT + SHIFT / 2 - LEN / 2, mean = 0, i;
      for (i = 0; i < LEN; i++) {
        var x = base + i;
        if (x < 0) x = -x - 1;
        if (x >= n) x = 2 * n - 1 - x;
        if (x < 0) x = 0; if (x > n - 1) x = n - 1;
        frame[i] = Math.fround(wave[x]); mean += frame[i];
      }
      mean /= LEN;
      for (i = 0; i < LEN; i++) frame[i] -= mean;
      re[0] = frame[0] * (1 - 0.97) * WIN[0];
      for (i = 1; i < LEN; i++) re[i] = (frame[i] - 0.97 * frame[i - 1]) * WIN[i];
      for (i = LEN; i < NFFT; i++) re[i] = 0;
      for (i = 0; i < NFFT; i++) im[i] = 0;
      fft();
      var o = t * BINS;
      for (var b = 0; b < BINS; b++) {
        var row = BANKS[b], acc = 0;
        for (var k = 0; k < row.w.length; k++) { var q = row.start + k; acc += (re[q] * re[q] + im[q] * im[q]) * row.w[k]; }
        out[o + b] = Math.log(acc < EPS ? EPS : acc);
      }
    }
    return { data: out, frames: T };
  }

   
   
  var ort = null, session = null;
  function load(ortLib, modelBytesOrUrl, opts) {
    ort = ortLib;
    return ort.InferenceSession.create(modelBytesOrUrl, Object.assign({ executionProviders: ['wasm'], graphOptimizationLevel: 'all' }, opts || {}))
      .then(function (s) { session = s; return s; });
  }
  function greedy(d, len, V, from) {
    var words = [], cur = '', f0 = -1, f1 = -1, prev = 0;
    for (var t = 0; t < len; t++) {
      var best = 0, bv = -1e30, o = t * V;
      for (var v = 0; v < V; v++) if (d[o + v] > bv) { bv = d[o + v]; best = v; }
      if (best !== 0 && best !== prev) {
        if (best === SEP) { if (cur) words.push({ w: cur, f0: from + f0 * 4, f1: from + f1 * 4 }); cur = ''; f0 = -1; }
        else { if (f0 < 0) f0 = t; cur += VOCAB[best]; f1 = t; }
      }
      prev = best;
    }
    if (cur) words.push({ w: cur, f0: from + f0 * 4, f1: from + f1 * 4 });
    words.lp = { d: d, len: len, V: V, from: from };    
    return words;
  }
   
  function runWasm(feats, T, from) {
    if (T < 8) return Promise.resolve([]);
    var x = new ort.Tensor('float32', feats, [1, T, BINS]);
    var xl = new ort.Tensor('int64', BigInt64Array.from([BigInt(T)]), [1]);
    return session.run({ x: x, x_lens: xl }).then(function (r) {
      var lp = r.log_probs, len = r.log_probs_len ? Number(r.log_probs_len.data[0]) : lp.dims[1];
      return greedy(lp.data, len, lp.dims[2], from);
    });
  }
   
  function decode(wave) {
    var f = fbank(wave);
    return runWasm(f.data, f.frames, 0).then(function (ws) {
      return ws.map(function (x) { return { w: x.w, t0: x.f0 * 0.01, t1: x.f1 * 0.01 }; });
    });
  }

  

  function Frames(maxSec) {
    this.max = Math.round((maxSec || 90) * 100);
    this.wave = new Float32Array(16000 * 8); this.n = 0; this.base = 0;    
    this.feat = new Float32Array(this.max * BINS); this.nf = 0;           
  }
  Frames.prototype.push = function (pcm) {      
    if (this.n + pcm.length > this.wave.length) {
      var keep = Math.min(this.n, 32000), drop = this.n - keep;    
      if (keep + pcm.length > this.wave.length) { var w = new Float32Array((keep + pcm.length) * 2); w.set(this.wave.subarray(drop, this.n)); this.wave = w; }
      else this.wave.copyWithin(0, drop, this.n);
      this.base += drop; this.n = keep;
    }
    var sc = pcm instanceof Int16Array ? 1 / 32768 : 1;
    for (var i = 0; i < pcm.length; i++) this.wave[this.n + i] = pcm[i] * sc;
    this.n += pcm.length;
    var end = this.base + this.n, made = this.nf;
    while (this.nf * SHIFT + SHIFT / 2 + LEN / 2 <= end && this.nf < this.max) this.frame(this.nf++);
    return made;     
  };
  Frames.prototype.frame = function (t) {
    var start = t * SHIFT + SHIFT / 2 - LEN / 2, mean = 0, i;
    for (i = 0; i < LEN; i++) {
      var x = start + i;
      if (x < 0) x = -x - 1;
      var k = x - this.base;
      frame[i] = k >= 0 && k < this.n ? this.wave[k] : 0;
      mean += frame[i];
    }
    mean /= LEN;
    for (i = 0; i < LEN; i++) frame[i] -= mean;
    re[0] = frame[0] * (1 - 0.97) * WIN[0];
    for (i = 1; i < LEN; i++) re[i] = (frame[i] - 0.97 * frame[i - 1]) * WIN[i];
    for (i = LEN; i < NFFT; i++) re[i] = 0;
    for (i = 0; i < NFFT; i++) im[i] = 0;
    fft();
    var o = t * BINS;
    for (var b = 0; b < BINS; b++) {
      var row = BANKS[b], acc = 0;
      for (var q2 = 0; q2 < row.w.length; q2++) { var q = row.start + q2; acc += (re[q] * re[q] + im[q] * im[q]) * row.w[q2]; }
      this.feat[o + b] = Math.log(acc < EPS ? EPS : acc);
    }
  };
  Frames.prototype.slice = function (from, to) { return this.feat.subarray(from * BINS, to * BINS); };
   
  Frames.prototype.rebase = function (keep) {
    var d = Math.max(0, this.nf - keep);
    if (!d) return 0;
    this.feat.copyWithin(0, d * BINS, this.nf * BINS);
    this.nf -= d; this.base -= d * SHIFT;
    return d;
  };
  Frames.prototype.full = function () { return this.nf >= this.max; };

   
  var FOLD = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ٲ': 'ا', 'ٳ': 'ا', 'ى': 'ي', 'ئ': 'ي', 'ے': 'ي', 'ی': 'ي', 'ؤ': 'و', 'ة': 'ه', 'ک': 'ك' };
  var LET = 'ءابتثجحخدذرزسشصضطظعغفقكلمنهوي';
  function normWord(w) {
    var o = '';
    for (var i = 0; i < w.length; i++) { var c = FOLD[w[i]] || w[i]; if (LET.indexOf(c) >= 0) o += c; }
    return o;
  }
   
  function normalize(text) {
    var out = [];
    String(text).split(/\s+/).forEach(function (w) {
      w = normWord(w);
      if ((w === 'ا' || w === 'ي') && out.length) out[out.length - 1] += w;
      else if (w) out.push(w);
    });
    return out;
  }
  function skel(w) { return w.replace(/[اء]/g, ''); }
  function lev(a, b) {
    var prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      for (j = 1; j <= b.length; j++) cur[j] = Math.min(cur[j - 1] + 1, prev[j] + 1, prev[j - 1] + (a[i - 1] !== b[j - 1] ? 1 : 0));
      prev = cur;
    }
    return prev[b.length];
  }
  function sim(h, w) {
    var a = skel(h), b = skel(w);
    if (!a || !b) return a === b ? 1 : 0;
    return 1 - lev(a, b) / Math.max(a.length, b.length);
  }

   
   
   
   
   
  var CHI = {}; for (var ci = 1; ci < SEP; ci++) CHI[VOCAB[ci]] = ci;
  var P = { GOK: -1.2, GBAD: -2.0, SPAN: 2, PAUSEMK: 0, NEAR: 0, G1: -9, GFIN: -2.5, ENDL: 0, GPAUSE: -3 };
  function wordScore(lp, word, a, b) {
    var d = lp.d, V = lp.V, L = [], k, t, s;
    for (k = 0; k < word.length; k++) if (CHI[word[k]]) L.push(CHI[word[k]]);
    var n = L.length;
    if (!n) return 0;
    a = Math.max(0, a | 0); b = Math.min(lp.len - 1, b | 0);
    if (b - a + 1 < n) return -9;
    var S = 2 * n + 3, NEG = -1e9, prev = new Float64Array(S), cur = new Float64Array(S), GA = S - 1;
    for (t = a; t <= b; t++) {
      var o = t * V, best = d[o];
      for (var v = 1; v < V; v++) if (d[o + v] > best) best = d[o + v];
      var bl = Math.max(d[o], d[o + SEP]) - best;
      for (s = 0; s < S; s++) {
        var e, m;
        if (s === 0) { cur[0] = t === a ? 0 : prev[0]; continue; }
        if (s === GA) { m = t === a ? NEG : Math.max(prev[GA], prev[GA - 1], prev[GA - 2]); cur[s] = m; continue; }
        var q = s - 1, isL = q & 1, kk = q >> 1;     
        if (!isL) {
          e = bl;
          m = t === a ? (kk === 0 ? 0 : NEG) : Math.max(prev[s], kk > 0 ? prev[s - 1] : NEG, kk === 0 ? prev[0] : NEG);
        } else {
          e = d[o + L[kk]] - best;
          if (t === a) m = kk === 0 ? 0 : (kk === 1 && word.charAt(0) === 'ا' ? -1.5 : NEG);
          else {
            m = Math.max(prev[s], prev[s - 1], kk === 0 ? prev[0] : NEG, kk > 0 && L[kk] !== L[kk - 1] ? prev[s - 2] : NEG);
            if (kk > 0 && L[kk - 1] === CHI['ا']) m = Math.max(m, prev[s - 3] - 1.5, kk > 1 && L[kk] !== L[kk - 2] ? prev[s - 4] - 1.5 : NEG);
          }
        }
        cur[s] = m + e;
      }
      var tmp = prev; prev = cur; cur = tmp;
    }
    return Math.max(prev[GA], prev[GA - 1], prev[GA - 2]) / n;
  }

   
  var OK = 0.65, MERGE = 0.85;
  

  function align(exp, heard, cur) {
    var n = exp.length, m = heard.length, NEG = -1e9, S = [], B = [], i, j;
    if (cur == null) cur = 0;
     
     
    for (i = 0; i <= n; i++) { S.push(new Array(m + 1).fill(NEG)); B.push(new Array(m + 1).fill(null)); if (i <= cur) S[i][0] = -0.05 * (cur - i); }
    function up(i2, j2, sc, bk) { if (sc > S[i2][j2]) { S[i2][j2] = sc; B[i2][j2] = bk; } }
    for (i = 0; i <= n; i++) for (j = 0; j <= m; j++) {
      var v = S[i][j];
      if (v === NEG) continue;
      if (i < n && j < m) {
        var s = sim(heard[j], exp[i]);
        up(i + 1, j + 1, v + (s >= OK ? 2 * s : -0.6), [i, j, s >= OK ? 'ok' : 'wrong']);
         
        if (i + 1 < n && sim(heard[j], exp[i] + exp[i + 1]) >= MERGE) up(i + 2, j + 1, v + 3, [i, j, 'merge']);
        if (j + 1 < m && s < OK && sim(heard[j] + heard[j + 1], exp[i]) >= MERGE) up(i + 1, j + 2, v + 2, [i, j, 'split']);
      }
      if (i < n) up(i + 1, j, v - 1, [i, j, 'skip']);
      if (j < m) up(i, j + 1, v - (j === 0 || !B[i][j] ? 0.15 : 0.5), [i, j, 'extra']);
    }
    var bi = 0;
    for (i = 1; i <= n; i++) if (S[i][m] > S[bi][m]) bi = i;
    var res = {};
    i = bi; j = m;
    while (B[i][j]) {
      var bk = B[i][j], pi = bk[0], pj = bk[1], k = bk[2];
      if (k === 'ok' || k === 'wrong') res[pi] = [k, pj];
      else if (k === 'merge') { res[pi] = ['ok', pj]; res[pi + 1] = ['ok', pj]; }
      else if (k === 'split') res[pi] = ['ok', pj + 1];
      else if (k === 'skip') res[pi] = ['skip', null];
      i = pi; j = pj;
    }
    var keys = Object.keys(res).map(Number).sort(function (a, b) { return a - b; });
    while (keys.length && res[keys[keys.length - 1]][0] === 'skip') delete res[keys.pop()];
    while (keys.length && res[keys[0]][0] === 'skip') delete res[keys.shift()];
    return res;
  }

  

   
   
  function letterConfidence(lp, word) {
    if (!lp || !word || lp.V !== VOCAB.length) return null;
    var start = Math.max(0, Math.round((word.t0 * 100 - lp.from) / 4));
    var end = Math.min(lp.len - 1, Math.round((word.t1 * 100 - lp.from) / 4));
    var literal = '', previous = -1, peaks = [];
    for (var t = start; t <= end; t++) {
      var off = t * lp.V, k = 0;
      for (var v = 1; v < lp.V; v++) if (lp.d[off + v] > lp.d[off + k]) k = v;
      if (k > 0 && k !== SEP) {
        if (k !== previous) { literal += VOCAB[k]; peaks.push(lp.d[off + k]); }
        else peaks[peaks.length - 1] = Math.max(peaks[peaks.length - 1], lp.d[off + k]);
      }
      previous = k;
    }
    return literal === word.w && peaks.length ? Math.exp(Math.min.apply(null, peaks)) : null;
  }
  function Tracker(expected, start) {
    this.exp = expected; this.i = start || 0; this.prev = {}; this.prev2 = {}; this.tent = this.i; this.end = 0;
    this.moved = null; this.jumpKey = ''; this.seen = {}; this.observed = {};
  }
  Tracker.prototype.done = function () { return this.i >= this.exp.length; };
  Tracker.prototype.shift = function (sec) { this.end -= sec; if (this.moved != null) this.moved -= sec; };
  

  Tracker.prototype.jump = function (heard) {
    var best = -1, here = this.exp[this.i];
     
    for (var h = 0; h < heard.length; h++) if (sim(heard[h], here) >= OK) { this.jumpKey = ''; return -1; }
    for (var j = 0; j + 2 < heard.length && best < 0; j++) {       
      for (var p = this.i + 1; p + 1 < this.exp.length && p <= this.i + 40; p++) {
        if (sim(heard[j], this.exp[p]) >= 0.85 && sim(heard[j + 1], this.exp[p + 1]) >= 0.85) { best = p; break; }
      }
    }
    var key = best < 0 ? '' : String(best);
    var ok = key && key === this.jumpKey;
    this.jumpKey = key;
    return ok ? best : -1;
  };
  Tracker.prototype.feed = function (words, now, pause, final) {
    if (this.moved == null) this.moved = now;
    var heard = words.map(function (w) { return w.w; }), k0 = Math.max(0, this.i - 6), self = this;
    if (!final && now - this.moved > 5 && heard.length >= 3) {
      var p = this.jump(heard);
      if (p > this.i) {
        var skips = [];
        for (var q = this.i; q < p; q++) skips.push({ i: q, kind: (this.seen[q] || 0) >= 2 ? 'unsure' : 'skip', heard: '', t: this.end });
        this.i = p; this.moved = now; this.prev = {}; this.prev2 = {};
        return skips;
      }
    }
    var r0 = align(this.exp.slice(k0, this.i + heard.length + 4), heard, this.i - k0), res = {}, out = [];
    Object.keys(r0).forEach(function (k) { res[k0 + Number(k)] = r0[k]; });
     
     
    var firm = [], resF = {};
    for (var fj = 0; fj < words.length; fj++) if (now - words[fj].t1 >= 0.5) firm.push(heard[fj]);
    if (firm.length < heard.length) {
      var rf = align(this.exp.slice(k0, this.i + firm.length + 4), firm, this.i - k0);
      Object.keys(rf).forEach(function (k) { resF[k0 + Number(k)] = rf[k]; });
    } else resF = null;
     
    var lp = words.lp || null, gs = {};
    if (lp) {
      var mf = function (t) { return Math.round((t * 100 - lp.from) / 4); }, raw = res, adj = {};
      Object.keys(raw).forEach(function (k) { adj[k] = raw[k]; });
      for (var ai = this.i; ai < this.i + 10 && raw[ai]; ai++) {
        var ak = raw[ai][0], aj = raw[ai][1], ahs = aj != null ? sim(heard[aj], this.exp[ai]) : 0;
        if (ak === 'ok' && (ahs >= 0.99 || !P.NEAR)) continue;
        var L = null, Rr = null;
        for (var li = ai - 1; li >= k0 && L == null; li--) if (raw[li] && raw[li][0] === 'ok' && raw[li][1] != null && raw[li][1] !== aj) L = words[raw[li][1]].t1;
        for (var ri = ai + 1; raw[ri] && Rr == null; ri++) if (raw[ri][0] === 'ok' && raw[ri][1] != null && raw[ri][1] !== aj) Rr = words[raw[ri][1]].t0;
        if (L == null && this.end > 0 && P.ENDL) L = this.end;    
        var a = L == null ? 0 : mf(L) + 1 - P.SPAN, b = Rr == null ? lp.len - 1 : mf(Rr) - 1 + P.SPAN;
        var g = wordScore(lp, this.exp[ai], a, b);
        gs[ai] = g;
        var nk = ak;
        if (ak !== 'ok' && g >= (final ? P.GFIN : P.GOK)) nk = 'ok';    
        else if (ak === 'wrong' && ahs >= 0.45 && g >= P.GBAD) nk = 'ok';
        else if (ak === 'ok' && P.NEAR && g < P.GBAD && aj != null) nk = 'wrong';
        if (api.onCand) api.onCand({ i: ai, raw: ak, g: g, hs: ahs, j: aj, now: now });
        if (nk !== ak) adj[ai] = [nk, aj, 'a'];
      }
      res = adj;
    }
    var lastJ = heard.length - 1, keys = Object.keys(res).map(Number);
    var previousWords = this.observed, currentWords = {};
    keys.forEach(function (i) {
      var j = res[i][1], word = j == null ? null : words[j];
      if (word) currentWords[i] = { word: word, p: letterConfidence(lp, word) };
    });
    this.observed = currentWords;
     
     
    for (var si2 = 0; si2 < keys.length; si2++) {
      var sk = keys[si2], sr = res[sk];
      if (sk > this.i && sr[0] === 'ok' && sr[1] != null && (sr[1] < lastJ ? sim(heard[sr[1]], this.exp[sk]) >= 0.8 : sim(heard[sr[1]], this.exp[sk]) >= 0.99)) this.seen[sk] = (this.seen[sk] || 0) + 1;
    }
    var oks = keys.filter(function (i) { return res[i][0] === 'ok' && i >= self.i; });
    this.tent = oks.length ? Math.max.apply(null, oks) + 1 : this.i;
    for (var i = this.i; i < this.exp.length; i++) {
      if (!res[i]) break;
      var kind = res[i][0], j = res[i][1];
      var stable = !!this.prev[i] && this.prev[i][0] === kind;
      var hs = j != null ? sim(heard[j], this.exp[i]) : 0, safe;
      if (!lp && kind === 'wrong' && hs >= 0.45) kind = 'ok';    
      if (final) safe = true;
      else if (kind === 'ok' && pause) safe = true;       
      else if (kind === 'ok') {
         
         
        var stable2 = stable && !!this.prev2[i] && this.prev2[i][0] === kind;
        if (j == null) {    
          var nx = keys.filter(function (i2) { return i2 > i && res[i2][0] === 'ok' && res[i2][1] != null; }).sort(function (a, b) { return a - b; })[0];
          safe = stable && nx != null && res[nx][1] < lastJ;
        } else safe = (j < lastJ && (stable || hs >= 0.99)) || (hs >= 0.99 && stable2);
      }
      else {
        var later = keys.filter(function (i2) { return i2 > i && res[i2][0] === 'ok' && res[i2][1] != null && sim(heard[res[i2][1]], self.exp[i2]) >= 0.8; })
          .sort(function (a, b) { return a - b; });
         
         
         
         
        var need = lp && gs[i] != null && gs[i] < P.G1 ? 1 : 2;
        safe = stable && !!this.prev2[i] && this.prev2[i][0] === kind && later.length >= need && res[later[0]][1] < lastJ && now >= 1.5 &&
          now - words[res[later[0]][1]].t1 >= 0.6 && (!resF || (!!resF[i] && resF[i][0] === kind));
         
        if (!safe && pause && lp && P.PAUSEMK && gs[i] != null && gs[i] < P.GPAUSE) safe = stable && !!this.prev2[i] && this.prev2[i][0] === kind && later.length > 0 && now >= 1.5 &&
          (!resF || (!!resF[i] && resF[i][0] === kind));
      }
      if (!safe) break;
      var evidence = currentWords[i], prior = previousWords[i], p = evidence && evidence.p;
      var observed = evidence && evidence.word;
      var agreed = prior && observed && prior.word.w === observed.w && prior.p >= 0.80 &&
        Math.min(prior.word.t1, observed.t1) + 0.08 >= Math.max(prior.word.t0, observed.t0);
      if (observed && p >= 0.92 && (agreed || final && j < lastJ)) {
        kind = observed.w === this.exp[i] ? 'ok' : 'wrong';
      } else if (kind !== 'skip' || (this.seen[i] || 0) >= 2) kind = 'unsure';
      var t1 = j != null ? words[j].t1 : this.end;
      out.push({ i: i, kind: kind, heard: j != null ? heard[j] : '', confidence: p, t: t1 });
      this.end = Math.max(this.end, t1);
      this.i = i + 1;
      this.moved = now;
    }
    this.prev2 = this.prev;
    this.prev = res;
    return out;
  };

  var api = { P: P, wordScore: wordScore, fromLogProbs: greedy, RATE: RATE, BINS: BINS, fbank: fbank, load: load, decode: decode, runWasm: runWasm, greedy: greedy, Frames: Frames, normalize: normalize, normWord: normWord, sim: sim, align: align, Tracker: Tracker };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.JawnaTasmeeFast = api;
})(typeof window !== 'undefined' ? window : this);
