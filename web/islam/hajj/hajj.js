 
(function () {
  'use strict';
  var C = window.JawnaHajjCore, DATA = window.JawnaHajjData, UI = window.JawnaUI, REFS = window.JawnaHajjRefs || { quran: {}, hadith: {} };
  if (!C || !DATA) return;
  var A = C.toArabic;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function icon(name, cls) { return '<svg class="ic' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; }
  function sys(name, cls) { return UI ? UI.icon(name, cls) : ''; }    
  function ask(title, text, ok) { return UI ? UI.confirm({ title: title, text: text, ok: ok, destructive: true }) : Promise.resolve(window.confirm(title)); }

   
  function load(k, def) { try { var v = localStorage.getItem('jawna.hajj.' + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } }
  function save(k, v) { try { localStorage.setItem('jawna.hajj.' + k, JSON.stringify(v)); } catch (e) {   } }
  function drop(k) { try { localStorage.removeItem('jawna.hajj.' + k); } catch (e) {   } }

  var S = {
    tab: ['steps', 'duas', 'ihram', 'pack'].indexOf(load('tab', 'steps')) >= 0 ? load('tab', 'steps') : 'steps',
    mode: load('mode', 'umrah') === 'hajj' ? 'hajj' : 'umrah',
    type: DATA.types[load('type', 'tamattu')] ? load('type', 'tamattu') : 'tamattu',
    steps: [], done: {}, count: {}, jam: {}, pack: load('pack', {}) || {}
  };
  function key() { return S.mode === 'umrah' ? 'umrah' : S.type; }
  function loadMode() {
    S.steps = DATA.steps(S.mode, S.type);
    S.done = load('done.' + key(), {}) || {};
    S.count = load('count.' + key(), {}) || {};
    S.jam = load('jam.' + key(), {}) || {};
  }
  function ids() { return S.steps.map(function (s) { return s.id; }); }
  function stepById(id) { for (var i = 0; i < S.steps.length; i++) if (S.steps[i].id === id) return S.steps[i]; return null; }

   
  function haptic(strong) {
    try { if (navigator.vibrate && navigator.vibrate(strong ? [25, 60, 25] : 14)) return; } catch (e) {   }
    try { $('haptic').click(); } catch (e) {   }
  }
  function toast(msg, ic) { if (UI) UI.toast(msg, ic ? { icon: ic } : undefined); }
  var wake = null;
  function keepAwake(on) {
    try {
      if (on && !wake && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { wake = l; l.addEventListener('release', function () { wake = null; }); }).catch(function () {});
      else if (!on && wake) { wake.release(); wake = null; }
    } catch (e) {   }
  }
  function copyText(text) {
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta); toast(ok ? 'تم النسخ' : 'تعذّر النسخ', ok ? 'copy' : 'warning');
    }
    try {
      if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(function () { toast('تم النسخ', 'copy'); }, fallback); return; }
    } catch (e) {   }
    fallback();
  }

   
  function setTab(tab) {
    S.tab = tab; save('tab', tab);
    if ($('tabs').jSet) $('tabs').jSet(tab);
    ['steps', 'duas', 'ihram', 'pack'].forEach(function (t) { $('tab-' + t).hidden = tab !== t; });
  }

   
  try { window.addEventListener('jawna:i18n-ready', function () { if ($('prog-text') && $('prog-text').textContent) renderProgress(); Array.prototype.forEach.call(document.querySelectorAll('.step[data-id] .counter'), function (b) { var id = b.closest('.step').getAttribute('data-id'), s = stepById(id); if (s && (s.counter === 'sai' || s.counter === 'tawaf')) refreshCounter(id); }); }); } catch (_) {}  
  function renderMode() {
    if ($('mode').jSet) $('mode').jSet(S.mode);
    var t = $('types');
    $('types-sec').hidden = S.mode !== 'hajj';
    if (S.mode === 'hajj') {
      t.innerHTML = Object.keys(DATA.types).map(function (k) {
        var x = DATA.types[k];
        return '<li><button type="button" class="j-row type" role="radio" data-type="' + k + '" aria-checked="' + (k === S.type) + '"><span class="j-row__body"><span class="j-row__title">' + esc(x.name) + '</span><span class="j-row__sub">' + esc(x.line) + '</span></span>' + sys('check', 'j-row__check') + '</button></li>';
      }).join('');
      $('types-note').textContent = DATA.typesNote;
    }
  }

  function renderLegend() {
     
    $('legend').innerHTML = '<button type="button" class="legend-btn" id="legend-btn"><span class="tdot r"></span><span class="tdot w"></span><span class="tdot s"></span><span>ركن · واجب · سنة</span><span class="legend-q" aria-hidden="true">?</span></button>';
    $('legend-btn').addEventListener('click', legendSheet);
  }

   
   
  function resetVis() { var any = Object.keys(S.done || {}).length || Object.keys(S.count || {}).some(function (k) { return S.count[k]; }); $('prog-reset').style.visibility = any ? '' : 'hidden'; }
  function renderProgress() {
    var p = C.progress(S.done, ids());
    var lg84 = uiLang(), sw84 = lg84 === 'en' ? (p.total === 1 ? 'step' : 'steps') : null; if (lg84 !== 'ar' && lg84 !== 'en') try { sw84 = JawnaSettings.plural(p.total, 'خطوات بعد العدد'); } catch (_) {}  
    $('prog-text').innerHTML = A(p.done) + ' من ' + A(p.total) + ' <span' + (sw84 ? ' data-no-i18n' : '') + '>' + (sw84 || (p.total % 100 >= 3 && p.total % 100 <= 10 ? 'خطوات' : 'خطوة')) + '</span>';    
    $('prog-ring').style.strokeDashoffset = String(100 - p.pct); $('prog-ring').style.opacity = p.pct ? '1' : '0';
    $('prog-bar').setAttribute('aria-valuenow', p.pct);
    $('prog-kind').textContent = S.mode === 'umrah' ? 'رحلة العمرة' : ((window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en') ? 'Hajj · ' : 'الحج · ')   + DATA.types[S.type].name;
    var nx = C.nextOpen(S.done, ids()), ns = nx && stepById(nx);
    $('prog-next').textContent = ns ? 'التالي: ' + ns.title : 'اكتملت المناسك، تقبّل الله.';
    $('finish').hidden = !p.complete;
    resetVis();
    markStates();
    $('finish-title').textContent = S.mode === 'umrah' ? 'تمّت عمرتك' : 'تمّ حجّك';
  }

   
  function markStates() {
    var cur = C.nextOpen(S.done, ids()), seen = false;
    Array.prototype.forEach.call(document.querySelectorAll('#steps .step'), function (li) {
      var id = li.dataset.id, isCur = id === cur;
      li.classList.toggle('cur', isCur);
      li.classList.toggle('future', !S.done[id] && seen && !isCur);
      if (isCur) seen = true;
      var q = li.querySelector('.qdone'); if (q) q.setAttribute('aria-pressed', S.done[id] ? 'true' : 'false');
    });
  }
  function legendSheet() {
    var html = '<div class="legend legend--sheet">' + ['r', 'w', 's'].map(function (k) { return '<div><span class="tag ' + k + '">' + DATA.tags[k].name + '</span><span>' + esc(DATA.tags[k].line) + '</span></div>'; }).join('') + '</div>';
    if (UI && UI.sheet) UI.sheet({ title: isEn() ? 'What the labels mean' : 'ركن · واجب · سنة'  , detents: ['fit'], body: html });
  }

   
  var RING_C = 60, RING_R = 50;
  function pt(a) { var r = a * Math.PI / 180; return (RING_C + RING_R * Math.cos(r)).toFixed(2) + ' ' + (RING_C + RING_R * Math.sin(r)).toFixed(2); }
  function ringSvg(done) {
     
    var seg = 360 / 7, gap = 9, out = '';
    for (var i = 0; i < 7; i++) {
      var a0 = -90 - i * seg - gap / 2, a1 = a0 - (seg - gap);
      out += '<path class="' + (i < done ? 'seg-on' : 'seg-off') + '" d="M' + pt(a0) + ' A' + RING_R + ' ' + RING_R + ' 0 0 0 ' + pt(a1) + '"/>';
    }
    return '<svg viewBox="0 0 120 120" aria-hidden="true">' + out + '<circle cx="60" cy="4" r="3.2" class="kband"/></svg>';
  }

  function tawafHtml(step) {
    var st = C.tawaf(S.count[step.id], step.ramal);
    var hint;
    if (st.complete) hint = '<span class="cdone">اكتمل الطواف — توجّه إلى المقام وصلِّ ركعتين.</span>';
    else if (st.count === 0) hint = 'ابدأ من محاذاة الحجر الأسود والكعبة عن يسارك.';
    else if (st.ramal) hint = 'الشوط ' + A(st.round) + ': <b>الرمل للرجال</b> في هذا الشوط.';
    else { hint = 'بقي ' + A(st.remaining) + (st.remaining === 1 ? ' شوط' : ' أشواط') + '.'; var lg = uiLang(), rh = lg === 'en' ? (st.remaining === 1 ? '1 lap left.' : st.remaining + ' laps left.') : null; if (lg !== 'ar' && lg !== 'en') try { rh = JawnaSettings.plural(st.remaining, 'بقي {n} شوط'); } catch (_) {} if (rh) hint = rh; }  
    if (!st.complete && st.count === 0 && step.ramal) hint += ' الرمل للرجال في الثلاثة الأولى.';
    return '<p class="ctitle">عدّاد الطواف</p>' +
      '<div class="ring">' + ringSvg(st.count) + '<div class="ring-center"><span class="big">' + A(st.complete ? 7 : st.round) + '</span><small>' + (st.complete ? 'أشواط مكتملة' : 'الشوط الحالي من ٧') + '</small></div></div>' +
      '<p class="chint" aria-live="polite">' + hint + '</p>' +
      '<button type="button" class="cmain" data-act="t-next"' + (st.complete ? ' disabled' : '') + '>' + (st.complete ? 'اكتمل الطواف' : TN('أنهيت الشوط {n}', st.round, 'أنهيت الشوط ' + A(st.round))) + '</button>' +
      '<div class="crow"><button type="button" data-act="t-undo"' + (st.count ? '' : ' disabled') + '>' + icon('undo') + 'تراجع</button><button type="button" data-act="t-reset"' + (st.count ? '' : ' disabled') + '>' + icon('reset') + 'من جديد</button></div>';
  }

  var HILL = { safa: 'الصفا', marwah: 'المروة' };
   
  function TN(key, n, fb) { if (uiLang() === 'ar') return fb; var o = T(key); return o && o !== key && o.indexOf('{n}') >= 0 ? esc(o.replace('{n}', String(n))) : fb; }
  function saiHtml(step) {
    var st = C.sai(S.count[step.id]);
     
    var xs = 262, xm = 38, y = 34, arrow = '';
    if (!st.complete) {
      var fromX = st.from === 'safa' ? 190 : 110, toX = st.from === 'safa' ? 110 : 190, h = st.from === 'safa' ? 8 : -8;
      arrow = '<path class="arrow" d="M' + fromX + ' 12 H' + toX + ' M' + (toX + h) + ' 6 L' + toX + ' 12 L' + (toX + h) + ' 18"/>';
    }
    var track = '<svg viewBox="0 0 300 74" aria-hidden="true">' +
      '<line class="rail" x1="' + xm + '" y1="' + y + '" x2="' + xs + '" y2="' + y + '"/>' +
      '<line class="green" x1="176" y1="' + y + '" x2="214" y2="' + y + '"/>' + arrow +
      '<circle class="hill' + (st.at === 'safa' ? ' at' : '') + '" cx="' + xs + '" cy="' + y + '" r="11"/>' +
      '<circle class="hill' + (st.at === 'marwah' ? ' at' : '') + '" cx="' + xm + '" cy="' + y + '" r="11"/>' +
      '<text class="lbl" x="' + xs + '" y="68" text-anchor="middle">الصفا</text><text class="lbl" x="' + xm + '" y="68" text-anchor="middle">المروة</text></svg>';
    var laps = ''; for (var i = 0; i < 7; i++) laps += '<i class="' + (i < st.count ? 'on' : '') + '"></i>';
    var dir = st.complete ? '<span class="cdone">اكتمل السعي عند المروة</span>' : TN('الشوط {n}: من ' + HILL[st.from] + ' إلى ' + HILL[st.to], st.lap, 'الشوط ' + A(st.lap) + ': من ' + HILL[st.from] + ' إلى ' + HILL[st.to]);  
    var hint;
    if (st.complete) hint = 'سبعة أشواط تامة. انتقل إلى ' + (step.id === 'u-sai' ? 'الحلق أو التقصير.' : 'الخطوة التالية.');
    else if (st.count === 0) hint = 'ابدأ بالصفا: اقرأ الآية واذكر الله مستقبلاً القبلة.';
    else hint = 'على ' + HILL[st.at] + ': استقبل القبلة وكبّر وادعُ، ثم امضِ. يُسرع الرجل بين العلمين الأخضرين.';
    return '<p class="ctitle">عدّاد السعي</p><div class="track">' + track + '</div>' +
      '<div class="laps" aria-hidden="true">' + laps + '</div>' +
      '<p class="dir" aria-live="polite">' + dir + '</p><p class="chint">' + hint + '</p>' +
      '<button type="button" class="cmain" data-act="s-next"' + (st.complete ? ' disabled' : '') + '>' + (st.complete ? 'اكتمل السعي' : 'وصلت إلى ' + HILL[st.to]) + '</button>' +
      '<div class="crow"><button type="button" data-act="s-undo"' + (st.count ? '' : ' disabled') + '>' + icon('undo') + 'تراجع</button><button type="button" data-act="s-reset"' + (st.count ? '' : ' disabled') + '>' + icon('reset') + 'من جديد</button></div>';
  }

  var JAM = [['الصغرى', 'قرب مسجد الخيف'], ['الوسطى', 'ثم الدعاء'], ['العقبة', 'بلا وقوف بعدها']];
  function jamHtml(step) {
    var st = S.jam[step.id] || [], next = -1;
    for (var i = 0; i < 3; i++) if (!st[i]) { next = i; break; }
    return JAM.map(function (j, i) {
      return '<button type="button" data-act="jam" data-i="' + i + '" class="' + (st[i] ? 'on' : i === next ? 'next' : '') + '" aria-pressed="' + !!st[i] + '"><span class="jn">' + (st[i] ? icon('check') : A(i + 1)) + '</span>' + j[0] + '<small>٧ حصيات</small></button>';
    }).join('');
  }

  function refreshCounter(id) {
    var step = stepById(id), box = document.querySelector('.step[data-id="' + id + '"] .counter');
    if (!step || !box) return;
    box.innerHTML = step.counter === 'sai' ? saiHtml(step) : tawafHtml(step);
  }

   
   
  var AYAH_SRC = /^البقرة: [٠-٩]+( — )?/;
  function srcHtml(d) {
    var q = d.q && REFS.quran[d.q], h = d.h && REFS.hadith[d.h], out = '', rest = d.src.replace(AYAH_SRC, '');
    if (q) out += '<button type="button" class="src" data-act="ref" data-q="' + d.q + '">' + sys('quran') + esc('سورة ' + q.sura + ' · ' + A(q.a)) + '</button>';
    if (h) out += '<button type="button" class="src" data-act="ref" data-h="' + d.h + '">' + sys('hadith') + esc(rest || d.src) + '</button>';
    else if (rest && q) out += '<span class="src">' + esc(rest) + '</span>';
    if (!q && !h) out = '<span class="src">' + esc(d.src) + '</span>';
    return '<span class="srcs">' + out + '</span>';
  }
   
  function isEn() { return !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en'); }
   
  function uiLang() { try { return (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang()) || 'ar'; } catch (e) { return 'ar'; } }
  function meaning(d) { if (isEn()) return d.en || ''; var M = window.FawzHajjMean, L = uiLang(); return (M && M[L] && d.k && M[L][d.k]) || ''; }
  function showTr(d) { return !!d.tr && uiLang() !== 'ar' && !/^(ur|fa|ps|sd|ku|ug|pa)$/.test(uiLang()); }
  function enHtml(d) { var m = meaning(d), L = uiLang(); return (showTr(d) ? '<p class="dtr" dir="ltr" lang="ar-Latn" translate="no" data-no-i18n>' + esc(d.tr) + '</p>' : '') + (m ? '<p class="den" dir="auto" lang="' + L + '" translate="no" data-no-i18n>' + esc(m) + '</p>' : ''); }
  function duaHtml(d) {
    return '<div class="dua"><p class="t">' + esc(d.t) + '</p>' + enHtml(d) + srcHtml(d) + (d.note ? '<span class="dn">' + esc(d.note) + '</span>' : '') +
      '<button type="button" class="copy" data-act="copy" data-text="' + esc(d.t) + '" aria-label="نسخ الدعاء">' + icon('copy') + '</button></div>';
  }
  function prohItems(list, mark) {
    return list.map(function (p) { return '<li class="pitem"><span class="pnum">' + mark + '</span><span><b>' + esc(p[0]) + '</b><small>' + esc(p[1]) + '</small></span></li>'; }).join('');
  }
  function prohCompact() {
    var P = DATA.prohibited;
    return '<details class="proh"><summary>' + icon('ban') + 'محظورات الإحرام' + icon('chev', 'chev') + '</summary><ul class="plist">' +
      prohItems(P.all, '•') + prohItems(P.men.map(function (x) { return [x[0] + ' (للرجل)', x[1]]; }), '•') + prohItems(P.women.map(function (x) { return [x[0] + ' (للمرأة)', x[1]]; }), '•') +
      '</ul></details>';
  }

  function stepHtml(s, i, last) {
    var tags = (s.tags || []).map(function (t) { return '<span class="tag ' + t + '">' + DATA.tags[t].name + '</span>'; }).join('') + (s.optional ? '<span class="tag o">اختياري</span>' : '');
     
    var t0 = (s.tags || [])[0], dots = t0 ? '<span class="tdot ' + t0 + '" title="' + esc(DATA.tags[t0].name) + '" aria-label="' + esc(DATA.tags[t0].name) + '"></span>' : '';
    var first = (s.todo && s.todo[0]) || s.when || '';
    var body = '<div class="sbody">';
    body += '<p class="swhere"><span class="sw1">' + icon('pin') + '<span>' + esc(s.where) + '</span></span><span class="sw1">' + icon('cal') + '<span>' + esc(s.when) + '</span></span></p>';    
    body += '<div class="sec"><h2>' + icon('list') + 'ماذا تفعل</h2><ul class="bul">' + s.todo.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>';
    body += '<p class="tagnote">' + (tags ? '<span class="stags">' + tags + '</span>' : '') + (s.tagNote ? esc(s.tagNote) : '') + '</p>';
    if (s.counter) body += '<div class="counter">' + (s.counter === 'sai' ? saiHtml(s) : tawafHtml(s)) + '</div>';
    if (s.jamarat) body += '<div class="jam">' + jamHtml(s) + '</div><p class="jamcap">بالترتيب، وكبّر مع كل حصاة</p>';
    if (s.duas && s.duas.length) body += '<div class="sec"><h2>' + icon('dua') + 'الأدعية والأذكار</h2>' + s.duas.map(duaHtml).join('') + '</div>';
    if (s.showProhibited) body += prohCompact();
    if (s.mistakes && s.mistakes.length) body += '<div class="sec"><h2>' + icon('alert') + 'أخطاء شائعة</h2><ul class="bul warn">' + s.mistakes.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>';
    if (s.note) body += '<p class="note">' + icon('info') + '<span>' + esc(s.note) + '</span></p>';
    body += '<button type="button" class="donebtn" data-act="done" aria-pressed="' + !!S.done[s.id] + '"><span class="box">' + icon('check') + '</span>تمّ</button>';
    if (s.doneNote) body += '<p class="donenote">' + esc(s.doneNote) + '</p>';
    body += '</div>';
    return '<li class="step' + (S.done[s.id] ? ' done' : '') + (last ? ' last' : '') + '" data-id="' + s.id + '">' +
      '<span class="node"><span class="n">' + A(i + 1) + '</span>' + icon('check') + '</span>' +
      '<div class="scard"><button type="button" class="shead" data-act="toggle" aria-expanded="false">' +
      '<span class="sicon">' + icon(s.icon || 'route') + '</span>' +
      '<span class="stitle"><b>' + esc(s.title) + dots + '</b><span class="sline">' + esc(first) + '</span></span>' + icon('chev', 'chev') + '</button>' +
      '<button type="button" class="qdone" data-act="done"><span class="box">' + icon('check') + '</span>' + '<span>تمّ</span>' + (s.optional ? '<small class="qopt">اختياري</small>' : '') + '</button>' + body + '</div></li>';
  }

  function renderSteps() {
    var html = '', phase = null, n = S.steps.length;
    S.steps.forEach(function (s, i) {
      if (S.mode === 'hajj' && s.phase && s.phase !== phase) {
        phase = s.phase; var p = DATA.phases[phase];
        html += '<li class="day" role="presentation">' + icon('cal') + '<b>' + esc(p.date) + '</b><span>· ' + esc(p.name) + '</span></li>';
      }
      var nextIsDay = i + 1 < n && S.mode === 'hajj' && S.steps[i + 1].phase !== s.phase;
      html += stepHtml(s, i, i === n - 1 || nextIsDay);
    });
    $('steps').innerHTML = html;
    var first = C.nextOpen(S.done, ids());
    if (first) setOpen(first, true);
    renderProgress();
  }

  function setOpen(id, open) {
    var li = document.querySelector('.step[data-id="' + id + '"]'); if (!li) return;
    li.classList.toggle('open', open);
    li.querySelector('.shead').setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function toggleDone(id) {
    var li = document.querySelector('.step[data-id="' + id + '"]');
    var now = !S.done[id];
    if (now) S.done[id] = 1; else delete S.done[id];
    save('done.' + key(), S.done);
    li.classList.toggle('done', now);
    li.querySelector('.donebtn').setAttribute('aria-pressed', now ? 'true' : 'false');
    var qd = li.querySelector('.qdone'); if (qd) qd.setAttribute('aria-pressed', now ? 'true' : 'false');
    renderProgress();
    haptic(now);
    if (now) {
      setOpen(id, false);
      var next = C.nextOpen(S.done, ids());
      if (next) {
        setOpen(next, true);
        var el = document.querySelector('.step[data-id="' + next + '"]');
        setTimeout(function () { try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { el.scrollIntoView(); } }, 60);
      } else {
        setTimeout(function () { try { $('finish').scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {   } }, 60);
      }
    }
  }

  var lastTap = 0;
  function bump(id, delta, isReset) {
    if (delta > 0) { var t = Date.now(); if (t - lastTap < 700) return; lastTap = t; }  
    var before = C.clamp(S.count[id]);
    var after = isReset ? 0 : C.step(before, delta);
    if (after === before) return;
    if (after) S.count[id] = after; else delete S.count[id];
    save('count.' + key(), S.count);
    refreshCounter(id);
    resetVis();
    var complete = after === C.ROUNDS;
    haptic(complete);
    keepAwake(after > 0 && !complete);
    if (complete) toast(stepById(id).counter === 'sai' ? 'اكتمل السعي' : 'اكتمل الطواف');
  }

  function toggleJam(id, i) {
    var st = (S.jam[id] || [false, false, false]).slice();
    st[i] = !st[i]; S.jam[id] = st; save('jam.' + key(), S.jam);
    document.querySelector('.step[data-id="' + id + '"] .jam').innerHTML = jamHtml(stepById(id));
    haptic(st[0] && st[1] && st[2]);
  }

   
  function renderProhibited() {
    var P = DATA.prohibited, n = 0;
    function numbered(list) { return list.map(function (p) { n++; return '<li class="pitem"><span class="pnum">' + A(n) + '</span><span><b>' + esc(p[0]) + '</b><small>' + esc(p[1]) + '</small></span></li>'; }).join(''); }
    var html = '';
    html += '<div class="group"><p class="ghead">' + icon('ban') + 'على الرجل والمرأة</p><div class="card"><ul class="plist">' + numbered(P.all) + '</ul></div></div>';
    html += '<div class="group"><p class="ghead">' + icon('ban') + 'على الرجل خاصة</p><div class="card"><ul class="plist">' + numbered(P.men) + '</ul></div></div>';
    html += '<div class="group"><p class="ghead">' + icon('ban') + 'على المرأة خاصة</p><div class="card"><ul class="plist">' + numbered(P.women) + '</ul></div></div>';
    html += '<div class="group"><p class="ghead">' + icon('check') + 'مباح للمحرم</p><div class="card"><ul class="plist">' +
      P.allowed.map(function (t) { return '<li class="pitem"><span class="pnum ok">' + icon('check') + '</span><span><b>' + esc(t) + '</b></span></li>'; }).join('') + '</ul></div></div>';
    html += '<div class="group"><p class="ghead">' + icon('info') + 'إن وقع المحظور</p><div class="card"><p class="fidya">' + esc(P.fidya) + '</p></div></div>';
    $('prohibited').innerHTML = html;
  }

   
   
  function packOn(g) { return !g.hajj || S.mode === 'hajj'; }
  function packIds() { var out = []; DATA.pack.filter(packOn).forEach(function (g) { g.items.forEach(function (it) { out.push(it[0]); }); }); return out; }
  function renderPackProgress() {
    var p = C.progress(S.pack, packIds());
    $('pack-text').innerHTML = 'جهّزت ' + A(p.done) + ' من ' + A(p.total) + (p.complete ? ' <span>— الحقيبة جاهزة</span>' : '');
    $('pack-fill').style.width = p.pct + '%';
     
    DATA.pack.forEach(function (g, i) { var n = document.querySelector('#pack [data-gc="' + i + '"]'); if (!n || !packOn(g)) return; var d = g.items.filter(function (it) { return S.pack[it[0]]; }).length; n.textContent = d === g.items.length ? '✓' : d + '/' + g.items.length; n.classList.toggle('is-done', d === g.items.length); });
    $('pack-reset').style.visibility = p.done ? '' : 'hidden';  
  }
  function renderPack() {
    $('pack').innerHTML = DATA.pack.map(function (g, gi) {
      if (!packOn(g)) return '';
      return '<div class="group"><p class="ghead">' + icon('bag') + esc(g.title) + '<span class="gcount" data-gc="' + gi + '" data-no-i18n></span></p><div class="card">' + g.items.map(function (it) {
        return '<button type="button" class="check" role="checkbox" data-pack="' + it[0] + '" aria-checked="' + !!S.pack[it[0]] + '"><span class="cbox">' + icon('check') + '</span><span>' + esc(it[1]) + '</span></button>';
      }).join('') + '</div></div>';
    }).join('');
    renderPackProgress();
  }

   
  function openRef(q, h) {
    if (!UI) return;
    var box = document.createElement('div'); box.className = 'ref';
    if (q && REFS.quran[q]) {
      var a = REFS.quran[q];
      box.innerHTML = '<p class="ref__ayah">' + esc(a.t) + ' <span class="num">' + A(a.a) + '</span></p>' +
        '<p class="ref__meta">سورة ' + esc(a.sura) + ' · الآية ' + A(a.a) + '</p>' +
        (a.tafsir ? '<p class="ref__tafsir"><b>' + esc(REFS.tafsirName || 'التفسير') + '</b>' + esc(a.tafsir) + '</p>' : '') +
        '<div class="ref__acts"><a class="j-btn j-btn--primary j-btn--block" href="/islam/quran/#' + a.s + ':' + a.a + '">' + sys('quran') + '<span>فتح في المصحف</span></a>' +
        '<button class="j-btn j-btn--secondary j-btn--block" type="button" data-copy>' + sys('copy') + '<span>نسخ الآية</span></button></div>';
      box.querySelector('[data-copy]').addEventListener('click', function () { copyText(a.t + ' [' + a.sura + ': ' + a.a + ']'); });
      UI.sheet({ title: 'سورة ' + a.sura, body: box, detents: ['fit', 'large'] });
    } else if (h && REFS.hadith[h]) {
      var x = REFS.hadith[h];
      box.innerHTML = '<div class="ref__badges">' + (x.grade ? '<span class="j-badge j-badge--soft">' + esc(x.grade) + '</span>' : '') +
        (x.book ? '<span class="j-badge j-badge--gray">' + esc(x.book.replace(/^[٠-٩]+ - /, '')) + '</span>' : '') +
        '<span class="j-badge j-badge--gold">رقم ' + A(x.n) + '</span></div>' +
        '<p class="ref__hadith">' + esc(x.t) + '</p>' +
        (x.chapter ? '<p class="ref__meta">' + esc(x.chapter.replace(/^[٠-٩]+ - /, '')) + '</p>' : '') +
        '<div class="ref__acts"><a class="j-btn j-btn--primary j-btn--block" href="/islam/hadith/#' + x.n + '">' + sys('hadith') + '<span>عرض في الأحاديث</span></a>' +
        '<button class="j-btn j-btn--secondary j-btn--block" type="button" data-copy>' + sys('copy') + '<span>نسخ الحديث</span></button></div>';
      box.querySelector('[data-copy]').addEventListener('click', function () { copyText(x.t); });
      UI.sheet({ title: 'الحديث', body: box, detents: ['fit', 'large'] });
    }
  }

   
  var DUAS = [];
  function clip(t, n) { if (t.length <= n) return t; var c = t.slice(0, n), i = c.lastIndexOf(' '); return (i > n / 2 ? c.slice(0, i) : c).replace(/[،,\s]+$/, '') + '…'; }
  function T(x) { try { return x && window.JawnaSettings && JawnaSettings.t ? JawnaSettings.t(x) : (x || ''); } catch (e) { return x || ''; } }
  function norm(s) { return String(s || '').replace(/[ً-ٰٟـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه'); }
  function renderDuas() {
    DUAS = [];
    var q = norm($('dua-q').value.trim()).toLowerCase(), html = '';
    S.steps.forEach(function (s) {
      var rows = '';
      (s.duas || []).forEach(function (d) {
        var i = DUAS.length; DUAS.push({ d: d, step: s });
        if (q && norm(d.t + ' ' + (d.note || '') + ' ' + s.title + (uiLang() !== 'ar' ? ' ' + [d.tr, meaning(d), T(d.note), T(s.title)].join(' ') : '')).toLowerCase().indexOf(q) < 0) return;  
        rows += '<li><button type="button" class="j-row dx-row" data-dua="' + i + '"><span class="j-row__body"><span class="j-row__title" dir="rtl" lang="ar">' + esc(clip(d.t, 90)) + '</span>' + (meaning(d) ? '<span class="j-row__sub" dir="auto" translate="no" data-no-i18n>' + esc(clip(meaning(d), 140)) + '</span>' : '<span class="j-row__sub">' + esc(d.note || d.src) + '</span>')   + '</span>' + sys('chevron-right', 'j-row__chev') + '</button></li>';
      });
      if (rows) html += '<section class="dx-group"><h2 class="j-section-header">' + esc(s.title) + '</h2><ul class="j-list">' + rows + '</ul></section>';
    });
    $('dua-list').innerHTML = html || '<div class="j-empty"><span class="j-empty__icon">' + sys('search') + '</span><p class="j-empty__title">لا نتائج</p><p class="j-empty__text">جرّب كلمة أخرى.</p></div>';
  }
  function openDua(i) {
    var x = DUAS[i]; if (!x || !UI) return;
    var d = x.d, box = document.createElement('div'); box.className = 'ref';
    box.innerHTML = '<div class="dua" style="margin:0"><p class="t" style="padding:0;text-align:center;font-size:1.5rem">' + esc(d.t) + '</p>' + enHtml(d) + srcHtml(d) + (d.note ? '<span class="dn">' + esc(d.note) + '</span>' : '') + '</div>' +
      '<div class="ref__acts"><button class="j-btn j-btn--primary j-btn--block" type="button" data-go>' + icon('route') + '<span>اذهب إلى الخطوة</span></button>' +
      '<button class="j-btn j-btn--secondary j-btn--block" type="button" data-copy>' + sys('copy') + '<span>نسخ الدعاء</span></button></div>';
    var sh = UI.sheet({ title: x.step.title, body: box, detents: ['fit', 'large'] });
    box.querySelector('[data-copy]').addEventListener('click', function () { copyText(d.t); });
    box.addEventListener('click', function (e) { var r = e.target.closest('[data-act="ref"]'); if (r) openRef(r.dataset.q, r.dataset.h); });
    box.querySelector('[data-go]').addEventListener('click', function () {
      sh.close(); setTab('steps'); setOpen(x.step.id, true);
      var el = document.querySelector('.step[data-id="' + x.step.id + '"]');
      setTimeout(function () { try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { el.scrollIntoView(); } }, 80);
    });
  }

   
  function wire() {
    $('tabs').addEventListener('change', function (e) {
      setTab(e.detail.value);
       
      var y = $('tab-' + e.detail.value).getBoundingClientRect().top + window.scrollY - $('tabs').getBoundingClientRect().bottom - 12;
      if (window.scrollY > y) window.scrollTo(0, Math.max(0, y));
    });
    $('mode').addEventListener('change', function (e) {
      if (e.detail.value === S.mode) return;
      S.mode = e.detail.value; save('mode', S.mode); loadMode(); renderMode(); renderSteps(); renderDuas(); renderPack();
    });
    $('dua-index').addEventListener('click', function () { setTab('duas'); window.scrollTo(0, 0); });
    $('dua-q').addEventListener('input', renderDuas);
    $('dua-list').addEventListener('click', function (e) { var b = e.target.closest('[data-dua]'); if (b) openDua(b.dataset.dua); });
    function net() { $('offline').hidden = navigator.onLine !== false; }
    window.addEventListener('online', net); window.addEventListener('offline', net); net();
    $('types').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-type]'); if (!b || b.dataset.type === S.type) return;
      S.type = b.dataset.type; save('type', S.type); loadMode(); renderMode(); renderSteps(); renderDuas(); if (UI) UI.haptic();
    });
    $('prog-reset').addEventListener('click', function () {
      ask('البدء من جديد؟', 'يُمسح التقدّم والعدّادات في هذا النسك.', 'مسح التقدّم').then(function (ok) {
        if (!ok) return;
        drop('done.' + key()); drop('count.' + key()); drop('jam.' + key()); loadMode(); renderSteps(); keepAwake(false);
      });
    });
    $('steps').addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return;
      var li = b.closest('.step'), id = li && li.dataset.id, act = b.dataset.act;
      if (act === 'toggle') setOpen(id, !li.classList.contains('open'));
      else if (act === 'done') toggleDone(id);
      else if (act === 'copy') copyText(b.dataset.text);
      else if (act === 't-next' || act === 's-next') bump(id, 1);
      else if (act === 't-undo' || act === 's-undo') bump(id, -1);
      else if (act === 't-reset' || act === 's-reset') ask('تصفير العدّاد؟', '', 'تصفير').then(function (ok) { if (ok) bump(id, 0, true); });
      else if (act === 'ref') openRef(b.dataset.q, b.dataset.h);
      else if (act === 'jam') toggleJam(id, Number(b.dataset.i));
    });
    $('pack').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-pack]'); if (!b) return;
      var k = b.dataset.pack; if (S.pack[k]) delete S.pack[k]; else S.pack[k] = 1;
      save('pack', S.pack); b.setAttribute('aria-checked', S.pack[k] ? 'true' : 'false'); renderPackProgress(); haptic(false);
    });
    $('pack-reset').addEventListener('click', function () {
      ask('تفريغ القائمة؟', 'تُزال كل العلامات من قائمة الحقيبة.', 'تفريغ').then(function (ok) { if (ok) { S.pack = {}; save('pack', S.pack); renderPack(); } });
    });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState !== 'visible') wake = null; });
  }

  loadMode();
  renderMode(); renderLegend(); renderSteps(); renderProhibited(); renderPack(); renderDuas();
  if (uiLang() !== 'ar' && !isEn() && !(window.FawzHajjMean && window.FawzHajjMean[uiLang()])) {  
    var ms = document.createElement('script'); ms.src = '/islam/hajj/mean/' + uiLang() + '.js?v=b83a'; ms.async = true;
    ms.onload = function () { var open = Array.prototype.map.call(document.querySelectorAll('.step.open'), function (li) { return li.getAttribute('data-id'); }); renderSteps(); document.querySelectorAll('.step.open').forEach(function (li) { setOpen(li.getAttribute('data-id'), false); }); open.forEach(function (id) { setOpen(id, true); }); renderDuas(); };
    document.head.appendChild(ms);
  }
  $('disclaimer').textContent = DATA.disclaimer;
  setTab(S.tab);
  wire();
})();
 
(function () { try { if (!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en')) return; var m = { hajj: 'Hajj', ihram: 'Ihram' }; Array.prototype.forEach.call(document.querySelectorAll('#mode button[value=hajj], .j-seg button[value=ihram]'), function (b) { b.textContent = m[b.value]; }); } catch (e) {} })();

 
