 
 
 
 
(function () {
  'use strict';
  var R = window.JawnaReminders, S = window.JawnaSettings, UI = window.JawnaUI;
  var $ = function (id) { return document.getElementById(id); };
  var A = R.arabicDigits;
  var cfg = R.load();
    window.addEventListener('jawna-xsync-change',function(){if(window.JawnaXSync&&JawnaXSync.enabled()){cfg=R.load();renderCustom();renderUpcoming();}});

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function icon(n, c) { return UI.icon(n, c); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clock(d) { if (S) return S.clock(d); var h = d.getHours(); return (h % 12 || 12) + ':' + pad(d.getMinutes()) + ' ' + (h < 12 ? 'AM' : 'PM'); }
  function clockHM(hm) { var p = String(hm || '').split(':'), d = new Date(); d.setHours(+p[0] || 0, +p[1] || 0, 0, 0); return clock(d); }
   
  function isEn() { return !!(S && S.lang && S.lang() === 'en'); }
  function tx(k) { return S && S.lang && S.lang() !== 'ar' ? (S.tExact ? S.tExact(k) : S.t(k)) : k; }
  function hour1() { return S && S.lang && S.lang() !== 'ar' && S.t ? '1 ' + S.t('ساعة') : 'ساعة'; }  
  var EN_P = { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };
  function mins(n) { return isEn() ? n + ' min' : A(n) + ' ' + (n >= 3 && n <= 10 ? 'دقائق' : 'دقيقة'); }
  function toast(msg, ic) { UI.toast(msg, ic ? { icon: ic } : undefined); }

   
  function chips(key, field, options, multi) {
    var wrap = el('div', 'j-chips');
    options.forEach(function (o) {
      var b = el('button', 'j-chip', o[1]); b.type = 'button';
      var cur = cfg[key][field];
      b.setAttribute('aria-pressed', String(multi ? cur.indexOf(o[0]) !== -1 : cur === o[0]));
      b.addEventListener('click', function () {
        if (multi) {
          var list = cfg[key][field].slice(), i = list.indexOf(o[0]);
          if (i === -1) list.push(o[0]); else if (list.length > 1) list.splice(i, 1); else return toast('اختر صلاة واحدة على الأقل', 'info');
          cfg[key][field] = list;
        } else { if (cfg[key][field] === o[0]) return; cfg[key][field] = o[0]; }
        UI.haptic(); changed(key);
      });
      wrap.appendChild(b);
    });
    return wrap;
  }
  function seg(key, field, options) {
    var wrap = el('div', 'j-seg');
    options.forEach(function (o) {
      var b = el('button', null, o[1]); b.value = String(o[0]);
      b.setAttribute('aria-checked', String(cfg[key][field] === o[0]));
      wrap.appendChild(b);
    });
    wrap.addEventListener('change', function (e) {
      var v = options.filter(function (o) { return String(o[0]) === e.detail.value; })[0];
      if (v) { cfg[key][field] = v[0]; changed(key); }
    });
    return wrap;
  }
  function timeRow(key, label) {
    var ul = el('ul', 'j-list'), li = el('li'), row = el('label', 'j-row'), input = el('input', 'r-time');
    row.appendChild(el('span', 'j-row__body', label));
    input.type = 'time'; input.value = cfg[key].time;
    input.addEventListener('change', function () { if (/^\d\d:\d\d$/.test(input.value)) { cfg[key].time = input.value; changed(key); } });
    row.appendChild(input); li.appendChild(row); ul.appendChild(li);
    return ul;
  }
  function opt(label, control) { var f = el('div', 'r-opt'); if (label) f.appendChild(el('p', 'r-opt__label', label)); f.appendChild(control); return f; }
  function targetRow() {
    var ul = el('ul', 'j-list'), li = el('li'), row = el('div', 'j-row');
    var c = cfg.quran, step = c.unit === 'pages' ? 1 : 5;
    row.appendChild(el('span', 'j-row__body', c.target ? 'العدد' : 'بدون هدف'));
    var st = el('div', 'j-stepper'); st.dataset.min = 0; st.dataset.max = 604; st.dataset.step = step; st.dataset.value = c.target;
    st.innerHTML = '<button data-step="-1"></button><output></output><button data-step="1"></button>';
    st.addEventListener('change', function (e) { cfg.quran.target = e.detail.value; changed('quran'); });
    row.appendChild(st); li.appendChild(row); ul.appendChild(li);
    return ul;
  }

   
  function nextWhiteDays() {
    var now = new Date(), base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    for (var i = 0; i < 35; i++) { var d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i); if (R.hijriDay(d) === 13) return d; }
    return null;
  }
  var reminderLanguage = S && S.lang ? S.lang() : 'ar';
  var reminderLocale = ({ku:'ckb',pa:'pa-Arab-PK',tl:'fil'})[reminderLanguage] || reminderLanguage;
  var label = function(arabic){return S && S.t ? S.t(arabic) : arabic;};
  var gregShort = new Intl.DateTimeFormat(reminderLocale, { day: 'numeric', month: 'long' });

   
  var SPECS = [
    { key: 'morning', title: 'أذكار الصباح', icon: 'sun', c: 'orange',
      sum: function (c) { return c.mode === 'fajr' ? (isEn() ? mins(c.after) + ' after Fajr' : 'بعد الفجر بـ' + mins(c.after)) : 'يوميًا ' + clockHM(c.time); },
      body: function (b, c) {
        b.appendChild(opt('', seg('morning', 'mode', [['fajr', 'بعد الفجر'], ['fixed', 'وقت محدد']])));
        if (c.mode === 'fajr') b.appendChild(opt(isEn() ? 'How long after the adhan' : 'بعد الأذان بـ'  , chips('morning', 'after', [[15, mins(15)], [30, mins(30)], [45, mins(45)], [60, isEn() ? '1 hour' : hour1()]])));
        else b.appendChild(timeRow('morning', 'الوقت'));
      } },
    { key: 'evening', title: 'أذكار المساء', icon: 'moon', c: 'indigo',
      sum: function (c) { return c.mode === 'asr' ? (c.after ? (isEn() ? mins(c.after) + ' after Asr' : 'بعد العصر بـ' + mins(c.after)) : 'عند أذان العصر') : 'يوميًا ' + clockHM(c.time); },
      body: function (b, c) {
        b.appendChild(opt('', seg('evening', 'mode', [['asr', 'بعد العصر'], ['fixed', 'وقت محدد']])));
        if (c.mode === 'asr') b.appendChild(opt(isEn() ? 'How long after the adhan' : 'بعد الأذان بـ', chips('evening', 'after', [[0, 'مباشرة'], [15, mins(15)], [30, mins(30)], [60, isEn() ? '1 hour' : hour1()]])));
        else b.appendChild(timeRow('evening', 'الوقت'));
      } },
    { key: 'quran', title: 'ورد القرآن اليومي', icon: 'quran', c: 'emerald',
      sum: function (c) { return 'يوميًا ' + clockHM(c.time) + (c.target ? ' · ' + A(c.target) + ' ' + (c.unit === 'pages' ? 'صفحة' : 'آية') : ''); },
      body: function (b) {
        b.appendChild(timeRow('quran', 'الوقت'));
        var f = opt('هدف يومي (اختياري)', seg('quran', 'unit', [['pages', 'صفحات'], ['ayahs', 'آيات']]));
        var t = targetRow(); t.style.marginTop = '10px'; f.appendChild(t);
        b.appendChild(f);
      } },
    { key: 'hifz', title: 'ورد الحفظ اليومي', icon: 'book-open-check', c: 'green',
      sum: function (c) { return 'يوميًا ' + clockHM(c.time); },
      body: function (b) { b.appendChild(timeRow('hifz', 'الوقت')); } },
    { key: 'kahf', title: 'سورة الكهف يوم الجمعة', icon: 'book-open-check', c: 'teal',
      sum: function (c) { return 'كل جمعة ' + clockHM(c.time); },
      body: function (b) { b.appendChild(timeRow('kahf', 'يوم الجمعة الساعة')); } },
    { key: 'prayer', title: 'قبل الصلاة', icon: 'mosque', c: 'blue',
      sum: function (c) { var cSep = /^(ar|ur|fa|ps|ku|sd|ug|pa)$/.test(S && S.lang ? S.lang() : 'ar') ? '، ' : ', '; if (isEn()) return mins(c.before) + ' · '   + (c.prayers.length === 5 ? 'All prayers' : c.prayers.map(function (p) { return EN_P[p]; }).join(', ')); return (S && S.lang && S.lang() !== 'ar' ? '' : 'قبل ')   + mins(c.before) + ' · ' + (c.prayers.length === 5 ? 'كل الصلوات' : c.prayers.map(function (p) { return R.PRAYER_NAMES[p]; }).join(cSep)); },
      body: function (b) {
        b.appendChild(opt('الصلوات', chips('prayer', 'prayers', R.PRAYERS.map(function (p) { return [p, R.PRAYER_NAMES[p]]; }), true)));
        b.appendChild(opt(isEn() ? 'How long before' : 'قبلها بـ', chips('prayer', 'before', [[5, mins(5)], [10, mins(10)], [15, mins(15)], [30, mins(30)]])));
        b.appendChild(el('p', 'r-note', methodNote()));
      } },
    { key: 'monthu', title: 'صيام الاثنين والخميس', icon: 'calendar', c: 'purple',
      sum: function (c) { return isEn() ? 'Sun & Wed eve · ' + clockHM(c.time)   : label('مساء الأحد والأربعاء') + ' ' + clockHM(c.time); },
      body: function (b) { b.appendChild(timeRow('monthu', 'مساء اليوم السابق الساعة')); } },
    { key: 'white', title: 'صيام الأيام البيض', icon: 'crescent', c: 'gold',
      sum: function (c) { var d = nextWhiteDays(), e = d && new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1, 12); if (d && isEn()) { var sh = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' }); return 'Fast ' + sh.format(d) + ' · eve ' + clockHM(c.time); }   if (d && S && S.lang && S.lang() === 'ar') return 'صيام ' + gregShort.format(d) + ' · ليلته ' + clockHM(c.time);   return d ? label('الصيام') + ' ' + gregShort.format(d) + ' · ' + label('التذكير مساء') + ' ' + gregShort.format(e) + ' ' + clockHM(c.time) : label('١٣–١٥ هجري · التذكير مساء اليوم السابق') + ' ' + clockHM(c.time); },
      body: function (b) {
        b.appendChild(timeRow('white', 'مساء اليوم السابق الساعة'));
        b.appendChild(opt('التذكير', seg('white', 'each', [[true, 'قبل كل يوم'], [false, 'قبل اليوم الأول']])));
        b.appendChild(el('p', 'r-note', 'التواريخ حسب تقويم أم القرى، وقد تختلف يومًا حسب رؤية الهلال في بلدك.'));
      } },
    { key: 'salawat', title: 'الصلاة على النبي ﷺ يوم الجمعة', icon: 'heart', c: 'pink',
      sum: function (c) { return 'كل جمعة · ' + (c.count === 1 ? 'مرة' : A(c.count) + ' مرات'); },
      body: function (b, c) {
        b.appendChild(opt('عدد المرات', chips('salawat', 'count', [[1, 'مرة'], [3, '٣ مرات'], [5, '٥ مرات']])));
        b.appendChild(el('p', 'r-note', 'الأوقات: ' + R.SALAWAT_TIMES[c.count].map(clockHM).join(/^(ar|ur|fa|ps|ku|sd|ug|pa)$/.test(S && S.lang ? S.lang() : 'ar') ? '، ' : ', ')));  
      } }
  ];
  function spec(key) { return SPECS.filter(function (s) { return s.key === key; })[0]; }

  function methodNote() {
    if (!S) return 'مواقيت الصلاة حسب طريقة دبي.';
    var id = S.get('prayer.method'), m = S.METHODS.filter(function (x) { return x.id === id; })[0];
    if (isEn()) return 'Times by ' + (m ? m.en || m.name : id) + (S.get('prayer.madhab') === 'hanafi' ? ', Asr by the Hanafi school' : '') + '. Change it in Settings.';
    if (S.lang && S.lang() !== 'ar' && S.t) return S.t('المواقيت حسب') + ' ' + S.t(m ? m.name : id) + (S.get('prayer.madhab') === 'hanafi' ? ' · ' + S.t('العصر على المذهب الحنفي') : '') + '. ' + S.t('غيّرها من الإعدادات.');  
    return 'المواقيت حسب ' + (m ? m.name : id) + (S.get('prayer.madhab') === 'hanafi' ? '، العصر على المذهب الحنفي' : '') + '. غيّرها من الإعدادات.';
  }

   
  function buildRow(sp) {
    var c = cfg[sp.key], li = el('li'), row = el('div', 'j-row r-row is-pressable');
    li.dataset.key = sp.key;
    row.innerHTML = '<span class="j-row__icon" style="--c:var(--j-c-' + sp.c + ')">' + icon(sp.icon) + '</span><span class="j-row__body"><span class="j-row__title"></span><span class="j-row__sub"></span></span>';
    row.querySelector('.j-row__title').textContent = sp.title;
      var sh29 = isEn() && { kahf: 'Al-Kahf on Friday', monthu: 'Fast Mon & Thu', white: 'White Days', salawat: 'Salawat on Friday' }[sp.key]; if (sh29) { row.querySelector('.j-row__title').textContent = sh29; row.querySelector('.j-row__title').setAttribute('data-no-i18n', ''); } else if (sp.key === 'salawat' && window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'ar') row.querySelector('.j-row__title').textContent = 'الصلاة على النبي ﷺ';  
    row.querySelector('.j-row__sub').textContent = sp.sum(c);
    row.querySelector('.j-row__title').id = 'rt-' + sp.key;
    var sw = el('input', 'j-switch'); sw.type = 'checkbox'; sw.checked = c.on; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-labelledby', 'rt-' + sp.key);
    sw.addEventListener('click', function (e) { e.stopPropagation(); });
    sw.addEventListener('change', function () { cfg[sp.key].on = sw.checked; if (changed(sp.key, true) && sw.checked) nudgePermission(); });
    row.appendChild(sw);
    row.tabIndex = 0; row.setAttribute('role', 'button'); row.setAttribute('aria-label', 'خيارات ' + sp.title);
    row.addEventListener('click', function () { openSheet(sp.key); });
    row.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target === row) { e.preventDefault(); openSheet(sp.key); } });
    li.appendChild(row);
    return li;
  }
  function renderRows() { var box = $('cards'); box.textContent = ''; SPECS.forEach(function (s) { box.appendChild(buildRow(s)); }); }

   
  var open = null;  
  function sheetBody(key) {
    var sp = spec(key), c = cfg[key], wrap = el('div', 'r-opts');
    var head = el('div', 'r-sheet-sum');
    head.innerHTML = '<span class="j-row__icon" style="--c:var(--j-c-' + sp.c + ')">' + icon(sp.icon) + '</span><span style="flex:1;min-width:0"><b></b><small></small></span>';
    head.querySelector('b').textContent = sp.title; head.querySelector('small').textContent = sp.sum(c);
    var sw = el('input', 'j-switch'); sw.type = 'checkbox'; sw.checked = c.on; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-label', 'تفعيل ' + sp.title);
    sw.addEventListener('change', function () { cfg[key].on = sw.checked; if (changed(key) && sw.checked) nudgePermission(); });
    head.appendChild(sw);
    wrap.appendChild(head);
    sp.body(wrap, c);
    return wrap;
  }
  function openSheet(key) {
    var body = el('div'); body.appendChild(sheetBody(key));
    var sh = UI.sheet({ title: 'خيارات التذكير', body: body, detents: ['fit'], done: 'تم', onClose: function () { open = null; } });
    UI.wire(body);
    open = { key: key, sheet: sh, body: body };
  }
  function refreshSheet() {
    if (!open) return;
    var y = open.sheet.body.scrollTop;
    open.body.textContent = ''; open.body.appendChild(sheetBody(open.key)); UI.wire(open.body);
    open.sheet.body.scrollTop = y;
  }

  function changed(key, fromRow) {
    var ok = true;
    cfg = R.save(cfg, function () { ok = false; });
    var old = document.querySelector('#cards li[data-key="' + key + '"]');
    if (old && (!fromRow || !ok)) old.replaceWith(buildRow(spec(key)));
    else if (old) old.querySelector('.j-row__sub').textContent = spec(key).sum(cfg[key]);
    refreshSheet();
    renderUpcoming();
    if (ok && R.changed) R.changed(true);
    return ok;
  }

   
  var KIND = { morning: ['sun', 'orange'], evening: ['moon', 'indigo'], quran: ['quran', 'emerald'], kahf: ['book-open-check', 'teal'], hifz: ['book-open-check', 'green'], prayer: ['mosque', 'blue'], monthu: ['calendar', 'purple'], white: ['crescent', 'gold'], salawat: ['heart', 'pink'], custom: ['bell', 'red'], group: ['share', 'green'] };
  var weekday = new Intl.DateTimeFormat(reminderLocale, { weekday: 'long' });
  function dayLabel(d, now) {
    var a = new Date(now.getFullYear(), now.getMonth(), now.getDate()), b = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var diff = Math.round((b - a) / 86400000);
    return diff === 0 ? 'اليوم' : diff === 1 ? 'غدًا' : weekday.format(d) + (/^(ar|ur|fa|ps|ku|sd|ug|pa)$/.test(S && S.lang ? S.lang() : 'ar') ? '، ' : ', ') + gregShort.format(d);    
  }
  function renderUpcoming() {
    var list = $('upcoming'), now = new Date();
    list.textContent = '';
    var items = window.adhan || !needsAdhan() ? R.schedule(cfg, now, { days: 7 }) : [];
     
    (function () { var seen = {}, first = [], rest = []; items.forEach(function (it) { var k = it.kind + '|' + it.title; (seen[k] ? rest : first).push(it); seen[k] = 1; }); items = first.slice(0, 5); if (items.length < 2) items = items.concat(rest.slice(0, 1)); items.sort(function (x, y) { return x.at - y.at; }); })();
    if (!items.length) {
      list.className = 'j-list';
      var ue31 = el('li', 'up-empty', isEn() ? (R.anyOn(cfg) ? 'None in the next 7 days' : 'Turn one on below') : R.anyOn(cfg) ? 'لا توجد تذكيرات خلال الأيام السبعة القادمة' : 'فعّل تذكيرًا من القائمة ليظهر هنا'); if (isEn()) ue31.setAttribute('data-no-i18n', ''); list.appendChild(ue31);  
    } else list.className = 'j-list has-icons';
    items.forEach(function (it) {
      var k = KIND[it.kind] || ['bell', 'gray'], li = el('li'), row = el('div', 'j-row');
      row.innerHTML = '<span class="j-row__icon j-row__icon--soft" style="--c:var(--j-c-' + k[1] + ')">' + icon(k[0]) + '</span><span class="j-row__body"><span class="j-row__title"></span><span class="j-row__sub"></span></span><span class="up-time"></span>';
      var title = row.querySelector('.j-row__title');
      if (Object.prototype.hasOwnProperty.call(it, 'lang')) {
        title.setAttribute('translate','no');
        title.setAttribute('data-keep-digits','');
        if (it.lang) title.lang = it.lang;
        title.dir = it.lang === 'ar' ? 'rtl' : it.lang === 'en' ? 'ltr' : 'auto';
      }
      title.textContent = it.title;
      row.querySelector('.j-row__sub').textContent = dayLabel(it.at, now);
      row.querySelector('.up-time').textContent = clock(it.at);
      li.appendChild(row); list.appendChild(li);
    });
    var saved = (function () { try { return JSON.parse(localStorage.getItem('jawna-alarm-place')); } catch (e) { return null; } })();
    var mid = S ? S.get('prayer.method') : 'Dubai', m = S ? S.METHODS.filter(function (x) { return x.id === mid; })[0] : null;
    $('place-name').textContent = (saved && isFinite(saved.lat) ? 'المواقيت حسب ' + (saved.name && saved.name !== 'موقعي الحالي' ? saved.name : 'موقعك')   : 'المواقيت حسب موقع تقريبي قرب العين')   + ' وطريقة ' + (m ? m.name.replace(/ \(.*\)$/, '') : 'دبي');
     
     
    if (!isEn() && S && S.lang && S.lang() !== 'ar' && S.t) { var hp = saved && isFinite(saved.lat), pn1 = hp && saved.name && saved.name !== 'موقعي الحالي' ? saved.name : ''; $('place-name').textContent = (hp ? (pn1 ? S.t(pn1) : S.t('موقعك')) : S.t('موقعك')) + ' · ' + (m ? S.t(m.name.replace(/ \(.*\)$/, '')) : S.t('دبي')); }
    if (isEn()) { var hasPlace = saved && isFinite(saved.lat), pn0 = hasPlace && saved.name && saved.name !== 'موقعي الحالي' ? saved.name : '';
      $('place-name').textContent = (hasPlace ? (pn0 ? (S.t ? S.t(pn0) : pn0)   : 'Your location') : 'Near Al Ain (approx.)') + ' · ' + (m ? (S.t ? S.t(m.name.replace(/ \(.*\)$/, '')) : m.name) : 'Dubai') + ' method'; }
  }
  function needsAdhan() { return (cfg.group && cfg.group.on)   || (cfg.custom || []).some(function (x) { return x.on && x.mode === 'prayer'; }) || cfg.prayer.on || (cfg.morning.on && cfg.morning.mode === 'fajr') || (cfg.evening.on && cfg.evening.mode === 'asr'); }

   
  var isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var standalone = window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  function permState() {
    if ((R.hasNative && R.hasNative()) || (window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform())) return 'native';
    if (!('Notification' in window)) return 'unsupported';
    return Notification.permission;
  }
  function nativePermission(ask) {
    if (R.permission) return R.permission(ask);
     
    return Promise.resolve().then(function () {
      var p = window.Capacitor.Plugins.LocalNotifications;
      return ask && p.requestPermissions ? p.requestPermissions() : p.checkPermissions();
    }).then(function (v) { return !!v && v.display === 'granted'; }, function () { return false; });
  }
  function renderPerm() {
    var s = permState(), st = $('perm-status'), btn = $('enable'), card = $('perm');
    st.className = 'perm__status'; card.classList.remove('is-ok');
    btn.disabled = false; btn.hidden = false; $('test').hidden = false;
    if (s === 'native') {
      st.textContent = ''; $('perm-note').hidden = true;
      nativePermission(false).then(function (ok) {
        if (ok) { st.textContent = 'تُرسل التذكيرات من التطبيق'; st.classList.add('ok'); card.classList.add('is-ok'); btn.hidden = true; }
        else { st.textContent = 'لم يُسمح بالإشعارات'; st.classList.add('bad'); }
      });
    }
    else if (s === 'granted') { st.textContent = 'مفعّلة'; st.classList.add('ok'); card.classList.add('is-ok'); }
    else if (s === 'denied') { st.textContent = 'محظورة. اسمح بها من إعدادات المتصفح للموقع'; st.classList.add('bad'); btn.hidden = true; $('test').hidden = true; }  
    else if (s === 'unsupported') { st.textContent = isIOS && !standalone ? 'أضف التطبيق إلى الشاشة الرئيسية أولًا' : 'هذا المتصفح لا يدعم الإشعارات'; st.classList.add('bad'); btn.disabled = true; $('test').hidden = true; }
    else { st.textContent = 'غير مفعّلة بعد'; }
  }
  function request() {
    if (permState() === 'native') return nativePermission(true).then(function (ok) {
      renderPerm();
      if (ok && R.changed) R.changed(true);
      return ok ? 'native' : 'denied';
    });
    if (permState() !== 'default') return Promise.resolve(permState());
    try {
      var p = Notification.requestPermission(function () {});
      return (p && p.then ? p : Promise.resolve(Notification.permission)).then(function (r) { renderPerm(); if (R.changed) R.changed(); return r; }, function () { return 'denied'; });
    } catch (e) { return Promise.resolve(permState()); }
  }
  function nudgePermission() {
    var s = permState();
    if (s === 'default') request().then(function (r) { if (r !== 'granted') toast('لم يُسمح بالإشعارات', 'warning'); });
    else if (s === 'denied') toast('الإشعارات محظورة من إعدادات المتصفح', 'warning');
    else if (s === 'unsupported') toast('الإشعارات غير متاحة في هذا المتصفح', 'warning');
  }

  $('enable').addEventListener('click', function () { request().then(function (r) { if (r !== 'granted' && r !== 'native') toast('لم يُسمح بالإشعارات', 'warning'); }); });
  $('test').addEventListener('click', function () {
    var s = permState();
    if (s === 'unsupported') return toast('الإشعارات غير متاحة في هذا المتصفح', 'warning');
    if (s === 'denied') return toast('الإشعارات محظورة من إعدادات المتصفح', 'warning');
    request().then(function (r) {
      if (r !== 'granted' && r !== 'native') return toast('لم يُسمح بالإشعارات', 'warning');
      R.test().then(function (ok) { toast(ok ? 'أُرسل إشعار تجريبي' : 'تعذّر عرض الإشعار', ok ? 'bell' : 'warning'); });
    });
  });

   
  var DAYS = [[6, 'السبت'], [0, 'الأحد'], [1, 'الاثنين'], [2, 'الثلاثاء'], [3, 'الأربعاء'], [4, 'الخميس'], [5, 'الجمعة']];
  var PNAMES = R.PRAYER_NAMES;
  if (S && S.lang && S.lang() === 'en') DAYS = [[6, 'Saturday'], [0, 'Sunday'], [1, 'Monday'], [2, 'Tuesday'], [3, 'Wednesday'], [4, 'Thursday'], [5, 'Friday']];
  function cList() { return cfg.custom || (cfg.custom = []); }
  function cSum(x) {
      if(x.prayer==='sunrise'){var english=S&&S.lang&&S.lang()==='en',cSep3=/^(ar|ur|fa|ps|ku|sd|ug|pa)$/.test(S&&S.lang?S.lang():'ar')?'، ':', ',names=x.days.length?DAYS.filter(function(d){return x.days.indexOf(d[0])>=0;}).map(function(d){return d[1];}).join(cSep3):(english?'Daily':'يوميًا');return names+' · '+(english?'Sunrise':'الشروق')+' '+(x.offset>=0?'+':'')+x.offset+(english?' min':' د');}
    if (S && S.lang && S.lang() === 'en') { var pn = S.t(PNAMES[x.prayer] || '');
      var w = x.mode === 'prayer' ? (x.offset ? S.t(mins(Math.abs(x.offset))) + (x.offset < 0 ? ' before ' : ' after ') + pn + ' adhan' : 'At ' + pn + ' adhan') : clockHM(x.time);
      return (!x.days.length || x.days.length === 7 ? 'Daily' : DAYS.filter(function (d) { return x.days.indexOf(d[0]) >= 0; }).map(function (d) { return d[1]; }).join(', ')) + ' · ' + w; }
    if (S && S.lang && S.lang() !== 'ar' && S.t) {  
      var OL = { '-30': 'قبل ٣٠ د', '-15': 'قبل ١٥ د', '-5': 'قبل ٥ د', '0': 'عند الأذان', '10': 'بعد ١٠ د', '20': 'بعد ٢٠ د', '30': 'بعد ٣٠ د', '60': 'بعد ساعة' };
      var w2 = x.mode === 'prayer' ? S.t(PNAMES[x.prayer] || '') + ' · ' + tx(OL[String(x.offset || 0)] || mins(x.offset)) : clockHM(x.time);
      return (!x.days.length || x.days.length === 7 ? S.t('يوميًا') : DAYS.filter(function (d) { return x.days.indexOf(d[0]) >= 0; }).map(function (d) { return S.t(d[1]); }).join(', ')) + ' · ' + w2; }
    var when = x.mode === 'prayer'
      ? (x.offset ? (x.offset < 0 ? 'قبل ' : 'بعد ') + mins(Math.abs(x.offset)) + ' من ' : 'عند ') + 'أذان ' + PNAMES[x.prayer]
      : clockHM(x.time);
    var days = !x.days.length || x.days.length === 7 ? 'يوميًا' : DAYS.filter(function (d) { return x.days.indexOf(d[0]) >= 0; }).map(function (d) { return d[1]; }).join(/^(ar|ur|fa|ps|ku|sd|ug|pa)$/.test(S && S.lang ? S.lang() : 'ar') ? '، ' : ', ');
    return days + ' · ' + when;
  }
  function cSave(confirmed) {
     
    if (cfg.custom.length > 30) {
      cfg = R.load(); renderCustom(); renderUpcoming();
      toast(isEn() ? 'You can save up to 30 reminders.' : 'يمكنك حفظ 30 تذكيرًا كحد أقصى', 'warning');
      return false;
    }
    var ok = true;
    cfg = R.save(cfg, function () { ok = false; });
    renderCustom(); renderUpcoming();
    if (!ok) return false;
    var plan = R.changed && R.changed(true);
    if (confirmed) {
      if (permState() === 'native') { if (plan) plan.then(function (sent) { if (sent) confirmed(); }); }
      else confirmed();
    }
    return true;
  }
  function renderCustom() {
    var ul = $('custom'); if (!ul) return; ul.textContent = '';
    cList().forEach(function (x) {
      var li = el('li'), row = el('div', 'j-row r-row is-pressable');
      row.innerHTML = '<span class="j-row__icon" style="--c:var(--j-c-red)">' + icon('bell') + '</span><span class="j-row__body"><span class="j-row__title"></span><span class="j-row__sub"></span></span>';
      row.querySelector('.j-row__title').textContent = x.title;
      row.querySelector('.j-row__sub').textContent = cSum(x);
      var sw = el('input', 'j-switch'); sw.type = 'checkbox'; sw.checked = x.on; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-label', 'تفعيل ' + x.title);
      sw.addEventListener('click', function (e) { e.stopPropagation(); });
      sw.addEventListener('change', function () { x.on = sw.checked; if (cSave() && sw.checked) nudgePermission(); });
      row.appendChild(sw);
      row.tabIndex = 0; row.setAttribute('role', 'button');
      row.addEventListener('click', function () { cEdit(x.id); });
      li.appendChild(row); ul.appendChild(li);
    });
    var li = el('li'), add = el('button', 'j-row'); add.type = 'button';
    add.innerHTML = '<span class="j-row__icon" style="--c:var(--j-c-green)">' + icon('plus') + '</span><span class="j-row__body"><span class="j-row__title" style="color:var(--j-tint)">إضافة تذكير</span></span>';
    add.disabled = cList().length >= 30;
    add.addEventListener('click', function () { cEdit(null); });
    li.appendChild(add); ul.appendChild(li);
  }
  function cEdit(id) {
    var orig = cList().filter(function (x) { return x.id === id; })[0];
    var d = orig ? JSON.parse(JSON.stringify(orig)) : { id: 'c' + Date.now().toString(36), on: true, title: '', body: '', mode: 'time', time: '08:00', prayer: 'fajr', offset: 10, days: [] };
     
    var DK = 'jawna.rem.newDraft';
    if (!orig) { try { var dr = JSON.parse(sessionStorage.getItem(DK) || 'null'); if (dr && typeof dr === 'object' && (dr.title || dr.body)) { Object.keys(d).forEach(function (k) { if (k !== 'id' && dr[k] != null && typeof dr[k] === typeof d[k]) d[k] = dr[k]; }); if (dr.target) d.target = dr.target; } } catch (_) {} }
    var saved = false;
    function keepDraft() { if (orig || saved) return; try { if (d.title || d.body) sessionStorage.setItem(DK, JSON.stringify(d)); else sessionStorage.removeItem(DK); } catch (_) {} }
    var body = el('div', 'r-opts'), sh;
    function draw() {
      body.textContent = '';
      var lt = el('ul', 'j-list'), l1 = el('li'), l2 = el('li');
      var ti = el('input', 'j-input'); ti.type = 'text'; ti.maxLength = 60; ti.placeholder = 'العنوان (مثال: قراءة سورة الملك)'; ti.value = d.title; ti.setAttribute('aria-label', 'العنوان');
      ti.addEventListener('input', function () { d.title = ti.value; });
      var bi = el('input', 'j-input'); bi.type = 'text'; bi.maxLength = 200; bi.placeholder = 'نص الإشعار (اختياري)'; bi.value = d.body; bi.setAttribute('aria-label', 'نص الإشعار');
      bi.addEventListener('input', function () { d.body = bi.value; });
      l1.appendChild(ti); l2.appendChild(bi); lt.appendChild(l1); lt.appendChild(l2); body.appendChild(lt);
        if(window.JawnaXSyncUI&&JawnaXSync.enabled())body.appendChild(JawnaXSyncUI.targetEditor(d));
       
      var sg = el('div', 'j-seg');
      [['time', 'وقت محدد'], ['prayer', 'حسب الصلاة']].forEach(function (o) { var b = el('button', null, o[1]); b.value = o[0]; b.setAttribute('aria-checked', String(d.mode === o[0])); sg.appendChild(b); });
      sg.addEventListener('change', function (e) { d.mode = e.detail.value; draw(); });
      body.appendChild(opt('الوقت', sg));
      if (d.mode === 'time') {
        var ul = el('ul', 'j-list'), li = el('li'), row = el('label', 'j-row'), inp = el('input', 'r-time');
        row.appendChild(el('span', 'j-row__body', 'الساعة')); inp.type = 'time'; inp.value = d.time;
        inp.addEventListener('change', function () { if (/^\d\d:\d\d$/.test(inp.value)) d.time = inp.value; });
        row.appendChild(inp); li.appendChild(row); ul.appendChild(li); body.appendChild(ul);
      } else {
        var pc = el('div', 'j-chips');
        (window.JawnaXSync&&JawnaXSync.enabled()?R.PRAYERS.concat(['sunrise']):R.PRAYERS).forEach(function (p) { var b = el('button', 'j-chip', (p==='sunrise'?'الشروق':PNAMES[p])); b.type = 'button'; b.setAttribute('aria-pressed', String(d.prayer === p)); b.addEventListener('click', function () { d.prayer = p; UI.haptic(); draw(); }); pc.appendChild(b); });
        body.appendChild(opt('الصلاة', pc));
        var oc = el('div', 'j-chips');
        (isEn() ? [[-30, '30 min before'], [-15, '15 min before'], [-5, '5 min before'], [0, 'At the adhan'], [10, '10 min after'], [20, '20 min after'], [30, '30 min after'], [60, '1 hour after']]   : [[-30, 'قبل ٣٠ د'], [-15, 'قبل ١٥ د'], [-5, 'قبل ٥ د'], [0, 'عند الأذان'], [10, 'بعد ١٠ د'], [20, 'بعد ٢٠ د'], [30, 'بعد ٣٠ د'], [60, 'بعد ساعة']]).forEach(function (o) {
          var b = el('button', 'j-chip', isEn() ? o[1] : tx(o[1]));   b.type = 'button'; b.setAttribute('aria-pressed', String(d.offset === o[0])); b.addEventListener('click', function () { d.offset = o[0]; UI.haptic(); draw(); }); oc.appendChild(b);
        });
        body.appendChild(opt('متى', oc));
      }
       
      var dc = el('div', 'j-chips r-days'), all = !d.days.length || d.days.length === 7;  
      var eb = el('button', 'j-chip', 'كل يوم'); eb.type = 'button'; eb.setAttribute('aria-pressed', String(all)); eb.addEventListener('click', function () { d.days = []; UI.haptic(); draw(); }); dc.appendChild(eb);
      DAYS.forEach(function (o) {
        var b = el('button', 'j-chip', isEn() ? o[1].slice(0, 3) : o[1]); b.type = 'button'; if (isEn()) b.setAttribute('aria-label', o[1]);   b.setAttribute('aria-pressed', String(!all && d.days.indexOf(o[0]) >= 0));
        b.addEventListener('click', function () {
          var list = all ? [] : d.days.slice(), i = list.indexOf(o[0]);
          if (i >= 0) list.splice(i, 1); else list.push(o[0]);
          d.days = list.length === 7 ? [] : list; UI.haptic(); draw();
        });
        dc.appendChild(b);
      });
      body.appendChild(opt('الأيام', dc));
      var ok = el('button', 'j-btn j-btn--primary j-btn--block', orig ? 'حفظ' : 'إضافة التذكير'); ok.type = 'button'; ok.style.marginTop = '14px';
      ok.addEventListener('click', function () {
          if(window.JawnaXSyncUI&&JawnaXSync.enabled()&&d.target&&!JawnaXSyncReminders.target(d.target,location.origin))return toast('تحقق من الصفحة المستهدفة','info');
        d.title = String(d.title || '').trim(); d.body = String(d.body || '').trim();
        if (!d.title) { ti.focus(); return toast('اكتب عنوانًا للتذكير', 'info'); }
        var list = cList(), i = list.map(function (x) { return x.id; }).indexOf(d.id);
        if (i >= 0) list[i] = d; else list.push(d);
        if (!cSave(function () { toast(orig ? 'تم الحفظ' : 'أُضيف التذكير', 'bell'); })) return;
        if (!orig) { saved = true; try { sessionStorage.removeItem(DK); } catch (_) {} }
        if (d.on) nudgePermission();
        sh.close();
      });
      body.appendChild(ok);
      if (orig) {
        var del = el('button', 'j-btn j-btn--ghost j-btn--block', 'حذف التذكير'); del.type = 'button'; del.style.color = 'var(--j-c-red)'; del.style.marginTop = '8px';
        del.addEventListener('click', function () {   var go = function () { cfg.custom = cList().filter(function (x) { return x.id !== d.id; }); if (cSave(function () { toast('حُذف التذكير', 'trash'); })) sh.close(); }; if (!UI.confirm) return go(); UI.confirm({ title: isEn() ? 'Delete this reminder?' : 'حذف التذكير', text: orig.title, ok: isEn() ? 'Delete' : 'حذف', destructive: true }).then(function (ok) { if (ok) go(); }); });
        body.appendChild(del);
      }
      UI.wire(body);
    }
    draw();
    ['input', 'change', 'click'].forEach(function (ev) { body.addEventListener(ev, function () { setTimeout(keepDraft, 0); }); });
    sh = UI.sheet({ title: orig ? 'تعديل التذكير' : 'تذكير جديد', body: body, detents: ['large'] });
  }
   
  var G = window.JawnaGroup;
  var gEn = !!(S && S.lang && S.lang() === 'en');
  function GL(a, e) { return gEn ? e : a; }
  var GPN = { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };
  function gName(p) { return gEn ? GPN[p] : PNAMES[p]; }
  function gIcon() { return G ? G.svg() : icon('share'); }
  function gSum() {
    var g = cfg.group;
    if (!g.prayers.length) return GL('متوقف · اختر الصلوات', 'Off · pick prayers');
    var ps = g.prayers.length === 5 ? GL('كل الصلوات', 'All prayers') : g.prayers.map(gName).join(GL('، ', ', '));
    return ps + (g.hadith ? GL(' · مع حديث اليوم', " · with today's hadith") : '');
  }
  function gSave() {
    var ok = true;
    cfg = R.save(cfg, function () { ok = false; });
    renderGroup(); renderUpcoming();
    if (ok && R.changed) R.changed(true);
    return ok;
  }
  var gOpen = null;
  function gSheetBody() {
    var g = cfg.group, wrap = el('div', 'r-opts');
    var head = el('div', 'r-sheet-sum');
    head.innerHTML = '<span class="j-row__icon" style="--c:var(--j-c-green)">' + gIcon() + '</span><span style="flex:1;min-width:0"><b></b><small></small></span>';
    head.querySelector('b').textContent = GL('تذكير المجموعة', 'Group reminder'); head.querySelector('small').textContent = gSum();
    var sw = el('input', 'j-switch'); sw.type = 'checkbox'; sw.checked = g.on; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-label', GL('تفعيل تذكير المجموعة', 'Turn on group reminder'));
    sw.addEventListener('change', function () { gToggle(sw.checked); });
    head.appendChild(sw); wrap.appendChild(head);
    var pc = el('div', 'j-chips');
    R.PRAYERS.forEach(function (p) {
      var b = el('button', 'j-chip', gName(p)); b.type = 'button'; b.setAttribute('aria-pressed', String(g.prayers.indexOf(p) !== -1));
      b.addEventListener('click', function () {
        var list = cfg.group.prayers.slice(), i = list.indexOf(p);
        if (i === -1) list.push(p); else list.splice(i, 1);
        cfg.group.prayers = R.PRAYERS.filter(function (x) { return list.indexOf(x) !== -1; });
        cfg.group.on = cfg.group.prayers.length > 0;
        UI.haptic(); if (gSave() && cfg.group.on) nudgePermission(); gRefresh();
      });
      pc.appendChild(b);
    });
    wrap.appendChild(opt(GL('الصلوات', 'Prayers'), pc));
    var lt = el('ul', 'j-list'), l1 = el('li'), ti = el('input', 'j-input');
    ti.type = 'text'; ti.maxLength = 140; ti.value = g.line; ti.placeholder = GL('سطر خاص (اختياري)، مثال: يا جماعة، الصلاة', 'Own line (optional), e.g. Time to pray, everyone'); ti.setAttribute('aria-label', GL('سطر خاص', 'Own line'));
    ti.addEventListener('input', function () { cfg.group.line = ti.value; cfg = R.save(cfg); });
    ti.addEventListener('change', function () { cfg.group.line = ti.value; gSave(); });
    l1.appendChild(ti); lt.appendChild(l1);
    var l2 = el('li'), hr = el('label', 'j-row'), hs = el('input', 'j-switch');
    hr.appendChild(el('span', 'j-row__body', GL('إضافة حديث اليوم', "Add today's hadith")));
    hs.type = 'checkbox'; hs.checked = g.hadith; hs.setAttribute('role', 'switch');
    hs.addEventListener('change', function () { cfg.group.hadith = hs.checked; gSave(); gRefresh(); });
    hr.appendChild(hs); l2.appendChild(hr); lt.appendChild(l2);
    wrap.appendChild(opt(GL('الرسالة', 'Message'), lt));
    var now = el('button', 'j-btn j-btn--secondary j-btn--block', GL('شارك الآن', 'Share now')); now.type = 'button';
    now.addEventListener('click', function () { if (G) G.open(); });
    wrap.appendChild(now);
    wrap.appendChild(el('p', 'r-note', GL('لا يمكن لأي تطبيق أن يرسل إلى مجموعة واتساب وحده. في وقت الصلاة يصلك إشعار، اضغطه ثم اختر المجموعة وأرسل.', 'No app can post to a WhatsApp group by itself. At prayer time you get a notice: tap it, pick the group and send.')));
    return wrap;
  }
  function gRefresh() {
    if (!gOpen) return;
    var y = gOpen.sheet.body.scrollTop, f = document.activeElement && document.activeElement.classList.contains('j-input');
    if (f) { var sm = gOpen.body.querySelector('.r-sheet-sum small'); if (sm) sm.textContent = gSum(); return; }
    gOpen.body.textContent = ''; gOpen.body.appendChild(gSheetBody()); UI.wire(gOpen.body);
    gOpen.sheet.body.scrollTop = y;
  }
  function gSheet() {
    var body = el('div'); body.appendChild(gSheetBody());
    var sh = UI.sheet({ title: GL('تذكير المجموعة', 'Group reminder'), body: body, detents: ['fit'], done: GL('تم', 'Done'), onClose: function () { gOpen = null; } });
    UI.wire(body); gOpen = { sheet: sh, body: body };
  }
  function gToggle(on) {
    if (on && !cfg.group.prayers.length) cfg.group.prayers = R.PRAYERS.slice();
    cfg.group.on = on;
    if (gSave() && on) nudgePermission();
    gRefresh();
  }
  function renderGroup() {
    var ul = $('group'); if (!ul) return; ul.textContent = '';
    var li = el('li'), row = el('div', 'j-row r-row is-pressable');
    row.innerHTML = '<span class="j-row__icon" style="--c:var(--j-c-green)">' + gIcon() + '</span><span class="j-row__body"><span class="j-row__title" id="rt-group"></span><span class="j-row__sub"></span></span>';
    row.querySelector('.j-row__title').textContent = GL('تذكير المجموعة', 'Group reminder');
    row.querySelector('.j-row__sub').textContent = gSum();
    var sw = el('input', 'j-switch'); sw.type = 'checkbox'; sw.checked = cfg.group.on; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-labelledby', 'rt-group');
    sw.addEventListener('click', function (e) { e.stopPropagation(); });
    sw.addEventListener('change', function () { gToggle(sw.checked); });
    row.appendChild(sw);
    row.tabIndex = 0; row.setAttribute('role', 'button');
    row.addEventListener('click', gSheet);
    row.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target === row) { e.preventDefault(); gSheet(); } });
    li.appendChild(row); ul.appendChild(li);
    var l2 = el('li'), b = el('button', 'j-row'); b.type = 'button';
    b.innerHTML = '<span class="j-row__icon" style="--c:var(--j-c-green)">' + icon('share') + '</span><span class="j-row__body"><span class="j-row__title" style="color:var(--j-tint)"></span></span>';
    b.querySelector('.j-row__title').textContent = GL('شارك الآن', 'Share now');
    b.addEventListener('click', function () { if (G) G.open(); });
    l2.appendChild(b); ul.appendChild(l2);
    var hd = $('group-h'), ft = $('group-f');
    if (hd) hd.textContent = GL('تذكير المجموعة', 'Group reminder');
    if (ft) ft.textContent = GL('في وقت كل صلاة تختارها يصلك إشعار. اضغطه لترسل تذكير الصلاة مع حديث اليوم إلى مجموعة واتساب.', 'At each prayer you pick you get a notice. Tap it to send the prayer reminder with today\'s hadith to a WhatsApp group.');
  }
  window.addEventListener('storage', function (e) { if (e.key === R.KEY) renderGroup(); });
  renderGroup();
   
  (function () {
    var m = /[?&]group=(fajr|dhuhr|asr|maghrib|isha|now)\b/.exec(location.search);
    if (!m || !G) return;
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
    setTimeout(function () { G.open(m[1] === 'now' ? null : m[1]); }, 250);
  })();
  renderPerm();
  renderRows();
  renderCustom();
  renderUpcoming();
   
  if (!window.adhan) window.addEventListener('load', renderUpcoming);
  window.addEventListener('jawna:i18n-ready',function(){
    SPECS.forEach(function(sp){
      var text=$('cards').querySelector('[data-key="'+sp.key+'"] .j-row__sub');
      if(text)text.textContent=sp.sum(cfg[sp.key]);
    });
    renderUpcoming();
  });
  setInterval(renderUpcoming, 60000);
  if (S) S.on('prayer', function () { renderUpcoming(); refreshSheet(); });
   
  if (S && S.onPlace) S.onPlace(function () { try { renderRows(); renderCustom(); } catch (e) {} renderUpcoming(); refreshSheet(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { renderPerm(); renderUpcoming(); } });
  window.addEventListener('storage', function (e) { if (e.key === R.KEY) { cfg = R.load(); renderRows(); renderCustom(); renderUpcoming(); refreshSheet(); } });
})();
