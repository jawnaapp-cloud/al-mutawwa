 
 
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.JawnaHifzCore = factory();
})(this, function () {
  'use strict';
  var COUNTS = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
  var JUZ = [[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
  var OFFSETS = [], TOTAL = 0;
  COUNTS.forEach(function (c) { OFFSETS.push(TOTAL); TOTAL += c; });
  var PAGES = 604;
  var DAY = 864e5;

   
  function gi(s, a) { return OFFSETS[s - 1] + a - 1; }
  function sa(g) {
    var lo = 0, hi = 113;
    while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (OFFSETS[mid] <= g) lo = mid; else hi = mid - 1; }
    return [lo + 1, g - OFFSETS[lo] + 1];
  }
  var JUZ_G = JUZ.map(function (j) { return gi(j[0], j[1]); });
  function juzOf(g) { for (var j = 29; j >= 0; j--) if (g >= JUZ_G[j]) return j + 1; return 1; }
  function juzRange(j) { return [JUZ_G[j - 1], j === 30 ? TOTAL - 1 : JUZ_G[j] - 1]; }
  function surahRange(s) { return [OFFSETS[s - 1], OFFSETS[s - 1] + COUNTS[s - 1] - 1]; }

   
  function dayNum(date) { var d = date || new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); }
  function weekday(day) { return (((day + 4) % 7) + 7) % 7; }  

   
  function emptySet() { return new Uint8Array(TOTAL); }
  function setFromRanges(ranges) { var m = emptySet(); (ranges || []).forEach(function (r) { for (var g = Math.max(0, r[0]); g <= Math.min(TOTAL - 1, r[1]); g++) m[g] = 1; }); return m; }
  function rangesFromSet(m) {
    var out = [], start = -1;
    for (var g = 0; g <= TOTAL; g++) {
      var on = g < TOTAL && m[g];
      if (on && start < 0) start = g;
      else if (!on && start >= 0) { out.push([start, g - 1]); start = -1; }
    }
    return out;
  }
  function mergeRanges(ranges) {
    var rs = ranges.map(function (r) { return [r[0], r[1]]; }).sort(function (a, b) { return a[0] - b[0]; }), out = [];
    rs.forEach(function (r) { var last = out[out.length - 1]; if (last && r[0] <= last[1] + 1) last[1] = Math.max(last[1], r[1]); else out.push(r); });
    return out;
  }
  function rangesCount(ranges) { return ranges.reduce(function (n, r) { return n + r[1] - r[0] + 1; }, 0); }
  function countSet(m, from, to) { var n = 0; for (var g = from || 0; g <= (to == null ? TOTAL - 1 : to); g++) n += m[g]; return n; }
   
  function segments(ranges) {
    var out = [];
    ranges.forEach(function (r) {
      var g = r[0];
      while (g <= r[1]) {
        var p = sa(g), end = Math.min(r[1], OFFSETS[p[0] - 1] + COUNTS[p[0] - 1] - 1);
        out.push({ s: p[0], f: p[1], t: sa(end)[1] });
        g = end + 1;
      }
    });
    return out;
  }

   
   
  function planOrder(plan) {
    var p = sa(plan.start), out = [], s, a, g;
    if (plan.dir === -1) {
      for (s = p[0]; s >= 1; s--) for (a = s === p[0] ? p[1] : 1; a <= COUNTS[s - 1]; a++) out.push(gi(s, a));
    } else {
      for (g = plan.start; g < TOTAL; g++) out.push(g);
    }
    return out;
  }
   
  function nextLesson(plan, mem, amount, skip) {
    var order = planOrder(plan), n = amount || plan.amount || 5, i = 0, extra = skip || null;
    function taken(g) { return mem[g] || (extra && extra[g]); }
    while (i < order.length && taken(order[i])) i++;
    if (i >= order.length) return null;
    var first = order[i], s = sa(first)[0], last = first, count = 1;
    while (count < n && i + 1 < order.length) {
      var g = order[i + 1];
      if (sa(g)[0] !== s || taken(g) || g !== last + 1) break;
      last = g; count++; i++;
    }
     
    var end = surahRange(s)[1], tail = end - last;
    if (tail > 0 && tail <= Math.max(1, Math.floor(n / 3))) {
      var ok = true; for (var t = last + 1; t <= end; t++) if (taken(t)) { ok = false; break; }
      if (ok) last = end;
    }
    return [first, last];
  }
  function planRemaining(plan, mem) { var order = planOrder(plan), n = 0; order.forEach(function (g) { if (!mem[g]) n++; }); return n; }
   
  function nearReview(lessons, today, nearDays, mem) {
    var m = emptySet();
    (lessons || []).forEach(function (l) { if (l[2] < today && l[2] >= today - nearDays) for (var g = l[0]; g <= l[1]; g++) if (mem[g]) m[g] = 1; });
    return rangesFromSet(m);
  }
   
   
  function farPerDay(total, cycle) {
    if (!total) return 0;
    if (!cycle) return Math.min(total, Math.round(TOTAL / 30));
    return Math.max(Math.min(total, 5), Math.ceil(total / cycle));
  }
   
  function farPortion(mem, exclude, pos, per) {
    var pool = [];
    for (var g = 0; g < TOTAL; g++) if (mem[g] && !(exclude && exclude[g])) pool.push(g);
    if (!pool.length || per <= 0) return { ranges: [], next: pos || 0, total: pool.length };
    if (per >= pool.length) return { ranges: rangesFromSet(setFromRanges(pool.map(function (g) { return [g, g]; }))), next: 0, total: pool.length };
    var i = 0; while (i < pool.length && pool[i] < (pos || 0)) i++;
    if (i >= pool.length) i = 0;
    var picked = [];
    for (var k = 0; k < per; k++) picked.push(pool[(i + k) % pool.length]);
     
    var li = i + per - 1;
    if (li < pool.length - 1) {
      var s0 = sa(pool[li])[0], slack = Math.max(3, Math.floor(per / 4)), rem = 0;
      while (li + rem + 1 < pool.length && sa(pool[li + rem + 1])[0] === s0) rem++;
      if (rem > 0 && rem <= slack) for (var j = 1; j <= rem; j++) picked.push(pool[li + j]);
    }
    var nextIdx = (i + picked.length) % pool.length;
    var m = emptySet(); picked.forEach(function (g) { m[g] = 1; });
    return { ranges: rangesFromSet(m), next: nextIdx === 0 ? 0 : pool[nextIdx], total: pool.length };
  }

   
   
  function newCard() { return [2.5, 0, 0, 0, 0]; }
  function grade(card, q, today) {
    var c = (card || newCard()).slice(), e = c[0], i = c[1], n = c[2];
    if (q <= 0) { n = 0; i = 1; e = Math.max(1.3, e - 0.2); }
    else if (q === 1) { n += 1; i = n === 1 ? 1 : n === 2 ? 3 : Math.max(i + 1, Math.round(i * 1.2)); e = Math.max(1.3, e - 0.15); }
    else { n += 1; i = n === 1 ? 2 : n === 2 ? 6 : Math.max(i + 1, Math.round(i * e)); e = Math.min(3, e + 0.1); }
    i = Math.min(i, 365);
    return [Math.round(e * 100) / 100, i, n, today + i, today];
  }
  function dueList(cards, today, mem) {
    return Object.keys(cards || {}).map(Number).filter(function (g) { return cards[g][3] <= today && (!mem || mem[g]); })
      .sort(function (a, b) { return cards[a][3] - cards[b][3] || a - b; });
  }
   
  function weakRanges(cards, redo, today, mem, cap) {
    var m = emptySet(), n = 0, max = cap || 30;
    (redo || []).forEach(function (r) { if (r[2] <= today) for (var g = r[0]; g <= r[1] && n < max; g++) if (mem[g] && !m[g]) { m[g] = 1; n++; } });
    dueList(cards, today, mem).forEach(function (g) { if (n < max && !m[g]) { m[g] = 1; n++; } });
    return rangesFromSet(m);
  }

   
  function isStudyDay(plan, day) { return !plan.days || !!plan.days[weekday(day)]; }

   
   
   
  function lastActive(state, today) { var m = -1; Object.keys(state.act || {}).forEach(function (k) { var d = Number(k); if (d < today && d > m) m = d; }); return m; }
  function missedStudyDays(plan, from, to) { var n = 0; for (var d = from + 1; d < to; d++) if (isStudyDay(plan, d)) n++; return n; }
  function seenMap(state, mem, today) {
    var m = new Int32Array(TOTAL).fill(-1), has = false;
    (state.seen || []).forEach(function (r) { for (var g = r[0]; g <= r[1]; g++) if (mem[g]) { m[g] = r[2]; has = true; } });
    var plan = state.plan || {}, last = lastActive(state, today); if (last < 0) last = today - 1;
    var near = plan.near || 7, lex = emptySet();
    (state.lessons || []).forEach(function (l) { if (l[2] >= last - near) for (var g = l[0]; g <= l[1]; g++) if (mem[g]) { lex[g] = 1; if (m[g] < 0) m[g] = last; } });
    if (has) { for (var h = 0; h < TOTAL; h++) if (mem[h] && m[h] < 0) m[h] = last; return m; }
    var pool = []; for (var g2 = 0; g2 < TOTAL; g2++) if (mem[g2] && !lex[g2]) pool.push(g2);
    if (!pool.length) return m;
    var per = farPerDay(pool.length, plan.cycle), cyc = Math.max(1, Math.ceil(pool.length / per)), order = cycleOrder(pool, state.farPos || 0);
    for (var k = 0; k < order.length; k++) m[order[k]] = Math.min(last, last - cyc + 1 + Math.floor(k / per));
    return m;
  }
  function seenRuns(m, mem) {
    var out = [], cur = null;
    for (var g = 0; g < TOTAL; g++) {
      if (!mem[g] || m[g] < 0) { cur = null; continue; }
      if (cur && cur[2] === m[g] && cur[1] === g - 1) cur[1] = g; else { cur = [g, g, m[g]]; out.push(cur); }
    }
    return out;
  }
   
  function touch(state, ranges, day, mem) {
    var m = seenMap(state, mem, day);
    (ranges || []).forEach(function (r) { for (var g = r[0]; g <= r[1]; g++) if (mem[g]) m[g] = day; });
    state.seen = seenRuns(m, mem);
  }
   
  function cycleOrder(pool, pos) { var i = 0; while (i < pool.length && pool[i] < pos) i++; if (i >= pool.length) i = 0; return pool.slice(i).concat(pool.slice(0, i)); }
  function oldestPos(pool, m) { var best = -1; pool.forEach(function (g) { if (best < 0 || m[g] < m[best]) best = g; }); return best < 0 ? 0 : best; }
   
  function behind(pool, m, today, per, cyc) {
    var order = cycleOrder(pool, oldestPos(pool, m));
    for (var k = 0; k < order.length; k++) if (today + Math.floor(k / per) - m[order[k]] > cyc + 1) return true;
    return false;
  }
  function oldestFirst(pool, m, n) { return pool.slice().sort(function (a, b) { return m[a] - m[b] || a - b; }).slice(0, n); }
   
  function catchUpDays(pool, m, today, per, cyc, budget) {
    var c = new Int32Array(m), n = 0;
    while (n < 30 && behind(pool, c, today + n, per, cyc)) { oldestFirst(pool, c, budget).forEach(function (g) { c[g] = today + n; }); n++; }
    return n;
  }
   
  function chooseCatchUp(state, today, yes) {
    state.cu = { last: lastActive(state, today), d: today, pick: yes ? 1 : 0 };
    state.today = null;
  }
  function buildNormal(state, today, mem) {
    var plan = state.plan, t = { day: today, nw: null, near: [], far: [], weak: [], farNext: state.farPos || 0, done: {}, rest: false };
    if (!plan) return t;
    t.rest = !isStudyDay(plan, today);
    if (!t.rest) t.nw = nextLesson(plan, mem);
    t.near = nearReview(state.lessons, today, plan.near || 7, mem);
    var ex = setFromRanges(t.near);
    if (t.nw) for (var g = t.nw[0]; g <= t.nw[1]; g++) ex[g] = 1;
    var farTotal = 0; for (var k = 0; k < TOTAL; k++) if (mem[k] && !ex[k]) farTotal++;
    var per = farPerDay(farTotal, plan.cycle);
    var fp = farPortion(mem, ex, state.farPos || 0, per);
    t.far = fp.ranges; t.farNext = fp.next;
    t.weak = weakRanges(state.cards, state.redo, today, mem, 30);
    return t;
  }
   
  function cuSetup(state, mem, near) {
    var plan = state.plan, ex = setFromRanges(near), pool = [];
    for (var g = 0; g < TOTAL; g++) if (mem[g] && !ex[g]) pool.push(g);
    var per = Math.max(1, farPerDay(pool.length, plan.cycle)), cyc = plan.cycle || Math.max(1, Math.ceil(pool.length / per));
    var dpw = (plan.days || [1, 1, 1, 1, 1, 1, 1]).reduce(function (a, b) { return a + b; }, 0);
    var usual = plan.amount + Math.round(plan.amount * ((plan.near || 7) - 1) * dpw / 7) + per;
    return { pool: pool, per: per, cyc: cyc, budget: Math.max(per, Math.floor(usual * 1.25) - rangesCount(near)) };
  }
   
   
  function buildToday(state, today, mem) {
    var plan = state.plan, t = buildNormal(state, today, mem);
    if (!plan || !countSet(mem, 0, TOTAL - 1)) return t;
    var la = lastActive(state, today), cu = state.cu;
    var fresh = la >= 0 && missedStudyDays(plan, la, today) >= 3 && !(cu && cu.last === la && cu.d <= today);
    var active = !fresh && cu && cu.pick === 1 && cu.end === undefined && today >= cu.d && today - cu.d < 30;
    if (!fresh && !active) return t;
    var base = fresh ? la : cu.last, eff = base + 1 + (fresh ? 0 : today - cu.d);
    var near = rangesFromSet(setFromRanges(nearReview(state.lessons, eff, plan.near || 7, mem).concat(t.near)));
    var m = seenMap(state, mem, today), cs = cuSetup(state, mem, near);
    if (fresh) {
      var n = catchUpDays(cs.pool, m, today, cs.per, cs.cyc, cs.budget);
      if (n) t.offer = { missed: missedStudyDays(plan, la, today), days: n };
      return t;
    }
    if (!behind(cs.pool, m, today, cs.per, cs.cyc)) { cu.end = today; state.farPos = oldestPos(cs.pool, m); return buildNormal(state, today, mem); }
    var fm = emptySet(); oldestFirst(cs.pool, m, cs.budget).forEach(function (g) { fm[g] = 1; });
    t.nw = null; t.near = near; t.far = rangesFromSet(fm); t.farNext = state.farPos || 0;
    t.cu = { k: today - cu.d + 1, left: catchUpDays(cs.pool, m, today, cs.per, cs.cyc, cs.budget) };
    return t;
  }

   
   
   
  function seqAyahs(cfg) { return cfg.segs.reduce(function (n, sg) { return n + sg.t - sg.f + 1; }, 0); }
  function seqLength(cfg) { var n = seqAyahs(cfg) * Math.max(1, cfg.each || 1); return cfg.rounds ? n * cfg.rounds : Infinity; }
  function seqStep(cfg, i) {
    var X = Math.max(1, cfg.each || 1), N = seqAyahs(cfg);
    if (!N || i < 0 || i >= seqLength(cfg)) return null;
    var per = N * X, y = Math.floor(i / per), r = i % per, k = Math.floor(r / X), x = r % X, kk = k;
    for (var j = 0; j < cfg.segs.length; j++) {
      var sg = cfg.segs[j], len = sg.t - sg.f + 1;
      if (kk < len) return { s: sg.s, a: sg.f + kk, x: x + 1, y: y + 1, k: k, X: X, N: N };
      kk -= len;
    }
    return null;
  }
   
  function seqJump(cfg, i, dir) {
    var X = Math.max(1, cfg.each || 1), base = Math.floor(i / X) * X;
    var j = dir > 0 ? base + X : (i - base > 0 ? base : Math.max(0, base - X));
    return j < seqLength(cfg) ? j : -1;
  }

   
  var LETTER = /[ء-يٮ-ۓۺ-ۿ]/;
  function words(text) {
    var out = [];
    String(text).trim().split(/\s+/).forEach(function (w) { if (!w) return; if (!LETTER.test(w) && out.length) out[out.length - 1] += ' ' + w; else out.push(w); });
    return out;
  }
   
  function prompt(text) {
    var w = words(text);
    if (w.length <= 2) return { head: w.slice(0, 1).join(' '), rest: w.slice(1).join(' ') };
    var n = Math.min(6, Math.max(2, Math.round(w.length / 3)));
    if (n >= w.length) n = w.length - 1;
    return { head: w.slice(0, n).join(' '), rest: w.slice(n).join(' ') };
  }
  function rng(seed) { var x = (seed >>> 0) || 1; return function () { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  function shuffle(arr, rand) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
   
  function pickAyahs(pool, cards, today, n, rand, filter) {
    var c = cards || {}, due = [], fresh = [], rest = [];
    pool.forEach(function (g) { if (filter && !filter(g)) return; var k = c[g]; if (k && k[3] <= today) due.push(g); else if (!k) fresh.push(g); else rest.push(g); });
    due.sort(function (a, b) { return c[a][3] - c[b][3]; });
    var out = due.slice(0, n).concat(shuffle(fresh, rand)).slice(0, n);
    if (out.length < n) out = out.concat(shuffle(rest, rand).slice(0, n - out.length));
    return shuffle(out, rand);
  }
   
  function surahChoices(s, poolSurahs, rand) {
    var others = shuffle((poolSurahs || []).filter(function (x) { return x !== s; }), rand).slice(0, 3);
    for (var d = 1; others.length < 3 && d < 114; d++) [s - d, s + d].forEach(function (x) { if (others.length < 3 && x >= 1 && x <= 114 && x !== s && others.indexOf(x) < 0) others.push(x); });
    return shuffle([s].concat(others), rand);
  }

   
  function streak(act, today) {
    var a = act || {}, d = a[today] ? today : today - 1, n = 0;
    while (a[d]) { n++; d--; }
    return n;
  }
  function lastDays(act, today, n) { var out = []; for (var d = today - (n || 7) + 1; d <= today; d++) out.push({ day: d, n: (act && act[d]) || 0 }); return out; }
  function surahPct(mem, s) { var r = surahRange(s); return countSet(mem, r[0], r[1]) / COUNTS[s - 1]; }
  function juzPct(mem, j) { var r = juzRange(j); return countSet(mem, r[0], r[1]) / (r[1] - r[0] + 1); }
  function totals(mem) {
    var n = countSet(mem), juz = 0;
    for (var j = 1; j <= 30; j++) juz += juzPct(mem, j);
    var full = 0; for (var s = 1; s <= 114; s++) if (surahPct(mem, s) === 1) full++;
    return { ayahs: n, pages: Math.round(n / TOTAL * PAGES), juz: Math.round(juz * 10) / 10, surahs: full };
  }

   
  var VERSION = 1;
  function defaultState() { return { v: VERSION, plan: null, mem: [], lessons: [], cards: {}, redo: [], farPos: 0, today: null, act: {}, updated: 0, seen: [], cu: null }; }
  function isRange(r) { return Array.isArray(r) && r.length >= 2 && r.every(function (x) { return typeof x === 'number' && isFinite(x); }) && r[0] >= 0 && r[1] < TOTAL && r[0] <= r[1]; }
   
  function normalize(obj) {
    if (!obj || typeof obj !== 'object' || obj.v !== VERSION) return null;
    var s = defaultState();
    if (obj.plan && typeof obj.plan === 'object' && obj.plan.start >= 0 && obj.plan.start < TOTAL) {
      var p = obj.plan;
      s.plan = { start: Math.floor(p.start), dir: p.dir === -1 ? -1 : 1, amount: Math.min(40, Math.max(1, Math.floor(p.amount) || 5)),
        days: Array.isArray(p.days) && p.days.length === 7 ? p.days.map(function (d) { return d ? 1 : 0; }) : [1,1,1,1,1,1,1],
        near: [3, 5, 7, 10].indexOf(p.near) >= 0 ? p.near : 7, cycle: [0, 7, 14, 30].indexOf(p.cycle) >= 0 ? p.cycle : 14, created: Number(p.created) || 0 };
      if (s.plan.days.indexOf(1) < 0) s.plan.days = [1,1,1,1,1,1,1];
    }
    s.mem = mergeRanges((obj.mem || []).filter(isRange));
    s.lessons = (obj.lessons || []).filter(function (l) { return isRange(l) && typeof l[2] === 'number'; });
    s.redo = (obj.redo || []).filter(function (l) { return isRange(l) && typeof l[2] === 'number'; });
    if (obj.cards && typeof obj.cards === 'object') Object.keys(obj.cards).forEach(function (k) {
      var c = obj.cards[k], g = Number(k);
      if (g >= 0 && g < TOTAL && Array.isArray(c) && c.length === 5 && c.every(function (x) { return typeof x === 'number' && isFinite(x); })) s.cards[g] = c;
    });
    s.seen = (obj.seen || []).filter(function (l) { return isRange(l) && typeof l[2] === 'number'; });
    if (obj.cu && typeof obj.cu === 'object' && typeof obj.cu.last === 'number' && typeof obj.cu.d === 'number') { s.cu = { last: obj.cu.last, d: obj.cu.d, pick: obj.cu.pick ? 1 : 0 }; if (typeof obj.cu.end === 'number') s.cu.end = obj.cu.end; }
    s.farPos = obj.farPos >= 0 && obj.farPos < TOTAL ? Math.floor(obj.farPos) : 0;
    if (obj.act && typeof obj.act === 'object') Object.keys(obj.act).forEach(function (k) { if (/^\d+$/.test(k) && obj.act[k] > 0) s.act[k] = Number(obj.act[k]); });
    if (obj.today && typeof obj.today === 'object' && typeof obj.today.day === 'number') s.today = obj.today;
    s.updated = Number(obj.updated) || 0;
    return s;
  }
   
  function prune(state, today) {
    state.lessons = state.lessons.filter(function (l) { return l[2] >= today - 60; });
    state.redo = state.redo.filter(function (l) { return l[2] >= today - 30; });
    Object.keys(state.act).forEach(function (k) { if (Number(k) < today - 400) delete state.act[k]; });
    return state;
  }

  return {
    COUNTS: COUNTS, JUZ: JUZ, OFFSETS: OFFSETS, TOTAL: TOTAL, PAGES: PAGES, VERSION: VERSION,
    gi: gi, sa: sa, juzOf: juzOf, juzRange: juzRange, surahRange: surahRange, dayNum: dayNum, weekday: weekday,
    emptySet: emptySet, setFromRanges: setFromRanges, rangesFromSet: rangesFromSet, mergeRanges: mergeRanges, rangesCount: rangesCount, countSet: countSet, segments: segments,
    planOrder: planOrder, nextLesson: nextLesson, planRemaining: planRemaining, nearReview: nearReview, farPerDay: farPerDay, farPortion: farPortion,
    newCard: newCard, grade: grade, dueList: dueList, weakRanges: weakRanges, isStudyDay: isStudyDay, buildToday: buildToday,
    lastActive: lastActive, seenMap: seenMap, touch: touch, chooseCatchUp: chooseCatchUp,
    seqAyahs: seqAyahs, seqLength: seqLength, seqStep: seqStep, seqJump: seqJump,
    words: words, prompt: prompt, rng: rng, shuffle: shuffle, pickAyahs: pickAyahs, surahChoices: surahChoices,
    streak: streak, lastDays: lastDays, surahPct: surahPct, juzPct: juzPct, totals: totals,
    defaultState: defaultState, normalize: normalize, prune: prune
  };
});
