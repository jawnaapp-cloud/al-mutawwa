

(function (root) {
  'use strict';
  var RATE = 16000;

   
   
  function Resampler(inRate) {
    this.ratio = inRate / RATE; this.buf = new Float32Array(0); this.pos = 0;
  }
  Resampler.prototype.push = function (input) {
    var b = new Float32Array(this.buf.length + input.length); b.set(this.buf); b.set(input, this.buf.length);
    var r = this.ratio, n = Math.max(0, Math.floor((b.length - this.pos) / r)), out = new Int16Array(n), p = this.pos;
    for (var k = 0; k < n; k++) {
      var s0 = Math.floor(p), s1 = Math.max(s0 + 1, Math.floor(p + r)), sum = 0;
      for (var i = s0; i < s1; i++) sum += b[i];
      var v = sum / (s1 - s0); v = v < -1 ? -1 : v > 1 ? 1 : v;
      out[k] = v < 0 ? v * 32768 : v * 32767;
      p += r;
    }
    var drop = Math.floor(p); this.buf = b.slice(drop); this.pos = p - drop;
    return out;
  };

   
   
   
  var FRAME = 320;  
  function Segmenter(opt) {
    opt = opt || {};
    this.endSilence = opt.endSilence || 380;      
    this.minSpeech = opt.minSpeech || 360;      
    this.maxLen = opt.maxLen || 20000;          
    this.overlap = opt.overlap != null ? opt.overlap : 0;         
    this.preroll = opt.preroll || 320;          
    this.keepFull = !!opt.keepFull;
    this.detectStall = !!opt.detectStall;
    this.onSegment = opt.onSegment || function () {};
    this.reset();
  }
  Segmenter.prototype.reset = function () {
    this.holdFrames = []; this.holdT0 = null; this.lastFrame = null; this.stallMs = 0; this.packetHistory = []; this.freshFrames = 0; this.staleInput = false;
    this.pending = new Int16Array(0);
    this.ring = [];            
    this.seg = null;           
    this.noise = 0.003; this.speech = 0.03; this.voicedRun = 0; this.samples = 0; this.level = 0; this.serial = 0;
  };
  Segmenter.prototype.push = function (pcm) {
    var b = pcm;
    if (this.pending.length) { b = new Int16Array(this.pending.length + pcm.length); b.set(this.pending); b.set(pcm, this.pending.length); }
    var off = 0;
    for (; off + FRAME <= b.length; off += FRAME) this.frame(b.slice(off, off + FRAME));
    this.pending = b.slice(off);
  };
  Segmenter.prototype.frame = function (f) {
     
     
    if (this.detectStall) {
       
       
      var lo = 32767, hi = -32768;
      for (var q = 0; q < f.length; q++) { if (f[q] < lo) lo = f[q]; if (f[q] > hi) hi = f[q]; }
      var nontrivial = hi - lo > 256;
      var same = nontrivial && this.lastFrame && f.every(function (v, k) { return Math.abs(v - this.lastFrame[k]) <= 2; }, this);
      this.stallMs = same ? this.stallMs + 20 : 0; this.lastFrame = f.slice();
       
       
      var packet = nontrivial && f.every(function (v, k) { return k < FRAME / 2 || Math.abs(v - f[k - FRAME / 2]) <= 2; });
      this.packetHistory.push(packet ? 1 : 0); if (this.packetHistory.length > 10) this.packetHistory.shift();
      this.freshFrames = same || packet ? 0 : this.freshFrames + 1;
      if (this.stallMs >= 100 || (this.packetHistory.length === 10 && this.packetHistory.reduce(function (a, b) { return a + b; }, 0) >= 5)) this.staleInput = true;
      if (this.freshFrames >= 2) this.staleInput = false;
      if (this.staleInput) f.fill(0);
    }
     
     
    var sum = 0, mean = 0; for (var i = 0; i < f.length; i++) { var x = f[i] / 32768; sum += x * x; mean += x; }
    mean /= f.length;
    var rms = Math.sqrt(Math.max(0, sum / f.length - mean * mean));
    this.level = rms;
     
    if (rms < this.noise) this.noise = this.noise * 0.8 + rms * 0.2; else this.noise = Math.min(0.05, this.noise * 1.0015 + 0.000002);
     
     
    if (rms > this.noise * 4 && rms > 0.008) this.speech = this.speech * 0.985 + rms * 0.015;
    var on = Math.max(this.noise * 3.2, this.speech * 0.25, 0.0065), off = Math.max(this.noise * 2.0, this.speech * 0.16, 0.0045);
    var t = this.samples; this.samples += f.length;
    var ms = 1000 * FRAME / RATE;
    if (!this.seg) {
      this.ring.push(f); if (this.ring.length > this.preroll / ms) this.ring.shift();
      this.voicedRun = rms > on ? this.voicedRun + 1 : 0;
      if (this.voicedRun >= 3) {
        var frames = this.ring.slice(); this.ring = [];
        this.seg = { id: ++this.serial, frames: frames, rms: frames.map(function () { return 0; }), t0: this.samples - frames.length * FRAME, voiced: 3 * ms, quiet: 0 };
        this.seg.rms[this.seg.rms.length - 1] = rms;
      }
      return;
    }
    var s = this.seg; s.frames.push(f); s.rms.push(rms);
    if (rms > off) { s.voiced += ms; s.quiet = 0; } else s.quiet += ms;
    var len = (s.frames.length + this.holdFrames.length) * ms;
     
    var need = len >= 14000 ? 140 : len >= 6000 ? 220 : this.endSilence;
    if (s.quiet >= need) {
       
      var keep = s.frames.length - Math.max(0, Math.round((s.quiet - Math.min(200, need)) / ms));
      if (s.voiced >= this.minSpeech) this.emit(s.frames.slice(0, keep), s.t0, 'pause');
      this.seg = null; this.voicedRun = 0; this.ring = s.frames.slice(-Math.round(this.preroll / ms));
      return;
    }
    if (len >= this.maxLen) {
       
      var n = s.frames.length, from = Math.max(5, n - Math.round(6000 / ms)), to = n - Math.round(300 / ms), best = to, bestE = Infinity;
      for (var k = from; k < to; k++) { var e = s.rms[k] + s.rms[k + 1] + s.rms[k + 2] + s.rms[k + 3] + s.rms[k + 4]; if (e < bestE) { bestE = e; best = k + 2; } }
      this.emit(s.frames.slice(0, best + 1), s.t0, 'cut');
      var back = Math.max(0, best + 1 - Math.round(this.overlap / ms));
      this.seg = { id: ++this.serial, frames: s.frames.slice(back), rms: s.rms.slice(back), t0: s.t0 + back * FRAME, voiced: 0, quiet: 0 };
      for (k = 0; k < this.seg.rms.length; k++) if (this.seg.rms[k] > off) this.seg.voiced += ms;
    }
  };
   
  Segmenter.prototype.current = function (minMs) {
    var s = this.seg; if (!s || s.frames.length * 20 < (minMs || 1500) || s.voiced < this.minSpeech) return null;
    return { pcm: join(s.frames), t0: s.t0, len: s.frames.length, id: s.id, quiet: s.quiet };
  };
   
  Segmenter.prototype.trim = function (absSample) {
    var s = this.seg; if (!s) return;
    var n = Math.max(0, Math.min(s.frames.length - 1, Math.floor((absSample - s.t0) / FRAME)));
    if (!n) return;
    if (this.keepFull) { if (this.holdT0 == null) this.holdT0 = s.t0; this.holdFrames = this.holdFrames.concat(s.frames.slice(0, n)); }
    s.frames = s.frames.slice(n); s.rms = s.rms.slice(n); s.t0 += n * FRAME;
  };
   
  Segmenter.prototype.flush = function () {
    var s = this.seg; this.seg = null; this.voicedRun = 0; this.ring = [];
    if (s && s.voiced >= this.minSpeech) this.emit(s.frames, s.t0, 'flush');
  };
  Segmenter.prototype.emit = function (frames, t0, why) {
    var g = { pcm: join(frames), t0: t0, why: why };
    if (this.keepFull) { g.fullPcm = this.holdFrames.length ? join(this.holdFrames.concat(frames)) : g.pcm; g.fullT0 = this.holdT0 == null ? t0 : this.holdT0; }
    this.holdFrames = []; this.holdT0 = null;
    this.onSegment(g);
  };
  function join(frames) { var n = 0, i; for (i = 0; i < frames.length; i++) n += frames[i].length; var out = new Int16Array(n), o = 0; for (i = 0; i < frames.length; i++) { out.set(frames[i], o); o += frames[i].length; } return out; }

   
  function Streaming(seg, opt) {
    this.seg = seg; this.opt = opt; this.busy = false; this.epoch = 0;
    this.id = null; this.prev = []; this.hypotheses = []; this.fence = -Infinity; this.lastEnd = -Infinity; this.context = [];
  }
  Streaming.prototype.end = function (g) {
   
    g.evidenceReady = this.requestEpoch === this.epoch ? this.previewReq : null;
    g.hypotheses = this.hypotheses; this.hypotheses = [];
    this.epoch++; this.id = null; this.prev = []; this.lastEnd = -Infinity; this.context = [];
    g.fence = this.fence;  
     
    if (g.pcm) this.fence = Math.max(this.fence, g.t0 + g.pcm.length);
    return g;
  };
  Streaming.prototype.words = function (res, g) {
    var fence = g.fence == null ? this.fence : g.fence;
    return (res.words || []).filter(function (w) {
      return (w.p == null || w.p >= 0.5) && g.t0 + ((w.start || 0) + (w.end || 0)) * RATE / 2 > fence;
    });
  };
  Streaming.prototype.result = function (res, g) {
    var ws = this.words(res, g), first = ws.length ? (res.words || []).indexOf(ws[0]) : 0;
    return { words: ws, verify: res.verify, codec: res.codec, context: (res.words || []).slice(0, first) };
  };
  Streaming.prototype.preview = function () {
    var self = this, cur = this.seg.current(300);
    if (this.busy || !cur || (this.opt.enabled && !this.opt.enabled())) return Promise.resolve();
    if (cur.id !== this.id) { this.id = cur.id; this.prev = []; this.lastEnd = -Infinity; }
    var end = cur.t0 + cur.pcm.length;
    if (end - this.lastEnd < RATE * 0.3) return Promise.resolve();
    this.busy = true; this.lastEnd = end;
    var epoch = this.epoch, history = this.hypotheses; this.requestEpoch = epoch;
    var request = this.opt.transcribe(cur.pcm).then(function (res) {
       
       
      history.push({ words: res.words || [], t0: cur.t0, samples: cur.pcm.length, codec: res.codec, quiet: cur.quiet });
      if (history.length > 50) history.shift();
      var s = self.seg.seg;
      if (epoch !== self.epoch || !s || s.id !== cur.id || (self.opt.enabled && !self.opt.enabled())) return;
      var view = self.result(res, cur), ws = view.words, old = self.prev, n = 0;
      function agrees(k) { return ws[k].w === old[k].w || !!(self.opt.agree && self.opt.agree(ws[k], old[k], k, ws, view.context)); }
      while (n < Math.min(ws.length - 1, old.length) && agrees(n) &&
             ws[n].end > ws[n].start && cur.t0 + ws[n].end * RATE <= end - RATE * 0.2) n++;
       
       
      if (n === ws.length - 1 && old[n] && ws[n] && agrees(n) &&
          ws[n].p >= 0.9 && old[n].p >= 0.9 && ws[n].end > ws[n].start &&
          cur.t0 + ws[n].end * RATE <= end - RATE * 0.3 && self.opt.tail && self.opt.tail(ws, view.context, history, cur.t0)) n++;
      self.prev = ws;
       
      if (self.opt.heard) self.opt.heard(ws);
      if (n && self.opt.boundary) n = self.opt.boundary(ws, n, view.context, history, cur.t0);
      if (!n) return;
      var last = ws[n - 1], next = ws[n], stop = cur.t0 + last.end * RATE;
       
      var boundary = next ? Math.max(stop, (stop + cur.t0 + next.start * RATE) / 2) : stop;
      var pcm = cur.pcm.slice(0, Math.min(cur.pcm.length, Math.ceil(last.end * RATE + RATE * 0.06)));
       
      self.fence = boundary; self.prev = ws.slice(n);
      ws.slice(0, n).forEach(function (w) { self.context.push(cur.t0 + w.start * RATE); });
      self.context = self.context.slice(-2);
       
      self.seg.trim(Math.max(cur.t0, self.context[0] - RATE * 0.36));
      self.opt.commit({ pcm: pcm, t0: cur.t0, why: 'stream', codec: view.codec, words: ws.slice(0, n), context: view.context, lookahead: ws.slice(n) });
    }).catch(function (e) { if (self.opt.error) self.opt.error(e); }).then(function () { self.busy = false; });
    this.previewReq = request; return request;
  };

   
  function encodeWav(pcm, rate) {
    rate = rate || RATE;
    var n = pcm.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf), i;
    function str(o, s) { for (var k = 0; k < s.length; k++) v.setUint8(o + k, s.charCodeAt(k)); }
    str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true);
    v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 2, true);
    for (i = 0; i < n; i++) v.setInt16(44 + i * 2, pcm[i], true);
    return new Uint8Array(buf);
  }

   
  function lin2ulaw(s) {
    var sign = s < 0 ? 0x80 : 0; if (sign) s = -s; if (s > 32635) s = 32635; s += 0x84;
    var exp = 7; for (var mask = 0x4000; (s & mask) === 0 && exp > 0; exp--, mask >>= 1) {}
    return ~(sign | (exp << 4) | ((s >> (exp + 3)) & 0x0F)) & 0xFF;
  }
  function encodeWavMulaw(pcm, rate) {
    rate = rate || RATE;
    var n = pcm.length, buf = new ArrayBuffer(44 + n + (n & 1)), v = new DataView(buf), i;
    function str(o, s) { for (var k = 0; k < s.length; k++) v.setUint8(o + k, s.charCodeAt(k)); }
    str(0, 'RIFF'); v.setUint32(4, 36 + n + (n & 1), true); str(8, 'WAVE'); str(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 7, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true);
    v.setUint32(28, rate, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); str(36, 'data'); v.setUint32(40, n, true);
    for (i = 0; i < n; i++) v.setUint8(44 + i, lin2ulaw(pcm[i]));
    return new Uint8Array(buf);
  }

  var api = { RATE: RATE, Resampler: Resampler, Segmenter: Segmenter, Streaming: Streaming, encodeWav: encodeWav, encodeWavMulaw: encodeWavMulaw };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.JawnaTasmeeAsr = api;
})(typeof window !== 'undefined' ? window : this);
