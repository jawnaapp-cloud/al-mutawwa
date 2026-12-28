

(function () {
  'use strict';
  var D = '/islam/tajweed/data/', SK = 'fawz.tajweed', RK = 'fawz.tajweed.reciter';
  var ICON = (function () { try { var u = document.querySelector('use[href*="/islam/ui/icons.svg?v="],link[href*="/islam/ui/icons.svg?v="]'), h = u && u.getAttribute('href'); if (h) return h.split('#')[0] + '#'; } catch (_) {} return '/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#'; })();  
  var LESSONS_URL = '/islam/tajweed/data/lessons.json?v=277f6329f56b', SURAHS_URL = '/islam/tajweed/data/surahs.json?v=ae99b7b39c81', POOL_URL = '/islam/tajweed/data/pool.json?v=5af9096d63fb';
  var app = document.getElementById('tj-app'), h1 = document.getElementById('tj-h1'), navt = document.getElementById('tj-navt');
  var DATA = null, POOL = null, poolP = null, routed = null;
  function en() { try { return window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() !== 'ar'; } catch (_) {} return document.documentElement.lang !== 'ar'; }
   
  function L(a, e) { if (!en()) return a; try { var S = window.JawnaSettings, lg = S.lang(); if (lg !== 'en' && S.i18nOk && S.i18nOk() && S.t) { var o = S.t(a); if (o && (o !== a || (S.known && S.known(a)))) return o; } } catch (_) {} return e; }
  function T(p) { return Array.isArray(p) ? L(p[0], p[1]) : p; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(n) { if (en()) return String(n); try { return Number(n).toLocaleString('ar-EG'); } catch (_) { return String(n); } }
  function icon(n, c) { return '<svg class="ji ' + (c || '') + '" aria-hidden="true"><use href="' + ICON + n + '"/></svg>'; }
  function chev() { return icon(document.documentElement.dir === 'rtl' ? 'i-chevron-left' : 'i-chevron-right', 'j-row__chev'); }
  function getJSON(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function setTitle(t) { h1.textContent = t; if (navt) navt.textContent = t; try { document.title = t + L(' · المطوع', ' · Al Mutawwa'); } catch (_) {} }
  function parse() { var o = {}; location.hash.replace(/^#/, '').split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) o[p[0]] = decodeURIComponent(p[1] || ''); }); return o; }
  function go(h) { if (location.hash !== h) history.pushState({ tj: 1, prev: location.hash }, '', h || location.pathname + location.search); route(); }
  function up(h) { if (history.state && history.state.prev === h) history.back(); else { history.replaceState(history.state, '', h || location.pathname + location.search); route(); } }
  function haptic() { try { if (window.JawnaUI && JawnaUI.haptic) JawnaUI.haptic('light'); } catch (_) {} }

   
  function st() { var s = null; try { s = JSON.parse(localStorage.getItem(SK) || 'null'); } catch (_) {} s = s && typeof s === 'object' ? s : {}; s.done = s.done || {}; s.best = s.best || {}; s.xp = s.xp || 0; s.days = s.days || []; return s; }
  function save(s) { try { localStorage.setItem(SK, JSON.stringify(s)); } catch (_) {} }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function markDay(s) { var t = today(); if (s.days[s.days.length - 1] !== t) { s.days.push(t); if (s.days.length > 400) s.days = s.days.slice(-400); } }
  function streak(s) { var n = 0, d = new Date(); if (s.days[s.days.length - 1] !== today()) d.setDate(d.getDate() - 1); for (var i = s.days.length - 1; i >= 0; i--) { var k = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); if (s.days[i] === k) { n++; d.setDate(d.getDate() - 1); } else if (s.days[i] < k) break; } return n; }
  function lesson(id) { return DATA.lessons.filter(function (l) { return l.id === id; })[0]; }
  function unitName(u) { var x = DATA.units.filter(function (z) { return z[0] === u; })[0]; return x ? L(x[1], x[2]) : ''; }

   
  var LETTER = /[ء-غف-يٱ-ۓ]/;
  function splitWords(runs) {  
    var out = [], w = null, gap = false;
    runs.forEach(function (run) {
      var rule = run[1] || '';
      String(run[0]).split(/( )/).forEach(function (part) {
        if (!part) return;
        if (part === ' ') { gap = true; return; }
        if (w && gap && !LETTER.test(part)) { w.push([part, '']); gap = false; return; }
        if (gap || !w) { w = []; out.push(w); gap = false; }
        w.push([part, rule]);
      });
    });
    return out;
  }
  function wordHTML(w) { return w.map(function (p) { return p[1] ? '<span data-t="' + p[1] + '">' + esc(p[0]) + '</span>' : esc(p[0]); }).join(''); }
  function ayahHTML(runs, hit, cls) {
    var ws = splitWords(runs);
    return '<p class="tj-ayah tj ' + (cls || '') + '" dir="rtl" lang="ar">' + ws.map(function (w, i) {
      var h = hit && i >= hit[0] && i <= hit[1];
      return (h && i === hit[0] ? '<mark class="tj-hit">' : '') + '<span class="tj-w" data-i="' + i + '">' + wordHTML(w) + '</span>' + (h && i === hit[1] ? '</mark>' : '');
    }).join(' ') + '</p>';
  }
  var SN = null;  
  function arScript() { try { return /^(fa|ur|ps|sd|ug|ku|ckb)$/.test(JawnaSettings.lang()); } catch (_) { return false; } }
  function surahName(s) { if (!SN) return ''; var x = SN[s - 1]; return x ? (en() && !arScript() ? x[1] : x[0]) : ''; }
  function ref(s, a) { return L('سورة ', '') + (surahName(s) || num(s)) + ' · ' + num(a); }

   
  var RECS = [['12', 'الحصري (المعلّم)', 'Al-Husary · teaching'], ['6', 'محمود خليل الحصري', 'Al-Husary'], ['9', 'المنشاوي', 'Al-Minshawi'], ['7', 'مشاري العفاسي', 'Mishary Alafasy']];
  function reciter() { var r = null; try { r = localStorage.getItem(RK); } catch (_) {} return RECS.some(function (x) { return x[0] === r; }) ? r : '12'; }
  var au = null, cur = null, tim = {};
  function pad(n) { return ('00' + n).slice(-3); }
  function stopAudio() { if (au) { try { au.pause(); } catch (_) {} } if (cur && cur.btn) cur.btn.classList.remove('is-on'); cur = null; }
  function play(s, a, slow, btn) {
    if (cur && cur.btn === btn) { stopAudio(); return; }
    stopAudio(); var who = reciter(), key = who + ':' + s;
    if (!au) { au = new Audio(); au.preload = 'auto'; au.addEventListener('timeupdate', tick); au.addEventListener('ended', function () { if (cur) next(); }); }
    cur = { s: s, a: a, slow: slow, btn: btn, left: slow ? 3 : 1, who: who };
    if (btn) btn.classList.add('is-on', 'is-load');
    var tp = tim[key] || (tim[key] = getJSON('/quran/audio/' + who + '/' + pad(s) + '.json').catch(function (e) { delete tim[key]; throw e; }));
    tp.then(function (t) {
      if (!cur || cur.btn !== btn) return;
      var tt = t.timings && t.timings[a - 1]; if (!tt) throw new Error('no timing');
      cur.t0 = a === 1 ? 0 : tt[0] / 1000; cur.t1 = tt[1] / 1000;
      var src = '/quran/audio/' + who + '/' + pad(s) + '.mp3';
      if (au.getAttribute('src') !== src) au.src = src;
      au.playbackRate = slow ? 0.75 : 1; try { au.preservesPitch = true; au.webkitPreservesPitch = true; } catch (_) {}
       
      if ('mediaSession' in navigator && window.MediaMetadata) try { var rc = RECS.filter(function (x) { return x[0] === who; })[0]; navigator.mediaSession.metadata = new MediaMetadata({ title: ref(s, a), artist: rc ? L(rc[1], rc[2]) : '', album: L('المطوع', 'Al Mutawwa'), artwork: window.FawzReciterArt ? window.FawzReciterArt(who) : [] }); } catch (_) {}
      seekPlay();
    }).catch(function () { if (btn) btn.classList.remove('is-on', 'is-load'); cur = null; toast(L('تعذّر تشغيل الصوت. تأكد من الاتصال.', 'Could not play the audio. Check your connection.')); });
  }
  function seekPlay() { try { au.currentTime = cur.t0; } catch (_) {} var p = au.play(); if (p && p.catch) p.catch(function () { stopAudio(); }); if (cur.btn) setTimeout(function () { if (cur && cur.btn) cur.btn.classList.remove('is-load'); }, 400); }
  function next() { if (!cur) return; cur.left--; if (cur.left > 0) { setTimeout(function () { if (cur) seekPlay(); }, 700); try { au.pause(); } catch (_) {} } else stopAudio(); }
  function tick() { if (cur && cur.t1 && au.currentTime >= cur.t1 - 0.05) next(); }
  function toast(t) { try { if (window.JawnaUI && JawnaUI.toast) return JawnaUI.toast(t); } catch (_) {} var d = document.createElement('div'); d.className = 'tj-toast'; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2600); }

   
  var TJ_TAN = /[ً-ࣰٍ-ࣲٖٗٞ]/, TJ_NT = /ن|[ً-ࣰٍ-ࣲٖٗٞ]/;
  function tjBase(s) { return String(s).replace(/[^ء-ؿف-يٱ-ۓ]/g, ''); }
  function tjFirst(s) { var m = /[ء-ؿف-يٱ-ۓ]/.exec(s); return m ? m[0] : ''; }
  function tjNext(after, next) { return tjBase(after).replace(/[اىو]/g, '') ? tjFirst(after) : tjFirst(next); }
  function tjTail(prev) { var t = String(prev || '').replace(/[ۖ-ۭ‌\s]+$/, ''), l = tjBase(t).replace(/[اى]+$/, ''); if (TJ_TAN.test(t.slice(-4)) || /ن$/.test(l)) return 'idghamG'; if (/م$/.test(l)) return 'idghamS'; return ''; }
  function tjKind(txt, rule, rest, next, prev, first) {
    var i, nx, b = tjBase(txt), full = txt + rest, lead = full.slice(0, txt.length + /^[ً-ٰٟۖ-ۭ]*/.exec(rest)[0].length);
    if (rule === 'G') {
      if (/[ۭۢ]/.test(txt) && tjNext(rest, next) === 'ب') return 'iqlab';
      if (first && !/ن[ْۡ]?$/.test(txt) && !TJ_TAN.test(lead)) { var g = tjTail(prev); if (g) return g; }
      if (/[نم][ً-ِْ]?ّ/.test(txt + rest.slice(0, 2))) return 'ghunna';
      i = lead.search(TJ_NT);
      if (i >= 0) { nx = tjNext(full.slice(i + 1), next); return nx === 'ب' ? 'iqlab' : nx && 'ينمو'.indexOf(nx) >= 0 ? 'idghamG' : 'ikhfa'; }
      i = txt.indexOf('م');
      if (i >= 0) { nx = tjNext(txt.slice(i + 1) + rest, next); return nx === 'ب' ? 'shafawi' : nx === 'م' ? 'idghamS' : 'G'; }
      return 'G';
    }
    if (rule === 'S') {
      if (b === 'ٱل') return 'shamsi';
      if (b.charAt(0) === 'ٱ') return 'wasl';
      if (b === 'ل' && /^[َ-ِ]?[ء-ي][ً-ِ]?ّ/.test(txt.slice(1).replace(/^[ً-ْ]+/, '') + rest)) return 'shamsi';
      i = lead.search(TJ_NT);
      if (i >= 0) { nx = tjNext(full.slice(i + 1), next); if (nx === 'ل' || nx === 'ر') return 'idghamN'; }
      return 'silent';
    }
    if (rule === 'J' || rule === 'W') {
      var left = tjBase(rest);
      if (!left.replace(/[اى]/g, '') && /^[ءأإؤئآ]/.test(tjFirst(next))) return 'munfasil';
      if (rule === 'W') return 'W';
      return left.length <= 1 ? 'arid' : 'J';
    }
    return rule === 'L' || rule === 'N' || rule === 'R' || rule === 'Q' ? rule : '';
  }
  var KIND = {  
    ikhfa: ['إخفاء', 'Ikhfa', 'ikhfa', 'G'], iqlab: ['إقلاب', 'Iqlab', 'iqlab', 'G'], idghamG: ['إدغام بغنّة', 'Idgham with ghunnah', 'idgham', 'G'],
    idghamN: ['إدغام بلا غنّة', 'Idgham without ghunnah', 'idgham', 'S'], ghunna: ['غنّة (نّ مّ)', 'Ghunnah (doubled ن م)', 'ghunnah', 'G'],
    shafawi: ['إخفاء شفوي', 'Lip ikhfa', 'meem', 'G'], idghamS: ['إدغام شفوي', 'Meem into meem', 'meem', 'G'], wasl: ['همزة وصل', 'Joining hamza', 'wasl', 'S'],
    shamsi: ['لام شمسية', 'Sun letter lam', 'lam', 'S'], R: ['راء مفخّمة', 'Heavy ra', 'ra', 'R'], Q: ['قلقلة', 'Qalqalah', 'qalqalah', 'Q'],
    N: ['مدّ طبيعي', 'Natural madd', 'madd1', 'N'], W: ['مدّ متّصل', 'Connected madd', 'madd2', 'W'], munfasil: ['مدّ منفصل', 'Separated madd', 'madd2', 'W'],
    arid: ['مدّ عارض للسكون', 'Madd before a stop', 'madd3', 'J'], L: ['مدّ لازم', 'Necessary madd', 'madd4', 'L']
  };
  var TJ_TXT   = {
    L: ['مدّ لازم', 'Necessary madd', 'مُدّه ست حركات دائمًا، في الوصل والوقف.', 'Stretch it 6 counts, always.'],
    W: ['مدّ واجب متّصل', 'Connected madd', 'حرف مدّ بعده همزة في الكلمة نفسها: مُدّه ٤ أو ٥ حركات.', 'A madd letter with hamza after it in the same word: stretch 4 or 5 counts.'],
    munfasil: ['مدّ جائز منفصل', 'Separated madd', 'حرف المدّ في آخر الكلمة والتي بعدها تبدأ بهمزة: مُدّه ٤ أو ٥ حركات، ويجوز حركتان.', 'A madd letter ends the word and the next starts with hamza: 4 or 5 counts (2 is allowed).'],
    arid: ['مدّ عارض للسكون', 'Madd before a stop', 'إذا وقفت على هذه الكلمة فمُدّه ٢ أو ٤ أو ٦ حركات، وإذا وصلت فحركتان.', 'If you stop on this word stretch 2, 4 or 6 counts; reading on, 2 counts.'],
    J: ['مدّ جائز', 'Optional madd', 'يجوز مدّه ٢ أو ٤ أو ٦ حركات.', 'May be stretched 2, 4 or 6 counts.'],
    N: ['مدّ طبيعي', 'Natural madd', 'مُدّه حركتين فقط، بلا زيادة ولا نقص.', 'Stretch exactly 2 counts.'],
    ghunna: ['غُنّة', 'Ghunnah', 'نون أو ميم مشدّدة: أخرج الصوت من الأنف مقدار حركتين.', 'A doubled noon or meem: hum through the nose for 2 counts.'],
    ikhfa: ['إخفاء', 'Ikhfa (hiding)', 'لا تُظهر النون ولا تُدغمها: انطقها خفيّة من الأنف بغنّة حركتين، ثم الحرف التالي.', 'Do not say the noon clearly: hide it in the nose with a 2-count hum, then the next letter.'],
    iqlab: ['إقلاب', 'Iqlab', 'النون الساكنة أو التنوين قبل الباء تُقلب ميمًا خفيّة مع غنّة حركتين.', 'Noon sakin or tanween before ب becomes a hidden meem with a 2-count hum.'],
    idghamG: ['إدغام بغنّة', 'Idgham with ghunnah', 'أدخل النون أو التنوين في الحرف التالي (ي ن م و) مع غنّة حركتين.', 'Merge the noon or tanween into the next letter (ي ن م و) with a 2-count hum.'],
    shafawi: ['إخفاء شفوي', 'Lip ikhfa', 'الميم الساكنة قبل الباء: أطبق الشفتين بلطف وأخفِ الميم بغنّة حركتين.', 'Meem sakin before ب: close the lips lightly and hide the meem with a 2-count hum.'],
    idghamS: ['إدغام شفوي', 'Lip idgham', 'الميم الساكنة قبل ميم: تُدغم فيها مع غنّة حركتين.', 'Meem sakin before another meem: merge them with a 2-count hum.'],
    G: ['غُنّة', 'Ghunnah', 'انطقها بغنّة من الأنف مقدار حركتين.', 'Hum through the nose for 2 counts.'],
    wasl: ['همزة وصل', 'Connecting hamza', 'لا تُنطق إذا وصلت الكلمة بما قبلها، وتُنطق إذا بدأت بها.', 'Silent when joined to the word before; said only when you start with it.'],
    shamsi: ['لام شمسية', 'Sun letter lam', 'لا تُنطق اللام، وانتقل مباشرة إلى الحرف المشدّد بعدها.', 'Do not say the lam; go straight to the doubled letter after it.'],
    idghamN: ['إدغام بلا غنّة', 'Idgham without ghunnah', 'أدخل النون أو التنوين في اللام أو الراء بلا غنّة.', 'Merge the noon or tanween into ل or ر with no hum.'],
    silent: ['حرف لا يُنطق', 'Silent letter', 'هذا الحرف يُكتب ولا يُقرأ.', 'Written but not read.'],
    R: ['تفخيم الراء', 'Heavy ra', 'انطق الراء مفخّمة بملء الفم.', 'Say the ra heavy, with a full mouth.'],
    Q: ['قلقلة', 'Qalqalah', 'حرف من «قطب جد» ساكن: انطقه بنبرة ارتداد خفيفة دون حركة.', 'A still letter of ق ط ب ج د: give it a light bounce, with no vowel.']
  };
  function whyK(k) { var d = TJ_TXT[k === 'ghunna' ? 'ghunna' : k]; return L(KIND[k][0], KIND[k][1]) + (d ? ': ' + L(d[2], d[3]) : ''); }
  var COUNT = { N: '2', W: '4-5', munfasil: '4-5', arid: '2-4-6', L: '6' };
  function countTxt(c) { return { '2': L('حركتان', '2 counts'), '4-5': L('٤ أو ٥', '4 or 5'), '2-4-6': L('٢ أو ٤ أو ٦', '2, 4 or 6'), '6': L('٦ حركات', '6 counts') }[c]; }
   
  var BANK = null;
  function bank() {
    if (BANK) return BANK; BANK = [];
    Object.keys(POOL).forEach(function (s) {
      POOL[s].forEach(function (runs, ai) {
        var ws = splitWords(runs), texts = ws.map(function (w) { return w.map(function (p) { return p[0]; }).join(''); });
        ws.forEach(function (w, wi) {
          var seen = {};
          w.forEach(function (p, k) {
            if (!p[1]) return;
            var kind = tjKind(p[0], p[1], w.slice(k + 1).map(function (x) { return x[0]; }).join(''), texts[wi + 1] || '', texts[wi - 1] || '', k === 0);
            if (!KIND[kind] || seen[kind]) return; seen[kind] = 1;
            if (kind === 'arid' && wi !== ws.length - 1) return;  
            BANK.push({ s: +s, a: ai + 1, wi: wi, kind: kind, k: k });
          });
        });
      });
    });
    return BANK;
  }
  function loadPool() { return poolP || (poolP = getJSON(POOL_URL).then(function (p) { POOL = p; return p; })); }
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

   
  function qName(kinds) {  
    var b = bank().filter(function (x) { return kinds.indexOf(x.kind) >= 0; }); if (!b.length) return null;
    var it = rnd(b), runs = POOL[it.s][it.a - 1], k = KIND[it.kind];
    var others = shuffle(Object.keys(KIND).filter(function (x) { return KIND[x][0] !== k[0] && KIND[x][3] === k[3]; }));
    if (others.length < 3) others = others.concat(shuffle(Object.keys(KIND).filter(function (x) { return KIND[x][3] !== k[3] && others.indexOf(x) < 0; })));
    var opts = shuffle([it.kind].concat(others.slice(0, 3)));
    return { type: 'name', it: it, runs: runs, focus: it.wi, opts: opts.map(function (o) { return [o, L(KIND[o][0], KIND[o][1])]; }), ans: it.kind,
      why: whyK(it.kind), lesson: k[2], q: L('ما حكم الحروف الملوّنة في الكلمة المحدّدة؟', 'What is the rule of the coloured letters in the marked word?') };
  }
  function qCount() {
    var b = bank().filter(function (x) { return COUNT[x.kind]; }); var it = rnd(b), c = COUNT[it.kind];
    return { type: 'count', it: it, runs: POOL[it.s][it.a - 1], focus: it.wi, opts: ['2', '4-5', '2-4-6', '6'].map(function (o) { return [o, countTxt(o)]; }), ans: c,
      why: whyK(it.kind), lesson: KIND[it.kind][2], q: L('كم حركة يُمدّ المدّ في الكلمة المحدّدة؟', 'How many counts for the madd in the marked word?') };
  }
  function qTap(kind) {  
    var b = bank().filter(function (x) { return x.kind === kind; }); if (!b.length) return null;
    var it = rnd(b), runs = POOL[it.s][it.a - 1], ws = splitWords(runs);
    if (ws.length > 14) { it = rnd(b); runs = POOL[it.s][it.a - 1]; ws = splitWords(runs); }
    var good = {}; bank().forEach(function (x) { if (x.s === it.s && x.a === it.a && x.kind === kind) good[x.wi] = 1; });
    return { type: 'tap', it: it, runs: runs, good: good, ans: it.wi, why: whyK(kind), lesson: KIND[kind][2],
      q: L('اضغط على كلمة فيها: ', 'Tap a word with: ') + L(KIND[kind][0], KIND[kind][1]) };
  }
  function qStatic(l) {  
    if (l.id === 'makharij') { var ar = rnd(l.areas), lets = ar[3].split(/[ ·]+/).filter(Boolean); return { type: 'pick', q: L('من أين يخرج الحرف «' + rnd(lets) + '»؟', 'Where does the letter «' + rnd(lets) + '» come from?'), opts: shuffle(l.areas.map(function (x) { return [x[0], L(x[1], x[2])]; })), ans: ar[0], why: L(ar[1], ar[2]) + ': ' + ar[3], lesson: l.id }; }
    if (l.id === 'sifat') { var r = rnd(l.tbl); return { type: 'pick', q: L('ما الصفة التي حروفها «' + r[2] + '»؟', 'Which quality has the letters «' + r[2] + '»?'), opts: shuffle([r].concat(shuffle(l.tbl.filter(function (x) { return x !== r; })).slice(0, 3))).map(function (x) { return [x[0], L(x[0], x[1])]; }), ans: r[0], why: L(r[0], r[1]) + ': ' + r[2], lesson: l.id }; }
    if (l.id === 'waqf') { var g = rnd(l.signs); return { type: 'pick', q: L('ماذا تعني العلامة «' + g[0] + '»؟', 'What does the sign «' + g[0] + '» mean?'), opts: shuffle([g].concat(shuffle(l.signs.filter(function (x) { return x !== g; })).slice(0, 3))).map(function (x) { return [x[0], L(x[1], x[2])]; }), ans: g[0], why: L(g[1], g[2]), lesson: l.id }; }
    var ex = rnd(l.ex); if (!ex) return null;  
    var unit = DATA.lessons.filter(function (x) { return x.u === l.u && x.ex.length && x.id !== 'makharij' && x.id !== 'sifat'; });
    var opts = shuffle([l].concat(shuffle(unit.filter(function (x) { return x !== l; })).slice(0, 3)));
    if (opts.length < 2) return null;
    return { type: 'name', runs: ex.r, focus: ex.w, it: { s: ex.s, a: ex.a }, opts: opts.map(function (x) { return [x.id, T(x.t)]; }), ans: l.id, why: T(l.t) + ' · ' + T(ex.n), lesson: l.id, q: L('ما الحكم في الكلمة المحدّدة؟', 'Which rule is in the marked words?') };
  }
  function introQs(l) {  
    function P(qa, qe, o, why) { return { type: 'pick', q: L(qa, qe), opts: shuffle(o.map(function (x, i) { return [i, L(x[0], x[1])]; })), ans: 0, why: why, lesson: l.id }; }
    var p = l.p || [];
    return shuffle([
      P('ما هو التجويد؟', 'What is tajweed?', [['إخراج كل حرف من مخرجه وإعطاؤه حقّه من الصفات', 'Saying every letter from its place with its qualities'], ['القراءة بسرعة', 'Reading fast'], ['تحسين الصوت فقط', 'Only a beautiful voice'], ['حفظ القرآن', 'Memorising the Quran']], p[0] && T(p[0])),
      P('ما حكم قراءة القرآن مجوَّدًا؟', 'What is the ruling on reading the Quran correctly?', [['واجبة على كل قارئ بقدر استطاعته', 'Due on every reader as far as they can'], ['مستحبة فقط', 'Only recommended'], ['ليست مطلوبة', 'Not required'], ['للعلماء فقط', 'Only for scholars']], p[1] && T(p[1])),
      P('ما حكم تعلّم أحكام التجويد نظريًا؟', 'What is the ruling on learning the theory of tajweed?', [['فرض كفاية', 'A communal duty'], ['فرض على كل مسلم', 'Due on every Muslim'], ['مكروه', 'Disliked'], ['لا حكم له', 'No ruling']], p[1] && T(p[1])),
      P('ما اللحن الذي يغيّر حرفًا أو حركة؟', 'Which mistake changes a letter or a vowel?', [['اللحن الجليّ', 'The clear mistake (lahn jali)'], ['اللحن الخفيّ', 'The hidden mistake (lahn khafi)'], ['ليس لحنًا', 'It is not a mistake']], p[2] && T(p[2])),
      P('ترك الغنة أو المد من أي نوع؟', 'Dropping a ghunnah or a madd is which kind of mistake?', [['اللحن الخفيّ', 'The hidden mistake (lahn khafi)'], ['اللحن الجليّ', 'The clear mistake (lahn jali)'], ['ليس لحنًا', 'It is not a mistake']], p[2] && T(p[2]))
    ]);
  }
  function lessonQs(l) {
    if (l.id === 'intro' && !(l.k || []).length) return introQs(l);
    var qs = [], kinds = (l.k || []).filter(function (k) { return KIND[k]; });
    for (var i = 0; i < 5; i++) {
      var q = null;
      if (kinds.length) q = i === 3 && kinds.length === 1 ? qTap(kinds[0]) : (/^madd/.test(l.id) && i % 2) ? qCount() : qName(kinds);
      if (!q) q = qStatic(l);
      if (q) qs.push(q);
    }
    return qs;
  }

   
  function home() {
    stopAudio(); setTitle(L('تعلّم التجويد', 'Learn Tajweed'));
    var s = st(), total = DATA.lessons.length, done = DATA.lessons.filter(function (l) { return s.done[l.id]; }).length, pct = Math.round(done / total * 100), sk = streak(s);
    var nextL = DATA.lessons.filter(function (l) { return !s.done[l.id]; })[0], last = s.last && lesson(s.last);
    var h = '<div class="tj-wrap"><div class="tj-hero"><div class="tj-ring" style="--p:' + pct + '"><b>' + num(pct) + '%</b></div><div class="tj-hero__t"><b>' + esc(L('رواية حفص عن عاصم', 'Hafs \'an \'Asim')) + '</b><span>' +
      esc(L(num(done) + ' من ' + num(total) + ' درسًا', done + ' of ' + total + ' lessons')) + '</span><span class="tj-stats"><i>🔥 ' + num(sk) + '</i><i>⭐ ' + num(s.xp) + '</i></span></div></div>';
    var resume = last && !s.done[last.id] ? last : nextL;
    if (resume) h += '<div class="tj-list"><a class="j-row" href="#l=' + resume.id + '"><span class="j-row__icon j-row__icon--soft" style="--c:var(--j-tint)">' + icon('i-bookmark-fill') + '</span><span class="j-row__body"><span class="j-row__title">' + esc(done ? L('أكمل من حيث توقفت', 'Continue where you stopped') : L('ابدأ الدرس الأول', 'Start the first lesson')) + '</span><span class="j-row__sub">' + esc(T(resume.t)) + '</span></span>' + chev() + '</a></div>';
    h += '<div class="tj-cards"><a class="tj-card" href="#p"><span class="tj-card__i">🎯</span><b>' + esc(L('تدريب', 'Practice')) + '</b><small>' + esc(L('اختبارات من آيات حقيقية', 'Quizzes on real ayahs')) + '</small></a>' +
      '<a class="tj-card" href="#books"><span class="tj-card__i">📚</span><b>' + esc(L('كتب مجانية', 'Free books')) + '</b><small>' + esc(L('متون وشروح للتحميل', 'Classic texts to read')) + '</small></a>' +
      '<a class="tj-card" href="#colors"><span class="tj-card__i tj-dots"><i style="background:var(--t-G)"></i><i style="background:var(--t-W)"></i><i style="background:var(--t-R)"></i></span><b>' + esc(L('دليل الألوان', 'Colour guide')) + '</b><small>' + esc(L('ألوان مصحف التجويد', 'The Quran\'s tajweed colours')) + '</small></a></div>';
    DATA.units.forEach(function (u, ui) {
      var ls = DATA.lessons.filter(function (l) { return l.u === u[0]; }), ud = ls.filter(function (l) { return s.done[l.id]; }).length;
      h += '<h2 class="tj-unit"><span>' + num(ui + 1) + '</span>' + esc(L(u[1], u[2])) + '<small>' + num(ud) + '/' + num(ls.length) + '</small></h2><div class="tj-list">';
      ls.forEach(function (l) {
        var dn = !!s.done[l.id];
        h += '<a class="j-row tj-lrow' + (dn ? ' is-done' : '') + '" href="#l=' + l.id + '"><span class="tj-sw' + (l.c ? '' : ' tj-sw--none') + '" style="' + (l.c ? '--c:var(--t-' + l.c + ')' : '') + '">' + (dn ? '✓' : '') + '</span><span class="j-row__body"><span class="j-row__title">' + esc(T(l.t)) + '</span></span>' + chev() + '</a>';
      });
      h += '</div>';
    });
    h += '</div>';
    app.innerHTML = h; scrollTo(0, 0); fitCards();
  }
   
  function fitCards() {
    var run = function () {
      var cs = [].slice.call(app.querySelectorAll('.tj-card')); if (!cs.length) return;
      ['b', 'small'].forEach(function (sel) {
        var es = cs.map(function (c) { return c.querySelector(sel); }).filter(Boolean); if (!es.length) return;
        var cx = fitCards.cx || (fitCards.cx = document.createElement('canvas').getContext('2d'));
        var over = function () { return es.some(function (e) { var st = getComputedStyle(e), w = e.clientWidth - 1; cx.font = st.fontWeight + ' ' + st.fontSize + ' ' + st.fontFamily; return e.textContent.split(/\s+/).some(function (t) { return t && !/[\u0E00-\u0EFF\u1000-\u109F\u3000-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF]/.test(t) && cx.measureText(t).width > w;   }); }); };
        es.forEach(function (e) { e.style.fontSize = ''; e.style.minWidth = '0'; e.style.overflowWrap = 'normal'; e.style.hyphens = 'manual'; });
        if (sel === 'b') cs.forEach(function (c) { c.style.paddingInline = ''; });
        var f = parseFloat(getComputedStyle(es[0]).fontSize), min = 10;
        while (over() && f > min) {
          if (sel === 'b' && f <= 14 && !cs[0].style.paddingInline) cs.forEach(function (c) { c.style.paddingInline = '8px'; });
          else { f -= 0.5; es.forEach(function (e) { e.style.fontSize = f + 'px'; }); }
        }
        es.forEach(function (e) { e.style.overflowWrap = ''; e.style.hyphens = ''; });
      });
    };
    run(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
    if (!fitCards.on) { fitCards.on = 1; addEventListener('resize', function () { if (app.querySelector('.tj-card')) run(); }); }
  }

   
  var MOUTH = '<svg class="tj-mouth" viewBox="0 0 320 300" role="img" aria-label="">' +
    '<path class="tj-m-head" d="M70 40 C110 6 210 4 250 40 C282 70 290 120 280 160 L300 200 L276 210 L282 236 C284 254 270 262 252 262 L228 262 L224 296 L120 296 L120 240 C84 226 64 196 60 160 C56 120 50 70 70 40Z"/>' +
    '<path data-a="khayshum" class="tj-m-a" d="M210 70 C238 70 262 92 274 128 L250 136 C240 112 226 100 206 98Z"/>' +
    '<path data-a="halq" class="tj-m-a" d="M150 160 C160 160 168 170 170 196 L172 292 L134 292 L134 200 C134 176 140 160 150 160Z"/>' +
    '<path data-a="jawf" class="tj-m-a" d="M150 150 C190 148 236 156 256 176 C236 196 196 198 172 196 C168 176 160 162 150 150Z"/>' +
    '<path data-a="lisan" class="tj-m-a" d="M168 200 C200 202 238 198 262 186 C272 196 270 210 254 216 C220 226 190 224 170 218Z"/>' +
    '<path data-a="shafah" class="tj-m-a" d="M272 166 C290 170 300 186 296 200 L276 206 L284 236 C278 244 270 244 262 238 L268 214 C276 206 280 190 272 166Z"/>' +
    '<text x="236" y="86">5</text><text x="146" y="250">2</text><text x="206" y="178">1</text><text x="212" y="214">3</text><text x="288" y="192">4</text></svg>';
  function lessonView(id) {
    var l = lesson(id); if (!l) return go('');
    stopAudio(); setTitle(T(l.t));
    var s = st(); s.last = id; save(s);
    var idx = DATA.lessons.indexOf(l);
    var h = '<div class="tj-wrap"><button class="tj-crumb" type="button" data-up="">' + esc(document.documentElement.dir === 'rtl' ? '›' : '‹') + ' ' + esc(unitName(l.u)) + '</button>';
    h += '<div class="tj-lhead">' + (l.c ? '<span class="tj-chip" style="--c:var(--t-' + l.c + ')"><i></i>' + esc(L('لونه في المصحف', 'Its colour in the Quran')) + '</span>' : '') + '<span class="tj-step">' + esc(L('الدرس ' + num(idx + 1) + ' من ' + num(DATA.lessons.length), 'Lesson ' + (idx + 1) + ' of ' + DATA.lessons.length)) + '</span></div>';
    h += '<div class="tj-body">' + l.p.map(function (p) { return '<p>' + esc(T(p)) + '</p>'; }).join('') + '</div>';
    if (l.letters) h += '<div class="tj-letters" dir="rtl" lang="ar">' + l.letters.split(' ').map(function (x) { return x === '·' ? '<i class="tj-sep"></i>' : '<span' + (l.c ? ' style="color:var(--t-' + l.c + ')"' : '') + '>' + esc(x) + '</span>'; }).join('') + '</div>';
    if (l.svg) {
      h += '<div class="tj-diagram">' + MOUTH + '<div class="tj-areas">' + l.areas.map(function (a, i) {
        return '<button type="button" class="tj-area" data-area="' + a[0] + '"><span class="tj-area__n">' + num(i + 1) + '</span><span class="tj-area__b"><b>' + esc(L(a[1], a[2])) + '</b><span class="tj-area__l" dir="rtl" lang="ar">' + esc(a[3]) + '</span><small>' + esc(L(a[4], a[5])) + '</small></span></button>';
      }).join('') + '</div></div>';
    }
    if (l.tbl) h += '<div class="tj-list tj-tbl">' + l.tbl.map(function (r) { return '<div class="tj-trow"><b>' + esc(L(r[0], r[1])) + '</b><span class="tj-tl" dir="rtl" lang="ar">' + esc(r[2]) + '</span><small>' + esc(L(r[3], r[4])) + '</small></div>'; }).join('') + '</div>';
    if (l.signs) h += '<div class="tj-list tj-tbl">' + l.signs.map(function (r) { return '<div class="tj-trow tj-sign"><span class="tj-signg" dir="rtl" lang="ar">' + esc(r[0]) + '</span><small>' + esc(L(r[1], r[2])) + '</small></div>'; }).join('') + '</div>';
    if (l.ex.length) {
      h += '<h2 class="tj-sub">' + esc(L('أمثلة من القرآن', 'Examples from the Quran')) + '</h2>';
      l.ex.forEach(function (e, i) {
        h += '<div class="tj-ex">' + ayahHTML(e.r, e.w) + '<div class="tj-exf"><span class="tj-exn">' + esc(T(e.n)) + '<small>' + esc(ref(e.s, e.a)) + '</small></span><span class="tj-exb">' +
          '<button type="button" class="tj-ib" data-play="' + i + '" aria-label="' + esc(L('استمع', 'Listen')) + '">' + icon('i-play') + '</button>' +
          '<button type="button" class="tj-ib" data-slow="' + i + '" aria-label="' + esc(L('ببطء ٣ مرات', 'Slow, 3 times')) + '"><span aria-hidden="true">🐢</span></button>' +
          '<a class="tj-ib" href="/islam/tasmee/?s=' + e.s + '&a=' + e.a + '&to=' + e.a + '&returnTo=' + encodeURIComponent('/islam/tajweed/#l=' + l.id) + '" aria-label="' + esc(L('سمّع الآية', 'Recite it')) + '">' + icon('i-mic') + '</a></span></div></div>';
      });
      h += '<div class="tj-rec">' + esc(L('القارئ: ', 'Reciter: ')) + RECS.map(function (r) { return '<button type="button" class="tj-pill" data-rec="' + r[0] + '" aria-pressed="' + (reciter() === r[0]) + '">' + esc(L(r[1], r[2])) + '</button>'; }).join('') + '</div>';
    }
    h += '<div id="tj-quiz"></div>';
    var nx = DATA.lessons[idx + 1];
    h += '<button class="tj-next" type="button" data-go="' + (nx ? '#l=' + nx.id : '#p') + '">' + esc(nx ? L('التالي: ', 'Next: ') + T(nx.t) : L('إلى التدريب', 'Go to practice')) + chev() + '</button>';
    app.innerHTML = h + '</div>'; scrollTo(0, 0);
    app._ex = l.ex;
    var box = document.getElementById('tj-quiz');
    box.innerHTML = '<div class="tj-quizcta"><b>' + esc(L('اختبر نفسك', 'Check yourself')) + '</b><span>' + esc(L('٥ أسئلة سريعة. انجح لتعليم الدرس كمكتمل.', '5 quick questions. Pass to mark this lesson done.')) + '</span><button type="button" class="tj-btn" data-quiz="' + l.id + '">' + esc(s.done[l.id] ? L('أعد الاختبار', 'Try again') : L('ابدأ', 'Start')) + '</button></div>';
  }

   
  var Z = null;
  function startQuiz(box, qs, onEnd) { Z = { box: box, qs: qs.filter(Boolean), i: 0, ok: 0, onEnd: onEnd }; if (!Z.qs.length) { box.innerHTML = '<p class="tj-empty">' + esc(L('لا أسئلة الآن.', 'No questions right now.')) + '</p>'; return; } showQ(); }
  function showQ() {
    var q = Z.qs[Z.i], h = '<div class="tj-q"><div class="tj-qbar"><i style="width:' + Math.round(Z.i / Z.qs.length * 100) + '%"></i></div><p class="tj-qq">' + esc(q.q) + '</p>';
    if (q.runs) h += ayahHTML(q.runs, q.type === 'tap' ? null : (Array.isArray(q.focus) ? q.focus : [q.focus, q.focus]), q.type === 'tap' ? 'tj-plain tj-tapable' : 'tj-focus');
    if (q.it && q.it.s) h += '<p class="tj-qref">' + esc(ref(q.it.s, q.it.a)) + '</p>';
    if (q.opts) h += '<div class="tj-opts">' + q.opts.map(function (o) { return '<button type="button" class="tj-opt" data-opt="' + esc(o[0]) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>';
    h += '<div class="tj-fb" hidden></div></div>';
    Z.box.innerHTML = h; Z.done = false;
    Z.box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function answer(val, el) {
    if (!Z || Z.done) return; Z.done = true;
    var q = Z.qs[Z.i], ok = q.type === 'tap' ? !!q.good[val] : String(val) === String(q.ans);
    if (ok) Z.ok++; haptic();
    if (q.type === 'tap') {
      var p = Z.box.querySelector('.tj-ayah'); p.classList.remove('tj-plain'); p.classList.add('tj-shown');
      Object.keys(q.good).forEach(function (wi) { var w = p.querySelector('.tj-w[data-i="' + wi + '"]'); if (w) w.classList.add('tj-good'); });
      if (!ok && el) el.classList.add('tj-bad');
    } else {
      Z.box.querySelectorAll('.tj-opt').forEach(function (b) { var v = b.getAttribute('data-opt'); if (v === String(q.ans)) b.classList.add('is-ok'); else if (b === el) b.classList.add('is-no'); b.disabled = true; });
    }
    var fb = Z.box.querySelector('.tj-fb'); fb.hidden = false; fb.className = 'tj-fb ' + (ok ? 'is-ok' : 'is-no');
    fb.innerHTML = '<b>' + esc(ok ? L('أحسنت!', 'Well done!') : L('ليس تمامًا', 'Not quite')) + '</b><span>' + esc(q.why) + '</span><span class="tj-fbb">' +
      (q.it && q.it.s ? '<button type="button" class="tj-ib" data-qplay="1" aria-label="' + esc(L('استمع', 'Listen')) + '">' + icon('i-play') + '</button>' : '') +
      (q.lesson && Z.onEnd.practice ? '<a class="tj-pill" href="#l=' + q.lesson + '">' + esc(L('الدرس', 'Lesson')) + '</a>' : '') +
      '<button type="button" class="tj-btn" data-qnext="1">' + esc(Z.i + 1 < Z.qs.length ? L('التالي', 'Next') : L('النتيجة', 'Result')) + '</button></span>';
  }
  function nextQ() { stopAudio(); Z.i++; if (Z.i < Z.qs.length) showQ(); else Z.onEnd(Z.ok, Z.qs.length); }

  function practice(mode) {
    stopAudio(); setTitle(L('تدريب', 'Practice'));
    var h = '<div class="tj-wrap"><button class="tj-crumb" type="button" data-up="">' + esc(document.documentElement.dir === 'rtl' ? '›' : '‹') + ' ' + esc(L('تعلّم التجويد', 'Learn Tajweed')) + '</button>';
    if (!mode) {
      var s = st();
      h += '<p class="tj-lead">' + esc(L('كل سؤال من آية حقيقية من جزء عمّ والفاتحة، بنفس ألوان المصحف. ١٠ أسئلة لكل جولة.', 'Every question is a real ayah from Juz \'Amma and al-Fatihah, in the Quran\'s own colours. 10 questions a round.')) + '</p><div class="tj-list">';
      [['mix', '🎯', 'اسم الحكم', 'Name the rule', 'ما حكم الحروف الملوّنة؟', 'Which rule are the coloured letters?'],
       ['count', '⏱️', 'كم حركة؟', 'How many counts?', 'مقدار المدّ في الكلمة', 'The length of the madd'],
       ['tap', '👆', 'اضغط على الكلمة', 'Tap the word', 'جد القلقلة والغنّة والإخفاء…', 'Find the qalqalah, ghunnah, ikhfa…'],
       ['noon', '🟢', 'النون الساكنة والتنوين', 'Noon sakinah & tanween', 'إخفاء، إقلاب، إدغام', 'Ikhfa, iqlab, idgham']].forEach(function (m) {
        h += '<a class="j-row" href="#p=' + m[0] + '"><span class="tj-emo" aria-hidden="true">' + m[1] + '</span><span class="j-row__body"><span class="j-row__title">' + esc(L(m[2], m[3])) + '</span><span class="j-row__sub">' + esc(L(m[4], m[5])) + (s.best[m[0]] != null ? ' · ' + esc(L('أفضل ', 'best ')) + num(s.best[m[0]]) + '/' + num(10) : '') + '</span></span>' + chev() + '</a>';
      });
      app.innerHTML = h + '</div></div>'; scrollTo(0, 0); return;
    }
    app.innerHTML = h + '<div id="tj-pq"><p class="tj-empty">…</p></div></div>'; scrollTo(0, 0);
    loadPool().then(function () {
      var qs = [], all = Object.keys(KIND), tapK = ['Q', 'ghunna', 'ikhfa', 'shamsi', 'R', 'iqlab'], noonK = ['ikhfa', 'iqlab', 'idghamG', 'idghamN'];
      for (var i = 0; i < 10; i++) qs.push(mode === 'count' ? qCount() : mode === 'tap' ? qTap(rnd(tapK)) : mode === 'noon' ? qName(noonK) : qName(all));
      var end = function (ok, n) {
        var s = st(); s.xp += ok * 10; markDay(s); if (s.best[mode] == null || ok > s.best[mode]) s.best[mode] = ok; save(s);
        document.getElementById('tj-pq').innerHTML = resultHTML(ok, n, '#p=' + mode);
      };
      end.practice = true;
      startQuiz(document.getElementById('tj-pq'), qs, end);
    }).catch(function () { document.getElementById('tj-pq').innerHTML = '<p class="tj-empty">' + esc(L('تعذّر التحميل. تأكد من الاتصال.', 'Could not load. Check your connection.')) + '</p>'; });
  }
  function resultHTML(ok, n, again, extra) {
    var pct = Math.round(ok / n * 100);
    return '<div class="tj-res"><div class="tj-ring" style="--p:' + pct + '"><b>' + num(ok) + '/' + num(n) + '</b></div><b>' + esc(pct >= 80 ? L('ممتاز! ما شاء الله', 'Excellent!') : pct >= 50 ? L('جيد، واصل', 'Good, keep going') : L('راجع الدرس وحاول مرة أخرى', 'Review the lesson and try again')) + '</b><span>+' + num(ok * 10) + ' ⭐</span>' + (extra || '') +
      '<div class="tj-resb"><button type="button" class="tj-btn" data-go="' + again + '" data-again="1">' + esc(L('مرة أخرى', 'Again')) + '</button><button type="button" class="tj-pill" data-up="">' + esc(L('القائمة', 'Menu')) + '</button></div></div>';
  }

   
  function colors() {
    stopAudio(); setTitle(L('دليل الألوان', 'Colour guide'));
    var G = [['G', 'الإخفاء والإقلاب والإدغام بغنّة والغنّة', 'Ikhfa, iqlab, idgham with ghunnah, ghunnah', 'ikhfa'], ['S', 'ما لا يُلفظ: همزة الوصل، اللام الشمسية، الإدغام بلا غنّة', 'Not said: joining hamza, sun lam, idgham without ghunnah', 'lam'],
      ['N', 'مدّ طبيعي: حركتان', 'Natural madd: 2 counts', 'madd1'], ['W', 'مدّ واجب متّصل ومنفصل: ٤ أو ٥', 'Madd before hamza: 4 or 5', 'madd2'], ['J', 'مدّ جائز (عارض للسكون): ٢ أو ٤ أو ٦', 'Madd at a stop: 2, 4 or 6', 'madd3'],
      ['L', 'مدّ لازم: ٦ حركات', 'Necessary madd: 6 counts', 'madd4'], ['R', 'تفخيم الراء', 'Heavy ra', 'ra'], ['Q', 'قلقلة', 'Qalqalah', 'qalqalah']];
    var h = '<div class="tj-wrap"><button class="tj-crumb" type="button" data-up="">' + esc(document.documentElement.dir === 'rtl' ? '›' : '‹') + ' ' + esc(L('تعلّم التجويد', 'Learn Tajweed')) + '</button><p class="tj-lead">' + esc(L('هذه ألوان «التجويد الملوّن» في قارئ القرآن بالتطبيق. فعّلها من إعدادات الصفحة في القرآن.', 'These are the "Tajweed colours" of the app\'s Quran reader. Turn them on in the Quran page settings.')) + '</p><div class="tj-list">';
    G.forEach(function (g) { h += '<a class="j-row" href="#l=' + g[3] + '"><span class="tj-sw" style="--c:var(--t-' + g[0] + ')"></span><span class="j-row__body"><span class="j-row__title" style="color:var(--t-' + g[0] + ')">' + esc(L(g[1], g[2])) + '</span></span>' + chev() + '</a>'; });
    h += '</div><a class="tj-next" href="/quran/">' + esc(L('افتح القرآن', 'Open the Quran')) + chev() + '</a></div>';
    app.innerHTML = h; scrollTo(0, 0);
  }

   
  var BOOKS = [
    ['متن تحفة الأطفال والغلمان', 'Tuhfat al-Atfal (poem)', 'سليمان الجمزوري (نظمها سنة ١١٩٨هـ)', 'al-Jamzuri (written 1198 AH)', 'منظومة ٦١ بيتًا في أحكام النون والميم والمدود، أشهر متن للمبتدئين.', '61-line poem on noon, meem and madd; the classic first text.', 'https://archive.org/details/20200217_20200217_0819'],
    ['المقدمة الجزرية', 'al-Muqaddimah al-Jazariyyah', 'ابن الجزري (ت ٨٣٣هـ)', 'Ibn al-Jazari (d. 833 AH)', 'المتن الأساس في المخارج والصفات وأحكام التجويد.', 'The core poem on makharij, sifat and tajweed rules.', 'https://archive.org/details/sa71mir_gmail_201906'],
    ['The Jazariyyah Poem (عربي + English)', 'The Jazariyyah Poem (Arabic + English)', 'ابن الجزري · ترجمة إنجليزية', 'Ibn al-Jazari · English translation', 'المقدمة الجزرية مع ترجمة إنجليزية.', 'The Jazariyyah with an English translation.', 'https://archive.org/details/45843565TheJazariyyahTajweedPoem'],
    ['التمهيد في علم التجويد', 'al-Tamhid fi \'Ilm al-Tajwid', 'ابن الجزري (ت ٨٣٣هـ)', 'Ibn al-Jazari (d. 833 AH)', 'كتاب نثري موسّع للمؤلف نفسه.', 'His longer prose book on tajweed.', 'https://archive.org/details/tajweed_20131226'],
    ['نهاية القول المفيد في علم التجويد', 'Nihayat al-Qawl al-Mufid', 'محمد مكي نصر الجريسي (ت ١٣٢٢هـ)', 'Muhammad Makki Nasr (d. 1322 AH)', 'مرجع جامع مفصّل.', 'A full, detailed reference.', 'https://archive.org/details/tajweed_20131222_1024'],
    ['هداية المستفيد في أحكام التجويد', 'Hidayat al-Mustafid', 'محمد المحمود أبو ريمة', 'Muhammad al-Mahmud Abu Rimah', 'سؤال وجواب، سهل للمبتدئ (ملكية عامة على أرشيف الإنترنت).', 'Question and answer, easy for beginners (public domain on archive.org).', 'https://archive.org/details/Hidayatul-Mustafid'],
    ['الملخص المفيد في علم التجويد', 'al-Mulakhkhas al-Mufid', 'محمد أحمد معبد', 'Muhammad Ahmad Ma\'bad', 'ملخّص منظّم بجداول، مناسب للمراجعة.', 'A neat summary with tables, good for review.', 'https://archive.org/details/tajweed_20131223_0703'],
    ['غاية المريد في علم التجويد', 'Ghayat al-Murid', 'عطية قابل نصر', '\'Atiyyah Qabil Nasr', 'كتاب تعليمي شامل يُدرَّس في المعاهد.', 'A complete teaching book used in institutes.', 'https://archive.org/details/tajweed_20131222_1321'],
    ['أحكام قراءة القرآن الكريم', 'Ahkam Qira\'at al-Quran', 'محمود خليل الحصري (ت ١٤٠١هـ)', 'Mahmoud Khalil al-Husary (d. 1401 AH)', 'من القارئ المعلّم نفسه الذي تسمعه في الدروس.', 'By the teaching reciter you hear in the lessons.', 'https://archive.org/details/kamalkhamash_aol_20170528_0156']
  ];
   
  var INAPP = [['tjtuhfa', 'تحفة الأطفال والغلمان', 'Tuhfat al-Atfal', 'الجمزوري', 'al-Jamzuri'], ['tjjazari', 'المقدمة الجزرية', 'al-Muqaddimah al-Jazariyyah', 'ابن الجزري', 'Ibn al-Jazari'], ['tjghaya', 'غاية المريد في علم التجويد', 'Ghayat al-Murid', 'عطية قابل نصر', "'Atiyyah Qabil Nasr"], ['tjbughya', 'بغية المستفيد في علم التجويد', 'Bughyat al-Mustafid', 'ابن بلبان', 'Ibn Balban'], ['tjamid', 'العميد في علم التجويد', "al-'Amid fi 'Ilm al-Tajwid", 'محمود علي بسة', "Mahmud 'Ali Bassah"], ['tjtamhid', 'التمهيد في علم التجويد', "al-Tamhid fi 'Ilm al-Tajwid", 'ابن الجزري', 'Ibn al-Jazari'], ['tjtahdid', 'التحديد في الإتقان والتجويد', 'al-Tahdid', 'أبو عمرو الداني', "Abu 'Amr al-Dani"]];
  function books() {
    stopAudio(); setTitle(L('كتب التجويد المجانية', 'Free tajweed books'));
    var h = '<div class="tj-wrap"><button class="tj-crumb" type="button" data-up="">' + esc(document.documentElement.dir === 'rtl' ? '›' : '‹') + ' ' + esc(L('تعلّم التجويد', 'Learn Tajweed')) + '</button><p class="tj-lead">' + esc(L('سبعة كتب تقرؤها داخل التطبيق دون إنترنت، وكتب PDF مجانية من أرشيف الإنترنت (archive.org).', 'Seven classics to read inside the app, even offline, plus free PDFs from the Internet Archive (archive.org).')) + '</p>';
    h += '<h2 class="tj-h2">' + esc(L('اقرأ داخل التطبيق', 'Read in the app')) + '</h2><div class="tj-list">';
    INAPP.forEach(function (b) { h += '<a class="j-row tj-book" href="/islam/books/?b=' + b[0] + '"><span class="tj-emo" aria-hidden="true">📗</span><span class="j-row__body"><span class="j-row__title" lang="ar" dir="auto">' + esc(L(b[1], b[2])) + '</span><span class="j-row__sub">' + esc(L(b[3], b[4])) + '</span></span>' + chev() + '</a>'; });
    h += '</div><h2 class="tj-h2">' + esc(L('للتحميل (PDF)', 'Download (PDF)')) + '</h2><div class="tj-list">';
    BOOKS.forEach(function (b) {
      h += '<a class="j-row j-row--stack tj-book" href="' + b[6] + '" target="_blank" rel="noopener"><span class="tj-emo" aria-hidden="true">📖</span><span class="j-row__body"><span class="j-row__title" lang="ar" dir="auto">' + esc(L(b[0], b[1])) + '</span><span class="j-row__sub">' + esc(L(b[2], b[3])) + '</span><span class="j-row__sub tj-bk-d">' + esc(L(b[4], b[5])) + '</span></span>' + icon('i-external', 'j-row__chev') + '</a>';
    });
    app.innerHTML = h + '</div></div>'; scrollTo(0, 0);
  }

  function route() {
    routed = location.hash; Z = null; var o = parse();
    var bk = document.querySelector('.j-nav .j-back span'); if (bk) bk.textContent = L('القائمة', 'Menu');
    var src = document.querySelector('.tj-src'); if (src && en()) src.textContent = L('الأحكام على رواية حفص عن عاصم من طريق الشاطبية، مراجعة على «تحفة الأطفال» و«المقدمة الجزرية» و«الملخص المفيد». ألوان الأمثلة من بيانات مصحف التجويد (Quran.com).', 'Rules follow Hafs \'an \'Asim (Shatibiyya route), checked against Tuhfat al-Atfal, al-Jazariyyah and al-Mulakhkhas al-Mufid. Example colours come from the tajweed mushaf data (Quran.com).');
    if (o.l) lessonView(o.l); else if ('p' in o) practice(o.p); else if ('books' in o) books(); else if ('colors' in o) colors(); else home();
  }
  app.addEventListener('click', function (e) {
    var t = e.target, x;
    if ((x = t.closest('[data-opt]'))) return answer(x.getAttribute('data-opt'), x);
    if ((x = t.closest('.tj-tapable .tj-w')) && Z && !Z.done) return answer(x.getAttribute('data-i'), x);
    if ((x = t.closest('[data-qnext]'))) return nextQ();
    if ((x = t.closest('[data-qplay]'))) { var q = Z && Z.qs[Z.i]; if (q && q.it) play(q.it.s, q.it.a, false, x); return; }
    if ((x = t.closest('[data-play]'))) { var ex = app._ex[+x.getAttribute('data-play')]; play(ex.s, ex.a, false, x); return; }
    if ((x = t.closest('[data-slow]'))) { var ex2 = app._ex[+x.getAttribute('data-slow')]; play(ex2.s, ex2.a, true, x); return; }
    if ((x = t.closest('[data-rec]'))) { try { localStorage.setItem(RK, x.getAttribute('data-rec')); } catch (_) {} stopAudio(); app.querySelectorAll('[data-rec]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === x)); }); return; }
    if ((x = t.closest('[data-area]'))) { var a = x.getAttribute('data-area'); app.querySelectorAll('[data-area]').forEach(function (b) { b.classList.toggle('is-on', b === x); }); app.querySelectorAll('.tj-m-a').forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-a') === a); }); return; }
    if ((x = t.closest('.tj-m-a'))) { var bt = app.querySelector('[data-area="' + x.getAttribute('data-a') + '"]'); if (bt) { bt.click(); bt.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } return; }
    if ((x = t.closest('[data-quiz]'))) {
      var l = lesson(x.getAttribute('data-quiz')), box = document.getElementById('tj-quiz');
      var run = function () {
        var end = function (ok, n) {
          var s = st(), pass = ok / n >= 0.8; s.xp += ok * 10; markDay(s); if (pass) s.done[l.id] = 1; save(s);
          box.innerHTML = resultHTML(ok, n, '#l=' + l.id, pass ? '<span class="tj-pass">✓ ' + esc(L('أكملت هذا الدرس', 'Lesson done')) + '</span>' : '');
          var ag = box.querySelector('[data-again]'); if (ag) { ag.removeAttribute('data-go'); ag.setAttribute('data-quiz', l.id); }
        };
        startQuiz(box, lessonQs(l), end);
      };
      if ((l.k || []).some(function (k) { return KIND[k]; })) { box.innerHTML = '<p class="tj-empty">…</p>'; loadPool().then(run).catch(function () { box.innerHTML = '<p class="tj-empty">' + esc(L('تعذّر التحميل. تأكد من الاتصال.', 'Could not load. Check your connection.')) + '</p>'; }); }
      else run();
      return;
    }
    if ((x = t.closest('[data-up]'))) { e.preventDefault(); up(x.getAttribute('data-up')); return; }
    if ((x = t.closest('[data-go]'))) { e.preventDefault(); var g = x.getAttribute('data-go'); if (x.hasAttribute('data-again') && g === location.hash) route(); else go(g); return; }
    var ah = t.closest('a[href^="#"]'); if (ah && !e.metaKey && !e.ctrlKey) { e.preventDefault(); go(ah.getAttribute('href')); }
  });
  var back = document.querySelector('.j-nav .j-back');
  if (back) back.addEventListener('click', function (e) { var o = parse(); if (!o.l && !('p' in o) && !('books' in o) && !('colors' in o)) return; e.preventDefault(); up(o.p ? '#p' : ''); });
  function onNav() { if (location.hash !== routed) route(); }
  window.addEventListener('hashchange', onNav); window.addEventListener('popstate', onNav);
  window.addEventListener('pagehide', stopAudio);
  window.addEventListener('jawna:i18n-ready', function () { if (DATA) route(); });
  Promise.all([getJSON(LESSONS_URL), getJSON(SURAHS_URL).catch(function () { return null; })]).then(function (r) { DATA = r[0]; SN = r[1]; route(); })
    .catch(function () { app.innerHTML = '<p class="tj-empty">' + esc(L('تعذّر التحميل. تأكد من الاتصال.', 'Could not load. Check your connection.')) + '</p>'; });
})();
