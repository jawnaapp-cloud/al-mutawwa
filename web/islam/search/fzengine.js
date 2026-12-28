

(function (root) {
  'use strict';
  var LEX = typeof module === 'object' && module.exports ? require('./fzlex.js') : root.FzLex;
  var AR_MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u08D3-\u08FF]/g;
  function fold(s) {
    s = String(s == null ? '' : s).normalize('NFKC');
    s = s.replace(AR_MARKS, '')
      .replace(/[\u0622\u0623\u0625\u0671\u0672\u0673]/g, '\u0627')
      .replace(/[\u0649\u06CC]/g, '\u064A')
      .replace(/\u0624/g, '\u0648')
      .replace(/\u0626/g, '\u064A')
      .replace(/\u06A9/g, '\u0643')
      .replace(/[\u06C1\u06C2\u06BE\u06D5]/g, '\u0647').replace(/\u06C3/g, '\u0629').replace(/[\u06D2\u06D3]/g, '\u064A')  
      .replace(/\u0131/g, 'i')
      .replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x660); })
      .replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x6F0); });
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['\u2019\u02BC`\u2018]/g, '');
  }
  function tokens(s) { return fold(s).match(/[\p{L}\p{N}]+/gu) || []; }
  function isAr(w) { return /[\u0621-\u064A]/.test(w); }
  var AR_PRE = ['\u0648\u0627\u0644', '\u0628\u0627\u0644', '\u0643\u0627\u0644', '\u0641\u0627\u0644', '\u0627\u0644', '\u0644\u0644'];
  var AR_SUF = ['\u0647\u0627', '\u0627\u0646', '\u0627\u062A', '\u0648\u0646', '\u064A\u0646', '\u064A\u0647', '\u0647', '\u064A'];
  function arStem(w) {
    if (w.length > 3 && w[0] === '\u0648') w = w.slice(1);
    for (var i = 0; i < AR_PRE.length; i++) { var p = AR_PRE[i]; if (w.indexOf(p) === 0 && w.length - p.length >= 2) { w = w.slice(p.length); break; } }
    for (var j = 0; j < AR_SUF.length; j++) { var s = AR_SUF[j]; if (w.length > s.length + 1 && w.slice(-s.length) === s) w = w.slice(0, -s.length); }
    if (w.slice(-1) === '\u0629') w = w.slice(0, -1) + '\u062A';
    return w;
  }
  var EN_SUF = ['fulness', 'iveness', 'ousness', 'ational', 'ations', 'ation', 'ingly', 'edly', 'ness', 'ment', 'ance', 'ence', 'ings', 'ing', 'ful', 'ant', 'ent', 'ers', 'est', 'ity', 'ive', 'ous', 'ed', 'ly', 'er', 'al', 'y', 'e'];
  function enStem(w) {
    if (w.length <= 3 || /\d/.test(w)) return w;
    if (/ies$/.test(w) && w.length > 4) w = w.slice(0, -3) + 'y';
    else if (/sses$/.test(w)) w = w.slice(0, -2);
    else if (/[^su]s$/.test(w) && w.length > 3) w = w.slice(0, -1);
    for (var pass = 0; pass < 2; pass++) {
      var hit = false;
      for (var i = 0; i < EN_SUF.length; i++) { var s = EN_SUF[i]; if (w.slice(-s.length) === s && w.length - s.length >= 4) { w = w.slice(0, -s.length); hit = true; break; } }
      if (!hit) break;
    }
    if (w.length >= 5 && /([^aeious])\1$/.test(w)) w = w.slice(0, -1);
    return w;
  }
  function stem(w) { return isAr(w) ? arStem(w) : enStem(w); }
  var STOP = new Set(LEX.AR_STOP.concat(LEX.EN_STOP).map(function (w) { return stem(fold(w)); }));
  function flat(s) { return fold(s).replace(/[^\p{L}\p{N}]+/gu, ' ').replace(/\b(al|el|ul|an|ar|as|at|ad|ash|adh|az)\s+/g, 'al').trim(); }
  function flatAr(s) { return flat(s).replace(/\u0627/g, '').replace(/\s+/g, ' '); }
  var W = { exact: 1, prefix: 0.55, prefixAr: 0.45, live: 0.7, fuzzy: 0.55, concept: 0.45, conceptMulti: 0.3, phrase: 0.75, title: 1.5 };
  var CIDX = LEX.CONCEPTS.map(function (c) {
    return { id: c.id, boost: c.boost || null, boostAr: c.boostAr || null, flat: null, lift: c.lift || null, seqs: c.ar.concat(c.en).map(function (t) { return tokens(t).map(stem).filter(function (s) { return !STOP.has(s); }); }).filter(function (x) { return x.length; }) };
  });
   
  var GENW = /^(?:(?:al)?ay[aeiou]*[th]?(?:ul|al|el|ol|il|ut|at|un)?|ayah|aya|ayet|verses?(?:\s+of(?:\s+the)?)?|verset(?:\s+du)?|\u0627?\u0644?\u0627?\u064a[\u0647\u0629\u062a])\s+/;
  function core(k) { return k.replace(GENW, '').replace(/^al/, '').replace(/\s+/g, ''); }
  function skel(k) { return /[a-z]/.test(k) ? k.replace(/[^a-z]/g, '').replace(/[aeiouyw]/g, '').replace(/(.)\1+/g, '$1') : ''; }
  var PIDX = LEX.PASSAGES.map(function (p) { var keys = p.ar.concat(p.en).map(flatAr); return { at: p.at, keys: keys, cores: keys.map(core), skels: keys.map(skel) }; });
  var RIDX = []; LEX.REFS.forEach(function (r) { r[1].forEach(function (w) { RIDX.push([flatAr(w), r[0]]); }); });
  RIDX.sort(function (a, b) { return b[0].length - a[0].length; });
   
  var HINTS = [['hadith', ['hadith', 'hadeeth', 'ahadith', 'hadis', 'hadits', 'hadice', 'hadist', 'حديث', 'احاديث', 'الحديث']], ['ayah', ['ayah', 'ayat', 'aya', 'verse', 'verses', 'quran', 'ayet', 'verset', 'اية', 'ايات', 'ايه', 'القران']], ['feqh', ['fiqh', 'ruling', 'rulings', 'فقه', 'حكم', 'الحكم', 'احكام']]].map(function (h) { return [h[0], new Set(h[1].map(function (w) { return stem(fold(w)); }))]; });
  var FQS = new Set(['\u0647\u0644', '\u062d\u0643\u0645', '\u0643\u0645', 'can', 'does', 'do', 'is', 'are', 'should', 'may', 'must', 'how']);
  var FQA = new Set(['\u064a\u062c\u0648\u0632', '\u062c\u0627\u064a\u0632', '\u062c\u0627\u0621\u0632', '\u062d\u0644\u0627\u0644', '\u062d\u0631\u0627\u0645', '\u064a\u0628\u0637\u0644', '\u064a\u0646\u0642\u0636', '\u064a\u0641\u0637\u0631', '\u0645\u0643\u0631\u0648\u0647', '\u0648\u0627\u062c\u0628', 'allowed', 'permissible', 'permitted', 'halal', 'haram', 'ruling', 'makruh', 'invalidate', 'invalidates', 'nullify', 'nullifies', 'obligatory', 'compulsory', 'mandatory', 'forbidden', 'wajib', 'fard', 'boleh', 'hukum', 'caiz', 'permis', 'interdit']);
  var GROUP = { surah: 'quran', ayah: 'quran', hadith: 'hadith', dcat: 'dua', dch: 'dua', qdua: 'dua', name: 'dua', feqh: 'fiqh', aqeeda: 'fiqh', book: 'books', tool: 'app' };
  var GROUPS = ['quran', 'hadith', 'dua', 'fiqh', 'books', 'app'];
  function lev(a, b, max) {  
    var m = a.length, n = b.length; if (Math.abs(m - n) > max) return max + 1;
    var p2 = null, p = [], c, i, j; for (j = 0; j <= n; j++) p[j] = j;
    for (i = 1; i <= m; i++) {
      c = [i]; var lo = i;
      for (j = 1; j <= n; j++) {
        var v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
        c[j] = v; if (v < lo) lo = v;
      }
      if (lo > max) return max + 1; p2 = p; p = c;
    }
    return p[n];
  }
  var LOOK = ['\u0636\u0638\u062F', '\u0630\u0632\u062F', '\u0633\u0635\u062B', '\u062A\u0637', '\u0647\u062D', '\u0642\u0643\u063A\u062C', '\u0627\u0639\u0621'];  
  function variants(s) {
    var out = [];
    for (var i = 0; i < s.length && out.length < 16; i++) LOOK.forEach(function (g) { if (g.indexOf(s[i]) < 0) return; for (var j = 0; j < g.length; j++) if (g[j] !== s[i]) out.push(s.slice(0, i) + g[j] + s.slice(i + 1)); });
    return out.slice(0, 16);
  }
  function now() { return typeof performance !== 'undefined' ? performance.now() : Date.now(); }

  function tick(v) { return new Promise(function (ok) { setTimeout(function () { ok(v); }, 0); }); }
  function Engine(load) { this.load = load; this.cache = new Map(); this.memo = null; }
  Engine.prototype.get = function (name) {
    var c = this.cache, p = c.get(name);
    if (!p) { p = Promise.resolve().then(this.load.bind(null, name)); c.set(name, p); p.catch(function () { c.delete(name); }); }
    return p;
  };
  Engine.prototype.init = function () {
    var self = this; if (this.meta) return Promise.resolve(this.meta);
    return this.get('meta').then(function (m) {
      if (!self.meta) {
        self.meta = m; self.keySet = new Set(m.keys); self.pruned = new Set(m.pruned);
        self.surahStart = []; var acc = m.firstAyah; for (var i = 0; i < 114; i++) { self.surahStart.push(acc); acc += m.ayahCounts[i]; }
        self.sk = new Map(); (m.sk || []).forEach(function (keys, i) { keys.forEach(function (k) { if (!self.sk.has(k)) self.sk.set(k, i + 1); }); });
      }
      return m;
    });
  };
  Engine.prototype.typeOf = function (id) { var r = this.meta.ranges; for (var i = 0; i < r.length; i++) if (id >= r[i][1] && id <= r[i][2]) return r[i][0]; return '?'; };
  Engine.prototype.binOf = function (key) {  
    var ks = this.meta.keys, lo = 0, hi = ks.length - 1; while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (ks[mid] <= key) lo = mid; else hi = mid - 1; }
    var bs = this.meta.bs, b = 0, e = bs.length - 1; while (b < e) { var md = (b + e + 1) >> 1; if (bs[md] <= lo) b = md; else e = md - 1; }
    return b;
  };
  Engine.prototype.shardFor = function (s) { var k3 = s.slice(0, 3); if (s.length >= 3 && this.keySet.has(k3)) return k3; var k2 = s.slice(0, 2); return this.keySet.has(k2) ? k2 : null; };
  Engine.prototype.shard = function (key) { return this.get('t-' + this.binOf(key)).then(function (b) { return b[key] || {}; }); };
  Engine.prototype.ayahId = function (s, a) { return this.surahStart[s - 1] + a - 1; };
  Engine.prototype.parse = function (raw) {
    var f = fold(raw).trim(), out = { pins: [], refs: [] }, m, self = this, x;
    var pin = function (s, a, b) { if (s < 1 || s > 114) return; var n = self.meta.ayahCounts[s - 1]; for (x = a; x <= Math.min(b, a + 9, n); x++) if (x >= 1) out.pins.push(self.ayahId(s, x)); };
    m = /^(\d{1,3})\s*[:.\s]\s*(\d{1,3})(?:\s*-\s*(\d{1,3}))?$/.exec(f);
    if (m) pin(+m[1], +m[2], +(m[3] || m[2]));
    var fa = flatAr(raw), fl = flat(raw), self2 = this;
     
    var SW = '(?:al)?(?:s[ou]{1,2}r(?:a|ah|at|ate|e|esi|eh)?|chapter|\u0633\u0648\u0631[\u0647\u0629\u062a]?|\u0627\u0644\u0633\u0648\u0631[\u0647\u0629])';
    if (!out.pins.length) {
      m = new RegExp('^' + SW + '\\s*(?:\u0631\u0642\u0645|no|nr|num|number)?\\s*(\\d{1,3})(?:\\s*(?:ayah|ayat|aya|ayet|verse|\u0627\u064a[\u0647\u0629]|\u0627\u0644\u0627\u064a[\u0647\u0629])?\\s*(\\d{1,3}))?$').exec(fl);
      if (m && +m[1] >= 1 && +m[1] <= 114) { if (m[2]) pin(+m[1], +m[2], +m[2]); else out.surah = +m[1]; }
    }
     
    if (!out.pins.length && out.surah == null) {
      m = new RegExp('^' + SW + '\\s+(\\D+)$').exec(fl) || /^(\D+?)\s+(?:suresi|sure)$/.exec(fl);
      if (m) {
        var nm2 = flatAr(m[1]).replace(/\s+/g, ''), sn = this.sk.get(nm2) || this.sk.get(nm2.replace(/^al/, '')) || 0;
        if (!sn && nm2.length >= 4) { var bd = 2, amb = false; this.sk.forEach(function (n, k) { if (k.length < 4) return; var d = lev(nm2, k, 1); if (d < bd) { bd = d; sn = n; amb = false; } else if (d === bd && n !== sn) amb = true; }); if (bd > 1 || amb) sn = 0; }
        if (sn) out.surah = sn;
      }
    }
    if (!out.pins.length) {  
      m = /^(.*?[^\d\s])\s*[:\s]\s*(\d{1,3})(?:\s*-\s*(\d{1,3}))?$/.exec(fa);
      if (m) { var nm = m[1].replace(/^(sur(a|ah|at)|سور(ت|ه|ة)?)\s+/, '').replace(/\s+/g, ''), s = this.sk.get(nm) || this.sk.get(nm.replace(/^al/, '')); if (s) pin(s, +m[2], +(m[3] || m[2])); }
    }
    var fc = core(fa), useCore = fc.length >= 4 && fc !== fa.replace(/^al/, '').replace(/\s+/g, ''), fsk = /^[a-z\s]+$/.test(fa) ? skel(fa) : '';
    for (var i = 0; i < PIDX.length && !out.pins.length; i++) {
      var p = PIDX[i]; if (p.keys.some(function (k, j) { if (!k) return false; if (fa === k || (k.length >= 8 && fa.indexOf(k) >= 0) || (useCore && fc === p.cores[j])) return true; var ks = p.skels[j], mx = fsk.length >= 12 ? 2 : 1; return fsk.length >= 7 && ks.length >= 7 && lev(fsk, ks, mx) <= mx; })) pin(p.at[0], p.at[1], p.at[2]);
    }
    m = /^(.*?)\s*(\d{1,5})$/.exec(fa);  
    if (m) { var c = m[1].replace(/^(sahih|sunan|jami|صحيح|سنن|جامع)\s+/, '').replace(/\s+/g, ' ').trim(); for (var r = 0; r < RIDX.length; r++) if (c === RIDX[r][0]) { out.refs.push('#' + RIDX[r][1] + (+m[2])); break; } }
    return out;
  };
   
   
  Engine.prototype.search = function (raw, opt) {
    opt = opt || {}; var self = this, t0 = now();
     
    return this.init().then(function () { return self._rank(raw, opt, t0); }).then(tick).then(function (R) { return self._rows(R, opt, t0); });
  };
  Engine.prototype._rank = function (raw, opt, t0) {
    var self = this, meta = this.meta, memoKey = raw + '\u0001' + (opt.types || '') + '\u0001' + !!opt.live;
    if (this.memo && this.memo.key === memoKey) return Promise.resolve(this.memo.R);
    var P = this.parse(raw), pr = this.pruned, toks = tokens(raw), hint = null;
    var okS = function (s) { return s.length >= 2 && !STOP.has(s) && !pr.has(s); };
    var raws = toks.filter(function (t) { return !/^\d+$/.test(t) && (okS(stem(t)) || (isAr(t) && t.length > 2 && t.slice(-1) === '\u0647' && okS(stem(t.slice(0, -1) + '\u0629')))); });
    var titleKey = toks.map(stem).filter(function (s) { return s.length >= 2 && !STOP.has(s); });
    if (raws.length > 1) HINTS.forEach(function (h) { var keep = raws.filter(function (t) { return !h[1].has(stem(t)); }); if (keep.length && keep.length < raws.length && !hint) { hint = h[0]; if (h[0] !== 'feqh') raws = keep; } });  
     
    if (!hint && toks.length >= 2 && (FQS.has(toks[0]) || toks.some(function (t) { return FQA.has(t); }))) hint = 'feqh';
    if (P.pins.length || P.refs.length) raws = raws.filter(function (t) { return !/^\d/.test(t); });
    var liveTok = opt.live && raws.length && toks.length && raws[raws.length - 1] === toks[toks.length - 1] && !/\s$/.test(raw) ? raws.length - 1 : -1;
    var qs = raws.map(stem), terms = new Map();
    var put = function (s, w, tok) { var o = terms.get(s); if (!o || o.w < w) terms.set(s, { w: w, tok: tok }); };
    qs.forEach(function (s, i) { put(s, W.exact, i); });
    raws.forEach(function (t, i) { if (isAr(t) && t.length > 2 && t.slice(-1) === '\u0647') { var v = stem(t.slice(0, -1) + '\u0629'); put(v, W.exact, i); terms.get(qs[i]).w = 0.5; qs[i] = v; } });
     
    raws.forEach(function (t, i) { if (isAr(t) && t.length >= 5 && t.slice(-2) === '\u0627\u062a') { var v = stem(t.slice(0, -2) + '\u0629'); if (v !== qs[i]) put(v, 0.9, i); } });
    for (var i = 0; i + 1 < qs.length; i++) put(qs[i] + '_' + qs[i + 1], W.exact, i);
    if (titleKey.length && titleKey.length <= 6) put('=' + titleKey.join('_'), W.title, 0);
    if (titleKey.length !== qs.length && qs.length && qs.length <= 6) put('=' + qs.join('_'), W.title, 0);
    P.refs.forEach(function (r) { put(r, 3, 0); });
    var fired = [], firedIds = new Set(), boost = {}, lifts = [], bests = [], arQ = raws.length > 0 && raws.every(isAr);
     
    var qa = [], qaAt = [];
    toks.forEach(function (t) {
      if (/^\d+$/.test(t)) return; var s = stem(t), alt = isAr(t) && t.length > 2 && t.slice(-1) === '\u0647' ? stem(t.slice(0, -1) + '\u0629') : null;
      if ((s.length < 2 || STOP.has(s)) && !(alt && alt.length >= 2 && !STOP.has(alt))) return; qa.push(alt ? [s, alt] : [s]); qaAt.push(raws.indexOf(t));
    });
    var hitAt = function (j, seq) { return seq.every(function (x, q) { return qa[j + q] && qa[j + q].indexOf(x) >= 0; }); };
    var covOf = function (j, n) { var c = []; for (var q = j; q < j + n; q++) if (qaAt[q] >= 0) c.push(qaAt[q]); return c; };
    var pend = [];
    CIDX.forEach(function (c) {
      for (var a = 0; a < c.seqs.length; a++) { var seq = c.seqs[a];
        for (var j = 0; j + seq.length <= qa.length; j++) if (hitAt(j, seq)) { fired.push([c, covOf(j, seq.length), seq.length, seq]); return; } }
      for (var a2 = 0; a2 < c.seqs.length; a2++) { var sq = c.seqs[a2]; if (sq.length !== 1 || sq[0].length < 4) continue;  
        for (var j2 = 0; j2 < qs.length; j2++) { var w = qs[j2]; if (j2 === liveTok || w.length < 5 || isAr(w) !== isAr(sq[0])) continue; if ((w.indexOf(sq[0]) === 0 && w.length - sq[0].length <= 2) || (sq[0].indexOf(w) === 0 && sq[0].length - w.length <= 2) || (sq[0].length >= 6 && w.length >= 6 && lev(w, sq[0], 1) <= 1)) { pend.push([c, [j2], 1, sq, 1]); return; } } }
    });
     
    var GEN = { dua: 1, prayer: 1, prophet: 1 }, genCov = new Set(); fired.forEach(function (f) { if (GEN[f[0].id]) f[1].forEach(function (q) { genCov.add(q); }); });
    var onlyIdea = function (f) { if (qs.length > 4) return false; for (var q = 0; q < qs.length; q++) if (f[1].indexOf(q) < 0 && !genCov.has(q)) return false; return true; };
    var fire = function (f) {
      var c = f[0], at = f[1].length ? f[1][0] : 0, ph = f[2] > 1; if (firedIds.has(c.id)) return; firedIds.add(c.id);
      if (f[4]) put(f[3][0], W.exact, at);
      var nA = 0, nE = 0;
      c.seqs.forEach(function (seq) {
        if (arQ && !isAr(seq[0])) return;  
        if (seq !== f[3] && (isAr(seq[0]) ? ++nA : ++nE) > 4) return;  
        seq.forEach(function (s) { put(s, ph ? W.phrase : seq.length > 1 ? W.conceptMulti : qs.length === 1 ? W.phrase : W.concept, at); });
        if (seq.length === 2) put(seq[0] + '_' + seq[1], ph ? W.phrase : W.concept, 'bg');
      });
      if (c.boost) for (var t in c.boost) boost[t] = Math.max(boost[t] || 1, c.boost[t]);
      if (c.boostAr && arQ) for (var t2 in c.boostAr) boost[t2] = Math.max(boost[t2] || 1, c.boostAr[t2]);
      if (c.lift) c.lift.forEach(function (l) { lifts.push(self.ayahId(l[0], l[1])); });
      if (meta.best && meta.best[c.id] && onlyIdea(f)) meta.best[c.id].forEach(function (id) { if (bests.indexOf(id) < 0) bests.push(id); });
    };
    fired.forEach(fire);
    if (hint) { boost[hint] = Math.max(boost[hint] || 1, 1.8); boost.book = Math.min(boost.book || 1, 0.5); }  
    var need = new Set(); terms.forEach(function (o, s) { var k = self.shardFor(s); if (k) need.add(k); });
    qs.forEach(function (s) { var k = s.length >= 2 && self.keySet.has(s.slice(0, 2)) ? s.slice(0, 2) : null; if (k && !self.keySet.has(s.slice(0, 3))) need.add(k); });
    var sh = {};
    return Promise.all(Array.from(need).map(function (k) { return self.shard(k).then(function (x) { sh[k] = x; }); })).then(function () {
      pend.forEach(function (f) { var w = qs[f[1][0]], k = self.shardFor(w); if (!(k && sh[k] && sh[k][w])) fire(f); });
      for (var i = 0; i < qs.length; i++) {
        var s = qs[i], k = self.shardFor(s), ar = isAr(s), live = i === liveTok; if (!k || !sh[k]) continue;
        var exact = !!sh[k][s], minLen = live ? 2 : ar ? 3 : 4;
        if (s.length >= minLen) {
          var keys = Object.keys(sh[k]), cand = [];
          for (var x = 0; x < keys.length; x++) { var t = keys[x]; if (t !== s && t.indexOf(s) === 0 && t.indexOf('_') < 0 && t[0] !== '=' && !(ar && !live && t === s + '\u062A')) cand.push(t); }
          cand.sort(function (a, b) { return sh[k][b].length - sh[k][a].length; });
          cand.slice(0, live ? 40 : 30).forEach(function (t) { put(t, live ? W.live : ar ? W.prefixAr : W.prefix, i); });
        }
        if (!exact && !live && s.length >= 4 && terms.get(s) && terms.get(s).w >= W.exact) {  
          var max = s.length >= 7 ? 2 : 1, fz = [];
          Object.keys(sh[k]).forEach(function (t) { if (t.indexOf('_') < 0 && t[0] !== '=' && Math.abs(t.length - s.length) <= max) { var d = t.length >= 4 && s.indexOf(t) === 0 ? 1 : lev(s, t, max); if (d <= max) fz.push([t, d, sh[k][t].length]); } });
          fz.sort(function (a, b) { return a[1] - b[1] || b[2] - a[2]; });
          fz.slice(0, 6).forEach(function (f) { put(f[0], f[1] === 1 ? W.fuzzy : W.fuzzy * 0.7, i); });
        }
      }
       
      var miss = []; qs.forEach(function (s, i) { if (!isAr(s) || s.length < 3 || i === liveTok) return; var k = self.shardFor(s); if (k && sh[k] && sh[k][s]) return; var got = false; terms.forEach(function (o) { if (o.tok === i && o.w >= W.fuzzy * 0.7) got = true; }); if (!got || !k) miss.push(i); });
      var vars = []; miss.forEach(function (i) { variants(qs[i]).forEach(function (v) { var k = self.shardFor(v); if (k) vars.push([v, k, i]); }); });
      terms.forEach(function (o, s) { var k = self.shardFor(s); if (k && !sh[k]) vars.push([s, k, -1]); });  
      return Promise.all(vars.map(function (v) { return sh[v[1]] ? null : self.shard(v[1]).then(function (x) { sh[v[1]] = x; }); })).then(tick).then(function () {
      vars.forEach(function (v) { if (v[2] >= 0 && sh[v[1]] && sh[v[1]][v[0]]) { put(v[0], W.fuzzy, v[2]); need.add(v[1]); } });
       
      var N = meta.N, A = self._arr || (self._arr = { score: new Float32Array(N), mask: new Uint32Array(N), bmax: new Float64Array(N), bsum: new Float64Array(N) });
      var score = A.score, mask = A.mask, bmax = A.bmax, bsum = A.bsum, touched = [], dirty = [], byTok = new Map(), exactT = new Set();
      terms.forEach(function (o, s) { var key = s.indexOf('_') >= 0 || s[0] === '=' || s[0] === '#' ? 'bg' : o.tok === 'bg' ? 'bg' : o.tok; if (!byTok.has(key)) byTok.set(key, []); byTok.get(key).push([s, o]); });
      byTok.forEach(function (list, key) {
        var bt = [];
        list.forEach(function (so) {
          var s = so[0], o = so[1], k = self.shardFor(s), p = k && sh[k] && sh[k][s]; if (!p) return;
          for (var j = 0, id = 0; j < p.length; j += 2) { id += p[j]; var v = o.w * p[j + 1]; if (!bsum[id]) { bt.push(id); bmax[id] = v; bsum[id] = v; } else { bsum[id] += v; if (v > bmax[id]) bmax[id] = v; } }
        });
        var bit = key === 'bg' ? 0 : 1 << Math.min(key, 31);
        for (var q2 = 0; q2 < bt.length; q2++) { var id2 = bt[q2], b0 = bmax[id2], b1 = bsum[id2], v2 = key === 'bg' ? b1 : b0 + 0.3 * (b1 - b0); bmax[id2] = 0; bsum[id2] = 0; if (!score[id2]) { touched.push(id2); if (!mask[id2]) dirty.push(id2); } score[id2] += v2; mask[id2] |= bit; }
        if (key === 'bg') list.forEach(function (so) { var s = so[0]; if (s[0] !== '=' && s[0] !== '#') return; var k = self.shardFor(s), p = k && sh[k] && sh[k][s]; if (p) for (var j = 0, id = 0; j < p.length; j += 2) { id += p[j]; if (!mask[id] && !score[id]) dirty.push(id); mask[id] = 0xffffffff; if (s[0] === '=' && self.typeOf(id) !== 'book') exactT.add(id); } });
      });
      var nTok = Math.max(1, qs.length), full = nTok >= 32 ? 0xffffffff : Math.pow(2, nTok) - 1, cand = [], types = opt.types ? new Set(opt.types) : null;
      for (var t = 0; t < touched.length; t++) {
        var id = touched[t], ty = self.typeOf(id); if (types && !types.has(ty)) continue;
        var bits = mask[id] & full, c = 0; while (bits) { c += bits & 1; bits >>>= 1; }
        var cov = c / nTok; if (nTok > 1 && cov < (nTok >= 4 ? 0.4 : 0.5)) continue;
        cand.push([id, score[id] * cov * cov * (boost[ty] || 1), ty]);
      }
      for (var z = 0; z < touched.length; z++) { score[touched[z]] = 0; mask[touched[z]] = 0; }
      for (var z2 = 0; z2 < dirty.length; z2++) { score[dirty[z2]] = 0; mask[dirty[z2]] = 0; }
      cand.sort(function (a, b) { return b[1] - a[1]; });
      var pins = P.pins.filter(function (id) { return !types || types.has('ayah'); });
      var sPin = []; if (P.surah && (!types || types.has('surah'))) { var sr = meta.ranges.filter(function (r) { return r[0] === 'surah'; })[0]; if (sr) { sPin = [[sr[1] + P.surah - 1, 2e9, 'surah']]; pins = pins.concat([sPin[0][0]]); } }
      var pinSet = new Set(pins), rest = cand.filter(function (c) { return !pinSet.has(c[0]); });
       
      if (!types && lifts.length && rest.length) lifts.forEach(function (lid) { if (pinSet.has(lid)) return; var at = rest.findIndex(function (c) { return c[0] === lid; }); var row = at >= 0 ? rest.splice(at, 1)[0] : [lid, 0, 'ayah']; if (at < 0) cand.push(row); row[1] = Math.max(row[1], rest[0][1] * 0.9); rest.splice(Math.min(1, rest.length), 0, row); });
       
      var first = [], per = {}, used = new Set();
      for (var i2 = 0; i2 < rest.length && first.length < 5; i2++) {
        var c2 = rest[i2]; if (used.has(c2[0])) continue; var ty2 = c2[2], pick = c2;
        if ((per[ty2] || 0) >= 2) { var alt = rest.find(function (x) { return !used.has(x[0]) && (per[x[2]] || 0) < 2; }); if (alt && alt[1] >= 0.6 * c2[1]) { pick = alt; ty2 = alt[2]; i2--; } }
        per[ty2] = (per[ty2] || 0) + 1; first.push(pick); used.add(pick[0]);
      }
      var bestRows = []; if (!pins.length && !first.some(function (c, i) { return i < 2 && exactT.has(c[0]); })) bests.forEach(function (id) { var ty = self.typeOf(id); if (types && !types.has(ty)) return; var at = first.findIndex(function (c) { return c[0] === id; }); if (at >= 0) first.splice(at, 1); else { var r = rest.findIndex(function (c) { return c[0] === id; }); if (r >= 0) used.add(id); } bestRows.push([id, 1e8, ty]); used.add(id); });
      var order = sPin.concat(P.pins.filter(function (id) { return !types || types.has('ayah'); }).map(function (id) { return [id, 1e9, 'ayah']; }), bestRows, first, rest.filter(function (c) { return !used.has(c[0]); }));
      var counts = { all: 0 }; GROUPS.forEach(function (g) { counts[g] = 0; });
      order.forEach(function (c) { counts[GROUP[c[2]]]++; counts.all++; });
      var R = { order: order, counts: counts, qs: qs, concepts: Array.from(firedIds), shards: Array.from(need), msRank: now() - t0 };
      self.memo = { key: memoKey, R: R };
      return R;
    });
    });
  };
  var AR_ONLY = { feqh: 1, aqeeda: 1 };
  Engine.prototype._rows = function (R, opt, t0) {
    var self = this, ds = this.meta.DS, lang = opt.lang === 'ar' || !opt.lang ? 'ar' : 'en', K = opt.k || 20, off = opt.offset || 0;
    var list = opt.group && opt.group !== 'all' ? R.order.filter(function (c) { return GROUP[c[2]] === opt.group; }) : R.order;
    

    if (lang === 'en') { var enA = [], enB = []; list.forEach(function (c) { (AR_ONLY[c[2]] ? enB : enA).push(c); }); list = enA.concat(enB); }
    var top = list.slice(off, off + K * 3), seen = new Set(), want = [];
    var res = { rows: [], total: list.length, counts: R.counts, qs: R.qs, concepts: R.concepts, shards: R.shards, docShards: [], msRank: R.msRank };
    if (opt.noDocs) { res.ids = list.slice(off, off + K).map(function (c) { return [c[0], c[2]]; }); res.msAll = now() - t0; return Promise.resolve(res); }
    var L2 = lang === 'ar' ? 'ar-' : 'en-', dneed = new Set(); top.slice(0, K + 1).forEach(function (c) { dneed.add(L2 + Math.floor(c[0] / ds)); });
    var dd = {};
     
    return Promise.all(Array.from(dneed).map(function (n) { return self.get('d-' + n).then(function (x) { dd[n] = x; }, function () { res.missing = (res.missing || 0) + 1; }); })).then(function () {
      if (res.missing && !Object.keys(dd).length) throw new Error('rows offline');
      for (var i = 0; i < top.length && want.length < K; i++) {  
        var id = top[i][0], sk = L2 + Math.floor(id / ds), f = dd[sk]; if (!dneed.has(sk)) break; if (!f) continue;   var d = f[id % ds]; if (seen.has(d[3])) continue; seen.add(d[3]);
        want.push({ id: id, type: d[0], group: GROUP[d[0]], score: Math.round(top[i][1]), title: d[1], sub: d[2], link: d[3], src: d[4], url: d[5], icon: d[6], arOnly: d[7] === 1 });
      }
      res.rows = want; res.docShards = Array.from(dneed); res.next = off + i; res.more = res.next < list.length;  
      res.msAll = now() - t0;
      return res;
    });
  };
   
  Engine.prototype.hadithNums = function () {
    var self = this; if (this._hn) return Promise.resolve(this._hn);
    return this.get('hn').then(function (runs) { var m = new Map(); runs.forEach(function (r) { for (var i = 0; i < r[2]; i++) m.set(r[0] + i, r[1] + i); }); self._hn = m; return m; });
  };
   
  function marks(text, q) {
    var want = tokens(q).map(stem).filter(function (s) { return s.length >= 2 && !STOP.has(s); }); if (!want.length) return [];
    var out = [], re = /[\p{L}\p{M}\p{N}]+/gu, m, s = String(text || '');
    while ((m = re.exec(s))) { var st = stem(fold(m[0])); if (st.length >= 2 && want.some(function (w) { return st === w || (w.length >= 3 && st.indexOf(w) === 0) || (st.length >= 3 && w.indexOf(st) === 0 && w.length - st.length <= 2); })) out.push([m.index, m.index + m[0].length]); }
    return out;
  }
  var API = { fold: fold, tokens: tokens, stem: stem, arStem: arStem, enStem: enStem, isAr: isAr, flat: flat, flatAr: flatAr, marks: marks, Engine: Engine, GROUP: GROUP, GROUPS: GROUPS, STOP: STOP };
  if (typeof module === 'object' && module.exports) module.exports = API; else root.FzEngine = API;
})(typeof self !== 'undefined' ? self : this);
