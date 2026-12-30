 
(function () {
  'use strict';
  var C = window.JawnaHifzCore;
  var NAMES = ["الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه","الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ","النازعات","عبس","التكوير","الانفطار","المطففين","الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"];
   
  var RECITERS = [
    ['7', 'مشاري العفاسي'], ['97', 'ياسر الدوسري'], ['3', 'عبد الرحمن السديس'], ['10', 'سعود الشريم'],
    ['2', 'عبد الباسط عبد الصمد (مرتل)'], ['1', 'عبد الباسط عبد الصمد (مجود)'], ['6', 'محمود خليل الحصري'],
    ['9', 'محمد صديق المنشاوي'], ['4', 'أبو بكر الشاطري'], ['5', 'هاني الرفاعي'], ['161', 'خليفة الطنيجي']
  ];
  var DAYS = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
  var DAY1 = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
  var $ = function (id) { return document.getElementById(id); };
  var digits = '٠١٢٣٤٥٦٧٨٩';
  function toArabic(n) { return String(n).replace(/\d/g, function (d) { return digits[d]; }).replace(/\./g, '٫'); }
  function num(n) { return toArabic(Math.round(n).toLocaleString('en-US').replace(/,/g, '٬')); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function icon(id) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    s.setAttribute('class', 'ji'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#' + id); s.appendChild(u); return s;
  }
  function setIcon(btn, id) { var u = btn.querySelector('use'); if (u) u.setAttribute('href', '#' + id); }
  function haveOf(have, n) { return toArabic(have) + ' من ' + toArabic(n) + (n >= 3 && n <= 10 && oth82() === false && window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'ar' ? ' آيات' : ' آية'); }  
  function ayahWord(n) { return n === 1 ? 'آية واحدة' : n === 2 ? 'آيتان' : n <= 10 ? toArabic(n) + ' آيات' : num(n) + ' آية'; }
   
  function ayahN(n) { if (oth82()) { try { var lg = JawnaSettings.lang(), cat = new Intl.PluralRules(lg === 'ku' ? 'ckb' : lg === 'pa' ? 'pa-Arab' : lg).select(n), nn = new Intl.NumberFormat(lg === 'ku' ? 'ckb' : lg === 'pa' ? 'pa-Arab' : lg, { numberingSystem: 'latn' }).format(n); var w = T82('{n} آية#' + cat, { n: nn }) || T82('{n} آية#other', { n: nn }); if (w) return w; } catch (_) {} } return ayahWord(n); }
  function qsMonths(n) { return n <= 1 ? 'شهر' : n === 2 ? 'شهرين' : n <= 10 ? toArabic(n) + ' أشهر' : toArabic(n) + ' شهرًا'; }  
  function qsYears(n) { return n <= 1 ? 'سنة' : n === 2 ? 'سنتين' : n <= 10 ? toArabic(n) + ' سنوات' : toArabic(n) + ' سنةً'; }
  function daysWord(n, g) { return n === 1 ? 'يوم واحد' : n === 2 ? (g && window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'ar' ? 'يومين' : 'يومان')   : n <= 10 ? toArabic(n) + ' أيام' : toArabic(n) + ' يوماً'; }
  function ref(s, a) { if (oth82()) { var w83 = T82('{s}، الآية {a}', { s: tr82('سورة ' + NAMES[s - 1]), a: String(a) }); if (w83) return w83; } return 'سورة ' + NAMES[s - 1] + '، الآية ' + toArabic(a); }  
  function quranUrl(s, a, hidden) { return '/islam/quran/?hifz=' + (hidden ? '1' : '0') + '#' + s + ':' + a; }
  function today() { return C.dayNum(); }

   
  var KEY = 'jawna.hifz.state', PKEY = 'jawna.hifz.player', TKEY = 'jawna.hifz.test', TABKEY = 'jawna.hifz.tab';
  function readJSON(k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (_) { return null; } }
  function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } }
  var state = C.normalize(readJSON(KEY)) || C.defaultState();
  var mem = C.setFromRanges(state.mem);
  function save() {
    state.mem = C.rangesFromSet(mem); state.updated = Date.now(); C.prune(state, today());
    if (writeJSON(KEY, state)) return true;
    toast('تعذر الحفظ على هذا الجهاز');
    return false;
  }
  function bump() { var d = today(); state.act[d] = (state.act[d] || 0) + 1; return d; }

  function toast(msg, ic) { if (window.JawnaUI) JawnaUI.toast(msg, { icon: ic || 'check-circle', ms: 2200 }); }
   
  function ask(title, text, ok, destructive) {
    if (window.JawnaUI) return JawnaUI.confirm({ title: title, text: text, ok: ok, destructive: !!destructive });
    return Promise.resolve(window.confirm(title + (text ? '\n' + text : '')));
  }

   
  var Q = null;
  function text(s, a) { return Q ? Q.surahs[s - 1].verses[a - 1][0] : ''; }
  function marked(s, a) { return text(s, a) + ' ﴿' + toArabic(a) + '﴾'; }
   
  function putMarked(node, s, a, body) { node.textContent = (body == null ? text(s, a) : body) + ' '; node.appendChild(el('span', 'n', '﴿' + toArabic(a) + '﴾')); }

   
  function radio(id, value, onPick) {
    var box = $(id);
    function mark(v) { box.querySelectorAll('[data-v]').forEach(function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-v') === String(v))); }); }
    mark(value);
    box.addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (!b) return; mark(b.getAttribute('data-v')); onPick(b.getAttribute('data-v')); });
    return mark;
  }
   
  function oth82() { try { var g = window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang(); return !!g && g !== 'ar' && g !== 'en'; } catch (_) { return false; } }
  function tr82(s) { try { return JawnaSettings.t(s) || s; } catch (_) { return s; } }
  function T82(k, v) { var s = k; try { s = JawnaSettings.tExact(k); } catch (_) {} if (!s || s === k) return null; for (var x in v) s = s.split('{' + x + '}').join(v[x]); return s; }
  function uiEn() { try { return !!(window.JawnaSettings && JawnaSettings.get('ui.lang') === 'en'); } catch (e) { return false; } }
   
  function sLab80(n){try{var J=window.JawnaSettings,lg=J&&J.lang&&J.lang();if(!lg||lg==='ar'||!J.t)return n;var k='سورة '+n,v=J.t(k);if(!v||v===k)return n;if(/[؀-ۿ]/.test(v))return v;var w=v.replace(/^(Surah|Sourate|Sure|Sura|Surata|Surja|Suuradda|Suratul|Soera|Súrà|Сура|Сураи|सूरह|সূরা|সুরা|સૂરહ|സൂറത്തുൽ|സൂറത്ത്|ஸூரா|சூரா|సూరహ్|సూరా|ሱረቱል|ሱረቱ|ซูเราะฮ์)\s*/,'').replace(/\s+(suresi|Suresi|surəsi|сүресі|сүрөсү|surasi)$/,'').replace(/^«(.*)»$/,'$1');return w||v;}catch(e){return n}}  
  function uiL80() { try { return (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang()) || 'ar'; } catch (e) { return 'ar'; } }
  function surahLabel(n) { return sLab80(n); }
  function fillSurahs(sel) { sel.textContent = ''; NAMES.forEach(function (n, i) { var o = el('option', '', toArabic(i + 1) + ' - ' + surahLabel(n)); o.value = String(i + 1); sel.appendChild(o); }); }
  function fillAyahs(sel, s, value) { sel.textContent = ''; for (var a = 1; a <= C.COUNTS[s - 1]; a++) { var o = el('option', '', toArabic(a)); o.value = String(a); sel.appendChild(o); } sel.value = String(value || 1); }
  function rangeLabel(ranges) {
    var segs = C.segments(ranges);
    if (!segs.length) return '';
    function one(g) { return g.f === g.t ? NAMES[g.s - 1] + ' ' + toArabic(g.f) : NAMES[g.s - 1] + ' ' + toArabic(g.f) + '–' + toArabic(g.t); }
    if (segs.length === 1) { var g = segs[0]; if (g.f === 1 && g.t === C.COUNTS[g.s - 1] && uiEn()) return 'All of سورة ' + NAMES[g.s - 1];   if (g.f === 1 && g.t === C.COUNTS[g.s - 1] && oth82()) { var w82 = T82('سورة {s} كاملة', { s: tr82('سورة ' + NAMES[g.s - 1]) }); if (w82) return w82; }   return 'سورة ' + NAMES[g.s - 1] + (g.f === 1 && g.t === C.COUNTS[g.s - 1] ? ' كاملة' : '، ' + (g.f === g.t ? 'الآية ' + toArabic(g.f) : toArabic(g.f) + '–' + toArabic(g.t))); }
    if (ranges.length === 1) { var a = segs[0], b = segs[segs.length - 1]; if (uiEn()) return surahLabel(NAMES[a.s - 1]) + ' ' + a.f + ' – ' + surahLabel(NAMES[b.s - 1]) + ' ' + b.t;   return 'من ' + NAMES[a.s - 1] + ' ' + toArabic(a.f) + ' إلى ' + NAMES[b.s - 1] + ' ' + toArabic(b.t); }
    var head = segs.slice(0, 2).map(one).join('، ');
    return segs.length > 2 ? head + ' و' + toArabic(segs.length - 2) + ' مقاطع أخرى' : head;
  }

   
  var tab = ['plan', 'player', 'test', 'progress'].indexOf(readJSON(TABKEY)) >= 0 ? readJSON(TABKEY) : 'plan';
  function daysNote() { var n = $('pf-days-note'); if (n) n.hidden = form.days.indexOf(0) < 0; }  
  function showTab(name) {
    tab = name; writeJSON(TABKEY, name);
    document.querySelectorAll('#tabs [data-tab]').forEach(function (b, i) { var on = b.getAttribute('data-tab') === name; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on) $('tabs').style.setProperty('--i', i); });
    ['plan', 'player', 'test', 'progress'].forEach(function (v) { $('v-' + v).hidden = v !== name; });
    if (name === 'plan') renderPlan();
    if (name === 'progress') renderProgress();
    if (name === 'test' && !readJSON(TKEY) && !quiz) {  
      var tw1 = ensureToday(), ta = tw1 && tw1.nw && C.sa(tw1.nw[0]), tb = tw1 && tw1.nw && C.sa(tw1.nw[1]);
      if (ta && tb && ta[0] === tb[0] && (T.s !== ta[0] || T.f !== ta[1] || T.t !== tb[1])) { T.s = ta[0]; T.f = ta[1]; T.t = tb[1]; $('ts-surah').value = String(T.s); fillAyahs($('ts-from'), T.s, T.f); fillAyahs($('ts-to'), T.s, T.t); }
    }
    if (name === 'test') renderTestInfo();
    if (name === 'player' && !readJSON(PKEY) && !P.playing && !P.queue && !P.session) {  
      var tw0 = ensureToday(), na = tw0 && tw0.nw && C.sa(tw0.nw[0]), nb = tw0 && tw0.nw && C.sa(tw0.nw[1]);
      if (na && nb && na[0] === nb[0] && (P.s !== na[0] || P.f !== na[1] || P.t !== nb[1])) { P.s = na[0]; P.f = na[1]; P.t = nb[1]; P.segs = [{ s: P.s, f: P.f, t: P.t }]; syncPlayerSelects(); restartAt(0); }
    }
    if (name === 'player') showStep();
    updateMini();
     
    var tw = document.querySelector('.tabs-wrap'), vw = $('v-' + name);
    if (tw && vw) { var y0 = vw.getBoundingClientRect().top + window.scrollY - tw.getBoundingClientRect().bottom - 16; if (window.scrollY > y0) window.scrollTo(0, Math.max(0, y0)); }
  }
  $('tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) showTab(b.getAttribute('data-tab')); });
   
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-goprog]')) { showTab('progress'); window.scrollTo(0, 0); } });
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('[data-goprog]')) { e.preventDefault(); showTab('progress'); } });
  (function () {
    var tw = document.querySelector('.tabs-wrap');
    function upd() { tw.classList.toggle('scrolled', tw.getBoundingClientRect().top <= parseFloat(getComputedStyle(tw).top) + 0.5 && window.scrollY > 8); }
    window.addEventListener('scroll', upd, { passive: true }); upd();
  })();
  $('tabs').addEventListener('keydown', function (e) {
    var order = ['plan', 'player', 'test', 'progress'], i = order.indexOf(tab), d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0;
    if (!d) return; e.preventDefault(); var n = order[(i + d + 4) % 4]; showTab(n); $('tab-' + n).focus();
  });

   
  var editing = false, gradeOpen = {}, showVerses = false;
  function ensureToday(defer) {
    if (!state.plan) return null;
    var d = today();
    if (!state.today || state.today.day !== d) { state.today = C.buildToday(state, d, mem); state.today.done = {}; if (!defer) save(); }
    if (!state.today.done) state.today.done = {};
    return state.today;
  }
  var form = { mode: 'amma', s: 114, a: 1, dir: -1, amount: 5, days: [1, 1, 1, 1, 1, 1, 1], near: 7, cycle: 14 };
  var markStart, markAmount, markNear, markCycle, markDir;
  function formFromPlan() {
    var p = state.plan;
    if (!p) return;
    var sa = C.sa(p.start);
    form = { mode: p.start === C.gi(114, 1) && p.dir === -1 ? 'amma' : p.start === 0 && p.dir === 1 ? 'fatiha' : 'custom', s: sa[0], a: sa[1], dir: p.dir, amount: p.amount, days: p.days.slice(), near: p.near, cycle: p.cycle };
  }
  function syncForm() {
    markStart(form.mode); markAmount(form.amount); markNear(form.near); markCycle(form.cycle); markDir(form.dir);
    $('pf-custom').hidden = form.mode !== 'custom';
    $('pf-surah').value = String(form.s); fillAyahs($('pf-ayah'), form.s, form.a);
    $('pf-days').querySelectorAll('button').forEach(function (b, i) { b.setAttribute('aria-pressed', String(!!form.days[i])); }); daysNote();
  }
  function initForm() {
    fillSurahs($('pf-surah'));
    [6, 0, 1, 2, 3, 4, 5].forEach(function (i) { var d = DAYS[i], b = el('button', '', d); try { if (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'ar') { b.textContent = 'حنثرخجس'.charAt(i); b.setAttribute('aria-label', d); b.title = d; } else if (uiL80() !== 'en') { b.textContent = new Intl.DateTimeFormat(uiL80(), { weekday: 'short' }).format(new Date(Date.UTC(2023, 0, 1 + i, 12))); b.setAttribute('aria-label', new Intl.DateTimeFormat(uiL80(), { weekday: 'long' }).format(new Date(Date.UTC(2023, 0, 1 + i, 12)))); b.setAttribute('data-no-i18n', ''); } } catch (_) {}       b.type = 'button'; b.addEventListener('click', function () { form.days[i] = form.days[i] ? 0 : 1; if (form.days.indexOf(1) < 0) form.days[i] = 1; b.setAttribute('aria-pressed', String(!!form.days[i])); daysNote(); }); $('pf-days').appendChild(b); });
    markStart = radio('pf-start', form.mode, function (v) { form.mode = v; $('pf-custom').hidden = v !== 'custom'; });
    markAmount = radio('pf-amount', form.amount, function (v) { form.amount = Number(v); });
    markNear = radio('pf-near', form.near, function (v) { form.near = Number(v); });
    markCycle = radio('pf-cycle', form.cycle, function (v) { form.cycle = Number(v); });
     
    if (uiEn()) [['7', '1 week'], ['14', '2 weeks'], ['30', '1 month'], ['0', 'Juz a day']].forEach(function (x) { var bt = document.querySelector('#pf-cycle [data-v="' + x[0] + '"]'); if (bt) { bt.setAttribute('data-no-i18n', ''); bt.textContent = x[1]; } });
    else if (uiL80() !== 'ar') { var lg80 = uiL80(), nu80 = function (n, u) { try { return new Intl.NumberFormat(lg80, { style: 'unit', unit: u, unitDisplay: 'long' }).format(n); } catch (e) { return ''; } }; [['7', nu80(1, 'week')], ['14', nu80(2, 'week')], ['30', nu80(1, 'month')]].forEach(function (x) { var bt = document.querySelector('#pf-cycle [data-v="' + x[0] + '"]'); if (bt && x[1]) { bt.setAttribute('data-no-i18n', ''); bt.textContent = x[1]; } }); }  
    markDir = radio('pf-dir', form.dir, function (v) { form.dir = Number(v); });
    $('pf-surah').addEventListener('change', function () { form.s = Number($('pf-surah').value); form.a = 1; fillAyahs($('pf-ayah'), form.s, 1); });
    $('pf-ayah').addEventListener('change', function () { form.a = Number($('pf-ayah').value); });
    $('plan-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var start = form.mode === 'amma' ? C.gi(114, 1) : form.mode === 'fatiha' ? 0 : C.gi(form.s, form.a);
      var dir = form.mode === 'amma' ? -1 : form.mode === 'fatiha' ? 1 : form.dir;
      var oldPlan = state.plan, oldToday = state.today, oldGrades = gradeOpen;
      state.plan = { start: start, dir: dir, amount: form.amount, days: form.days.slice(), near: form.near, cycle: form.cycle, created: (state.plan && state.plan.created) || today() };
      var qsKeep = state.today && state.today.day === today() ? state.today : null;  
      state.today = null; editing = false; gradeOpen = {};
      ensureToday(true); if (qsKeep && qsKeep.done && state.today) { state.today.done = qsKeep.done; if (qsKeep.done.nw && qsKeep.nw) { state.today.nw = qsKeep.nw; state.today.lessonDay = qsKeep.lessonDay; state.today.lessonId = qsKeep.lessonId; } } if (!save()) { state.plan = oldPlan; state.today = oldToday; gradeOpen = oldGrades; editing = true; return; } renderPlan(); window.scrollTo(0, 0);
      toast('حُفظت الخطة');
    });
    $('pf-cancel').addEventListener('click', function () { editing = false; renderPlan(); window.scrollTo(0, 0); });
    $('plan-edit').addEventListener('click', function () { editing = true; formFromPlan(); syncForm(); renderPlan(); $('plan-form').scrollIntoView({ block: 'start' }); });
    $('intro-go').addEventListener('click', function () { var f = $('plan-form'); f.scrollIntoView({ block: 'start', behavior: 'smooth' }); f.classList.remove('flash'); void f.offsetWidth; f.classList.add('flash'); });
    $('intro-have').addEventListener('click', function () { showTab('progress'); });
  }

  function renderPlan() {
    var hasPlan = !!state.plan;
    $('plan-intro').hidden = hasPlan;
    $('plan-form').hidden = hasPlan && !editing;
    $('pf-cancel').hidden = !hasPlan;
    $('pf-save').textContent = hasPlan ? 'حفظ التعديلات' : 'ابدأ الخطة';
    $('today').hidden = !hasPlan || editing;
    if (!hasPlan || editing) { if (!hasPlan) syncForm(); return; }
    var t = ensureToday(), box = $('items'), total = 0, done = 0;
    box.textContent = '';
    if (t.offer) box.appendChild(backItem(t)); else if (t.cu) box.appendChild(catchItem(t));  
     
    if (t.nw) { total++; if (t.done.nw || t.base) done++; box.appendChild(newItem(t)); }  
    else if (t.rest) box.appendChild(restItem(t));
    else if (C.planRemaining(state.plan, mem) === 0) box.appendChild(infoItem('i-check', 'أتممت خطتك', 'بارك الله لك فيما حفظت. واصل المراجعة، أو عدّل الخطة لتبدأ مقطعاً جديداً.'));
    [['weak', 'i-anchor', 'تثبيت', 'آيات تعثّرت فيها في الاختبار أو المراجعة'],
      ['near', 'i-recent', 'المراجعة القريبة', 'ما حفظته في آخر ' + daysWord(state.plan.near, 1)],
      ['far', 'i-cycle', 'المراجعة البعيدة', 'جزء من محفوظك القديم بالتناوب']].forEach(function (k) {
      if (!t[k[0]].length) return;
      total++; if (t.done[k[0]]) done++;
      box.appendChild(reviewItem(k[0], k[1], k[2], k[3], t[k[0]], t));
    });
    if (!total && !t.rest) box.appendChild(infoItem('i-seed', 'لا مراجعة بعد', 'ستظهر المراجعة هنا بعد أن تحفظ أول دروسك أو تعلّم محفوظك في «تقدّمي».')); (function (r) { if (r) { r.setAttribute('data-goprog', ''); r.setAttribute('role', 'link'); r.tabIndex = 0; } })(box.lastChild && box.lastChild.querySelector('.rest'));
    var date = new Date();
    var dl = ''; try { dl = date.toLocaleDateString('ar-u-nu-arab', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (_) { dl = DAYS[date.getDay()]; }
    $('today-date').textContent = dl;
    $('today-sub').textContent = total ? (done === total ? 'أتممت ورد اليوم، بارك الله فيك' : done ? 'أنجزت ' + toArabic(done) + ' من ' + toArabic(total) : uiEn() ? 'You have ' + (total === 1 ? 'one task' : total + ' tasks') + ' today'   : oth82() && T82('أمامك مهمة واحدة اليوم') ? (total === 1 ? T82('أمامك مهمة واحدة اليوم') : T82('مهام اليوم: {n}', { n: total }))   : 'أمامك ' + (total === 1 ? 'مهمة واحدة' : total === 2 ? 'مهمتان' : toArabic(total) + ' مهام') + ' اليوم') : (t.rest ? 'يوم مراجعة خفيف' : '');
    $('today').classList.toggle('all-done', !!total && done === total);
    renderChecklist(t);
    $('ring-txt').textContent = total ? toArabic(Math.round(done / total * 100)) + '٪' : '';
    $('ring-fg').style.strokeDashoffset = String(97.4 * (1 - (total ? done / total : 0)));
     
    var p = state.plan, sa = C.sa(p.start), dpw = p.days.reduce(function (a, b) { return a + b; }, 0);
    var from = p.start === C.gi(114, 1) && p.dir === -1 ? 'من سورة الناس نحو أول المصحف' : (p.start === 0 ? 'من الفاتحة' : 'من ' + NAMES[sa[0] - 1] + ' ' + toArabic(sa[1])) + (p.dir === -1 && p.start !== C.gi(114, 1) ? ' نحو أول المصحف' : p.start === 0 ? ' بترتيب المصحف' : '');
    var en = uiEn();
    if (en) {  
      var pd = $('plan-desc'); pd.textContent = ''; pd.appendChild(el('span', '', from)); pd.appendChild(document.createTextNode(' · ' + p.amount + (p.amount === 1 ? ' ayah' : ' ayahs') + ' a day · ' + (dpw === 7 ? 'every day' : dpw + (dpw === 1 ? ' day' : ' days') + ' a week')));
    } else if (uiL80() !== 'ar') {  
      var lgP = uiL80(), Tp = function (s) { try { var v = JawnaSettings.t(s); return v && v !== s ? v : ''; } catch (e) { return ''; } }, pd2 = $('plan-desc'), dl80 = [];
      p.days.forEach(function (on, i) { if (on) try { dl80.push(new Intl.DateTimeFormat(lgP, { weekday: 'short' }).format(new Date(Date.UTC(2023, 0, 1 + i, 12)))); } catch (e) {} });
      pd2.textContent = ''; pd2.appendChild(el('span', '', from)); var tl80 = el('span', '', ' · ' + p.amount.toLocaleString(lgP) + ' ' + (Tp('آية') || 'ayah') + ' · ' + (dpw === 7 ? (Tp('كل يوم') || '7/7') : dl80.join(', '))); tl80.setAttribute('data-no-i18n', ''); pd2.appendChild(tl80);
    } else
    $('plan-desc').textContent = from + '، ' + ayahWord(p.amount) + '، ' + daysWord(dpw) + ' في الأسبوع';
    var planned = t.nw && !t.base && !t.done.nw && t.nw[1] - t.nw[0] + 1 > p.amount && C.nextLesson(p, mem);
    if (planned && planned[0] === t.nw[0] && planned[1] === t.nw[1]) {
      var tail = C.segments([t.nw])[0], firstExtra = tail.f + p.amount;
      var extra = el('bdi', '', surahLabel(NAMES[tail.s - 1]) + ' ' + tail.f.toLocaleString(uiL80()) +
        (firstExtra - 1 > tail.f ? '–' + (firstExtra - 1).toLocaleString(uiL80()) : '') + ' + ' + firstExtra.toLocaleString(uiL80()) +
        (tail.t > firstExtra ? '–' + tail.t.toLocaleString(uiL80()) : ''));
      extra.setAttribute('data-no-i18n', '');
      $('plan-desc').appendChild(document.createTextNode(' · '));
      $('plan-desc').appendChild(extra);
    }
    var left = C.planRemaining(p, mem);
    if (left && en) {
      var dE = Math.ceil(left / p.amount / (dpw / 7)), mE = Math.round(dE / 30), yE = Math.round(dE / 365);
      $('plan-left').setAttribute('data-no-i18n', '');
      $('plan-left').textContent = left.toLocaleString('en-US') + (left === 1 ? ' ayah' : ' ayahs') + ' left · ' + (dE < 60 ? dE + (dE === 1 ? ' day' : ' days') : dE < 730 ? 'about ' + mE + (mE === 1 ? ' month' : ' months') : 'about ' + yE + ' years');
    } else if (left && uiL80() !== 'ar') {  
      var lgL = uiL80(), dO = Math.ceil(left / p.amount / (dpw / 7)), Tl = function (s) { try { var v = JawnaSettings.t(s); return v && v !== s ? v : ''; } catch (e) { return ''; } }, uO = function (n, u) { try { return new Intl.NumberFormat(lgL, { style: 'unit', unit: u, unitDisplay: 'long' }).format(n); } catch (e) { return n + ''; } };
      var lw = Tl('متبقٍ'); lw = lw ? lw.charAt(0).toLocaleUpperCase(lgL) + lw.slice(1) + ': ' : '';
      $('plan-left').setAttribute('data-no-i18n', '');
      $('plan-left').textContent = lw + left.toLocaleString(lgL) + ' ' + (Tl('آية') || '') + ' · ' + (dO < 60 ? uO(dO, 'day') : '~' + (dO < 730 ? uO(Math.round(dO / 30), 'month') : uO(Math.round(dO / 365), 'year')));
    } else if (left) {
      var days = Math.ceil(left / p.amount / (dpw / 7)), est = days < 60 ? daysWord(days) : days < 730 ? 'نحو ' + qsMonths(Math.round(days / 30)) : 'نحو ' + qsYears(Math.round(days / 365));  
      $('plan-left').textContent = 'متبقٍ ' + num(left) + ' آية، ' + (days < 60 ? 'نحو ' : '') + est;
    } else $('plan-left').textContent = '';
  }
   
  function renderChecklist(t) {
    var ul = $('today-list'), rows = [];
    ul.textContent = '';
    if (t.nw) rows.push(['nw', 'الدرس الجديد', rangeLabel([t.nw]), !!t.done.nw]);
    [['weak', 'تثبيت'], ['near', 'المراجعة القريبة'], ['far', 'المراجعة البعيدة']].forEach(function (k) {
      if (t[k[0]] && t[k[0]].length) rows.push([k[0], k[1], rangeLabel(t[k[0]]), !!t.done[k[0]]]);
    });
    $('checklist-wrap').hidden = rows.length < 2;  
    rows.forEach(function (r) {
      var li = el('li'), b = el('button', 'j-row h-task' + (r[3] ? ' is-done' : '')); b.type = 'button';
      var tick = el('span', 'h-tick'); tick.appendChild(icon('i-check'));
      var body = el('span', 'j-row__body'); body.appendChild(el('span', 'j-row__title', r[1])); body.appendChild(el('span', 'j-row__sub', r[2]));
      b.appendChild(tick); b.appendChild(body);
      b.appendChild(el('span', 'j-row__value', r[3] ? 'تم' : ''));
      var ch = icon('i-chev'); ch.setAttribute('class', 'ji j-row__chev h-chev'); b.appendChild(ch);
      b.setAttribute('aria-label', r[1] + '، ' + r[2] + (r[3] ? '، تم' : '، لم يتم بعد'));
      b.addEventListener('click', function () {
        var c = $('it-' + r[0]); if (!c) return;
        c.scrollIntoView({ block: 'center', behavior: 'smooth' });
        c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash');
      });
      li.appendChild(b); ul.appendChild(li);
    });
  }
  function cardShell(kind, ic, title, refText, meta, isDone) {
    var card = el('div', 'card item' + (isDone ? ' is-done' : ''));
    card.id = 'it-' + (kind || 'nw');
    var head = el('div', 'item-head'), g = el('span', 'g-ic ' + kind), body = el('div', 'item-body'), h = el('h3', '', title);
    g.appendChild(icon(ic));
    if (isDone) { var bd = el('span', 'done-badge'); bd.appendChild(icon('i-check')); bd.appendChild(document.createTextNode('تم')); h.appendChild(bd); }
    body.appendChild(h);
    if (refText) body.appendChild(el('p', 'item-ref', refText));
    if (meta) body.appendChild(el('p', 'item-meta', meta));
    head.appendChild(g); head.appendChild(body); card.appendChild(head);
    return card;
  }
  function actions(ranges, each) {
    var row = el('div', 'item-actions'), s0 = C.segments(ranges)[0];
    function link(ic, label, href) { var a = el('a', 'act'); a.href = href; a.appendChild(icon(ic)); a.appendChild(el('span', '', label)); row.appendChild(a); }
    link('i-book', 'قراءة', quranUrl(s0.s, s0.f, false));
    link('i-eyeoff', 'مخفي', quranUrl(s0.s, s0.f, true));
    var b = el('button', 'act'); b.type = 'button'; b.appendChild(icon('i-repeat')); b.appendChild(el('span', '', 'تكرار'));
    b.addEventListener('click', function () { P.qsrc = ''; loadPlayer(C.segments(ranges), each); showTab('player'); });
    row.appendChild(b); row.appendChild(el('span', 'sp'));
    return row;
  }
  function newItem(t) {
    var r = t.nw, n = r[1] - r[0] + 1, card = cardShell('', 'i-seed', t.base ? 'درس إضافي' : 'الدرس الجديد', rangeLabel([r]), (oth82() && T82('{a}، الجزء {j}', { a: ayahN(n), j: String(C.juzOf(r[0])) })) || ayahWord(n) + '، الجزء ' + toArabic(C.juzOf(r[0])), t.done.nw);  
    if (Q && !t.done.nw) {
      var tg = el('button', 'expand', showVerses ? 'إخفاء الآيات' : 'عرض الآيات'); tg.type = 'button';
      tg.addEventListener('click', function () { showVerses = !showVerses; renderPlan(); });
      card.querySelector('.item-body').appendChild(tg);
      if (showVerses) {
        var v = el('p', 'verses quran');
        for (var g = r[0]; g <= r[1]; g++) { var p = C.sa(g); v.appendChild(document.createTextNode(text(p[0], p[1]) + ' ')); v.appendChild(el('span', 'n', '﴿' + toArabic(p[1]) + '﴾')); v.appendChild(document.createTextNode(' ')); }
        card.appendChild(v);
      }
    }
    bindRef(card, [r]);
    var row = actions([r], 5), btn = el('button', 'done-btn' + (t.done.nw ? ' undo' : '')); btn.type = 'button';
    if (t.done.nw) {
      btn.textContent = 'تراجع';
      btn.addEventListener('click', function () {
         
        var current = C.normalize(readJSON(KEY)), cardDay = current && current.today;
        if (!cardDay || !cardDay.done || !cardDay.done.nw || cardDay.day !== t.day ||
            !cardDay.nw || cardDay.nw[0] !== r[0] || cardDay.nw[1] !== r[1] ||
            cardDay.lessonId !== t.lessonId) return;
        state = current; t = cardDay; mem = C.setFromRanges(state.mem);
        var credited = t.lessonDay == null ? t.day : t.lessonDay;
        if (state.act[credited] > 1) state.act[credited]--;
        else delete state.act[credited];
        delete t.lessonDay; delete t.lessonId;
        for (var g = r[0]; g <= r[1]; g++) mem[g] = 0;
        state.lessons = state.lessons.filter(function (l) { return !(l[0] === r[0] && l[1] === r[1] && l[2] === t.day); });
        t.done.nw = false; save(); renderPlan();
      });
    } else {
      btn.appendChild(icon('i-check')); btn.appendChild(document.createTextNode('حفظتها'));
      btn.addEventListener('click', function () {
        for (var g = r[0]; g <= r[1]; g++) mem[g] = 1;
        state.lessons.push([r[0], r[1], t.day]); if (C.touch) C.touch(state, [r], t.day, mem); t.done.nw = true; showVerses = false; t.lessonDay = bump(); t.lessonId = Date.now().toString(36) + Math.random().toString(36).slice(2); save(); renderPlan(); toast('بارك الله لك');
      });
    }
    row.appendChild(btn); card.appendChild(row);
    if (t.done.nw) {
      var more = C.nextLesson(state.plan, mem);
      if (more) {
        var mb = el('button', 'pill'); mb.type = 'button'; mb.style.marginTop = '10px'; mb.appendChild(icon('i-plus')); mb.appendChild(document.createTextNode('درس إضافي'));
        mb.addEventListener('click', function () { t.base = 1; t.nw = more; t.done.nw = false; save(); renderPlan(); });
        card.appendChild(mb);
      }
    }
    return card;
  }
   
  var BK = {
    ar: { title: 'أهلاً بعودتك', away: 'مرّت {n} على آخر ورد، وطال عهدك ببعض محفوظك القديم.', how: 'مراجعة فقط، الأقدم فالأقدم، بقدر وردك المعتاد تقريباً. ويعود الحفظ الجديد بعدها.',
      yes: 'راجع {d} أولاً', no: 'أكمل كالمعتاد', cuT: 'أيام المراجعة', cuM: 'اليوم {k} من {n}، مراجعة فقط والأقدم أولاً', cuEnd: 'عُد إلى الحفظ الجديد', ok: 'بارك الله في وقتك' },
    en: { title: 'Welcome back', away: 'It has been {n} since your last session, and some older memorization has waited a while.', how: 'Revision only, oldest first, close to your usual daily amount. New lessons return after.',
      yes: 'Catch up for {d}', no: 'Continue as before', cuT: 'Catch-up days', cuM: 'Day {k} of {n} · revision only, oldest first', cuEnd: 'Back to new lessons', ok: 'May Allah bless your time' }
  };
  function bkL() { try { var l = window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang(); return !l || l === 'ar' ? 'ar' : 'en'; } catch (_) { return 'ar'; } }
  function bkT(k, v) { var s = BK[bkL()][k]; for (var x in v || {}) s = s.split('{' + x + '}').join(v[x]); return s; }
  function bkDays(n) { return bkL() === 'ar' ? daysWord(n) : (n === 1 ? '1 day' : n + ' days'); }
  function bkNum(n) { return bkL() === 'ar' ? toArabic(n) : String(n); }
  function bkRebuild(fn) {
    var keep = state.today && state.today.done || {};
    fn(); state.today = null; ensureToday();
    Object.keys(keep).forEach(function (k) { if (k === 'nw' || (state.today[k] && state.today[k].length)) state.today.done[k] = keep[k]; });
    save(); renderPlan();
  }
  function bkCard(title, meta) {
    var card = cardShell('back', 'i-recent', title, '', meta, false);
    card.setAttribute('data-no-i18n', ''); card.setAttribute('dir', bkL() === 'ar' ? 'rtl' : 'ltr');
    return card;
  }
  function backItem(t) {
    var la = C.lastActive(state, t.day), card = bkCard(bkT('title'), '');
    var body = card.querySelector('.item-body');
    body.appendChild(el('p', 'rest', bkT('away', { n: bkDays(t.day - la) })));
    body.appendChild(el('p', 'item-meta', bkT('how')));
    var row = el('div', 'item-actions'), yes = el('button', 'done-btn'), no = el('button', 'pill', bkT('no'));
    yes.type = no.type = 'button'; yes.appendChild(icon('i-cycle')); yes.appendChild(document.createTextNode(bkT('yes', { d: bkDays(t.offer.days) })));
    yes.addEventListener('click', function () { var n = t.offer.days; bkRebuild(function () { C.chooseCatchUp(state, t.day, 1); state.cu.n = n; }); toast(bkT('ok')); });
    no.addEventListener('click', function () { bkRebuild(function () { C.chooseCatchUp(state, t.day, 0); }); });
    row.appendChild(yes); row.appendChild(no); card.appendChild(row);
    return card;
  }
  function catchItem(t) {
    var k = t.cu.k, n = Math.max(k, (state.cu && state.cu.n) || 0, k - 1 + t.cu.left);
    var card = bkCard(bkT('cuT'), bkT('cuM', { k: bkNum(k), n: bkNum(n) }));
    var row = el('div', 'item-actions'), b = el('button', 'pill', bkT('cuEnd')); b.type = 'button';
    b.addEventListener('click', function () { bkRebuild(function () { if (state.cu) state.cu.end = t.day; }); });
    row.appendChild(b); card.appendChild(row);
    return card;
  }
  function restItem(t) {
    var card = cardShell('', 'i-seed', 'الدرس الجديد', '', '', false);
    card.querySelector('.item-body').appendChild(el('p', 'rest', 'اليوم ليس من أيام الحفظ الجديد في خطتك. المراجعة تكفي.'));
    var b = el('button', 'pill'); b.type = 'button'; b.style.marginTop = '10px'; b.appendChild(icon('i-plus')); b.appendChild(document.createTextNode('احفظ درساً اليوم'));
    b.addEventListener('click', function () { var r = C.nextLesson(state.plan, mem); if (!r) { toast('أتممت خطتك'); return; } t.nw = r; t.rest = false; save(); renderPlan(); });
    card.appendChild(b);
    return card;
  }
   
  function bindRef(card, ranges) {
    var n = card.querySelector('.item-ref'), g = C.segments(ranges)[0];
    if (n && g && window.JawnaRefs) JawnaRefs.bind(n, g.s, g.f, g.t);
    return card;
  }
  function infoItem(ic, title, msg) { var card = cardShell('', ic, title, '', '', false); card.querySelector('.item-body').appendChild(el('p', 'rest', msg)); return card; }
  function reviewItem(kind, ic, title, sub, ranges, t) {
    var n = C.rangesCount(ranges), isDone = !!t.done[kind];
    var card = cardShell(kind, ic, title, rangeLabel(ranges), ayahWord(n) + (uiEn() ? ' · ' : '، ') + sub, isDone);  
    bindRef(card, ranges);
    var row = actions(ranges, kind === 'weak' ? 3 : 1);
    if (!isDone) {
      var btn = el('button', 'done-btn'); btn.type = 'button'; btn.appendChild(icon('i-check')); btn.appendChild(document.createTextNode('راجعتها'));
      btn.addEventListener('click', function () { gradeOpen[kind] = !gradeOpen[kind]; renderPlan(); });
      row.appendChild(btn);
    }
    card.appendChild(row);
    if (!isDone && gradeOpen[kind]) {
      var gr = el('div', 'grades');
      [[2, 'g-good', 'متقنة'], [1, 'g-hard', 'فيها تردّد'], [0, 'g-again', 'نسيت بعضها']].forEach(function (x) {
        var b = el('button', x[1], x[2]); b.type = 'button';
        b.addEventListener('click', function () { reviewDone(kind, ranges, x[0], t); });
        gr.appendChild(b);
      });
      card.appendChild(gr);
    }
    return card;
  }
  function reviewDone(kind, ranges, q, t) {
    var d = t.day, before = JSON.stringify(state);
    ranges.forEach(function (r) {
      for (var g = r[0]; g <= r[1]; g++) if (kind === 'weak' || state.cards[g]) state.cards[g] = C.grade(state.cards[g], q, d);
      if (kind !== 'weak' && q < 2) state.redo.push([r[0], r[1], d + (q === 0 ? 1 : 2)]);
    });
    if (kind === 'weak') state.redo = state.redo.filter(function (r) { return r[2] > d; });
    if (kind === 'far') state.farPos = t.farNext;
    if (C.touch) C.touch(state, ranges, d, mem);  
    t.done[kind] = q + 1; bump();
    var saved = save();
    if (saved) gradeOpen[kind] = false;
    else state = JSON.parse(before);
    renderPlan();
    if (!saved) return;
    toast(q === 2 ? 'أحسنت' : 'ستعود إليك في التثبيت قريباً');
  }

   
  var audio = new Audio(); audio.preload = 'auto';
  var ps = readJSON(PKEY) || {};
  var P = {
    s: ps.s >= 1 && ps.s <= 114 ? ps.s : 1, f: 1, t: 1, each: [1, 3, 5, 10, 20].indexOf(ps.each) >= 0 ? ps.each : 3,
    rounds: [0, 1, 2, 3, 5].indexOf(ps.rounds) >= 0 ? ps.rounds : 1, gap: [0, 2, 5, -1].indexOf(ps.gap) >= 0 ? ps.gap : 0,
    rate: [0.75, 1, 1.25, 1.5].indexOf(ps.rate) >= 0 ? ps.rate : 1, reciter: RECITERS.some(function (r) { return r[0] === ps.reciter; }) ? ps.reciter : '7', hide: !!ps.hide,
    segs: null, queue: false, idx: 0, step: null, playing: false, phase: 'idle', endMs: 0, gapStart: 0, gapUntil: 0, nextIdx: 0,
    session: false, loadedKey: null, timings: null, loading: false, timer: null, unlocked: false, silent: null
  };
  P.f = Math.min(Math.max(1, ps.f || 1), C.COUNTS[P.s - 1]); P.t = Math.min(Math.max(P.f, ps.t || C.COUNTS[P.s - 1]), C.COUNTS[P.s - 1]);
  P.segs = [{ s: P.s, f: P.f, t: P.t }];
  function savePlayer() { writeJSON(PKEY, { s: P.s, f: P.f, t: P.t, each: P.each, rounds: P.rounds, gap: P.gap, rate: P.rate, reciter: P.reciter, hide: P.hide }); }
  function cfg() { return { segs: P.segs, each: P.each, rounds: P.rounds }; }
  function audioUrl(who, s, ext) { return '/quran/audio/' + who + '/' + ('00' + s).slice(-3) + '.' + ext; }
  function status(msg) { $('pl-status').textContent = msg || ''; }

  function initPlayer() {
    fillSurahs($('pl-surah'));
    RECITERS.forEach(function (r) { var o = el('option', '', r[1]); o.value = r[0]; $('pl-reciter').appendChild(o); });
    $('pl-reciter').value = P.reciter;
    syncPlayerSelects();
    radio('pl-each', P.each, function (v) { var k = P.step ? P.step.k : 0; P.each = Number(v); savePlayer(); restartAt(k * P.each); });
    radio('pl-rounds', P.rounds, function (v) { var k = P.step ? P.step.k : 0; P.rounds = Number(v); savePlayer(); restartAt(k * P.each); });
    radio('pl-gapsel', P.gap, function (v) { P.gap = Number(v); savePlayer(); });
    radio('pl-rate', P.rate, function (v) { P.rate = Number(v); audio.playbackRate = P.rate; savePlayer(); });
    $('pl-surah').addEventListener('change', function () {
      P.s = Number($('pl-surah').value); var n = C.COUNTS[P.s - 1]; P.f = 1; P.t = n > 20 ? 10 : n; setSingle();
    });
    $('pl-from').addEventListener('change', function () { P.f = Number($('pl-from').value); if (P.t < P.f) P.t = P.f; setSingle(); });
    $('pl-to').addEventListener('change', function () { P.t = Number($('pl-to').value); if (P.f > P.t) P.f = P.t; setSingle(); });
    $('pl-reciter').addEventListener('change', function () { P.reciter = $('pl-reciter').value; savePlayer(); if (P.playing) startStep(P.idx); else if (P.phase === 'play') P.phase = 'idle';   });
    $('pl-play').addEventListener('click', togglePlay);
    $('mini-play').addEventListener('click', togglePlay);
    $('mini-open').addEventListener('click', function () { showTab('player'); });
    $('pl-next').addEventListener('click', function () { jump(1); });
    $('pl-prev').addEventListener('click', function () { jump(-1); });
    $('pl-hide').addEventListener('click', function () { P.hide = !P.hide; savePlayer(); applyHide(); });
    applyHide();
    if ('mediaSession' in navigator) {
      [['play', function () { if (!P.playing) togglePlay(); }], ['pause', function () { if (P.playing) togglePlay(); }],
        ['nexttrack', function () { jump(1); }], ['previoustrack', function () { jump(-1); }]].forEach(function (h) {
        try { navigator.mediaSession.setActionHandler(h[0], h[1]); } catch (_) {}
      });
    }
  }
  function applyHide() { $('pl-hide').setAttribute('aria-pressed', String(P.hide)); setIcon($('pl-hide'), P.hide ? 'i-eyeoff' : 'i-eye'); $('pl-hide').setAttribute('aria-label', P.hide ? 'إظهار النص' : 'إخفاء النص'); $('pl-text').classList.toggle('blur', P.hide); }
  function passageLinks(s, a, end) {
    var nav = document.getElementById('passage-links');
    if (!nav) return;
    nav.hidden = !s || !a;
    if (nav.hidden) return;
    nav.querySelector('bdi').textContent = s + ':' + a + (end > a ? '–' + end : '');
    var query = '?s=' + s + '&a=' + a + '&to=' + end;
    nav.querySelectorAll('a').forEach(function (link) {
      var tool = link.dataset.tool;
      if (tool === 'tasmee') link.href = '/islam/quran/?tool=tasmee&go=0&fromReader=1&' + query.slice(1);
      else if (tool === 'words') link.href = '/islam/words/#' + s + ':' + a;
      else link.href = '/islam/hifz/' + query + '&fromReader=1&tab=player';
    });
  }
  function syncPlayerSelects() {
    passageLinks(P.queue ? 0 : P.s, P.f, P.t);
    $('pl-surah').value = String(P.s); fillAyahs($('pl-from'), P.s, P.f); fillAyahs($('pl-to'), P.s, P.t);
    $('pl-queue').hidden = !P.queue;
    if (P.queue) $('pl-queue').textContent = (P.qsrc === 'test' ? 'كرّر ما نسيت: ' : 'مقطع من وردك: ') + rangeLabel(  segRanges(P.segs)) + '، ' + ayahWord(C.seqAyahs(cfg()));
  }
  function segRanges(segs) { return C.mergeRanges(segs.map(function (g) { return [C.gi(g.s, g.f), C.gi(g.s, g.t)]; })); }
  function setSingle() { P.queue = false; P.segs = [{ s: P.s, f: P.f, t: P.t }]; savePlayer(); syncPlayerSelects(); restartAt(0); }
   
  function loadPlayer(segs, each) {
    if (!segs.length) return;
    P.segs = segs.map(function (g) { return { s: g.s, f: g.f, t: g.t }; }); P.queue = segs.length > 1;
    P.s = segs[0].s; P.f = segs[0].f; P.t = segs[0].t;
    if (each) { P.each = each; document.querySelectorAll('#pl-each [data-v]').forEach(function (b) { b.setAttribute('aria-checked', String(Number(b.getAttribute('data-v')) === each)); }); }
    if (!P.queue) savePlayer();
    syncPlayerSelects(); restartAt(0);
  }
  function clearGap() { P.phase = P.phase === 'gap' ? 'idle' : P.phase; $('pl-gap').hidden = true; audio.muted = false; }
  function restartAt(i) {
    var was = P.playing;
    clearGap();
    if (i >= C.seqLength(cfg())) i = 0;
    P.idx = i; P.step = C.seqStep(cfg(), i); P.phase = 'idle';
    if (was) startStep(i); else { audio.pause(); P.session = false; showStep(); updatePlayUI(); }
  }
   
  function unlock() {
    if (P.unlocked) return; P.unlocked = true;
    if (audio.getAttribute('src')) return;
    var n = 800, b = new DataView(new ArrayBuffer(44 + n));
    [[0, 'RIFF'], [8, 'WAVEfmt '], [36, 'data']].forEach(function (w) { for (var i = 0; i < w[1].length; i++) b.setUint8(w[0] + i, w[1].charCodeAt(i)); });
    b.setUint32(4, 36 + n, true); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
    b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); b.setUint32(40, n, true);
    for (var i = 0; i < n; i++) b.setUint8(44 + i, 128);
    P.silent = URL.createObjectURL(new Blob([b.buffer], { type: 'audio/wav' }));
    audio.src = P.silent;
    var r = audio.play(); if (r) r.catch(function () {});
  }
  function loadSurah(who, s) {
    var key = who + '/' + s;
    if (P.loadedKey === key && P.timings) return Promise.resolve();
    P.loadedKey = key; P.timings = null; P.loading = true;
    return fetch(audioUrl(who, s, 'json')).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
      if (P.loadedKey !== key) throw new Error('stale');
      P.timings = j.timings || [];
      audio.src = audioUrl(who, s, 'mp3'); audio.playbackRate = P.rate;
      P.loading = false;
    }, function (e) { if (P.loadedKey === key) { P.loadedKey = null; P.loading = false; } throw e; });
  }
  function whenReady(fn) { if (audio.readyState >= 1) fn(); else audio.addEventListener('loadedmetadata', fn, { once: true }); }
  function startStep(i) {
    var st = C.seqStep(cfg(), i);
    if (!st) { finish(); return; }
    P.idx = i; P.step = st; showStep();
    var who = P.reciter;
    if (P.loadedKey === who + '/' + st.s && P.timings && !P.loading) { seekPlay(st); return; }
    P.phase = 'load'; status('جارٍ تحميل التلاوة…');
    loadSurah(who, st.s).then(function () {
      if (P.idx !== i || !P.playing) return;
      audio.play().catch(function () {});
      whenReady(function () { if (P.idx === i && P.playing) seekPlay(st); });
    }).catch(function (e) { if (e && e.message === 'stale') return; status('تعذر تحميل التلاوة. تحقق من الاتصال.'); pause(); });
  }
  function seekPlay(st) {
    var t = P.timings && P.timings[st.a - 1];
    if (!t) { status('لا توجد توقيتات لهذه الآية.'); pause(); return; }
    status('');
    P.endMs = t[1]; P.phase = 'play'; audio.muted = false; audio.playbackRate = P.rate;
    try { audio.currentTime = t[0] / 1000; } catch (_) {}
    audio.play().catch(function () {});
  }
  function tick() {
    if (P.phase === 'play' && !audio.paused && audio.currentTime * 1000 >= P.endMs - 60) ayahEnd();
    else if (P.phase === 'gap') {
      var total = P.gapUntil - P.gapStart, left = P.gapUntil - Date.now();
      $('pl-gap-bar').style.width = Math.min(100, Math.max(0, (1 - left / total) * 100)) + '%';
      if (left <= 0) gapDone();
    }
  }
  function ayahEnd() {
    var st = P.step, next = P.idx + 1, nst = C.seqStep(cfg(), next);
    if (!nst) { finish(); return; }
    var t = P.timings[st.a - 1], gapMs = P.gap === -1 ? (t[1] - t[0]) / P.rate : P.gap * 1000;
    if (gapMs > 0) {
       
      P.phase = 'gap'; P.gapStart = Date.now(); P.gapUntil = P.gapStart + gapMs; P.nextIdx = next;
      audio.muted = true; $('pl-gap').hidden = false; $('pl-gap-bar').style.width = '0';
      $('pl-text').classList.remove('playing');
      return;
    }
    if (nst.s === st.s && nst.a === st.a + 1 && P.timings[nst.a - 1]) {
      P.idx = next; P.step = nst; P.endMs = P.timings[nst.a - 1][1]; showStep(); return;
    }
    startStep(next);
  }
  function gapDone() { if (P.phase !== 'gap') return; $('pl-gap').hidden = true; P.phase = 'idle'; audio.muted = false; startStep(P.nextIdx); }
  function finish() {
    P.playing = false; P.session = false; P.phase = 'idle'; audio.pause(); audio.muted = false; stopTimer();
    $('pl-gap').hidden = true; P.idx = 0; P.step = C.seqStep(cfg(), 0);
    bump(); save(); updatePlayUI(); showStep(); status('انتهى التكرار. بارك الله فيك');
  }
  function startTimer() { if (!P.timer) P.timer = setInterval(tick, 60); }
  function stopTimer() { clearInterval(P.timer); P.timer = null; }
  function play() {
    unlock(); P.playing = true; P.session = true; startTimer(); updatePlayUI(); status('');
    if (P.phase === 'gap') { gapDone(); return; }
    if (P.phase === 'play' && P.timings) { audio.muted = false; audio.play().catch(function () {}); return; }
    startStep(P.idx);
  }
  function pause() {
    P.playing = false; stopTimer();
    if (P.phase === 'gap') { $('pl-gap').hidden = true; P.phase = 'idle'; P.idx = P.nextIdx; P.step = C.seqStep(cfg(), P.idx); showStep(); }
    if (P.phase === 'load') P.phase = 'idle';
    audio.muted = false; audio.pause(); updatePlayUI();
  }
  function togglePlay() { if (P.playing) pause(); else play(); }
  function jump(dir) {
    var j = C.seqJump(cfg(), P.idx, dir);
    if (j < 0) return;
    $('pl-gap').hidden = true; audio.muted = false;
    if (P.phase === 'gap') P.phase = 'idle';
    P.idx = j; P.step = C.seqStep(cfg(), j);
    if (P.playing) startStep(j); else { P.phase = 'idle'; showStep(); }
  }
  audio.addEventListener('timeupdate', tick);
  audio.addEventListener('ended', function () { if (audio.src === P.silent) return; if (P.phase === 'play') ayahEnd(); });
   
  audio.addEventListener('pause', function () {
    if (!P.playing || P.phase !== 'play' || P.loading || audio.ended || audio.src === P.silent) return;
    if (audio.duration && audio.currentTime >= audio.duration - 0.5) return;
    setTimeout(function () { if (audio.paused && P.playing && P.phase === 'play' && !P.loading) { P.playing = false; stopTimer(); updatePlayUI(); } }, 250);
  });
  audio.addEventListener('error', function () { if (!audio.getAttribute('src') || audio.src === P.silent) return; status('تعذر تشغيل الصوت. تحقق من الاتصال.'); P.loadedKey = null; if (P.playing) pause(); });
  function updatePlayUI() {
    $('stage').classList.toggle('is-playing', P.playing); $('mini').classList.toggle('is-playing', P.playing);
    $('pl-play').setAttribute('aria-label', P.playing ? 'إيقاف مؤقت' : 'تشغيل'); $('mini-play').setAttribute('aria-label', P.playing ? 'إيقاف مؤقت' : 'تشغيل');
    $('pl-text').classList.toggle('playing', P.playing && P.phase !== 'gap');
    if ('mediaSession' in navigator) try { navigator.mediaSession.playbackState = P.playing ? 'playing' : 'paused'; } catch (_) {}
    updateMini();
  }
  function updateMini() { var on = (P.playing || P.session) && tab !== 'player'; $('mini').hidden = !on; document.body.classList.toggle('has-mini', on); }
  function showStep() {
    var c = cfg(), st = P.step || C.seqStep(c, P.idx);
    if (!st) return;
    P.step = st;
    $('pl-ref').textContent = ref(st.s, st.a);
    if (window.JawnaRefs) JawnaRefs.bind($('pl-ref'), st.s, st.a);
    $('mini-ref').textContent = ref(st.s, st.a) + (st.X > 1 ? '، ' + toArabic(st.x) + '/' + toArabic(st.X) : '');
    var tx = Q ? marked(st.s, st.a) : '';
    if (Q) putMarked($('pl-text'), st.s, st.a); else $('pl-text').textContent = tx; $('pl-text').classList.toggle('long', tx.length > 160);
    $('pl-text').classList.toggle('playing', P.playing && P.phase !== 'gap');
    $('pl-c-rep').textContent = st.X > 1 ? 'التكرار ' + toArabic(st.x) + ' من ' + toArabic(st.X) : '';
    $('pl-c-rep').className = 'pillc main';
    $('pl-c-round').textContent = P.rounds === 1 ? '' : 'الجولة ' + toArabic(st.y) + (P.rounds ? ' من ' + toArabic(P.rounds) : '');
    $('pl-c-ayah').textContent = st.N > 1 ? 'الآية ' + toArabic(st.k + 1) + ' من ' + toArabic(st.N) : '';
    var len = C.seqLength(c);
    $('pl-bar').style.width = (isFinite(len) ? (P.idx + 1) / len * 100 : ((st.k + 1) / st.N) * 100) + '%';
    if ('mediaSession' in navigator && window.MediaMetadata && (P.playing || P.phase !== 'idle')) {
      try { navigator.mediaSession.metadata = new MediaMetadata({ title: window.FawzReciterArt && FawzReciterArt.en && FawzReciterArt.en() ? FawzReciterArt.ayah(st.s, st.a) + (st.X > 1 ? ' (' + st.x + '/' + st.X + ')' : '')   : ref(st.s, st.a) + (st.X > 1 ? ' (' + toArabic(st.x) + '/' + toArabic(st.X) + ')' : ''), artist: $('pl-reciter').options[$('pl-reciter').selectedIndex].text, album: window.FawzReciterArt && FawzReciterArt.en && FawzReciterArt.en() ? 'Memorization helper · Al Mutawwa' : 'مساعد الحفظ · ' + ((window.JawnaSettings && JawnaSettings.APP_NAME) || 'المطوع')  , artwork: window.FawzReciterArt ? window.FawzReciterArt($('pl-reciter').value) : []   }); } catch (_) {}
    }
  }

   
  var ts = readJSON(TKEY) || {};
  var T = { type: ['complete', 'next', 'surah', 'mix', 'similar'].indexOf(ts.type) >= 0 ? ts.type : 'complete', src: ts.src === 'range' ? 'range' : 'mem',
    s: ts.s >= 1 && ts.s <= 114 ? ts.s : 1, f: 1, t: 1, count: [5, 10, 20].indexOf(ts.count) >= 0 ? ts.count : 10 };
  T.f = Math.min(Math.max(1, ts.f || 1), C.COUNTS[T.s - 1]); T.t = Math.min(Math.max(T.f, ts.t || C.COUNTS[T.s - 1]), C.COUNTS[T.s - 1]);
  var quiz = null;
  function saveTest() { writeJSON(TKEY, { type: T.type, src: T.src, p: T.picked || ts.p ? 1 : 0, s: T.s, f: T.f, t: T.t, count: T.count }); }
  function initTest() {
    fillSurahs($('ts-surah')); $('ts-surah').value = String(T.s); fillAyahs($('ts-from'), T.s, T.f); fillAyahs($('ts-to'), T.s, T.t);
    radio('ts-type', T.type, function (v) { T.type = v; saveTest(); });
    T.markSrc = radio('ts-src', T.src, function (v) { T.src = v; T.picked = 1; saveTest(); renderTestInfo(); });
    radio('ts-count', T.count, function (v) { T.count = Number(v); saveTest(); });
    $('ts-surah').addEventListener('change', function () { T.s = Number($('ts-surah').value); T.f = 1; T.t = C.COUNTS[T.s - 1]; fillAyahs($('ts-from'), T.s, T.f); fillAyahs($('ts-to'), T.s, T.t); saveTest(); renderTestInfo(); });
    $('ts-from').addEventListener('change', function () { T.f = Number($('ts-from').value); if (T.t < T.f) { T.t = T.f; $('ts-to').value = String(T.t); } saveTest(); renderTestInfo(); });
    $('ts-to').addEventListener('change', function () { T.t = Number($('ts-to').value); if (T.f > T.t) { T.f = T.t; $('ts-from').value = String(T.f); } saveTest(); renderTestInfo(); });
    $('test-setup').addEventListener('submit', function (e) { e.preventDefault(); startQuiz(); });
    $('qz-reveal').addEventListener('click', reveal);
    $('qz-grades').addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (b) answer(Number(b.getAttribute('data-g'))); });
    $('qz-next').addEventListener('click', nextQuestion);
    $('qz-close').addEventListener('click', function () { if (quiz && quiz.results.length) endQuiz(); else { quiz = null; testView('setup'); } });
    $('qz-again').addEventListener('click', function () { quiz = null; testView('setup'); renderTestInfo(); });
    $('qz-drill').addEventListener('click', function () {
      if (!quiz) return;
      var m = C.emptySet(); quiz.results.forEach(function (r) { if (r.q < 2) m[r.g] = 1; });
      P.qsrc = 'test'; loadPlayer(C.segments(C.rangesFromSet(m)), 3); showTab('player');
    });
  }
  function testView(v) { $('test-setup').hidden = v !== 'setup'; $('quiz').hidden = v !== 'quiz'; $('qz-done').hidden = v !== 'done'; }
  function testPool() {
    var out = [];
    if (T.src === 'mem') { for (var g = 0; g < C.TOTAL; g++) if (mem[g]) out.push(g); }
    else for (var a = T.f; a <= T.t; a++) out.push(C.gi(T.s, a));
    return out;
  }
   
  function countFit(n) {
    var bs = [].slice.call($('ts-count').querySelectorAll('[data-v]')), fit = null;
    bs.forEach(function (b, i) { var v = Number(b.getAttribute('data-v')), ok = !n || i === 0 || Number(bs[i - 1].getAttribute('data-v')) < n; b.disabled = !ok; b.textContent = toArabic(ok && n && v > n ? n : v); if (ok && v <= Math.max(T.count, Number(bs[0].getAttribute('data-v')))) fit = b; });
    if (fit) bs.forEach(function (b) { b.setAttribute('aria-checked', String(b === fit)); });
  }
  function renderTestInfo() {
    if (quiz) return;
    $('ts-range').hidden = T.src !== 'range';
    var pool = testPool(), d = today(), due = pool.filter(function (g) { return state.cards[g] && state.cards[g][3] <= d; }).length;
    if (T.src === 'mem' && !pool.length && !ts.p && !T.picked && T.markSrc) { T.src = 'range'; T.markSrc('range'); $('ts-range').hidden = false; pool = testPool(); }  
    var askN = pool.length;  
    if (Q && (T.type === 'complete' || T.type === 'surah') && pool.length <= 20) askN = pool.filter(function (g) { var p = C.sa(g); return C.words(text(p[0], p[1])).length >= 2; }).length || pool.length;
    countFit(askN);
    if (T.src === 'mem' && !pool.length) { $('ts-info').textContent = 'لم تعلّم آيات محفوظة بعد. علّم ما تحفظه في «تقدّمي» أو اختر سورة.'; $('ts-info').setAttribute('data-goprog', ''); return; }
    $('ts-info').removeAttribute('data-goprog');
    $('ts-info').textContent = (T.src === 'mem' ? 'في محفوظاتك ' : 'في هذا المقطع ') + ayahWord(pool.length) + (due ? '، منها ' + ayahWord(due) + ' حان وقت مراجعتها' : '') + '.';
     
    if (oth82()) { var i82 = T82(T.src === 'mem' ? 'آياتك المحفوظة: {n}' : 'آيات هذا المقطع: {n}', { n: pool.length }), d82 = due ? T82('(للمراجعة الآن: {d})', { d: due }) : ''; if (i82 && d82 != null) $('ts-info').textContent = i82 + (d82 ? ' ' + d82 : ''); }  
    if (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en') { var en1 = function (n) { return n + (n === 1 ? ' ayah' : ' ayahs'); }; $('ts-info').textContent = (T.src === 'mem' ? 'You have memorized ' : 'This passage has ') + en1(pool.length) + (due ? '; ' + en1(due) + ' due for revision' : '') + '.'; }
  }
  function startQuiz() {
    if (!Q) { toast('جارٍ تحميل نص القرآن…'); return; }
    var pool = testPool();
    if (!pool.length) { toast('لا توجد آيات للاختبار'); return; }
    if (T.type === 'similar') return startSimilar(pool);  
    var inPool = C.emptySet(); pool.forEach(function (g) { inPool[g] = 1; });
    var rand = C.rng(Date.now() ^ (Math.random() * 1e9)), d = today();
    function wc(g) { var p = C.sa(g); return C.words(text(p[0], p[1])).length; }
    var okComplete = function (g) { return wc(g) >= 2; };  
    var okNext = function (g) { var p = C.sa(g); return p[1] > 1 && inPool[g - 1]; };
    var surahs = []; pool.forEach(function (g) { var s = C.sa(g)[0]; if (surahs.indexOf(s) < 0) surahs.push(s); });
    var types = T.type === 'mix' ? ['complete', 'next', 'surah'].filter(function (x) { return x !== 'surah' || surahs.length > 1; }) : [T.type === 'surah' && surahs.length < 2 ? 'complete' : T.type];  
    var qs = [], used = {};
    types.forEach(function (type) {
      var want = Math.ceil(T.count / types.length);
      var filter = function (g) { return !used[g] && (type === 'next' ? okNext(g) : okComplete(g)); };
      var picked = C.pickAyahs(pool, state.cards, d, want, rand, filter), kind = type;
       
      if (!picked.length) { kind = 'complete'; picked = C.pickAyahs(pool, state.cards, d, want, rand, function (g) { return !used[g] && okComplete(g); }); }
      picked.forEach(function (g) { used[g] = 1; qs.push({ type: kind, g: g }); });
    });
    if (!qs.length) qs = C.pickAyahs(pool, state.cards, d, T.count, rand).map(function (g) { return { type: 'complete', g: g }; });
    qs = C.shuffle(qs, rand).slice(0, T.count);
    quiz = { qs: qs, i: 0, results: [], rand: rand, surahs: surahs, answered: false };
    testView('quiz'); renderQuestion();
  }
   
  function startSimilar(pool) {
    var F = window.FawzSimilar; if (!F) { toast('تعذّر التحميل. تحقّق من الاتصال.'); return; }
    var btn = $('test-setup').querySelector('[type=submit]'); if (btn) btn.disabled = true;
    F.load(Q).then(function () {
      if (btn) btn.disabled = false;
      var inPool = C.emptySet(); pool.forEach(function (g) { inPool[g] = 1; });
      var rand = C.rng(Date.now() ^ (Math.random() * 1e9));
      var wc = function (g) { var p = C.sa(g); return C.words(text(p[0], p[1])).length; };
      var pairs = F.pairsIn(inPool).filter(function (x) { return wc(x[0]) <= 45 && wc(x[1]) <= 45; });
      if (!pairs.length) { toast(F.t('none'), 'info'); return; }
      var strong = pairs.filter(function (x) { return x[4] >= 0.3 * Math.min(wc(x[0]), wc(x[1])); });  
      if (strong.length >= Math.min(T.count, pairs.length)) pairs = strong; else pairs = strong.concat(C.shuffle(pairs.filter(function (x) { return strong.indexOf(x) < 0; }), C.rng(7)));
      var qs = C.shuffle(pairs.slice(0, Math.max(T.count, strong.length)), rand).slice(0, T.count).map(function (x) { var a = rand() < 0.5; return { type: 'similar', g: a ? x[0] : x[1], o: a ? x[1] : x[0] }; });
      quiz = { qs: qs, i: 0, results: [], rand: rand, surahs: [], answered: false };
      testView('quiz'); renderQuestion();
    }, function () { if (btn) btn.disabled = false; toast('تعذّر التحميل. تحقّق من الاتصال.'); });
  }
  function renderSimilar(q) {
    var F = window.FawzSimilar, d = F.diff(q.g, q.o), box = $('qz-choices');
    $('qz-kind').textContent = F.t('q'); $('qz-kind').setAttribute('data-no-i18n', '');
    $('qz-ref').textContent = F.refLabel(q.g); $('qz-ref').setAttribute('data-no-i18n', '');
    $('qz-reveal-row').hidden = true;
    box.textContent = ''; box.hidden = false; box.classList.add('sim');
    var opts = C.shuffle([[q.g, d.a], [q.o, d.b]], quiz.rand);
    opts.forEach(function (o) {
      var b = el('button', 'sim-ch'); b.type = 'button'; b.setAttribute('data-g', String(o[0])); b.setAttribute('data-no-i18n', '');
      b.appendChild(F.marked(o[1]));
      var r = el('span', 'sim-cref'); r.hidden = true; r.textContent = F.refLabel(o[0]); b.appendChild(r);
      b.addEventListener('click', function () {
        if (quiz.answered) return;
        var right = o[0] === q.g;
        box.querySelectorAll('button').forEach(function (x) { x.disabled = true; x.querySelector('.sim-cref').hidden = false; if (Number(x.getAttribute('data-g')) === q.g) x.classList.add('right'); });
        if (!right) b.classList.add('wrong');
        record(right ? 2 : 0);
        $('qz-next-row').hidden = false;
      });
      box.appendChild(b);
    });
  }
  function renderQuestion() {
    var q = quiz.qs[quiz.i], p = C.sa(q.g);
    quiz.answered = false;
    $('qz-count').textContent = 'السؤال ' + toArabic(quiz.i + 1) + ' من ' + toArabic(quiz.qs.length);
    $('qz-bar').style.width = (quiz.i / quiz.qs.length * 100) + '%';
    $('qz-answer').hidden = true; $('qz-grades').hidden = true; $('qz-next-row').hidden = true; $('qz-choices').hidden = true; $('qz-reveal-row').hidden = false;
    var tx = $('qz-text'); tx.textContent = ''; tx.hidden = q.type === 'similar'; $('qz-choices').classList.remove('sim'); $('qz-kind').removeAttribute('data-no-i18n'); $('qz-ref').removeAttribute('data-no-i18n');
    if (q.type === 'similar') { renderSimilar(q); return; }
    if (q.type === 'complete') {
      var pr = C.prompt(text(p[0], p[1]));
      $('qz-kind').textContent = 'أكمل الآية'; $('qz-ref').textContent = ref(p[0], p[1]);
      tx.appendChild(document.createTextNode(pr.head + ' ')); tx.appendChild(el('span', 'dots', '…'));
      putMarked($('qz-answer'), p[0], p[1], pr.rest);
    } else if (q.type === 'next') {
      $('qz-kind').textContent = 'ما الآية التالية؟'; $('qz-ref').textContent = ref(p[0], p[1] - 1);
      putMarked(tx, p[0], p[1] - 1);
      putMarked($('qz-answer'), p[0], p[1]);
    } else {
      var w = C.words(text(p[0], p[1]));
      $('qz-kind').textContent = 'من أي سورة هذه الآية؟'; $('qz-ref').textContent = '';
      tx.textContent = w.length > 22 ? w.slice(0, 22).join(' ') + ' …' : w.join(' ');
      $('qz-reveal-row').hidden = true;
      var box = $('qz-choices'); box.textContent = ''; box.hidden = false;
      C.surahChoices(p[0], quiz.surahs, quiz.rand).forEach(function (s) {
        var b = el('button', '', surahLabel(NAMES[s - 1])); b.type = 'button'; b.setAttribute('data-s', String(s));  
        b.addEventListener('click', function () {
          if (quiz.answered) return;
          var right = s === p[0];
          box.querySelectorAll('button').forEach(function (x) { x.disabled = true; if (Number(x.getAttribute('data-s')) === p[0]) x.classList.add('right'); });
          if (!right) b.classList.add('wrong');
          $('qz-ref').textContent = ref(p[0], p[1]);
          record(right ? 2 : 0);
          $('qz-next-row').hidden = false;
        });
        box.appendChild(b);
      });
    }
  }
  function reveal() { $('qz-answer').hidden = false; $('qz-reveal-row').hidden = true; $('qz-grades').hidden = false; }
  function record(g) {
    if (quiz.answered) return;
    quiz.answered = true;
    var q = quiz.qs[quiz.i];
    state.cards[q.g] = C.grade(state.cards[q.g], g, today());
    quiz.results.push({ g: q.g, q: g }); bump(); save();
  }
  function answer(g) { record(g); nextQuestion(); }
  function nextQuestion() { quiz.i++; if (quiz.i >= quiz.qs.length) endQuiz(); else { renderQuestion(); window.scrollTo(0, 0); } }
  function endQuiz() {
    testView('done');
    var c = [0, 0, 0]; quiz.results.forEach(function (r) { c[r.q]++; });
    var sc = $('qz-score'); sc.textContent = '';
    [[2, 's-good', 'حفظت'], [1, 's-hard', 'تردّدت'], [0, 's-again', 'نسيت']].forEach(function (x) { var s = el('span', x[1]); s.appendChild(el('b', '', toArabic(c[x[0]]))); s.appendChild(document.createTextNode(x[2])); sc.appendChild(s); });
    var ul = $('qz-missed'); ul.textContent = '';
    quiz.results.filter(function (r) { return r.q < 2; }).forEach(function (r) { var p = C.sa(r.g); var li = el('li', '', ref(p[0], p[1]) + (r.q === 0 ? '، نسيت' : '، تردّدت')); if (window.JawnaRefs) JawnaRefs.bind(li, p[0], p[1]); ul.appendChild(li); });
    $('qz-drill').hidden = !(c[0] + c[1]);
     
    if (state.plan && state.today && !state.today.done.weak) { state.today.weak = C.weakRanges(state.cards, state.redo, today(), mem, 30); save(); }
  }

   
  var juzFilter = 0, openSurah = 0;
  function renderProgress() {
    var tt = C.totals(mem), st = $('stats'); st.textContent = '';
    var sen = !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en'), one = function (v) { return String(v).replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; }).replace(/\D/g, '') === '1'; };  
    [[num(tt.ayahs), 'آية محفوظة', 'ayah', 'ayahs'], [num(tt.pages), 'صفحة تقريباً', 'page', 'pages'], [toArabic(tt.juz), 'جزء'], [toArabic(tt.surahs), 'سورة مكتملة', 'full surah', 'full surahs']].forEach(function (x) {
      var c = el('div', 'j-card stat'); c.appendChild(el('b', '', x[0])); var lb = el('span', '', x[1]); if (sen && x[2]) { lb.textContent = one(x[0]) ? x[2] : x[3]; lb.setAttribute('data-no-i18n', ''); }   c.appendChild(lb); st.appendChild(c);
    });
    statPlurals(tt);
    var d = today(), n = C.streak(state.act, d);
    $('streak-n').textContent = n ? (n === 1 ? 'يوم واحد' : n === 2 ? 'يومان متتاليان' : n <= 10 ? toArabic(n) + ' أيام متتالية' : toArabic(n) + ' يومًا متتاليًا') : 'ابدأ سلسلتك اليوم';  
    $('streak-sub').textContent = state.act[d] ? 'أنجزت شيئاً اليوم، بارك الله فيك' : 'أنجز درساً أو مراجعة أو اختباراً كل يوم';
    if (sen && !state.act[d]) { $('streak-sub').setAttribute('data-no-i18n', ''); $('streak-sub').textContent = 'A lesson, revision or test daily'; } else $('streak-sub').removeAttribute('data-no-i18n');  
    var wk = $('week'); wk.textContent = '';
    C.lastDays(state.act, d, 7).forEach(function (x) {
      var cell = el('div', x.day === d ? 'today' : ''), dot = el('i', x.n ? 'on' : '');
      if (x.n) dot.appendChild(icon('i-check'));
      var wen = !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en'), wi = C.weekday(x.day), EN3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ENL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];  
       
      var lg52 = (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang()) || 'ar', W52 = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'], d52 = DAY1[wi];
      if (!wen) { if (lg52 === 'ar') d52 = x.day === d ? 'اليوم' : W52[wi]; else try { d52 = new Intl.DateTimeFormat(lg52, { weekday: 'short' }).format(new Date(Date.UTC(2023, 0, 1 + wi, 12))); } catch (_) {} }
      var sp = el('span', '', wen ? (x.day === d ? 'Today' : EN3[wi]) : d52); if (!wen && lg52 !== 'ar') sp.setAttribute('data-no-i18n', ''); if (wen) { sp.setAttribute('data-no-i18n', ''); cell.setAttribute('aria-label', ENL[wi] + (x.n ? ': done' : ': not done')); }
      cell.appendChild(dot); cell.appendChild(sp); wk.appendChild(cell);
    });
    renderJuz(); renderSurahs();
  }
  function renderJuz() {
    var grid = $('juz-grid'); grid.textContent = '';
    for (var j = 1; j <= 30; j++) (function (j) {
      var p = C.juzPct(mem, j), b = el('button', p === 1 ? 'full' : ''), fill = el('i');
      b.type = 'button'; fill.style.setProperty('--p', Math.round(p * 100) + '%');
      b.appendChild(fill); b.appendChild(el('span', '', toArabic(j)));
      b.setAttribute('aria-pressed', String(juzFilter === j));
      b.setAttribute('aria-label', 'الجزء ' + toArabic(j) + '، ' + toArabic(Math.round(p * 100)) + '٪');
      b.addEventListener('click', function () { juzFilter = juzFilter === j ? 0 : j; renderJuz(); renderSurahs(); });
      grid.appendChild(b);
    })(j);
  }
  var surahEp = 0;
  function renderSurahs() {
    var ul = $('surahs'); ul.textContent = '';
    $('juz-clear').hidden = !juzFilter;
    $('surah-label').textContent = juzFilter ? 'سور الجزء ' + toArabic(juzFilter) : 'السور';
    var jr = juzFilter ? C.juzRange(juzFilter) : null;
     
    var ep = ++surahEp, s = 1;
    (function part(n) {
      if (ep !== surahEp) return;
      for (var f = document.createDocumentFragment(); s <= 114 && n > 0; s++) {
        var r = C.surahRange(s);
        if (jr && (r[1] < jr[0] || r[0] > jr[1])) continue;
        f.appendChild(surahRow(s)); n--;
      }
      ul.appendChild(f);
      if (s <= 114) requestAnimationFrame(function () { setTimeout(function () { part(34); }, 0); });
    })(12);
  }
  $('juz-clear').addEventListener('click', function () { juzFilter = 0; renderJuz(); renderSurahs(); });
  function surahRow(s) {
    var li = el('li'); li.id = 'sr-' + s;
    fillSurahRow(li, s);
    return li;
  }
  function fillSurahRow(li, s) {
    li.textContent = '';
    var r = C.surahRange(s), n = C.COUNTS[s - 1], have = C.countSet(mem, r[0], r[1]);
    var row = el('div', 's-row'), main = el('button', 's-main'), txt = el('span', 's-txt'), bar = el('span', 'mini-bar'), u = el('u');
    main.type = 'button'; main.setAttribute('aria-expanded', String(openSurah === s));
    main.appendChild(el('span', 's-no', toArabic(s)));
    txt.appendChild(el('b', '', surahLabel(NAMES[s - 1])));  
    txt.appendChild(el('small', '', have ? haveOf(have, n) : ayahN(n)));
    u.style.width = (have / n * 100) + '%'; bar.appendChild(u); txt.appendChild(bar);
    main.appendChild(txt);
    main.addEventListener('click', function () { var prev = openSurah; openSurah = openSurah === s ? 0 : s; if (prev && prev !== s && $('sr-' + prev)) fillSurahRow($('sr-' + prev), prev); fillSurahRow(li, s); });
    var tick = el('button', 'tick' + (have === n ? ' on' : have ? ' part' : '')); tick.type = 'button'; tick.appendChild(icon('i-check'));
    tick.setAttribute('aria-label', have === n ? 'إلغاء تعليم سورة ' + NAMES[s - 1] : 'تعليم سورة ' + NAMES[s - 1] + ' كمحفوظة');
    tick.addEventListener('click', function () {
      var go = function () { setMem(r[0], r[1], have === n ? 0 : 1); fillSurahRow(li, s); if (have !== n && window.JawnaUI) JawnaUI.haptic(); };
      if (have === n && n > 20) ask('إلغاء تعليم سورة ' + NAMES[s - 1] + '؟', 'ستخرج آياتها من المراجعة.', 'إزالة التعليم', true).then(function (ok) { if (ok) go(); });
      else go();
    });
    row.appendChild(main); row.appendChild(tick); li.appendChild(row);
    if (openSurah !== s) return;
    var box = el('div', 'ayahs'), rr = el('div', 'range-row');
    var f1 = el('label', 'field'), f2 = el('label', 'field'), sf = el('select'), st = el('select');
    f1.appendChild(el('span', '', 'من')); f1.appendChild(sf); f2.appendChild(el('span', '', 'إلى')); f2.appendChild(st);
    fillAyahs(sf, s, 1); fillAyahs(st, s, n);
    var mk = el('button', 'pill', 'حفظتها'); mk.type = 'button';
    mk.addEventListener('click', function () { var a = Number(sf.value), b = Number(st.value); if (a > b) { var x = a; a = b; b = x; } setMem(C.gi(s, a), C.gi(s, b), 1); fillSurahRow(li, s); });
    rr.appendChild(f1); rr.appendChild(f2); rr.appendChild(mk); box.appendChild(rr);
    var grid = el('div', 'ayah-grid');
    for (var a = 1; a <= n; a++) (function (a) {
      var g = C.gi(s, a), b = el('button', '', toArabic(a)); b.type = 'button'; b.setAttribute('aria-pressed', String(!!mem[g]));
      b.addEventListener('click', function () { setMem(g, g, mem[g] ? 0 : 1, true); b.setAttribute('aria-pressed', String(!!mem[g])); refreshRowHead(li, s); });
      grid.appendChild(b);
    })(a);
    box.appendChild(grid); li.appendChild(box);
  }
  function refreshRowHead(li, s) {
    var r = C.surahRange(s), n = C.COUNTS[s - 1], have = C.countSet(mem, r[0], r[1]);
    li.querySelector('.s-txt small').textContent = have ? haveOf(have, n) : ayahN(n);
    li.querySelector('.mini-bar u').style.width = (have / n * 100) + '%';
    li.querySelector('.tick').className = 'tick' + (have === n ? ' on' : have ? ' part' : '');
  }
  var statsTimer = null;
  function setMem(from, to, v, light) {
    for (var g = from; g <= to; g++) mem[g] = v;
    save();
     
    var tn = state.today; if (v && tn && tn.nw && !(tn.done && tn.done.nw) && C.countSet(mem, tn.nw[0], tn.nw[1]) === tn.nw[1] - tn.nw[0] + 1) { var keepD = tn.done || {}, keepB = tn.base; state.today = null; var nt = ensureToday(); if (nt) { Object.keys(keepD).forEach(function (k) { if (k !== 'nw') nt.done[k] = keepD[k]; }); if (keepB) nt.base = keepB; save(); } }
    clearTimeout(statsTimer);
    statsTimer = setTimeout(function () { var y = window.scrollY; var keep = document.activeElement; renderProgressHead(); window.scrollTo(0, y); if (keep && keep.focus) try { keep.focus({ preventScroll: true }); } catch (_) {} }, light ? 300 : 0);
  }
   
  var STAT_PL = ['آية محفوظة', 'صفحة تقريباً', 'جزء', 'سورة مكتملة'];
  function statPlurals(tt) {
    var lg = (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang()) || 'ar'; if (lg === 'ar' || lg === 'en' || !JawnaSettings.plural) return;
    var vals = [tt.ayahs, Math.round(tt.pages), tt.juz, tt.surahs], spans = $('stats').querySelectorAll('.stat span');
    if (spans.length !== 4) return;
    STAT_PL.forEach(function (base, i) { var pv = null; try { pv = JawnaSettings.plural(vals[i], base); } catch (_) {} if (pv) { spans[i].textContent = pv; spans[i].setAttribute('data-no-i18n', ''); } });
  }
  try { window.addEventListener('jawna:i18n-ready', function () { if (!$('v-progress').hidden) statPlurals(C.totals(mem)); }); } catch (_) {}
  function renderProgressHead() {
     
    var tt = C.totals(mem), cards = $('stats').querySelectorAll('.stat b');
    if (cards.length === 4) { cards[0].textContent = num(tt.ayahs); cards[1].textContent = num(tt.pages); cards[2].textContent = toArabic(tt.juz); cards[3].textContent = toArabic(tt.surahs);
       
      if (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en') { var L3 = [['ayah', 'ayahs'], ['page', 'pages'], null, ['full surah', 'full surahs']]; cards.forEach(function (b, i) { var sp = b.parentNode.querySelector('span'); if (L3[i] && sp) sp.textContent = String(b.textContent).replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; }).replace(/\D/g, '') === '1' ? L3[i][0] : L3[i][1]; }); } else statPlurals(tt); }
    renderJuz();
  }

   
  $('bk-export').addEventListener('click', function () {
    save();
    var blob = new Blob([JSON.stringify(Object.assign({ app: 'jawna-hifz', exported: new Date().toISOString() }, state), null, 1)], { type: 'application/json' });
    var url = URL.createObjectURL(blob), a = document.createElement('a'), d = new Date();
    a.href = url; a.download = 'jawna-hifz-' + d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    toast('تم تصدير النسخة');
  });
  $('bk-file').addEventListener('change', function () {
    var f = this.files && this.files[0], input = this;
    if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      var obj = null; try { obj = JSON.parse(String(rd.result)); } catch (_) {}
      var n = C.normalize(obj);
      input.value = '';
      if (!n) { toast('الملف ليس نسخة من مساعد الحفظ'); return; }
      ask('استيراد النسخة؟', 'سيستبدل هذا بياناتك الحالية على هذا الجهاز.', 'استيراد', false).then(function (ok) {
        if (!ok) return;
        var old = state, oldMem = mem;
        state = n; mem = C.setFromRanges(state.mem); state.today = null;
        if (!save()) { state = old; mem = oldMem; return; }
        renderProgress(); toast('تم الاستيراد');
      });
    };
    rd.readAsText(f);
  });
  $('bk-reset').addEventListener('click', function () {
    ask('مسح كل بيانات الحفظ؟', 'سيُمسح كل شيء: الخطة والمحفوظ والمراجعات والسجل. لا يمكن التراجع.', 'مسح الكل', true).then(function (ok) {
      if (!ok) return;
      var old = state, oldMem = mem;
      state = C.defaultState(); mem = C.emptySet();
      if (!save()) { state = old; mem = oldMem; return; }
      editing = false; renderProgress(); toast('تم المسح');
    });
  });

   
    (function () { try {
    var q = new URLSearchParams(location.search), s = +q.get('s'), tb = q.get('tab');
    if (s >= 1 && s <= 114) {
      var n = C.COUNTS[s - 1], f = Math.min(Math.max(1, +q.get('a') || 1), n), t = Math.min(Math.max(f, +q.get('to') || f), n);
      if ((!P.queue || q.get('fromReader') === '1') && !P.playing) { if(q.get('fromReader') === '1')P.queue=false; P.s = s; P.f = f; P.t = t; P.segs = [{ s: s, f: f, t: t }]; }
      if (T.src === 'range') { T.s = s; T.f = f; T.t = t; }
    }
    if (['plan', 'player', 'test', 'progress'].indexOf(tb) >= 0) tab = tb;
  } catch (_) {} })();
  initForm(); initPlayer(); initTest();
  formFromPlan(); syncForm();
  showTab(tab);
  

  (function () {
    try { var P = window.parent; if (P !== window && /[?&]embed=1/.test(location.search) && P.FawzReader && typeof P.FawzReader.fullQuran === 'function') return P.FawzReader.fullQuran(); } catch (e) {}
    return Promise.reject(0);
  })().catch(function () { return fetch('/islam/quran-data/reader-v1.json?v=7f30c647331a61100ebf24a80507dc0fcdd9f2df97f1312b5b2dfcb982a7f326').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }).catch(function () { return fetch('/quran/data/quran.json?v=7bc5e61b5199').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }).then(function (json) {
    Q = json;
    if (window.JawnaRefs && json.surahs[0].verses[0][1]) JawnaRefs.setQuran(json);
    showStep();
    if (tab === 'plan') renderPlan();
    if (tab === 'test') renderTestInfo();
  }).catch(function () { $('load-error').hidden = false; });
   
  document.addEventListener('visibilitychange', function () { if (!document.hidden && state.today && state.today.day !== today() && tab === 'plan') renderPlan(); });
})();
