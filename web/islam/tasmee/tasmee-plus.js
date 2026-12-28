

(function () {
  'use strict';
  var H = window.JawnaTasmeeHook;
  if (!H || window.__jawnaHifzPlus) return;
  window.__jawnaHifzPlus = 1;
  var EN = false; try { EN = !!(window.JawnaSettings && window.JawnaSettings.lang() === 'en'); } catch (_) {}
  function L(a, e) { return EN ? e : a; }
  var LG80 = 'ar'; try { LG80 = (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang()) || 'ar'; } catch (_) {} var OTH80 = LG80 !== 'ar' && LG80 !== 'en';
  var KEY = 'jawna.tasmee.';
  function load(k, d) { try { var v = localStorage.getItem(KEY + k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } }
  function save(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); return true; } catch (_) { return false; } }
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  var DIG = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { n = String(n); return EN ? n : n.replace(/\d/g, function (d) { return DIG[d]; }); }
  function ico(name, cls) { return '<svg class="ji' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-' + name + '"/></svg>'; }
  var RLM = String.fromCharCode(0x200F), SEP = EN ? ' · ' : RLM + ' · ' + RLM;
  function toast(t, ms) { try { H.toast(t, ms); } catch (_) {} }
  function sessions() { var l = load('sessions', []); return Array.isArray(l) ? l : []; }
  function data() { return H.data(); }
  function sName(s) { var n = H.surahName(s) || ''; if (EN && n) { try { var x = window.JawnaSettings.t(n); if (x && x !== n) return x; } catch (_) {} } return n; }
  function surahLabel(s) { return EN ? 'Surah ' + sName(s) : 'سورة ' + sName(s); }
  function ayahLabel(a) { return L('الآية ', 'Ayah ') + ar(a); }
  function rangeLabel(a1, a2) { return a1 === a2 ? ayahLabel(a1) : EN ? 'Ayahs ' + a1 + '–' + a2 : 'من الآية ' + ar(a1) + ' إلى ' + ar(a2); }
  function nAyahs(n) { var p83 = pf83(n, '{n} آية'); if (p83) return p83; return EN ? n + (n === 1 ? ' ayah' : ' ayahs') : ar(n) + ' ' + (n === 1 ? 'آية' : n === 2 ? 'آيتان' : n <= 10 ? 'آيات' : 'آية'); }
  function nTimes(n) { return EN ? n + (n === 1 ? ' time' : ' times') : ar(n) + ' ' + (n === 1 ? 'مرة' : n === 2 ? 'مرتان' : n <= 10 ? 'مرات' : 'مرة'); }
  function pct(n) { return ar(n) + (EN ? '%' : '٪'); }
   
  function pf83(n, base) { if (!OTH80) return null; try { return (window.JawnaSettings && JawnaSettings.plural && JawnaSettings.plural(n, base)) || null; } catch (_) { return null; } }  
  function pl82(n, one, many, two) { if (!OTH80) { var r = n % 100; return n === 2 ? (two || many) : n === 0 || (r >= 3 && r <= 10) ? many : one; }   var c = 'other'; try { c = new Intl.PluralRules(LG80 === 'ku' ? 'ckb' : LG80).select(n); } catch (_) {} return c === 'one' ? one : many; }
  function cap82(a) { if (!OTH80) return a; var t = a; try { t = window.JawnaSettings.t(a) || a; } catch (_) {} return t.charAt(0).toLocaleUpperCase(LG80) + t.slice(1); }

   
   
  var PAGE = [1,8,13,24,32,37,45,56,65,69,77,84,91,96,101,109,113,120,127,134,142,149,153,161,171,177,184,189,194,198,204,210,218,223,227,232,238,241,245,253,256,260,264,267,272,277,282,289,290,294,303,309,316,323,331,339,346,355,364,371,377,385,394,402,409,415,426,434,442,447,451,459,467,474,480,488,494,500,505,508,513,517,520,527,531,538,545,553,559,568,573,580,585,588,595,599,607,615,621,628,634,641,648,656,664,669,672,675,679,683,687,693,701,706,711,715,720,727,734,740,747,753,760,765,773,778,783,790,798,808,817,825,834,842,849,858,863,871,880,884,891,900,908,914,920,927,932,936,941,947,955,966,977,985,992,998,1006,1012,1022,1028,1036,1042,1050,1059,1075,1085,1092,1098,1104,1110,1114,1118,1125,1133,1142,1150,1161,1169,1177,1186,1194,1201,1206,1213,1222,1230,1236,1242,1249,1256,1262,1267,1272,1276,1283,1290,1297,1304,1308,1315,1322,1329,1335,1342,1347,1353,1358,1365,1371,1379,1385,1390,1398,1407,1418,1426,1435,1443,1453,1462,1471,1479,1486,1493,1502,1511,1519,1527,1536,1545,1555,1562,1571,1582,1591,1601,1611,1619,1627,1634,1640,1649,1660,1666,1675,1683,1692,1700,1708,1713,1721,1726,1736,1742,1750,1756,1761,1769,1775,1784,1793,1803,1818,1834,1854,1873,1893,1908,1916,1928,1936,1944,1956,1966,1974,1981,1989,1995,2004,2012,2020,2030,2037,2047,2057,2068,2079,2088,2096,2105,2116,2126,2134,2145,2156,2161,2168,2175,2186,2194,2202,2215,2224,2238,2251,2262,2276,2289,2302,2315,2327,2346,2361,2386,2400,2413,2425,2436,2447,2462,2474,2484,2494,2508,2519,2528,2541,2556,2565,2574,2585,2596,2601,2611,2619,2626,2634,2642,2651,2660,2668,2674,2691,2701,2716,2733,2748,2763,2778,2792,2802,2812,2819,2823,2828,2835,2845,2850,2853,2858,2867,2876,2888,2899,2911,2923,2933,2952,2972,2993,3016,3044,3069,3092,3116,3139,3160,3173,3182,3195,3204,3215,3223,3236,3248,3258,3266,3274,3281,3288,3296,3303,3312,3323,3330,3337,3347,3355,3364,3371,3379,3386,3393,3404,3415,3425,3434,3442,3451,3460,3470,3481,3489,3498,3504,3515,3524,3534,3540,3549,3556,3564,3569,3577,3584,3588,3596,3607,3614,3621,3629,3638,3646,3655,3664,3672,3679,3691,3699,3705,3718,3733,3746,3760,3776,3789,3813,3840,3865,3891,3915,3942,3971,3987,3997,4013,4032,4054,4064,4069,4080,4090,4099,4106,4115,4126,4133,4141,4150,4159,4167,4174,4183,4192,4200,4211,4219,4230,4239,4248,4257,4265,4273,4283,4288,4295,4304,4317,4324,4336,4348,4359,4373,4386,4399,4415,4433,4454,4474,4487,4496,4506,4516,4525,4531,4539,4546,4557,4565,4575,4584,4593,4599,4607,4612,4617,4624,4631,4646,4666,4682,4706,4727,4750,4767,4785,4811,4829,4853,4874,4896,4920,4943,4971,4996,5030,5056,5079,5087,5094,5100,5105,5111,5116,5126,5130,5136,5143,5151,5156,5162,5169,5178,5186,5193,5200,5209,5218,5223,5230,5237,5242,5254,5268,5288,5314,5332,5359,5386,5416,5430,5448,5461,5476,5495,5514,5543,5571,5597,5617,5642,5673,5703,5729,5759,5799,5830,5853,5882,5909,5932,5959,5990,6016,6042,6068,6093,6119,6136,6152,6177,6194,6208,6222];
  var OFF = null;
  function offsets() {
    if (OFF) return OFF; var d = data(); if (!d) return null;
    OFF = []; var t = 0; d.surahs.forEach(function (s) { OFF.push(t); t += s.verses.length; }); OFF.total = t; return OFF;
  }
  function gOf(s, a) { var o = offsets(); return o ? o[s - 1] + a : 0; }  
  function fromG(g) { var o = offsets(), s = 1; while (s < 114 && o[s] < g) s++; return [s, g - o[s - 1]]; }
  function bsearch(arr, g) { var lo = 0, hi = arr.length - 1; while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (arr[mid] <= g) lo = mid; else hi = mid - 1; } return lo; }
  function pageOf(g) { return bsearch(PAGE, g) + 1; }
  function pageFrac(g) { var p = bsearch(PAGE, g), n = (PAGE[p + 1] || 6237) - PAGE[p]; return 1 / Math.max(1, n); }

   
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayKey(ms) { var d = new Date(ms); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dayStart(ms) { var d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function addDays(ms, n) { var d = new Date(ms); d.setDate(d.getDate() + n); return d.getTime(); }
  function weekStart(ms) { var d = new Date(dayStart(ms)); return addDays(d.getTime(), -((d.getDay() + 1) % 7)); }  

   
  function ayahCount(r) { return Math.max(0, (r.a2 || 0) - (r.a1 || 0) + 1); }
  function pagesOf(r) { if (!offsets()) return ayahCount(r) / 15; var n = 0; for (var a = r.a1; a <= r.a2; a++) n += pageFrac(gOf(r.s, a)); return n; }
  function metric(unit, list) {
    var n = 0;
    list.forEach(function (r) {
      if (unit === 'ayahs') n += ayahCount(r);
      else if (unit === 'pages') n += pagesOf(r);
      else if (unit === 'minutes') n += (r.dur || 0) / 60000;
      else n += 1;
    });
    return n;
  }
  function inPeriod(per, list, now) {
    now = now || Date.now();
    var from = per === 'week' ? weekStart(now) : dayStart(now), to = per === 'week' ? addDays(from, 7) : addDays(from, 1);
    return list.filter(function (r) { return r.at >= from && r.at < to; });
  }

   
  var UNITS = { ayahs: [L('آيات', 'ayahs'), 'book-open-check'], pages: [L('صفحات', 'pages'), 'quran'], minutes: [L('دقائق', 'minutes'), 'clock'], sessions: [L('جلسات', 'sessions'), 'mic'] };
  function goals() { var g = load('goals', []); return Array.isArray(g) ? g.filter(function (x) { return x && UNITS[x.unit] && x.n > 0; }) : []; }
  function goalTitle(g) {
    var u = UNITS[g.unit][0];
    if (OTH80) { var x83 = pf83(g.n, { ayahs: '{n} آية', pages: '{n} صفحة', minutes: '{n} دقيقة', sessions: '{n} جلسة' }[g.unit]), k83 = g.per === 'week' ? '{x} في الأسبوع' : '{x} في اليوم', t83 = null; try { t83 = x83 && JawnaSettings.t(k83); } catch (_) {} if (t83 && t83.indexOf('{x}') >= 0) return t83.replace('{x}', x83); }
    if (EN) return g.n + ' ' + u + (g.per === 'week' ? ' a week' : ' a day');
    return ar(g.n) + ' ' + ({ ayahs: g.n === 1 ? 'آية' : g.n <= 10 ? 'آيات' : 'آية', pages: g.n === 1 ? 'صفحة' : g.n <= 10 ? 'صفحات' : 'صفحة', minutes: g.n === 1 ? 'دقيقة' : g.n <= 10 ? 'دقائق' : 'دقيقة', sessions: g.n === 1 ? 'جلسة' : g.n <= 10 ? 'جلسات' : 'جلسة' })[g.unit] + (g.per === 'week' ? ' أسبوعيًا' : ' يوميًا');
  }
  function goalDone(g, list) { return metric(g.unit, inPeriod(g.per, list)); }
  function fmtAmount(unit, v) { return unit === 'pages' ? ar((Math.floor(v * 10) / 10).toString()) : ar(Math.floor(v)); }
  function goalRow(g, list, removable) {
    var done = goalDone(g, list), p = Math.min(1, done / g.n), li = el('li', 'hp-goal' + (p >= 1 ? ' is-done' : ''));
    var top = el('div', 'hp-goal__top');
    var ic = el('span', 'hp-goal__ic'); ic.innerHTML = ico(p >= 1 ? 'check-circle-fill' : UNITS[g.unit][1]); top.appendChild(ic);
    var t = el('div', 'hp-goal__txt'); t.appendChild(el('strong', '', goalTitle(g)));
    t.appendChild(el('small', '', fmtAmount(g.unit, done) + (OTH80 ? ' / ' : L(' من ', ' of ')) + ar(g.n) + SEP + (g.per === 'week' ? L('هذا الأسبوع', 'this week') : L('اليوم', 'today'))));
    top.appendChild(t);
    if (removable) {
      var x = el('button', 'hp-iconbtn'); x.type = 'button'; x.setAttribute('aria-label', L('حذف الهدف', 'Delete goal')); x.innerHTML = ico('trash', 'ji-sm');
      x.addEventListener('click', function () {
        confirmBox(L('حذف هذا الهدف؟', 'Delete this goal?'), goalTitle(g), L('حذف', 'Delete')).then(function (ok) {
          if (!ok) return; save('goals', goals().filter(function (y) { return y.id !== g.id; })); refreshAll();
        });
      });
      top.appendChild(x);
    }
    li.appendChild(top);
    var bar = el('div', 'j-progress hp-bar'); bar.style.setProperty('--p', p.toFixed(3)); bar.appendChild(el('i')); li.appendChild(bar);
    return li;
  }
  function confirmBox(title, text, ok) {
    if (window.JawnaUI && JawnaUI.confirm) return JawnaUI.confirm({ title: title, text: text, ok: ok, cancel: L('إلغاء', 'Cancel'), destructive: true });
    return Promise.resolve(window.confirm(title + '\n' + (text || '')));
  }
  function segHTML(id, opts, value) {
    return '<div class="j-seg hp-seg" id="' + id + '">' + opts.map(function (o) { return '<button type="button" value="' + o[0] + '"' + (o[0] === value ? ' aria-checked="true"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div>';
  }
  function segVal(root, id) { var b = root.querySelector('#' + id + ' [aria-checked="true"]'); return b ? b.value : null; }
  function stepperHTML(id, min, max, v) { return '<div class="j-stepper" id="' + id + '" data-min="' + min + '" data-max="' + max + '" data-value="' + v + '"><button type="button" data-step="-1"></button><output></output><button type="button" data-step="1"></button></div>'; }
  function stepVal(root, id) { var s = root.querySelector('#' + id); var v = s && s._hpv != null ? s._hpv : +(s && s.getAttribute('data-value')); return v; }
  function wireSteppers(root) { root.querySelectorAll('.j-stepper').forEach(function (s) { s.addEventListener('change', function (e) { if (e.detail && e.detail.value != null) s._hpv = +e.detail.value; }); }); }
  function openSheet(title, body, detents) {
    if (!window.JawnaUI || !JawnaUI.sheet) return null;
    var sh = JawnaUI.sheet({ title: title, body: body, detents: detents || ['large'] });
    try { JawnaUI.wire(sh.body); } catch (_) {}
    wireSteppers(sh.body);
    return sh;
  }
  function goalSheet() {
    var box = el('div', 'hp-form');
    box.innerHTML =
      '<p class="hp-label">' + L('ماذا تقيس؟', 'What to count') + '</p>' +
      segHTML('hg-unit', [['ayahs', L(UNITS.ayahs[0], 'Ayahs')], ['pages', L(UNITS.pages[0], 'Pages')], ['minutes', L(UNITS.minutes[0], 'Minutes')], ['sessions', L(UNITS.sessions[0], 'Sessions')]], 'ayahs') +  
      (OTH80 ? '' : '<p class="hp-label">' + L('كل', 'Every') + '</p>') +  
      segHTML('hg-per', OTH80 ? [['day', 'يوميًا'], ['week', 'أسبوعيًا']] : [['day', L('يوم', 'Day')], ['week', L('أسبوع', 'Week')]], 'day') +
      '<p class="hp-label">' + L('المقدار', 'Amount') + '</p>' +
      '<div class="hp-stepwrap">' + stepperHTML('hg-n', 1, 999, 5) + '</div>' +
      '<button type="button" class="j-btn j-btn--primary j-btn--block hp-save">' + L('أضف الهدف', 'Add goal') + '</button>' +
      '<p class="hp-foot">' + L('يمكنك إضافة أي عدد من الأهداف. التقدّم يُحسب من جلسات التسميع، ومنها الجلسات التي تسجّلها يدويًا.', 'Add as many goals as you like. Progress counts your recitation sessions, including ones you log by hand.') + '</p>';
    var sh = openSheet(L('هدف جديد', 'New goal'), box, ['large']); if (!sh) return;
    box.querySelector('.hp-save').addEventListener('click', function () {
      var g = { id: Date.now(), unit: segVal(box, 'hg-unit') || 'ayahs', per: segVal(box, 'hg-per') || 'day', n: Math.max(1, Math.min(999, Math.round(stepVal(box, 'hg-n') || 1))) };
      var list = goals(); list.push(g); save('goals', list); sh.close(); refreshAll(); toast(L('أُضيف الهدف', 'Goal added'));
    });
  }

   
  function wordsAgg(list) {
    var map = {};
    list.forEach(function (r) {
      (r.m || []).forEach(function (m) {
        if (m.k === 'extra' || m.w < 0) return;
        var k = r.s + ':' + m.a + ':' + m.w, o = map[k] || (map[k] = { s: r.s, a: m.a, w: m.w, n: 0, last: 0, heard: {}, types: {}, rep: null });
        o.n++; o.last = Math.max(o.last, r.at); o.types[m.k] = (o.types[m.k] || 0) + 1;
        if (m.h) o.heard[m.h] = (o.heard[m.h] || 0) + 1;
        if (m.t != null && H.hasAudio(r.id) && (!o.rep || r.at > o.rep.at)) o.rep = { id: r.id, t: m.t, at: r.at };
      });
    });
    return Object.keys(map).map(function (k) { return map[k]; });
  }
  function ayahsAgg(list) {
    var map = {};
    list.forEach(function (r) {
      (r.m || []).forEach(function (m) {
        var k = r.s + ':' + m.a, o = map[k] || (map[k] = { s: r.s, a: m.a, n: 0, last: 0, words: {}, rep: null });
        o.n++; o.last = Math.max(o.last, r.at);
        if (m.w >= 0 && m.k !== 'extra') o.words[m.w] = (o.words[m.w] || 0) + 1;
        if (m.t != null && H.hasAudio(r.id) && (!o.rep || r.at > o.rep.at)) o.rep = { id: r.id, t: m.t, at: r.at };
      });
    });
    return Object.keys(map).map(function (k) { return map[k]; });
  }
   
  function weakScores(list) {
    var sc = {};
    list.slice().sort(function (x, y) { return x.at - y.at; }).forEach(function (r) {
      if (r.ext) return;
      var hit = {};
      (r.m || []).forEach(function (m) { var w = m.c ? 0.5 : m.k === 'extra' || m.k === 'tashkeel' ? 0.6 : 1; hit[m.a] = (hit[m.a] || 0) + w; });
      (r.p || []).forEach(function (p) { hit[p[0]] = (hit[p[0]] || 0) + 0.5; });
      var reachedTo = r.read >= r.words ? r.a2 : null;
      for (var a = r.a1; a <= r.a2; a++) {
        var k = r.s + ':' + a;
        if (hit[a]) sc[k] = (sc[k] || 0) + hit[a];
        else if (sc[k] && (reachedTo || a < r.a2)) sc[k] *= 0.5;
      }
    });
    return sc;
  }
  function weakSpots(list, max) {
    var sc = weakScores(list), keys = Object.keys(sc).filter(function (k) { return sc[k] >= 0.75; });
    keys.sort(function (x, y) { return sc[y] - sc[x]; });
    var used = {}, out = [];
    keys.forEach(function (k) {
      if (used[k] || out.length >= (max || 6)) return;
      var p = k.split(':'), s = +p[0], a = +p[1], a1 = a, a2 = a, n = H.verseCount(s), tot = sc[k];
      used[k] = 1;
       
      var grew = true;
      while (grew && a2 - a1 < 4) {
        grew = false;
        var up = s + ':' + (a2 + 1), dn = s + ':' + (a1 - 1);
        if (a2 < n && sc[up] >= 0.5 && !used[up]) { a2++; used[up] = 1; tot += sc[up]; grew = true; }
        else if (a1 > 1 && sc[dn] >= 0.5 && !used[dn] && a2 - a1 < 4) { a1--; used[dn] = 1; tot += sc[dn]; grew = true; }
      }
      out.push({ s: s, a1: a1, a2: a2, score: tot });
    });
    return out;
  }
  function tips(list) {
    var out = [], d = data(); if (!d || !list.length) return out;
    var real = list.filter(function (r) { return !r.ext; });
    var graded = real.filter(function (r) { return Number.isFinite(r.acc); });
    var ws = wordsAgg(real).sort(function (x, y) { return y.n - x.n || y.last - x.last; });
    if (ws[0] && ws[0].n >= 2) {
      var w = ws[0], word = H.wordText(w.s, w.a, w.w);
      out.push({ icon: 'warning', text: EN ? 'You often slip at «' + word + '» (' + surahLabel(w.s) + ', ayah ' + w.a + ') — ' + nTimes(w.n) + '. Read the ayah before it a few times, then recite on.' : 'كثيرًا ما تتعثر عند «' + word + '» (' + surahLabel(w.s) + '، الآية ' + ar(w.a) + ') — ' + nTimes(w.n) + '. اقرأ الآية التي قبلها مرات ثم أكمل.', act: { s: w.s, a1: Math.max(1, w.a - 1), a2: w.a } });
    }
     
    var swap = null;
    ws.forEach(function (o) { Object.keys(o.heard).forEach(function (h) { if (o.heard[h] >= 2 && (!swap || o.heard[h] > swap.n)) swap = { o: o, h: h, n: o.heard[h] }; }); });
    if (swap && (!ws[0] || swap.o !== ws[0] || out.length === 0)) {
      var wt = H.wordText(swap.o.s, swap.o.a, swap.o.w);
      out.push({ icon: 'speaker', text: EN ? 'We heard «' + swap.h + '» instead of «' + wt + '» ' + nTimes(swap.n) + ' (' + surahLabel(swap.o.s) + ' ' + swap.o.a + '). Listen to a reciter on this word.' : 'سمعنا «' + swap.h + '» بدل «' + wt + '» ' + nTimes(swap.n) + ' (' + surahLabel(swap.o.s) + ' ' + ar(swap.o.a) + '). استمع إلى قارئ في هذه الكلمة.', act: { s: swap.o.s, a1: swap.o.a, a2: swap.o.a } });
    }
     
    var t = { incorrect: 0, missed: 0, extra: 0, tashkeel: 0 }, total = 0, first = 0, lastW = 0, posN = 0;
    real.forEach(function (r) {
      (r.m || []).forEach(function (m) {
        if (m.c) return;
        t[m.k] = (t[m.k] || 0) + 1; total++;
        if (m.w >= 0 && m.k !== 'extra') { posN++; if (m.w === 0) first++; var len = H.ayahLen(r.s, m.a); if (len > 2 && m.w === len - 1) lastW++; }
      });
    });
    if (total >= 5) {
      if (t.missed / total >= 0.4) out.push({ icon: 'eye-slash', text: L('أكثر أخطائك كلمات ناقصة. تمهّل قليلًا، وعند الشك انظر نظرة سريعة بدل التخطي.', 'Most of your mistakes are skipped words. Slow down a little, and peek instead of skipping when unsure.') });
      else if (t.tashkeel / total >= 0.3) out.push({ icon: 'textformat', text: L('كثير من أخطائك في التشكيل. راجع حركات أواخر الكلمات مع المصحف.', 'Many of your mistakes are in the harakat. Check word endings against the mushaf.') });
      else if (t.extra / total >= 0.3) out.push({ icon: 'plus', text: L('تزيد كلمات ليست في الآية. ركّز على بدايات الآيات المتشابهة.', 'You often add words that are not in the ayah. Watch the openings of similar ayahs.') });
    }
    if (posN >= 6 && first / posN >= 0.35) out.push({ icon: 'arrow-forward', text: L('تتعثر غالبًا في أول كلمة من الآية. اربط آخر كل آية بأول التي بعدها عند المراجعة.', 'You often stumble on the first word of an ayah. When revising, link each ayah\'s end to the start of the next.') });
    else if (posN >= 6 && lastW / posN >= 0.35) out.push({ icon: 'arrow-forward', text: L('أخطاؤك تكثر في آخر كلمة من الآية. أكمل الآية إلى نهايتها قبل أن تتوقف.', 'Your mistakes cluster on the last word of ayahs. Finish each ayah fully before pausing.') });
     
    var nk = {}, nTop = null;
    real.slice(-12).forEach(function (r) { (r.n || []).forEach(function (n) { var why = noteWhy(n); if (!why || !why[1]) return; var k = why[0] + '|' + (why[0].indexOf('{') < 0 ? '' : n.x + n.o), o = nk[k] || (nk[k] = { c: 0, n: n, why: why }); o.c++; if (o.c >= 3 && (!nTop || o.c > nTop.c)) nTop = o; }); });
    if (nTop) out.push({ icon: 'waveform', node: noteLine(nTop.n, nTop.why), times: nTop.c });
     
    var bySurah = {};
    graded.forEach(function (r) { var o = bySurah[r.s] || (bySurah[r.s] = { n: 0, acc: 0 }); o.n++; o.acc += r.acc || 0; });
    var weak = null;
    Object.keys(bySurah).forEach(function (s) { var o = bySurah[s]; if (o.n >= 2 && (!weak || o.acc / o.n < weak.avg)) weak = { s: +s, avg: Math.round(o.acc / o.n) }; });
    if (weak && weak.avg < 90 && Object.keys(bySurah).length > 1) out.push({ icon: 'quran', text: EN ? 'Your weakest surah right now: ' + sName(weak.s) + ' (average ' + weak.avg + '%).' : 'أضعف سورة عندك الآن: ' + sName(weak.s) + ' (متوسط ' + pct(weak.avg) + ').' });
    if (graded.length >= 8) {
      var last5 = graded.slice(-5), prev5 = graded.slice(-10, -5);
      var a1 = Math.round(prev5.reduce(function (x, r) { return x + (r.acc || 0); }, 0) / prev5.length), a2 = Math.round(last5.reduce(function (x, r) { return x + (r.acc || 0); }, 0) / last5.length);
      if (a2 - a1 >= 4) out.push({ icon: 'sparkles', text: EN ? 'Your accuracy went up from ' + a1 + '% to ' + a2 + '% over your last sessions. Keep going.' : 'دقتك ارتفعت من ' + pct(a1) + ' إلى ' + pct(a2) + ' في جلساتك الأخيرة. واصل.' });
      else if (a1 - a2 >= 6) out.push({ icon: 'lightbulb', text: EN ? 'Accuracy dipped from ' + a1 + '% to ' + a2 + '%. Shorter passages with more repeats may help.' : 'دقتك نزلت من ' + pct(a1) + ' إلى ' + pct(a2) + '. جرّب مقاطع أقصر مع تكرار أكثر.' });
    }
     
    if (graded.length >= 6) {
      var mo = { n: 0, a: 0 }, ev = { n: 0, a: 0 };
      graded.forEach(function (r) { var h = new Date(r.at).getHours(), o = h >= 3 && h < 13 ? mo : ev; o.n++; o.a += r.acc || 0; });
      if (mo.n >= 3 && ev.n >= 3) { var am = mo.a / mo.n, pm = ev.a / ev.n; if (Math.abs(am - pm) >= 5) out.push({ icon: am > pm ? 'sunrise' : 'moon', text: am > pm ? L('دقتك أعلى في الصباح. اجعل الحفظ الجديد في أول اليوم.', 'You are more accurate in the morning. Keep new memorisation early in the day.') : L('دقتك أعلى في المساء. اختر هذا الوقت للمقاطع الصعبة.', 'You are more accurate in the evening. Use that time for hard passages.') }); }
    }
    return out.slice(0, 5);
  }

   
  function streak(list) {
    var days = {}; list.forEach(function (r) { days[dayKey(r.at)] = 1; });
    var now = Date.now(), k = days[dayKey(now)] ? now : addDays(now, -1), cur = 0;
    while (days[dayKey(k)]) { cur++; k = addDays(k, -1); }
    var keys = Object.keys(days).sort(), best = 0, run = 0, prev = null;
    keys.forEach(function (x) { var p = x.split('-'), t = new Date(+p[0], +p[1] - 1, +p[2], 12).getTime(); run = prev != null && dayKey(addDays(prev, 1)) === x ? run + 1 : 1; prev = t; if (run > best) best = run; });
    return { cur: cur, best: best, days: keys.length, today: !!days[dayKey(now)] };
  }
  function trendSVG(list) {
    var by = {}, order = [];
    list.forEach(function (r) { if (r.acc == null) return; var k = dayKey(r.at); if (!by[k]) { by[k] = { n: 0, a: 0, at: r.at }; order.push(k); } by[k].n++; by[k].a += r.acc; });
    order.sort();
    var pts = order.slice(-14).map(function (k) { return Math.round(by[k].a / by[k].n); });
    if (pts.length < 2) return null;
    var W = 300, Hh = 96, pad = 10, lo = Math.max(0, Math.min.apply(null, pts) - 10), hi = 100, step = (W - pad * 2) / (pts.length - 1);
    var xy = pts.map(function (v, i) { return [pad + i * step, pad + (Hh - pad * 2) * (1 - (v - lo) / Math.max(1, hi - lo))]; });
    var line = xy.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    var area = 'M' + xy[0][0].toFixed(1) + ',' + (Hh - pad) + ' L' + line.replace(/ /g, ' L') + ' L' + xy[xy.length - 1][0].toFixed(1) + ',' + (Hh - pad) + ' Z';
    var dots = xy.map(function (p, i) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (i === xy.length - 1 ? 4 : 2.6) + '"/>'; }).join('');
    var wrap = el('div', 'hp-trend');
    wrap.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" preserveAspectRatio="none" role="img" aria-label="' + L('اتجاه الدقة', 'Accuracy trend') + '"><path class="hp-trend__area" d="' + area + '"/><polyline class="hp-trend__line" points="' + line + '"/><g class="hp-trend__dots">' + dots + '</g></svg>';
    var lab = el('div', 'hp-trend__lab');
    lab.appendChild(el('span', '', pct(pts[0]))); lab.appendChild(el('span', '', L('أيام التسميع الأخيرة: ', 'Last recitation days: ') + ar(pts.length))); lab.appendChild(el('b', '', pct(pts[pts.length - 1])));
    wrap.appendChild(lab);
    return wrap;
  }
  function weekBars(list) {
    var names = OTH80 ? [0, 1, 2, 3, 4, 5, 6].map(function (i) { try { return new Intl.DateTimeFormat(LG80, { weekday: 'short' }).format(new Date(Date.UTC(2023, 0, 1 + i, 12))); } catch (e) { return ''; } })   : EN ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] :   ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
    var today = dayStart(Date.now()), cols = [], max = 1;
    for (var i = 6; i >= 0; i--) {
      var d0 = addDays(today, -i), d1 = addDays(d0, 1), m = 0;
      list.forEach(function (r) { if (r.at >= d0 && r.at < d1) m += (r.dur || 0) / 60000; });
      cols.push({ m: m, d: new Date(d0).getDay(), today: i === 0 }); if (m > max) max = m;
    }
    var wrap = el('div', 'hp-bars'); wrap.setAttribute('role', 'img');
    wrap.setAttribute('aria-label', L('دقائق التسميع في آخر ٧ أيام', 'Recitation minutes, last 7 days'));
    cols.forEach(function (c) {
      var col = el('div', 'hp-bars__col' + (c.today ? ' is-today' : ''));
      col.appendChild(el('small', 'hp-bars__v', c.m >= 1 ? ar(Math.round(c.m)) : ''));
      var b = el('i'); b.style.height = Math.max(c.m > 0 ? 6 : 2, Math.round(64 * c.m / max)) + 'px'; col.appendChild(b);
      var dn80 = el('span', '', c.today ? L('اليوم', 'Today') : names[c.d]); if (OTH80 && !c.today) dn80.setAttribute('data-no-i18n', ''); col.appendChild(dn80); wrap.appendChild(col);
    });
    return wrap;
  }

   
  var mode = null;  
  function startRange(s, a1, a2, m) {
    if (H.active()) { toast(L('أنهِ الجلسة أولًا', 'Finish the current session first')); return false; }
    if (!data()) { toast(L('لحظة… يجري تحميل النص', 'One moment, loading the text…')); return false; }
    H.showTab('recite'); H.setRange(s, a1, a2);
    mode = m || null; if (mode) mode.pending = true;
    H.begin();
    return true;
  }
   
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#start, #resume')) mode = null; }, true);

   
  var pageCache = {};
  function fetchPage(p) {
    if (pageCache[p]) return pageCache[p];
    var u = '/islam/mushaf/p' + (p < 10 ? '00' : p < 100 ? '0' : '') + p + '.json' + (p === 589 ? '?v=2' : '');
    pageCache[p] = fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    pageCache[p].catch(function () { delete pageCache[p]; });
    return pageCache[p];
  }
  function memRanges() { try { var st = JSON.parse(localStorage.getItem('jawna.hifz.state') || 'null'); return st && Array.isArray(st.mem) ? st.mem.filter(function (r) { return Array.isArray(r) && r[1] >= r[0]; }) : []; } catch (_) { return []; } }
  function poolPick(src, curSurah) {
    var o = offsets(); if (!o) return null;
    var ranges;  
    if (src === 'mem') ranges = memRanges().map(function (r) { return [r[0] + 1, r[1] + 1]; });
    else if (src === 'surah') ranges = [[o[curSurah - 1] + 1, o[curSurah - 1] + H.verseCount(curSurah)]];
    else if (src === 'juz30') ranges = [[o[77] + 1, o.total]];
    else ranges = [[1, o.total]];
    var tot = 0; ranges.forEach(function (r) { tot += r[1] - r[0] + 1; });
    if (!tot) return null;
    var k = Math.floor(Math.random() * tot);
    for (var i = 0; i < ranges.length; i++) { var n = ranges[i][1] - ranges[i][0] + 1; if (k < n) return { g: ranges[i][0] + k, ranges: ranges }; k -= n; }
    return null;
  }
  function inRanges(ranges, g) { for (var i = 0; i < ranges.length; i++) if (g >= ranges[i][0] && g <= ranges[i][1]) return true; return false; }
  function pickTest(lines, src, curSurah) {
    var pick = poolPick(src, curSurah); if (!pick) return Promise.reject(new Error('empty'));
    var sa = fromG(pick.g), s = sa[0], a = sa[1], p = pageOf(pick.g), ref = s + ':' + a;
    return Promise.all([fetchPage(p), p < 604 ? fetchPage(p + 1).catch(function () { return null; }) : Promise.resolve(null)]).then(function (pages) {
      var rows = [];
      pages.forEach(function (pg) { if (pg && pg.l) pg.l.forEach(function (ln) { if (ln.w) rows.push(ln.w); }); });
      var start = -1;
      for (var i = 0; i < rows.length && start < 0; i++) for (var j = 0; j < rows[i].length; j++) if (rows[i][j][1] === ref) { start = i; break; }
      var a2 = a;
      if (start >= 0) {
        for (var r = start; r < Math.min(rows.length, start + lines); r++) rows[r].forEach(function (w) {
          var q = String(w[1]).split(':'); if (+q[0] === s && +q[1] > a2) a2 = +q[1];
        });
      }
      a2 = Math.min(a2, H.verseCount(s));
      if (src === 'mem') { var e = a; while (e < a2 && inRanges(pick.ranges, gOf(s, e + 1))) e++; a2 = e; }
      return { s: s, a1: a, a2: a2 };
    });
  }
  function testPrefs() { var p = load('testPrefs', null) || {}; return { lines: Math.min(15, Math.max(1, +p.lines || 5)), src: p.src || (memRanges().length ? 'mem' : 'surah'), rounds: [1, 3, 5].indexOf(+p.rounds) >= 0 ? +p.rounds : 3 }; }
  function testSheet() {
    var p = testPrefs(), hasMem = memRanges().length > 0;
    if (p.src === 'mem' && !hasMem) p.src = 'surah';
    var srcs = (hasMem ? [['mem', L('حفظي', 'Memorized')]] : []).concat([['surah', L('السورة', 'Surah')], ['juz30', L('جزء عمّ', 'Juz 30')], ['all', L('القرآن', 'All')]]);
    var box = el('div', 'hp-form');
    box.innerHTML =
      '<p class="hp-lead">' + L('نختار لك موضعًا عشوائيًا، وتسمّعه من حفظك. كل جولة موضع جديد.', 'We pick a random place and you recite it from memory. Each round is a new place.') + '</p>' +
      '<p class="hp-label">' + L('الطول (أسطر من المصحف)', 'Length (mushaf lines)') + '</p>' +
      '<div class="hp-stepwrap">' + stepperHTML('ht-lines', 1, 15, p.lines) + '</div>' +
      '<p class="hp-label">' + L('من أين؟', 'From where?') + '</p>' + segHTML('ht-src', srcs, p.src) +
      '<p class="hp-label">' + L('عدد الجولات', 'Rounds') + '</p>' + segHTML('ht-rounds', [['1', ar(1)], ['3', ar(3)], ['5', ar(5)]], String(p.rounds)) +
      '<button type="button" class="j-btn j-btn--primary j-btn--block hp-save">' + ico('mic') + '<span>' + L('ابدأ الاختبار', 'Start test') + '</span></button>' +
      (hasMem ? '' : '<p class="hp-foot">' + L('علّم ما تحفظه في «خطة الحفظ» ليظهر خيار «حفظي».', 'Mark what you know in the Memorization plan to test only from it.') + '</p>');
    var sh = openSheet(L('اختبار عشوائي', 'Random test'), box, ['large']); if (!sh) return;
    box.querySelector('.hp-save').addEventListener('click', function () {
      var np = { lines: Math.max(1, Math.min(15, Math.round(stepVal(box, 'ht-lines') || 5))), src: segVal(box, 'ht-src') || 'surah', rounds: +(segVal(box, 'ht-rounds') || 3) };
      save('testPrefs', np); sh.close();
      runTestRound({ kind: 'test', lines: np.lines, src: np.src, rounds: np.rounds, round: 1, accs: [], surah: +($('surah') && $('surah').value) || 1 });
    });
  }
  function runTestRound(m) {
    if (!data()) { toast(L('لحظة… يجري تحميل النص', 'One moment, loading the text…')); return; }
    pickTest(m.lines, m.src, m.surah).then(function (r) {
      if (startRange(r.s, r.a1, r.a2, m)) toast((EN ? 'Round ' + m.round + ' of ' + m.rounds : 'الجولة ' + ar(m.round) + ' من ' + ar(m.rounds)) + SEP + surahLabel(r.s), 2400);
    }, function () { toast(L('تعذّر اختيار موضع. تحقق من الاتصال.', 'Could not pick a place. Check your connection.')); });
  }

   
  function fillAyahSel(sel, n, v) { sel.textContent = ''; for (var a = 1; a <= n; a++) { var o = el('option', '', ar(a)); o.value = String(a); sel.appendChild(o); } sel.value = String(Math.min(Math.max(1, v), n)); }
  function extSheet() {
    var d = data(); if (!d) { toast(L('لحظة… يجري تحميل النص', 'One moment, loading the text…')); return; }
    var box = el('div', 'hp-form'), today = dayKey(Date.now());
    box.innerHTML =
      '<p class="hp-lead">' + L('سمّعت لشيخ أو لصديق أو في الصلاة؟ سجّلها هنا لتُحسب في أهدافك وسلسلتك.', 'Recited to a teacher, a friend or in prayer? Log it so it counts toward your goals and streak.') + '</p>' +
      '<ul class="j-list">' +
      '<li><label class="j-row t-sel"><span class="j-row__body"><span class="j-row__title">' + L('السورة', 'Surah') + '</span></span><select id="hx-s"></select>' + ico('chevron-updown', 't-sel__i') + '</label></li>' +
      '<li><label class="j-row t-sel"><span class="j-row__body"><span class="j-row__title">' + L('من الآية', 'From ayah') + '</span></span><select id="hx-a1"></select>' + ico('chevron-updown', 't-sel__i') + '</label></li>' +
      '<li><label class="j-row t-sel"><span class="j-row__body"><span class="j-row__title">' + L('إلى الآية', 'To ayah') + '</span></span><select id="hx-a2"></select>' + ico('chevron-updown', 't-sel__i') + '</label></li>' +
      '<li><label class="j-row t-sel"><span class="j-row__body"><span class="j-row__title">' + L('اليوم', 'Day') + '</span></span><input id="hx-day" class="hp-date" type="date" max="' + today + '" value="' + today + '"></label></li>' +
      '</ul>' +
      '<p class="hp-label">' + L('المدة (دقائق)', 'Duration (minutes)') + '</p><div class="hp-stepwrap">' + stepperHTML('hx-min', 1, 300, 10) + '</div>' +
      '<p class="hp-label">' + L('عدد الأخطاء', 'Mistakes') + '</p><div class="hp-stepwrap">' + stepperHTML('hx-err', 0, 300, 0) + '</div>' +
      '<button type="button" class="j-btn j-btn--primary j-btn--block hp-save">' + L('سجّل الجلسة', 'Log session') + '</button>';
    var sh = openSheet(L('جلسة خارج التطبيق', 'Session outside the app'), box, ['large']); if (!sh) return;
    var sS = box.querySelector('#hx-s'), s1 = box.querySelector('#hx-a1'), s2 = box.querySelector('#hx-a2');
    var sN73 = function(n){try{var J=window.JawnaSettings,lg=J&&J.lang&&J.lang();if(!lg||lg==='ar'||!J.t)return n;var k='سورة '+n,v=J.t(k);if(!v||v===k)return n;if(/[؀-ۿ]/.test(v))return v;var w=v.replace(/^(Surah|Sourate|Sure|Sura|Surata|Surja|Suuradda|Suratul|Soera|Súrà|Сура|Сураи|सूरह|সূরা|সুরা|સૂરહ|സൂറത്തുൽ|സൂറത്ത്|ஸூரா|சூரா|సూరహ్|సూరా|ሱረቱል|ሱረቱ|ซูเราะฮ์)\s*/,'').replace(/\s+(suresi|Suresi|surəsi|сүресі|сүрөсү|surasi)$/,'').replace(/^«(.*)»$/,'$1');return w||v;}catch(e){return n}} ;  
    d.surahs.forEach(function (x, i) { var o = el('option', '', ar(i + 1) + ' - ' + sN73(x.name)); o.value = String(i + 1); sS.appendChild(o); });
    var cur = +($('surah') && $('surah').value) || 1;
    function paint(s, a1, a2) { sS.value = String(s); var n = H.verseCount(s); fillAyahSel(s1, n, a1); fillAyahSel(s2, n, Math.max(a1, a2)); }
    paint(cur, +($('from') && $('from').value) || 1, +($('to') && $('to').value) || 1);
    sS.addEventListener('change', function () { var s = +sS.value; paint(s, 1, Math.min(H.verseCount(s), 5)); });
    s1.addEventListener('change', function () { if (+s2.value < +s1.value) s2.value = s1.value; });
    s2.addEventListener('change', function () { if (+s2.value < +s1.value) s1.value = s2.value; });
    box.querySelector('.hp-save').addEventListener('click', function () {
      var s = +sS.value, a1 = Math.min(+s1.value, +s2.value), a2 = Math.max(+s1.value, +s2.value);
      var dv = box.querySelector('#hx-day').value, at = Date.now();
      if (/^\d{4}-\d{2}-\d{2}$/.test(dv) && dv !== today) { var p = dv.split('-'); at = new Date(+p[0], +p[1] - 1, +p[2], 12).getTime(); if (at > Date.now()) at = Date.now(); }
      var words = 0; for (var a = a1; a <= a2; a++) words += H.ayahLen(s, a);
      var err = Math.max(0, Math.round(stepVal(box, 'hx-err') || 0)), mins = Math.max(1, Math.round(stepVal(box, 'hx-min') || 1));
      var rec = { id: at === Date.now() ? at : at + Math.floor(Math.random() * 1000), at: at, s: s, a1: a1, a2: a2, dur: mins * 60000,
        acc: words ? Math.max(0, Math.min(100, Math.round(100 * (words - Math.min(err, words)) / words))) : 100,
        words: words, read: words, ok: Math.max(0, words - err), bad: err, miss: 0, extra: 0, fix: 0, engine: 'manual', ext: 1, peeks: 0, p: [], m: [], audio: false };
      var list = sessions(); list.push(rec); list.sort(function (x, y) { return x.at - y.at; }); if (list.length > 500) list = list.slice(-500);
      save('sessions', list);
      try { if (window.JawnaStreak) window.JawnaStreak.mark('hifz', new Date(at)); } catch (_) {}
      sh.close(); refreshAll(); toast(L('سُجّلت الجلسة', 'Session logged'));
    });
  }

   
  function weakSheet() {
    var d = data(); if (!d) { toast(L('لحظة… يجري تحميل النص', 'One moment, loading the text…')); return; }
    var spots = weakSpots(sessions(), 8), box = el('div', 'hp-form');
    if (!spots.length) {
      box.innerHTML = '<div class="j-empty"><span class="j-empty__icon">' + ico('check-circle') + '</span><p class="j-empty__title">' + L('لا مواضع ضعيفة الآن', 'No weak spots right now') + '</p><p class="j-empty__text">' + L('تظهر هنا الآيات التي أخطأت فيها أو نظرت إليها، حتى تسمّعها صحيحة.', 'Ayahs where you made mistakes or peeked show here until you recite them cleanly.') + '</p></div>';
      openSheet(L('مواضع ضعفك', 'Your weakest areas'), box, ['medium']); return;
    }
    box.innerHTML = '<p class="hp-lead">' + L('من سجل أخطائك ونظراتك. كل تسميع صحيح للموضع يخفّف وزنه حتى يختفي.', 'From your mistakes and peeks. Every clean recitation of a spot lowers it until it is gone.') + '</p>';
    var go = el('button', 'j-btn j-btn--primary j-btn--block hp-gap'); go.type = 'button'; go.innerHTML = ico('mic') + '<span>' + L('ابدأ بالأضعف', 'Start with the weakest') + '</span>';
    box.appendChild(go);
    var ul = el('ul', 'j-list has-icons hp-spots');
    var sh = null;
    spots.forEach(function (sp, i) {
      var li = el('li'), b = el('button', 'j-row'); b.type = 'button';
      b.innerHTML = '<span class="j-row__icon" style="--c:var(--j-c-' + (i < 2 ? 'red' : i < 4 ? 'orange' : 'yellow') + ')">' + ar(i + 1) + '</span>';
      var body = el('span', 'j-row__body'); body.appendChild(el('span', 'j-row__title', surahLabel(sp.s))); body.appendChild(el('span', 'j-row__sub', rangeLabel(sp.a1, sp.a2)));
      b.appendChild(body); b.insertAdjacentHTML('beforeend', ico('chevron-right', 'j-row__chev'));
      b.addEventListener('click', function () { if (sh) sh.close(); startRange(sp.s, sp.a1, sp.a2, { kind: 'weak', done: [] }); });
      li.appendChild(b); ul.appendChild(li);
    });
    box.appendChild(ul);
    go.addEventListener('click', function () { if (sh) sh.close(); var sp = spots[0]; startRange(sp.s, sp.a1, sp.a2, { kind: 'weak', done: [] }); });
    sh = openSheet(L('اختبر مواضع ضعفك', 'Test your weakest areas'), box, ['large']);
  }

   
  function setupUI() {
    var start = $('start'); if (!start || $('hp-actions')) return;
    var goalsBox = el('section', 'j-card hp-today'); goalsBox.id = 'hp-today'; goalsBox.hidden = true;
    var resume = $('resume'); (resume && resume.parentNode ? resume.parentNode : start.parentNode).insertBefore(goalsBox, resume ? resume.nextSibling : start);
    var ul = el('ul', 'j-list has-icons hp-actions'); ul.id = 'hp-actions';
    [['hp-a-test', 'sparkles', 'purple', L('اختبار عشوائي', 'Random test'), L('موضع عشوائي من ١ إلى ١٥ سطرًا، بجولات', 'A random 1-15 line passage, in rounds'), testSheet],
     ['hp-a-weak', 'warning', 'red', L('اختبر مواضع ضعفك', 'Test your weakest areas'), L('آيات من سجل أخطائك', 'Ayahs from your mistake history'), weakSheet],
     ['hp-a-ext', 'pencil', 'teal', L('سجّل جلسة خارج التطبيق', 'Log a session done elsewhere'), L('لتُحسب في الأهداف والسلسلة', 'Counts toward goals and streak'), extSheet]].forEach(function (r) {
      var li = el('li'), b = el('button', 'j-row'); b.type = 'button'; b.id = r[0];
      b.innerHTML = '<span class="j-row__icon" style="--c:var(--j-c-' + r[2] + ')">' + ico(r[1]) + '</span><span class="j-row__body"><span class="j-row__title"></span><span class="j-row__sub"></span></span>' + ico('chevron-right', 'j-row__chev');
      b.querySelector('.j-row__title').textContent = r[3]; b.querySelector('.j-row__sub').textContent = r[4];
      b.addEventListener('click', r[5]); li.appendChild(b); ul.appendChild(li);
    });
    start.parentNode.insertBefore(ul, start.nextSibling);
    paintToday();
  }
  function paintToday() {
    var box = $('hp-today'); if (!box) return;
    var g = goals(), list = sessions(); box.textContent = '';
    var head = el('div', 'hp-cardhead');
    head.appendChild(el('h2', '', L('أهدافي', 'My goals')));
    var st = streak(list);
    if (st.cur) { var fl = el('span', 'hp-flame'); fl.innerHTML = ico('flame-fill', 'ji-sm'); fl.appendChild(el('b', '', ar(st.cur))); fl.setAttribute('aria-label', L('أيام متتالية: ', 'Day streak: ') + st.cur); head.appendChild(fl); }
    box.appendChild(head);
    if (!g.length) {
      var add = el('button', 'hp-addgoal'); add.type = 'button'; add.innerHTML = ico('plus', 'ji-sm') + '<span>' + L('ضع لنفسك هدفًا يوميًا أو أسبوعيًا', 'Set a daily or weekly goal') + '</span>';
      add.addEventListener('click', goalSheet); box.appendChild(add);
    } else {
      var ul = el('ul', 'hp-goals'); g.slice(0, 3).forEach(function (x) { ul.appendChild(goalRow(x, list, false)); }); box.appendChild(ul);
      var more = el('button', 'hp-link'); more.type = 'button'; more.textContent = g.length > 3 ? L('كل الأهداف (', 'All goals (') + ar(g.length) + ')' : L('التقدّم والأهداف', 'Progress and goals');
      more.addEventListener('click', function () { showPlus(); }); box.appendChild(more);
    }
    box.hidden = false;
  }

   
  var seg = document.querySelector('.seg[role="tablist"]'), view = null, tabBtn = null;
  function plusUI() {
    if (!seg || $('tab-plus')) return;
    seg.classList.add('hp-seg3');
    tabBtn = el('button', '', L('التقدّم', 'Progress')); tabBtn.type = 'button'; tabBtn.id = 'tab-plus'; tabBtn.setAttribute('role', 'tab'); tabBtn.setAttribute('aria-selected', 'false');
    seg.appendChild(tabBtn);
    view = el('section'); view.id = 'view-plus'; view.hidden = true;
    var vh = $('view-history'); vh.parentNode.insertBefore(view, vh.nextSibling);
    tabBtn.addEventListener('click', function () { if (H.active()) { toast(L('أنهِ الجلسة أولًا', 'Finish the current session first')); return; } showPlus(); });
     
    var mo = new MutationObserver(function () { if (!$('view-recite').hidden || !$('view-history').hidden) { if (!view.hidden) { view.hidden = true; } tabBtn.setAttribute('aria-selected', 'false'); } });
    mo.observe($('view-recite'), { attributes: true, attributeFilter: ['hidden'] });
    mo.observe($('view-history'), { attributes: true, attributeFilter: ['hidden'] });
  }
  function showPlus() {
    if (!view) return;
    $('tab-recite').setAttribute('aria-selected', 'false'); $('tab-history').setAttribute('aria-selected', 'false'); tabBtn.setAttribute('aria-selected', 'true');
    $('view-recite').hidden = true; $('view-history').hidden = true;
    view.hidden = false; renderPlus(); window.scrollTo(0, 0);
  }
  function card(title, extra) {
    var c = el('section', 'j-card hcard hp-card'), h = el('div', 'card-head'); h.appendChild(el('h2', '', title)); if (extra) h.appendChild(extra); c.appendChild(h); return c;
  }
  function renderPlus() {
    if (!view || view.hidden) return;
    view.textContent = '';
    var list = sessions(), st = streak(list);
     
    var hero = el('div', 'hp-hero');
    var hl = el('div', 'hp-hero__main'); hl.innerHTML = ico('flame-fill');
    var ht = el('div'); var dw83 = pf83(st.cur, 'يوم'); ht.appendChild(el('strong', '', dw83 ? st.cur + ' ' + dw83 : EN ? st.cur + (st.cur === 1 ? ' day' : ' days') : (st.cur === 1 ? 'يوم واحد' : st.cur === 2 ? 'يومان' : ar(st.cur) + ' ' + (st.cur <= 10 ? 'أيام' : 'يومًا'))  ));
    ht.appendChild(el('span', '', st.cur ? (st.today ? L('سلسلة التسميع مستمرة', 'Recitation streak') : L('سمّع اليوم لتستمر السلسلة', 'Recite today to keep your streak')) : L('ابدأ سلسلتك بتسميع اليوم', 'Recite today to start a streak')));
    hl.appendChild(ht); hero.appendChild(hl);
    hero.appendChild(el('small', '', L('الأطول: ', 'Best: ') + ar(st.best) + SEP + L('أيام التسميع: ', 'Days: ') + ar(st.days)));
    view.appendChild(hero);
     
    var mins = Math.round(metric('minutes', list)), ayahs = metric('ayahs', list), wk = inPeriod('week', list);
    var recent = list.filter(function (r) { return r.acc != null; }).slice(-20), avg = recent.length ? Math.round(recent.reduce(function (x, r) { return x + r.acc; }, 0) / recent.length) : null;
    var stats = el('div', 'stats hp-stats');
    [[ar(list.length), pf83(list.length, 'جلسة') || L(pl82(list.length, 'جلسة', 'جلسات', 'جلستان'), list.length === 1 ? 'session' : 'sessions')], [ar(mins), pf83(mins, 'دقيقة') || L(pl82(mins, 'دقيقة', 'دقائق', 'دقيقتان'), mins === 1 ? 'minute' : 'minutes')], [ar(ayahs), pf83(ayahs, 'آية مسمّعة') || L(pl82(ayahs, 'آية مسمّعة', 'آيات مسمّعة', 'آيتان مسمّعتان'), ayahs === 1 ? 'ayah recited' : 'ayahs recited')],   [avg == null ? '—' : pct(avg), L('متوسط الدقة', 'avg accuracy')]].forEach(function (c) {
      var d = el('div', 'stat'); d.appendChild(el('b', '', c[0])); d.appendChild(el('span', '', c[1])); stats.appendChild(d);
    });
    view.appendChild(stats);
     
    var addB = el('button', 'ghost sm'); addB.type = 'button'; addB.innerHTML = ico('plus', 'ji-sm') + '<span>' + L('هدف', 'Goal') + '</span>'; addB.addEventListener('click', goalSheet);
    var gc = card(L('الأهداف', 'Goals'), addB), g = goals();
    if (!g.length) gc.appendChild(el('p', 'empty', L('لا أهداف بعد. مثلًا: ٥ آيات يوميًا، أو صفحتان أسبوعيًا.', 'No goals yet. For example: 5 ayahs a day, or 2 pages a week.')));
    else { var ul = el('ul', 'hp-goals'); g.forEach(function (x) { ul.appendChild(goalRow(x, list, true)); }); gc.appendChild(ul); }
    view.appendChild(gc);
     
    var cc = card(L(cap82('هذا الأسبوع'), 'This week'),   el('span', 'muted small', ar(Math.round(metric('minutes', wk))) + ' ' + L('د', 'min')));
    cc.appendChild(weekBars(list));
    var tr = trendSVG(list);
    cc.appendChild(el('h3', 'hp-sub', L('اتجاه الدقة', 'Accuracy trend')));
    cc.appendChild(tr || el('p', 'empty', L('يظهر الاتجاه بعد يومين من التسميع.', 'The trend shows after two days of recitation.')));
    view.appendChild(cc);
     
    var tc = card(L('نصائح من أخطائك', 'Tips from your mistakes')), tl = tips(list);
    if (!tl.length) tc.appendChild(el('p', 'empty', list.length ? L('لا نصائح بعد. بعد جلسات أكثر نحسب لك ما يتكرر.', 'No tips yet. After a few more sessions we spot what repeats.') : L('سمّع بضع جلسات وسنحسب لك هنا أين تتعثر عادةً.', 'Recite a few sessions and we will show where you usually slip.')));
    else {
      var tu = el('ul', 'hp-tips');
      tl.forEach(function (t) {
        var li = el('li'), ic = el('span', 'hp-tips__ic'); ic.innerHTML = ico(t.icon, 'ji-sm'); li.appendChild(ic);
        var tx = el('div', 'hp-tips__t'), tp = el('p', '', t.text || ''); if (t.node) { tp.appendChild(t.node); tp.appendChild(document.createTextNode(SEP + '×' + ar(t.times))); } tx.appendChild(tp);
        if (t.act) { var b = el('button', 'ghost sm'); b.type = 'button'; b.textContent = L('تدرّب الآن', 'Practice now'); b.addEventListener('click', function () { startRange(t.act.s, t.act.a1, t.act.a2, null); }); tx.appendChild(b); }
        li.appendChild(tx); tu.appendChild(li);
      });
      tc.appendChild(tu);
    }
    tc.appendChild(el('p', 'hp-foot', L('تُحسب على جهازك من سجلك فقط.', 'Worked out on your device from your own history.')));
    view.appendChild(tc);
     
    var wc = card(L('مواضع ضعفك', 'Weakest areas')), spots = data() ? weakSpots(list, 5) : [];
    if (!spots.length) wc.appendChild(el('p', 'empty', L('لا مواضع ضعيفة الآن.', 'No weak spots right now.')));
    else {
      var wu = el('ul', 'freq');
      spots.forEach(function (sp) {
        var li = el('li'), mw = el('span', 'mw'); mw.appendChild(el('strong', 'hp-strong', surahLabel(sp.s))); mw.appendChild(el('small', '', rangeLabel(sp.a1, sp.a2)));
        li.appendChild(mw);
        var b = el('button', 'ghost sm', L('سمّع', 'Recite')); b.type = 'button'; b.addEventListener('click', function () { startRange(sp.s, sp.a1, sp.a2, { kind: 'weak', done: [] }); });
        li.appendChild(b); wu.appendChild(li);
      });
      wc.appendChild(wu);
      var all = el('button', 'primary wide hp-gap'); all.type = 'button'; all.innerHTML = ico('mic') + '<span>' + L('اختبر مواضع ضعفك', 'Test your weakest areas') + '</span>';
      all.addEventListener('click', function () { var sp = spots[0]; startRange(sp.s, sp.a1, sp.a2, { kind: 'weak', done: [] }); });
      wc.appendChild(all);
    }
    view.appendChild(wc);
     
    var ul2 = el('ul', 'j-list has-icons');
    [['sparkles', 'purple', L('اختبار عشوائي', 'Random test'), testSheet], ['pencil', 'teal', L('سجّل جلسة خارج التطبيق', 'Log a session done elsewhere'), extSheet]].forEach(function (r) {
      var li = el('li'), b = el('button', 'j-row'); b.type = 'button';
      b.innerHTML = '<span class="j-row__icon" style="--c:var(--j-c-' + r[1] + ')">' + ico(r[0]) + '</span><span class="j-row__body"><span class="j-row__title"></span></span>' + ico('chevron-right', 'j-row__chev');
      b.querySelector('.j-row__title').textContent = r[2]; b.addEventListener('click', r[3]); li.appendChild(b); ul2.appendChild(li);
    });
    view.appendChild(ul2);
  }

   
  var mView = load('mistakeView', 'words') === 'ayahs' ? 'ayahs' : 'words', mShown = 25, mCard = null;
  function mistakesUI() {
    var freq = $('freq'); if (!freq || $('hp-mist')) return;
    var old = freq.closest('section'); if (old) old.classList.add('hp-hide');
    mCard = el('section', 'j-card hcard hp-card'); mCard.id = 'hp-mist';
    if (old && old.parentNode) old.parentNode.insertBefore(mCard, old); else $('view-history').appendChild(mCard);
     
    var t = null;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(renderMistakes, 60); }).observe(freq, { childList: true });
  }
  function renderMistakes() {
    if (!mCard || !data()) return;
    H.loadAudioKeys().then(paintMistakes, paintMistakes);
  }
   
  var EAR_MIC = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
  var EAR_OK = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>';
  var rightClip = null, rightBtn = null;
  function pad3(n) { return ('00' + n).slice(-3); }
  function rightStop() { if (rightBtn) rightBtn.classList.remove('on'); rightBtn = null; if (rightClip) try { rightClip.pause(); } catch (_) {} }
  function playRight(o, btn) {
    if (rightBtn === btn) { rightStop(); return; }
    rightStop();
    if (!rightClip) { rightClip = new Audio(); rightClip.addEventListener('ended', rightStop); rightClip.addEventListener('error', function () { if (rightBtn) H.toast(L('تعذّر تشغيل الكلمة الآن', 'Could not play the word now')); rightStop(); }); }
    rightBtn = btn; btn.classList.add('on');
    rightClip.src = '/quran/wbw/' + pad3(o.s) + '_' + pad3(o.a) + '_' + pad3(o.w + 1) + '.mp3';
    var p = rightClip.play(); if (p && p.catch) p.catch(function () { rightStop(); });
  }
  function hpEars(li, o) {
    var box = el('span', 'hp-ears');
    var mine = el('button', 'hp-ear' + (o.rep ? '' : ' off')); mine.type = 'button';
    mine.innerHTML = EAR_MIC + '<span></span>'; mine.lastChild.textContent = L('صوتي', 'Mine');
    mine.setAttribute('aria-label', L('استمع إلى صوتك في هذه الكلمة', 'Hear yourself on this word'));
    var proxy = el('button');    
    new MutationObserver(function () { mine.classList.toggle('on', proxy.classList.contains('on')); }).observe(proxy, { attributes: true, attributeFilter: ['class'] });
    mine.addEventListener('click', function () {
      if (o.rep) { rightStop(); H.playAround(o.rep.id, o.rep.t, proxy, o.rep.u); return; }
      if (!H.canRecord || !H.canRecord()) { H.toast(L('تسجيل الصوت غير متاح على هذا الجهاز', 'Recording is not available on this device'), 3600); return; }
      if (!H.recording()) {
        var sw = document.querySelector('[data-set="record"]'); if (sw) sw.click();
        H.toast(L('شغّلنا «تسجيل الصوت للمراجعة»، ستسمع صوتك من الجلسة القادمة', 'Recording is on now. You will hear yourself from the next session'), 4200); return;
      }
      H.toast(L('لا يوجد تسجيل لهذه الكلمة بعد، ستسمعه بعد جلستك القادمة', 'No recording of this word yet. It will be there after your next session'), 3600);
    });
    var ok = el('button', 'hp-ear'); ok.type = 'button';
    ok.innerHTML = EAR_OK + '<span></span>'; ok.lastChild.textContent = L('الصحيح', 'Correct');
    ok.setAttribute('aria-label', L('استمع إلى الكلمة صحيحة', 'Hear the word recited correctly'));
    ok.addEventListener('click', function () { if (proxy.classList.contains('on')) proxy.click(); playRight(o, ok); });
    proxy.addEventListener('click', function () { if (o.rep) H.playAround(o.rep.id, o.rep.t, proxy, o.rep.u); });
    box.appendChild(mine); box.appendChild(ok); li.appendChild(box);
  }
  function paintMistakes() {
    mCard.textContent = '';
    var list = sessions().filter(function (r) { return !r.ext; });
    var head = el('div', 'card-head'); head.appendChild(el('h2', '', L('سجل الأخطاء', 'Mistakes')));
    var sg = el('div', 'hp-mini-seg');
    [['words', L('كلمات', 'Words')], ['ayahs', L('آيات', 'Ayahs')]].forEach(function (o) {
      var b = el('button', '', o[1]); b.type = 'button'; b.setAttribute('aria-pressed', String(mView === o[0]));
      b.addEventListener('click', function () { mView = o[0]; mShown = 25; save('mistakeView', mView); paintMistakes(); }); sg.appendChild(b);
    });
    head.appendChild(sg); mCard.appendChild(head);
    var items = mView === 'words' ? wordsAgg(list) : ayahsAgg(list);
    items.sort(function (x, y) { return y.n - x.n || y.last - x.last; });
    var ol = el('ol', 'freq');
    if (!items.length) ol.appendChild(el('li', 'empty', list.length ? L('لا أخطاء مسجّلة حتى الآن.', 'No mistakes recorded yet.') : L('ستظهر هنا الكلمات والآيات التي تخطئ فيها، وعددها، مع إعادة الاستماع.', 'Words and ayahs you slip on show here, with counts and replay.')));
    items.slice(0, mShown).forEach(function (o) {
      var li = el('li'); li.appendChild(el('span', 'n', ar(o.n)));
      var mw = el('span', 'mw');
      if (mView === 'words') {
        mw.appendChild(el('span', 'q', H.wordText(o.s, o.a, o.w)));
        var heard = Object.keys(o.heard).sort(function (x, y) { return o.heard[y] - o.heard[x]; })[0];
        var sm = el('small', '', surahLabel(o.s) + SEP + ayahLabel(o.a) + (heard && !OTH80 ? SEP + L('سُمع: ', 'heard: ') + heard : ''));
        if (heard && OTH80) { sm.appendChild(document.createTextNode(document.documentElement.dir === 'rtl' ? SEP : ' · ')); sm.appendChild(document.createTextNode('سُمع: ')); var hw82 = el('span', '', heard); hw82.setAttribute('lang', 'ar'); hw82.setAttribute('data-no-i18n', ''); sm.appendChild(hw82); }  
        if (window.JawnaRefs) try { JawnaRefs.bind(sm, o.s, o.a); } catch (_) {}
        mw.appendChild(sm);
      } else {
        mw.appendChild(el('strong', 'hp-strong', surahLabel(o.s) + SEP + ayahLabel(o.a)));
        var top = Object.keys(o.words).sort(function (x, y) { return o.words[y] - o.words[x]; }).slice(0, 3).map(function (w) { return H.wordText(o.s, o.a, +w); }).filter(Boolean);
        var sm2 = el('small', 'hp-qsmall', top.length ? top.join(EN ? ', ' : '، ') : L('كلمات زائدة', 'extra words'));
        mw.appendChild(sm2);
      }
      li.appendChild(mw);
      if (mView === 'words') hpEars(li, o);
      else if (o.rep) {
        var pb = el('button', 'play'); pb.type = 'button'; pb.setAttribute('aria-label', L('استمع إلى آخر مرة', 'Play the last time'));
        pb.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10-6.5z"/></svg>';
        (function (rep, btn) { btn.addEventListener('click', function () { H.playAround(rep.id, rep.t, btn); }); })(o.rep, pb);
        li.appendChild(pb);
      }
      var b = el('button', 'ghost sm', L('تدرّب', 'Practice')); b.type = 'button';
      (function (s, a) { b.addEventListener('click', function () { H.practice(s, a); }); })(o.s, o.a);
      li.appendChild(b); ol.appendChild(li);
    });
    mCard.appendChild(ol);
    if (items.length > mShown) {
      var more = el('button', 'ghost sm hp-more', L('عرض المزيد', 'Show more')); more.type = 'button';
      more.addEventListener('click', function () { mShown += 25; paintMistakes(); }); mCard.appendChild(more);
    }
  }

   
  function T(a, e) { if (EN) return e; if (!OTH80) return a; try { return window.JawnaSettings.t(a) || a; } catch (_) { return a; } }
  var HARAKA = { a: ['فتحة', 'fatha'], i: ['كسرة', 'kasra'], u: ['ضمة', 'damma'] }, LONGV = { A: 'ا', I: 'ي', U: 'و' }, HEAVY = 'صضطظقخغ';
  function noteSound(ch) {
    var s = el('bdi', 'hp-let');
    if (HARAKA[ch]) { s.textContent = T(HARAKA[ch][0], HARAKA[ch][1]); s.className = ''; return s; }
    s.textContent = LONGV[ch] || (ch === 'ں' ? 'ن' : ch); s.setAttribute('lang', 'ar'); s.setAttribute('data-no-i18n', ''); return s;
  }
   
  function noteWhy(n) {
    var x = n.x || '', o = n.o || '';
    if (n.k === 'madd_natural') return [T('قد يكون المدّ هنا أقصر من حقّه', 'The long vowel may be too short here'), n.h && n.h[1] >= 6 ? 'madd4' : 'madd2'];
    if (n.k === 'ghunna') return [T('قد تكون الغنّة هنا أقصر من حقّها', 'The ghunna may be too short here'), x === 'ں' ? 'ikhfa' : 'ghunnah'];
    if (n.k === 'missing_shadda') return [T('قد تحتاج الشدّة على «{a}» إلى ضغط أوضح', 'The shadda on “{a}” may need more weight'), x === 'ن' || x === 'م' ? 'ghunnah' : ''];
    if (n.k === 'tafkheem') return [T('ربما فُخّمت «{a}» وحقّها هنا الترقيق', '“{a}” may have sounded heavy; here it is light'), x === 'ر' ? 'ra' : 'allah'];
    if (n.k === 'vowel_length') return LONGV[x] ? [T('قد يكون المدّ هنا أقصر من حقّه', 'The long vowel may be too short here'), 'madd1'] : [T('قد تكون الحركة هنا أطول من حقّها', 'The short vowel may be too long here'), 'madd1'];
    if (x.length !== 1 || o.length !== 1) return null;
    return [T('ربما سُمعت «{a}» كأنها «{b}»', '“{a}” may have sounded like “{b}”'), HARAKA[x] || LONGV[x] ? '' : HEAVY.indexOf(x) >= 0 !== HEAVY.indexOf(o) >= 0 ? 'sifat' : 'makharij'];
  }
  function noteLine(n, why) {
    var sm = el('small', 'hp-note__why');
    why[0].split(/(\{[ab]\})/).forEach(function (p) { if (p) sm.appendChild(p === '{a}' ? noteSound(n.x) : p === '{b}' ? noteSound(n.o) : document.createTextNode(p)); });
    if (why[1]) {
      sm.appendChild(document.createTextNode(' '));
      var a = el('a', 'hp-note__lesson', T('الدرس', 'Lesson')); a.href = '/islam/tajweed/#l=' + why[1]; sm.appendChild(a);
    }
    return sm;
  }
  function notesCard(rec, before) {
    if (!rec.n) return;
    var rows = rec.n.filter(function (n) { return noteWhy(n) && H.wordText(rec.s, n.a, n.w); });
    if (!rows.length) {
      if (!rec.n.length && rec.read >= 10) before.parentNode.insertBefore(el('p', 'muted small center hp-nonotes', T('لا ملاحظات على النطق', 'No pronunciation notes')), before);
      return;
    }
    var box = el('section', 'hp-notes'); box.appendChild(el('h3', '', T('ملاحظات النطق', 'Pronunciation notes')));
    box.appendChild(el('p', 'hp-notes__lead', T('ليست أخطاء حفظ ولا تُحتسب في النتيجة. اسمع صوتك ثم قارنه بالصحيح.', 'Not memorization mistakes, and not counted. Hear yourself, then compare.')));
    var ul = el('ul'), has = rec.audio || H.hasAudio(rec.id);
    var paint = function (list) {
      list.forEach(function (n) {
        var li = el('li'), q = el('span', 'q', H.wordText(rec.s, n.a, n.w)); q.setAttribute('lang', 'ar'); li.appendChild(q);
        hpEars(li, { s: rec.s, a: n.a, w: n.w, rep: has ? { id: rec.id, t: n.t, u: n.u } : null });
        var w = noteLine(n, noteWhy(n)); if (rec.a1 !== rec.a2) { w.insertBefore(document.createTextNode(SEP), w.firstChild); w.insertBefore(el('span', 'hp-note__ayah', ayahLabel(n.a)), w.firstChild); }
        li.appendChild(w); ul.appendChild(li);
      });
    };
    paint(rows.slice(0, 5)); box.appendChild(ul);
    if (rows.length > 5) {
      var more = el('button', 'ghost sm hp-more', L('عرض المزيد', 'Show more')); more.type = 'button';
      more.addEventListener('click', function () { more.remove(); paint(rows.slice(5)); }); box.appendChild(more);
    }
    before.parentNode.insertBefore(box, before);
  }

   
  var seen = {};
  function audioExt(type) { return /mp4|m4a|aac/.test(type || '') ? 'm4a' : /ogg/.test(type || '') ? 'ogg' : 'webm'; }
  function shareAudio(rec, btn) {
    btn.disabled = true;
    H.getAudio(rec.id).then(function (row) {
      btn.disabled = false;
      if (!row || !row.blob) { toast(L('التسجيل لم يعد محفوظًا (نحتفظ بآخر ١٠ جلسات)', 'The recording is no longer saved (we keep the last 10)')); return; }
      var type = row.type || row.blob.type || 'audio/webm';
      var name = 'tasmee-' + sName(rec.s).replace(/\s+/g, '-') + '-' + rec.a1 + '-' + rec.a2 + '.' + audioExt(type);
      var file = null; try { file = new File([row.blob], name, { type: type }); } catch (_) {}
      var title = surahLabel(rec.s) + ' ' + rec.a1 + (rec.a2 !== rec.a1 ? '–' + rec.a2 : '');
      if (file && navigator.canShare && navigator.share) {
        var ok = false; try { ok = navigator.canShare({ files: [file] }); } catch (_) {}
        if (ok) { navigator.share({ files: [file], title: title }).catch(function (e) { if (!e || e.name !== 'AbortError') download(row.blob, name); }); return; }
      }
      download(row.blob, name);
    }, function () { btn.disabled = false; toast(L('تعذّر فتح التسجيل', 'Could not open the recording')); });
  }
  function download(blob, name) {
    var a = el('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    toast(L('نُزّل التسجيل', 'Recording downloaded'));
  }
  function deleteSession(rec) {
    confirmBox(L('حذف هذه الجلسة؟', 'Delete this session?'), L('تُحذف الجلسة وتسجيلها من هذا الجهاز.', 'The session and its recording are removed from this device.'), L('حذف الجلسة', 'Delete session')).then(function (ok) {
      if (!ok) return;
      save('sessions', sessions().filter(function (r) { return r.id !== rec.id; }));
      H.delAudio(rec.id).catch(function () {});
      H.closeSheet(); H.render(); H.paintResume(); refreshAll(); toast(L('حُذفت الجلسة', 'Session deleted'));
    });
  }
  function goalsAt(list) { return goals().map(function (g) { return goalDone(g, list) >= g.n; }); }
  function decorate() {
    var sheet = $('sheet'); if (!sheet || sheet.hidden) return;
    var rec = H.record(), body = $('sheet-body'); if (!rec || !body) return;
    var acts = body.querySelector('.sheet-actions'); if (!acts || acts.getAttribute('data-hp')) return;
    acts.setAttribute('data-hp', '1');
    var list = sessions(), newest = list.length && list[list.length - 1].id === rec.id;
    var fresh = !seen[rec.id] && newest && !rec.ext && Date.now() - (rec.at + (rec.dur || 0)) < 15 * 60000;
    seen[rec.id] = 1;
    try { notesCard(rec, acts); } catch (_) {}
    try { if (window.FawzSimilar) FawzSimilar.tasmee(rec, acts); } catch (_) {}  
    if (rec.ext) acts.parentNode.insertBefore(el('p', 'muted small center hp-extnote', L('جلسة مسجّلة يدويًا (خارج التطبيق)', 'Logged by hand (outside the app)')), acts);
    if (fresh) {
       
      var before = goalsAt(list.filter(function (r) { return r.id !== rec.id; })), after = goalsAt(list), g = goals();
      for (var i = 0; i < g.length; i++) if (after[i] && !before[i]) { toast(L('أحسنت! أكملت هدفك: ', 'Well done! Goal reached: ') + goalTitle(g[i]), 3200); break; }
      if (mode && mode.pending) {
        mode.pending = false;
        if (mode.kind === 'test') {
          if (Number.isFinite(rec.acc)) mode.accs.push(rec.acc);
          var line = el('p', 'hp-roundline');
          if (mode.round < mode.rounds) {
            line.textContent = (EN ? 'Round ' + mode.round + ' of ' + mode.rounds : 'الجولة ' + ar(mode.round) + ' من ' + ar(mode.rounds));
            var m = mode, nb = el('button', 'primary wide'); nb.type = 'button'; nb.innerHTML = ico('refresh', 'ji-sm') + '<span>' + (EN ? 'Next round (' + (m.round + 1) + ' of ' + m.rounds + ')' : 'الجولة التالية (' + ar(m.round + 1) + ' من ' + ar(m.rounds) + ')') + '</span>';
            nb.addEventListener('click', function () { H.closeSheet(); m.round++; runTestRound(m); });
            acts.insertBefore(nb, acts.firstChild);
          } else {
            var av = Math.round(mode.accs.reduce(function (x, y) { return x + y; }, 0) / mode.accs.length);
            line.textContent = mode.accs.length !== mode.rounds ? L('أعد الآية للتأكد','Repeat the ayah to be sure') : (EN ? 'Test finished · ' + mode.rounds + ' rounds · average ' + av + '%' : 'انتهى الاختبار' + SEP + (mode.rounds === 1 ? 'جولة واحدة' : mode.rounds === 2 ? 'جولتان' : ar(mode.rounds) + (mode.rounds <= 10 ? ' جولات' : ' جولة')) + SEP + 'المتوسط ' + pct(av));
            var again = el('button', 'ghost', L('اختبار جديد', 'New test')); again.type = 'button';
            again.addEventListener('click', function () { H.closeSheet(); testSheet(); });
            acts.insertBefore(again, acts.firstChild);
            mode = null;
          }
          acts.parentNode.insertBefore(line, acts);
        } else if (mode.kind === 'weak') {
          mode.done.push(rec.s + ':' + rec.a1);
          var m2 = mode, next = weakSpots(list, 12).filter(function (sp) { return m2.done.indexOf(sp.s + ':' + sp.a1) < 0; })[0];
          if (next) {
            var wb = el('button', 'primary wide'); wb.type = 'button'; wb.textContent = L('الموضع الضعيف التالي: ', 'Next weak spot: ') + sName(next.s) + SEP + rangeLabel(next.a1, next.a2);
            wb.addEventListener('click', function () { H.closeSheet(); startRange(next.s, next.a1, next.a2, m2); });
            acts.insertBefore(wb, acts.firstChild);
          } else mode = null;
        }
      } else mode = null;
    }
    var row = el('div', 'hp-sheetrow');
    if (rec.audio || H.hasAudio(rec.id)) {
      var sb = el('button', 'ghost'); sb.type = 'button'; sb.innerHTML = ico('share', 'ji-sm') + '<span>' + L('مشاركة التسجيل', 'Share recording') + '</span>';
      sb.addEventListener('click', function () { shareAudio(rec, sb); }); row.appendChild(sb);
    }
    var db = el('button', 'ghost danger'); db.type = 'button'; db.innerHTML = ico('trash', 'ji-sm') + '<span>' + L('حذف الجلسة', 'Delete session') + '</span>';
    db.addEventListener('click', function () { deleteSession(rec); }); row.appendChild(db);
    acts.appendChild(row);
    refreshSoon();
  }
  var rT = null;
  function refreshSoon() { clearTimeout(rT); rT = setTimeout(refreshAll, 300); }
  function refreshAll() { paintToday(); renderPlus(); if ($('view-history') && !$('view-history').hidden) renderMistakes(); }

   
  setupUI(); plusUI(); mistakesUI();
  var sheet = $('sheet'), sb = $('sheet-body');
  if (sheet && sb) {
    var dT = null, run = function () { clearTimeout(dT); dT = setTimeout(decorate, 0); };
    new MutationObserver(run).observe(sheet, { attributes: true, attributeFilter: ['hidden'] });
    new MutationObserver(run).observe(sb, { childList: true });
  }
   
  var tries = 0; (function wait() { if (data()) { OFF = null; paintToday(); renderPlus(); return; } if (++tries < 120) setTimeout(wait, 250); })();
  window.addEventListener('storage', function (e) { if (e.key && e.key.indexOf(KEY) === 0) refreshSoon(); });
  try { window.JawnaTasmeePlus = { goals: goals, tips: function () { return tips(sessions()); }, weakSpots: function () { return weakSpots(sessions(), 8); }, pickTest: pickTest, streak: function () { return streak(sessions()); } }; } catch (_) {}
})();
