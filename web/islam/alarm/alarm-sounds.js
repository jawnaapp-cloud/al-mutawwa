 
 
 
 
 
(function (root) {
  'use strict';

  var KINDS = [
    { id: 'rain', name: 'المطر', sub: 'مطر متواصل هادئ' },
    { id: 'window', name: 'مطر خفيف على النافذة', sub: 'قطرات متفرقة على الزجاج' },
    { id: 'waves', name: 'أمواج البحر', sub: 'موج يتنفس ببطء' },
    { id: 'stream', name: 'جدول ماء', sub: 'ماء يجري بين الحصى' },
    { id: 'wind', name: 'نسيم الريح', sub: 'هبات ريح ناعمة' },
    { id: 'birds', name: 'طيور الفجر', sub: 'زقزقة خفيفة متباعدة' },
    { id: 'thunder_rain', name: 'مطر ورعد بعيد', sub: 'مطر متواصل مع رعد لطيف بعيد' },
    { id: 'roof_rain', name: 'مطر على السقف', sub: 'مطر غزير وحفيف قطرات على السقف' },
    { id: 'crickets', name: 'صراصير الليل', sub: 'جوقة ليلية ناعمة مع نسيم' },
    { id: 'forest', name: 'صباح الغابة', sub: 'أوراق تتحرك وطيور هادئة' },
    { id: 'cave', name: 'قطرات الكهف', sub: 'قطرات ماء وصدى فوق جدول هادئ' },
    { id: 'fire', name: 'حطب يتوهج', sub: 'طقطقة نار هادئة ومتواصلة' }
  ];
   
  var LEVEL = { rain: 0.12, window: 0.075, waves: 0.13, stream: 0.11, wind: 0.11, birds: 0.1, thunder_rain: 0.1, roof_rain: 0.1, crickets: 0.1, forest: 0.1, cave: 0.1, fire: 0.1 };

  function rng(seed) {
    var a = seed >>> 0;
    return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
   
  function Biquad(sr) { this.sr = sr; this.b0 = 1; this.b1 = this.b2 = this.a1 = this.a2 = 0; this.x1 = this.x2 = this.y1 = this.y2 = 0; }
  Biquad.prototype.set = function (type, f, q) {
    var w = 2 * Math.PI * Math.max(10, Math.min(f, this.sr * 0.45)) / this.sr, c = Math.cos(w), s = Math.sin(w), al = s / (2 * (q || 0.707)), a0 = 1 + al, b0, b1, b2;
    if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; } else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; } else { b0 = al; b1 = 0; b2 = -al; }
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = -2 * c / a0; this.a2 = (1 - al) / a0; return this;
  };
  Biquad.prototype.run = function (x) {
    var y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y; return y;
  };
  function pink(r) {
    var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    return function () {
      var w = r() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
      var o = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362; b6 = w * 0.115926; return o * 0.11;
    };
  }
  function brown(r) { var l = 0; return function () { l = (l + 0.02 * (r() * 2 - 1)) / 1.02; return l * 3.5; }; }
   
  function wander(r, sr, period) {
    var len = Math.max(1, Math.round(period * sr)), i = len, a = r(), b = r();
    return function () { if (i >= len) { i = 0; a = b; b = r(); len = Math.max(1, Math.round(period * sr * (0.6 + 0.8 * r()))); } var k = i++ / len; return a + (b - a) * (0.5 - 0.5 * Math.cos(Math.PI * k)); };
  }
  function panGains(p) { var a = (p + 1) * Math.PI / 4; return [Math.cos(a), Math.sin(a)]; }

   
  var MAKERS = {
    rain: function (L, R, sr, r) {
      var n = L.length, pl = pink(r), pr = pink(r), bl = brown(r), g = wander(r, sr, 3);
      var hl = new Biquad(sr).set('hp', 350), hr = new Biquad(sr).set('hp', 350), ll = new Biquad(sr).set('lp', 3800), lr = new Biquad(sr).set('lp', 3800), lo = new Biquad(sr).set('lp', 260);
      var dl = new Float32Array(n), dr = new Float32Array(n), i, k;
       
      var count = Math.round(n / sr * 140);
      for (k = 0; k < count; k++) {
        var at = Math.floor(r() * n), amp = Math.pow(r(), 3) * 0.9, len = Math.round(sr * (0.002 + r() * 0.004)), pg = panGains(r() * 1.6 - 0.8);
        for (i = 0; i < len && at + i < n; i++) { var v = (r() * 2 - 1) * amp * Math.exp(-i / (len * 0.3)); dl[at + i] += v * pg[0]; dr[at + i] += v * pg[1]; }
      }
      var fl = new Biquad(sr).set('bp', 2600, 0.6), fr = new Biquad(sr).set('bp', 2600, 0.6);
      for (i = 0; i < n; i++) {
        var gg = 0.85 + 0.25 * g(), low = lo.run(bl()) * 0.04;
        L[i] = (ll.run(hl.run(pl())) * 0.6 + fl.run(dl[i]) * 0.9) * gg + low;
        R[i] = (lr.run(hr.run(pr())) * 0.6 + fr.run(dr[i]) * 0.9) * gg + low;
      }
    },
    window: function (L, R, sr, r) {
      var n = L.length, pl = pink(r), pr = pink(r), g = wander(r, sr, 4), i, k;
      var ll = new Biquad(sr).set('lp', 1100), lr = new Biquad(sr).set('lp', 1100), hl = new Biquad(sr).set('hp', 180), hr = new Biquad(sr).set('hp', 180);
      for (i = 0; i < n; i++) { var gg = 0.12 * (0.7 + 0.5 * g()); L[i] = hl.run(ll.run(pl())) * gg; R[i] = hr.run(lr.run(pr())) * gg; }
       
      var t = 0;
      while (true) {
        t += -Math.log(1 - r()) / 8;  
        var at = Math.floor(t * sr); if (at >= n) break;
        var bp = new Biquad(sr).set('bp', 1600 + r() * 3200, 3 + r() * 5), amp = 0.25 + Math.pow(r(), 2) * 0.9, len = Math.round(sr * 0.03), tick = Math.round(sr * (0.001 + r() * 0.003));
        var pg = panGains(r() * 1.8 - 0.9), plink = r() < 0.18, pf = 2200 + r() * 1600, ph = 0;
        for (i = 0; i < len && at + i < n; i++) {
          var x = i < tick ? (r() * 2 - 1) * (1 - i / tick) : 0, v = bp.run(x) * amp * 2.2;
          if (plink) { ph += 2 * Math.PI * pf / sr; v += Math.sin(ph) * 0.05 * amp * Math.exp(-i / (sr * 0.008)); }
          L[at + i] += v * pg[0]; R[at + i] += v * pg[1];
        }
      }
    },
    waves: function (L, R, sr, r) {
      var n = L.length, i, env = new Float32Array(n);
       
      var t0 = -r() * 4;
      while (t0 * sr < n) {
        var P = 7.5 + r() * 4, peak = 0.7 + r() * 0.3, rise = P * (0.38 + r() * 0.1), a = Math.floor(t0 * sr), b = Math.floor((t0 + P * 1.3) * sr);
        for (i = Math.max(0, a); i < Math.min(n, b); i++) {
          var tt = i / sr - t0, e = tt < rise ? Math.pow(Math.sin(Math.PI / 2 * tt / rise), 2) : Math.exp(-(tt - rise) / (P * 0.28));
          e *= peak; if (e > env[i]) env[i] = e;
        }
        t0 += P;
      }
      var bl = brown(r), br = brown(r), pl = pink(r), pr = pink(r), ql = pink(r), qr = pink(r);
      var fl = new Biquad(sr), fr = new Biquad(sr), hl = new Biquad(sr).set('hp', 2500), hr = new Biquad(sr).set('hp', 2500);
      var lag = Math.round(sr * 0.14), cut = 0;
      for (i = 0; i < n; i++) {
        var el = env[i], er = env[Math.max(0, i - lag)];
        if ((i & 63) === 0) { cut = 300 + 2600 * Math.pow(el, 1.6); fl.set('lp', cut, 0.6); fr.set('lp', 300 + 2600 * Math.pow(er, 1.6), 0.6); }
        var foamL = hl.run(ql()) * 0.25 * el * el, foamR = hr.run(qr()) * 0.25 * er * er;
        L[i] = fl.run(bl() * 0.7 + pl() * 0.6) * (0.12 + 0.88 * el) + foamL;
        R[i] = fr.run(br() * 0.7 + pr() * 0.6) * (0.12 + 0.88 * er) + foamR;
      }
    },
    stream: function (L, R, sr, r) {
      var n = L.length, i, k, pl = pink(r), pr = pink(r), w1 = wander(r, sr, 2.2), w2 = wander(r, sr, 3.1);
      var al = new Biquad(sr), ar = new Biquad(sr), cl = new Biquad(sr).set('bp', 3000, 1.2), cr = new Biquad(sr).set('bp', 3000, 1.2);
      for (i = 0; i < n; i++) {
        if ((i & 63) === 0) { var f = 650 + 800 * w1(); al.set('bp', f, 0.8); ar.set('bp', f * 1.07, 0.8); } else w1();
        var g2 = 0.7 + 0.5 * w2();
        L[i] = al.run(pl()) * 0.55 * g2 + cl.run(pl()) * 0.12; R[i] = ar.run(pr()) * 0.55 * g2 + cr.run(pr()) * 0.12;
      }
       
      var count = Math.round(n / sr * 38);
      for (k = 0; k < count; k++) {
        var at = Math.floor(r() * n), d = 0.012 + r() * 0.04, len = Math.round(d * sr), f0 = 420 + Math.pow(r(), 2) * 1500, amp = 0.025 + r() * 0.07, pg = panGains(r() * 1.6 - 0.8), ph = 0;
        for (i = 0; i < len && at + i < n; i++) {
          var u = i / len; ph += 2 * Math.PI * f0 * (1 + 0.9 * u * u) / sr;
          var v = Math.sin(ph) * amp * Math.sin(Math.PI * Math.min(1, u * 4)) * (1 - u);
          L[at + i] += v * pg[0]; R[at + i] += v * pg[1];
        }
      }
    },
    wind: function (L, R, sr, r) {
      var n = L.length, i, bl = brown(r), br = brown(r), pl = pink(r), pr = pink(r), c1 = wander(r, sr, 5), c2 = wander(r, sr, 5.5), gust = wander(r, sr, 4), wh = wander(r, sr, 7);
      var fl = new Biquad(sr), fr = new Biquad(sr), sl = new Biquad(sr), sr2 = new Biquad(sr);
      for (i = 0; i < n; i++) {
        var a = c1(), b = c2(), g = gust(), w = wh();
        if ((i & 63) === 0) { fl.set('bp', 220 + 650 * a, 0.9); fr.set('bp', 220 + 650 * b, 0.9); sl.set('bp', 700 + 600 * w, 7); sr2.set('bp', 760 + 600 * w, 7); }
        var lvl = 0.2 + 0.8 * Math.pow(g, 1.5);
        L[i] = (fl.run(bl() + pl() * 0.35) * 0.9 + sl.run(pl()) * 0.06 * g) * lvl;
        R[i] = (fr.run(br() + pr() * 0.35) * 0.9 + sr2.run(pr()) * 0.06 * g) * lvl;
      }
    },
    birds: function (L, R, sr, r) {
      var n = L.length, i, pl = pink(r), pr = pink(r), g = wander(r, sr, 5);
      var ll = new Biquad(sr).set('lp', 1800), lr = new Biquad(sr).set('lp', 1800), hl = new Biquad(sr).set('hp', 250), hr = new Biquad(sr).set('hp', 250);
      for (i = 0; i < n; i++) { var gg = 0.07 * (0.6 + 0.6 * g()); L[i] = hl.run(ll.run(pl())) * gg; R[i] = hr.run(lr.run(pr())) * gg; }
      var nyq = sr * 0.45;
       
      function note(at, dur, f0, f1, amp, pg, vib) {
        var len = Math.round(dur * sr), ph = 0;
        for (var j = 0; j < len && at + j < n; j++) {
          var u = j / len, f = Math.min(nyq, f0 + (f1 - f0) * u) * (1 + (vib || 0) * Math.sin(2 * Math.PI * 7 * j / sr));
          ph += 2 * Math.PI * f / sr;
          var e = Math.pow(Math.sin(Math.PI * u), 1.5), v = Math.sin(ph) * e * amp;
          L[at + j] += v * pg[0]; R[at + j] += v * pg[1];
        }
      }
       
      var birds = [
        { pan: -0.6, kind: 'tweets', base: 3400 }, { pan: 0.55, kind: 'whistle', base: 2500 },
        { pan: 0.1, kind: 'chips', base: 5200 }, { pan: -0.2, kind: 'trill', base: 4300 }
      ];
      var t = 0.6 + r();
      while (t < n / sr - 1) {
        var b = birds[Math.floor(r() * birds.length)], at = Math.floor(t * sr), amp = 0.05 + r() * 0.09, pg = panGains(b.pan + (r() - 0.5) * 0.2), k, c;
        if (b.kind === 'tweets') {
          c = 3 + Math.floor(r() * 4); var up = r() < 0.6;
          for (k = 0; k < c; k++) { var f = b.base * (1 + (r() - 0.5) * 0.12); note(at, 0.055 + r() * 0.03, up ? f : f * 1.25, up ? f * 1.25 : f, amp, pg, 0.01); at += Math.round(sr * (0.1 + r() * 0.05)); }
        } else if (b.kind === 'whistle') {
          var f1 = b.base * (1 + (r() - 0.5) * 0.1); note(at, 0.28 + r() * 0.1, f1, f1 * 0.85, amp * 0.9, pg, 0.02);
          note(at + Math.round(sr * 0.42), 0.32, f1 * 0.92, f1 * 0.8, amp * 0.8, pg, 0.02);
        } else if (b.kind === 'chips') {
          c = 2 + Math.floor(r() * 2);
          for (k = 0; k < c; k++) { note(at, 0.03, b.base, b.base * 0.7, amp * 0.8, pg, 0); at += Math.round(sr * 0.13); }
        } else {
          var dur = 0.35 + r() * 0.3, len = Math.round(dur * sr), ph = 0, f2 = b.base * (1 + (r() - 0.5) * 0.08), rate = 26 + r() * 12;
          for (k = 0; k < len && at + k < n; k++) {
            var u = k / len; ph += 2 * Math.PI * Math.min(nyq, f2 * (1 - 0.06 * u)) / sr;
            var v = Math.sin(ph) * Math.pow(Math.sin(Math.PI * u), 0.8) * (0.5 + 0.5 * Math.sin(2 * Math.PI * rate * k / sr)) * amp * 0.8;
            L[at + k] += v * pg[0]; R[at + k] += v * pg[1];
          }
        }
        t += 1.3 + r() * 3.4;
      }
    }
  };

   
  MAKERS.thunder_rain = function (L, R, sr, r) {
    MAKERS.rain(L, R, sr, r);
    var noise = brown(r), lp = new Biquad(sr).set('lp', 150), t = 2;
    while (t < L.length / sr) {
      var len = Math.round((5 + r() * 5) * sr), at = Math.round(t * sr);
      for (var j = 0; j < len && at + j < L.length; j++) {
        var e = Math.pow(Math.sin(Math.PI * j / len), 2);
        var v = lp.run(noise()) * e * 0.35;
        L[at + j] += v; R[at + j] += v;
      }
      t += 13 + r() * 15;
    }
  };
  MAKERS.roof_rain = function (L, R, sr, r) {
    MAKERS.rain(L, R, sr, r);
    var lp = new Biquad(sr).set('bp', 950, 0.8), noise = pink(r);
    for (var i = 0; i < L.length; i++) {
      var v = lp.run(noise()) * 0.5;
      L[i] = L[i] * 0.8 + v; R[i] = R[i] * 0.8 + v;
    }
    natureEvents(L, R, sr, r, 'roof');
  };
  MAKERS.crickets = function (L, R, sr, r) {
    MAKERS.wind(L, R, sr, r);
    for (var i = 0; i < L.length; i++) { L[i] *= 0.18; R[i] *= 0.18; }
    for (var c = 0; c < 5; c++) {
      var f = 2800 + r() * 1800, phase = r() * 6.28, rate = 2.1 + r(), pg = panGains(r() * 1.6 - 0.8);
      for (var j = 0; j < L.length; j++) {
        var t = j / sr, phrase = Math.max(0, Math.sin(t * rate + phase));
        var pulse = Math.pow(Math.max(0, Math.sin(2 * Math.PI * (26 + c * 3) * t)), 4);
        var v = Math.sin(2 * Math.PI * f * t + phase) * pulse * phrase * 0.045;
        L[j] += v * pg[0]; R[j] += v * pg[1];
      }
    }
  };
  MAKERS.forest = function (L, R, sr, r) {
    MAKERS.birds(L, R, sr, r);
    var pl = pink(r), pr = pink(r), lp = new Biquad(sr).set('bp', 1800, 0.6), rp = new Biquad(sr).set('bp', 1900, 0.6), g = wander(r, sr, 4);
    for (var i = 0; i < L.length; i++) {
      var a = 0.12 + 0.2 * g(); L[i] += lp.run(pl()) * a; R[i] += rp.run(pr()) * a;
    }
  };
  MAKERS.cave = function (L, R, sr, r) {
    MAKERS.stream(L, R, sr, r);
    for (var i = 0; i < L.length; i++) { L[i] *= 0.24; R[i] *= 0.24; }
    natureEvents(L, R, sr, r, 'cave');
  };
  MAKERS.fire = function (L, R, sr, r) {
    var pl = pink(r), pr = pink(r), lp = new Biquad(sr).set('lp', 1400), rp = new Biquad(sr).set('lp', 1400), g = wander(r, sr, 1.4);
    for (var i = 0; i < L.length; i++) { var a = 0.25 + 0.25 * g(); L[i] = lp.run(pl()) * a; R[i] = rp.run(pr()) * a; }
    natureEvents(L, R, sr, r, 'fire');
  };
  function natureEvents(L, R, sr, r, type) {
    var rate = type === 'roof' ? 90 : type === 'fire' ? 13 : 2.5, t = 0;
    while (t < L.length / sr) {
      t += -Math.log(Math.max(1e-9, 1 - r())) / rate;
      var at = Math.floor(t * sr), len = Math.round(sr * (type === 'cave' ? 0.3 : 0.035));
      var amp = 0.04 + r() * 0.12, f = 900 + r() * 1800, pg = panGains(r() * 1.6 - 0.8), ph = 0;
      for (var j = 0; j < len; j++) {
        var u = j / len; ph += 2 * Math.PI * f * (1 - 0.3 * u) / sr;
        var v = (type === 'cave' ? Math.sin(ph) : r() * 2 - 1) * amp * Math.min(1, j / (sr * 0.001)) * Math.exp(-u * 8);
        for (var echo = 0; echo < (type === 'cave' ? 4 : 1); echo++) {
          var ix = at + j + Math.round(echo * sr * 0.17);
          if (ix < L.length) { L[ix] += v * pg[0] * Math.pow(0.4, echo); R[ix] += v * pg[1] * Math.pow(0.4, echo); }
        }
      }
    }
  }

   
  function render(kind, opts) {
    opts = opts || {};
    var make = MAKERS[kind]; if (!make) throw new Error('unknown sound ' + kind);
    var sr = opts.sampleRate || 32000, seconds = opts.seconds || 20, fade = Math.min(3, seconds / 4);
    var n = Math.round(seconds * sr), x = Math.round(fade * sr), total = n + x;
    var L = new Float32Array(total), R = new Float32Array(total);
    make(L, R, sr, rng(opts.seed || 7 + kind.length * 101));
    var oL = new Float32Array(n), oR = new Float32Array(n), i;
    for (i = 0; i < n; i++) { oL[i] = L[i]; oR[i] = R[i]; }
    for (i = 0; i < x; i++) {
      var k = i / x, a = Math.sin(k * Math.PI / 2), b = Math.cos(k * Math.PI / 2);  
      oL[i] = L[i] * a + L[n + i] * b; oR[i] = R[i] * a + R[n + i] * b;
    }
     
    var sum = 0, sq = 0;
    for (i = 0; i < n; i++) sum += oL[i] + oR[i];
    var dc = sum / (2 * n);
    for (i = 0; i < n; i++) { oL[i] -= dc; oR[i] -= dc; sq += oL[i] * oL[i] + oR[i] * oR[i]; }
    var rms = Math.sqrt(sq / (2 * n)) || 1, gain = (LEVEL[kind] || 0.1) / rms;
    for (i = 0; i < n; i++) { oL[i] = soft(oL[i] * gain); oR[i] = soft(oR[i] * gain); }
    return { kind: kind, sampleRate: sr, channels: [oL, oR], seconds: seconds };
  }
  function soft(v) { var a = Math.abs(v); return a <= 0.8 ? v : (v > 0 ? 1 : -1) * (0.8 + 0.2 * Math.tanh((a - 0.8) / 0.2)); }

  function toAudioBuffer(ctx, res) {
    var buf = ctx.createBuffer(2, res.channels[0].length, res.sampleRate);
    for (var c = 0; c < 2; c++) { if (buf.copyToChannel) buf.copyToChannel(res.channels[c], c); else buf.getChannelData(c).set(res.channels[c]); }
    return buf;
  }

  function pcm16(res, little) {
    var L = res.channels[0], R = res.channels[1], n = L.length, out = new DataView(new ArrayBuffer(n * 4));
    for (var i = 0; i < n; i++) {
      out.setInt16(i * 4, Math.max(-32768, Math.min(32767, Math.round(L[i] * 32767))), little);
      out.setInt16(i * 4 + 2, Math.max(-32768, Math.min(32767, Math.round(R[i] * 32767))), little);
    }
    return new Uint8Array(out.buffer);
  }
  function ascii(v, at, s) { for (var i = 0; i < s.length; i++) v.setUint8(at + i, s.charCodeAt(i)); }
   
  function wav(res) {
    var data = pcm16(res, true), b = new Uint8Array(44 + data.length), v = new DataView(b.buffer), sr = res.sampleRate;
    ascii(v, 0, 'RIFF'); v.setUint32(4, 36 + data.length, true); ascii(v, 8, 'WAVEfmt '); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true);
    ascii(v, 36, 'data'); v.setUint32(40, data.length, true); b.set(data, 44);
    return b;
  }
   
  function caf(res) {
    var data = pcm16(res, true), head = 8 + 12 + 32 + 12 + 4, b = new Uint8Array(head + data.length), v = new DataView(b.buffer), o = 0;
    ascii(v, 0, 'caff'); v.setUint16(4, 1); v.setUint16(6, 0); o = 8;
    ascii(v, o, 'desc'); v.setUint32(o + 4, 0); v.setUint32(o + 8, 32); o += 12;
    v.setFloat64(o, res.sampleRate); ascii(v, o + 8, 'lpcm'); v.setUint32(o + 12, 2  ); v.setUint32(o + 16, 4); v.setUint32(o + 20, 1); v.setUint32(o + 24, 2); v.setUint32(o + 28, 16); o += 32;
    ascii(v, o, 'data'); v.setUint32(o + 4, 0); v.setUint32(o + 8, data.length + 4); o += 12;
    v.setUint32(o, 0); o += 4;  
    b.set(data, o);
    return b;
  }

  var api = { KINDS: KINDS, render: render, toAudioBuffer: toAudioBuffer, wav: wav, caf: caf };
  root.JawnaAlarmSounds = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
