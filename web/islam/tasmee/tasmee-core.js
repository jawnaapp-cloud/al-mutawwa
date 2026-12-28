 
(function (root) {
  'use strict';

   
   
  function plain(s) {
    return String(s).replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[\u0671\u0623\u0625\u0622]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647').replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064A').replace(/[\u0627\u0621]/g, '').replace(/\s+/g, ' ').trim();
  }
  var LETTER = /[\u0621-\u064A\u0671]/;
   
   
  function fold(s, dagger) {
    s = String(s)
      .replace(/\u0649\u0670/g, '\u0649')
      .replace(/\u0670/g, dagger ? '\u0627' : '')
      .replace(/[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED\u0640]/g, '')
       
      .replace(/[\u0671\u0623\u0625\u0622]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647').replace(/\u0624/g, '\u0648').replace(/[\u0621\u0626]/g, '')
      .replace(/[^\u0621-\u064A]/g, '');
    return s;
  }

   
   
   
   
  var VOWEL = { '\u064E': 'a', '\u064B': 'a', '\u064F': 'u', '\u064C': 'u', '\u0650': 'i', '\u064D': 'i' };
  var TANW = { '\u064B': 1, '\u064C': 1, '\u064D': 1 };
  function harakat(word) {
    var out = [], cur = null, s = String(word), ch;
    for (var i = 0; i < s.length; i++) {
      ch = s[i];
      if (/[\u0622\u0623\u0625\u0627\u0671]/.test(ch)) { cur = { c: '\u0627', v: '', t: 0, sh: 0, wasl: ch === '\u0671', madd: ch === '\u0622' }; out.push(cur); }
      else if (ch === '\u0621' || ch === '\u0626') cur = null;
      else if (/[\u0628-\u064A]/.test(ch) || ch === '\u0624' || ch === '\u0629') {
        cur = { c: ch === '\u0649' ? '\u064A' : ch === '\u0629' ? '\u0647' : ch === '\u0624' ? '\u0648' : ch, v: '', t: 0, sh: 0 }; out.push(cur);
      } else if (cur && VOWEL[ch]) { cur.v = VOWEL[ch]; cur.t = TANW[ch] ? 1 : 0; }
      else if (cur && ch === '\u0651') cur.sh = 1;
    }
    return out;
  }
   
  function letterPairs(A, B) {
    var n = A.length, m = B.length, D = [], i, j;
    for (i = 0; i <= n; i++) { D.push(new Array(m + 1)); D[i][0] = i; }
    for (j = 0; j <= m; j++) D[0][j] = j;
    for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (A[i - 1].c === B[j - 1].c ? 0 : 1));
    var pairs = []; i = n; j = m;
    while (i > 0 && j > 0) {
      if (A[i - 1].c === B[j - 1].c && D[i][j] === D[i - 1][j - 1]) { pairs.push([i - 1, j - 1]); i--; j--; }
      else if (D[i][j] === D[i - 1][j - 1] + 1) { i--; j--; }
      else if (D[i][j] === D[i - 1][j] + 1) i--; else j--;
    }
    return pairs.reverse();
  }
   
   
   
   
   
   
   
  function tashkeelDiff(expected, heard, atPause, conf) {
     
    if (conf != null && conf < 0.9) return null;
    var E = harakat(expected), H = harakat(heard);
    if (!E.length || !H.length) return null;
    var lastV = -1; for (var k = E.length - 1; k >= 0; k--) if (E[k].v) { lastV = k; break; }
    var pairs = letterPairs(E, H), bad = [], compared = 0;
    for (var p = 0; p < pairs.length; p++) {
      var e = E[pairs[p][0]], h = H[pairs[p][1]];
      if (!e.v || !h.v || e.wasl || e.madd || h.madd) continue;
      if (pairs[p][0] === lastV && atPause) continue;
      compared++;
      if (e.v !== h.v) bad.push(pairs[p][0]);
    }
    return bad.length ? { at: bad, heard: heard, compared: compared } : null;
  }
   
   
  function letters(s) {
    return String(s || '').normalize('NFC').replace(/[أإآٱ]/g, 'ا').replace(/[ؤئ]/g, 'ء')
      .replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g, '').trim();
  }
  function exactWord(w, heard) {
    var h = letters(heard);
    return !!w && !!h && (h === letters(w.text) || !!w.sourceSpelling && h === letters(w.sourceSpelling));
  }
  var vowelForms = null, wordsInQuran = new Set();
  function installVowels(book) {
     
     
    var first = new Map(), ambiguous = new Set();
    book.forEach(function (surah) { surah.forEach(function (ayah) {
      ayah.split(/\s+/).forEach(function (word) {
        var key = letters(word).replace(/ى/g, 'ي'), vowels = reading(word, true);
        wordsInQuran.add(letters(word));
        if (first.has(key) && first.get(key) !== vowels) ambiguous.add(key);
        else first.set(key, vowels);
      });
    }); });
    vowelForms = ambiguous;
  }
  function reading(s, pause) {
    var r = String(s).normalize('NFC').replace(/[أإآٱ]/g, 'ا').replace(/[ؤئ]/g, 'ء')
      .replace(/[\u0610-\u061a\u0653-\u065f\u0670\u06d6-\u06ed\u0640]/g, '');
    return pause ? r.replace(/[\u064b-\u0650\u0652]+$/, '') : r;
  }
  function wordEvidence(w, heard, p, pause) {
    if (!Number.isFinite(p) || p < 0.92 || !exactWord(w, heard)) return 'unsure';
    if (/[\u064b-\u0652]/.test(heard)) {
      var h = reading(heard, pause);
      return [w.sourceSpelling, w.text].some(function (s) { return s && reading(s, pause) === h; }) ? 'correct' : 'unsure';
    }
    var key = letters(w.sourceSpelling || w.text).replace(/ى/g, 'ي');
    return vowelForms && !vowelForms.has(key) ? 'letters' : 'unsure';
  }
   
  function normHeard(w) { return fold(w, true); }
   
  function variants(word) {
    var out = [];
    function add(v) { if (v && out.indexOf(v) < 0) out.push(v); }
    var a = fold(word, true), b = fold(word, false);
    add(a); add(b);
     
    if (/\u064B\u0627|\u0627\u064B/.test(word)) { if (a.length > 2 && a.slice(-1) === '\u0627') add(a.slice(0, -1)); if (b.length > 2 && b.slice(-1) === '\u0627') add(b.slice(0, -1)); }
     
     
    var sp = String(word).replace(/[\u06E6\u06E7]/g, '\u064A').replace(/\u0627\u06DF/g, '').replace(/\u0640([\u064B-\u0652]*)\u0654/g, '\u0623$1');
    if (sp !== word) { add(fold(sp, true)); add(fold(sp, false)); }
    if (!out.length) add(plain(word) || String(word));
    out.lexical = [a];
    if (/\u064B\u0627|\u0627\u064B/.test(word)) {
      [a, b].forEach(function (v) { if (v.length > 2 && v.slice(-1) === '\u0627') out.lexical.push(v.slice(0, -1)); });
    }
    return out;
  }
   
  function elided(vs) {
    var out = vs.slice(); out.lexical = vs.lexical;
    vs.forEach(function (v) { var e = v.replace(/[\u0627\u0648\u064A]+$/, ''); if (e.length >= 2 && e !== v && out.indexOf(e) < 0) out.push(e); });
    return out;
  }
  function tokens(text) {
    return String(text || '').split(/\s+/).map(normHeard).filter(function (t) { return t.length > 0; });
  }

   
  function lev(a, b) {
    if (a === b) return 0;
    var n = a.length, m = b.length; if (!n) return m; if (!m) return n;
    var prev = new Array(m + 1), cur = new Array(m + 1), i, j;
    for (j = 0; j <= m; j++) prev[j] = j;
    for (i = 1; i <= n; i++) {
      cur[0] = i;
      for (j = 1; j <= m; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1));
      var t = prev; prev = cur; cur = t;
    }
    return prev[m];
  }
  function stripAl(s) { return s.replace(/^(و|ف)?ال(?=..)/, '$1'); }
   
   
   
   
   
   
   
  var WEAK = { '\u0627': 1, '\u0648': 1, '\u064A': 1 };
  function weakDist(h, v) {
     
    var d = weakDist1(h, v, false);
    return d < Infinity ? d : weakDist1(h, v, true) === 1 ? 1 : Infinity;
  }
  function weakDist1(h, v, dbl) {
    var n = h.length, m = v.length, BIG = 100, D = [], i, j;
    for (i = 0; i <= n; i++) D.push(new Array(m + 1));
    function del(s, k) { var c = s[k - 1]; return WEAK[c] || (dbl && c !== '\u0639' && ((k >= 2 && s[k - 2] === c) || (k < s.length && s[k] === c))) ? 1 : BIG; }
    D[0][0] = 0;
    for (i = 1; i <= n; i++) D[i][0] = D[i - 1][0] + del(h, i);
    for (j = 1; j <= m; j++) D[0][j] = D[0][j - 1] + del(v, j);
    for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) {
      var a = h[i - 1], b = v[j - 1], sub = a === b ? 0 : (WEAK[a] && WEAK[b]) || (i === n && j === m && (a + b === '\u0647\u062A' || a + b === '\u062A\u0647')) ? 1 : BIG;
      D[i][j] = Math.min(D[i - 1][j] + del(h, i), D[i][j - 1] + del(v, j), D[i - 1][j - 1] + sub);
    }
    return D[n][m] >= BIG ? Infinity : D[n][m];
  }
   
   
  var quranVocabulary = null;
  function setVocabulary(forms) { quranVocabulary = forms || null; }
   
  function matchCost(h, vs, tight) {
    var best = Infinity, real = !quranVocabulary || !!quranVocabulary[h];
    for (var k = 0; k < vs.length; k++) {
      var v = vs[k];
      if (h === v && (!real || k === 0 || vs.lexical && vs.lexical.indexOf(h) >= 0)) return 0;
      if (real) continue;
      var L = Math.max(h.length, v.length), allow = tight ? (L <= 7 ? 0 : 1) : (L <= 4 ? 0 : L <= 7 ? 1 : 2);
      if (allow) {
        var d = weakDist(h, v);
         
        if (d <= allow && h.slice(-2) === v.slice(-2)) best = Math.min(best, 0.12 + 0.08 * d);
      }
       
      var hs = stripAl(h), vv = stripAl(v);
      if (!tight && (hs !== h || vv !== v) && hs === vv && hs.length >= 2) best = Math.min(best, 0.25);
    }
    return best;
  }
  function concatVariants(a, b) {
    var out = [];
    for (var i = 0; i < a.length; i++) for (var j = 0; j < b.length; j++) { var v = a[i] + b[j]; if (out.indexOf(v) < 0) out.push(v); }
    return out;
  }
   
   
  var SUN = /^\u0627\u0644[\u062A\u062B\u062F\u0630\u0631\u0632\u0633\u0634\u0635\u0636\u0637\u0638\u0644\u0646]/, mergeCache = {};
  function mergeVariants(A, B) {
    var key = A.text + ' ' + B.text;
    if (mergeCache[key]) return mergeCache[key];
    var out = concatVariants(A.v, B.v);
    if (/^\u0671/.test(B.text)) {
      var a2 = A.v.slice(); A.v.forEach(function (v) { var e = v.replace(/[\u0627\u0648\u064A]+$/, ''); if (e.length >= 1 && a2.indexOf(e) < 0) a2.push(e); });
      var b2 = []; B.v.forEach(function (v) { if (v[0] !== '\u0627') return; b2.push(v.slice(1)); if (SUN.test(v)) b2.push(v.slice(2)); });
      concatVariants(a2, b2).forEach(function (v) { if (out.indexOf(v) < 0) out.push(v); });
    }
    if (Object.keys(mergeCache).length > 5000) mergeCache = {};
    return (mergeCache[key] = out);
  }

   
   
  function buildWords(verses) {
    var words = [];
    verses.forEach(function (vs) {
      var w = 0;
      String(vs.text).split(/\s+/).forEach(function (tok) {
        if (!tok) return;
        if (!LETTER.test(tok)) { if (words.length && words[words.length - 1].s === vs.s && words[words.length - 1].a === vs.a) words[words.length - 1].tail += ' ' + tok; return; }
        words.push({ s: vs.s, a: vs.a, w: w++, text: tok, tail: '', v: variants(tok) });
      });
    });
    for (var j = 0; j + 1 < words.length; j++) if (!words[j].tail && /^\u0671/.test(words[j + 1].text)) words[j].v = elided(words[j].v);
    return words;
  }

   
  var COST = { sub: 1, miss: 1, extra: 1, merge: 0.08, split: 0.08, stutter: 0.1, jump: 0.35, startBack: 0.2, backMatch: 0.04, backSub: 0.9, backSkip: 0.6, backExtra: 1.25 };
  var JUMP = 6;

   
   
   
  function align(E, pos, H, opt) {
    opt = opt || {};
    var m = H.length;
    var back = opt.back != null ? opt.back : Math.min(pos, 10 + m);
    var b0 = Math.max(0, pos - back);
    var we = Math.min(E.length, pos + Math.ceil(m * 1.6) + 8);
    var W = we - b0 + 1, INF = Infinity, i, j, k;
    if (!m) return { events: [], end: pos, cost: 0 };
    var dp = [], bp = [];
    for (i = 0; i <= m; i++) { dp.push(new Float64Array(W).fill(INF)); bp.push(new Array(W)); }
    function relax(ni, nj, c, pi, pj, op, extra) {
      var x = nj - b0;
      if (x < 0 || x >= W) return;
      if (c < dp[ni][x] - 1e-9) { dp[ni][x] = c; bp[ni][x] = { i: pi, j: pj, op: op, x: extra }; }
    }
    dp[0][pos - b0] = 0;
    for (j = b0; j < pos; j++) { dp[0][j - b0] = COST.startBack; bp[0][j - b0] = { i: -1, j: -1, op: 'start' }; }
    var mc = {};
    function mcost(hi, ej) { var key = hi + ':' + ej; if (!(key in mc)) mc[key] = matchCost(H[hi], E[ej].v); return mc[key]; }
    var READ = { match: 1, split: 1, merge: 1, repeat: 1, repeat2: 1, restart: 1, stutter: 1 };
    for (i = 0; i <= m; i++) {
      var row = dp[i];
       
      for (j = Math.max(pos, b0); j < we; j++) { var c0 = row[j - b0]; if (c0 < INF) relax(i, j + 1, c0 + COST.miss, i, j, 'miss'); }
      if (i === m) break;
      for (j = b0; j <= we; j++) {
        var c = row[j - b0]; if (c === INF) continue;
        var inBack = j < pos, cm, prev = bp[i][j - b0];
         
        var justRead = prev ? !!READ[prev.op] : (i === 0 && j === pos && pos > 0);
        if (justRead && mcost(i, j - 1) < INF) relax(i + 1, j, c + COST.stutter, i, j, 'stutter');
        else relax(i + 1, j, c + (inBack ? COST.backExtra : COST.extra), i, j, inBack ? 'backExtra' : 'extra');
         
        if (!opt.noJump) {
          for (k = Math.max(b0, j - JUMP); k < j - 1; k++) {
            var ck = mcost(i, k);
            if (ck < INF) relax(i + 1, k + 1, c + COST.jump + ck, i, j, 'restart', k);
          }
        }
        if (j < we) {
          cm = mcost(i, j);
          if (inBack) {
            if (cm < INF) relax(i + 1, j + 1, c + COST.backMatch + cm * 0.2, i, j, 'repeat');
            else relax(i + 1, j + 1, c + COST.backSub, i, j, 'backSub');
            relax(i, j + 1, c + COST.backSkip, i, j, 'backSkip');
          } else {
            if (cm < INF) relax(i + 1, j + 1, c + cm, i, j, 'match');
            else relax(i + 1, j + 1, c + COST.sub, i, j, 'sub');
          }
           
           
          if (!inBack && i + 1 < m && j + 1 < we && mcost(i, j + 1) < INF && mcost(i + 1, j) < INF && mcost(i, j) === INF) {
            relax(i + 2, j + 2, c + COST.sub, i, j, 'swap');
          }
           
          if (j + 1 < we) {
            var mv = matchCost(H[i], E[j].text != null && E[j + 1].text != null ? mergeVariants(E[j], E[j + 1]) : concatVariants(E[j].v, E[j + 1].v), true);
            if (mv < INF) relax(i + 1, j + 2, c + mv + COST.merge, i, j, inBack && j + 1 < pos ? 'repeat2' : 'merge');
          }
           
          if (i + 1 < m) {
            var sv = matchCost(H[i] + H[i + 1], E[j].v, true);
            if (sv < INF) relax(i + 2, j + 1, c + sv + COST.split, i, j, inBack ? 'repeat' : 'split');
          }
        }
      }
    }
     
    var bestJ = -1, best = INF;
    for (j = b0; j <= we; j++) { var cc = dp[m][j - b0]; if (cc < best - 1e-9 || (Math.abs(cc - best) < 1e-9 && j > bestJ)) { best = cc; bestJ = j; } }
    var path = [], ci = m, cjx = bestJ;
    while (ci >= 0) {
      var b = bp[ci][cjx - b0];
      if (!b || b.op === 'start') break;
      path.push({ op: b.op, i: b.i, j: b.j, k: b.x, ni: ci, nj: cjx });
      ci = b.i; cjx = b.j;
    }
    path.reverse();
    var events = [];
    path.forEach(function (p) {
      var before = events.length;
      switch (p.op) {
        case 'match': events.push({ type: 'correct', j: p.j, i: p.i }); break;
        case 'split': events.push({ type: 'correct', j: p.j, i: p.i, split: true }); break;
        case 'merge': events.push({ type: 'correct', j: p.j, i: p.i, merged: true }); events.push({ type: 'correct', j: p.j + 1, i: p.i, merged: true }); break;
        case 'swap': events.push({ type: 'incorrect', j: p.j, i: p.i, heard: H[p.i] }); events.push({ type: 'incorrect', j: p.j + 1, i: p.i + 1, heard: H[p.i + 1] }); break;
        case 'sub': events.push({ type: 'incorrect', j: p.j, i: p.i, heard: H[p.i] }); break;
        case 'miss': events.push({ type: 'missed', j: p.j, i: p.i }); break;
        case 'extra': events.push({ type: 'extra', j: p.j, i: p.i, heard: H[p.i] }); break;
        case 'repeat': events.push({ type: 'repeat', j: p.j, i: p.i }); break;
        case 'repeat2': events.push({ type: 'repeat', j: p.j, i: p.i }); events.push({ type: 'repeat', j: p.j + 1, i: p.i }); break;
        case 'restart': events.push({ type: p.k < pos ? 'repeat' : 'correct', j: p.k, i: p.i, restart: true }); break;
        case 'stutter':
           
           
          if (p.j >= pos && p.j < E.length && !path.some(function (q) {
            return q.i > p.i && ((q.j <= p.j && q.nj > p.j) || (q.op === 'stutter' && q.j === p.j));
          })) events.push({ type: 'incorrect', j: p.j, i: p.i, heard: H[p.i], deferred: true });
          break;
        case 'backSub': case 'backSkip': case 'backExtra': break;
      }
      for (var q = before; q < events.length; q++) {
        events[q].nj = p.op === 'swap' || events[q].deferred ? events[q].j + 1 : p.nj;
        events[q].ni = p.op === 'swap' ? events[q].i + 1 : p.ni;
        if (p.op === 'swap') { events[q].atomicStart = p.i; events[q].atomicEnd = p.ni; }
      }
    });
    return { events: events, end: Math.max(pos, bestJ), cost: best, b0: b0 };
  }

   
  var ISTIADHA = tokens('أعوذ بالله من الشيطان الرجيم');
  var BASMALA = tokens('بسم الله الرحمن الرحيم');
  var phraseCache = {};
  function buildPhrase(p) { var k = p.join(' '); return phraseCache[k] || (phraseCache[k] = p.map(function (t) { return { v: [t] }; })); }
   
  function leadLength(H, phrase) {
    if (H.length < phrase.length - 1) return 0;
    var r = align(buildPhrase(phrase), 0, H, { back: 0, noJump: true });
    var correct = 0, lastI = -1;
    r.events.forEach(function (e) {
      if (e.j >= phrase.length) return;
      if (e.type === 'correct') correct++;
      if (e.type === 'correct' || e.type === 'incorrect') lastI = Math.max(lastI, e.i + (e.split ? 1 : 0));
    });
    if (correct < phrase.length - 1 || r.end < phrase.length) return 0;
    return lastI + 1;
  }
  function stripLead(H, phrase) { return H.slice(leadLength(H, phrase)); }

   
   
   
   
  var ST = { hidden: 0, correct: 1, incorrect: 2, missed: 3, corrected: 4, tashkeel: 5, unsure: 6 };
  var CARRY_MAX = 6;
  function Session(words, opt) {
    this.words = words; this.opt = opt || {};
    this.pos = 0;
    this.status = new Uint8Array(words.length);
    this.literal = new Uint8Array(words.length);
    this.heard = {};       
    this.extras = [];      
    this.mistakes = [];    
    this.peeked = {};      
    this.carry = [];       
    this.carryT = [];
    this.carryX = [];      
  }
   
   
  function attachVerify(words, verify) {
    if (!verify) return words;
    var A = words.map(function (x) { return normHeard(x.w); }), B = verify.map(function (x) { return normHeard(x.w); });
    var n = A.length, m = B.length, L = [], i, j;
    for (i = 0; i <= n; i++) { L.push(new Array(m + 1).fill(0)); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i][j] = A[i] && A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var out = words.map(function (x) { var y = {}; for (var k in x) y[k] = x[k]; y.alt = null; return y; });
    i = 0; j = 0;
    while (i < n && j < m) {
      if (A[i] && A[i] === B[j]) { out[i].alt = verify[j].w; i++; j++; }
      else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
    }
    return out;
  }
   
  function heardTokens(text, words) {
    var out = [];
    if (words && words.length) {
      words.forEach(function (x) {
        var parts = String(x.w || '').split(/\s+/);
        parts.forEach(function (part, q) {
          var n = normHeard(part); if (!n) return;
          out.push({ n: n, r: part, isolated: x.isolated, t: x.t != null ? x.t : null, p: x.p, pause: !!x.pause && q === parts.length - 1, edge: !!x.edge, alt: parts.length === 1 && x.alt !== undefined ? x.alt : null });
        });
      });
      return out;
    }
    String(text || '').split(/\s+/).forEach(function (part) { var n = normHeard(part); if (n) out.push({ n: n, r: part, t: null, p: null, pause: false }); });
    return out;
  }
   
  Session.prototype.prepare = function (text, times, words) {
    var ht = heardTokens(text, words), fresh = ht.map(function (x) { return x.n; });
    var H = this.carry.concat(fresh), T = this.carryT.concat(times || fresh.map(function () { return null; }));
    var X = this.carryX.concat(ht.map(function (x) { return { r: x.r, isolated: x.isolated, p: x.p, pause: x.pause, edge: x.edge, alt: x.alt }; }));
    var w = this.words[this.pos], cut = 0;
    if (H.length && w) {
      if (this.pos === 0) cut = leadLength(H, ISTIADHA);
      if (w.w === 0 && w.a === 1 && w.s !== 1 && w.s !== 9) cut += leadLength(H.slice(cut), BASMALA);
    }
    return { H: H.slice(cut), T: T.slice(cut), X: X.slice(cut), Xall: X, cut: cut, carried: this.carry.length };
  };
   
  Session.prototype.preview = function (text) {
    var P = this.prepare(text), out = [];
    if (!P.H.length || this.pos >= this.words.length) return out;
    var r = align(this.words, this.pos, P.H);
    r.events.forEach(function (e) { if (e.type === 'correct' && e.j >= this.pos && this.status[e.j] === ST.hidden) out.push(e.j); }, this);
    return out;
  };
   
   
   
   
  Session.prototype.commit = function (text, meta) {
    meta = meta || {};
    var times;
    if (meta.words && meta.words.length) times = heardTokens('', meta.words).map(function (x) { return x.t; });
    else {
      var n = tokens(text).length; times = [];
      for (var ti = 0; ti < n; ti++) times.push(meta.t0 != null && meta.t1 != null ? Math.round(meta.t0 + (meta.t1 - meta.t0) * ((ti + 0.5) / n)) : (meta.t1 != null ? meta.t1 : null));
    }
    var P = this.prepare(text, times, meta.words), H = P.H, T = P.T, X = P.X, self = this, changed = [], fresh = [];
     
     
    var collect = meta.collect || null, verdicts = meta.verdicts || null, cut0 = P.cut;
    if (collect) { collect.raw = P.Xall.map(function (x) { return x.r; }); collect.rawp = P.Xall.map(function (x) { return x.p == null ? 1 : x.p; }); collect.cut = P.cut; collect.carried = P.carried; }
    function cand(c) { if (!collect) return; c.bi = c.i == null ? null : c.i + cut0; collect.push(c); }
    function verdict(type, j) { return verdicts ? verdicts[type + ':' + j] || null : null; }
    this.carry = []; this.carryT = []; this.carryX = [];
    if (!H.length || this.pos >= this.words.length) return { changed: changed, mistakes: fresh, done: this.pos >= this.words.length, tokens: H.length, held: 0 };
    var ahead = meta.stream && meta.lookahead ? heardTokens('', meta.lookahead).map(function (x) { return x.n; }) : [];
    var beforeRaw = meta.stream && meta.context ? heardTokens('', meta.context) : [];
    var before = beforeRaw.map(function (x) { return x.n; });
    function rawAt(i) { return i < 0 ? beforeRaw[beforeRaw.length + i] : X[i]; }
     
    function aligned() {
      var ar = align(self.words, self.pos, before.concat(H, ahead)), ev = [];
      ar.events.forEach(function (e) {
        if (e.i >= before.length + H.length || e.ni > before.length + H.length || e.atomicEnd > before.length + H.length) return;
        if (e.i < before.length && self.status[e.j] !== ST.hidden) return;
        if (e.i < before.length && e.type !== 'correct' && e.type !== 'repeat' && e.type !== 'incorrect' && e.type !== 'missed') return;
        var d = {}; for (var k in e) d[k] = e[k];
        d.i -= before.length; d.ni -= before.length; ev.push(d);
      });
      ar.events = ev;
      return ar;
    }
    var r = aligned(), events = r.events, newPos = r.end, stop = false;
     
     
    var seek = meta.stream ? before.concat(H, ahead.slice(0, 1)) : H;
    if (this.opt.resync !== false && seek.length >= 4 && !events.some(function (ev) { return ev.type === 'correct'; })) {
      var found = null, E = this.words;
      for (var rj = this.pos + 1; rj + 3 < Math.min(E.length, this.pos + 160) && !found; rj++) {
        for (var rk = 0; rk + 3 < seek.length; rk++) {
          if (matchCost(seek[rk], E[rj].v) < Infinity && matchCost(seek[rk + 1], E[rj + 1].v) < Infinity && matchCost(seek[rk + 2], E[rj + 2].v) < Infinity && matchCost(seek[rk + 3], E[rj + 3].v) < Infinity) { found = { j: rj, k: rk - before.length }; break; }
        }
      }
      if (found) {
        for (var sj = this.pos; sj < found.j; sj++) {
          if (this.status[sj] !== ST.hidden) continue;
          if (meta.stream) {
            cand({ type: 'missed', j: sj, i: found.k, heard: null });
            var svd = verdict('missed', sj);
            if (svd === 'correct' || svd === 'unsure') { this.status[sj] = ST.unsure; changed.push(sj); continue; }
          }
          this.status[sj] = ST.missed; changed.push(sj);
          var sw = this.words[sj], smk = { type: 'missed', j: sj, s: sw.s, a: sw.a, w: sw.w, heard: '', t: T[found.k] };
          this.mistakes.push(smk); fresh.push(smk);
          if (this.opt.stopAtMistake) { this.pos = sj; return { changed: changed, mistakes: fresh, done: false, tokens: H.length, stopped: true, held: 0 }; }
        }
        this.pos = found.j;
        if (!meta.stream) { H = H.slice(found.k); T = T.slice(found.k); X = X.slice(found.k); }
        r = aligned(); events = r.events; newPos = r.end;
      }
    }
     
    var maxNj = -1, fe = -1;
    events.forEach(function (e, g) { if (e.nj >= maxNj) { maxNj = e.nj; fe = g; } });
    newPos = Math.max(this.pos, maxNj);
     
     
    var partialWord = events.some(function (e) {
      if (e.type !== 'incorrect' || !self.words[e.j]) return false;
      var h = normHeard(e.heard || (rawAt(e.i) || {}).r || ''), w = self.words[e.j];
      return w.v.concat(w.m ? [fold(w.m, true)] : []).some(function (v) { return h && v.length > h.length && v.indexOf(h) === 0; });
    });
     
     
    if (events.length && ((!meta.flush && (!meta.stream || events.some(function (e) { return e.deferred; }))) || (partialWord && !meta.settled))) {
      var lastGood = -1, keep = fe;
      for (var g = 0; g <= fe; g++) if (events[g].type === 'correct' || events[g].type === 'repeat') lastGood = g;
      for (g = lastGood + 1; g <= fe; g++) if (events[g].type === 'incorrect' || events[g].type === 'extra') { keep = lastGood; break; }
      var from = keep >= 0 ? events[keep].ni : 0;
      if (from < H.length && H.length - from <= CARRY_MAX) {
        this.carry = H.slice(from); this.carryT = T.slice(from); this.carryX = X.slice(from);
        events = events.slice(0, keep + 1);
        newPos = keep >= 0 ? Math.max(this.pos, events.reduce(function (mx, e) { return Math.max(mx, e.nj); }, -1)) : this.pos;
      }
    }
     
     
     
     
    if (this.opt.lenientEdges && !meta.stream && events.length && !(meta.flush && (collect || verdicts))) {
      var le = events[events.length - 1];
      if (le.type === 'incorrect' && le.i === H.length - 1 && X[le.i] && X[le.i].edge) {
        events = events.slice(0, -1);
        newPos = events.reduce(function (mx, ev) { return Math.max(mx, ev.nj); }, this.pos);
      }
    }
     
    function tashkeelOf(e) {
      if (!self.opt.tashkeel || e.merged || e.split || e.restart || !X[e.i] || !X[e.i].r) return null;
      var wd = self.words[e.j], x = X[e.i], nx = self.words[e.j + 1];
      var pause = x.pause || !!wd.tail || (!meta.stream && e.i === H.length - 1) || !nx || nx.a !== wd.a;
      var tc = self.opt.tashkeelConf != null ? self.opt.tashkeelConf : 0.9;
      var d = tashkeelDiff(wd.text, x.r, pause, x.p != null && x.p < tc ? 0 : null);
       
       
      if (d && (!Number.isFinite(x.p) || x.p < 0.92 || !exactWord(wd, x.r))) return null;
      return d;
    }
    for (var q = 0; q < events.length && !stop; q++) {
      var e = events[q], st = self.status[e.j], vd = null;
       
      if (e.type === 'incorrect' || e.type === 'missed') {
        if (st === ST.hidden) {
          if (collect) cand({ type: e.type, j: e.j, i: e.type === 'missed' ? e.i + (e.ni > e.i ? 1 : 0) : e.i, heard: e.type === 'incorrect' ? (rawAt(e.i) || {}).r || e.heard : null, atomic: e.atomicStart != null ? e.atomicStart + cut0 : null, repeated: e.type === 'incorrect' && e.j > 0 && matchCost(normHeard((rawAt(e.i) || {}).r || e.heard || ''), self.words[e.j - 1].v) === 0 });
          vd = verdict(e.type, e.j);
          if (vd === 'correct' || vd === 'unsure') {
            self.status[e.j] = ST.unsure; changed.push(e.j);
            if (vd === 'unsure' && e.heard) self.heard[e.j] = X[e.i] && X[e.i].r || e.heard;
            continue;
          }
        }
      } else if (e.type === 'extra' && e.j >= self.pos && !(self.opt.lenientEdges && !meta.stream && X[e.i] && X[e.i].edge)) {
        if (collect) cand({ type: 'extra', j: e.j, i: e.i, heard: X[e.i] ? X[e.i].r : null });
        vd = verdict('extra', e.j);
        if (vd === 'correct' || vd === 'unsure') continue;
      } else if (e.type === 'correct' && st === ST.hidden && collect && !e.merged && !e.split && !e.restart && self.opt.checkFuzzy && matchCost(H[e.i], self.words[e.j].v) > 0) {
        cand({ type: 'fuzzy', j: e.j, i: e.i, heard: X[e.i] ? X[e.i].r : null });
      }
      if (e.type === 'correct' && st === ST.hidden && verdict('fuzzy', e.j) === 'mistake') {
        self.status[e.j] = ST.incorrect; self.heard[e.j] = X[e.i] ? X[e.i].r : H[e.i]; changed.push(e.j);
        var fw = self.words[e.j], fm = { type: 'incorrect', j: e.j, s: fw.s, a: fw.a, w: fw.w, heard: self.heard[e.j], t: T[Math.min(e.i, T.length - 1)] };
        self.mistakes.push(fm); fresh.push(fm);
        if (self.opt.stopAtMistake) { stop = true; newPos = e.j; }
        continue;
      }
      if (e.type === 'correct' || e.type === 'repeat') {
        var tk = tashkeelOf(e);
        if (tk && st === ST.hidden && e.type === 'correct') {
          if (collect) cand({ type: 'tashkeel', j: e.j, i: e.i, heard: tk.heard, at: tk.at });
          vd = verdict('tashkeel', e.j);
          if (vd === 'correct') tk = null;
          else if (vd === 'unsure') { self.status[e.j] = ST.unsure; self.heard[e.j] = tk.heard; changed.push(e.j); continue; }
        }
        var obs = rawAt(e.i);
        var independent = !e.split && !e.merged && e.nj === e.j + 1 && e.ni === e.i + 1 && obs;
        var evidence = independent && (!meta.stream || obs.isolated && exactWord(self.words[e.j], obs.isolated)) ? wordEvidence(self.words[e.j], obs.r, obs.p, !!obs.pause) : 'unsure';
        if (evidence === 'unsure' && !tk) {
          if (st === ST.hidden) { self.status[e.j] = ST.unsure; changed.push(e.j); }
          continue;
        }
        if (independent && !tk) self.literal[e.j] = evidence === 'correct' ? 2 : 1;
        if (st === ST.unsure && !tk) { self.status[e.j] = ST.correct; changed.push(e.j); }
        else if (st === ST.hidden && e.type === 'correct' && tk) {
          self.status[e.j] = ST.tashkeel; self.heard[e.j] = tk.heard; changed.push(e.j);
          var wt = self.words[e.j];
          var mt = { type: 'tashkeel', j: e.j, s: wt.s, a: wt.a, w: wt.w, heard: tk.heard, t: T[Math.min(e.i, T.length - 1)] };
          self.mistakes.push(mt); fresh.push(mt);
          if (self.opt.stopAtMistake) { stop = true; newPos = e.j; }
        }
        else if (st === ST.hidden && e.type === 'correct') { self.status[e.j] = ST.correct; changed.push(e.j); }
        else if (st === ST.tashkeel && !tk && self.opt.tashkeel && X[e.i] && X[e.i].r && !tashkeelDiff(self.words[e.j].text, X[e.i].r, true, X[e.i].p)) {
          self.status[e.j] = ST.corrected; changed.push(e.j);
          self.mistakes.forEach(function (mk) { if (mk.j === e.j && mk.type === 'tashkeel') mk.corrected = true; });
        }
        else if (st === ST.incorrect || st === ST.missed) {
          self.status[e.j] = ST.corrected; changed.push(e.j);
          self.mistakes.forEach(function (mk) { if (mk.j === e.j && mk.type !== 'extra') mk.corrected = true; });
        }
      } else if (e.type === 'incorrect' || e.type === 'missed') {
        if (st !== ST.hidden) continue;
        self.status[e.j] = e.type === 'incorrect' ? ST.incorrect : ST.missed;
        if (e.heard) self.heard[e.j] = e.heard;
        changed.push(e.j);
        var wd = self.words[e.j];
        var mk = { type: e.type, j: e.j, s: wd.s, a: wd.a, w: wd.w, heard: e.heard || '', t: T[Math.min(e.i, T.length - 1)] };
        self.mistakes.push(mk); fresh.push(mk);
        if (self.opt.stopAtMistake) { stop = true; newPos = e.j; }
      } else if (e.type === 'extra') {
        if (e.j < self.pos) continue;
         
        if (self.opt.lenientEdges && !meta.stream && X[e.i] && X[e.i].edge) continue;
        var near = self.words[e.j] || self.words[e.j - 1];
        var ex = { type: 'extra', j: e.j, s: near.s, a: near.a, w: self.words[e.j] ? self.words[e.j].w : -1, heard: e.heard, t: T[e.i] };
        self.extras.push(ex); self.mistakes.push(ex); fresh.push(ex);
      }
    }
    if (stop) { this.carry = []; this.carryT = []; this.carryX = []; }
     
     
     
    if (!stop) newPos = events.reduce(function (end, e) {
      var st = self.status[e.j];
      var obs = rawAt(e.i);
      var followed = st === ST.unsure && !e.split && !e.merged && obs && exactWord(self.words[e.j], obs.r) && ((!meta.stream && !meta.words) || (Number.isFinite(obs.p) && obs.p >= 0.8));
      return st !== ST.hidden && (st !== ST.unsure || followed) ? Math.max(end, e.nj) : end;
    }, this.pos);
    this.pos = stop ? newPos : Math.max(this.pos, newPos);
    return { changed: changed, mistakes: fresh, done: this.pos >= this.words.length && !this.carry.length, tokens: H.length, stopped: stop, held: this.carry.length };
  };
   
   
  Session.prototype.clone = function () {
    var s = new Session(this.words, this.opt), k;
    s.pos = this.pos; s.status = new Uint8Array(this.status); s.literal.set(this.literal);
    for (k in this.heard) s.heard[k] = this.heard[k];
    s.extras = this.extras.map(function (x) { return Object.assign({}, x); });
    s.mistakes = this.mistakes.map(function (x) { return Object.assign({}, x); });
    s.peeked = this.peeked; s.carry = this.carry.slice(); s.carryT = this.carryT.slice(); s.carryX = this.carryX.slice();
    return s;
  };
   
   
  Session.prototype.plan = function (text, meta) {
    var c = this.clone(), m = {}, k, col = [];
    for (k in (meta || {})) m[k] = meta[k];
    c.opt = {}; for (k in this.opt) c.opt[k] = this.opt[k];
    c.opt.stopAtMistake = false; m.collect = col; delete m.verdicts;
    if (text === '' && m.flush && !this.carry.length) return col;
    c.commit(text, m);
    return col;
  };
  Session.prototype.flush = function () { return this.carry.length ? this.commit('', { flush: true, settled: true }) : { changed: [], mistakes: [], done: this.pos >= this.words.length, tokens: 0, held: 0 }; };
   
  Session.prototype.skip = function () { this.carry = []; this.carryT = []; this.carryX = []; if (this.pos < this.words.length) this.pos++; return this.pos; };
   
   
  Session.prototype.stablePrefix = function (text) {
    if (this.carry.length || this.pos >= this.words.length) return 0;
    var w = this.words[this.pos], H = tokens(text), lead = 0;
    if (this.pos === 0) lead = leadLength(H, ISTIADHA);
    if (w.w === 0 && w.a === 1 && w.s !== 1 && w.s !== 9) lead += leadLength(H.slice(lead), BASMALA);
    H = H.slice(lead);
    if (H.length < 6) return 0;
    var ev = align(this.words, this.pos, H).events, cut = 0;
    for (var g = 0; g + 3 < ev.length; g++) {
      if (ev[g].type !== 'correct' || ev[g + 1].type !== 'correct' || ev[g + 2].type !== 'correct' || ev[g + 3].type !== 'correct') continue;
      if (ev[g + 3].ni <= H.length - 1 && ev[g].ni > cut) cut = ev[g].ni;
    }
    return cut ? lead + cut : 0;
  };
  Session.prototype.summary = function () {
    var c = 0, inc = 0, mis = 0, cor = 0, read = 0, tsh = 0;
    for (var j = 0; j < this.words.length; j++) {
      var s = this.status[j];
      if (s) read++;
      if (s === ST.correct) c++;   else if (s === ST.incorrect) inc++; else if (s === ST.missed) mis++; else if (s === ST.corrected) cor++; else if (s === ST.tashkeel) tsh++;
    }
    var extra = this.extras.length, peeks = Object.keys(this.peeked).length;
     
    var unsure = read - c - inc - mis - cor - tsh;
    var denom = read - unsure + extra * 0.5;
    var acc = denom ? Math.max(0, Math.round(100 * (c + (cor + tsh) * 0.5) / denom)) : 0;
    return { words: this.words.length, read: read, correct: c, incorrect: inc, missed: mis, corrected: cor, tashkeel: tsh, extra: extra, peeks: peeks, unsure: unsure, accuracy: unsure || !denom ? null : acc };
  };

   
   
  function record(sess, o) {
    var sum = sess.summary(), acc = sum.accuracy, sure = sum.read - sum.unsure + sum.extra * 0.5;
     
    if (acc == null && o.engine === 'tilawa' && sure > 0 && sum.unsure <= Math.max(1, sum.read * 0.05)) acc = Math.max(0, Math.round(100 * (sum.correct + sum.corrected * 0.5) / sure));
    var r = {
      id: o.id, at: o.at, s: o.range.s, a1: o.range.a1, a2: o.range.a2, dur: o.dur, acc: acc, unsure: sum.unsure,
      words: sum.words, read: sum.read, ok: sum.correct, bad: sum.incorrect, miss: sum.missed, extra: sum.extra, fix: sum.corrected,
      tsh: o.engine === 'server' ? sum.tashkeel : undefined, engine: o.engine, peeks: o.peeks || 0, p: o.p || [],
      m: sess.mistakes.map(function (m) { var x = { k: m.type, a: m.a, w: m.w, h: m.heard || '', t: m.t == null ? null : Math.round(m.t), c: m.corrected ? 1 : 0 }; if (m.n > 1) { x.n = m.n; x.a2 = m.a2; x.w2 = m.w2; } return x; }),
      audio: false
    };
    if (o.notes) r.n = o.notes.slice(0, 12).map(function (n) { var y = { k: n.k, a: n.a, w: n.w, x: n.x, o: n.o, t: Math.round(n.t), u: Math.round(n.u) }; if (n.h) y.h = n.h; return y; });
    return r;
  }

   
   
   
  function Feeder(session) { this.s = session; this.done = {}; this.ctoks = {}; this.t0 = {}; this.pending = {}; }
  Feeder.prototype.rest = function (key, text) {
    var all = tokens(text), c = this.ctoks[key] || [], same = c.length <= all.length;
    for (var i = 0; same && i < c.length; i++) if (all[i] !== c[i]) same = false;
    return { all: all, n: same ? c.length : 0, rest: same ? all.slice(c.length) : all };
  };
  Feeder.prototype.result = function (key, text, isFinal, now, confidence) {
    var out = { commits: [], preview: [] };
    if (this.done[key]) return out;
    if (this.t0[key] == null) this.t0[key] = now;
    var t0 = this.t0[key], R = this.rest(key, text);
    function tAt(k) { return Math.round(t0 + (now - t0) * (R.all.length ? k / R.all.length : 1)); }
    if (isFinal) {
      this.done[key] = true; delete this.pending[key];
      if (R.rest.length) {
        var single = String(text).trim().split(/\s+/).length === 1;
        var obs = single ? [{w: text.trim(), p: confidence, t: now, pause: true}] : null;
        out.commits.push(this.s.commit(R.rest.join(' '), { t0: tAt(R.n), t1: now, words: obs }));
      }
      this.ctoks[key] = R.all;
      return out;
    }
    this.pending[key] = text;
    var cut = this.s.stablePrefix(R.rest.join(' '));
    if (cut > 0) {
      out.commits.push(this.s.commit(R.rest.slice(0, cut).join(' '), { t0: tAt(R.n), t1: tAt(R.n + cut) }));
      this.ctoks[key] = R.all.slice(0, R.n + cut);
      R = this.rest(key, text);
    }
    out.preview = this.s.preview(R.rest.join(' '));
    return out;
  };
   
  Feeder.prototype.settle = function (now) {
    var outs = [];
    for (var key in this.pending) {
      var R = this.rest(key, this.pending[key]), t0 = this.t0[key];
      if (R.rest.length) outs.push(this.s.commit(R.rest.join(' '), { t0: Math.round(t0 + (now - t0) * R.n / Math.max(1, R.all.length)), t1: now }));
      this.ctoks[key] = R.all;
    }
    this.pending = {};
    return outs;
  };
  Feeder.prototype.hasPending = function () { for (var k in this.pending) return true; return false; };

   
  function streamBoundary(words, pos, ws, n, context) {
    context = context || [];
    var all = context.concat(ws).map(function (w) { return normHeard(w.w); }), cut = context.length + n;
    var events = align(words, pos, all).events;
     
     
    if (!events.some(function (e) { return e.type === 'correct' || e.type === 'repeat'; })) return 0;
    events.forEach(function (e) {
      if (e.i < cut && e.ni > cut) cut = e.i;
      if (e.atomicStart < cut && e.atomicEnd > cut) cut = e.atomicStart;
       
       
       
      if (e.type === 'missed' && e.i < cut &&
          events.some(function (a) { return a.type === 'correct' && a.j === e.j + 1 && a.i === e.i; }) &&
          !events.some(function (a) { return a.type === 'correct' && a.j >= e.j + 2 && a.i > e.i; })) cut = Math.min(cut, e.i);
       
       
      if (e.type === 'incorrect' && e.i < cut && e.ni >= cut && words[e.j]) {
        var h = all[e.i], w = words[e.j], forms = w.v.concat(w.m ? [fold(w.m, true)] : []);
        if (forms.some(function (v) { return h && v.length > h.length && v.indexOf(h) === 0; })) cut = e.i;
      }
    });
    return Math.max(0, cut - context.length);
  }

   
   
   
   
  var MARKS = /[ۖ-ۭٕٓٔـ]/g;
  function finishSpell(s) {
    s = s.replace(MARKS, '').replace(/ىٰ/g, 'ى').replace(/ٰ/g, '');
     
    s = s.replace(/^([ء-ي])((?:[ً-ِْ])?)ّ/, '$1$2').replace(/^([ء-ي])ّ/, '$1');
    s = s.replace(/([ب-ه])(?=[ب-ي](?!ّ))/g, '$1ْ');
    if (/[َُِ][ب-هىي]$/.test(s) && !/[اويىه]$/.test(s)) s += 'ْ';
    return s;
  }
   
  function spellUthmani(u) {
    var s = String(u).replace(/ـ([ً-ْ]*)ٔ/g, 'ئ$1').replace(/ٱ/g, 'ا').replace(/^يَ?ـ?ٰٓ?(?=[أا])/, 'يَا ')
      .replace(/ءَا/g, 'آ').replace(/ى(?=[ِ-ًْ-ُ]*[ء-ي])/g, 'ي').replace(/ِى$/, 'ِي').replace(/ِى(?=\s)/g, 'ِي');
    var a = finishSpell(s.replace(/ـ?ٰ/g, 'ا').replace(/ىا/g, 'ى')), b = finishSpell(s);
    return a === b ? [a] : [b, a];
  }
   
  function attachModelText(words, imlaeiOf) {
    var by = {}, k;
    words.forEach(function (w, j) { var key = w.s + ':' + w.a; (by[key] = by[key] || []).push(j); });
    for (k in by) {
      var js = by[k], w0 = words[js[0]], im = imlaeiOf(w0.s, w0.a);
      if (!im) continue;
      var I = String(im).split(/\s+/).filter(function (t) { return LETTER.test(t); }), U = js.map(function (j) { return fold(words[j].text, true); }), F = I.map(function (t) { return fold(t, true); });
      var n = U.length, m = I.length, D = [], B = [], i, j2;
      for (i = 0; i <= n; i++) { D.push(new Array(m + 1).fill(Infinity)); B.push(new Array(m + 1)); }
      D[0][0] = 0;
      for (i = 0; i <= n; i++) for (j2 = 0; j2 <= m; j2++) {
        var c = D[i][j2]; if (c === Infinity) continue;
        if (i < n && j2 < m) { var c1 = c + lev(U[i], F[j2]) / Math.max(U[i].length, F[j2].length, 1); if (c1 < D[i + 1][j2 + 1]) { D[i + 1][j2 + 1] = c1; B[i + 1][j2 + 1] = 1; } }
        if (i < n && j2 + 1 < m) { var c2 = c + lev(U[i], F[j2] + F[j2 + 1]) / Math.max(U[i].length, 1) + 0.05; if (c2 < D[i + 1][j2 + 2]) { D[i + 1][j2 + 2] = c2; B[i + 1][j2 + 2] = 2; } }
        if (i < n) { if (c + 1 < D[i + 1][j2]) { D[i + 1][j2] = c + 1; B[i + 1][j2] = 3; } }
        if (j2 < m) { if (c + 1 < D[i][j2 + 1]) { D[i][j2 + 1] = c + 1; B[i][j2 + 1] = 4; } }
      }
      i = n; j2 = m;
      while (i > 0 || j2 > 0) {
        var b = B[i][j2];
        if (b === 1) { if (lev(U[i - 1], F[j2 - 1]) <= 2) { var wm = words[js[i - 1]], lex = wm.v.lexical || [fold(wm.text, true)]; wm.sourceSpelling = I[j2 - 1]; wm.m = finishSpell(I[j2 - 1]); if (wm.v.indexOf(F[j2 - 1]) < 0) wm.v = wm.v.concat([F[j2 - 1]]); wm.v.lexical = lex.concat([F[j2 - 1], fold(I[j2 - 1], false)]); } i--; j2--; }
        else if (b === 2) { words[js[i - 1]].m = finishSpell(I[j2 - 2]) + ' ' + finishSpell(I[j2 - 1]); i--; j2 -= 2; }
        else if (b === 3) i--; else j2--;
      }
    }
    return words;
  }
  function spellings(w) {
    var out = w.m ? [w.m] : [];
     
    if (/ٓ/.test(w.text) && !/[ً-ِ]/.test(w.text)) out.unshift(w.text.replace(/[^ء-ي]/g, '').replace(/ٱ/g, 'ا')); spellUthmani(w.text).forEach(function (s) { if (out.indexOf(s) < 0) out.push(s); }); return out.slice(0, 3); }
   
  var VCH = { a: 'َ', u: 'ُ', i: 'ِ' }, TCH = { a: 'ً', u: 'ٌ', i: 'ٍ' };
  function revowel(heard, expected, at) {
    var E = harakat(expected), s = String(heard), L = [], cur = null, ch, i;
    for (i = 0; i < s.length; i++) {
      ch = s[i];
      if (/[آأإاٱ]/.test(ch)) { cur = { c: 'ا', vp: -1 }; L.push(cur); }
      else if (ch === 'ء' || ch === 'ئ') cur = null;
      else if (/[ب-ي]/.test(ch) || ch === 'ؤ' || ch === 'ة') { cur = { c: ch === 'ى' ? 'ي' : ch === 'ة' ? 'ه' : ch === 'ؤ' ? 'و' : ch, vp: -1 }; L.push(cur); }
      else if (cur && VOWEL[ch]) cur.vp = i;
    }
    var pairs = letterPairs(E, L), out = s.split('');
    pairs.forEach(function (p) { if (at.indexOf(p[0]) >= 0 && L[p[1]].vp >= 0) { var e = E[p[0]]; out[L[p[1]].vp] = e.t ? TCH[e.v] : VCH[e.v]; } });
    return out.join('');
  }
   
  function checkTexts(cands, words) {
    var raw = cands.raw || [], texts = [raw.join(' ')], of = [];
    function edit(seq, c, form) {
      var s = seq.slice(), i = c.bi;
      if (c.type === 'missed') s.splice(i, 0, form); else if (c.type === 'extra') s.splice(i, 1); else s[i] = form;
      return s;
    }
    function formsOf(c) {
      if (c.type === 'extra') return [null];
      if (c.type === 'tashkeel') return [revowel(c.heard, words[c.j].text, c.at)];
      return spellings(words[c.j]);
    }
    cands.forEach(function (c) {
      var ix = [];
      if (c.bi == null || c.bi > raw.length || (c.type !== 'missed' && c.bi >= raw.length)) { of.push(ix); return; }
      formsOf(c).forEach(function (f) { var t = edit(raw, c, f).join(' '); var k = texts.indexOf(t); if (k < 0) { k = texts.length; texts.push(t); } if (ix.indexOf(k) < 0) ix.push(k); });
      of.push(ix);
    });
     
    var order = cands.map(function (c, k) { return k; }).filter(function (k) { return of[k].length; }).sort(function (x, y) { return cands[y].bi - cands[x].bi || (cands[y].type === 'missed') - (cands[x].type === 'missed'); });
    var all = -1, loo = cands.map(function () { return -1; });
    function fixAll(skip) { var seq = raw.slice(); order.forEach(function (k) { if (k !== skip) seq = edit(seq, cands[k], formsOf(cands[k])[0]); }); return seq.join(' '); }
    function add(t) { var k = texts.indexOf(t); if (k < 0) { k = texts.length; texts.push(t); } return k; }
     
    if (order.length > 1) { all = add(fixAll(-1)); order.forEach(function (k) { loo[k] = add(fixAll(k)); }); }
    var groups = [], groupLoo = [];
    cands.forEach(function (c, k) {
      groups[k] = groupLoo[k] = -1;
      if (c.atomic == null) return;
      var pair = raw.slice(), others = raw.slice();
      order.forEach(function (q) {
        if (cands[q].atomic === c.atomic) pair = edit(pair, cands[q], formsOf(cands[q])[0]);
        else others = edit(others, cands[q], formsOf(cands[q])[0]);
      });
      groups[k] = add(pair.join(' ')); groupLoo[k] = add(others.join(' '));
    });
    return { texts: texts, of: of, all: all, loo: loo, groups: groups, groupLoo: groupLoo };
  }
   
   
  function needsPrev(cands) { return !cands.carried && cands.some(function (c) { return c.type === 'missed' && c.bi === cands.cut; }); }
   
  function withPrev(cands, prevRaw, prevP) {
    var out = cands.map(function (c) { var d = {}; for (var k in c) d[k] = c[k]; if (d.bi != null) d.bi += prevRaw.length; return d; });
    out.raw = prevRaw.concat(cands.raw); out.rawp = (prevP || prevRaw.map(function () { return 1; })).concat(cands.rawp || []);
    out.cut = cands.cut + prevRaw.length; out.carried = cands.carried;
    return out;
  }
   
   
   
  var THR = { incorrect: { lo: 2, hi: 28 }, missed: { lo: 2, hi: 28 }, extra: { lo: -5, hi: 0 }, tashkeel: { lo: 2, hi: 6 }, fuzzy: { lo: 1e9, hi: 1e9 } };
  function judge(cands, ct, scores, thr) {
    thr = thr || THR;
    var out = {}, base = scores && scores[0] && scores[0].lp;
    if (base == null) return out;
    var lpAll = ct.all >= 0 && scores[ct.all] ? scores[ct.all].lp : null;
    cands.forEach(function (c, k) {
      var best = -Infinity, bestAt = -1;
      ct.of[k].forEach(function (x) { if (scores[x] && scores[x].lp > best) { best = scores[x].lp; bestAt = x; } });
      if (best === -Infinity) return;
      var lr = base - best, t = thr[c.type] || THR[c.type];
       
      if (lpAll != null && ct.loo[k] >= 0 && scores[ct.loo[k]]) lr = Math.min(lr, scores[ct.loo[k]].lp - lpAll);
       
       
      if (c.atomic != null && ct.groups && scores[ct.groups[k]]) {
        lr = base - scores[ct.groups[k]].lp;
        if (lpAll != null && scores[ct.groupLoo[k]]) lr = Math.min(lr, scores[ct.groupLoo[k]].lp - lpAll);
      }
      c.lr = lr;
      var hi = t.hi;
       
       
      if (c.type === 'incorrect' && c.quranWord && thr.wordIncorrect != null) hi = thr.wordIncorrect;
      if (c.type === 'incorrect' && c.quranWord && c.repeated && thr.repeatIncorrect != null) hi = Math.min(hi, thr.repeatIncorrect);
       
       
      if (ct.stream && c.type === 'incorrect' && c.quranWord === false && thr.fragmentIncorrect != null) {
        var raw = cands.raw || [], fixed = ct.texts[bestAt].split(/\s+/);
        var h = fold(raw[c.bi] || '', true), e = fold(fixed[c.bi] || '', true);
        if (fixed.length !== raw.length || h.length !== e.length || lev(h, e) !== 1) hi = Math.max(hi, thr.fragmentIncorrect);
      }
      var decision = lr >= hi ? 'mistake' : lr <= t.lo ? 'correct' : 'unsure';
       
       
      if (c.type === 'incorrect' && decision === 'correct' &&
          (c.quranWord !== false || lr > -Math.max(6, thr.rescueMargin || 6))) decision = 'unsure';
       
       
      if (c.type === 'incorrect' && decision === 'correct') {
        var rawTokens = cands.raw || [], expectedTokens = ct.texts[bestAt].split(/\s+/);
        var count = Math.max(1, expectedTokens.length - rawTokens.length + 1), wordScores = scores[bestAt].words;
        var floor = thr.rescueWordMin != null ? thr.rescueWordMin : -6, fit = true;
        for (var wi = c.bi; wi < c.bi + count; wi++) if (!wordScores || !Number.isFinite(wordScores[wi]) || wordScores[wi] < floor) fit = false;
        if (!fit) decision = 'unsure';
      }
      if (c.type === 'missed' && decision === 'correct') decision = 'unsure';
      out[c.type + ':' + c.j] = decision;
    });
    return out;
  }

   
  var CONF = { lo: 0.9 };
  function judgeConf(cands, conf) {
    conf = conf || CONF;
    var out = {}, P = cands.rawp || [];
    cands.forEach(function (c) {
      var p = c.bi != null && c.bi < P.length ? P[c.bi] : 1, pn = Math.min(c.bi > 0 ? P[c.bi - 1] : 1, p);
      var weak = (c.type === 'missed' ? pn : p) < conf.lo;
      out[c.type + ':' + c.j] = c.type === 'fuzzy' ? 'correct' : weak ? (c.type === 'extra' ? 'correct' : 'unsure') : 'mistake';
    });
    return out;
  }

  var api = { knownWord: function (s) { return wordsInQuran.has(letters(s)); }, letters: letters, exactWord: exactWord, wordEvidence: wordEvidence, installVowels: installVowels, setVocabulary: setVocabulary, streamBoundary: streamBoundary, needsPrev: needsPrev, withPrev: withPrev, record: record, judgeConf: judgeConf, CONF: CONF, attachModelText: attachModelText, spellUthmani: spellUthmani, spellings: spellings, revowel: revowel, checkTexts: checkTexts, judge: judge, THR: THR, attachVerify: attachVerify, harakat: harakat, tashkeelDiff: tashkeelDiff, plain: plain, fold: fold, normHeard: normHeard, variants: variants, tokens: tokens, lev: lev, weakDist: weakDist, matchCost: matchCost, buildWords: buildWords, align: align, stripLead: stripLead, leadLength: leadLength, Session: Session, Feeder: Feeder, ST: ST, ISTIADHA: ISTIADHA, BASMALA: BASMALA };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.JawnaTasmeeCore = api;
})(typeof window !== 'undefined' ? window : this);
