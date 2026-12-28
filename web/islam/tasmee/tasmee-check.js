

(function () {
  'use strict';
  var C = window.JawnaTasmeeCore;
  if (!C || !C.judge) return;
  var IM = null, imP = null, noScore = 0, prev = null;
  var signatures = null, vocabulary = null;
  function letterKey(s) { return String(s).replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/ٱ/g, 'ا'); }
  function alternatives(w) {
    if (!IM) return [];
    if (!signatures) {
      signatures = {}; var seen = {}; vocabulary = {};
      IM.forEach(function (s) { s.forEach(function (a) { a.split(/\s+/).forEach(function (t) {
        var k = letterKey(t); if (!k || seen[k]) return; seen[k] = true; vocabulary[C.fold(t, true)] = true; vocabulary[C.fold(t, false)] = true;
        for (var i = 0; i < k.length; i++) { var sig = k.slice(0, i) + '*' + k.slice(i + 1); (signatures[sig] || (signatures[sig] = [])).push(k); }
      }); }); });
    }
    var k = letterKey(w.m || C.spellings(w)[0]), out = [];
    for (var i = 0; i < k.length; i++) (signatures[k.slice(0, i) + '*' + k.slice(i + 1)] || []).forEach(function (a) {
      if (C.matchCost(C.fold(a, true), w.v) === Infinity && out.indexOf(a) < 0) out.push(a);
    });
    return out.sort();
  }

  function ensureVocabulary() {
    if (IM && !vocabulary) alternatives({ m: '', text: '', v: [] });
    if (vocabulary && C.setVocabulary) C.setVocabulary(vocabulary);
  }

   
  function loadImlaei() {
    if (imP) return imP;
    imP = fetch('/quran/data/imlaei.json?v=c48ce4979377').then(function (r) { if (!r.ok) throw new Error('imlaei ' + r.status); return r.json(); })
      .then(function (j) { IM = j; C.installVowels(j); ensureVocabulary(); return j; }, function () { imP = null; return null; });
    return imP;
  }
  function prepare(words) {
    prev = null;
    return loadImlaei().then(function (j) { if (j) C.attachModelText(words, function (s, a) { return (j[s - 1] || [])[a - 1]; }); });
  }

  function frame(pcm, texts, codec) {
    var asr = window.JawnaTasmeeAsr;
    var json = new TextEncoder().encode(JSON.stringify({ t: texts })), wav = (codec === 'mulaw' && asr.encodeWavMulaw ? asr.encodeWavMulaw : asr.encodeWav)(pcm, 16000);
    var out = new Uint8Array(4 + json.length + wav.length), n = json.length;
    out[0] = n >>> 24 & 255; out[1] = n >>> 16 & 255; out[2] = n >>> 8 & 255; out[3] = n & 255;
    out.set(json, 4); out.set(wav, 4 + json.length);
    return out;
  }
  function netScore(pcm, texts, codec) {
    var ctl = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (ctl) ctl.abort(); }, 8000);
    return fetch('/islam/api/asr/score', { method: 'POST', headers: { 'Content-Type': 'application/x-jawna-score' }, body: frame(pcm, texts, codec), signal: ctl ? ctl.signal : undefined, cache: 'no-store' })
      .then(function (r) {
        clearTimeout(timer);
        if (!r.ok) { var e = new Error('score ' + r.status); e.status = r.status; throw e; }
        return r.json();
      }, function (e) { clearTimeout(timer); throw e; });
  }
   
  function scoreChunk(pcm, texts, codec) {
    var OD = window.JawnaTasmeeOnDevice, phone = OD && OD.ready && OD.ready() && typeof OD.score === 'function';
    if (noScore > 2 || navigator.onLine === false) return phone ? OD.score(pcm, texts) : Promise.reject(new Error('offline'));
    return netScore(pcm, texts, codec).then(function (j) { noScore = 0; if (j) j.thr = CTC_THR; return j; }, function (e) {
      if (e && (e.status === 404 || e.status === 405)) noScore = 3; else noScore++;
      if (phone) return OD.score(pcm, texts);
      throw e;
    });
  }
   
   
   
  var CTC_THR = { wordIncorrect: 8, repeatIncorrect: 2, incorrect: { lo: 2, hi: 12 }, missed: { lo: 2, hi: 9 }, extra: { lo: -5, hi: 7 }, tashkeel: { lo: 2, hi: 6 }, fuzzy: { lo: 1e9, hi: 1e9 } };
   
   
  var CONTRAST_MARGIN = 6;
  var FRAGMENT_MARGIN = -8;  
  var DISAGREEMENT_MARGIN = 8;  
  var STABLE_MARGIN = 8;  
  var CTC_STREAM_THR = { incorrect: { lo: 2, hi: 14 }, missed: { lo: 2, hi: 9 }, extra: { lo: -5, hi: 12 }, tashkeel: { lo: 2, hi: 6 }, fuzzy: { lo: 1e9, hi: 1e9 }, wordIncorrect: 8, repeatIncorrect: 2, fragmentIncorrect: 64 };
  function unsureOf(v) { var out = []; for (var k in v) if (v[k] === 'unsure') out.push(+k.split(':')[1]); return out; }

   
   
   
   
  function withSettling(sess, fn) {
    var pending = sess.settling || {}, reset = [];
    Object.keys(pending).forEach(function (j) { if (sess.status[j] === C.ST.unsure) { sess.status[j] = C.ST.hidden; reset.push(+j); } else delete pending[j]; });
    try { return fn(); } finally { reset.forEach(function (j) { if (sess.status[j] === C.ST.hidden) sess.status[j] = C.ST.unsure; else delete pending[j]; }); }
  }
  function anchored(sess, ws, from) {
    var h = (ws || []).map(function (w) { return C.normHeard(w.w); });
    return C.align(sess.words, from == null ? sess.pos : from, h).events.some(function (e) {
      return (e.type === 'correct' || e.type === 'repeat') && !e.split && !e.merged &&
        sess.words[e.j] && C.matchCost(h[e.i], sess.words[e.j].v) === 0;
    });
  }
  function boundary(sess, ws, n, context, history, t0) {
    ensureVocabulary();
    var all = (context || []).concat(ws), offset = (context || []).length;
    var current = C.align(sess.words, sess.pos, all.map(function (w) { return C.normHeard(w.w); })).events, alternatives = {};
    (history || []).forEach(function (h) {
      var words = (h.words || []).filter(function (x) { return x.p == null || x.p >= 0.8; });
      C.align(sess.words, sess.pos, words.map(function (x) { return C.normHeard(x.w); })).events.forEach(function (a) {
        if (a.type !== 'incorrect' || a.split || a.merged || a.ni !== a.i + 1 || !sess.words[a.j]) return;
        var x = words[a.i], key = C.fold(x.w, true);
        if (!vocabulary || !vocabulary[key] || C.matchCost(key, sess.words[a.j].v) !== Infinity) return;
        (alternatives[a.j] || (alternatives[a.j] = [])).push({ key: key, start: h.t0 / 16 + x.start * 1000, end: h.t0 / 16 + x.end * 1000 });
      });
    });
    current.forEach(function (e) {
      if (e.type !== 'correct' || e.split || e.merged || e.i < offset || e.i >= offset + n) return;
      var w = all[e.i], start = t0 / 16 + w.start * 1000, end = t0 / 16 + w.end * 1000, seen = {};
      (alternatives[e.j] || []).forEach(function (a) {
        if (Math.min(end, a.end) + 160 >= Math.max(start, a.start)) seen[a.key] = (seen[a.key] || 0) + 1;
      });
       
       
      if (Object.keys(seen).some(function (key) { return seen[key] >= 1; })) {
        n = Math.min(n, e.i - offset);
        (sess.contradictions || (sess.contradictions = {}))[e.j] = alternatives[e.j];
      }
    });
    return n;
  }
  function finalize(sess, hypotheses, from) {
    var changed = [], pending = sess.settling || (sess.settling = {}), shadow = new C.Session(sess.words, sess.opt); shadow.pos = from;
    (hypotheses || []).forEach(function (h) {
      if (!anchored(sess, h.words, from)) return;
      var p = shadow.prepare('', null, (h.words || []).filter(function (w) { return w.p == null || w.p >= 0.5; }));
      C.align(sess.words, from, p.H).events.forEach(function (e) {
        if (!['correct', 'incorrect', 'repeat'].includes(e.type) || e.split || e.merged || e.ni !== e.i + 1 || e.nj !== e.j + 1 || e.j < from || sess.status[e.j] !== C.ST.hidden) return;
        sess.status[e.j] = C.ST.unsure; pending[e.j] = true; changed.push(e.j);
      });
    });
    return { changed: changed, mistakes: [], unsure: changed };
  }
  function commit(sess, text, meta, pcm, ok) {
     
     
    if ((meta.words || []).length && !anchored(sess, (meta.context || []).concat(meta.words || []))) return Promise.resolve({ changed: [], mistakes: [], tokens: 0, held: 0 });
    var cands = withSettling(sess, function () { return sess.plan(text, meta); }), mine = meta.reconcile ? null : prev;
    if (pcm && !meta.reconcile) prev = { pcm: pcm, codec: meta.codec, raw: (meta.context || []).concat(meta.words || []).map(function (w) { return w.w; }), rawp: (meta.context || []).concat(meta.words || []).map(function (w) { return w.p == null ? 1 : w.p; }) };
    function protect(r) {
      (r.changed || []).forEach(function (j) {
        var prior = (sess.contradictions || {})[j];
        if (!prior || sess.status[j] !== C.ST.correct) return;
        var last = Math.max.apply(null, prior.map(function (a) { return a.end; }));
        var later = (meta.words || []).some(function (w) {
          return w.t > last && C.matchCost(C.normHeard(w.w), sess.words[j].v) === 0 &&
            (meta.words || []).some(function (old) { return prior.some(function (a) { return C.fold(old.w, true) === a.key && old.t >= a.start - 160 && old.t <= a.end && old.t < w.t; }); });
        });
        if (later) delete sess.contradictions[j];
        else sess.status[j] = C.ST.unsure;
      });
      return r;
    }
    if (!cands.length) return Promise.resolve(protect(withSettling(sess, function () { return sess.commit(text, meta); })));
    function done(v) {
      if (ok && !ok()) return { changed: [], mistakes: [], done: false, tokens: 0, held: 0, dropped: true };
      if (meta.fullEvidence) {
        sess.fullVeto = {};
        cands.forEach(function (c) { if (c.type === 'incorrect' && (c.quranWord && v['incorrect:' + c.j] !== 'mistake' || Number.isFinite(c.lr) && c.lr <= -CONTRAST_MARGIN)) sess.fullVeto[c.j] = true; });
      }
       
       
       
      cands.forEach(function (c) {
        if (c.type === 'missed' && c.bi === 0 && v[c.type + ':' + c.j] === 'mistake') v[c.type + ':' + c.j] = 'unsure';
         
         
        if (c.type === 'extra' && c.bi === 0 && c.j > 0 && v[c.type + ':' + c.j] === 'mistake') v[c.type + ':' + c.j] = 'unsure';
         
         
        if (!pcm && cands.carried && c.type === 'incorrect' && v['incorrect:' + c.j] === 'mistake') {
          var h = C.normHeard(c.heard || '');
          if (C.spellings(sess.words[c.j]).some(function (s) { var f = C.fold(s, true); return h && h.length < f.length && f.indexOf(h) === 0; })) v['incorrect:' + c.j] = 'unsure';
        }
      });
       
       
      if (meta.stream && !meta.flush) cands.forEach(function (c) {
        if ((c.type === 'incorrect' || c.type === 'missed') && v[c.type + ':' + c.j] === 'mistake') v[c.type + ':' + c.j] = 'unsure';
      });
      var m = {}; for (var k in meta) m[k] = meta[k]; m.verdicts = v;
      var r = protect(withSettling(sess, function () { return sess.commit(text, m); })); r.unsure = unsureOf(v); return r;
    }
     
    function allUnsure() { var v = {}; cands.forEach(function (c) { v[c.type + ':' + c.j] = c.type === 'extra' ? 'correct' : 'unsure'; }); return Promise.resolve(done(v)); }
    var audio = pcm, codec = meta.codec, max = 28 * 16000;
    function cat(a, b) { var o = new Int16Array(a.length + b.length); o.set(a); o.set(b, a.length); return o; }
    if (cands.carried > 0) {
       
      if (!mine) return allUnsure();
      if (!pcm) {
        audio = mine.pcm; codec = mine.codec;
         
         
         
        var prefix = Math.max(0, mine.raw.length - cands.carried);
        if (prefix) cands = C.withPrev(cands, mine.raw.slice(0, prefix), mine.rawp.slice(0, prefix));
      }
      else if (mine.pcm.length + pcm.length <= max) audio = cat(mine.pcm, pcm);
      else return allUnsure();
    } else if (!pcm) return allUnsure();
    else if (!meta.context && C.needsPrev(cands) && mine && mine.pcm.length + pcm.length <= max) {
       
      cands = C.withPrev(cands, mine.raw, mine.rawp); audio = cat(mine.pcm, pcm);
    }
    if (meta.context) cands = C.withPrev(cands, meta.context.map(function (w) { return w.w; }), meta.context.map(function (w) { return w.p == null ? 1 : w.p; }));
    ensureVocabulary();
    cands.forEach(function (c) { c.quranWord = vocabulary ? !!vocabulary[C.fold(c.heard || '', true)] : null; });
    var ct = C.checkTexts(cands, sess.words), scores = [], thr;
    ct.stream = !!meta.stream;
     
    function batch(from) {
      return scoreChunk(audio, ct.texts.slice(from, from + 24), codec).then(function (res) {
        if (!res || !res.scores || res.scores.length !== Math.min(24, ct.texts.length - from)) throw new Error('incomplete score');
        if (res.scores.some(function (s) { return !s || !Number.isFinite(s.lp); })) { var e = new Error('unscoreable audio'); e.unscoreable = true; throw e; }
        scores = scores.concat(res.scores); thr = meta.stream && res.thr === CTC_THR ? CTC_STREAM_THR : res.thr;
        return meta.stream && from + 24 < ct.texts.length ? batch(from + 24) : null;
      });
    }
    return batch(0).then(function () {
      if (IM) {
        ensureVocabulary();
        cands.forEach(function (c) { c.quranWord = vocabulary ? !!vocabulary[C.fold(c.heard || '', true)] : null; });
      }
      return done(C.judge(cands, ct, scores, thr));
    }, function (e) {
       
      if (e && e.unscoreable) return allUnsure();
       
      return done(C.judgeConf(cands));
    });
  }
  function holdAudio(sess, pcm) {
     
     
    if (!sess.carry.length || !prev || !pcm || prev.pcm.length + pcm.length > 28 * 16000) return;
    var joined = new Int16Array(prev.pcm.length + pcm.length);
    joined.set(prev.pcm); joined.set(pcm, prev.pcm.length); prev.pcm = joined;
  }
   
   
  function contrast(sess, res, pcm, from, t0, ok, why, hypotheses, publish) {
    if (!sess.words[from]) return Promise.resolve({ changed: [], mistakes: [] });
     
     
    if (!IM) return loadImlaei().then(function (loaded) {
      if (!loaded || (ok && !ok())) return { changed: [], mistakes: [] };
      return contrast(sess, res, pcm, from, t0, ok, why, hypotheses, publish);
    });
    var shadow = new C.Session(sess.words, sess.opt); shadow.pos = from;
    alternatives(sess.words[from]);
    var p = shadow.prepare('', null, (res.words || []).filter(function (w) { return w.p == null || w.p >= 0.5; })), raw = p.Xall.map(function (x) { return x.r; });
     
     
    var retained = {}, repeatedMismatch = {}, seen = {}, evidence = (hypotheses || []).slice();
    if (why !== 'verse') evidence.push({ words: res.words || [], t0: t0 * 16 });
    evidence.forEach(function (h) {
      var flat = [];
      (h.words || []).filter(function (w) { return w.p == null || w.p >= 0.5; }).forEach(function (w) {
        String(w.w || '').split(/\s+/).forEach(function (part) { if (C.normHeard(part)) flat.push({ w: part, p: w.p, start: w.start, end: w.end }); });
      });
      var hp = shadow.prepare('', null, flat);
      C.align(sess.words, from, hp.H).events.forEach(function (e) {
        if (!['correct', 'incorrect', 'repeat'].includes(e.type) || e.j < from) return;
        if (e.split || e.merged || e.ni !== e.i + 1 || e.nj !== e.j + 1) { seen[e.j] = null; return; }
        var source = flat[e.i + hp.cut], w = sess.words[e.j]; if (!source) return;
        var text = letterKey(source.w), prior = seen[e.j];
        var observation = { text: text, start: h.t0 / 16 + (source.start || 0) * 1000, end: h.t0 / 16 + (source.end || 0) * 1000, p: source.p == null ? 1 : source.p };
         
        observation.completePrefix = !!h.samples && source.end * 16000 <= h.samples - 1280 &&
          h.t0 + h.samples <= t0 * 16 + pcm.length - 2560;
        observation.stable = !!(prior && prior.text === text && Math.min(prior.end, observation.end) + 160 >= Math.max(prior.start, observation.start));
        seen[e.j] = observation;
        if (observation.stable && e.type === 'incorrect' && C.matchCost(C.fold(source.w, true), w.v) === Infinity) (repeatedMismatch[e.j] || (repeatedMismatch[e.j] = [])).push(observation);
        if (e.type !== 'incorrect' || !vocabulary[C.fold(source.w, true)] || C.matchCost(C.fold(source.w, true), w.v) !== Infinity) return;
        (retained[e.j] || (retained[e.j] = [])).push(observation);
      });
    });
    var aligned = C.align(sess.words, from, p.H).events, complete = {}, groups0 = {}, covered = {};
    aligned.forEach(function (e) {
      if (!['correct', 'incorrect', 'repeat'].includes(e.type) || e.split || e.merged || e.ni !== e.i + 1 || e.nj !== e.j + 1 || e.j < from) return;
      var w = sess.words[e.j], key = w.s + ':' + w.a; (groups0[key] || (groups0[key] = [])).push(e); covered[e.i] = true;
    });
     
     
    if (why !== 'cut' && p.H.every(function (_, i) { return covered[i]; })) Object.keys(groups0).forEach(function (key) {
      var es = groups0[key], first = es[0], last = es[es.length - 1], w = sess.words[first.j], before = sess.words[first.j - 1], after = sess.words[last.j + 1];
      if (es.length < 2 || es.length !== last.j - first.j + 1 || (before && before.s === w.s && before.a === w.a) || (after && after.s === w.s && after.a === w.a)) return;
      if (es.some(function (e, k) { return e.j !== first.j + k || e.i !== first.i + k; })) return;
      es.forEach(function (e) { complete[e.j] = true; });
    });
    var events = aligned.filter(function (e) {
      if ((e.type !== 'correct' && e.type !== 'incorrect' && e.type !== 'repeat') || e.split || e.merged || e.ni !== e.i + 1 || e.nj !== e.j + 1 || e.j < from || (why === 'cut' && e.ni === p.H.length)) return false;
       
       
       
      if (aligned.some(function (a) { return a.type === 'extra' && a.j === e.j && a.ni === e.i; })) return false;
       
      var w = sess.words[e.j], h = C.fold(raw[e.i + p.cut] || '', true), expected = C.fold(w.m || C.spellings(w)[0], true);
      var word = (res.words || []).filter(function (w) { return w.p == null || w.p >= 0.5; })[e.i + p.cut];
      var start = t0 + (word.start || 0) * 1000, end = t0 + (word.end || 0) * 1000;
      var saved = (retained[e.j] || []).filter(function (a) { return Math.min(end, a.end) + 160 >= Math.max(start, a.start); });
      e.retained = saved;
      e.fragmented = !!(res.fragmented && res.fragmented[e.j] || !vocabulary[letterKey(raw[e.i + p.cut] || '')] && C.matchCost(h, w.v) === Infinity);
      e.disagreement = (repeatedMismatch[e.j] || []).some(function (a) { return Math.min(end, a.end) + 160 >= Math.max(start, a.start); });
      e.broad = !!(complete[e.j] && h.length >= 2 && expected.length >= 3 && C.matchCost(h, w.v) !== 0 && (!vocabulary[letterKey(raw[e.i + p.cut] || '')] || C.lev(h, expected) <= 2));
      return e.broad || C.matchCost(h, w.v) === 0 || (vocabulary && vocabulary[h] && h.length === expected.length && C.lev(h, expected) === 1) || saved.length > 0;
    }).map(function (e) { return { i: e.i + p.cut, j: e.j, retained: e.retained, disagreement: e.disagreement, fragmented: e.fragmented, probeAll: !!(e.broad || res.probeAll && res.probeAll[e.j]) }; });
    var base = raw.slice(), texts = [], probes = [], used = {};
    events.forEach(function (e) { base[e.i] = sess.words[e.j].m || C.spellings(sess.words[e.j])[0]; });
    texts.push(base.join(' '));
    events.forEach(function (e) {
      if (why === 'verse' && !(e.retained || []).length && !e.probeAll) return;
      if (used[e.j] || (sess.carry.length && e.j >= sess.pos) || sess.status[e.j] === C.ST.hidden || sess.status[e.j] === C.ST.incorrect || sess.status[e.j] === C.ST.missed) return;
      used[e.j] = true;
      var alts = alternatives(sess.words[e.j]);
       
       
      (e.retained || []).forEach(function (a) { if (a.stable && alts.indexOf(a.text) < 0) alts.push(a.text); });
      if (why === 'verse' && !e.probeAll) alts = alts.filter(function (a) { return (e.retained || []).some(function (saved) { return saved.text === a; }); });
      if (!alts.length) return;
      var probe = { j: e.j, token: e.i, expected: [0], alternatives: [], retained: e.retained || [], disagreement: e.disagreement, fragmented: e.fragmented };
      C.spellings(sess.words[e.j]).slice(1).forEach(function (form) { var seq = base.slice(); seq[e.i] = form; probe.expected.push(texts.length); texts.push(seq.join(' ')); });
      alts.forEach(function (a) { var seq = base.slice(); seq[e.i] = a; probe.alternatives.push({ text: a, index: texts.length }); texts.push(seq.join(' ')); });
      probes.push(probe);
    });
    if (!probes.length) return Promise.resolve({ changed: [], mistakes: [] });
    function completeVerses(result) {
      if (why === 'verse' || why === 'cut' || (ok && !ok()) || result.stopped) return Promise.resolve(result);
      var groups = {}, hypothesesWords = (res.words || []).filter(function (w) { return w.p == null || w.p >= 0.5; });
      aligned.forEach(function (e) {
        if (!['correct', 'incorrect', 'repeat'].includes(e.type) || e.split || e.merged || e.ni !== e.i + 1 || e.nj !== e.j + 1 || e.j < from) return;
        var w = sess.words[e.j], key = w.s + ':' + w.a;
        (groups[key] || (groups[key] = [])).push(e);
      });
      var jobs = [];
      Object.keys(groups).forEach(function (key) {
        var es = groups[key], first = es[0], last = es[es.length - 1];
        var begin = first.j, finish = last.j + 1;
        if (es.length < 2 || es.length !== finish - begin) return;
        var bw = sess.words[begin - 1], ew = sess.words[finish], word = sess.words[begin];
         
        if ((bw && bw.s === word.s && bw.a === word.a) || (ew && ew.s === word.s && ew.a === word.a)) return;
        if (es.some(function (e, k) { return e.j !== begin + k || e.i !== first.i + k; })) return;
        var persistent = es.some(function (e) {
          var counts = {}; (e.retained || []).forEach(function (a) { if (a.p >= 0.5) counts[a.text] = (counts[a.text] || 0) + 1; });
          return (e.broad || Object.keys(counts).some(function (a) { return counts[a] >= 1; })) && sess.status[e.j] !== C.ST.incorrect && sess.status[e.j] !== C.ST.missed;
        });
        if (!persistent) return;
        var ri = first.i + p.cut, ni = last.ni + p.cut;
         
        var nextEvent = aligned.find(function (e) { return e.j === finish && e.i >= last.ni && ['correct', 'incorrect', 'repeat'].includes(e.type); });
        var next = nextEvent ? hypothesesWords[nextEvent.i + p.cut] : null, prev = hypothesesWords[ri - 1];
        var reconstruct = p.H.length !== es.length || es.some(function (e) { return C.matchCost(p.H[e.i], sess.words[e.j].v) !== 0; });
        if (!next && !prev && !reconstruct) return;
        var start = ri === p.cut ? 0 : Math.max(0, (hypothesesWords[ri].start || 0) - 0.12);
        var end = next ? (next.start || 0) - 0.08 : pcm.length / 16000;
        if (next && end < (hypothesesWords[ni - 1].end || 0)) return;
        if (end - start < 0.5 || (!reconstruct && end - start >= pcm.length / 16000 - 0.2)) return;
        var lo = Math.floor(start * 16000), hi = Math.min(pcm.length, Math.ceil(end * 16000));
         
         
        var words = es.map(function (e) { var w = hypothesesWords[e.i + p.cut]; return { w: sess.words[e.j].m || C.spellings(sess.words[e.j])[0], p: w.p, start: Math.max(0, (w.start || 0) - start), end: Math.max(0, (w.end || 0) - start) }; });
        if (ri === p.cut) words = hypothesesWords.slice(0, p.cut).concat(words);
        var probeAll = {}, fragmented = {}; es.forEach(function (e) { if (e.broad) probeAll[e.j] = true; if (e.fragmented) fragmented[e.j] = true; });
        jobs.push(function () { return contrast(sess, { words: words, codec: res.codec, probeAll: probeAll, fragmented: fragmented }, pcm.slice(lo, hi), begin, t0 + start * 1000, ok, 'verse', evidence, publish); });
      });
      var chain = Promise.resolve();
      jobs.forEach(function (job) { chain = chain.then(function () { if ((ok && !ok()) || result.stopped) return; return job().then(function (r) { result.changed = result.changed.concat(r.changed); result.mistakes = result.mistakes.concat(r.mistakes); result.stopped = result.stopped || r.stopped; }); }); });
      return chain.then(function () { return result; });
    }
    var scores = [];
    function batch(i) { return scoreChunk(pcm, texts.slice(i, i + 24), res.codec).then(function (r) { if (!r || r.thr !== CTC_THR || !r.scores || r.scores.length !== Math.min(24, texts.length - i)) throw new Error('incomplete contrast'); scores = scores.concat(r.scores); return i + 24 < texts.length ? batch(i + 24) : null; }); }
     
     
    var priority = { changed: [], mistakes: [] };
    return completeVerses(priority).then(function () {
      if (priority.stopped || (ok && !ok())) return { changed: [], mistakes: [] };
      return batch(0).then(function () {
      if (ok && !ok()) return { changed: [], mistakes: [] };
      var changed = [], mistakes = [];
      probes.forEach(function (p) {
        if (sess.status[p.j] === C.ST.incorrect || sess.status[p.j] === C.ST.missed) return;
        var expected = Math.max.apply(null, p.expected.map(function (i) { return scores[i].lp; })), best = null;
        p.alternatives.forEach(function (a) {
          var stable = p.retained.some(function (r) { return r.text === a.text && r.stable; });
          var threshold = stable && p.fragmented ? FRAGMENT_MARGIN : stable ? STABLE_MARGIN : p.disagreement ? DISAGREEMENT_MARGIN : CONTRAST_MARGIN;
           
           
          var h = C.fold(a.text, true), expectedKey = C.fold(sess.words[p.j].m || C.spellings(sess.words[p.j])[0], true);
          if (h.length !== expectedKey.length || C.lev(h, expectedKey) !== 1) threshold = Math.max(threshold, 8);
          else if ((why === 'pause' || why === 'flush') && !p.fragmented &&
                   letterKey(raw[p.token]) === a.text && p.retained.some(function (r) {
                     return r.text === a.text && r.completePrefix && r.p >= 0.9;
                   })) {
             
             
            var fit = scores[a.index].words && scores[a.index].words[p.token];
            var wordWins = Number.isFinite(fit) && fit >= -1 && p.expected.every(function (index) {
              var other = scores[index].words && scores[index].words[p.token];
              return Number.isFinite(other) && fit - other >= Math.log(10);
            });
            if (wordWins) threshold = Math.min(threshold, Math.log(10));
          }
           
          var support = scores[a.index].lp - expected - threshold;
          if (!best || support > best.support) best = { text: a.text, index: a.index, support: support, threshold: threshold };
        });
        if (!best) return;
        var stable = p.retained.some(function (a) { return a.text === best.text && a.stable; });
        var threshold = best.threshold;
        var probe = [{ type: 'incorrect', j: p.j, i: 0, bi: 0, heard: best.text, stable: stable, disagreement: !!p.disagreement }]; probe.raw = [best.text];
        var verdict = C.judge(probe, { texts: [texts[best.index], texts[p.expected[0]]], of: [[1]], all: -1, loo: [-1] }, [scores[best.index], { lp: expected }], { incorrect: { lo: Math.min(-2, threshold - 2), hi: threshold } });
        if (verdict['incorrect:' + p.j] !== 'mistake') return;
        var w = sess.words[p.j], m = { type: 'incorrect', j: p.j, s: w.s, a: w.a, w: w.w, heard: best.text, t: t0, contrast: true, margin: scores[best.index].lp - expected };
        sess.status[p.j] = C.ST.incorrect; sess.heard[p.j] = best.text; sess.mistakes.push(m); mistakes.push(m); changed.push(p.j);
      });
      if (mistakes.length && sess.opt.stopAtMistake) { sess.pos = Math.min.apply(null, changed); sess.carry = []; sess.carryT = []; sess.carryX = []; }
      var result = { changed: changed, mistakes: mistakes, stopped: !!(mistakes.length && sess.opt.stopAtMistake) };
      if (publish && changed.length) publish(result);
      return result;
    }, function () { return { changed: [], mistakes: [] }; });
    }).then(function (result) {
      return { changed: priority.changed.concat(result.changed), mistakes: priority.mistakes.concat(result.mistakes), stopped: !!(priority.stopped || result.stopped), published: !!publish };
    });
  }
   
   
   
   
  function applyLiteralMistakes(sess, ws, from, t0, result) {
    var heard = ws.map(function (w) { return C.normHeard(w.w); });
    var es = C.align(sess.words, from, heard).events;
    es.forEach(function (e) {
      if (!['incorrect','correct','repeat'].includes(e.type) || e.split || e.merged || e.restart ||
          e.ni !== e.i + 1 || e.nj !== e.j + 1) return;
      var w = ws[e.i], expected = sess.words[e.j], st = sess.status[e.j];
      if (!w || !expected || !w.isolated || !Number.isFinite(w.p) || w.p < 0.75 ||
          st === C.ST.incorrect || st === C.ST.missed || st === C.ST.corrected ||
          C.exactWord(expected, w.w) || C.letters(w.w) !== C.letters(w.isolated) || !C.knownWord(w.w)) return;
       
       
      var anchored = es.some(function (x) {
        return x.j !== e.j && Math.abs(x.j - e.j) <= 2 && !x.split && !x.merged &&
          x.ni === x.i + 1 && ws[x.i] && C.exactWord(sess.words[x.j], ws[x.i].w);
      });
      if (!anchored) return;
      var a = C.letters(expected.sourceSpelling || expected.text), b = C.letters(w.w);
      if (a.startsWith(b) || b.startsWith(a)) return;
      var m = {type:'incorrect',j:e.j,s:expected.s,a:expected.a,w:expected.w,heard:w.w,t:t0+w.start*1000};
      sess.status[e.j] = C.ST.incorrect; sess.heard[e.j] = w.w; sess.mistakes.push(m);
      sess.pos = Math.max(sess.pos,e.j+1); result.changed.push(e.j); result.mistakes.push(m);
    });
  }
  function confirm(sess, res, pcm, from, t0, ok, why, hypotheses, publish) {
    var ws = (res.words || []).filter(function (w) { return w.p == null || w.p >= 0.5; });
    if (!anchored(sess, ws, from)) return Promise.resolve({ changed: [], mistakes: [], published: !!publish });
    function alternativesPass(first) {
      if (first.stopped || (ok && !ok())) return first;
      return contrast(sess, res, pcm, from, t0, ok, why, hypotheses, publish).then(function (r) {
        return { changed: first.changed.concat(r.changed), mistakes: first.mistakes.concat(r.mistakes), stopped: r.stopped, published: !!publish };
      });
    }
    function originalEvidence(first) {
      var observations = {}, jobs = {}, required = {}, current = C.align(sess.words, from, ws.map(function (w) { return C.normHeard(w.w); })).events;
      (hypotheses || []).forEach(function (h, index) {
        var lo = h.t0 - Math.round(t0 * 16);
        if (!h.samples || lo < 0 || lo + h.samples > pcm.length) return;
        var hw = (h.words || []).filter(function (w) { return w.p == null || w.p >= 0.5; });
        var aligned = C.align(sess.words, from, hw.map(function (w) { return C.normHeard(w.w); })).events;
        aligned.forEach(function (e) {
          if (e.type !== 'incorrect' || e.split || e.merged || e.ni !== e.i + 1 || !sess.words[e.j]) return;
          var w = hw[e.i], key = C.fold(w.w, true);
          if (!vocabulary || !vocabulary[key] || C.matchCost(key, sess.words[e.j].v) !== Infinity) return;
          var after = aligned.some(function (a) { return a.type === 'correct' && a.j > e.j && a.i >= e.ni && !a.split && !a.merged && hw[a.i].end * 16000 <= h.samples - 3200; });
          var prefix = C.spellings(sess.words[e.j]).some(function (s) { var expected = C.fold(s, true); return key.length < expected.length && expected.indexOf(key) === 0; });
          var complete = after || h.quiet >= 200 && !prefix;
          (observations[e.j] || (observations[e.j] = [])).push({ index: index, key: key, complete: complete, start: h.t0 / 16 + w.start * 1000, end: h.t0 / 16 + w.end * 1000 });
        });
      });
      Object.keys(observations).forEach(function (j) {
        if (sess.status[j] === C.ST.incorrect || sess.status[j] === C.ST.missed) return;
        if (shadow.fullVeto && shadow.fullVeto[j]) return;
         
         
        if (current.some(function (e) { return e.j === +j && e.type === 'correct' && (e.split || e.merged || ws[e.i] && C.matchCost(C.normHeard(ws[e.i].w), sess.words[j].v) === 0); })) return;
        var list = observations[j], pair = null;
        for (var b = list.length - 1; b > 0 && !pair; b--) for (var a = b - 1; a >= 0; a--) {
          if ((list[a].complete || list[b].complete) && list[a].key === list[b].key && Math.min(list[a].end, list[b].end) + 160 >= Math.max(list[a].start, list[b].start)) { pair = [list[a], list[b]]; break; }
        }
        if (!pair) return;
         
         
        if (current.some(function (e) { return e.j === +j && e.type === 'correct' && ws[e.i] && t0 + ws[e.i].start * 1000 > Math.max(pair[0].end, pair[1].end); })) return;
         
         
         
        required[j] = 1;
        list.forEach(function (a) {
          if (a.complete && a.key === pair[1].key && Math.min(a.end, pair[1].end) + 160 >= Math.max(a.start, pair[1].start)) (jobs[a.index] || (jobs[a.index] = [])).push(+j);
        });
      });
      var support = {}, marks = {}, chain = Promise.resolve();
      Object.keys(jobs).forEach(function (index) { chain = chain.then(function () {
        if (ok && !ok()) return;
        var h = hypotheses[index], lo = h.t0 - Math.round(t0 * 16), shadow = new C.Session(sess.words, Object.assign({}, sess.opt, { stopAtMistake: false }));
        var all = (h.words || []).filter(function (w) { return w.p == null || w.p >= 0.5; });
        var alignment = C.align(sess.words, from, all.map(function (w) { return C.normHeard(w.w); })).events;
        var anchor = alignment.find(function (e) { return e.type === 'correct' && !e.split && !e.merged; });
        if (!anchor) return;
        shadow.pos = anchor.j;
        var mapped = all.map(function (w) { return { w: w.w, p: w.p, t: h.t0 / 16 + w.start * 1000, pause: false }; });
        return commit(shadow, mapped.map(function (w) { return w.w; }).join(' '), { words: mapped, codec: h.codec, stream: true, flush: true, settled: true, reconcile: true }, pcm.slice(lo, lo + h.samples), ok).then(function () {
          jobs[index].forEach(function (j) {
            if (shadow.status[j] !== C.ST.incorrect) return;
            support[j] = (support[j] || 0) + 1;
            marks[j] = shadow.mistakes.find(function (m) { return m.j === j && m.type === 'incorrect' && !m.corrected; });
          });
        });
      }); });
      return chain.then(function () {
        if (ok && !ok()) return first;
        var result = { changed: [], mistakes: [], stopped: false };
        Object.keys(support).forEach(function (j) {
          if (support[j] < required[j] || !marks[j] || sess.status[j] === C.ST.incorrect || sess.status[j] === C.ST.missed) return;
          var m = marks[j]; m.originalWindow = true; sess.status[j] = C.ST.incorrect; sess.heard[j] = m.heard;
          sess.mistakes.push(m); result.mistakes.push(m); result.changed.push(+j);
        });
         
         
         
         
         
        var repeats = {};
        (hypotheses || []).forEach(function (h, index) {
          var hw = (h.words || []).filter(function (w) { return w.p == null || w.p >= 0.5; });
          var es = C.align(sess.words, from, hw.map(function (w) { return C.normHeard(w.w); })).events;
          es.forEach(function (e) {
            if ((e.type !== 'correct' && e.type !== 'repeat') || e.split || e.merged || e.ni !== e.i + 1) return;
            var j = e.j + 1, a = hw[e.i];
            if (j < from || !sess.words[j] || !a || C.matchCost(C.normHeard(a.w), sess.words[j].v) !== Infinity) return;
            for (var k = e.i + 1; k <= Math.min(hw.length - 1, e.i + 2); k++) {
              if (k > e.i + 1 && C.normHeard(hw[k - 1].w).length > 3) continue;
              var b = hw[k];
              if (C.normHeard(a.w) !== C.normHeard(b.w) || b.start < a.end - 0.08 || b.start <= a.start) continue;
              var start = h.t0 / 16 + b.start * 1000, end = h.t0 / 16 + b.end * 1000;
              var resolved = current.some(function (x) { return x.j === j && (x.type === 'correct' || x.type === 'repeat') && ws[x.i] && t0 + ws[x.i].start * 1000 >= h.t0 / 16 + a.end * 1000; });
              if (resolved) continue;
              var complete = h.quiet >= 200 || es.some(function (x) { return x.type === 'correct' && x.j > j && x.i > k && hw[x.i].end * 16000 <= h.samples - 3200; });
              (repeats[j] || (repeats[j] = [])).push({ index: index, key: C.normHeard(b.w), raw: b.w, start: start, end: end, complete: complete });
            }
          });
        });
        Object.keys(repeats).forEach(function (j) {
          if (sess.status[j] === C.ST.incorrect || sess.status[j] === C.ST.missed) return;
          var list = repeats[j], chosen = null;
          list.some(function (a) { return list.some(function (b) {
            if (a.index !== b.index && a.key === b.key && (a.complete || b.complete) && Math.min(a.end, b.end) + 160 >= Math.max(a.start, b.start)) { chosen = a.complete ? a : b; return true; }
            return false;
          }); });
          if (!chosen) return;
          var w = sess.words[j], m = { type: 'incorrect', j: +j, s: w.s, a: w.a, w: w.w, heard: chosen.raw, t: chosen.start, bandage: 'stable-completed-repeat' };
          sess.status[j] = C.ST.incorrect; sess.heard[j] = m.heard; sess.mistakes.push(m); result.mistakes.push(m); result.changed.push(+j);
        });
        if (result.changed.length && sess.opt.stopAtMistake) { result.stopped = true; sess.pos = Math.min.apply(null, result.changed); }
        if (publish && result.changed.length) publish(result);
        first.changed = first.changed.concat(result.changed); first.mistakes = first.mistakes.concat(result.mistakes); first.stopped = first.stopped || result.stopped;
        return alternativesPass(first);
      });
    }
    if (!ws.length || why === 'cut') return alternativesPass({ changed: [], mistakes: [] });
    var shadow = sess.clone(); shadow.pos = from;
    shadow.carry = []; shadow.carryT = []; shadow.carryX = [];
    shadow.opt = Object.assign({}, sess.opt, { stopAtMistake: false });
    for (var j = from; j < shadow.status.length; j++) if (shadow.status[j] === C.ST.unsure || shadow.status[j] === C.ST.correct) shadow.status[j] = C.ST.hidden;
    var mapped = ws.map(function (w, i) { return { w: w.w, isolated: w.isolated, p: w.p, t: t0 + (w.start || 0) * 1000, pause: i === ws.length - 1 }; });
    var fullText = mapped.map(function (w) { return w.w; }).join(' '), fullMeta = { words: mapped, stream: true, flush: true, reconcile: true, fullEvidence: true, codec: res.codec }, contradicted = {};
    shadow.plan(fullText, fullMeta).forEach(function (c) {
      if (c.type === 'incorrect' && vocabulary && vocabulary[C.fold(c.heard || '', true)]) contradicted[c.j] = c.heard;
    });
    return commit(shadow, fullText, fullMeta, pcm, ok).then(function () {
      var first = { changed: [], mistakes: [], stopped: false, published: !!publish };
      if (ok && !ok()) return first;
      for (var j = from; j < shadow.status.length; j++) {
        var wasConfirmed = sess.status[j] === C.ST.correct;
        if (sess.status[j] !== C.ST.hidden && sess.status[j] !== C.ST.unsure && !(wasConfirmed && contradicted[j])) continue;
         
         
        if (wasConfirmed && contradicted[j] && shadow.status[j] === C.ST.unsure) {
          sess.status[j] = C.ST.unsure; sess.heard[j] = contradicted[j]; first.changed.push(j); continue;
        }
        if (shadow.status[j] === C.ST.correct && shadow.literal[j] && !sess.contradictions?.[j]) {
          sess.status[j] = C.ST.correct; sess.literal[j] = shadow.literal[j]; first.changed.push(j);
          sess.pos = Math.max(sess.pos, j + 1); continue;
        }
        if (shadow.status[j] !== C.ST.incorrect && shadow.status[j] !== C.ST.missed) continue;
        sess.status[j] = shadow.status[j]; if (shadow.heard[j]) sess.heard[j] = shadow.heard[j];
        first.changed.push(j);
        shadow.mistakes.filter(function (m) { return m.j === j && !m.corrected; }).forEach(function (m) { sess.mistakes.push(m); first.mistakes.push(m); });
        sess.pos = Math.max(sess.pos, j + 1);
      }
      applyLiteralMistakes(sess, ws, from, t0, first);
       
       
      shadow.mistakes.forEach(function (m) {
        if (m.type !== 'extra' || m.corrected || sess.extras.some(function (old) { return old.j === m.j && old.heard === m.heard; })) return;
        sess.extras.push(m); sess.mistakes.push(m); first.mistakes.push(m);
      });
      if (sess.opt.stopAtMistake) {
        var errors = first.changed.filter(function (j) { return sess.status[j] === C.ST.incorrect || sess.status[j] === C.ST.missed; });
        if (errors.length) { first.stopped = true; sess.pos = Math.min.apply(null, errors); }
      }
      if (publish && first.changed.length) publish(first);
      return originalEvidence(first);
    });
  }
  loadImlaei();  
  window.JawnaTasmeeCheck = { prepare: prepare, boundary: boundary, commit: commit, holdAudio: holdAudio, confirm: confirm, finalize: finalize, flush: function (sess) { return commit(sess, '', { flush: true, settled: true }, null); } };
})();
