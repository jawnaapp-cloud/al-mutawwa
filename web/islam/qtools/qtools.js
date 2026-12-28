

(function () {
  'use strict';
  if (window.FawzQTools) return;
  var D = document, root = D.documentElement;
  function R() { return window.FawzReader || null; }
  function en() { try { return !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en'); } catch (_) { return false; } }
  function T(a, e) { return en() ? e : a; }
  function el(t, c, x) { var n = D.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function pad(n) { return ('00' + n).slice(-3); }
  function get(k) { try { return localStorage.getItem('jawna.quran.' + k); } catch (_) { return null; } }
  function put(k, v) { try { localStorage.setItem('jawna.quran.' + k, v); } catch (_) {} }
  var digits = '٠١٢٣٤٥٦٧٨٩';
  function num(n) { return en() ? String(n) : String(n).replace(/\d/g, function (d) { return digits[d]; }); }
  function toast(t, ms) { var r = R(); if (r && r.toast) r.toast(t, ms || 2600); }
  function haptic() { var r = R(); if (r && r.haptic) try { r.haptic(); } catch (_) {} }
  function ready(fn) {
    var tries = 0;
    (function poll() { var r = R(); if (r && r.ready()) return fn(r); if (++tries < 200) setTimeout(poll, 120); })();
  }
  var ICON = {
    wave: '<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>',
    speaker: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/>',
    play: '<path d="M7 5v14l12-7z"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    book: '<path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5zM12 6v13"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.7L16 9.8"/>',
    x: '<path d="M7 7l10 10M17 7 7 17"/>'
  };
  function svg(name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICON[name] || ICON.plus) + '</svg>'; }

   
  var WD = {}, wdP = {};
  function wordsData(s) {
    if (WD[s]) return Promise.resolve(WD[s]);
    if (!wdP[s]) wdP[s] = fetch('/islam/words/data/' + pad(s) + '.json?v=2'  ).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
      var out = { text: [], nums: [] };
      j.ayahs.forEach(function (row) {
        var t = [], n = [], prev = 0;
        row.forEach(function (w) { var x = typeof w === 'string' ? w : w[0], k = typeof w === 'string' ? prev + 1 : w[1]; if (k) prev = k; t.push(x); n.push(k); });
        out.text.push(t); out.nums.push(n);
      });
      WD[s] = out; return out;
    }, function (e) { delete wdP[s]; throw e; });
    return wdP[s];
  }
  if (window.FawzMeaning) {   }

   
  var LETTER = /[ء-يٱ-ۓ]/;
  function wtext(w) { return w.getAttribute('data-u') || w.textContent || ''; }
  function wordEl(t) {
    var w = t && t.closest ? t.closest('#reader .qw, #reader .w') : null;
    if (!w || !w.closest('[data-key]') || w.closest('.qe, button')) return null;
    var up = w.parentElement && w.parentElement.closest('.qw, .w'); if (up && up.closest('#reader')) w = up;
    return LETTER.test(wtext(w)) ? w : null;
  }
  function tokensOf(s, a) {
    var out = [];
    D.querySelectorAll('#reader [data-key="' + s + ':' + a + '"]').forEach(function (n) {
      n.querySelectorAll('.qw, .w').forEach(function (w) { if (!(w.parentElement && w.parentElement.closest('.qw, .w')) && LETTER.test(wtext(w))) out.push(w); });
    });
    return out;
  }
  function skel(x) { return String(x).replace(/[^ء-يٱ]/g, '').replace(/[ء-اوىيٱة]/g, ''); }
   
  function align(tok, dat) {
    var map = [], i = 0, j = 0;
    if (tok.length === dat.length) { for (; i < tok.length; i++) map.push(i); return map; }
    while (i < tok.length) {
      var jj = Math.min(j, dat.length - 1), a = skel(tok[i]), b = skel(dat[jj] || '');
      if (a === b) { map.push(jj); i++; j++; continue; }
      if (i + 1 < tok.length && skel(tok[i] + tok[i + 1]) === b) { map.push(jj, jj); i += 2; j++; continue; }
      if (j + 1 < dat.length && a === skel(dat[jj] + dat[jj + 1])) { map.push(jj); i++; j += 2; continue; }
      map.push(jj); i++; j++;
    }
    return map;
  }
  function locate(w) {
    var node = w.closest('[data-key]'), k = node.getAttribute('data-key').split(':'), s = +k[0], a = +k[1];
    var toks = tokensOf(s, a), idx = toks.indexOf(w);
    return { s: s, a: a, toks: toks, idx: idx < 0 ? 0 : idx };
  }
  function dataIndex(loc, d) {
    var row = d.text[loc.a - 1] || [];
    var map = align(loc.toks.map(wtext), row);
    return { j: map[loc.idx] == null ? Math.min(loc.idx, row.length - 1) : map[loc.idx], map: map, row: row };
  }

   
   
  var audio = new Audio(); audio.preload = 'auto';
  var queue = null, lit = [];
  function unlight() { lit.forEach(function (w) { w.classList.remove('qt-won'); }); lit = []; }
  function light(loc, map, j) { unlight(); loc.toks.forEach(function (w, i) { if (map[i] === j) { w.classList.add('qt-won'); lit.push(w); } }); }
  function stopAudio() { queue = null; try { audio.pause(); } catch (_) {} unlight(); }
  function clip(s, a, n) { return '/quran/wbw/' + pad(s) + '_' + pad(a) + '_' + pad(n) + '.mp3'; }
  function playQueue() {
    if (!queue || !queue.items.length) { var q = queue; queue = null; setTimeout(function () { if (!queue) unlight(); }, 350); return q; }
    var it = queue.items.shift(), n = queue.d.nums[queue.loc.a - 1][it];
    if (!n) return playQueue();
    light(queue.loc, queue.map, it);
    audio.src = clip(queue.loc.s, queue.loc.a, n);
    var p = audio.play();
    if (p && p.catch) p.catch(function (e) { if (e && e.name !== 'AbortError') { stopAudio(); toast(T('تعذّر تشغيل الصوت. تحقّق من الاتصال.', 'Could not play the audio. Check the connection.')); } });
  }
  audio.addEventListener('ended', function () { if (queue) setTimeout(function () { if (queue) playQueue(); }, queue.gap || 120); else unlight(); });
  audio.addEventListener('error', function () { if (queue || lit.length) { stopAudio(); toast(T('تعذّر تشغيل الصوت. تحقّق من الاتصال.', 'Could not play the audio. Check the connection.')); } });
  function play(w, how) {
    var loc = locate(w);
    return wordsData(loc.s).then(function (d) {
      var di = dataIndex(loc, d), items = [];
      if (how === 'rep') items = [di.j, di.j, di.j];
      else if (how === 'from') { for (var k = di.j; k < di.row.length; k++) items.push(k); }
      else items = [di.j];
      if (!d.nums[loc.a - 1] || !d.nums[loc.a - 1][di.j]) { haptic(); return; }
      try { audio.pause(); } catch (_) {}
      queue = { items: items, d: d, loc: loc, map: di.map, gap: how === 'rep' ? 420 : 120 };
      playQueue();
    }, function () { toast(T('تعذّر تحميل الكلمات. تحقّق من الاتصال.', 'Could not load the words. Check the connection.')); });
  }

   
  var wbw = false, chip = null;
  function makeChip() {
    if (chip) return chip;
    chip = el('button', 'qt-chip'); chip.type = 'button'; chip.hidden = true; chip.setAttribute('data-no-i18n', '');
    chip.addEventListener('click', function (e) { e.stopPropagation(); setWbw(false); haptic(); });
    D.body.appendChild(chip);
    var hb = D.getElementById('hud-bottom');
    function lift() { var on = D.body.classList.contains('hud-on') && hb; chip.style.setProperty('--qt-lift', on ? Math.round(hb.getBoundingClientRect().height) + 'px' : '0px'); }
    new MutationObserver(lift).observe(D.body, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', lift); lift(); chip._lift = lift;  
    return chip;
  }
  function paintChip() {
    makeChip();
    chip.innerHTML = svg('wave') + '<span></span>' + '<i class="qt-chip-x">' + svg('x') + '</i>';
    chip.querySelector('span').textContent = T('كلمة كلمة', 'Word by word');
    chip.setAttribute('aria-label', T('إيقاف كلمة كلمة', 'Turn off word by word'));
    chip.hidden = !wbw;
  }
   
  function wbwAnchor() {
    if (D.body.classList.contains('paged')) return null;
    var ns = D.querySelectorAll('#reader [data-key]');
    for (var i = 0; i < ns.length; i++) { var b = ns[i].getBoundingClientRect(); if (b.height && b.bottom > 70) return { n: ns[i], y: b.top }; }
    return null;
  }
  function wbwKeep(a) {
    if (!a) return; var sy = null;
    function fix() { if (!a.n.isConnected) return; var d = a.n.getBoundingClientRect().top - a.y; if (Math.abs(d) > 1) window.scrollBy(0, d); sy = window.scrollY; }
    requestAnimationFrame(function () { requestAnimationFrame(fix); });
    setTimeout(function () { if (sy === window.scrollY) fix(); }, 380);  
  }
  function setWbw(on, quiet) {
    var r = R(), anc = wbwAnchor();  
    if (on && r && r.rw && r.rw()) { toast(T('كلمة كلمة متاحة برواية حفص.', 'Word by word works with the Hafs mushaf.')); on = false; }
    wbw = !!on; put('wbw', wbw ? '1' : '0');
    root.classList.toggle('qt-wbw', wbw);
    if (wbw) { var pl = D.getElementById('player'), px = D.getElementById('close'); if (pl && px && pl.classList.contains('open')) px.click(); }  
    paintChip(); if (chip._lift) chip._lift(); wbwKeep(anc);  
    if (!wbw) { stopAudio(); closeWordSheet(); return; }
    if (r) { r.hifzOff(); var p = r.pos(); if (p) wordsData(p.s).catch(function () {}); if (window.FawzMeaning && p) FawzMeaning.load(p.s).catch(function () {}); }
    if (!quiet && get('wbwTip') !== '1') { put('wbwTip', '1'); toast(T('اضغط الكلمة لسماعها، واضغط مطوّلًا لمعناها.', 'Tap a word to hear it; hold it for its meaning.'), 4200); }
  }

   
  var press = null;
  D.addEventListener('pointerdown', function (e) {
    press = null;
    if (!wbw || (e.pointerType === 'mouse' && e.button !== 0)) return;
    var w = wordEl(e.target); if (!w) return;
    var p = press = { x: e.clientX, y: e.clientY, w: w, fired: false };
    p.g = setTimeout(function () { if (press === p) w.classList.add('qt-hold'); }, 200);
    p.t = setTimeout(function () {
      if (press !== p) return;
      p.fired = true; w.classList.remove('qt-hold');
      D.dispatchEvent(new Event('pointercancel'));  
      haptic(); wordSheet(w);
    }, 430);
  }, true);
  function endPress(keep) { if (!press) return; clearTimeout(press.t); clearTimeout(press.g); press.w.classList.remove('qt-hold'); if (!keep) press = null; }
  D.addEventListener('pointermove', function (e) { if (press && !press.fired && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) { endPress(false); } }, true);
  D.addEventListener('pointerup', function (e) { if (press && e.isTrusted) endPress(true); }, true);
  D.addEventListener('pointercancel', function (e) { if (press && e.isTrusted) endPress(false); }, true);
  D.addEventListener('click', function (e) {
    if (!wbw) return;
    var w = wordEl(e.target); if (!w) return;
    var p = press; press = null;
    if (p && (Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10)) return;  
    e.stopPropagation(); e.preventDefault();
    if (p && p.fired) return;
    play(w, 'one');
  }, true);
  D.addEventListener('contextmenu', function (e) { if (wbw && wordEl(e.target)) e.preventDefault(); }, true);

   
  

  var TJ_TXT = {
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
  var TJ_LES = { L: 'madd4', W: 'madd2', munfasil: 'madd2', arid: 'madd3', J: 'madd3', N: 'madd1', ghunna: 'ghunnah', ikhfa: 'ikhfa', iqlab: 'iqlab', idghamG: 'idgham', shafawi: 'meem', idghamS: 'meem', G: 'ghunnah', wasl: 'wasl', shamsi: 'lam', idghamN: 'idgham', silent: 'idghamx', R: 'ra', Q: 'qalqalah' };  
  var TJ_TAN = /[ً-ࣰٍٖٗٞ-ࣲ]/, TJ_NT = /ن|[ً-ࣰٍٖٗٞ-ࣲ]/;  
  function tjFirst(s) { var m = /[ء-ؿف-يٱ-ۓ]/.exec(s); return m ? m[0] : ''; }
  function tjNext(after, next) { return tjBase(after).replace(/[اىو]/g, '') ? tjFirst(after) : tjFirst(next); }  
  function tjBase(s) { return String(s).replace(/[^ء-ؿف-يٱ-ۓ]/g, ''); }
   
  function tjSplit(runs) {
    var out = [], w = null, gap = false;
    runs.forEach(function (run) {
      var rule = run[1] || '';
      String(run[0]).replace(/\s+/g, ' ').split(/( )/).forEach(function (part) {
        if (!part) return;
        if (part === ' ') { gap = true; return; }
        if (w && gap && !LETTER.test(part)) { w.push([part, '']); gap = false; return; }
        if (gap || !w) { w = []; out.push(w); gap = false; }
        w.push([part, rule]);
      });
    });
    return out.filter(function (x) { return x.some(function (p) { return LETTER.test(p[0]); }); });
  }
  function tjTailIdgham(prev) {  
    var t = String(prev || '').replace(/[ۖ-ۭ‌\s]+$/, ''), l = tjBase(t).replace(/[اى]+$/, '');
    if (TJ_TAN.test(t.slice(-4)) || /ن$/.test(l)) return 'idghamG';
    if (/م$/.test(l)) return 'idghamS';
    return '';
  }
  function tjKind(txt, rule, rest, next, prev, first) {
    var i, nx, b = tjBase(txt), full = txt + rest, lead = full.slice(0, txt.length + /^[ً-ٰٟۖ-ۭ]*/.exec(rest)[0].length);  
    if (rule === 'G') {
      if (/[ۭۢ]/.test(txt) && tjNext(rest, next) === 'ب') return 'iqlab';
      if (first && !/ن[ْۡ]?$/.test(txt) && !TJ_TAN.test(lead)) { var g = tjTailIdgham(prev); if (g) return g; }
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
    return TJ_TXT[rule] ? rule : '';
  }
  function tjFill(box, loc) {
    var r = R(); if (!r || !r.tjRuns) return;
    r.tjRuns(loc.s, loc.a).then(function (runs) {
      if (!runs || !ws || !ws.sheet.contains(box)) return;
      var words = tjSplit(runs), texts = words.map(function (x) { return x.map(function (p) { return p[0]; }).join(''); });
      var map = align(loc.toks.map(wtext), texts), j = map[loc.idx], word = words[j];
      if (!word) return;
      var next = texts[j + 1] || '', prev = texts[j - 1] || '', seen = {}, items = [];
      word.forEach(function (p, k) {
        if (!p[1]) return;
        var kind = tjKind(p[0], p[1], word.slice(k + 1).map(function (x) { return x[0]; }).join(''), next, prev, k === 0);
        if (!kind || seen[kind]) return; seen[kind] = 1; items.push([kind, p[0], p[1]]);
      });
       
      var nw = words[j + 1], n0 = nw && nw[0];
      if (n0 && n0[1] === 'G') {
        var nk = tjKind(n0[0], 'G', nw.slice(1).map(function (x) { return x[0]; }).join(''), texts[j + 2] || '', texts[j], true);
        if ((nk === 'idghamG' || nk === 'idghamS') && !seen[nk]) { seen[nk] = 1; items.push([nk, n0[0], 'G']); }
      }
      box.textContent = '';
      box.appendChild(el('p', 'qt-tj-h', T('التجويد في هذه الكلمة', 'Tajweed in this word')));
      if (!items.length) box.appendChild(el('p', 'qt-tj-none', T('لا يوجد فيها حكم تجويد ملوّن؛ تُقرأ بحركاتها كما هي.', 'No coloured tajweed rule here; read it as written.')));
      items.forEach(function (it) {
        var d = TJ_TXT[it[0]], row = el('div', 'qt-tj-r'), h = el('p', 'qt-tj-t');
        var dot = el('span', 'qt-tj-dot'); dot.style.background = 'var(--t-' + it[2] + ')'; h.appendChild(dot);
        h.appendChild(el('span', '', en() ? d[1] : d[0]));
        var lt = el('span', 'qt-tj-l', (LETTER.test(it[1].charAt(0)) ? '' : 'ـ') + it[1].trim()); lt.dir = 'rtl'; lt.lang = 'ar'; lt.style.color = 'var(--t-' + it[2] + ')'; h.appendChild(lt);
        row.appendChild(h); row.appendChild(el('p', 'qt-tj-p', en() ? d[3] : d[2]));
        var les = TJ_LES[it[0]]; if (les) { var lk = el('a', 'qt-tj-more', T('تعلّم هذا الحكم ›', 'Learn this rule ›')); lk.href = '/islam/tajweed/#l=' + les; lk.style.cssText = 'display:inline-block;margin:2px 0 4px;font-size:13px;font-weight:600;text-decoration:none;color:var(--t-' + it[2] + ')'; row.appendChild(lk); }  
        box.appendChild(row);
      });
      box.hidden = false;
    }).catch(function () {});
  }
  var ws = null;
  function closeWordSheet() {
    if (!ws) return; var s = ws; ws = null;
    s.sheet.classList.remove('in'); s.back.classList.remove('in');
    if (s.w) s.w.classList.remove('qt-held');
    setTimeout(function () { s.sheet.remove(); s.back.remove(); }, 260);
  }
  function wordSheet(w) {
    closeWordSheet();
    var loc = locate(w), r = R(), name = r && r.name ? r.name(loc.s) : '';
    if (en() && name) try { name = JawnaSettings.t(name) || name; } catch (_) {}
    w.classList.add('qt-held');
    var back = el('div', 'qt-back'), sheet = el('section', 'qt-sheet qt-wsheet');
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('data-no-i18n', ''); sheet.dir = en() || document.documentElement.dir === 'ltr' ? 'ltr' : 'rtl';  
    sheet.appendChild(el('div', 'qt-grab'));
    var box = el('div', 'qt-wbox'), head = el('div', 'w-word');
    var wt = el('p', 'qt-wtext', wtext(w).replace(/\s+/g, ' ').trim()); wt.dir = 'rtl'; wt.lang = 'ar';
    head.appendChild(wt);
    var where = T('سورة ' + name + '، الآية ' + num(loc.a) + '، الكلمة ' + num(loc.idx + 1), 'Surah ' + name + ', ayah ' + loc.a + ', word ' + (loc.idx + 1));
    try { var J86 = window.JawnaSettings, L86 = J86 && J86.lang && J86.lang(), K86 = 'سورة {s}، الآية {a}، الكلمة {w}'; if (name && L86 && L86 !== 'ar' && L86 !== 'en' && J86.i18nOk && J86.i18nOk()) { var t86 = J86.t(K86), s86 = J86.t('سورة ' + name); if (t86 && t86 !== K86 && s86 && s86 !== 'سورة ' + name) where = t86.replace('{s}', s86).replace('{a}', loc.a).replace('{w}', loc.idx + 1); } } catch (_) {}  
    head.appendChild(el('p', 'qt-where', where));
    box.appendChild(head);
    var tjb = el('div', 'qt-tj'); tjb.hidden = true; box.appendChild(tjb); tjFill(tjb, loc, w);  
    var ul = el('ul', 'qt-rows');
    function row(icon, title, fn) {
      var li = el('li'), b = el('button', 'qt-row'); b.type = 'button';
      b.innerHTML = '<span class="qt-row-ic">' + svg(icon) + '</span><span class="qt-row-t"></span>';
      b.querySelector('.qt-row-t').textContent = title;
      b.addEventListener('click', function () { closeWordSheet(); fn(); });
      li.appendChild(b); ul.appendChild(li);
    }
    row('speaker', T('استمع إلى الكلمة', 'Listen to the word'), function () { play(w, 'one'); });
    row('refresh', T('كرّر الكلمة ٣ مرات', 'Repeat the word 3 times'), function () { play(w, 'rep'); });
    row('play', T('شغّل الآية من هذه الكلمة', 'Play the ayah from this word'), function () { play(w, 'from'); });
    row('copy', T('نسخ الكلمة', 'Copy the word'), function () {
      var t = wt.textContent;
      (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast(T('تم النسخ', 'Copied')); }, function () { toast(T('تعذّر النسخ', 'Could not copy')); });
    });
    if (r && r.ayah) row('book', T('تفسير الآية', 'Ayah tafsir'), function () { r.ayah(loc.s, loc.a); });
    box.appendChild(ul);
    if (window.FawzMeaning) wordsData(loc.s).then(function (d) {
      if (!ws || ws.sheet !== sheet) return;
      var di = dataIndex(loc, d), id = 'w' + loc.s + '.' + loc.a + '.' + di.j;
      FawzMeaning.decorate(box, loc.s, loc.a, di.j, (di.row[di.j] || wt.textContent), function (t, ic, fn) {
        row(ic, t, function () { fn(); var on = FawzMeaning.deck && FawzMeaning.deck.has(id); toast(on ? T('أُضيفت إلى بطاقات المعاني في «اليوم»', 'Added to meaning cards in Today') : T('أُزيلت من البطاقات', 'Removed from cards')); });
      });
    }).catch(function () {});
    sheet.appendChild(box);
    D.body.appendChild(back); D.body.appendChild(sheet);
    ws = { sheet: sheet, back: back, w: w };
    back.addEventListener('click', closeWordSheet);
    dragClose(sheet, closeWordSheet);
    requestAnimationFrame(function () { requestAnimationFrame(function () { sheet.classList.add('in'); back.classList.add('in'); }); });
  }
  function dragClose(sheet, close) {
    var y0 = null, dy = 0;
    sheet.addEventListener('pointerdown', function (e) { if (!e.target.closest('.qt-grab, .qt-tbar') && sheet.scrollTop > 0) return; if (e.target.closest('button, a, iframe')) return; y0 = e.clientY; dy = 0; sheet.classList.add('drag'); try { sheet.setPointerCapture(e.pointerId); } catch (_) {} }, true);
    D.addEventListener('pointermove', function (e) { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); sheet.style.transform = dy ? 'translateY(' + dy + 'px)' : ''; });
    function up() { if (y0 == null) return; y0 = null; sheet.classList.remove('drag'); sheet.style.transform = ''; if (dy > 90) close(); }
    D.addEventListener('pointerup', up); D.addEventListener('pointercancel', up);
  }
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (ws) closeWordSheet(); else if (tool) closeTool(); } });

   
  var tool = null, pushed = false;
  function closeToolDom() {
    if (!tool) return; var t = tool; tool = null;
     
    var fr = t.sheet.querySelector('iframe');
    try { if (fr && fr.contentWindow) fr.contentWindow.dispatchEvent(new Event('pagehide')); } catch (_) {}
    t.sheet.classList.remove('in'); t.back.classList.remove('in');
    setTimeout(function () { try { if (fr) fr.src = 'about:blank'; } catch (_) {} t.sheet.remove(); t.back.remove(); try { window.dispatchEvent(new Event('resize')); } catch (_) {} }, window.FawzQuick ? FawzQuick.delay(300) : 300);
  }
   
  var fromHome = '';
  function goHome() { var f = fromHome; fromHome = ''; if (!f) return false; try { location.replace(f); } catch (_) { return false; } return true; }
  function closeTool() { if (fromHome && pushed) { pushed = false; closeToolDom(); try { history.go(-2); } catch (_) { goHome(); } setTimeout(goHome, 700); return; } if (pushed) { pushed = false; try { history.back(); } catch (_) {} } closeToolDom(); }
  window.addEventListener('popstate', function () { if (tool) { pushed = false; closeToolDom(); if (fromHome) { try { history.back(); } catch (_) { goHome(); } setTimeout(goHome, 700); } } });
  function openTool(name, q) {
    q = q || {};
    if (name === 'tasmee' && q.go !== '0' && window.JawnaTasmeeEntry) {
      var quick = new URLSearchParams(q); quick.delete('embed');
      window.JawnaTasmeeEntry.open('/islam/tasmee/?' + quick.toString(), false); return;
    }
    var r = R(), p = r && r.pos ? r.pos() : null;
    var s = +q.s || (p && p.s) || 1, a = +q.a || (p ? (+q.s ? 1 : p.from) : 1), to = +q.to || (!+q.s && p ? p.to : a);
    if (name === 'hifz' && !+q.s && p) a = p.from;
    var url = '/islam/' + name + '/?embed=1&s=' + s + '&a=' + a + '&to=' + Math.max(a, to) + (name === 'tasmee' ? '&go=0' : '') + (q.tab ? '&tab=' + encodeURIComponent(q.tab) : '') + (q.fromReader === '1' ? '&fromReader=1' : '') + (+q.page >= 1 && +q.page <= 604 ? '&page='+Math.round(+q.page) : '') + (name === 'hifz' && /^(rep=[\d.]{1,40}|mutoon(=[a-z]{1,12})?)$/.test(q.h || '') ? '#' + q.h : '');  
    if (tool) closeToolDom();
    if (wbw) stopAudio();
    var back = el('div', 'qt-back'), sheet = el('section', 'qt-sheet qt-tsheet');
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true');
    var bar = el('div', 'qt-tbar'); bar.appendChild(el('div', 'qt-grab')); sheet.appendChild(bar);
    var fr = el('iframe', 'qt-frame'); fr.setAttribute('allow', 'microphone; autoplay; clipboard-write'); fr.title = name === 'tasmee' ? T('التسميع', 'Recite') : T('مساعد الحفظ', 'Memorize');
    sheet.classList.add('loading'); fr.addEventListener('load', function () {
      sheet.classList.remove('loading');
      var okDoc = false; try { okDoc = !!(fr.contentDocument && fr.contentDocument.documentElement && fr.contentDocument.documentElement.classList.contains('qt-embed')); } catch (_) {}
      if (!okDoc) { pushed = false; location.href = url; }  
    });
    fr.src = url; sheet.appendChild(fr);
    D.body.appendChild(back); D.body.appendChild(sheet);
    tool = { sheet: sheet, back: back, name: name };
    back.addEventListener('click', closeTool);
    dragClose(sheet, closeTool);
    if (!pushed) { try { history.pushState({ qtool: name }, ''); pushed = true; } catch (_) {} }
    requestAnimationFrame(function () { requestAnimationFrame(function () { sheet.classList.add('in'); back.classList.add('in'); }); });
  }
  function qsObj(search) { var o = {}; new URLSearchParams(search || '').forEach(function (v, k) { o[k] = v; }); return o; }
   
  function go(href) {
    var u; try { u = new URL(href, location.href); } catch (_) { return; }
    var m = /^\/islam\/(hifz|tasmee|words)\/?$/.exec(u.pathname), q = qsObj(u.search);
    if (m && m[1] !== 'words') { openTool(m[1], q); return; }
    closeTool();
    setTimeout(function () {
      if (m) { var h = /^#(\d{1,3})(?::(\d{1,3}))?$/.exec(u.hash); if (h) location.hash = '#' + h[1] + ':' + (h[2] || 1); setWbw(true); return; }
      if (u.pathname === location.pathname && !u.search && u.hash) { location.hash = u.hash; return; }
      location.href = u.href;
    }, 40);
  }

   
  function hifzMode(recite) {
    var r = R(); if (!r) return;
    if (wbw) setWbw(false);
    r.hifzOn(!!recite);
  }
  function closeContents() { var c = D.getElementById('contents'); if (c && !c.hidden) { var x = D.getElementById('contents-close'); if (x) x.click(); } }
  D.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.qz-tools a[href], a[data-qtool], #qtb-box a[href^="/islam/words"]'  ); if (!a) return;
    var h = a.getAttribute('href') || '', act = a.getAttribute('data-qtool') ||
      (/\/islam\/words\//.test(h) ? 'words' : /\/islam\/hifz\//.test(h) ? 'hifz' : /\/islam\/tasmee\//.test(h) ? 'tasmee' : /recite=1/.test(h) ? 'recite' : /hifz=1/.test(h) ? 'hide' : '');
    if (!act || !R() || !R().ready()) return;
    e.preventDefault(); e.stopPropagation();
    var qb = D.getElementById('qtb-box'); if (qb && qb.contains(a)) { qb.hidden = true; var qg = D.getElementById('tools-go'); if (qg) qg.setAttribute('aria-expanded', 'false'); }  
    closeContents(); haptic();
    setTimeout(function () {
      if (act === 'words') setWbw(true);
      else if (act === 'hide') hifzMode(false);
      else if (act === 'recite') hifzMode(true);
      else openTool(act, qsObj(new URL(h, location.href).search));
    }, window.FawzQuick ? FawzQuick.delay(60) : 60);
  }, true);

  window.FawzQTools = { open: openTool, close: closeTool, go: go, words: setWbw, isWords: function () { return wbw; } };

   
  var Q = qsObj(location.search);
  if (Q.words || Q.tool) { try { history.replaceState(history.state, '', location.pathname + location.hash); } catch (_) {} }
  ready(function () {
    if (Q.words === '1') setWbw(true);
    else if (get('wbw') === '1') setWbw(true, true);
    if (Q.tool === 'hifz' || Q.tool === 'tasmee') { if (/^\/islam\/(home\/)?$/.test(Q.from || '')) fromHome = Q.from; openTool(Q.tool, Q); }
    else if (history.state && (history.state.qtool === 'hifz' || history.state.qtool === 'tasmee')) { pushed = true; openTool(history.state.qtool, { go: '0' }); }  
  });
   
  setInterval(function () { if (!wbw || D.hidden) return; var r = R(), p = r && r.pos && r.pos(); if (p && !WD[p.s]) wordsData(p.s).catch(function () {}); }, 4000);
})();
