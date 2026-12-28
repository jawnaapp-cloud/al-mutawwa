 
 
 
 
 
 
 
 
 
(function () {
  'use strict';
  var C = window.JawnaAlarmCore, SND = window.JawnaAlarmSounds || null, META = window.JawnaQuranMeta || null;
  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'jawna-alarms', SNOOZE_KEY = 'jawna-alarm-snooze';
  var DAYS = ['أحد', 'اثنين',   'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
  var DAY_NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var RECITERS = [
    [7, 'مشاري العفاسي'], [97, 'ياسر الدوسري'], [3, 'عبد الرحمن السديس'], [10, 'سعود الشريم'],
    [2, 'عبد الباسط عبد الصمد (مرتل)'], [1, 'عبد الباسط عبد الصمد (مجود)'], [6, 'محمود خليل الحصري'],
    [9, 'محمد صديق المنشاوي'], [4, 'أبو بكر الشاطري'], [5, 'هاني الرفاعي'], [161, 'خليفة الطنيجي']
  ];
  var NATURE = SND ? SND.KINDS : [{ id: 'rain', name: 'المطر', sub: '' }];
   
  var HAS_AUDIO = !window.FawzOpen || FawzOpen.has('audio'), DEF_SOUND = HAS_AUDIO ? 'q-imran' : 'beeps';
  var SOUNDS = [{ id: 'adhan', name: 'الأذان', group: 'adhan' }]
    .concat(C.QURAN_PRESETS.map(function (p) { return { id: 'q-' + p.id, name: p.name, sub: p.sub, group: 'quran', preset: p }; }))
    .concat([{ id: 'q-custom', name: 'مقطع تختاره', group: 'quran', custom: true }])
    .concat(NATURE.map(function (k) { return { id: k.id, name: k.name, sub: k.sub, group: 'nature', nature: true }; }))
    .concat([{ id: 'own', name: 'ملف من جهازك', group: 'own' }, { id: 'beeps', name: 'تنبيه بسيط', group: 'legacy' }]);
  var MISSION_NAMES = { ayah: 'أكمل الآية', dua: 'اكتب دعاء الاستيقاظ', math: 'مسائل حساب', shake: 'هزّ الجوال', none: 'بدون مهمة' };
  var COUNTS = { ayah: [[1, 'آية واحدة'], [2, 'آيتان'], [3, '٣ آيات'], [5, '٥ آيات']]  , math: [[1, '١'], [2, '٢'], [3, '٣'], [5, '٥']], dua: [[1, 'مرة'], [2, 'مرتان'], [3, '٣ مرات']], shake: [[20, '٢٠ هزة'], [40, '٤٠ هزة'], [60, '٦٠ هزة']], none: [[1, '-']] };
  var DEFAULT_COUNT = { ayah: 3, math: 3, dua: 1, shake: 40, none: 1 };
   
  var ANCHOR_TILES = [
    ['fajr', 'الفجر', 'fajr', 'indigo'], ['sunrise', 'الشروق', 'sunrise', 'orange'], ['dhuhr', 'الظهر', 'dhuhr', 'yellow'], ['asr', 'العصر', 'asr', 'gold'],
    ['maghrib', 'المغرب', 'maghrib', 'pink'], ['isha', 'العشاء', 'isha', 'purple'], ['midnight', 'منتصف الليل', 'moon', 'blue'], ['lastthird', 'الثلث الأخير', 'sparkles', 'teal']
  ];
  var QUICK = [[15, '١٥ د'], [30, '٣٠ د'], [45, '٤٥ د'], [60, 'ساعة واحدة'], [90, 'ساعة ونصف'], [120, 'ساعتان']];
  var PLACE_KEY = 'jawna-alarm-place', ADHAN_KEY = 'jawna-adhan';
  var SPRITE = '/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21';
   
  var ADHAN_DUA = 'اللهم رب هذه الدعوة التامة، والصلاة القائمة، آت محمدًا الوسيلة والفضيلة، وابعثه مقامًا محمودًا الذي وعدته';
   
  var NATURE_ICONS = {
    rain: '<path d="M7 15a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17 6.5a4 4 0 0 1 .5 8H7Z"/><path d="M8 18l-1 2.5M12 18l-1 2.5M16 18l-1 2.5"/>',
    window: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v18M4 12h16"/><path d="M8 6.5v1.5M16 14.5V16M7.5 15.5v1M15.5 7v1"/>',
    waves: '<path d="M2 9c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M2 14c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/>',
    stream: '<path d="M12 3s5.5 6 5.5 10a5.5 5.5 0 0 1-11 0C6.5 9 12 3 12 3Z"/><path d="M9.5 14a2.5 2.5 0 0 0 2.5 2.5"/>',
    wind: '<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h16a3 3 0 1 1-3 3"/><path d="M3 16h7"/>',
    birds: '<path d="M3 11c2-2 4.5-2 6 0 1.5-2 4-2 6 0"/><path d="M11 17c1.3-1.3 3-1.3 4 0 1-1.3 2.7-1.3 4 0"/><path d="M14 6c1-1 2.3-1 3 0 .7-1 2-1 3 0"/>'
  };

  NATURE_ICONS.thunder_rain = NATURE_ICONS.rain + '<path d="M12 8l-2 4h4l-2 4"/>';
  NATURE_ICONS.roof_rain = '<path d="M3 10l9-7 9 7M6 10v11h12V10M9 13v3M14 16v3"/>';
  NATURE_ICONS.crickets = '<path d="M12 6v12M8 8l8 8M16 8l-8 8M5 5l3 3M19 5l-3 3M5 19l3-3M19 19l-3-3"/>';
  NATURE_ICONS.forest = '<path d="M7 3L2 13h3l-2 5h8l-2-5h3L7 3Zm0 15v3M17 5l-4 9h3l-2 4h8l-2-4h2l-5-9Zm1 13v3"/>';
  NATURE_ICONS.cave = '<path d="M2 21L6 4l6-2 6 4 4 17M7 21l3-10h4l3 10M12 4v3"/>';
  NATURE_ICONS.fire = '<path d="M13 2c2 7-4 7-2 12 2-1 3-3 3-5 6 5 6 12-2 13C3 21 3 14 7 10c-1 5 1 5 1 5-1-6 5-7 5-13Z"/>';

  var native = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.JawnaAlarm || null;
  var alarms = load()  , editing = null, ringing = null, stopSound = null, lastTick = Date.now(), adhanReady = false;
  var adhanSource = null;
  var snooze = readJSON(SNOOZE_KEY, null);
  var place = readJSON(PLACE_KEY, null);
   
  var adhanOn = readJSON(ADHAN_KEY, { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true });
    var REPEAT_KEY = 'jawna-adhan-repeat';
   
   
  var adhanRepeat = loadRepeat();
  function loadRepeat() { var r = readJSON(REPEAT_KEY, null) || {}; return { on: r.on === true, every: [5, 10, 15].indexOf(+r.every) >= 0 ? +r.every : 10, times: [2, 3, 5].indexOf(+r.times) >= 0 ? +r.times : 3 }; }
  if (place && isFinite(place.lat) && isFinite(place.lon)) C.setPlace(place);

  function readJSON(key, fallback) { try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; } }
  function writeJSON(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return notSaved(); } }
  function notSaved() {
    var msg = notifEn() ? 'The change was not saved.' : 'لم يُحفظ التغيير';
    if (window.JawnaUI) {
      JawnaUI.toast(msg, { icon: 'info' });
       
      var editor = $('editor'), note = document.querySelector('.j-toast');
      if (editor && editor.open && note && note.parentNode !== editor) {
        editor.appendChild(note);
        editor.addEventListener('close', function () { document.body.appendChild(note); }, { once: true });
      }
    }
    return false;
  }
  function refused(r) { return r === false || !!(r && (r.error || r.ok === false || r.success === false || r.scheduled === false || r.authorized === false || r.authorization === 'denied')); }
  function scheduleError() {
    var msg = notifEn() ? 'Alarm scheduling failed' : 'تعذّرت جدولة المنبه';
    if (window.FawzAlarmScheduleResult) window.FawzAlarmScheduleResult({error: notifEn() ? 'Try again' : 'حاول مجددًا'});
    if (window.JawnaUI) JawnaUI.toast(msg, { icon: 'info' });
  }
  function load() {
    var list = readJSON(KEY, []);
    if (!Array.isArray(list)) return [];
    return list.filter(function (a) { return a && typeof a === 'object'; }).map(function (a) {
      if (!a.adhan && !a.mission) { a.mission = 'ayah'; a.count = 3; }
      return a;
    });
  }
  window.addEventListener('storage', function (e) {
    if (e.key === KEY) alarms = load();
    else if (e.key === ADHAN_KEY) adhanOn = readJSON(ADHAN_KEY, {});
    else if (e.key === REPEAT_KEY) adhanRepeat = loadRepeat();
    else return;
    syncNative.current = null;  
    render();
    if (window.JawnaXSync && JawnaXSync.enabled()) syncNative();
  });
  function save(next, confirmed) {
    if (next && !writeJSON(KEY, next)) { render(); return false; }
    if (next && snooze && alarms.some(function (a) { return a.id === snooze.id && next.indexOf(a) < 0; }) &&
        !next.some(function (a) { return a.id === snooze.id && a.enabled; })) clearSnooze();
    if (next) alarms = next;
    render(); syncNative(confirmed); checkFullScreen();
    if (window.FawzAlarmCount) window.FawzAlarmCount();
    return true;
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function icon(name, cls) { return '<svg class="ji' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="' + SPRITE + '#i-' + name + '"/></svg>'; }
  function natureIcon(id) { return '<svg class="ji" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (NATURE_ICONS[id] || '') + '</svg>'; }
  var ar = C.toArabicDigits;
  function surahName(n) { return META && META.names ? META.names[n - 1] : 'سورة ' + ar(n); }
  function ayahCount(n) { return META && META.counts ? META.counts[n - 1] : 286; }
  function rangeText(r) { return surahName(r.surah) + ' ' + (r.from === r.to ? ar(r.from) : ar(r.from) + '–' + ar(r.to)); }
  function cleanRange(r) {
    r = r || {}; var s = Math.max(1, Math.min(114, Number(r.surah) || 1)), max = ayahCount(s);
    var f = Math.max(1, Math.min(max, Number(r.from) || 1)), t = Math.max(f, Math.min(max, Number(r.to) || f));
    return { surah: s, from: f, to: t };
  }
   
  function soundOf(alarm) {
    if (alarm.sound === 'q-custom') { var r = cleanRange(alarm.range); return { id: 'q-custom', name: rangeText(r), group: 'quran', custom: true, preset: r }; }
    return SOUNDS.filter(function (s) { return s.id === alarm.sound; })[0] || SOUNDS.filter(function (s) { return s.id === DEF_SOUND; })[0];
  }
  function reciterName(id) { var r = RECITERS.filter(function (x) { return x[0] === Number(id); })[0]; return r ? r[1] : RECITERS[0][1]; }
  function soundLabel(alarm) { var s = soundOf(alarm); return s.preset ? s.name + ' · ' + reciterName(alarm.reciter || 7) : s.name; }
  function timeText(date) { return C.pad(date.getHours()) + ':' + C.pad(date.getMinutes()); }
   
  function shownTime(a) {
    if (!a.prayer) return a.time;
    var at = C.nextRing(a, new Date());
    return at ? timeText(at) : a.time;
  }
  function daysText(days) {
    if (!days || !days.length) return 'مرة واحدة';
    if (days.length === 7) return 'كل يوم';
    return days.slice().sort(function (x, y) { return (x + 1) % 7 - (y + 1) % 7; }).map(function (d) { return d === 1 && lg81() !== 'ar' ? 'إثنين' : DAYS[d]; }).join('، ');  
  }
   
  function lc84(s) { try { return /^\p{Lu}\p{Ll}/u.test(s) ? s.charAt(0).toLocaleLowerCase(lg81()) + s.slice(1) : s; } catch (_) { return s; } }  
  function nextDay84(at, now) {
    var g = lg81(), a = new Date(at.getFullYear(), at.getMonth(), at.getDate()), b = new Date(now.getFullYear(), now.getMonth(), now.getDate()), diff = Math.round((a - b) / 864e5), tpl = trU('أقرب رنين: {d}'), d;
    if (tpl.indexOf('{d}') < 0) return trU('أقرب رنين ' + dayWord(at, now));
    if (diff <= 1) { d = trU(diff === 0 ? 'اليوم' : 'غدًا'); try { d = d.charAt(0).toLocaleLowerCase(g) + d.slice(1); } catch (_) {} }
    else try { d = new Intl.DateTimeFormat(g === 'ku' ? 'ckb' : g === 'pa' ? 'pa-Arab' : g, { weekday: 'long' }).format(at); } catch (_) { d = trU(DAY_NAMES[at.getDay()]); }
    return tpl.replace('{d}', d);
  }
  function dayWord(at, now) {
    var a = new Date(at.getFullYear(), at.getMonth(), at.getDate()), b = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var diff = Math.round((a - b) / 864e5);
    return diff === 0 ? 'اليوم' : diff === 1 ? 'غدًا' : 'يوم ' + DAY_NAMES[at.getDay()];
  }
  function splitClock(d) { var s = C.clock(d), m = /^(.*?)\s?([AP]M)$/.exec(s); return m ? [m[1], m[2]] : [s, '']; }

   
  function upcoming(now) {
    var best = null;
    alarms.forEach(function (a) {
      if (!a.enabled) return;
      var at = C.nextRing(a, now);
      if (at && (!best || at < best.at)) best = { alarm: a, at: at };
    });

    if (snooze && (!best || snooze.at < best.at.getTime())) {
      var s = alarms.filter(function (a) { return a.id === snooze.id; })[0];
      if (s) best = { alarm: s, at: new Date(snooze.at) };
    }
    return best;
  }

   
  function adhanAlarm(prayer) {
    return { id: 'adhan-' + prayer, adhan: prayer, label: 'حان وقت صلاة ' + C.PRAYERS[prayer], mission: 'none', sound: C.prayerSound ? C.prayerSound(prayer)   : (readJSON('jawna-adhan-sound', {}) || {})[prayer] === 'beeps' ? 'beeps' : 'adhan', snooze: 0, ramp: false, days: [0, 1, 2, 3, 4, 5, 6] };
  }

  function nextAdhan(now) {
    var best = null;
    Object.keys(C.PRAYERS).forEach(function (p) {
      if (!adhanOn[p]) return;
      var at = C.nextRing({ prayer: p, offset: 0, days: [] }, now);
      if (at && (!best || at < best.at)) best = { alarm: adhanAlarm(p), at: at };
    });
    return best;
  }

  function render() {
    var list = $('alarms');
    list.textContent = '';
    if (!alarms.length) {
      var empty = el('li', 'j-empty a-empty');
      empty.innerHTML = '<p class="j-empty__text">أضف منبهًا قبل الفجر بساعة، أو عند الثلث الأخير من الليل، يوقظك بتلاوة ولا يتوقف حتى تُكمل آية.</p>';
        try { var lg36 = window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang(), p36 = empty.querySelector('.j-empty__text'); if (lg36 === 'en') { p36.setAttribute('data-no-i18n', ''); p36.textContent = 'Wake up to recitation that stops only when you complete an ayah.'; } else if (lg36 === 'ar') p36.textContent = 'استيقظ على تلاوة لا تتوقف حتى تُكمل آية.'; } catch (e36) {}
      list.appendChild(empty);
    }
    alarms.slice().sort(function (a, b) { return shownTime(a) < shownTime(b) ? -1 : 1; }).forEach(function (a) {
      var li = el('li'), row = el('div', 'j-row a-alarm' + (a.enabled ? '' : ' off'));
      var main = el('button', 'alarm-main'); main.type = 'button';
      var shown = C.clockHM(shownTime(a)), m = /^(.*?)\s?([AP]M)$/.exec(shown);
      var top = el('span', 'alarm-top');
      var tm = el('span', 'alarm-time', m ? m[1] : shown); if (m) tm.appendChild(el('small', '', m[2]));
      top.appendChild(tm);
      if (a.prayer) { var tag = el('span', 'alarm-tag'); tag.innerHTML = icon(a.prayer === 'lastthird' ? 'sparkles' : a.prayer === 'midnight' ? 'moon' : a.prayer); tag.appendChild(document.createTextNode(C.offsetText(a.prayer, a.offset))); top.appendChild(tag); }
      main.appendChild(top);
      main.appendChild(el('span', 'alarm-meta', [a.label, daysText(a.days), MISSION_NAMES[a.mission], soundOf(a).name].filter(Boolean).join(' · ')));  
      main.setAttribute('aria-label', 'تعديل منبه ' + shown + (a.prayer ? '، ' + C.offsetText(a.prayer, a.offset) : ''));
      main.addEventListener('click', function () { openEditor(a); });
      var box = el('input', 'j-switch is-tinted');
      box.type = 'checkbox'; box.setAttribute('role', 'switch'); box.checked = !!a.enabled; box.setAttribute('aria-label', 'تشغيل منبه ' + shown);
      box.addEventListener('change', function () { haptic(); save(alarms.map(function (x) { return x === a ? Object.assign({}, x, {enabled: box.checked}) : x; })); });
      row.appendChild(main); row.appendChild(box);
      li.appendChild(row); list.appendChild(li);
    });
    renderToday();
    renderNext();
  }

   
  var TILES = { fajr: 'indigo', dhuhr: 'yellow', asr: 'gold', maghrib: 'pink', isha: 'purple' };
  function haptic() { if (window.JawnaUI) window.JawnaUI.haptic(); }
  function renderToday() {
    var box = $('today'), noon = new Date(); noon.setHours(12, 0, 0, 0);
    box.textContent = '';
    Object.keys(C.PRAYERS).forEach(function (p) {
      var t = C.prayerTime(p, noon);
      if (!t) return;
      var row = el('label', 'j-row');
      row.innerHTML = '<span class="j-row__icon" style="--c:var(--j-c-' + TILES[p] + ')">' + icon(p) + '</span><span class="j-row__body"><span class="j-row__title"></span></span><bdi dir="ltr" class="p-time__at j-num"></bdi>';
      row.querySelector('.j-row__title').textContent = C.PRAYERS[p];
      row.querySelector('.p-time__at').textContent = C.placeClock ? C.placeClock(t, place) : C.clock(t);
      var sw = el('input', 'j-switch is-tinted'); sw.type = 'checkbox'; sw.setAttribute('role', 'switch'); sw.checked = !!adhanOn[p];
      sw.setAttribute('aria-label', 'الأذان لصلاة ' + C.PRAYERS[p]);
      sw.addEventListener('change', function () {
        var next = Object.assign({}, adhanOn); next[p] = sw.checked;
        if (!writeJSON(ADHAN_KEY, next)) { sw.checked = !!adhanOn[p]; return; }
        adhanOn = next;
        if (adhanOn[p]) unlockAudio();
        haptic(); renderNext(); syncNative();
      });
      row.appendChild(sw);
      box.appendChild(row);
    });
    renderRepeat();
  }

   
  function lg81() { try { return (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang()) || 'ar'; } catch (e) { return 'ar'; } }
  function trU(s) { var g = lg81(); if (g === 'ar' || g === 'en') return s; try { var o = JawnaSettings.t(s); return o || s; } catch (e) { return s; } }
  function stableText(id, value) {
    value = String(value).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
    var S = window.JawnaSettings;
    if (S && S.lang() === 'en' && S.t) value = S.t(value);
    else value = value.replace(/AM\b/g, 'ص').replace(/PM\b/g, 'م');
    var node = $(id); if (node.textContent !== value) node.textContent = value;
  }
  function ringDate(at) {
    var g = lg81();
    return at.toLocaleDateString(g === 'ku' ? 'ckb' : g === 'pa' ? 'pa-Arab' : g,
      { weekday: 'long', day: 'numeric', month: 'short' });
  }
  function renderNext() {
    var now = new Date(), next = upcoming(now);
    stableText('next-time', next ? C.clock(next.at) : lg81() === 'ar' ? 'لا يوجد' : trU('لا يوجد منبه') !== 'لا يوجد منبه' ? trU('لا يوجد منبه') : 'لا يوجد');  
    var what = next ? (next.alarm.label || (next.alarm.prayer ? C.offsetText(next.alarm.prayer, next.alarm.offset) : '')) : '';
    stableText('next-in', next ? trU(C.untilText(next.at - now)) + ' · ' + ringDate(next.at) + (what ? ' · ' + trU(what) : '') : '');  
    stableText('sleep-next', next ? (lg81() === 'ar' || lg81() === 'en' ? 'المنبه ' + C.clock(next.at) + ' · ' + C.untilText(next.at - now) : trU('المنبه') + ' ' + C.clock(next.at) + ' · ' + trU(C.untilText(next.at - now))) : 'لا يوجد منبه مفعّل');
    stableText('sleep-clock', C.clock(now));
  }

   
   
  var form = { anchor: 'fajr', dir: 'at', hours: 0, mins: 0, sound: DEF_SOUND, reciter: 7, range: { surah: 2, from: 255, to: 257 } };

  function fillSelect(select, items) {
    select.textContent = '';
    items.forEach(function (it) { var o = el('option', '', it[1]); o.value = it[0]; select.appendChild(o); });
  }
  function segSet(seg, value) {
    Array.prototype.forEach.call(seg.querySelectorAll('button'), function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-value') === value)); });
    if (seg.jSet) seg.jSet(value);
  }

  function setupEditor() {
    var chips = $('f-days');
    [6, 0, 1, 2, 3, 4, 5].forEach(function (d) { var name = d === 1 && lg81() !== 'ar' ? 'إثنين' : DAYS[d];    
      var b = el('button', '', name); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.dataset.day = d;
      b.setAttribute('aria-label', DAY_NAMES[d]);
      b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); haptic(); prayerHint(); });
      chips.appendChild(b);
    });
     
    var grid = $('f-anchors');
    ANCHOR_TILES.forEach(function (t) {
      var b = el('button', 'a-anchor'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.anchor = t[0];
      b.innerHTML = '<span class="a-anchor__icon" style="--c:var(--j-c-' + t[3] + ')">' + icon(t[2]) + '</span><span class="a-anchor__name"></span>';
      b.querySelector('.a-anchor__name').textContent = t[1];
      b.setAttribute('aria-label', C.ANCHORS[t[0]]);
      b.addEventListener('click', function () { form.anchor = t[0]; haptic(); relRows(); });
      grid.appendChild(b);
    });
     
    var dir = $('f-dir');
    Array.prototype.forEach.call(dir.querySelectorAll('button'), function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-value');
        if (v !== 'at' && !form.hours && !form.mins) form.mins = 15;
        form.dir = v; segSet(dir, v); relRows();
      });
    });
     
    $('f-hours').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      form.hours = Math.max(0, Math.min(4, form.hours + Number(b.dataset.step))); haptic(); relRows();
    });
    $('f-minutes').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var step = Number(b.dataset.step), m = form.mins;
      m = step > 0 ? Math.floor(m / 5) * 5 + 5 : Math.ceil(m / 5) * 5 - 5;
      if (m >= 60) { if (form.hours < 4) { form.hours++; m = 0; } else m = 55; }
      if (m < 0) { if (form.hours > 0) { form.hours--; m = 55; } else m = 0; }
      form.mins = m; haptic(); relRows();
    });
    var mi = $('f-mins');
    mi.addEventListener('input', function () {
      var n = parseInt(C.toLatinDigits(mi.value).replace(/\D/g, ''), 10);
      form.mins = isFinite(n) ? Math.max(0, Math.min(59, n)) : 0; relRows(true);
    });
    mi.addEventListener('focus', function () { mi.value = String(form.mins); try { mi.select(); } catch (e) {} });
    mi.addEventListener('blur', function () { relRows(); });
    mi.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); mi.blur(); } });
     
    var quick = $('f-quick');
    QUICK.forEach(function (q) {
      var b = el('button', 'j-chip', q[1]); b.type = 'button'; b.dataset.mins = q[0]; b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', q[0] === 60 ? q[1] : C.durationText(q[0]));  
      b.addEventListener('click', function () {
        form.hours = Math.floor(q[0] / 60); form.mins = q[0] % 60;
        if (form.dir === 'at') { form.dir = 'before'; segSet($('f-dir'), 'before'); }
        haptic(); relRows();
      });
      quick.appendChild(b);
    });

    $('k-time').addEventListener('click', function () { kindRows(false); });
    $('k-prayer').addEventListener('click', function () { kindRows(true); });
    $('f-mission').addEventListener('change', function () { missionRows(DEFAULT_COUNT[$('f-mission').value]); });

    setupSoundPage();

    $('cancel').addEventListener('click', function () { dropAlarmDraft(); closeEditor(); });
    ['f-label', 'f-time'].forEach(function (id) { ['input', 'change'].forEach(function (ev) { $(id).addEventListener(ev, keepAlarmDraft); }); });
    $('delete').addEventListener('click', function () {
      if (!editing) return;
      var target = editing;
      var go = function () {
         
        if (!$('editor').open) $('editor').showModal();
        if (save(alarms.filter(function (a) { return a.id !== target.id; }), function () {
          if (window.JawnaUI) window.JawnaUI.toast('حُذف المنبه', { icon: 'trash' });
        })) closeEditor();
      };
      if (window.JawnaUI) { stopPlaying(); $('editor').close(); window.JawnaUI.confirm({ title: 'حذف هذا المنبه؟', ok: 'حذف المنبه', destructive: true }).then(function (yes) { if (yes) { editing = target; go(); } else { editing = target; $('editor').showModal();   } }); }
      else if (confirm('حذف هذا المنبه؟')) go();
    });
    $('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var a = formAlarm(), isNew = !editing;
      var next = editing ? alarms.map(function (x) { return x.id === a.id ? a : x; }) : alarms.concat(a);
      if (editing && next.indexOf(a) < 0) return notSaved();
      unlockAudio();
      if (!save(next, function () {
        if (alarms.indexOf(a) < 0 || !a.enabled) return;
        var at = C.nextRing(a, new Date());
        if (window.JawnaUI && at) window.JawnaUI.toast((isNew ? 'سيرن ' : 'حُفظ · يرن ') + C.untilText(at - new Date()), { icon: 'alarm' });
      })) return;
      dropAlarmDraft(); closeEditor();
    });
    $('try').addEventListener('click', function () {
      unlockAudio();
      var a = formAlarm(); a.id = 'test'; a.test = true; a.enabled = true;
      stopPlaying(); closeSoundPage(true); $('editor').close();
      ring(a);
    });
    $('editor').addEventListener('close', function () { stopPlaying(); });
    $('editor').addEventListener('cancel', function (e) { if (!$('sound-page').hidden) { e.preventDefault(); closeSoundPage(); } });
  }

  function kindRows(prayer) {
    $('k-time').setAttribute('aria-checked', prayer ? 'false' : 'true');
    $('k-prayer').setAttribute('aria-checked', prayer ? 'true' : 'false');
    var seg = $('k-time').parentNode; if (seg.jSet) seg.jSet(prayer ? 'prayer' : 'time');
    $('time-row').hidden = prayer;
    $('prayer-row').hidden = !prayer;
    if (prayer) relRows();
  }

  function offsetValue() { var m = form.hours * 60 + form.mins; return form.dir === 'at' || !m ? 0 : (form.dir === 'before' ? -m : m); }

   
  function relRows(keepInput) {
    Array.prototype.forEach.call($('f-anchors').children, function (b) { b.setAttribute('aria-checked', String(b.dataset.anchor === form.anchor)); });
    var open = form.dir !== 'at';
    $('dur-box').classList.toggle('is-open', open);
    $('dur-box').setAttribute('aria-hidden', String(!open));
    Array.prototype.forEach.call($('dur-box').querySelectorAll('button,input'), function (x) { x.tabIndex = open ? 0 : -1; });
    $('hours-out').textContent = ar(form.hours);
    var hb = $('f-hours').querySelectorAll('button'); hb[0].disabled = form.hours <= 0; hb[1].disabled = form.hours >= 4;
    var mb = $('f-minutes').querySelectorAll('button'); mb[0].disabled = !form.hours && !form.mins; mb[1].disabled = form.hours >= 4 && form.mins >= 55;
    if (!keepInput) $('f-mins').value = String(form.mins);  
    var total = form.hours * 60 + form.mins;
    Array.prototype.forEach.call($('f-quick').children, function (b) { b.setAttribute('aria-pressed', String(open && Number(b.dataset.mins) === total)); });
    $('offset-summary').textContent = C.offsetText(form.anchor, offsetValue());
    prayerHint();
  }

  function formDays() {
    var days = [];
    Array.prototype.forEach.call($('f-days').children, function (b) { if (b.getAttribute('aria-pressed') === 'true') days.push(Number(b.dataset.day)); });
    return days;
  }

  function prayerHint() {
    if ($('prayer-row').hidden) return;
    var now = new Date(), at = C.nextRing({ prayer: form.anchor, offset: offsetValue(), days: formDays() }, now);
    if (!at) { $('when-time').textContent = '--:--'; $('when-ampm').textContent = ''; $('prayer-today').textContent = 'تعذّر حساب الوقت لهذا الموقع.'; return; }
    var c = splitClock(at);
    $('when-time').textContent = c[0]; $('when-ampm').textContent = c[1];
    $('prayer-today').textContent = lg81() === 'ar' || lg81() === 'en' ? 'أقرب رنين ' + dayWord(at, now) + ' · ' + C.untilText(at - now) : nextDay84(at, now) + ' · ' + lc84(trU(C.untilText(at - now)));
  }

  function missionRows(count) {
    var m = $('f-mission').value;
    var en74 = false; try { en74 = !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en'); } catch (e) {}
    fillSelect($('f-count'), en74 && m === 'ayah' ? COUNTS.ayah.map(function (c) { return [c[0], c[0] + (c[0] === 1 ? ' ayah' : ' ayahs')]; }) : COUNTS[m]);  
    $('f-count').value = String(count);
    if (!$('f-count').value) $('f-count').value = String(DEFAULT_COUNT[m]);
    $('f-count').disabled = m === 'none';
    $('level-row').hidden = m !== 'math';
    var sr = $('f-snooze') && $('f-snooze').closest('li'); if (sr) sr.hidden = m !== 'none';  
  }

   
  function fajrHourBefore() {
    try { var d = new Date(); d.setDate(d.getDate() + 1); d.setHours(12, 0, 0, 0); var f = C.prayerTime('fajr', d);
      if (f && !isNaN(f)) { var m = f.getHours() * 60 + f.getMinutes() - 60; m = Math.floor(m / 5) * 5; if (m < 0) m += 1440; return (m < 600 ? '0' : '') + Math.floor(m / 60) + ':' + (m % 60 < 10 ? '0' : '') + (m % 60); }
    } catch (e) {}
    return '04:30';
  }
   
  var ADK = 'jawna.alarm.newDraft';
  function alarmDraft() { try { var v = JSON.parse(sessionStorage.getItem(ADK) || 'null'); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } }
  function keepAlarmDraft() { if (editing || !$('editor').open) return; try { sessionStorage.setItem(ADK, JSON.stringify({ label: $('f-label').value, time: $('f-time').value })); } catch (e) {} }
  function dropAlarmDraft() { try { sessionStorage.removeItem(ADK); } catch (e) {} }
  function openEditor(alarm) {
    editing = alarm || null;
    var a = alarm || { time: fajrHourBefore(), days: [], label: '', sound: DEF_SOUND, reciter: 7, mission: 'ayah', count: 3, level: 2, snooze: 0, ramp: true };
    $('editor-title').textContent = alarm ? 'تعديل المنبه' : 'منبه جديد';
    $('f-time').value = a.time || '04:30';
    var off = Math.round(Number(a.offset) || 0), abs = Math.min(C.MAX_OFFSET, Math.abs(off));
    form.anchor = C.ANCHORS[a.prayer] ? a.prayer : 'fajr';
    form.dir = off < 0 ? 'before' : off > 0 ? 'after' : 'at';
    form.hours = Math.min(4, Math.floor(abs / 60)); form.mins = abs - form.hours * 60; if (form.mins > 59) form.mins = 59;
    segSet($('f-dir'), form.dir);
    Array.prototype.forEach.call($('f-days').children, function (b) { b.setAttribute('aria-pressed', (a.days || []).indexOf(Number(b.dataset.day)) !== -1 ? 'true' : 'false'); });
    kindRows(!!a.prayer);
    $('f-label').value = a.label || '';
    if (!alarm) { var dr = alarmDraft(); if (dr) { if (typeof dr.label === 'string') $('f-label').value = dr.label.slice(0, 80); if (/^\d\d:\d\d$/.test(dr.time || '')) $('f-time').value = dr.time; } }
    form.sound = SOUNDS.some(function (s) { return s.id === a.sound; }) ? a.sound : DEF_SOUND;
    form.reciter = RECITERS.some(function (r) { return r[0] === Number(a.reciter); }) ? Number(a.reciter) : 7;
    form.range = cleanRange(a.range || { surah: 2, from: 255, to: 257 });
    $('f-reciter').value = String(form.reciter);
    $('f-mission').value = a.mission || 'ayah'; missionRows(a.count);
    $('f-level').value = String(a.level || 2);
    $('f-snooze').value = String(a.snooze || 0);
    $('f-ramp').checked = a.ramp !== false;
    $('delete').hidden = !alarm;
    closeSoundPage(true);
    soundSummary();
    $('editor').showModal();
      try { if (!(history.state && history.state.aed)) history.pushState({ aed: 1 }, ''); } catch (e) {}
    var body = $('editor').querySelector('.editor__main .editor__body'); if (body) body.scrollTop = 0;
  }

  function closeEditor() { stopPlaying(); closeSoundPage(true); $('editor').close(); editing = null; try { if (history.state && history.state.aed) history.back(); else if (history.state && history.state.jsheet) setTimeout(function () { if (history.state && history.state.aed && !$('editor').open) history.back(); }, 400); } catch (e) {} }
  window.addEventListener('popstate', function () { if (history.state && history.state.aed) return;   if ($('editor').open) { if (!$('sound-page').hidden) { closeSoundPage(); try { history.pushState({ aed: 1 }, ''); } catch (e) {} } else { stopPlaying(); closeSoundPage(true); $('editor').close(); editing = null; } } });

  function formAlarm() {
    var prayer = $('k-prayer').getAttribute('aria-checked') === 'true';
    var a = {
      id: editing ? editing.id : 'a' + Date.now().toString(36),
      time: $('f-time').value || '04:30', days: formDays(), label: $('f-label').value.trim(),
      prayer: prayer ? form.anchor : undefined, offset: prayer ? offsetValue() : undefined,
      sound: form.sound, reciter: form.reciter,
      mission: $('f-mission').value, count: Number($('f-count').value) || 1, level: Number($('f-level').value),
      snooze: Number($('f-snooze').value), ramp: $('f-ramp').checked, enabled: true
    };
    if (form.sound === 'q-custom') a.range = cleanRange(form.range);
    if (prayer) { var at = C.nextRing(a, new Date()); if (at) a.time = timeText(at); }
    return a;
  }

   
  var previewing = null;  

  function soundSummary() {
    var probe = { sound: form.sound, reciter: form.reciter, range: form.range }, s = soundOf(probe);
    $('sound-name').textContent = s.name;
    $('sound-sub').textContent = s.preset ? reciterName(form.reciter) : s.nature ? 'من الطبيعة' : s.id === 'own' ? 'ملفك' : '';
    $('sound-open').setAttribute('aria-label', 'الصوت: ' + soundLabel(probe));
  }

  function soundRow(s, opts) {
    opts = opts || {};
    var li = el('li'), row = el('div', 'j-row a-snd');
    row.dataset.sound = s.id;
    var pick = el('button', 'a-snd__pick'); pick.type = 'button'; pick.setAttribute('role', 'radio');
    pick.innerHTML = (opts.icon ? '<span class="j-row__icon" style="--c:var(--j-c-' + (opts.color || 'teal') + ')">' + opts.icon + '</span>' : '') +
      '<span class="j-row__body"><span class="j-row__title"></span><span class="j-row__sub"></span></span>' + icon('check', 'j-row__check');
    pick.querySelector('.j-row__title').textContent = s.name;
    var sub = pick.querySelector('.j-row__sub'); if (opts.sub || s.sub) sub.textContent = opts.sub || s.sub; else sub.remove();
    pick.addEventListener('click', function () { chooseSound(s.id); if (opts.onPick) opts.onPick(); });
    row.appendChild(pick);
    var play = el('button', 'a-snd__play'); play.type = 'button';
    play.innerHTML = '<span class="a-snd__ring" aria-hidden="true"></span>' + icon('play', 'a-ic-play') + icon('pause', 'a-ic-pause');
    play.setAttribute('aria-label', 'تجربة ' + s.name);
    play.addEventListener('click', function () { togglePreview(s.id, play); });
    row.appendChild(play);
    li.appendChild(row);
    return li;
  }

  function buildSoundLists() {
    var q = $('snd-quran'); q.textContent = '';
    SOUNDS.filter(function (s) { return s.group === 'quran' && !s.custom; }).forEach(function (s) { q.appendChild(soundRow(s)); });
     
    var custom = soundRow(SOUNDS.filter(function (s) { return s.custom; })[0], { sub: rangeText(form.range) });
    custom.classList.add('a-custom');
    var box = el('div', 'a-range');
    box.innerHTML = '<label class="a-range__f a-range__surah"><span>السورة</span><select id="r-surah"></select></label>' +
      '<label class="a-range__f"><span>من الآية</span><select id="r-from"></select></label><label class="a-range__f"><span>إلى الآية</span><select id="r-to"></select></label>';
    custom.appendChild(box);
    q.appendChild(custom);
    var rs = box.querySelector('#r-surah');
    for (var i = 1; i <= 114; i++) { var o = el('option', '', ar(i) + '. ' + surahName(i)); o.value = i; rs.appendChild(o); }
    function fillAyahs() {
      var r = form.range, n = ayahCount(r.surah), rf = box.querySelector('#r-from'), rt = box.querySelector('#r-to'), items = [];
      for (var k = 1; k <= n; k++) items.push([k, ar(k)]);
      fillSelect(rf, items); fillSelect(rt, items.slice(r.from - 1));
      rs.value = String(r.surah); rf.value = String(r.from); rt.value = String(r.to);
      custom.querySelector('.j-row__sub').textContent = rangeText(r);
    }
    rs.addEventListener('change', function () { var s = Number(rs.value); form.range = cleanRange({ surah: s, from: 1, to: Math.min(ayahCount(s), 5) }); fillAyahs(); chooseSound('q-custom'); });
    box.querySelector('#r-from').addEventListener('change', function (e) { var f = Number(e.target.value); form.range = cleanRange({ surah: form.range.surah, from: f, to: Math.max(f, form.range.to) }); fillAyahs(); chooseSound('q-custom'); });
    box.querySelector('#r-to').addEventListener('change', function (e) { form.range = cleanRange({ surah: form.range.surah, from: form.range.from, to: Number(e.target.value) }); fillAyahs(); chooseSound('q-custom'); });
    buildSoundLists.fillAyahs = fillAyahs;
    fillAyahs();

    var ad = $('snd-adhan'); ad.textContent = '';
    var showAdhan = adhanReady || form.sound === 'adhan';
    $('adhan-sec').hidden = !showAdhan;
    if (showAdhan) ad.appendChild(soundRow(SOUNDS[0], { sub: adhanReady ? 'تسجيل الأذان' : 'لم يُضف التسجيل بعد، فيرن بتنبيه بسيط' }));

    var na = $('snd-nature'); na.textContent = '';
    var colors = { rain: 'blue', window: 'indigo', waves: 'teal', stream: 'emerald', wind: 'gray', birds: 'orange', thunder_rain: 'indigo', roof_rain: 'blue', crickets: 'purple', forest: 'emerald', cave: 'teal', fire: 'orange' };
    SOUNDS.filter(function (s) { return s.nature; }).forEach(function (s) { na.appendChild(soundRow(s, { icon: natureIcon(s.id), color: colors[s.id] })); });
    if (form.sound === 'beeps' || !HAS_AUDIO) na.appendChild(soundRow(SOUNDS.filter(function (s) { return s.id === 'beeps'; })[0], { icon: icon('bell'), color: 'gray' }));

    var own = $('snd-own'); own.textContent = '';
    var ownRow = soundRow(SOUNDS.filter(function (s) { return s.id === 'own'; })[0], { icon: icon('doc'), color: 'gray', sub: 'اختر ملفًا صوتيًا', onPick: function () { getOwnSound().then(function (f) { if (!f) $('f-own').click(); }); } });
    var change = el('button', 'j-btn j-btn--ghost j-btn--sm a-own-pick', 'اختيار'); change.type = 'button';
    change.addEventListener('click', function () { $('f-own').click(); });
    ownRow.firstChild.insertBefore(change, ownRow.firstChild.lastChild);
    own.appendChild(ownRow);
    getOwnSound().then(function (f) { var sub = ownRow.querySelector('.j-row__sub'); if (sub) sub.textContent = f ? (f.name || 'ملف محفوظ') : 'اختر ملفًا صوتيًا'; change.textContent = f ? 'تغيير' : 'اختيار'; });
    markSound();
  }

  function markSound() {
    Array.prototype.forEach.call(document.querySelectorAll('#sound-page .a-snd'), function (r) {
      var on = r.dataset.sound === form.sound;
      r.setAttribute('aria-checked', String(on));
      r.querySelector('.a-snd__pick').setAttribute('aria-checked', String(on));
    });
    var c = document.querySelector('#sound-page .a-custom'); if (c) c.classList.toggle('is-open', form.sound === 'q-custom');
  }

  function chooseSound(id) {
    form.sound = id; haptic(); markSound(); soundSummary();
  }

  function setupSoundPage() {
    fillSelect($('f-reciter'), RECITERS);
    $('f-reciter').addEventListener('change', function () {
      form.reciter = Number($('f-reciter').value); soundSummary();
      if (previewing && /^q-/.test(previewing.id)) { var p = previewing; stopPlaying(); togglePreview(p.id, p.btn); }
    });
    $('sound-open').addEventListener('click', openSoundPage);
    $('sound-back').addEventListener('click', function () { closeSoundPage(); });
    $('f-own').addEventListener('change', function () {
      var file = $('f-own').files[0];
      if (!file) return;
      putOwnSound(file).then(function () { chooseSound('own'); buildSoundLists(); }, function () { if (window.JawnaUI) window.JawnaUI.toast('تعذّر حفظ الملف', { icon: 'warning' }); });
    });
  }

  function openSoundPage() {
    buildSoundLists();
    var page = $('sound-page');
    page.hidden = false;
    $('editor').classList.add('is-pushed');
    requestAnimationFrame(function () { requestAnimationFrame(function () { page.classList.add('is-on'); }); });
    var sel = page.querySelector('.a-snd[aria-checked="true"]');
    var body = page.querySelector('.editor__body');
    body.scrollTop = 0;
    if (sel) setTimeout(function () { var r = sel.getBoundingClientRect(), b = body.getBoundingClientRect(); if (r.bottom > b.bottom - 20) body.scrollTop += r.top - b.top - 120; }, 30);
    setTimeout(function () { try { body.focus({ preventScroll: true }); } catch (e) {} }, 60);
    prewarm(form.sound);
  }

  function closeSoundPage(instant) {
    var page = $('sound-page');
    if (page.hidden) return;
    if (previewing) stopPlaying();
    page.classList.remove('is-on');
    $('editor').classList.remove('is-pushed');
    var done = function () { page.hidden = true; };
    if (instant || matchMedia("(width < 0px)").matches) done(); else setTimeout(done, 380);
    soundSummary();
    if (!instant) try { $('sound-open').focus({ preventScroll: true }); } catch (e) {}
  }

  function togglePreview(id, btn) {
    var same = previewing && previewing.id === id;
    stopPlaying();
    if (same) return;
    unlockAudio();
    var probe = { sound: id, reciter: form.reciter, range: form.range, ramp: false }, me = { id: id, btn: btn };
    play(probe, true, function (state) {
      btn.classList.toggle('is-loading', state === 'loading');
      btn.classList.toggle('is-playing', state === 'playing');
      btn.setAttribute('aria-label', (state === 'stopped' ? 'تجربة ' : 'إيقاف ') + soundOf(probe).name);
      if (state === 'stopped' && previewing === me) previewing = null;
    });
    previewing = me;
  }

   
  function db() {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open('jawna-alarm', 1);
      req.onupgradeneeded = function () { req.result.createObjectStore('sounds'); };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }
  function putOwnSound(file) {
    return db().then(function (d) {
      return new Promise(function (resolve, reject) {
        var tx = d.transaction('sounds', 'readwrite');
        tx.objectStore('sounds').put(file, 'own');
        tx.oncomplete = resolve; tx.onabort = tx.onerror = function () { reject(tx.error); };
      });
    });
  }
  function getOwnSound() {
    return db().then(function (d) {
      return new Promise(function (resolve) {
        var req = d.transaction('sounds').objectStore('sounds').get('own');
        req.onsuccess = function () { resolve(req.result || null); };
        req.onerror = function () { resolve(null); };
      });
    }).catch(function () { return null; });
  }

   
  var ctx = null, audioEl = new Audio(), natureCache = {};
  audioEl.preload = 'auto';
  function ensureCtx() {
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch (e) { return null; }
  }

   
  function unlockAudio() {
    ensureCtx();
     
  }

  function silentWav() {
    var b = new Uint8Array(46); var v = new DataView(b.buffer);
    [82, 73, 70, 70].forEach(function (c, i) { b[i] = c; }); v.setUint32(4, 38, true);
    [87, 65, 86, 69, 102, 109, 116, 32].forEach(function (c, i) { b[8 + i] = c; });
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true);
    v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    [100, 97, 116, 97].forEach(function (c, i) { b[36 + i] = c; }); v.setUint32(40, 2, true);
    return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
  }

   
  function natureBuffer(kind) {
    if (!SND || !ensureCtx()) return null;
    if (!natureCache[kind]) natureCache[kind] = SND.toAudioBuffer(ctx, SND.render(kind, { seconds: 6, sampleRate: 24000 }));
    return natureCache[kind];
  }
   
  function prewarm(id) {
    if (!SND || !SOUNDS.some(function (s) { return s.nature && s.id === id; }) || natureCache[id] || !ctx) return;
    (window.requestIdleCallback || setTimeout)(function () { try { natureBuffer(id); } catch (e) {} });
  }

   
  var RAMP_MS = 30000;
  function volumeAt(alarm, ms, preview) {
    if (preview) return 0.7;
    if (alarm.ramp === false) return 1;
    var k = Math.min(1, ms / RAMP_MS);
    return 0.4 + 0.6 * k * k;
  }

   
  function play(alarm, preview, onState) {
    stopPlaying();
    var started = Date.now(), stopped = false, timers = [], cleanups = [];
    var sound = soundOf(alarm);
    function state(s) { if (onState && !stopped) onState(s); }
    function stop() {
      if (stopped) return; stopped = true;
      timers.forEach(clearInterval); cleanups.forEach(function (f) { try { f(); } catch (e) {} });
      audioEl.pause(); audioEl.removeAttribute("src"); audioEl.load(); audioEl.onended = audioEl.ontimeupdate = audioEl.onerror = audioEl.onplaying = null;
      if (onState) onState('stopped');
    }
    stopSound = stop;
    if (window.FawzAudioFocus) window.FawzAudioFocus.acquire(audioEl, stopPlaying);
    if (preview) timers.push(setTimeout(stopPlaying, sound.preset || sound.nature ? 30000 : 15000));
    state('loading');

    function seekTo(t) {
      var go = function () { try { audioEl.currentTime = t || 0; } catch (e) {} };
      if (audioEl.readyState >= 1) go(); else { audioEl.addEventListener('loadedmetadata', go, { once: true }); cleanups.push(function(){audioEl.removeEventListener('loadedmetadata',go);}); }
    }
    function fallback() {
      if (stopped || audioEl.onerror === null) return;
      audioEl.onerror = audioEl.ontimeupdate = audioEl.onended = null; audioEl.pause(); beeps();
    }
     
    function element(segs, once) {
      var i = 0;
      function start(k) {
        i = k; var s = segs[k];
        if (audioEl.getAttribute('src') !== s.src) audioEl.src = s.src;
        audioEl.loop = segs.length === 1 && s.to == null && !once;
        seekTo(s.from);
        var p = audioEl.play(); if (p && p.catch) p.catch(fallback);
      }
      function next() {
        if (stopped) return;
        if (once) { stopPlaying(); return; }
        if (segs.length === 1) { seekTo(segs[0].from); var p = audioEl.play(); if (p && p.catch) p.catch(fallback); } else start((i + 1) % segs.length);
      }
      audioEl.volume = volumeAt(alarm, 0, preview);
      audioEl.ontimeupdate = function () {
        var s = segs[i];
        if (s.to != null && audioEl.currentTime >= s.to) next();
        audioEl.volume = volumeAt(alarm, Date.now() - started, preview);
      };
      audioEl.onended = next;
      audioEl.onplaying = function () { state('playing'); };
      audioEl.onerror = fallback;
      start(0);
    }

    function beeps() {
       
      if (!ensureCtx()) return;
      var master = ctx.createGain(); master.gain.value = volumeAt(alarm, 0, preview); master.connect(ctx.destination);
      timers.push(setInterval(function () { master.gain.value = volumeAt(alarm, Date.now() - started, preview); }, 500));
      cleanups.push(function () { master.disconnect(); });
      var beep = function () {
        for (var n = 0; n < 4; n++) {
          var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + n * 0.18;
          o.type = 'sine'; o.frequency.value = 880;
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5, t + 0.02); g.gain.setValueAtTime(0.5, t + 0.1); g.gain.linearRampToValueAtTime(0, t + 0.12);
          o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.14);
        }
      };
      beep(); timers.push(setInterval(beep, 1400));
      state('playing');
    }

    function nature(kind) {
      var buf = null;
      try { buf = natureBuffer(kind); } catch (e) {}
      if (!buf) return beeps();
      var src = ctx.createBufferSource(), g = ctx.createGain(), now = ctx.currentTime;
      src.buffer = buf; src.loop = true;
      if (preview) { g.gain.setValueAtTime(0.75, now); }
      else if (alarm.ramp !== false) { g.gain.setValueAtTime(0.4, now); g.gain.linearRampToValueAtTime(0.65, now + RAMP_MS / 2000); g.gain.linearRampToValueAtTime(1, now + RAMP_MS / 1000); }
      else g.gain.setValueAtTime(1, now);
      src.connect(g); g.connect(ctx.destination);
      src.start(now, Math.random() * buf.duration * 0.5);
      state('playing');
      cleanups.push(function () {
        var t = ctx.currentTime;
        try { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0, t); src.stop(t); } catch (e) { try { src.stop(); } catch (e2) {} }
        setTimeout(function () { g.disconnect(); }, 400);
      });
    }

    if (sound.preset) {
      var who = alarm.reciter || 7, parts = C.quranParts(sound.preset);
      var base = function (p) { return '/quran/audio/' + who + '/' + ('00' + p.surah).slice(-3); };
      Promise.all(parts.map(function (p) {
        return fetch(base(p) + '.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
      })).then(function (infos) {
        if (stopped) return;
        element(parts.map(function (p, k) {
          var t = infos[k].timings || [], a = t[p.from - 1], b = t[p.to - 1];
          return { src: base(p) + '.mp3', from: a ? a[0] / 1000 : 0, to: b ? b[1] / 1000 : null };
        }));
      }).catch(function () { if (!stopped) beeps(); });
    } else if (sound.id === 'adhan') {
      if (adhanReady && adhanSource) { var A = window.JawnaAdhan, v = A && A.selected(), opts = A && A.get(); element([{ src: v ? v.src : adhanSource, from: 0, to: opts && opts.length === 'short' ? v.short : null }], !!alarm.adhan); }
      else beeps();
    } else if (sound.id === 'own') {
      getOwnSound().then(function (file) {
        if (stopped) return;
        if (!file) return beeps();
        var url = URL.createObjectURL(file); cleanups.push(function () { URL.revokeObjectURL(url); });
        element([{ src: url, from: 0, to: null }]);
      });
    } else if (sound.nature) nature(sound.id);
    else beeps();
  }

  function stopPlaying() {
    if (stopSound) { var s = stopSound; stopSound = null; s(); }
    previewing = null;
    if (window.FawzAudioFocus) window.FawzAudioFocus.release(audioEl);
  }
  window.addEventListener('pagehide', stopPlaying);
  document.addEventListener('visibilitychange',function(){if(document.hidden && previewing)stopPlaying();});

  var stopAdhanFeedback = null;
   
  function ring(alarm) {
    if (ringing) return;
    ringing = { alarm: alarm, snoozes: snooze && snooze.id === alarm.id ? snooze.count : 0 };
    if (!alarm.test) clearSnooze();
    if (window.FawzAudioFocus) window.FawzAudioFocus.stop();
    stopPlaying();
    if (window.JawnaAdhan) window.JawnaAdhan.stopPreview();
    if (!native || alarm.test) play(alarm, false);
    if (alarm.sound === 'adhan' && window.JawnaAdhan) stopAdhanFeedback = window.JawnaAdhan.startFeedback();
    if (!alarm.test && !(alarm.days && alarm.days.length)) { alarm.enabled = false; writeJSON(KEY, alarms); render(); }
    $('ring-time').textContent = C.clock(new Date());
    $('ring-label').textContent = alarm.label || (alarm.prayer ? C.offsetText(alarm.prayer, alarm.offset) : 'حان وقت الاستيقاظ');
    $('ring-sound').textContent = alarm.adhan ? '' : soundLabel(alarm);
    if (alarm.adhan) window.removeEventListener('beforeunload', guard);
    document.body.classList.add('mission-active');
    document.querySelectorAll('dialog[open]').forEach(function(d){d.close();});
    $('ring').hidden = false; $('sleep-screen').hidden = true;
    $('ring').focus();
    updateRetry();
    if (!alarm.adhan) window.addEventListener('beforeunload', guard);
    var left = 3 - ringing.snoozes, sn = $('snooze');
    sn.hidden = C.loudOn(alarm) || !(alarm.snooze > 0 && left > 0) || !!alarm.test;
    sn.textContent = lg81() === 'ar' ? 'غفوة ' + ar(alarm.snooze) + ' دقائق (باقي ' + ar(left) + ')' : (function () { var k = 'غفوة {n} د (باقي {left})', v = trU(k); if (lg81() === 'en' || v === k) v = 'Snooze {n} min ({left} left)'; return v.replace('{n}', alarm.snooze).replace('{left}', left); })();   sn.setAttribute('data-no-i18n', '');
    runMission(alarm, finish);
    if (alarm.adhan && alarm.sound !== 'adhan') setTimeout(function () { if (ringing && ringing.alarm === alarm) stopPlaying(); }, 30000);  
  }
   
  function gentleNote(alarm) {
    try { if (navigator.vibrate) navigator.vibrate([300, 150, 300]); } catch (e) {}
    if (window.JawnaUI && window.JawnaUI.toast) window.JawnaUI.toast(alarm.label || 'حان وقت الصلاة', { icon: 'bell' });
    if (!ensureCtx()) return;
    [523.25, 659.25, 783.99, 1046.5].forEach(function (f, k) {
      var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + k * 0.22;
      o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.35, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 1.7);
    });
  }

   
  function quietNote(alarm) {
    var en = false; try { en = !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en'); } catch (e) {}
    if (window.JawnaUI && window.JawnaUI.toast) window.JawnaUI.toast((en ? 'Silent: ' : 'تنبيه صامت: ') + (alarm.label || (en ? 'prayer time' : 'حان وقت الصلاة')), { icon: 'bell-slash' });
  }
  function guard(e) { e.preventDefault(); e.returnValue = ''; }

  function endRing() {
    stopPlaying();
    if (stopAdhanFeedback) { stopAdhanFeedback(); stopAdhanFeedback = null; }
    window.removeEventListener('beforeunload', guard);
    document.body.classList.remove('mission-active');
    $('ring').hidden = true; $('mission').textContent = '';
    var a = ringing.alarm; ringing = null;
    return a;
  }

  var backToEditor = false;
  var finishing=false;
  function finish() {
    if(finishing||!ringing)return;
    var alarm=ringing.alarm;
    if(native&&!alarm.test){
      finishing=true;
      Promise.resolve().then(function () { return native.stopRinging({id:alarm.id,missionDone:true}); }).then(function (r) {
        if (refused(r) || r && r.stopped === false) throw Error('stop');
        finishing=false; completeFinish();
      }).catch(function(){
        finishing=false;
        if(window.JawnaUI)JawnaUI.toast(notifEn()?'Could not confirm alarm cancellation. Try again.':'تعذّر تأكيد إلغاء المنبه. حاول مجددًا.');
        var retry=el('button','primary go',notifEn()?'Try again':'حاول مجددًا');retry.type='button';retry.onclick=finish;$('mission').appendChild(retry);
      });return;
    }
    completeFinish();
  }
  function completeFinish() {
    if(!ringing)return;
    var a = endRing();
      if(!a.test&&window.JawnaXSync&&JawnaXSync.enabled())JawnaXSync.ack('alarm.'+a.id+'.'+JawnaXSync.day());
    if (a.adhan) {  
      if (window.JawnaUI && window.JawnaUI.toast) window.JawnaUI.toast(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en' ? 'Adhan stopped' : 'تم إيقاف الأذان', { icon: 'bell-slash' });
      render(); prayerHome(700); return;
    }
    $('after-title').textContent = a.adhan ? 'دعاء بعد الأذان' : 'صباح الخير';
    $('after-dua').textContent = a.adhan ? ADHAN_DUA : C.WAKE_DUA;
    backToEditor = !!a.test;
    $('after').hidden = false;
    render();
  }

  function doSnooze() {
    if (finishing || !ringing) return;
    var count = ringing.snoozes + 1, a = ringing.alarm, previous = snooze;
    var next = { id: a.id, at: Date.now() + a.snooze * 60000, count: count };
    if (!writeJSON(SNOOZE_KEY, next)) return;
    function complete() {
      finishing = false;
      if (!ringing || ringing.alarm !== a) return;
      snooze = next; endRing(); render();
      if (document.body.dataset.sleeping) $('sleep-screen').hidden = false;
    }
    if (!native) return complete();
    function failed() {
      finishing = false;
      var stored = readJSON(SNOOZE_KEY, null);
      if (stored && stored.id === next.id && stored.at === next.at) {
        if (previous && previous.id !== a.id) writeJSON(SNOOZE_KEY, previous);
        else clearSnooze();
      }
      scheduleError();
    }
    finishing = true;
    Promise.resolve().then(function () { return native.snooze({ id: a.id, minutes: a.snooze }); })
      .then(function (r) { if (refused(r) || (r && r.snoozed === false)) failed(); else complete(); }, failed);
  }

  function clearSnooze() { snooze = null; try { localStorage.removeItem(SNOOZE_KEY); } catch (e) {} }

   
  var quranData = null;
  function loadQuran() {
    if (!quranData) quranData = fetch('/islam/quran-data/reader-v1.json?v=7f30c647331a61100ebf24a80507dc0fcdd9f2df97f1312b5b2dfcb982a7f326').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(function () { return fetch('/quran/data/quran.json?v=7bc5e61b5199').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); });  
    quranData.catch(function () { quranData = null; });
    return quranData;
  }

  function runMission(alarm, done) {
    var box = $('mission'), total = alarm.count || 1, step = 0, type = alarm.mission;
    function header(title) {
      box.textContent = '';
      box.appendChild(el('h2', '', title));
      if (type !== 'none' && type !== 'shake') box.appendChild(el('p', 'step', ar(step + 1) + ' من ' + ar(total)));
    }
    function next() { step++; if (step >= total) done(); else show(); }
    function wrongLine() { var w = el('p', 'wrong'); w.setAttribute('role', 'status'); box.appendChild(w); return w; }

    function show() {
      if (type === 'none') {
        header(alarm.adhan ? 'الله أكبر' : 'أوقف المنبه');
        var b = el('button', 'primary go', alarm.adhan ? 'إيقاف الأذان' : 'إيقاف'); b.type = 'button'; b.addEventListener('click', done); box.appendChild(b);
      } else if (type === 'math') showMath();
      else if (type === 'dua') showDua();
      else if (type === 'ayah') {
        header('أكمل الآية'); box.appendChild(el('p', 'step', '...'));
        loadQuran().then(showAyah, function () { type = 'math'; showMath('تعذر تحميل المصحف، فهذه مسألة حساب بدلًا منه.'); });
      } else if (type === 'shake') showShake();
    }

    function showMath(note) {
      header('حل المسألة');
      if (note) box.appendChild(el('p', 'step', note));
      var q = C.mathProblem(alarm.level || 2);
      box.appendChild(el('p', 'problem', q.text + ' = ?'));
      var input = el('input'); input.inputMode = 'numeric'; input.autocomplete = 'off'; input.setAttribute('aria-label', 'الجواب');
      var go = el('button', 'primary go', 'تحقق'); go.type = 'button';
      box.appendChild(input); box.appendChild(go);
      var w = wrongLine();
      var check = function () { if (C.checkNumber(input.value, q.answer)) next(); else { w.textContent = 'خطأ، حاول مرة أخرى'; input.select(); } };
      go.addEventListener('click', check);
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
      input.focus();
    }

    function showAyah(quran) {
      var q = C.ayahQuestion(quran);
      if (!q) { type = 'math'; return showMath(); }
      header('اختر الكلمة الناقصة');
      var v = el('p', 'verse'); v.appendChild(document.createTextNode(q.before + ' ')); v.appendChild(el('span', 'gap', ' ')); v.appendChild(document.createTextNode(' ' + q.after));
      box.appendChild(v);
      box.appendChild(el('p', 'verse-ref', 'سورة ' + q.surahName + ' · الآية ' + ar(q.ayah)));
      var grid = el('div', 'choices'), w;
      q.choices.forEach(function (c) {
        var b = el('button', '', c); b.type = 'button';
        b.addEventListener('click', function () {
          if (c === q.answer) next();
          else { w.textContent = 'ليست هي، هذه آية أخرى'; setTimeout(function () { loadQuran().then(showAyah); }, 900); }
        });
        grid.appendChild(b);
      });
      box.appendChild(grid); w = wrongLine();
    }

    function showDua() {
      header('اكتب دعاء الاستيقاظ');
      box.appendChild(el('p', 'verse', C.WAKE_DUA));
      var t = el('textarea'); t.setAttribute('aria-label', 'اكتب الدعاء'); t.autocomplete = 'off'; t.spellcheck = false;
      var bar = el('div', 'bar'), fill = el('i'); bar.appendChild(fill);
      box.appendChild(t); box.appendChild(bar);
      t.addEventListener('input', function () {
        fill.style.width = Math.round(C.duaProgress(t.value) * 100) + '%';
        if (C.checkDua(t.value)) next();
      });
      t.focus();
    }

    function showShake() {
      header('هزّ الجوال');
      var n = el('p', 'big-count', ar(total)); box.appendChild(n);
      var go = el('button', 'primary go', 'ابدأ'); go.type = 'button'; box.appendChild(go);
      var w = wrongLine();
      go.addEventListener('click', function () {
        var ask = window.DeviceMotionEvent && DeviceMotionEvent.requestPermission ? DeviceMotionEvent.requestPermission() : Promise.resolve('granted');
        ask.then(function (state) {
          if (state !== 'granted') throw new Error('denied');
          go.hidden = true;
          var counter = C.shakeCounter(12), seen = false;
          var onMotion = function (e) {
            var a = e.accelerationIncludingGravity; if (!a || a.x == null) return;
            seen = true;
            var c = counter(a.x, a.y, a.z, Date.now());
            n.textContent = ar(Math.max(0, total - c));
            if (c >= total) { window.removeEventListener('devicemotion', onMotion); done(); }
          };
          window.addEventListener('devicemotion', onMotion);
          setTimeout(function () {
            if (seen || !ringing) return;
            window.removeEventListener('devicemotion', onMotion);
            type = 'math'; total = 3; step = 0; showMath('هذا الجهاز لا يدعم الهز، فهذه مسائل حساب بدلًا منه.');
          }, 3000);
        }).catch(function () { w.textContent = 'لم يُسمح بالحركة'; type = 'math'; total = 3; step = 0; setTimeout(function () { showMath('لم يُسمح بالحركة، فهذه مسائل حساب بدلًا منه.'); }, 1200); });
      });
    }

    show();
  }

   
  var wakeLock = null;
  function lockScreen() {
    if (!navigator.wakeLock || !document.body.dataset.sleeping) return;
    navigator.wakeLock.request('screen').then(function (l) { wakeLock = l; }, function () {});
  }
  function startSleep() {
    unlockAudio();
    document.body.dataset.sleeping = '1';
    $('sleep-screen').hidden = false;
    lockScreen();
    var full = document.documentElement.requestFullscreen; if (full) full.call(document.documentElement).catch(function () {});
    alarms.forEach(function (a) { if (a.enabled) prewarm(a.sound); });
  }
  function endSleep() {
    delete document.body.dataset.sleeping;
    $('sleep-screen').hidden = true;
    if (wakeLock) { wakeLock.release().catch(function () {}); wakeLock = null; }
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
  }

   
  function tick() {
    var now = Date.now();
    if (!ringing && !native) {
      if (snooze && snooze.at <= now) {
        var s = alarms.filter(function (a) { return a.id === snooze.id; })[0];
        if (s) ring(s); else clearSnooze();
      } else {
        var since = new Date(Math.max(lastTick, now - 5 * 60000) - 1);
        var due = alarms.filter(function (a) {
          if (!a.enabled) return false;
          var at = C.nextRing(a, since);
          return at && at.getTime() <= now;
        })[0];
        var adhan = nextAdhan(since);
        if (due) ring(due);
        else if (adhan && adhan.at.getTime() <= now) { if (C.quietAt && C.quietAt(adhan.at.getTime())) quietNote(adhan.alarm); else if (adhan.alarm.sound === 'note') gentleNote(adhan.alarm); else ring(adhan.alarm); }    
      }
    }
    lastTick = now;
    renderNext();
  }

   
   
   
   
   
  function notifEn() { var S = window.JawnaSettings; try { return !!(S && S.lang && S.lang() === 'en'); } catch (e) { return false; } }
  var PRAYER_EN = { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };
  function adhanBody(p, at) {
    var en = notifEn(), t = C.placeClock ? C.placeClock(at, place) : C.clock(at);
    if (!en) t = String(t).replace(/\s?AM$/, ' ص').replace(/\s?PM$/, ' م');
    var name = String(C.placeName ? C.placeName(place || { isDefault: true }) : '').replace(/\s*\([^)]*\)/g, '').trim();
    if (en && (!place || place.isDefault)) name = 'UAE'; else if (en && window.JawnaSettings && JawnaSettings.t) name = JawnaSettings.t(name);  
    return (en ? PRAYER_EN[p] : C.PRAYERS[p]) + ' ' + t + (name ? ' · ' + name : '');
  }
  function adhanExtras(o, p, at) {
    var times = [at.getTime()], bodies = [adhanBody(p, at)], from = at;
    for (var i = 1, pn = C.adhanDays ? C.adhanDays(adhanRepeat) : (adhanRepeat.on ? 1 : 2); i < pn; i++) {  
      var n = C.nextRing({ prayer: p, offset: 0, days: [] }, new Date(from.getTime() + 60000));
      if (!n) break;
      times.push(n.getTime()); bodies.push(adhanBody(p, n)); from = n;
    }
    o.upcoming = times; o.bodies = bodies; o.body = bodies[0];
    if (notifEn()) o.title = 'Time for ' + PRAYER_EN[p] + ' prayer';
    if (adhanRepeat.on) o.repeat = { every: adhanRepeat.every, times: adhanRepeat.times };
  }
  function renderRepeat() {
    if (!native) return;
    var today = $('today'), box = document.getElementById('adhan-repeat'), en = notifEn();
    function L(a, e) { return en ? e : a; }
    if (!today) return;
    if (!box) { box = el('ul', 'j-list'); box.id = 'adhan-repeat'; box.style.marginTop = '12px'; today.parentNode.insertBefore(box, today.nextSibling); }
    box.textContent = '';
    var li = el('li'), row = el('label', 'j-row'), body = el('span', 'j-row__body');
    body.appendChild(el('span', 'j-row__title', L('تكرار التنبيه حتى أفتحه', 'Repeat until I open it')));
    var sub = el('span', 'j-row__subtitle', L('بدونه: تنبيه واحد لكل صلاة', 'Off: one notice per prayer')); sub.style.cssText = 'display:block;font-size:13px;color:var(--j-label-secondary,#8e8e93)'; body.appendChild(sub);
    row.appendChild(body);
    var sw = el('input', 'j-switch is-tinted'); sw.type = 'checkbox'; sw.setAttribute('role', 'switch'); sw.checked = adhanRepeat.on;
    row.appendChild(sw); li.appendChild(row); box.appendChild(li);
    function save() {
      if (writeJSON(REPEAT_KEY, adhanRepeat)) { haptic(); syncNative(); }
      else adhanRepeat = readJSON(REPEAT_KEY, {on:false, every:10, times:3});
      renderRepeat();
    }
    sw.addEventListener('change', function () { adhanRepeat.on = sw.checked; save(); });
    if (!adhanRepeat.on) return;
    function pick(title, key, opts, label) {
      var li2 = el('li'), r = el('label', 'j-row'), b = el('span', 'j-row__body'); b.appendChild(el('span', 'j-row__title', title)); r.appendChild(b);
      var sel = el('select', 'j-row__value'); sel.style.cssText = 'border:0;background:transparent;color:var(--j-tint,#0d4a37);font:inherit;-webkit-appearance:none;appearance:none;padding:4px 0';
      opts.forEach(function (v) { var op = el('option', '', label(v)); op.value = v; if (v === adhanRepeat[key]) op.selected = true; sel.appendChild(op); });
      sel.addEventListener('change', function () { adhanRepeat[key] = +sel.value; save(); });
      r.appendChild(sel); li2.appendChild(r); box.appendChild(li2);
    }
    pick(L('كل', 'Every'), 'every', [5, 10, 15], function (v) { return en ? v + ' min' : v + ' دقائق'; });
    pick(L('عدد المرات', 'Times'), 'times', [2, 3, 5], function (v) { return en ? v + ' times' : v + ' مرات'; });
  }
   
  var permissionAutoShown = false, permissionBusy = false;
  function alarmEnglish() { try { return !!(window.JawnaSettings && JawnaSettings.lang() === 'en'); } catch (e) { return false; } }
  function checkFullScreen(force) {
    if (!native || !window.Capacitor || !Capacitor.getPlatform || Capacitor.getPlatform() !== 'android' || typeof native.permissionsStatus !== 'function') return;
    Promise.resolve().then(function () { return native.permissionsStatus(); }).then(function (r) {
      if (!r || typeof r.sdk !== 'number') return;
      var en = alarmEnglish(), rows = [
        ['notifications', 33, en ? 'Notifications' : 'الإشعارات'],
        ['exact', 31, en ? 'Exact alarms' : 'المنبهات الدقيقة'],
        ['fullScreen', 34, en ? 'Full-screen alarms' : 'الظهور بملء الشاشة'],
        ['battery', 23, en ? 'Ignore battery optimization' : 'تجاهل توفير البطارية']
      ].filter(function (x) { return r.sdk >= x[1]; });
      var needed = rows.some(function (x) { return r[x[0]] === false; });
      var banner = $('alarm-permission-banner'), sheet = $('alarm-permission-sheet');
      if (!needed) { if (banner) banner.remove(); if (sheet) { sheet.close(); sheet.remove(); } return; }
      if (!banner) {
        banner = el('button', 'j-list', en ? 'Set up call-like alarms' : 'تفعيل المنبّه مثل المكالمة'); banner.id = 'alarm-permission-banner'; banner.type = 'button';
        banner.style.cssText = 'padding:16px;margin:12px 0;width:100%;color:var(--j-tint,#0d4a37)';
        banner.addEventListener('click', function () { checkFullScreen(true); });
        var note = $('web-note'); note.parentNode.insertBefore(banner, note);
      }
      if (!sheet) {
        sheet = el('dialog'); sheet.id = 'alarm-permission-sheet';
        sheet.style.cssText = 'border:1px solid #b59b60;border-radius:24px;padding:24px;width:min(92vw,440px);max-height:85dvh;overflow:auto;background:#0d1b2a;color:#f5f4ee;box-sizing:border-box';
        document.body.appendChild(sheet);
      }
      var wasOpen = sheet.open; sheet.textContent = ''; sheet.dir = en ? 'ltr' : 'rtl';
      var heading = el('h2', '', en ? 'Let your alarm ring like a call' : 'ليعمل المنبه مثل المكالمة'); heading.id = 'alarm-permission-title';
      sheet.setAttribute('aria-labelledby', heading.id); sheet.appendChild(heading);
      rows.forEach(function (x) {
        var row = el('div'); row.style.cssText = 'display:flex;align-items:center;gap:12px;justify-content:space-between;padding:16px 0;border-bottom:1px solid #ffffff22';
        row.appendChild(el('span', '', x[2]));
        if (r[x[0]]) row.appendChild(el('span', '', '✓'));
        else {
          var b = el('button', '', en ? 'Enable' : 'تفعيل'); b.type = 'button';
          b.style.cssText = 'border:0;border-radius:16px;padding:10px 18px;background:#d9bd78;color:#0d1b2a;font:inherit';
          b.addEventListener('click', function () {
            if (permissionBusy) return;
            permissionBusy = true; b.disabled = true;
            Promise.resolve().then(function () { return native.openPermission({which:x[0]}); })
              .then(function (r) { if (r === false || r && (r.opened === false || r.ok === false || r.error)) throw Error('permission'); })
              .catch(function () {
                sheet.close();
                if (window.JawnaUI) JawnaUI.toast(en ? 'Could not open settings. Open them from phone settings.' : 'تعذّر فتح الإعداد. افتحه من إعدادات الهاتف.', {icon:'info'});
              }).finally(function () { permissionBusy = false; b.disabled = false; checkFullScreen(); });
          }); row.appendChild(b);
        }
        sheet.appendChild(row);
      });
      var close = el('button', '', en ? 'Done' : 'تم'); close.type = 'button'; close.style.cssText = 'margin-top:20px;padding:10px 24px';
      close.addEventListener('click', function () { sheet.close(); }); sheet.appendChild(close);
      if (!wasOpen && (force === true || (!permissionAutoShown && !ringing && !new URLSearchParams(location.search).get('ring')))) { sheet.showModal(); permissionAutoShown = true; }
    }).catch(function () {});
  }
  function applyNativeAction(a) {
    if (!a || !a.token || readJSON('jawna-alarm-action-tokens', []).indexOf(a.token) >= 0) return;
      if(a.kind!=='ring'&&window.JawnaXSync&&JawnaXSync.enabled())JawnaXSync.ack('alarm.'+a.id+'.'+JawnaXSync.day());
    if (a.kind !== 'ring' && ringing && ringing.alarm.id === a.id) endRing();
    if (a.kind === 'ring') {
      alarms.forEach(function (x) { if (x.id === a.id && !(x.days && x.days.length)) x.enabled = false; });
      writeJSON(KEY, alarms);
    }
    if (a.kind === 'snooze' && a.at > Date.now()) {
      snooze = {id:a.id, at:a.at, count:a.count}; writeJSON(SNOOZE_KEY, snooze);
    } else if (snooze && snooze.id === a.id) clearSnooze();
    var tokens = readJSON('jawna-alarm-action-tokens', []); tokens.push(a.token);
    writeJSON('jawna-alarm-action-tokens', tokens.slice(-100)); render();
  }
  function reconcileNative() {
    if (!native || typeof native.pendingActions !== 'function') return Promise.resolve();
    return Promise.resolve().then(function () { return native.pendingActions(); }).then(function (r) {
      (r.actions || []).forEach(applyNativeAction);
    }).catch(function () {});
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { checkFullScreen(); reconcileNative(); } });

    window.JawnaXSyncAlarmReplan=syncNative;
  function syncNative(confirmed) {
    if (!native) {
      if (window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()) return scheduleError();
      if (typeof confirmed === 'function') confirmed();
      return;
    }
    var now = new Date();
     
    var list = alarms.concat(Object.keys(C.PRAYERS).map(function (p) { var a = adhanAlarm(p); a.prayer = p; a.offset = 0; a.enabled = !!adhanOn[p]; return a; }));
    var sent = list.map(function (a) {  
        var s = soundOf(a), at = a.enabled ? C.nextRing(a, now) : null, sound;
        if (s.preset) {
          var parts = C.quranParts(s.preset);
          sound = { kind: 'quran', reciter: a.reciter || 7, surah: parts[0].surah, from: parts[0].from, to: parts[0].to };
          if (parts.length > 1) sound.parts = parts;
        } else { sound = { kind: s.id }; if (s.id === 'adhan') { var ao = window.JawnaAdhan && window.JawnaAdhan.get ? window.JawnaAdhan.get() : {}; sound.voice = ao.voice === 'madinah' ? 'madinah' : 'adam'; sound.length = ao.length === 'short' ? 'short' : 'full'; } }  
        var o = {
          id: a.id, time: at ? timeText(at) : a.time, days: a.days, prayer: a.prayer || null, offset: a.offset || 0, enabled: !!a.enabled, title: a.label || (alarmEnglish() ? 'Time to wake up' : 'حان وقت الاستيقاظ'), nextAt: at ? at.getTime() : null,
          mission: a.mission || 'none', loud: C.loudOn ? C.loudOn(a) : false  , lang: alarmEnglish() ? 'en' : 'ar', snoozeMinutes: a.snooze, ramp: a.ramp !== false, sound: sound
        };
        if (a.adhan && C.adhanSound) o.sound = C.adhanSound(a.adhan);  
        if (a.adhan && at) adhanExtras(o, a.adhan, at);
        if (a.adhan && C.quietNative) C.quietNative(o);  
        return o;
      });
     
     
    var current = syncNative.current = {};
    function stale() { return syncNative.current !== current; }
    function failed() { if (!stale()) scheduleError(); }
    var cached = true;
    try { localStorage.setItem('jawna.alarm.nativeSrc', JSON.stringify(list.map(function (a, i) { return { a: { id: a.id, adhan: a.adhan || null, prayer: a.prayer || null, offset: a.offset || 0, days: a.days || [], enabled: !!a.enabled, time: a.time }, o: sent[i] }; }))); localStorage.removeItem('jawna.alarm.nativeSync'); } catch (e) {
      cached = false;
      try { localStorage.removeItem('jawna.alarm.nativeSrc'); localStorage.removeItem('jawna.alarm.nativeSync'); } catch (_) {}
    }
    function sendPrepared(){
      if (stale()) return;
      if(window.FawzAlarmPreparing)window.FawzAlarmPreparing();
      var deliver=function(o){if(stale())return Promise.resolve(false);if(C.nativeOccurrences) C.nativeOccurrences(o.alarms);return C.nativeSet?C.nativeSet(native,o):native.setAlarms(o);}  ,xs=window.JawnaXSync&&JawnaXSync.enabled()&&window.JawnaXSyncReminders;
      Promise.resolve().then(function () { return xs ? xs.alarms({alarms:sent},deliver) : deliver({alarms:sent}); }).then(function (r) {
        if (stale()) return;
        if (refused(r) || !cached) return scheduleError();
        try { localStorage.setItem('jawna.alarm.nativeSync', String(Date.now())); } catch (e) {}
        if (window.FawzAlarmScheduleResult) window.FawzAlarmScheduleResult(r || {});
        if (C.noteGentle) C.noteGentle(r);
        if (C.noteQuiet) C.noteQuiet(r);
        if (typeof confirmed !== 'function') return;
        if (!native.permissionsStatus) return confirmed();
        Promise.resolve().then(function () { return native.permissionsStatus(); }).then(function (p) {
          if (stale()) return;
          if (refused(p) || (p && ((p.sdk >= 31 && p.exact === false) || (p.sdk >= 33 && p.notifications === false)))) return scheduleError();
          confirmed();
        }, failed);
      }, failed);
    }
    if(sent.some(function(a){return a.sound&&a.sound.kind==='own';})){
      getOwnSound().then(function(file){return file&&file.size<14000000?file.arrayBuffer():null;}).then(function(buffer){
        if(buffer){var bytes=new Uint8Array(buffer),parts=[];for(var i=0;i<bytes.length;i+=32768)parts.push(String.fromCharCode.apply(null,bytes.subarray(i,i+32768)));var data=btoa(parts.join(''));sent.forEach(function(a){if(a.sound&&a.sound.kind==='own')a.sound.data=data;});}
        sendPrepared();
      }).catch(sendPrepared);
    }else sendPrepared();
  }

  function ringFromNative(id) {
    var a = alarms.filter(function (x) { return x.id === id; })[0];
    if (!a && /^adhan-/.test(id) && C.PRAYERS[id.slice(6)]) a = adhanAlarm(id.slice(6));
    if (a && a.adhan && a.sound !== 'adhan' && (!native || (C.nativeGentle && C.nativeGentle()))) return;  
    if (a && a.adhan && C.quietAt && C.quietAt()) { if (native) native.stopRinging({ id: a.id }).catch(function () {}); return; }  
    if (a) { ring(a); if (window.FawzAlarmTab) window.FawzAlarmTab('alarms'); }
  }

  function updateRetry() {
    var row = $('ring-retry'); if (!row || !ringing) return;
    var en = notifEn();
    if (ringing.alarm.test || !C.loudOn(ringing.alarm)) { row.hidden = true; return; }
    row.hidden = false;
    if (!native || !native.ringStatus) { row.textContent = en ? 'Keep this page open until the mission is complete.' : 'أبقِ الصفحة مفتوحة حتى إتمام المهمة.'; return; }
    native.ringStatus({id:ringing.alarm.id}).then(function(r){
      if (!ringing) return;
      var seconds=Math.max(0,Math.ceil((r.nextRetryAt-Date.now())/1000));
      row.textContent=r.error ? (en?'Retry warning: ':'تنبيه إعادة الرنين: ')+r.error : seconds ? (en?'If left, will ring again in ':'إذا غادرت، سيرن مجددًا خلال ')+Math.floor(seconds/60)+':'+('0'+seconds%60).slice(-2) : (en?'Preparing the next alarm…':'جارٍ تجهيز الرنين التالي…');
      if (r.audioStartMs != null) row.dataset.audioStartMs=r.audioStartMs;
    }).catch(function(){ row.textContent=en?'Cannot confirm the next ring.':'تعذّر تأكيد الرنين التالي.'; });
  }
  setInterval(updateRetry,1000);
   
  setupEditor();
  $('add').addEventListener('click', function () { openEditor(null); });
  $('snooze').addEventListener('click', doSnooze);
  $('after-close').addEventListener('click', function () {
    $('after').hidden = true;
    if (backToEditor) { backToEditor = false; $('editor').showModal(); return; }
    if (document.body.dataset.sleeping) endSleep();
  });
  $('sleep').addEventListener('click', startSleep);
  function placeLabel() { $('place-name').textContent = C.placeName ? C.placeName(place || { isDefault: true }) : (place ? 'موقعك' : 'الإمارات'); }
  placeLabel();
  window.addEventListener('jawna-place', function () { place = readJSON(PLACE_KEY, null); C.loadPlace(); placeLabel(); save(); });  
  if (window.JawnaSettings) window.JawnaSettings.on('prayer', function () { render(); syncNative(); });
  $('add-top').addEventListener('click', function () { openEditor(null); });
  $('locate').addEventListener('click', function () {
    if (window.JawnaUI && C.placeSheet) {
      C.placeSheet(window.JawnaUI, place || { isDefault: true }, function (p) { place = p.isDefault ? null : p; placeLabel(); save(); });
      return;
    }
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(function (pos) {
      var next = { lat: Math.round(pos.coords.latitude * 100) / 100, lon: Math.round(pos.coords.longitude * 100) / 100 };
      if (!writeJSON(PLACE_KEY, next)) return;
      place = next; C.setPlace(place);
      $('place-name').textContent = 'موقعي الحالي';
      save();
    }, function () { $('place-name').textContent = 'تعذر تحديد الموقع'; }, { timeout: 15000 });
  });
  $('sleep-exit').addEventListener('click', endSleep);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { lockScreen(); tick(); } });
  $('web-note').hidden = !!native;
  $('sound-note').hidden = !!native;
   
  function loadAdhanAvailability() {
    return fetch('/islam/alarm/audio-availability.json', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('Alarm audio availability HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      if (!j || j.v !== 1 || !(j.adhan === null || (j.adhan && j.adhan.src === '/alarm/adhan.mp3' && j.adhan.type === 'audio/mpeg'))) throw new Error('Invalid alarm audio availability');
      adhanSource = j.adhan ? j.adhan.src : null; adhanReady = !!adhanSource;
      if (!$('sound-page').hidden) buildSoundLists();
      return adhanReady;
    }).catch(function (e) {
      adhanSource = null; adhanReady = false;
      console.error('Alarm audio availability could not be loaded.', e);
      return false;
    });
  }
  loadAdhanAvailability();
  render();
  setInterval(tick, 1000);
  if (native) {
    reconcileNative().then(syncNative);
    checkFullScreen();
    if (native.addListener) native.addListener('alarmRing', function (e) { ringFromNative(e.id); });
    reconcileNative();
    Promise.resolve().then(function () { return native.addListener('alarmAction', applyNativeAction); }).catch(function () {});
    if (native.getRinging) native.getRinging().then(function (r) { if (r && r.id && !r.nativeUi) ringFromNative(r.id); }).catch(function () {});
  }
  var asked = new URLSearchParams(location.search).get('ring');
  

  function prayerHome(ms) {
    var a = asked && alarms.filter(function (x) { return String(x.id) === String(asked); })[0];
    if (!(a ? a.adhan && !a.test : /^adhan-/.test(asked || ''))) return;
    setTimeout(function () { if (!ringing) location.replace('/islam/home/?stay=1'); }, ms || 0);
  }
  if (asked) {
    if (native && native.getRinging) native.getRinging().then(function (r) { if (r && r.id === asked) ringFromNative(asked); else prayerHome(1200); }).catch(function () {});
    else { ringFromNative(asked); prayerHome(1200); }
  }
})();
 

 
