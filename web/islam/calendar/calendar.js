 
 
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var UI = window.JawnaUI;
  var DAY = 86400000;
  var MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
   
  var MONTHS_EN = ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah'];
  function MN(i) { return document.documentElement.lang === 'en' ? MONTHS_EN[i] : MONTHS[i]; }
  var WEEK = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
   
  var EVENTS = [
    [1, 1, 'رأس السنة الهجرية', 'blue', 1, 'بداية العام الهجري الجديد، ذكرى هجرة النبي ﷺ من مكة إلى المدينة.'],
    [1, 9, 'تاسوعاء', 'indigo', 1, 'يُستحب صيامه مع عاشوراء مخالفةً لأهل الكتاب.', 4332],
    [1, 10, 'عاشوراء', 'indigo', 1, 'صيامه يكفّر السنة الماضية، كما في صحيح مسلم.', 4358],
    [9, 1, 'بداية رمضان', 'emerald', 1, 'شهر الصيام والقيام وتلاوة القرآن.'],
    [9, 21, 'العشر الأواخر من رمضان', 'emerald', 9, 'فيها ليلة القدر، خيرٌ من ألف شهر. تُلتمس في الليالي الوترية.', 4501],
    [10, 1, 'عيد الفطر', 'gold', 1, 'يوم فرح وشكر بعد رمضان. تُخرج زكاة الفطر قبل صلاة العيد.', 4134],
    [10, 2, 'صيام ست من شوال', 'green', 6, 'من صام رمضان ثم أتبعه ستًّا من شوال كان كصيام الدهر.', 4271],
    [12, 1, 'العشر من ذي الحجة', 'orange', 9, 'ما من أيام أعظم عند الله ولا العمل فيهن أحب إليه منها؛ يُكثر فيها من التهليل والتحميد.', 4277],
    [12, 8, 'يوم التروية', 'orange', 1, 'يتوجه فيه الحجاج إلى منى.'],
    [12, 9, 'يوم عرفة', 'orange', 1, 'صيامه يكفّر السنة الماضية والباقية لغير الحاج.', 4358],
    [12, 10, 'عيد الأضحى', 'gold', 1, 'يوم النحر، أعظم الأيام عند الله. تُذبح الأضاحي بعد صلاة العيد.', 5179],
    [12, 11, 'أيام التشريق', 'gold', 3, 'أيام أكل وشرب وذكر لله، ويحرم صيامها.', 3083]
  ];
  var ar = UI ? UI.ar : function (n) { return String(n); };
  var icon = function (n, c) { return UI.icon(n, c); };
  var gregLong = new Intl.DateTimeFormat('ar', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC', numberingSystem: 'latn' });
  var gregShort = new Intl.DateTimeFormat('ar', { day: 'numeric', month: 'short', timeZone: 'UTC', numberingSystem: 'latn' });  
  var gregMonth = new Intl.DateTimeFormat('ar', { month: 'long', timeZone: 'UTC' });
  var gregYear = new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'UTC' });

   
  function utcDay(y, m, d) { return Date.UTC(y, m, d, 12); }
  function todayUtc() { var n = new Date(); return utcDay(n.getFullYear(), n.getMonth(), n.getDate()); }
  function hijri(t, official) { return window.JawnaSettings.hijriParts(new Date(t), {utc:true,official:!!official}); }
  function fromHijri(y,m,d,official) { var v=window.JawnaSettings.fromHijri(y,m,d,{utc:true,official:!!official}); return v ? +v : null; }
  function monthStart(y, m) { var t = fromHijri(y, m, 1); if (t == null) t = fromHijri(y, m, 2) - DAY; return t; }
  function monthLength(y, m) { var n = m === 12 ? monthStart(y + 1, 1) : monthStart(y, m + 1); return Math.round((n - monthStart(y, m)) / DAY); }
  function hijriText(h) { return ar(h.d) + ' ' + MN(h.m - 1) + ' ' + ar(h.y) + ' هـ'; }
  function eventsOn(h) {
    var out = [];
    EVENTS.forEach(function (e) { if (h.m === e[0] && h.d >= e[1] && h.d < e[1] + e[4]) out.push(e); });
    return out;
  }
  function isWhite(h) { return h.d >= 13 && h.d <= 15 && !(h.m === 12 && h.d === 13); }
  function EN8() { return !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en'); }
  function dU(n) { var r = n % 100; return n >= 100 && r < 3 ? 'يوم' : r >= 3 && r <= 10 ? 'أيام' : 'يومًا'; }  
  function rtfDays(n) { try { var lg = JawnaSettings.lang(); if (!lg || lg === 'ar' || lg === 'en' || !window.Intl || !Intl.RelativeTimeFormat) return ''; var f = new Intl.RelativeTimeFormat(lg, { numeric: 'auto' }); if (f.resolvedOptions().locale.split('-')[0] !== lg) return ''; return f.format(n, 'day'); } catch (e) { return ''; } }  
  function daysWord(n) { if (n > 2) { var rt = rtfDays(n); if (rt) return rt; } if (n > 2 && window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en') return 'in ' + n + ' days';   return n === 0 ? 'اليوم' : n === 1 ? 'غدًا' : n === 2 ? 'بعد يومين' : 'بعد ' + ar(n) + ' ' + dU(n); }

   
  function ymd(t) { var d = new Date(t); return d.getUTCFullYear() + ('0' + (d.getUTCMonth() + 1)).slice(-2) + ('0' + d.getUTCDate()).slice(-2); }
  function icsEsc(s) { return String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1'); }
   
  function fold(line) {
    var out = '', bytes = 0;
    for (var ch of line) {
      var b = new TextEncoder().encode(ch).length;
      if (bytes + b > 74) { out += '\r\n '; bytes = 1; }
      out += ch; bytes += b;
    }
    return out;
  }
  function icsFor(list) {
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//المطوع//Hijri Calendar//AR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    list.forEach(function (x) {
      L.push('BEGIN:VEVENT', 'UID:' + x.y + '-' + x.e[0] + '-' + x.e[1] + '@jawna.app', 'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + ymd(x.t), 'DTEND;VALUE=DATE:' + ymd(x.t + x.e[4] * DAY),
        'SUMMARY:' + icsEsc(TT(x.e[2])), 'DESCRIPTION:' + icsEsc(hjOut(x.e[1], x.e[0], x.y) + ' — ' + TT(x.e[5]) + '\n(' + TT('تقويم أم القرى، قد يختلف يومًا حسب رؤية الهلال') + ')'),
        'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(TT(x.e[2])), 'TRIGGER:-PT3H', 'END:VALARM', 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.map(fold).join('\r\n') + '\r\n';
  }
  function download(list, name) {
    try {
      var blob = new Blob([icsFor(list)], { type: 'text/calendar;charset=utf-8' });
      var url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = name + '.ics'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      UI.toast(list.length > 1 ? 'تم تجهيز ' + ar(list.length) + ' مناسبات للتقويم' : 'افتح الملف لإضافته إلى التقويم', { icon: 'calendar' });
    } catch (e) { UI.toast('تعذر إنشاء الملف', { icon: 'warning' }); }
  }
   
  function TT(s) { try { return EN8() && window.JawnaSettings.t ? JawnaSettings.t(s) : s; } catch (e) { return s; } }
  var gregEn = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  function hjOut(d, m, y) { return EN8() ? d + ' ' + MONTHS_EN[m - 1] + ' ' + y + ' AH' : ar(d) + ' ' + MONTHS[m - 1] + ' ' + ar(y) + ' هـ'; }
  function shareText(x) {
    var left = Math.round((x.t - today) / DAY);
    var txt = TT(x.e[2]) + '\n' + hjOut(x.e[1], x.e[0], x.y) + ' · ' + (EN8() ? gregEn : gregLong).format(new Date(x.t)) + (left > 0 ? ' (' + TT(daysWord(left)) + ')' : '') + '\n' + TT(x.e[5]);
    if (navigator.share) { navigator.share({ title: TT(x.e[2]), text: txt }).catch(function () {}); return; }
    try { navigator.clipboard.writeText(txt).then(function () { UI.toast('تم النسخ'); }, function () { UI.toast('تعذر النسخ', { icon: 'warning' }); }); } catch (e) { UI.toast('تعذر النسخ', { icon: 'warning' }); }
  }

   
  var today = todayUtc(), hToday = hijri(today);
  $('t-week').textContent = WEEK[new Date(today).getUTCDay()];
  $('t-hijri').textContent = hijriText(hToday);
  $('t-greg').textContent = gregLong.format(new Date(today));

  function occurrence(e, y) { var t = fromHijri(y, e[0], e[1]); return t == null ? null : { t: t, end: t + (e[4] - 1) * DAY, e: e, y: y }; }
  function upcoming(count) {
    var list = [];
    [hToday.y, hToday.y + 1].forEach(function (y) {
      EVENTS.forEach(function (e) { var x = occurrence(e, y); if (x && x.end >= today) list.push(x); });
    });
    list.sort(function (a, b) { return a.t - b.t; });
    return list.slice(0, count);
  }
  var next = upcoming(12);

  function openEvent(x) {
    var left = Math.round((x.t - today) / DAY), running = left <= 0;
    var box = UI.el('div', 'ev-sheet');
    box.innerHTML = '<div class="ev-sheet__head"><span class="ev-day" style="--c:var(--j-c-' + x.e[3] + ')"></span><div><b></b><small></small></div></div>' +
      '<p class="ev-sheet__about"></p>' +
      '<ul class="j-list"><li><div class="j-row"><span class="j-row__body"><span class="j-row__title">الهجري</span></span><span class="j-row__value" data-k="h"></span></div></li>' +
      '<li><div class="j-row"><span class="j-row__body"><span class="j-row__title">الميلادي</span></span><span class="j-row__value" data-k="g"></span></div></li>' +
      (x.e[4] > 1 ? '<li><div class="j-row"><span class="j-row__body"><span class="j-row__title">المدة</span></span><span class="j-row__value" data-k="n"></span></div></li>' : '') + '</ul>' +
      '<div class="ev-actions"><button class="j-btn j-btn--primary" data-a="ics" type="button">' + icon('calendar') + '<span>أضف للتقويم</span></button>' +
      '<button class="j-btn j-btn--secondary" data-a="share" type="button">' + icon('share') + '<span>مشاركة</span></button></div>' +
      '<button class="j-btn j-btn--ghost j-btn--block" data-a="show" type="button">عرض في الشهر</button>';
    box.querySelector('.ev-day').textContent = ar(x.e[1]);
    box.querySelector('b').textContent = x.e[2];
    box.querySelector('small').textContent = running ? 'جارية الآن' : daysWord(left);
    box.querySelector('.ev-sheet__about').textContent = x.e[5];
     
    if (x.e[6]) { var src = UI.el('a', 'ev-src'); src.href = '/islam/hadith/#' + x.e[6]; src.innerHTML = icon('hadith'); var hk82 = 'الحديث {n} في مكتبة الأحاديث', ht82 = null; try { var J82 = window.JawnaSettings, L82 = J82 && J82.lang && J82.lang(); if (L82 && L82 !== 'ar' && L82 !== 'en' && (!J82.i18nOk || J82.i18nOk())) { ht82 = J82.t(hk82); if (ht82 === hk82) ht82 = null; } } catch (_) {}  
    var srcT = UI.el('span', '', EN8() ? 'Hadith ' + x.e[6] + ' in the hadith library' : ht82 ? ht82.replace('{n}', x.e[6]) : 'الحديث ' + ar(x.e[6]) + ' في مكتبة الأحاديث'); if (EN8() || ht82) srcT.setAttribute('data-no-i18n', ''); src.appendChild(srcT);   box.querySelector('.ev-sheet__about').insertAdjacentElement('afterend', src); }
    box.querySelector('[data-k="h"]').textContent = hijriText({ y: x.y, m: x.e[0], d: x.e[1] });
     
    var gEl = box.querySelector('[data-k="g"]'), gL = (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang()) || 'ar';
    try { gEl.textContent = new Intl.DateTimeFormat(gL === 'en' ? 'en-US' : gL, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC', numberingSystem: 'latn' }).format(new Date(x.t)); gEl.setAttribute('data-no-i18n', ''); }
    catch (e) { gEl.textContent = gregLong.format(new Date(x.t)); }
    var n = box.querySelector('[data-k="n"]'); if (n) n.textContent = ar(x.e[4]) + ' ' + dU(x.e[4]);
    var sh = UI.sheet({ title: 'مناسبة', body: box, detents: ['fit'] });
    box.querySelector('[data-a="ics"]').addEventListener('click', function () { download([x], 'jawna-' + x.y + '-' + x.e[0] + '-' + x.e[1]); });
    box.querySelector('[data-a="share"]').addEventListener('click', function () { shareText(x); });
     
    var goTo = x.e[0] === 9 ? ['/islam/ramadan/', 'crescent', 'باقة رمضان', 'Ramadan pack'] : (x.e[0] === 12 && x.e[1] <= 9) ? ['/islam/hajj/', 'kaaba', 'دليل الحج والعمرة', 'Hajj and Umrah guide'] : null;
    if (goTo) { var ga = UI.el('a', 'j-btn j-btn--secondary j-btn--block ev-go'); ga.href = goTo[0]; ga.setAttribute('data-no-i18n', ''); ga.innerHTML = icon(goTo[1]); var gs = UI.el('span', '', EN8() ? goTo[3] : goTo[2]); ga.appendChild(gs); ga.style.marginTop = '10px'; box.insertBefore(ga, box.querySelector('[data-a="show"]')); }
    box.querySelector('[data-a="show"]').addEventListener('click', function () { sh.close(); var h = hijri(x.t); view = { y: h.y, m: h.m }; selected = x.t; render(true); $('grid').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  }

  if (next.length) {
    var first = next[0], left0 = Math.round((first.t - today) / DAY), btn = $('next');
    btn.hidden = false;
    btn.innerHTML = icon('sparkles') + '<span></span>';
    var sp = btn.lastChild;
    sp.appendChild(document.createTextNode(left0 <= 0 ? 'الآن: ' : ''));
    var nb = document.createElement('b'); nb.textContent = first.e[2]; sp.appendChild(nb);
    sp.appendChild(document.createTextNode(left0 <= 0 ? '' : ' · ' + daysWord(left0)));
    btn.addEventListener('click', function () { openEvent(first); });
  }
  next.forEach(function (x) {
    var li = document.createElement('li'), left = Math.round((x.t - today) / DAY);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'j-row';
    b.innerHTML = '<span class="ev-day" style="--c:var(--j-c-' + x.e[3] + ')"></span><span class="j-row__body"><span class="j-row__title"></span><span class="j-row__sub"></span></span><span class="ev-left"></span>' + icon('chevron-right', 'j-row__chev');
    b.querySelector('.ev-day').textContent = ar(x.e[1]);
    b.querySelector('.j-row__title').textContent = x.e[2];
      var sh29 = EN8() ? { 'العشر الأواخر من رمضان': 'Last ten nights', 'صيام ست من شوال': 'Six days of Shawwal', 'العشر من ذي الحجة': 'First ten days' }[x.e[2]] : ''; if (sh29) { var t29 = b.querySelector('.j-row__title'); t29.textContent = sh29; t29.setAttribute('data-no-i18n', ''); }
    var sub = b.querySelector('.j-row__sub'); sub.textContent = ''; (EN8() && (sh29 ? sh29.indexOf(MONTHS_EN[x.e[0] - 1]) >= 0 : x.e[2].indexOf(MONTHS[x.e[0] - 1].split(' ').pop()) >= 0) ? [gregShort.format(new Date(x.t))]   : [MN(x.e[0] - 1) + (EN8() ? '' : ' ' + ar(x.y)) + ' ·', gregShort.format(new Date(x.t))])  .forEach(function (t, i) { if (i) sub.appendChild(document.createTextNode(' ')); var d = document.createElement('span'); d.className = 'ev-d'; d.textContent = t; sub.appendChild(d); });
    var l = b.querySelector('.ev-left'); l.textContent = left <= 0 ? 'جارية' : daysWord(left); if (left <= 0) l.classList.add('is-now');   var lg26 = ''; try { lg26 = JawnaSettings.lang(); } catch (e) {} if (left > 2 && (lg26 === 'en' || lg26 === 'ar' || !lg26)) { var en26 = EN8(); l.textContent = ''; l.classList.add('is-stack'); l.setAttribute('aria-label', daysWord(left)); var nb = document.createElement('b'); nb.textContent = en26 ? String(left) : ar(left); var nu = document.createElement('small'); nu.textContent = en26 ? 'days' : dU(left); if (en26) l.setAttribute('data-no-i18n', ''); l.appendChild(nb); l.appendChild(document.createTextNode(' ')); l.appendChild(nu); }
    else if (left > 2 && rtfDays(left)) {   try { var p81 = new Intl.NumberFormat(lg26, { style: 'unit', unit: 'day', unitDisplay: 'long' }).formatToParts(left), n81 = '', u81 = ''; p81.forEach(function (q) { if (q.type === 'integer' || q.type === 'group') n81 += q.value; else if (q.type === 'unit') u81 += (u81 ? ' ' : '') + q.value; }); if (n81 && u81) { var a81 = l.textContent; l.textContent = ''; l.classList.add('is-stack'); l.setAttribute('aria-label', a81); l.setAttribute('data-no-i18n', ''); var b81 = document.createElement('b'); b81.textContent = n81; var s81 = document.createElement('small'); s81.textContent = u81; (function (sm, n, icu) { var put = function () { var pw = window.JawnaSettings && JawnaSettings.plural ? JawnaSettings.plural(n, 'يوم') : null; sm.textContent = pw || icu; return !!pw; }; if (!put()) window.addEventListener('jawna:i18n-ready', put); })(s81, left, u81);   l.appendChild(b81); l.appendChild(document.createTextNode(' ')); l.appendChild(s81); } } catch (e) {} }
    b.addEventListener('click', function () { openEvent(x); });
    li.appendChild(b); $('events').appendChild(li);
  });
  $('ics-all').addEventListener('click', function () { if (next.length) download(next, 'jawna-islamic-occasions'); });

   
  var view = { y: hToday.y, m: hToday.m }, selected = today;
  function render(anim) {
    var start = monthStart(view.y, view.m), len = monthLength(view.y, view.m), end = start + (len - 1) * DAY;
    $('m-name').textContent = MN(view.m - 1) + ' ' + ar(view.y);
    var g1 = new Date(start), g2 = new Date(end);
    $('m-greg').textContent = gregMonth.format(g1) + (g1.getUTCMonth() !== g2.getUTCMonth() ? ' – ' + gregMonth.format(g2) : '') + ' ' + gregYear.format(g2);
    var grid = $('grid'); grid.textContent = '';
    if (anim) { grid.classList.remove('anim'); void grid.offsetWidth; grid.classList.add('anim'); }
    for (var i = 0, lead = new Date(start).getUTCDay(); i < lead; i++) grid.appendChild(document.createElement('span'));
    for (var d = 1; d <= len; d++) {
      var t = start + (d - 1) * DAY, h = { y: view.y, m: view.m, d: d }, ev = eventsOn(h);
      var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'day';
      if (isWhite(h)) btn.classList.add('white');
      if (new Date(t).getUTCDay() === 5) btn.classList.add('fri');
      if (ev.length) btn.classList.add('ev');
      if (t === today) { btn.classList.add('today'); btn.setAttribute('aria-current', 'date'); }
      if (t === selected) { btn.classList.add('sel'); btn.setAttribute('aria-pressed', 'true'); }
      var bb = document.createElement('b'); bb.textContent = ar(d);
      var sm = document.createElement('small'); sm.textContent = new Date(t).getUTCDate();
      btn.appendChild(bb); btn.appendChild(sm);
      var names = ev.map(function (e) { return e[2]; }); if (isWhite(h)) names.push('الأيام البيض');
      btn.setAttribute('aria-label', hijriText(h) + '، ' + gregLong.format(new Date(t)) + (names.length ? '، ' + names.join('، ') : ''));
      (function (t) { btn.addEventListener('click', function () { selected = t; UI.haptic(); render(); }); })(t);
      grid.appendChild(btn);
    }
    renderDay();
    var atToday = view.y === hToday.y && view.m === hToday.m;
    $('m-today-top').hidden = atToday && selected === today;
  }
  function renderDay() {
    var hs = hijri(selected), info = $('day-info'), ev = eventsOn(hs);
    info.innerHTML = '<div class="day-info__body"><p class="day-info__t"></p><p class="day-info__s"></p><div class="day-info__ev"></div></div>';
    info.querySelector('.day-info__t').textContent = (selected === today ? 'اليوم · ' : '') + WEEK[new Date(selected).getUTCDay()] + ' ' + hijriText(hs);
    var diff = Math.round((selected - today) / DAY);
    info.querySelector('.day-info__s').textContent = gregLong.format(new Date(selected)) + (diff > 0 ? ' · ' + daysWord(diff) : diff < 0 ? ' · قبل ' + ar(-diff) + ' ' + dU(-diff) : '');
    var tags = info.querySelector('.day-info__ev');
    ev.forEach(function (e) { var s = document.createElement('span'); s.className = 'j-badge j-badge--gold'; s.textContent = e[2]; tags.appendChild(s); });
    if (isWhite(hs)) { var s = document.createElement('span'); s.className = 'j-badge j-badge--soft'; s.textContent = 'الأيام البيض · يُستحب صيامها'; tags.appendChild(s); }
    if (hs.m === 9) { var r = document.createElement('span'); r.className = 'j-badge j-badge--soft'; r.textContent = 'رمضان · اليوم ' + ar(hs.d); tags.appendChild(r); }
    if (ev.length) {
      var x = occurrence(ev[0], hs.y) || { t: selected, e: ev[0], y: hs.y };
      var add = document.createElement('button'); add.type = 'button'; add.className = 'j-icon-btn j-icon-btn--tinted'; add.setAttribute('aria-label', 'تفاصيل ' + ev[0][2]);
      add.innerHTML = icon('info'); add.addEventListener('click', function () { openEvent(x); });
      info.appendChild(add);
    }
    info.hidden = selected === today && !tags.children.length;  
  }
  function shift(n) { var m = view.m + n, y = view.y; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } view = { y: y, m: m }; render(true); }
  function goToday() { view = { y: hToday.y, m: hToday.m }; selected = today; render(true); }
  $('m-prev').addEventListener('click', function () { shift(-1); });
  $('m-next').addEventListener('click', function () { shift(1); });
  $('m-today-top').addEventListener('click', goToday);
   
  var sx = null, sy = null;
  $('grid').addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  $('grid').addEventListener('touchend', function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) shift(dx > 0 ? 1 : -1); }, { passive: true });
  render();

   
  var officialToday = hijri(today, true), mode = 'g2h', hm = officialToday.m;
  $('c-mode').addEventListener('change', function (e) { mode = e.detail.value; $('p-g2h').hidden = mode !== 'g2h'; $('p-h2g').hidden = mode === 'g2h'; convert(); });
  var n0 = new Date(today); $('g-in').value = n0.getUTCFullYear() + '-' + ('0' + (n0.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + n0.getUTCDate()).slice(-2);
  $('h-d').dataset.value = officialToday.d; $('h-y').dataset.value = officialToday.y;
  if ($('h-d').jSet) { $('h-d').jSet(officialToday.d); $('h-y').jSet(officialToday.y); }
  $('h-m-val').textContent = MN(hm - 1);
  $('h-m').addEventListener('click', function () {
    UI.pick({ title: 'الشهر', value: hm, options: MONTHS.map(function (n, i) { return { value: i + 1, label: MN(i), sub: ar(i + 1) }; }), detents: ['large'] })
      .then(function (v) { if (v) { hm = +v; $('h-m-val').textContent = MN(hm - 1); convert(); } });
  });
  function out(main, sub, warn) {
    var c = $('c-out'); c.textContent = ''; c.classList.toggle('is-warn', !!warn);
    var b = document.createElement('b'); b.textContent = main; c.appendChild(b);
    if (sub) { var s = document.createElement('small'); s.textContent = sub; c.appendChild(s); }
  }
  function converterNote(t) {
    var S=window.JawnaSettings, n=S.get('prayer.hijriAdjust');
    return S.t('أم القرى الرسمي') + ' · ' + S.t('تعديل التاريخ الهجري') + ' ' + (n>0?'+':'') + n + ' · ' + hijriText(hijri(t));
  }
  function convert() {
    if (mode === 'g2h') {
      var v = /^(\d{4})-(\d{2})-(\d{2})$/.exec($('g-in').value); if (!v) return out('اختر تاريخًا');
      var t = utcDay(+v[1], +v[2] - 1, +v[3]);
      return out(hijriText(hijri(t, true)), converterNote(t));
    }
    var y = +$('h-y').dataset.value, dd = +$('h-d').dataset.value, len = Math.round((fromHijri(hm===12?y+1:y,hm===12?1:hm+1,1,true)-fromHijri(y,hm,1,true))/DAY);
    if (dd > len) return out('شهر ' + MN(hm - 1) + ' ' + ar(y) + ' ' + ar(len) + ' يومًا فقط', '', true);
    var g = fromHijri(y, hm, dd, true);
    out(g == null ? 'تعذر التحويل' : gregLong.format(new Date(g)), g == null ? '' : converterNote(g));
  }
  $('g-in').addEventListener('change', convert); $('g-in').addEventListener('input', convert);
  $('h-d').addEventListener('change', convert); $('h-y').addEventListener('change', convert);
  convert();
  window.JawnaSettings.on('prayer.hijriAdjust',function(){location.reload();});
  

  function dayTurn() { if (!document.hidden && todayUtc() !== today) location.reload(); }
  document.addEventListener('visibilitychange', dayTurn); window.addEventListener('pageshow', dayTurn);
  var mid = new Date(); mid.setHours(24, 0, 1, 0); setTimeout(dayTurn, mid - Date.now());
})();
 
