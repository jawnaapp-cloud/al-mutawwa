

(function () {
  'use strict';
  var d = document, S = window.JawnaSettings;
  var EXTRA = window.FawzWidgetExtra; if (!EXTRA) throw new Error('Widget editor extension missing');  
  var en = !!(S && S.lang && S.lang() === 'en');
  function L(ar, e) { return en ? e : ar; }
  function arUi() { try { return !window.JawnaSettings || !JawnaSettings.lang || JawnaSettings.lang() === 'ar'; } catch (e) { return true; } }
  function widgetDirection() { return d.documentElement.dir === 'rtl' ? 'rtl' : 'ltr'; }
  function widgetLabel(ar, english) { return en ? english : S && S.t ? S.t(ar) : ar; }
  function $(id) { return d.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

   
  var THEMES = [['green', 'بطاقة خضراء', 'Green card'], ['light', 'فاتح', 'Light'], ['dark', 'داكن', 'Dark'],
    ['gold', 'ذهبي', 'Gold'], ['glass', 'زجاجي', 'Glass'], ['image', 'صورة', 'Picture'],
    ['frost', 'زجاج ضبابي', 'Frosted glass'], ['custom', 'لوني', 'My color'], ['see', 'شفاف', 'See-through']];  
  var NEWLOOK = { frost: 1, custom: 1, see: 1 }, LOOKS = false;  
  var STAR = false;    
  var SPOTS = [['tl', 'أعلى يسار', 'Top left'], ['tr', 'أعلى يمين', 'Top right'], ['ml', 'وسط يسار', 'Middle left'], ['mr', 'وسط يمين', 'Middle right'], ['bl', 'أسفل يسار', 'Bottom left'], ['br', 'أسفل يمين', 'Bottom right']];
  var TONES = [['auto', 'حسب النظام', 'System'], ['dark', 'داكن', 'Dark'], ['light', 'فاتح', 'Light'],
    ['clear', 'شفاف', 'Clear'], ['blur', 'ضبابي', 'Frosted'], ['tint', 'ملوّن', 'Tinted']];
  var IMAGES = [['night', 'سماء الليل', 'Night sky'], ['dunes', 'كثبان', 'Dunes'], ['arabesque', 'زخرفة', 'Arabesque'], ['dawn', 'فجر', 'Dawn'], ['photo', 'صورتي', 'My photo']];
   
  var IMAGES_129 = [['mosque', 'مسجد عند الغروب', 'Mosque at dusk'], ['oasis', 'واحة النخيل', 'Palm oasis'], ['lanterns', 'فوانيس رمضان', 'Ramadan lanterns'],
    ['mountain', 'جبال الحجاز', 'Hijaz mountains'], ['sea', 'بحر الليل', 'Night sea'], ['zellige', 'زليج', 'Zellige tiles']];
  var IMAGES_ALL = IMAGES.concat(IMAGES_129);  
  function artProbe() {
    try {
      var C = window.Capacitor, A = C && C.Plugins && C.Plugins.App;
      if (IMAGES.length > 5 || !native || native.platform === 'ios' || !A || !A.getInfo) return;
      A.getInfo().then(function (i) { var b = parseInt(i && i.build, 10); if (b >= 23 && IMAGES.length <= 5) { Array.prototype.splice.apply(IMAGES, [4, 0].concat(IMAGES_129)); pics(); draw(); } }, function () {});
    } catch (e) {}
  }
  var ACCENTS = [['gold', 'ذهبي', 'Gold', '#e3bd6b', '#a8771c'], ['emerald', 'زمردي', 'Emerald', '#6fd3a8', '#0d4a37'], ['mint', 'نعناعي', 'Mint', '#9fe0c4', '#1f7a5c'],
    ['sky', 'سماوي', 'Sky', '#9cc9f0', '#2367a6'], ['rose', 'وردي', 'Rose', '#f2a7bc', '#b0405f'], ['lavender', 'بنفسجي', 'Lavender', '#c6b5f2', '#6449b5'],
    ['sand', 'رملي', 'Sand', '#ebcb9c', '#8e6128'], ['white', 'أبيض', 'White', '#ffffff', '#16241e']];
  var SIZES = [['s', 'صغير', 'Small', 0.92], ['m', 'عادي', 'Normal', 1.06], ['l', 'كبير', 'Large', 1.18], ['xl', 'كبير جدًا', 'Extra large', 1.32]];
  var CLOCKS = [['app', 'كما في التطبيق', 'As in the app'], ['12', '12 ساعة', '12-hour'], ['24', '24 ساعة', '24-hour']];
  var CORNERS = [['round', 'دائرية', 'Round'], ['soft', 'خفيفة', 'Soft'], ['square', 'شبه مربعة', 'Square']];
  var DHIKRS = [['auto', 'حسب الوقت', 'By the time'], ['morning', 'الصباح', 'Morning'], ['evening', 'المساء', 'Evening'], ['sleep', 'النوم', 'Before sleep'], ['prayer', 'بعد الصلاة', 'After prayer']];
  var OCCS = [['auto', 'الأقرب', 'Nearest'], ['ramadan', 'رمضان', 'Ramadan'], ['fitr', 'عيد الفطر', 'Eid al-Fitr'], ['arafah', 'يوم عرفة', 'Day of Arafah'],
    ['adha', 'عيد الأضحى', 'Eid al-Adha'], ['newYear', 'رأس السنة الهجرية', 'Islamic New Year'], ['ashura', 'عاشوراء', 'Ashura'], ['white', 'الأيام البيض', 'White days'], ['monThu', 'الاثنين والخميس', 'Mon / Thu fast']];
  var PARTS = { city: ['المدينة', 'City'], hijri: ['التاريخ الهجري', 'Hijri date'], countdown: ['العد التنازلي', 'Countdown'], seconds: ['الثواني في العد', 'Seconds in the countdown'],
    arc: ['مسار الشمس', 'Sun path'], iqama: ['سطر الإقامة', 'Iqama line'], star: ['النقشة النجمية', 'Star pattern'] };

   
  var KINDS = [
    ['next', 'i-crescent', '--j-c-emerald', 'الصلاة القادمة', 'Next prayer', 'العد التنازلي ومسار الشمس · صغير ومتوسط وكبير', 'Countdown and sun path', 's', ['S', 'M', 'L'], { clock: 1, show: ['city', 'hijri', 'countdown', 'seconds', 'arc', 'iqama'] }],
    ['day', 'i-clock', '--j-c-teal', 'مواقيت اليوم', "Today's prayers", 'الصلوات الخمس والشروق', 'All five prayers and sunrise', 's', ['M', 'L'], { clock: 1, list: 1, show: ['city', 'hijri', 'countdown', 'seconds', 'iqama'] }],
    ['date', 'i-calendar-moon', '--j-c-indigo', 'التاريخ الهجري', 'Hijri date', 'الهجري والميلادي', 'Hijri and Gregorian', 's', ['S', 'M'], {}],
    ['ayah', 'i-quran', '--j-c-green', 'آية اليوم', 'Verse of the day', 'نفس آية اليوم في التطبيق', "The app's verse of the day", 's', ['S', 'M', 'L'], {}],
    ['hadith', 'i-hadith', '--j-c-brown', 'حديث اليوم', 'Hadith of the day', 'حديث صحيح كل يوم', 'A sahih hadith every day', 's', ['M', 'L'], {}],
    ['dhikr', 'i-adhkar', '--j-c-orange', 'ذكر الوقت', 'Dhikr of the moment', 'أذكار الصباح والمساء حسب الوقت', 'Adhkar for the time of day', 's', ['S', 'M'], { dhikr: 1 }],
    ['tasbih', 'i-tasbih', '--j-c-gold', 'السبحة', 'Tasbih', 'اضغط على الودجة للتسبيح', 'Tap the widget to count', 's', ['S', 'M'], {}],
    ['quran', 'i-book-open-check', '--j-c-pink', 'ختمتي', 'My khatma', 'موضع القراءة ونسبة الختمة', 'Where you stopped and how far', 's', ['S', 'M'], {}],
    ['streak', 'i-flame', '--j-c-red', 'المواظبة', 'Streak', 'أيام المواظبة والحفظ', 'Daily and hifz streaks', 's', ['S', 'M'], {}],
    ['mday', 'i-checklist', '--j-c-gray', 'مواقيت اليوم · بسيطة', "Today's prayers · minimal", 'داكن أو فاتح أو شفاف أو ضبابي أو ملوّن', 'Dark, light, clear, frosted or tinted', 'm', ['S', 'M', 'L'], { clock: 1, list: 1, show: ['city', 'hijri', 'countdown', 'seconds', 'iqama'] }],
    ['mnext', 'i-clock', '--j-c-gray', 'الصلاة القادمة · بسيطة', 'Next prayer · minimal', 'الاسم والوقت بخط كبير', 'Name and time in large type', 'm', ['S', 'M'], { clock: 1, show: ['city', 'iqama'] }],
    ['mdate', 'i-calendar', '--j-c-gray', 'التاريخ الهجري · بسيط', 'Hijri date · minimal', 'التاريخ بخط كبير وأقرب مناسبة', 'Large date and the next occasion', 'm', ['S', 'M'], {}],
    ['occasion', 'i-star8', '--j-c-purple', 'العد للمناسبة', 'Occasion countdown', 'رمضان والعيدان وعرفة وعاشوراء والأيام البيض', 'Ramadan, the Eids, Arafah and more'  , 'm', ['S'], { occasion: 1 }]];
  KINDS = KINDS.concat(EXTRA.kinds);
  var KMAP = {}; KINDS.forEach(function (k) { KMAP[k[0]] = k; });
  function one(list, v, def) { for (var i = 0; i < list.length; i++) if (list[i][0] === v) return v; return def; }

   
  var KEY = 'jawna.widgets';
  function readRaw() { var v; try { v = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} return v && typeof v === 'object' ? v : {}; }
  var RAW = readRaw();
   
  function appDark() { var d = document.documentElement, t = d.getAttribute('data-theme'); if (d.hasAttribute('data-oled') || t === 'dark') return true; if (t === 'light') return false; try { return matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return false; } }
  var LEG = { theme: one(THEMES, RAW.theme, appDark() ? 'dark' : 'light'), image: one(IMAGES_ALL, RAW.image, 'night'), accent: one(ACCENTS, RAW.accent, 'sand'), digits: RAW.digits === 'arabic' ? 'arabic' : 'latin' };
  function defaults() {
    return { theme: LEG.theme, image: LEG.image, mode: 'auto', accent: LEG.accent, hex: '', size: 'm', digits: LEG.digits, clock: 'app', corner: 'round',
      list: 6, dhikr: 'auto', occasion: 'auto', bg: '', spot: '', show: { city: true, hijri: true, countdown: true, seconds: true, arc: true, iqama: true, star: true } };
  }
  function clean(o) {
    var x = defaults(); o = o && typeof o === 'object' ? o : {};
    x.theme = one(THEMES, o.theme, x.theme); x.image = one(IMAGES_ALL, o.image, x.image); x.mode = one(TONES, o.mode, x.mode);
    x.accent = o.accent === 'custom' && /^#[0-9a-f]{6}$/i.test(o.hex || '') ? 'custom' : one(ACCENTS, o.accent, x.accent);
    x.hex = x.accent === 'custom' ? String(o.hex).toLowerCase() : '';
    x.size = one(SIZES, o.size, 'm'); x.digits = o.digits === 'arabic' ? 'arabic' : o.digits === 'latin' ? 'latin' : x.digits;
    x.clock = one(CLOCKS, o.clock, 'app'); x.corner = one(CORNERS, o.corner, 'round'); x.list = o.list === 5 ? 5 : 6;
    x.dhikr = one(DHIKRS, o.dhikr, 'auto'); x.occasion = one(OCCS, o.occasion, 'auto');
    x.opacity = typeof o.opacity === 'number' ? Math.min(100,Math.max(0,Math.round(o.opacity))) : 100;
    x.bg = /^#[0-9a-f]{6}$/i.test(o.bg || '') ? String(o.bg).toLowerCase() : ''; x.spot = one(SPOTS, o.spot, '');  
    var sh = o.show && typeof o.show === 'object' ? o.show : {};
    for (var k in x.show) if (typeof sh[k] === 'boolean') x.show[k] = sh[k];
    return x;
  }
  function loadAll() { var all = {}, ks = RAW.kinds && typeof RAW.kinds === 'object' ? RAW.kinds : {}; KINDS.forEach(function (k) { all[k[0]] = clean(ks[k[0]]); }); return all; }
  var SAVED = loadAll(), DRAFT = clone(SAVED);
  var cur = (function () { var q = /[?&]kind=([a-z]+)/.exec(location.search), s = ''; try { s = sessionStorage.getItem('fawz.widgets.kind') || ''; } catch (e) {} return KMAP[q && q[1]] ? q[1] : KMAP[s] ? s : 'next'; })();
  function K() { return DRAFT[cur]; }
  function dirty() { return JSON.stringify(DRAFT) !== JSON.stringify(SAVED) || EXTRA.dirty(); }
  function kindDirty(k) { return JSON.stringify(DRAFT[k]) !== JSON.stringify(SAVED[k]) || EXTRA.dirty(k); }

  function apply() {
    var o = readRaw(), n = DRAFT.next;
    o.theme = n.theme; o.image = n.image; o.digits = n.digits;
    if (n.accent !== 'custom' && n.accent !== 'emerald') o.accent = n.accent; else o.accent = o.accent || 'gold';
    o.v = 2; o.kinds = Object.assign({}, o.kinds || {}, clone(DRAFT)); o.at = Date.now();
    var cb = DRAFT[cur].bg || o.customBg || '', ca = DRAFT[cur].accent === 'custom' ? DRAFT[cur].hex : (o.customAccent || '');
    KINDS.forEach(function (kd) { var y = DRAFT[kd[0]]; if (!cb && y.bg) cb = y.bg; if (!ca && y.accent === 'custom') ca = y.hex; });
    o.customBg = cb; o.customAccent = ca;  
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { toast(L('تعذّر الحفظ', 'Could not save')); return; }
    try { EXTRA.persist(); } catch (_) { toast(L('تعذّر حفظ المحتوى المحلي', 'Could not save local content')); return; }
    RAW = o; SAVED = clone(DRAFT);
    if (native && native.sync) { try { native.sync(); } catch (e) {} toast(EXTRA.has(cur) && !widgetSupported(cur) ? L('تم حفظ المعاينة للتحديث القادم', 'Preview saved for the next app update') : L('تم التطبيق على الودجات', 'Applied to your widgets')); }
    else toast(EXTRA.has(cur) ? L('تم حفظ المعاينة للتحديث القادم', 'Preview saved for the next app update') : L('تم الحفظ. أضف الودجة من تطبيق المطوع', 'Saved. Add the widget from the Al Mutawwa app'));
    picker(); bar();
  }

  var native = null;  
  function platform() { return native ? native.platform : ''; }
  function widgetSupported(id) { return !EXTRA.has(id) || !!(native && Array.isArray(native.supportedKinds) && native.supportedKinds.indexOf(id) >= 0); }
  function extraContext() { return { en: en, L: L, dig: dig, hm: hm, hmNow: hmNow, ap: ap, hijri: hijri, hparts: hparts, gshort: gshort, nm: nm, countdown: countdown, day: day, occasionNext: occasionNext, supported: widgetSupported(cur), dhikr: function (now) { var previous = o; o = DRAFT[cur]; try { return DHIKR[dhikrSet(now)]; } finally { o = previous; } } }; }

   
  var AR = '٠١٢٣٤٥٦٧٨٩', o = null;  
  function dig(s) { s = String(s); return o && o.digits === 'arabic' ? s.replace(/[0-9]/g, function (c) { return AR[c]; }) : s.replace(/[٠-٩]/g, function (c) { return AR.indexOf(c); }); }
  function appClock12() { var c = S && S.get ? (S.get().prayer || {}).clock : 'auto'; if (c === '12') return true; if (c === '24') return false; try { var r = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions(); return r.hourCycle ? /^h1[12]$/.test(r.hourCycle) : r.hour12 !== false; } catch (e) { return true; } }
  function clock12() { return o && o.clock === '12' ? true : o && o.clock === '24' ? false : appClock12(); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ap(t) { return clock12() ? (t.getHours() < 12 ? L('ص', 'AM') : L('م', 'PM')) : ''; }
   
  function placeWall(t) { if (!t || isNaN(t) || !S || !S.place) return t; var p = S.place(), tz = p && p.tz, dz = ''; try { dz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) {} if (!tz || !dz || tz === dz || (S.hasTableClock && S.hasTableClock(t))) return t; try { var o = {}; new Intl.DateTimeFormat('en-US', { hourCycle: 'h23', hour: '2-digit', minute: '2-digit', timeZone: tz }).formatToParts(t).forEach(function (x) { o[x.type] = x.value; }); return new Date(2020, 0, 1, +o.hour % 24, +o.minute); } catch (_) { return t; } }
  function hmNow(t, withAmPm) { var h = t.getHours(), m = pad(t.getMinutes()); if (!clock12()) return dig(pad(h) + ':' + m); return dig((h % 12 || 12) + ':' + m) + (withAmPm ? ' ' + ap(t) : ''); }
  function hm(t, withAmPm) { return hmNow(placeWall(t), withAmPm); }
   
  var HMON_EN = ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah'];
  var HMON_AR = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  function hparts(t) { return window.JawnaSettings.hijriParts(t); }
  function hijri(t) { var h = hparts(t); if (!h) return { day: '', month: '', year: '' }; return { day: dig(h.d), month: (function () { var am = HMON_AR[h.m - 1] || ''; try { var lg = S.lang(); if (lg !== 'ar' && lg !== 'en' && S.i18nOk && S.i18nOk()) { var tm = S.t(am); if (tm && tm !== am) return tm; } } catch (_) {} return (en ? HMON_EN : HMON_AR)[h.m - 1] || ''; })()  , year: dig(h.y) + (en ? ' AH' : ' هـ') }; }
  function hline(t) { var h = hijri(t); return h.day + ' ' + h.month + ' ' + h.year; }
  function gregorian(t) { try { return dig(new Intl.DateTimeFormat((en ? 'en-GB' : 'ar') + '-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(t)); } catch (e) { return ''; } }
  function gshort(t) { try { return dig(new Intl.DateTimeFormat((en ? 'en-GB' : 'ar') + '-u-nu-latn', { day: 'numeric', month: 'long' }).format(t)); } catch (e) { return ''; } }
  function weekday(t) { try { return new Intl.DateTimeFormat(en ? 'en' : 'ar', { weekday: 'long' }).format(t); } catch (e) { return ''; } }

  var NAMES = { fajr: ['الفجر', 'Fajr'], sunrise: ['الشروق', 'Sunrise'], dhuhr: ['الظهر', 'Dhuhr'], asr: ['العصر', 'Asr'], maghrib: ['المغرب', 'Maghrib'], isha: ['العشاء', 'Isha'] };
   
  var ICON = {
    fajr: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
    sunrise: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 4v4M5.6 9.6l1.4 1.4M18.4 9.6 17 11"/></svg>',
    dhuhr: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    asr: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="14" r="4"/><path d="M10 6v2M3 14h2M4.9 8.9l1.4 1.4M15.1 8.9l-1.4 1.4M16 20h5"/></svg>',
    maghrib: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 12V8M9.5 10.5 12 13l2.5-2.5"/></svg>',
    isha: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>'
  };
  var ORDER = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  function nm(k) { return NAMES[k][en ? 1 : 0]; }

   
  var dayCache = {};
  function day(offset) {
    if (!S || !S.prayerTimes || !window.adhan) return null;
    var t = S.prayerToday(); t.setDate(t.getDate() + offset);
    var key = t.toDateString(); if (dayCache[key] !== undefined) return dayCache[key];
    var r = null; try { var p = S.prayerTimes(window.adhan, null, t); r = p ? ORDER.map(function (k) { return { k: k, t: p[k] }; }) : null; } catch (e) {}
    return (dayCache[key] = r);
  }
  function moment(now) {
    var a = day(0), b = day(1);
    if (!a || !b) return null;
    var all = a.concat(b);
    for (var i = 0; i < all.length; i++) if (all[i].t > now) return { today: a, next: all[i], nextIsToday: i < 6, after: all[i + 1] || null };
    return null;
  }
  function iqamaAt(m) { try { return S.iqama && o.show.iqama ? S.iqama.at(m.next.k, m.next.t) : null; } catch (e) { return null; } }
  function rowsOf(today) { return o.list === 5 ? today.filter(function (x) { return x.k !== 'sunrise'; }) : today; }

   
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function hex(c) { return '#' + c.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function lum(c) { return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255; }
   
  function customBright(h) { var c = rgb(h); return lum(c) < 0.35 ? hex(c.map(function (v) { return v + (255 - v) * 0.45; })) : h; }
  function customDeep(h) { var c = rgb(h); return lum(c) > 0.5 ? hex(c.map(function (v) { return v * 0.55; })) : h; }
  function darkScheme() { try { return matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return false; } }
  function lightSurface() { if (o.theme === 'custom') return !!o.bg && lum(rgb(o.bg)) > 0.6; if (o.theme === 'frost') return !darkScheme(); return o.theme === 'light' || o.theme === 'gold' || (o.theme === 'glass' && !darkScheme()); }  
  function accentFor(light) {
    if (o.accent === 'custom' && o.hex) return light ? customDeep(o.hex) : customBright(o.hex);
    var name = o.theme === 'gold' && o.accent === 'gold' && fam() === 's' ? 'emerald' : o.accent;
    var a = ACCENTS.filter(function (x) { return x[0] === name; })[0] || ACCENTS[0];
    return light ? a[4] : a[3];
  }
  function fam() { return KMAP[curDraw][7]; }
  function minTone() { return o.mode === 'auto' ? (darkScheme() ? 'dark' : 'light') : o.mode; }
  function accent() { return fam() === 'm' ? accentFor(minTone() === 'light') : accentFor(lightSurface()); }

  var ORN = (function () {
    var p = '', i, a, r;
    for (i = 0; i < 16; i++) { a = (i * 22.5 - 90) * Math.PI / 180; r = i % 2 ? 58 : 92; p += (i ? 'L' : 'M') + (100 + r * Math.cos(a)).toFixed(1) + ' ' + (100 + r * Math.sin(a)).toFixed(1); }
    p += 'Z';
    [45, 0].forEach(function (s) { for (i = 0; i < 4; i++) { a = (s + i * 90) * Math.PI / 180; p += (i ? 'L' : 'M') + (100 + 64 * Math.cos(a)).toFixed(1) + ' ' + (100 + 64 * Math.sin(a)).toFixed(1); } p += 'Z'; });
    return '<svg class="orn" viewBox="0 0 200 200" aria-hidden="true"><path d="' + p + '"/><circle cx="100" cy="100" r="46"/><circle cx="100" cy="100" r="64"/><circle cx="100" cy="100" r="92"/></svg>';
  })();

  function arc(today, now, cols) {
    var W = 300, H = 34, inset = cols ? W * 0.1 : 8, w = W - 2 * inset, h = H - 12, r = h / 2 + w * w / (8 * h), half = Math.asin(Math.min(1, w / 2 / r));
    function pt(t) { if (widgetDirection() === 'rtl') t = 1 - t; var ph = -half + 2 * half * t; return [inset + w / 2 + r * Math.sin(ph), 6 + r - r * Math.cos(ph)]; }
    function path(a, b) { var s = '', i; for (i = 0; i <= 32; i++) { var q = pt(a + (b - a) * i / 32); s += (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); } return s; }
    var five = today.filter(function (x) { return x.k !== 'sunrise'; }).map(function (x) { return +x.t; }), t, night = false, next;
    if (now < five[0]) { t = 0; night = true; next = 0; } else if (now >= five[4]) { t = 1; night = true; next = -1; } else {
      var i = 0; while (i < 3 && now >= five[i + 1]) i++;
      t = (i + Math.min(1, (now - five[i]) / (five[i + 1] - five[i]))) / 4; next = i + 1;
    }
    var acc = accent(), out = '<svg class="arc" viewBox="0 0 300 34" aria-hidden="true">';
    out += '<path d="' + path(0, 1) + '" fill="none" stroke="var(--ink2)" stroke-opacity=".45" stroke-width="1.2" stroke-dasharray="2 4" vector-effect="non-scaling-stroke"/>';
    if (t > 0) out += '<path d="' + path(0, t) + '" fill="none" stroke="' + acc + '" stroke-width="2.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>';
    for (var k = 0; k < 5; k++) {
      var q = pt(k / 4), isNext = k === next, past = next === -1 || k < next;
      out += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="' + (isNext ? 3.6 : 2.6) + '" fill="' + (isNext ? '#fff' : past ? acc : 'var(--faint)') + '"' + (isNext ? ' stroke="' + acc + '" stroke-width="1.4"' : '') + '/>';
    }
    var s = pt(t), sun = night ? '#e8eefc' : '#ffe39a';
    out += '<circle cx="' + s[0].toFixed(1) + '" cy="' + s[1].toFixed(1) + '" r="9" fill="' + sun + '" opacity=".35"/><circle cx="' + s[0].toFixed(1) + '" cy="' + s[1].toFixed(1) + '" r="5" fill="' + sun + '"/>';
    return out + '</svg>';
  }
  function ring(frac, sw, inner) {
    var C = 2 * Math.PI * 42, acc = accent();
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--faint)" stroke-width="' + sw + '"/><circle cx="50" cy="50" r="42" fill="none" stroke="' + acc + '" stroke-width="' + sw
      + '" stroke-linecap="round" stroke-dasharray="' + (C * frac).toFixed(1) + ' ' + C.toFixed(1) + '" transform="' + (widgetDirection() === 'rtl' ? 'translate(100 0) scale(-1 1) ' : '') + 'rotate(-90 50 50)"/></svg>' + (inner || '');
  }
  function countdown(to, now) {
    var s = Math.max(0, Math.floor((to - now) / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    if (!o.show.seconds) return h ? dig(h + ':' + pad(m)) : dig(Math.max(1, m)) + L(' د', ' min');
    return dig((h ? h + ':' + pad(m) : m) + ':' + pad(x));
  }
  function placeName() {
    var p = S && S.place ? S.place() : null;
    if (!p || p.isDefault) return widgetLabel('الإمارات', 'UAE');
    var n = String(p.name || ''); if (n && en && S.t) { try { n = S.t(n); } catch (e) {} }
    return n;
  }
  function pill() { return o.show.city ? '<span class="pill">⌖ ' + esc(placeName()) + '</span>' : ''; }
  function headline(m) { return m && m.next && m.next.k === 'sunrise' ? L('التالي', 'Next') : L('الصلاة القادمة', 'Next prayer'); }  
  function iqLine(m) { var a = iqamaAt(m); return a ? '<div class="iq">' + L('الإقامة ', 'Iqama ') + hm(a, true) + '</div>' : ''; }

   
  var OCC = { ramadan: [9, 1], fitr: [10, 1], arafah: [12, 9], adha: [12, 10], newYear: [1, 1], ashura: [1, 10] };
  var occCache = { key: '', v: {} };
  function occasionNext(key, now) {
    var dk = now.toDateString() + key;
    if (occCache.key !== now.toDateString()) occCache = { key: now.toDateString(), v: {} };
    if (occCache.v[key]) return occCache.v[key];
    var t = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12), r = null;
    for (var i = 0; i < 400 && !r; i++) {
      var h = hparts(t);
      if (!h) break;
      if (OCC[key] && h.m === OCC[key][0] && h.d === OCC[key][1]) r = { key: key, date: new Date(t), days: i };
      else if (key === 'white' && h.d >= 13 && h.d <= 15 && !(h.m === 12 && h.d === 13)) r = { key: key, date: new Date(t), days: i };
      else if (key === 'monThu' && (t.getDay() === 1 || t.getDay() === 4) && !(h.m === 10 && h.d === 1) && !(h.m === 12 && h.d >= 10 && h.d <= 13)) r = { key: key, date: new Date(t), days: i };
      t.setDate(t.getDate() + 1);
    }
    return (occCache.v[key] = r);
  }
  function occasion(key, now) {
    if (key !== 'auto') return occasionNext(key, now);
    var best = null;
    ['ramadan', 'fitr', 'arafah', 'adha', 'newYear', 'ashura'].forEach(function (k) { var r = occasionNext(k, now); if (r && (!best || r.days < best.days)) best = r; });
    return best;
  }
  function occName(k) { var x = OCCS.filter(function (y) { return y[0] === k; })[0]; return x ? (en ? x[2] : x[1]) : ''; }
  function daysWord(n) { if (en) return dig(n) + (n === 1 ? ' day' : ' days'); return n === 1 ? 'يوم' : n === 2 ? 'يومين' : dig(n) + (n <= 10 ? ' أيام' : ' يومًا'); }
  function untilText(r) {
    if (!r) return '';
    if (r.days === 0) return L('اليوم', 'Today');
    var mo = Math.floor(r.days / 30.44), dd = r.days - Math.round(mo * 30.44);
    if (dd < 0) { mo--; dd = r.days - Math.round(mo * 30.44); }
    if (en) return 'in ' + (mo ? dig(mo) + (mo === 1 ? ' month' : ' months') + (dd ? ' ' : '') : '') + (dd ? daysWord(dd) : '');
    var mw = mo === 1 ? 'شهر' : mo === 2 ? 'شهرين' : dig(mo) + (mo <= 10 ? ' أشهر' : ' شهرًا');
    return 'بعد ' + (mo ? mw + (dd ? ' و' : '') : '') + (dd ? daysWord(dd) : '');
  }
  function ymd(t) { return dig(t.getFullYear() + '/' + pad(t.getMonth() + 1) + '/' + pad(t.getDate())); }

   
  var TXT = {
    ayah: ['أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ', 'Surely in the remembrance of Allah do hearts find rest.'],
    ayahLong: ['ٱلَّذِينَ ءَامَنُوا۟ وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ ٱللَّهِ ۗ أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ', 'Those who believe and whose hearts find rest in the remembrance of Allah. Surely in the remembrance of Allah do hearts find rest.'],
    hadith: ['«إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى»', 'Deeds are judged by their intentions.'] };
  var DHIKR = {
    morning: ['أذكار الصباح', 'Morning adhkar', 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ', 'The morning has come and all belongs to Allah, praise be to Him.', 1],
    evening: ['أذكار المساء', 'Evening adhkar', 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ', 'The evening has come and all belongs to Allah, praise be to Him.', 1],
    sleep: ['أذكار النوم', 'Before sleep', 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', 'In Your name, O Allah, I die and I live.', 1],
    prayer: ['بعد الصلاة', 'After prayer', 'أَسْتَغْفِرُ اللَّهَ', 'I seek the forgiveness of Allah.', 3] };
  function dhikrSet(now) { if (o.dhikr !== 'auto') return o.dhikr; var h = now.getHours(); return h >= 3 && h < 15 ? 'morning' : 'evening'; }
  function times(n) { return en ? dig(n) + (n === 1 ? ' time' : ' times') : n === 1 ? 'مرة واحدة' : n === 2 ? 'مرتين' : dig(n) + ' مرات'; }

   
  var none = '<div class="nm">—</div><div class="tm">' + L('افتح الإعدادات لاختيار المكان', 'Open settings to pick a place') + '</div>';
  var W = {
    next: {
      S: function (m, now) {
        return ORN + '<div>' + pill() + '</div><div class="grow"></div><div class="nm">' + nm(m.next.k) + '</div><div class="tm">' + hm(m.next.t, true) + '</div>'
          + (o.show.countdown ? '<div class="cd">' + countdown(m.next.t, now) + '</div>' : iqLine(m))
          + (o.show.arc ? '<div style="height:22px;margin-top:2px">' + arc(m.today, now, false) + '</div>' : '');
      },
      M: function (m, now) {
        var five = m.today.filter(function (x) { return x.k !== 'sunrise'; });
        return ORN + '<div class="row"><div><div class="lbl">' + headline(m) + '</div><div class="nm">' + nm(m.next.k) + '</div><div class="tm">' + hm(m.next.t, true) + '</div>' + iqLine(m) + '</div>'
          + '<div style="text-align:end">' + pill() + (o.show.countdown ? '<div class="cd" style="margin-top:6px">' + countdown(m.next.t, now) + '</div>' : '') + '</div></div><div class="grow"></div>'
          + (o.show.arc ? arc(m.today, now, true) : '') + '<div class="five">' + five.map(function (x) { return '<div class="' + (x.k === m.next.k && m.nextIsToday ? 'on' : '') + '">' + nm(x.k) + '<b>' + hm(x.t, false) + '</b></div>'; }).join('') + '</div>';
      },
      L: function (m, now) {
        return ORN + '<div class="row" style="align-items:center">' + pill() + (o.show.hijri ? '<span class="lbl">' + hline(now) + '</span>' : '') + '</div>'
          + '<div class="row" style="align-items:flex-end;margin-top:8px"><div><div class="lbl">' + headline(m) + '</div><div class="nm" style="font-size:36px">' + nm(m.next.k) + '</div>' + iqLine(m) + '</div>'
          + (o.show.countdown ? '<div class="cd" style="font-size:28px">' + countdown(m.next.t, now) + '</div>' : '') + '</div>'
          + (o.show.arc ? '<div style="margin:6px 0">' + arc(m.today, now, false) + '</div>' : '<div class="grow"></div>') + prows(m, 15);
      }
    },
    day: {
      M: function (m, now) {
        var rows = rowsOf(m.today);
        return '<div class="row" style="align-items:center"><b style="font-size:13px">' + L('مواقيت اليوم', "Today's prayers") + '</b><span class="lbl grow">' + (o.show.hijri ? hline(now) : '') + '</span>' + pill() + '</div><div class="grow"></div>'
          + '<div class="col6" style="--n:' + rows.length + '">' + rows.map(function (x) { return '<div class="' + (x.k === m.next.k && m.nextIsToday ? 'on' : '') + '"><span class="ic">' + ICON[x.k] + '</span>' + nm(x.k) + '<b>' + hm(x.t, false) + '</b></div>'; }).join('') + '</div><div class="grow"></div>';
      },
      L: function (m, now) {
        return ORN + '<div class="row"><div><div style="font-size:17px;font-weight:800">' + weekday(now) + '</div>' + (o.show.hijri ? '<div style="font-size:12px;font-weight:700;color:var(--acc)">' + hline(now) + '</div>' : '')
          + '<div class="lbl">' + gregorian(now) + '</div></div>' + pill() + '</div><div class="grow"></div>' + prows(m, 17) + '<div class="grow"></div>'
          + (o.show.countdown ? '<div style="display:flex;gap:6px;align-items:center"><span class="tm">' + nm(m.next.k) + L(' بعد', ' in') + '</span><span class="cd" style="font-size:15px">' + countdown(m.next.t, now) + '</span></div>' : iqLine(m));
      }
    },
    date: {
      S: function (m, now) {
        var h = hijri(now);
        return ORN + '<div class="lbl" style="color:var(--acc);font-size:14px;font-weight:700">' + weekday(now) + '</div><div class="grow"></div><div style="font:800 46px/1 ui-rounded,system-ui">' + h.day + '</div><div style="font-size:17px;font-weight:800">' + esc(h.month) + '</div><div class="tm" style="font-size:12px">' + h.year + '</div><div style="height:1px;background:var(--faint);margin:5px 0"></div><div class="tm" style="font-size:11px">' + gregorian(now) + '</div>';
      },
      M: function (m, now) {
        var h = hijri(now);
        return ORN + '<div style="display:flex;flex:1"><div class="grow"><div class="lbl" style="color:var(--acc);font-weight:700">' + L('هجري', 'Hijri') + '</div><div style="font:800 40px/1.05 ui-rounded,system-ui">' + h.day + '</div><div style="font-size:16px;font-weight:800">' + esc(h.month) + '</div><div class="tm">' + h.year + '</div></div><div class="vline"></div>'
          + '<div class="grow"><div class="lbl" style="color:var(--acc);font-weight:700">' + L('ميلادي', 'Gregorian') + '</div><div style="font-size:19px;font-weight:800;margin-top:4px">' + weekday(now) + '</div><div style="font-size:14px;font-weight:700">' + gregorian(now) + '</div></div></div>'
          + (m ? '<div class="tm" style="font-size:12px">' + (m.next.k === 'sunrise' ? L('التالي', 'Next') + ': ' : L('الصلاة القادمة: ', 'Next prayer: ')) + nm(m.next.k) + ' · ' + hm(m.next.t, true) + '</div>' : '');
      }
    },
    ayah: {
      S: function () { return ORN + '<div class="head">◈ ' + L('آية اليوم', 'Verse of the day') + '</div><div class="body quran" style="font-size:16px" dir="rtl">' + TXT.ayah[0] + '</div><div class="grow"></div><div class="ref">' + L('سورة الرعد · ', 'Ar-Ra‘d 13:') + dig(28) + '</div>'; },
      M: function () { return ORN + '<div class="head">◈ ' + L('آية اليوم', 'Verse of the day') + '</div><div class="body quran" style="font-size:19px" dir="rtl">' + TXT.ayahLong[0] + '</div><div class="grow"></div><div class="ref">' + L('سورة الرعد · ', 'Ar-Ra‘d 13:') + dig(28) + '</div>'; },
      L: function () { return ORN + '<div class="head">◈ ' + L('آية اليوم', 'Verse of the day') + '</div><div class="body quran" style="font-size:23px;line-height:2" dir="rtl">' + TXT.ayahLong[0] + '</div>' + (en ? '<div class="tm" style="margin-top:4px">' + TXT.ayahLong[1] + '</div>' : '') + '<div class="grow"></div><div class="ref">' + L('سورة الرعد · ', 'Ar-Ra‘d 13:') + dig(28) + '</div>'; }
    },
    hadith: {
      M: function () { return ORN + '<div class="head">❝ ' + L('حديث اليوم', 'Hadith of the day') + '</div><div class="body" dir="auto" style="font-size:15px">' + TXT.hadith[en ? 1 : 0] + '</div><div class="grow"></div><div class="ref">' + L('حديث رقم ', 'Hadith ') + dig(1) + L(' · متفق عليه', ' · Agreed upon') + '</div>'; },
      L: function () { return ORN + '<div class="head">❝ ' + L('حديث اليوم', 'Hadith of the day') + '</div><div class="body" dir="auto" style="font-size:19px">' + TXT.hadith[en ? 1 : 0] + '</div><div class="grow"></div><div class="ref">' + L('حديث رقم ', 'Hadith ') + dig(1) + L(' · متفق عليه', ' · Agreed upon') + '</div>'; }
    },
    dhikr: {
      S: function (m, now) { var x = DHIKR[dhikrSet(now)]; return '<div class="head">☼ ' + x[en ? 1 : 0] + '</div><div class="body" style="font-size:14px" dir="rtl">' + x[2] + '</div><div class="grow"></div><div class="ref">' + times(x[4]) + '</div>'; },
      M: function (m, now) {
        var x = DHIKR[dhikrSet(now)];
        return ORN + '<div class="head">☼ ' + x[en ? 1 : 0] + '<span class="sp">' + dig(1) + '/' + dig(12) + '</span></div><div class="body" style="font-size:17px" dir="rtl">' + x[2] + '</div>' + (en ? '<div class="tm" style="font-size:11px">' + x[3] + '</div>' : '')
          + '<div class="grow"></div><div class="row" style="align-items:center"><span class="ref">' + times(x[4]) + '</span><span class="btn">' + L('التالي ‹', 'Next ›') + '</span></div>';
      }
    },
    tasbih: {
      S: function () { var t = tas(); return '<div style="text-align:center;font-weight:800;font-size:14px" dir="rtl">' + esc(t.t) + '</div><div class="ring grow" style="margin:4px auto 0;width:92px">' + ring(t.f, 7, '<span>' + dig(t.c) + '<small>/ ' + dig(t.n) + '</small></span>') + '</div><div class="lbl" style="text-align:center;font-size:10px">' + L('اضغط للتسبيح', 'Tap to count') + '</div>'; },
      M: function () {
        var t = tas();
        return ORN + '<div style="display:flex;gap:14px;flex:1;align-items:center"><div class="ring" style="width:116px;height:116px;flex:none">' + ring(t.f, 8, '<span style="font-size:34px">' + dig(t.c) + '<small>/ ' + dig(t.n) + '</small></span>') + '</div>'
          + '<div class="grow" style="display:flex;flex-direction:column;height:100%"><div style="font-size:18px;font-weight:800" dir="rtl">' + esc(t.t) + '</div><div class="grow"></div>'
          + '<div style="display:flex;gap:8px"><span class="btn grow" style="text-align:center;font-size:15px">+' + dig(1) + '</span><span class="btn">⟳</span></div></div></div>';
      }
    },
    quran: {
      S: function () { return '<div class="head">' + L('ختمتي', 'My khatma') + '</div><div class="grow"></div><div class="ring" style="width:60px;height:60px">' + ring(0.27, 9, '<span style="font-size:15px">' + dig(27) + '%</span>') + '</div><div class="grow"></div><div style="font-size:13px;font-weight:700">' + L('يوسف · ', 'Yusuf 12:') + dig(87) + '</div>'; },
      M: function () {
        return ORN + '<div style="display:flex;flex:1;align-items:center;gap:16px"><div class="ring" style="width:110px;height:110px;flex:none">' + ring(0.27, 9, '<span style="font-size:26px">' + dig(27) + '%<small>' + L('من المصحف', 'of the Quran') + '</small></span>') + '</div>'
          + '<div class="grow" style="display:flex;flex-direction:column;height:100%"><div class="head">' + L('ختمتي', 'My khatma') + '</div><div class="tm" style="font-size:11px;margin-top:4px">' + L('وقفت عند', 'You stopped at') + '</div><div style="font-size:18px;font-weight:800">' + L('يوسف · ', 'Yusuf 12:') + dig(87) + '</div><div class="grow"></div><div class="ref" style="font-size:12px">' + L('▶ تابع القراءة', '▶ Continue reading') + '</div></div></div>';
      }
    },
    streak: {
      S: function () { return '<div class="head">' + L('المواظبة', 'Streak') + '</div><div class="grow"></div><div><span style="font:800 44px/1 ui-rounded,system-ui">' + dig(12) + '</span> <b style="font-size:13px;color:var(--ink2)">' + L('يومًا', 'days') + '</b></div><div class="tm" style="font-size:11px;color:var(--acc)">' + L('أنجزت اليوم ✓', 'Done today ✓') + '</div>' + dots(); },
      M: function () {
        return ORN + '<div style="display:flex;flex:1"><div class="grow" style="display:flex;flex-direction:column"><div class="head">' + L('المواظبة اليومية', 'Daily streak') + '</div><div><span style="font:800 40px/1 ui-rounded,system-ui">' + dig(12) + '</span> <b style="font-size:13px;color:var(--ink2)">' + L('يومًا', 'days') + '</b></div><div class="grow"></div>' + dots() + '</div><div class="vline"></div>'
          + '<div class="grow" style="display:flex;flex-direction:column"><div class="head">' + L('الحفظ', 'Hifz') + '</div><div><span style="font:800 30px/1 ui-rounded,system-ui">' + dig(5) + '</span> <b style="font-size:12px;color:var(--ink2)">' + L('أيام', 'days') + '</b></div><div class="grow"></div><div class="ref" style="font-size:12px">' + dig(148) + L(' آية محفوظة', ' ayat memorised') + '</div></div></div>';
      }
    }
  };
  function prows(m, fs) {
    return '<div style="display:flex;flex-direction:column;gap:4px">' + rowsOf(m.today).map(function (x) {
      return '<div class="prow' + (x.k === m.next.k && m.nextIsToday ? ' on' : '') + '" style="font-size:' + fs + 'px"><span class="ic">' + ICON[x.k] + '</span>' + nm(x.k) + '<span class="t">' + hm(x.t, true) + '</span></div>';
    }).join('') + '</div>';
  }
  function dots() { return '<div class="dots" style="margin-top:6px">' + [1, 1, 0, 1, 1, 1, 1].map(function (on) { return '<i class="' + (on ? 'on' : '') + '"></i>'; }).join('') + '</div>'; }
  function tas() {
    var T = null; try { T = JSON.parse(localStorage.getItem('jawna.adhkar.tasbih.v2')); } catch (e) {}
    var item = { t: 'سبحان الله', target: 33 }, c = 21;
    if (T && Array.isArray(T.items) && T.items.length) { item = T.items.filter(function (x) { return x.id === T.sel; })[0] || T.items[0]; c = ((T.cur || {})[item.id] || {}).c || 0; }
    var n = Math.max(1, item.target || 33);
    return { t: item.t, c: c, n: n, f: Math.min(1, c / n) };
  }

   
  function mrow(x, m) { var on = x.k === m.next.k && m.nextIsToday; return '<div class="r' + (on ? ' on' : '') + '"><span>' + nm(x.k) + '</span><span class="t">' + hm(x.t, false) + '<small>' + ap(placeWall(x.t)) + '</small></span></div>'; }
  function city(fs) { return o.show.city ? '<span class="city"' + (fs ? ' style="font-size:' + fs + 'px"' : '') + '>' + esc(placeName()) + '</span>' : '<span></span>'; }
  function hshort(now) { var h = hijri(now); return h.day + ' ' + h.month; }
  var MIN = {
    mday: {
      S: function (m) { return city() + '<div class="rows">' + rowsOf(m.today).map(function (x) { return mrow(x, m); }).join('') + '</div>'; },
      M: function (m, now) {
        var rows = rowsOf(m.today), a = rows.slice(0, 3), b = rows.slice(3);
        return '<div style="display:flex;justify-content:space-between">' + city() + (o.show.hijri ? '<span class="sub">' + hshort(now) + '</span>' : '') + '</div>'
          + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 26px;flex:1;margin-top:6px"><div class="rows">' + a.map(function (x) { return mrow(x, m); }).join('') + '</div><div class="rows">' + b.map(function (x) { return mrow(x, m); }).join('') + '</div></div>';
      },
      L: function (m, now) {
        var iq = iqamaAt(m);
        return '<div style="display:flex;justify-content:space-between;align-items:baseline">' + city(14) + '<span class="sub">' + weekday(now) + (o.show.hijri ? ' · ' + hshort(now) : '') + '</span></div>'
          + '<div class="rows" style="padding:10px 0">' + rowsOf(m.today).map(function (x) { return mrow(x, m); }).join('') + '</div>'
          + (o.show.countdown ? '<div class="sub">' + nm(m.next.k) + L(' بعد ', ' in ') + '<b style="color:var(--acc);direction:ltr;display:inline-block">' + countdown(m.next.t, now) + '</b></div>' : '')
          + (iq ? '<div class="sub">' + L('الإقامة ', 'Iqama ') + hm(iq, true) + '</div>' : '');
      }
    },
    mnext: {
      S: function (m) {
        var iq = iqamaAt(m);
        return city() + '<div class="grow"></div><div class="huge">' + nm(m.next.k) + '</div><div class="htime" style="color:var(--acc)">' + hm(m.next.t, false) + '<span class="ap">' + ap(placeWall(m.next.t)) + '</span></div>'
          + '<div class="sub" style="margin-top:6px">' + (iq ? L('الإقامة ', 'Iqama ') + hm(iq, true) : m.after ? L('بعدها ', 'Then ') + nm(m.after.k) + ' ' + hm(m.after.t, false) : '') + '</div>';
      },
      M: function (m) {
        var iq = iqamaAt(m), later = [], all = (day(0) || []).concat(day(1) || []), i = 0;
        for (; i < all.length && later.length < 2; i++) if (all[i].t > m.next.t) later.push(all[i]);
        return city() + '<div style="display:flex;flex:1;align-items:center;gap:20px"><div class="grow"><div class="huge">' + nm(m.next.k) + '</div><div class="htime" style="color:var(--acc)">' + hm(m.next.t, false) + '<span class="ap">' + ap(placeWall(m.next.t)) + '</span></div>'
          + (iq ? '<div class="sub">' + L('الإقامة ', 'Iqama ') + hm(iq, true) + '</div>' : '') + '</div>'
          + '<div style="width:1px;align-self:stretch;margin:8px 0;background:var(--ink2);opacity:.3"></div><div class="grow" style="display:flex;flex-direction:column;gap:10px">'
          + later.map(function (x) { return '<div class="r" style="font-size:16px"><span>' + nm(x.k) + '</span><span class="t">' + hm(x.t, false) + '<small>' + ap(placeWall(x.t)) + '</small></span></div>'; }).join('') + '</div></div>';
      }
    },
    mdate: {
      S: function (m, now) { var h = hijri(now); return '<div class="city">' + weekday(now) + '</div><div class="grow"></div><div style="font:800 52px/1 ui-rounded,system-ui">' + h.day + '</div><div style="font-size:18px;font-weight:800">' + esc(h.month) + '</div><div class="sub">' + h.year + ' · ' + gshort(now) + '</div>'; },
      M: function (m, now) {
        var h = hijri(now), r = occasion('auto', now);
        return '<div style="display:flex;justify-content:space-between"><span class="city">' + weekday(now) + '</span><span class="sub">' + gregorian(now) + '</span></div><div class="grow"></div><div style="display:flex;align-items:baseline;gap:10px"><span style="font:800 52px/1 ui-rounded,system-ui">' + h.day + '</span><span style="font-size:22px;font-weight:800">' + esc(h.month) + ' ' + h.year + '</span></div>'
          + (r ? '<div class="sub" style="margin-top:6px"><b style="color:var(--acc)">' + occName(r.key) + '</b> ' + untilText(r) + '</div>' : '');
      }
    },
    occasion: {
      S: function (m, now) {
        var hp = hparts(now);
        if (hp && hp.m === 9 && (o.occasion === 'auto' || o.occasion === 'ramadan' || o.occasion === 'fitr')) {
          var fitr = occasionNext('fitr', now);
          return '<div class="city">' + occName('ramadan') + '</div><div class="grow"></div><div style="font-size:15px;font-weight:700">' + L('اليوم', 'Day') + '</div><div style="font:800 50px/1 ui-rounded,system-ui">' + dig(hp.d) + '</div>'
            + (fitr ? '<div class="sub">' + occName('fitr') + ' ' + untilText(fitr) + '</div>' : '');
        }
        var r = occasion(o.occasion, now);
        if (!r) return '<div class="city">' + occName(o.occasion) + '</div>';
        return '<div class="city">' + occName(r.key) + '</div><div class="grow"></div><div style="display:flex;align-items:baseline;gap:6px"><span style="font:800 50px/1 ui-rounded,system-ui">' + dig(r.days) + '</span><b class="sub" style="font-size:14px">' + (en ? (r.days === 1 ? 'day' : 'days') : 'يومًا') + '</b></div>'
          + '<div style="font-size:13px;font-weight:700;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + untilText(r) + '</div><div class="sub" style="white-space:nowrap">' + ymd(r.date) + ' · ' + weekday(r.date) + '</div>';
      }
    }
  };

   
  var SZ = { S: [158, 158, 'صغير', 'Small'], M: [338, 158, 'متوسط', 'Medium'], L: [338, 354, 'كبير', 'Large'] };
  var curDraw = 'next';
  var PHOTO_KEY = 'fawz-widget-photo', photoUrl = '';
  try { photoUrl = localStorage.getItem(PHOTO_KEY) || sessionStorage.getItem(PHOTO_KEY) || ''; } catch (e) {}
   
  var PIC_URLS = {"arabesque":"/islam/widgets/img/fawz_bg_arabesque.jpg?v=e550b74b6815","dawn":"/islam/widgets/img/fawz_bg_dawn.jpg?v=7357b050d1a3","dunes":"/islam/widgets/img/fawz_bg_dunes.jpg?v=3f5657c2669b","lanterns":"/islam/widgets/img/fawz_bg_lanterns.jpg?v=c06cef6de6cb","mosque":"/islam/widgets/img/fawz_bg_mosque.jpg?v=48345afdf208","mountain":"/islam/widgets/img/fawz_bg_mountain.jpg?v=86da07611b33","night":"/islam/widgets/img/fawz_bg_night.jpg?v=98cb572790a7","oasis":"/islam/widgets/img/fawz_bg_oasis.jpg?v=6ced1e77fea3","sea":"/islam/widgets/img/fawz_bg_sea.jpg?v=0ba3dbc90247","zellige":"/islam/widgets/img/fawz_bg_zellige.jpg?v=5ccb225ceeec"};
  function picUrl(name) { return name === 'photo' ? (photoUrl || PIC_URLS.night) : (PIC_URLS[name] || '/islam/widgets/img/fawz_bg_' + name + '.jpg?v=1'); }
  function k() { var s = SIZES.filter(function (x) { return x[0] === o.size; })[0]; return s ? s[3] : 1.06; }

  function boardPreview(size, now) {
    var m = moment(now), n = m && m.next;
    if (n && n.k === 'sunrise') n = m.after;
    var iq = n && iqamaAt({next: n}), times = m ? m.today.filter(function (x) { return x.k !== 'sunrise'; }) : [];
    var col = function (label, at) { return '<div style="flex:1;text-align:center">' + esc(label) + ': ' + (at ? esc(hm(at,true)) : '—') + '<br><span style="color:#b1f399">' + (at && at > now ? esc(countdown(at,now)) : '—') + '</span></div>'; };
    return '<div class="wg w' + size + '" dir="' + widgetDirection() + '" style="background:#151b28 url(/islam/widgets/fawz-board-wide.jpg?v=080cac71b73e) center/100% 100%;color:#d3b574"><div class="in" style="padding:18px;display:flex;flex-direction:column;gap:6px">'
      + '<div style="display:flex;justify-content:space-between"><b>' + esc(hmNow(now,true)) + '</b><span>' + esc(hijri(now).day+' '+hijri(now).month+' '+hijri(now).year) + '</span></div>'
      + '<b style="text-align:center;color:white;font-size:24px">' + (n?esc(nm(n.k)):esc(L('لا تتوفر مواقيت','No prayer times'))) + '</b><div style="display:flex">'
      + col(L('الأذان','Adhan'),n&&n.t) + (iq ? col(L('الإقامة','Iqama'),iq) : '') + '</div><div style="display:flex;justify-content:space-around;margin-top:auto;border-top:1px dashed #897955;padding-top:5px">'
      + times.map(function(x){return '<span style="text-align:center;opacity:'+(x.t<=now?'.5':'1')+'">●<br>'+esc(nm(x.k))+'<br>'+esc(hm(x.t,false))+'</span>';}).join('') + '</div></div></div>';
  }
  function oneWidget(kind, size, now) {
    curDraw = kind; o = DRAFT[kind];
    if (kind === 'board') return boardPreview(size, now);
    var kd = KMAP[kind], m = moment(now), inner, attrs, style = '--k:' + k() + ';--acc:' + accent() + ';';
    var needsTimes = /^(next|day|mday|mnext)$/.test(kind);
    if (EXTRA.has(kind)) {
      inner = EXTRA.render(kind, size, m, now, extraContext());
      if (o.theme === 'image') style += 'background-image:url(' + picUrl(o.image) + ');';
      attrs = 'class="wg w' + size + '" data-theme="' + o.theme + '"';
    } else if (kd[7] === 'm') {
      inner = needsTimes && !m ? none : MIN[kind][size](m, now);
      attrs = 'class="mn w' + size + '" data-tone="' + minTone() + '"';
    } else {
      inner = needsTimes && !m ? ORN + none : W[kind][size](m, now);
      if (o.theme === 'image') style += 'background-image:url(' + picUrl(o.image) + ');';
      attrs = 'class="wg w' + size + '" data-theme="' + o.theme + '"';
    }
    if (o.theme === 'custom' && kd[7] !== 'm') style += 'background:' + (o.bg || '#0d4a37') + ';' + (lightSurface() ? '--ink:#16241e;--ink2:rgba(22,36,30,.66);--faint:rgba(22,36,30,.10);--pill:rgba(0,0,0,.06);' : '');  
    if (kd[7] === 's' && o.opacity < 100) attrs += ' data-bg-opacity="' + o.opacity + '"';
    inner = inner.split(ORN).join('');  
    return '<div ' + attrs + ' data-corner="' + o.corner + '" dir="' + widgetDirection() + '" style="' + style + '"><div class="in">' + inner + '</div></div>';
  }
  var zoom = 1;
   
  var previewMarkup = null, previewWidth = -1, previewLayout = 0, previewFitLayout = -1, previewFontEvents = false;
  function invalidatePreviewLayout() { previewLayout++; }
  function previewFontsStable() { try { return previewFontEvents && d.fonts.status === 'loaded'; } catch (_) { return false; } }
  function refitPreview() { invalidatePreviewLayout(); draw(); }
  function watchPreviewFonts() {
    try {
      var f = d.fonts; previewFontEvents = !!(f && typeof f.addEventListener === 'function');
      if (f && f.ready && typeof f.ready.then === 'function') f.ready.then(refitPreview, refitPreview);
      if (previewFontEvents) { f.addEventListener('loadingdone', refitPreview); f.addEventListener('loadingerror', refitPreview); }
    } catch (_) { previewFontEvents = false; }
  }
   
  function fitScale(wall) {
    Array.prototype.forEach.call(wall.querySelectorAll('.wg>.in,.mn>.in'), function (inn) {
      if (inn.classList.contains('wx-wrap')) return;
      var w = inn.parentNode, k = parseFloat(w.style.getPropertyValue('--k')) || 1, n = 0;
      while (inn.scrollHeight > inn.clientHeight + 1 && n++ < 8 && k > 0.6) { k = Math.max(0.6, k * Math.max(0.9, inn.clientHeight / inn.scrollHeight)); w.style.setProperty('--k', k.toFixed(3)); }
    });
  }
  function measure() { var w = $('w-wall').clientWidth - 28; zoom = w > 0 ? Math.min(1, w / 338) : 1; }
  function draw(timerOnly) {
    measure();
    var now = new Date(), kd = KMAP[cur], h = '';
    kd[8].forEach(function (s) {
      var z = SZ[s], cellZoom = Math.min(1, Math.max(1, $('w-wall').clientWidth - 28) / z[0]);
      h += '<div class="wc-cell"><div class="wc-fit" style="width:' + Math.floor(z[0] * cellZoom) + 'px;height:' + Math.floor(z[1] * cellZoom) + 'px">'
        + '<div style="position:absolute;left:0;top:0;transform:scale(' + cellZoom + ');transform-origin:0 0">' + oneWidget(cur, s, now) + '</div></div><small>' + (en ? z[3] : z[2]) + '</small></div>';
    });
    var wall = $('w-wall'), width = wall.clientWidth;
     
    var sameTimer = timerOnly === true && cur !== 'dhikr' && previewFontsStable() && h === previewMarkup && width === previewWidth && previewFitLayout === previewLayout;
    if (!sameTimer) {
      var wf = d.activeElement && d.activeElement.classList.contains('wx-open'), ws = wf ? d.activeElement.closest('.wg').className : '';
      wall.innerHTML = h;
      wall.querySelectorAll('[data-bg-opacity]').forEach(function (node) {
        var bg = d.createElement('span'), overlay = getComputedStyle(node,'::before').backgroundImage;
        bg.className = 'wg-opacity-background'; bg.setAttribute('aria-hidden','true');
        bg.style.background = getComputedStyle(node).background;
        if (overlay && overlay !== 'none') {
          var mask = d.createElement('span'); mask.style.backgroundImage=overlay; bg.appendChild(mask);
        }
        bg.style.opacity = String(Number(node.dataset.bgOpacity)/100);
        node.prepend(bg); node.classList.add('wg-opacity-preview');
      });
      EXTRA.fit(wall, cur, extraContext());
      fitScale(wall);  
      if (wf) { var wb = Array.prototype.find.call(wall.querySelectorAll('.wx-open'), function (e) { return !e.hidden && e.closest('.wg').className === ws; }); if (wb) wb.focus({ preventScroll: true }); }
      previewMarkup = h; previewWidth = wall.clientWidth; previewFitLayout = previewLayout;
    }
    o = DRAFT[cur]; curDraw = cur;
  }

   
  function sec(id, title, body, foot) {
    return '<section class="j-section wc-sec" id="' + id + '"><h2 class="j-section-header">' + esc(title) + '</h2>' + body + (foot ? '<p class="j-section-footer">' + esc(foot) + '</p>' : '') + '</section>';
  }
  function chipRow(field, list, extra) {
    return '<div class="wg-chips" role="radiogroup" data-f="' + field + '">' + list.map(function (x) {
      return '<button type="button" class="wg-chip" role="radio" data-v="' + x[0] + '" aria-checked="' + String(String(K()[field]) === String(x[0])) + '">' + (extra ? extra(x) : '') + '<span' + (field === 'digits' ? ' data-keep-digits' : '') + '>' + esc(en ? x[2] : x[1]) + '</span></button>';
    }).join('') + '</div>';
  }
  function options() {
    var kd = KMAP[cur], x = K(), op = kd[9], h = '', plat = platform();
    if (kd[7] === 's') {
      if (window.JawnaLab && JawnaLab.on('widgets2')) h += '<div class="wg-chips"><button type="button" class="wg-chip wg-chip--photo" id="c-photo"><svg class="ji" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-image"/></svg>' + L('صورتك', 'Your photo') + '</button>' + (photoUrl || RAW.photoAt ? '<button type="button" class="wg-chip" id="c-photo-remove">' + L('إزالة الصورة', 'Remove photo') + '</button>' : '') + '</div>';
      h += sec('o-theme', L('النمط', 'Style'), chipRow('theme', THEMES.filter(function (t) { return LOOKS || !NEWLOOK[t[0]] || t[0] === x.theme; }), function (t) {
        var bg = { frost: 'linear-gradient(135deg,rgba(255,255,255,.75),rgba(200,210,220,.55))', custom: x.bg || 'conic-gradient(#f44,#fd4,#4d6,#4cf,#64f,#f4c,#f44)', see: 'repeating-conic-gradient(#ccc 0 25%,#fff 0 50%) 0 0/8px 8px',   green: 'linear-gradient(160deg,#0d4a37,#06281e)', light: '#f5f4ee', dark: '#111513', gold: 'linear-gradient(135deg,#f7e9be,#c2933a)', glass: 'linear-gradient(135deg,rgba(111,211,168,.6),rgba(227,189,107,.5))', image: 'url(/islam/widgets/img/fawz_bg_night.jpg?v=98cb572790a7) center/cover' }[t[0]];
        return '<i class="sw" style="background:' + bg + '"></i>';
      }));
      if (x.theme === 'image') h += sec('o-image', L('الصورة', 'Picture'), '<div class="wg-pics" role="radiogroup" id="c-image"></div>');
      if (x.theme === 'custom') h += sec('o-bg', L('لون الخلفية', 'Background'), '<div class="wg-chips"><label class="wg-chip wg-chip--color" aria-checked="' + String(!!x.bg) + '"><i' + (x.bg ? ' style="background:' + x.bg + '"' : '') + '></i><span>' + L('اختر لونًا', 'Pick a color') + '</span><input type="color" id="c-bg" value="' + (x.bg || '#0d4a37') + '" aria-label="' + L('لون الخلفية', 'Background color') + '"></label></div>');  
      if (LOOKS && (x.theme === 'see' || x.theme === 'frost')) {
        h += sec('o-see', L('صورة الشاشة', 'Home Screen'), '<div class="wg-chips"><button type="button" class="wg-chip" id="c-see"><span>' + L('اختر لقطة شاشة فارغة', 'Pick an empty screenshot') + '</span></button></div>', L('أعدها بعد تغيير الخلفية.', 'Redo after a wallpaper change.'));
        h += sec('o-spot', L('مكان الودجة', 'Widget position'), chipRow('spot', SPOTS));
      }
    } else {
      h += sec('o-mode', L('المظهر', 'Appearance'), chipRow('mode', TONES), L('شفاف وضبابي وملوّن تظهر فوق خلفية الشاشة. «حسب النظام» يتبع الوضع الداكن.', 'Clear, frosted and tinted sit on your wallpaper. “System” follows dark mode.'));
    }
    var accents = ACCENTS;
    h += sec('o-accent', L('لون التمييز', 'Accent color'), '<div class="wg-chips" role="radiogroup" data-f="accent">' + accents.map(function (a) {
      return '<button type="button" class="wg-chip" role="radio" data-v="' + a[0] + '" aria-checked="' + String(x.accent === a[0]) + '"><i style="background:' + a[3] + '"></i><span>' + esc(en ? a[2] : a[0] === 'rose' && !arUi() ? 'زهري' : a[1]) + '</span></button>';  
    }).join('') + '<label class="wg-chip wg-chip--color" role="radio" aria-checked="' + String(x.accent === 'custom') + '"><i' + (x.accent === 'custom' ? ' style="background:' + x.hex + '"' : '') + '></i><span>' + L('لون آخر', 'Custom') + '</span>'
      + '<input type="color" id="c-hex" value="' + (x.hex || '#3aa0ff') + '" aria-label="' + L('اختر لونًا', 'Pick a color') + '"></label></div>');
     
    if (!en) h += sec('o-size', L('حجم الخط', 'Text size'), chipRow('size', SIZES)); else h += sec('o-size', L('حجم الخط', 'Text size'), '<div class="wg-chips" role="radiogroup" data-f="size">' + SIZES.map(function (s, i) { var w = esc(en ? s[2] : s[1]); return '<button type="button" class="wg-chip" role="radio" data-v="' + s[0] + '" aria-checked="' + String(String(x.size) === String(s[0])) + '" aria-label="' + w + '" title="' + w + '" data-no-i18n><span aria-hidden="true" style="font-size:' + [0.8, 1, 1.22, 1.46][i] + 'em">' + 'A' + '</span></button>'; }).join('') + '</div>');
    if (kd[7] === 's' && cur !== 'board') {
      h += sec('o-opacity', L('عتامة الخلفية', 'Background opacity'),
        '<div class="wg-opacity-control"><input id="widget-opacity" aria-label="'+esc(L('عتامة الخلفية','Background opacity'))+'" type="range" min="0" max="100" step="1" value="'+x.opacity+'"><output for="widget-opacity">'+x.opacity+'%</output></div>');
    }
    h += sec('o-digits', L('الأرقام', 'Digits'), chipRow('digits', [['latin', '123', '123'], ['arabic', '١٢٣', '١٢٣']]));
    if (op.clock) h += sec('o-clock', L('الساعة', 'Clock'), chipRow('clock', CLOCKS));
    if (op.list) h += sec('o-list', L('قائمة الصلوات', 'Prayer list'), chipRow('list', [[5, 'الخمس فقط', 'Five prayers'], [6, 'مع الشروق', 'With sunrise']]));
    if (op.dhikr) h += sec('o-dhikr', L('الأذكار', 'Adhkar'), chipRow('dhikr', DHIKRS), L('«حسب الوقت»: الصباح من ٣ فجرًا إلى ٣ عصرًا ثم المساء.', '“By the time”: morning from 3 am to 3 pm, then evening.'));
    if (op.occasion) h += sec('o-occ', L('المناسبة', 'Occasion'), chipRow('occasion', OCCS));
    var showList = (op.show || []).concat(STAR && kd[7] === 's' && cur !== 'monthcalendar' ? ['star'] : []);  
    if (showList.length) {
      var parts = showList.filter(function (p) { return p !== 'seconds' || x.show.countdown; });
      h += sec('o-show', L('ما يظهر في الودجة', 'Show in the widget'), '<ul class="j-list wc-sw">' + parts.map(function (p) {
        return '<li><label class="j-row"><span class="j-row__body"><span class="j-row__title">' + esc(PARTS[p][en ? 1 : 0]) + '</span></span><input type="checkbox" class="j-switch" role="switch" data-part="' + p + '"' + (x.show[p] ? ' checked' : '') + '></label></li>';
      }).join('') + '</ul>', plat === 'android' && x.show.countdown && !x.show.seconds ? L('على أندرويد يبقى العد بالثواني.', 'On Android the countdown keeps its seconds.') : '');
    }
    h += sec('o-corner', L('الحواف', 'Corners'), chipRow('corner', CORNERS), plat === 'ios' || !plat ? L('على iPhone شكل حواف الودجة يحدده النظام.', 'On iPhone the system sets the widget corners.') : '');
    h += '<section class="j-section"><ul class="j-list"><li><button type="button" class="j-row" id="o-all" style="width:100%;background:none;border:0;font:inherit;color:var(--j-tint);text-align:start;cursor:pointer"><span class="j-row__body"><span class="j-row__title" style="color:var(--j-tint)">'
      + L('استخدم هذا الشكل لكل الودجات', 'Use this look for all widgets') + '</span><span class="j-row__sub">' + L('النمط واللون والخط والأرقام والساعة والحواف', 'Same style on every widget') + '</span></span></button></li></ul></section>';
    $('w-opts').innerHTML = EXTRA.options(cur, extraContext()) + h;
    if (x.theme === 'image' && kd[7] === 's') pics();
    wire();
  }
  function setField(f, v) {
    var x = K();
    if (f === 'list') v = +v;
    x[f] = v;
    if (f === 'accent') x.hex = '';
    changed(f === 'theme' || f === 'mode');
  }
  function wire() {
    var opacity = $('widget-opacity');
    if (opacity) opacity.oninput = function () {
      K().opacity = Number(opacity.value);
      opacity.nextElementSibling.textContent = opacity.value + '%'; changed(false,true);
    };
    EXTRA.wire($('w-opts'), cur, extraContext(), function (rebuild) { changed(rebuild); });
    Array.prototype.forEach.call($('w-opts').querySelectorAll('.wg-chips[data-f]'), function (box) {
      var f = box.getAttribute('data-f');
      Array.prototype.forEach.call(box.querySelectorAll('button[data-v]'), function (b) {
        b.addEventListener('click', function () { setField(f, b.getAttribute('data-v')); });
      });
    });
    if ($('c-photo')) $('c-photo').onclick = pickPhoto;
    if ($('c-photo-remove')) $('c-photo-remove').onclick = removePhoto;
    var bgx = $('c-bg');  
    if (bgx) { var onBg = function () { var x = K(), lab = bgx.parentNode; x.bg = String(bgx.value).toLowerCase(); lab.setAttribute('aria-checked', 'true'); lab.querySelector('i').style.background = x.bg; draw(); bar(); picker(); }; bgx.addEventListener('input', onBg); bgx.addEventListener('change', onBg); }
    var seeb = $('c-see'); if (seeb) seeb.addEventListener('click', function () { seeFile().click(); });
    var hx = $('c-hex');
    if (hx) {
      var onHex = function () { var x = K(); x.accent = 'custom'; x.hex = String(hx.value).toLowerCase(); changed(false, true); };
      hx.addEventListener('input', onHex); hx.addEventListener('change', onHex);
    }
    Array.prototype.forEach.call($('w-opts').querySelectorAll('input[data-part]'), function (c) {
      c.addEventListener('change', function () { K().show[c.getAttribute('data-part')] = c.checked; changed(c.getAttribute('data-part') === 'countdown'); });
    });
    $('o-all').addEventListener('click', function () {
      var x = K(), isS = KMAP[cur][7] === 's';
      KINDS.forEach(function (kd) {
        var y = DRAFT[kd[0]];
        ['accent', 'hex', 'size', 'digits', 'corner'].forEach(function (f) { y[f] = x[f]; });
        if (KMAP[kd[0]][9].clock && KMAP[cur][9].clock) y.clock = x.clock;
        if (isS && kd[7] === 's') { y.theme = x.theme; y.image = x.image; y.bg = x.bg; y.opacity = x.opacity; }
        if (!isS && kd[7] === 'm') y.mode = x.mode;
      });
      changed(false);
      toast(L('اضغط «تطبيق» لحفظها لكل الودجات', 'Tap Apply to save for all widgets'));
    });
  }
   
  function changed(rebuild, light) {
    if (rebuild) options();
    else if (!light) syncChecks();
    else { var lab = $('w-opts').querySelector('.wg-chip--color'); if (lab) { lab.setAttribute('aria-checked', 'true'); lab.querySelector('i').style.background = K().hex; } syncChecks(true); }
    draw(); bar(); picker();
  }
  function syncChecks(skipColor) {
    var x = K();
    Array.prototype.forEach.call($('w-opts').querySelectorAll('.wg-chips[data-f]'), function (box) {
      var f = box.getAttribute('data-f');
      Array.prototype.forEach.call(box.querySelectorAll('button[data-v]'), function (b) { b.setAttribute('aria-checked', String(String(x[f]) === b.getAttribute('data-v'))); });
      if (f === 'accent' && !skipColor) { var lab = box.querySelector('.wg-chip--color'); if (lab) lab.setAttribute('aria-checked', String(x.accent === 'custom')); }
    });
  }

  function pics() {
    var box = $('c-image'); if (!box) return; box.innerHTML = '';
    IMAGES.forEach(function (im) {
      var b = d.createElement('button'), isPhoto = im[0] === 'photo';
      b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', en ? im[2] : im[1]);
      b.className = 'wg-pic' + (isPhoto && !photoUrl ? ' wg-pic--photo' : '');
      b.setAttribute('aria-checked', String(K().image === im[0]));
      if (!isPhoto || photoUrl) b.style.backgroundImage = 'url(' + picUrl(im[0]) + ')';
      b.innerHTML = (isPhoto && !photoUrl ? '<svg class="ji" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-image"/></svg>' : '') + '<span>' + esc(en ? im[2] : im[1]) + '</span>';
      b.addEventListener('click', function () {
        if (isPhoto) {
          pickPhoto(); return;
        }
        K().image = im[0]; pics(); draw(); bar(); picker();
      });
      box.appendChild(b);
    });
  }

  function toast(t) { if (window.JawnaUI && JawnaUI.toast) JawnaUI.toast(t); else alert(t); }

  function pickPhoto() {
    if (!native || !native.setPhoto) { toast(L('صورتك متاحة داخل تطبيق المطوع.', 'Your own photo works in the Al Mutawwa app.')); return; }
    $('photo-file').click();
  }
  function removePhoto() {
    if (!native || !native.setPhoto) return;
    Promise.resolve().then(function () { return native.setPhoto(null); }).then(function () {
      photoUrl = ''; delete RAW.photoAt;
      try { localStorage.removeItem(PHOTO_KEY); sessionStorage.removeItem(PHOTO_KEY); var r = readRaw(); delete r.photoAt; localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) {}
      KINDS.forEach(function (kd) { if (DRAFT[kd[0]].image === 'photo') DRAFT[kd[0]].image = 'night'; });
      changed(true); toast(L('تمت إزالة الصورة', 'Photo removed'));
    }).catch(function () { toast(L('تعذّر إزالة الصورة', 'Could not remove the photo')); });
  }
   
  function thumbnail(canvas) {
    var small = d.createElement('canvas'), scale = Math.min(1, 320 / Math.max(canvas.width, canvas.height)), data;
    small.width = Math.max(1, Math.round(canvas.width * scale)); small.height = Math.max(1, Math.round(canvas.height * scale));
    small.getContext('2d').drawImage(canvas, 0, 0, small.width, small.height);
    for (var q = 0.8; q >= 0.2; q -= 0.1) { data = small.toDataURL('image/jpeg', q); if (data.length <= 60 * 1024) return data; }
    small.width = Math.max(1, Math.round(small.width / 2)); small.height = Math.max(1, Math.round(small.height / 2));
    small.getContext('2d').drawImage(canvas, 0, 0, small.width, small.height);
    return small.toDataURL('image/jpeg', 0.5);
  }
  function onPhotoLegacy(file) {
    if (!file) return;
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () {
      var z = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight)), cv = d.createElement('canvas');
      cv.width = Math.round(img.naturalWidth * z); cv.height = Math.round(img.naturalHeight * z);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      var data = cv.toDataURL('image/jpeg', 0.85);
      native.setPhoto(data).then(function () {
        photoUrl = data; K().image = 'photo';
        try { sessionStorage.setItem('fawz-widget-photo', data); } catch (e) {}
        var r = readRaw(); r.photoAt = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) {}
        pics(); draw(); bar(); picker();
        toast(L('تم حفظ الصورة للودجات', 'Photo saved for your widgets'));
      }).catch(function () { toast(L('تعذّر حفظ الصورة', 'Could not save the photo')); });
    };
    img.onerror = function () { URL.revokeObjectURL(url); toast(L('تعذّر فتح الصورة', 'Could not open the photo')); };
    img.src = url;
  }

  function onPhoto(file) {
    if (!(window.JawnaLab && JawnaLab.on('widgets2'))) { onPhotoLegacy(file); return; }
    if (!file) return;
    var kind = cur, img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () { URL.revokeObjectURL(url); cropPhoto(img, kind); };
    img.onerror = function () { URL.revokeObjectURL(url); toast(L('تعذّر فتح الصورة', 'Could not open the photo')); };
    img.src = url;
  }
  function cropPhoto(img, kind) {
    var previous = d.activeElement, dialog = d.createElement('dialog'), sizes = KMAP[kind][8], size = sizes[0];
    dialog.className = 'wc-crop'; dialog.dir = widgetDirection(); dialog.setAttribute('aria-labelledby', 'crop-title');
    dialog.innerHTML = '<h2 id="crop-title">' + L('قصّ صورتك', 'Crop your photo') + '</h2><p>' + L('اسحب لتغيير الموضع، وكبّر بإصبعين أو بالمؤشر.', 'Drag to position. Pinch or use the slider to zoom.') + '</p><div class="wg-chips crop-sizes"></div><canvas></canvas><label>' + L('التكبير', 'Zoom') + '<input type="range" min="1" max="4" step="0.01" value="1"></label><div class="wg-chips"><button type="button" class="wg-chip crop-done">' + L('تم', 'Done') + '</button><button type="button" class="wg-chip crop-cancel">' + L('إلغاء', 'Cancel') + '</button></div>';
    d.body.appendChild(dialog);
    var cv = dialog.querySelector('canvas'), ctx = cv.getContext('2d'), slider = dialog.querySelector('input'), done = dialog.querySelector('.crop-done');
    var zoom = 1, x = 0, y = 0, points = {}, busy = false;
    function paint() {
      var base = Math.max(cv.width / img.naturalWidth, cv.height / img.naturalHeight), scale = base * zoom;
      var w = img.naturalWidth * scale, h = img.naturalHeight * scale;
      x = Math.max((cv.width - w) / 2, Math.min((w - cv.width) / 2, x));
      y = Math.max((cv.height - h) / 2, Math.min((h - cv.height) / 2, y));
      ctx.drawImage(img, (cv.width - w) / 2 + x, (cv.height - h) / 2 + y, w, h);
    }
    function resize() {
      cv.width = size === 'S' ? 600 : 900; cv.height = size === 'M' ? Math.round(900 * 158 / 338) : size === 'L' ? Math.round(900 * 354 / 338) : 600;
      zoom = 1; slider.value = '1'; x = y = 0; points = {}; paint();
      Array.prototype.forEach.call(dialog.querySelectorAll('.crop-sizes button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.size === size)); });
    }
    sizes.forEach(function (v) { var b = d.createElement('button'); b.type = 'button'; b.className = 'wg-chip'; b.dataset.size = v; b.textContent = v === 'S' ? L('صغير', 'Small') : v === 'M' ? L('متوسط', 'Medium') : L('كبير', 'Large'); b.onclick = function () { size = v; resize(); }; dialog.querySelector('.crop-sizes').appendChild(b); });
    slider.oninput = function () { zoom = +slider.value; paint(); };
    cv.onpointerdown = function (e) { cv.setPointerCapture(e.pointerId); points[e.pointerId] = { x: e.clientX, y: e.clientY }; };
    cv.onpointermove = function (e) {
      var old = points[e.pointerId]; if (!old) return;
      var before = Object.keys(points).map(function (k) { return points[k]; });
      points[e.pointerId] = { x: e.clientX, y: e.clientY };
      var after = Object.keys(points).map(function (k) { return points[k]; });
      if (before.length === 2) {
        var dist = function (p) { return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); }, a = dist(before);
        if (a > 0) zoom = Math.max(1, Math.min(4, zoom * dist(after) / a)); slider.value = zoom;
      } else { var r = cv.getBoundingClientRect(); x += (e.clientX - old.x) * cv.width / r.width; y += (e.clientY - old.y) * cv.height / r.height; }
      paint();
    };
    cv.onpointerup = cv.onpointercancel = cv.onlostpointercapture = function (e) { delete points[e.pointerId]; };
    function close() { if (busy) return; dialog.close(); }
    dialog.querySelector('.crop-cancel').onclick = close;
    dialog.oncancel = function (e) { if (busy) e.preventDefault(); };
    dialog.onclose = function () { dialog.remove(); if (previous && previous.isConnected) previous.focus(); };
    done.onclick = function () {
      if (busy) return; busy = true; done.disabled = true;
      var data, thumb;
      try { data = cv.toDataURL('image/jpeg', 0.85); thumb = thumbnail(cv); if (thumb.length > 60 * 1024) throw new Error('thumbnail'); }
      catch (e) { busy = false; done.disabled = false; toast(L('تعذّر تجهيز الصورة', 'Could not prepare the photo')); return; }
      Promise.resolve().then(function () { return native.setPhoto(data); }).then(function () {
        photoUrl = thumb; DRAFT[kind].theme = 'image'; DRAFT[kind].image = 'photo';
        try { localStorage.setItem(PHOTO_KEY, thumb); sessionStorage.removeItem(PHOTO_KEY); } catch (e) { toast(L('تعذّر حفظ المعاينة على الجهاز', 'Could not store the preview on this device')); }
        var r = readRaw(); r.photoAt = Date.now(); RAW.photoAt = r.photoAt;
        try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) {}
        busy = false; close(); changed(true);
        toast(L('تم حفظ الصورة. اضغط «تطبيق» لحفظ النمط.', 'Photo saved. Tap Apply to save the style.'));
      }).catch(function () { busy = false; done.disabled = false; toast(L('تعذّر حفظ الصورة', 'Could not save the photo')); });
    };
    resize(); dialog.showModal();
  }

   
  function seeFile() {
    var f = $('see-file'); if (f) return f;
    f = d.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.id = 'see-file'; f.hidden = true; d.body.appendChild(f);
    f.addEventListener('change', function () { onSee(f.files && f.files[0]); f.value = ''; });
    return f;
  }
  function onSee(file) {
    if (!file || !native || !native.setSee) return;
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () {
      var cv = d.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight;
      cv.getContext('2d').drawImage(img, 0, 0); URL.revokeObjectURL(url);
      native.setSee(cv.toDataURL('image/jpeg', 0.92)).then(function () {
        var r = readRaw(); r.seeAt = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) {}
        toast(L('تم. اضغط «تطبيق»', 'Done. Tap Apply'));
      }).catch(function (e) {
        var c = e && e.code;
        toast(c === 'SIZE' ? L('استخدم لقطة شاشة من هذا الجهاز', 'Use a screenshot from this phone') : c === 'DEVICE' ? L('هذا الجهاز غير مدعوم بعد', 'This phone is not supported yet') : L('تعذّر الحفظ', 'Could not save'));
      });
    };
    img.onerror = function () { URL.revokeObjectURL(url); toast(L('تعذّر فتح الصورة', 'Could not open the photo')); };
    img.src = url;
  }
   
  function boardProbe() {
    try {
      var A = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
      if (!native || native.platform !== 'android' || KMAP.board || !A || !A.getInfo) return;
      A.getInfo().then(function (i) {
        if (parseInt(i && i.build, 10) < 23 || !i || !/^\d+$/.test(String(i.build)) || KMAP.board) return;
        var kd = ['board', 'i-clock', '--j-c-gold', 'لوحة المواقيت', 'Prayer board', 'الأذان والإقامة والصلوات الخمس', 'Adhan, iqama and five prayers', 's', ['M', 'L'], {clock: 1, show: ['city', 'hijri', 'countdown', 'iqama']}];
        KINDS.push(kd); KMAP.board = kd;
        DRAFT.board = clean(RAW.kinds && RAW.kinds.board); SAVED.board = clone(DRAFT.board);
        render();
      }, function () {});
    } catch (e) {}
  }
  function looksProbe() {
    try {
      var C = window.Capacitor, A = C && C.Plugins && C.Plugins.App;
      if (LOOKS || !native || native.platform !== 'ios' || !native.setSee || !A || !A.getInfo) return;
      A.getInfo().then(function (i) { var b = parseInt(i && i.build, 10); if (b >= 15) { LOOKS = true; STAR = false;   options(); draw(); } }, function () {});
    } catch (e) {}
  }

   
  function picker() {
    var box = $('w-pick'), h = '';
    KINDS.forEach(function (kd) {
      h += '<button type="button" class="wc-kind" role="tab" data-k="' + kd[0] + '" aria-selected="' + String(kd[0] === cur) + '" style="--c:var(' + kd[2] + ')"><svg class="ji" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#' + kd[1] + '"/></svg>'
        + esc(en ? kd[4] : kd[3]) + (kindDirty(kd[0]) ? '<span class="dot" aria-label="' + L('غير مطبّق', 'not applied') + '"></span>' : '') + '</button>';
    });
    var sx = box.scrollLeft, initial = box.hasAttribute('data-w-static'), first = initial || !box.firstChild;
    var tabs = box.querySelectorAll('.wc-kind'), reusable = initial && tabs.length === KINDS.length;
    if (reusable) for (var i = 0; i < tabs.length; i++) if (tabs[i].getAttribute('data-k') !== KINDS[i][0] || !tabs[i].querySelector('.wc-kind-label')) { reusable = false; break; }
    if (reusable) {
       
      Array.prototype.forEach.call(tabs, function (b, i) {
        b.setAttribute('aria-selected', String(KINDS[i][0] === cur));
        b.querySelector('.wc-kind-label').textContent = en ? KINDS[i][4] : KINDS[i][3];
      });
    } else box.innerHTML = h;
    box.removeAttribute('data-w-static'); box.scrollLeft = sx;  
    if (first) { var sel = box.querySelector('[aria-selected=true]'); if (sel && sel.scrollIntoView) try { sel.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} }
    Array.prototype.forEach.call(box.querySelectorAll('.wc-kind'), function (b) {
      b.addEventListener('click', function () {
        cur = b.getAttribute('data-k'); try { sessionStorage.setItem('fawz.widgets.kind', cur); } catch (e) {}
        picker(); options(); draw(); caption();
      });
    });
  }
   
  function addNow() {
    var an = $('w-addnow'), st = $('w-stage');
    if (!an && st) { an = d.createElement('div'); an.id = 'w-addnow'; an.className = 'wc-addnow'; st.parentNode.insertBefore(an, st.nextSibling); }
    if (!an) return;
    var kd = KMAP[cur], ok = kd && platform() === 'android' && native && native.canPin && widgetSupported(cur);
    an.hidden = !ok; if (!ok) { an.innerHTML = ''; return; }
    var n = installed[cur] || 0;
    an.innerHTML = '<button type="button" class="j-btn j-btn--primary j-btn--block wc-addnow__btn">' + esc(L('أضف «' + kd[3] + '» للشاشة الرئيسية', 'Add “' + kd[4] + '” to home screen')) + '</button>'
      + (n ? '<p class="wc-addnow__note">' + esc(L('موجودة على شاشتك ✓', 'Already on your screen ✓')) + '</p>' : '');
    var btn = an.querySelector('button');
    btn.addEventListener('click', function () {
      btn.disabled = true;
      native.pin(cur).then(function (r) {
        if (r && r.requested === false) toast(L('اضغط مطولًا على الشاشة الرئيسية ← الأدوات ← المطوع', 'Touch and hold the home screen → Widgets → Al Mutawwa'));
        else toast(L('اضغط «إضافة» في النافذة التي ظهرت', 'Tap Add on the sheet that opened'));
        setTimeout(refreshInstalled, 4000);
      }).catch(function () { toast(L('اضغط مطولًا على الشاشة الرئيسية ← الأدوات ← المطوع', 'Touch and hold the home screen → Widgets → Al Mutawwa')); })
        .then(function () { btn.disabled = false; });
    });
  }
  function caption() { var kd = KMAP[cur]; $('w-cap').textContent = widgetLabel(kd[5], kd[6]) + (EXTRA.has(cur) || !/^(next|day|mday|mnext)$/.test(cur)   ? '' : ' · ' + widgetLabel('بمواقيت اليوم الحقيقية', "today's times"  )); addNow(); }
  function bar() {
    var dt = dirty(), b = $('w-apply');
    b.textContent = EXTRA.has(cur) && !widgetSupported(cur) ? (dt ? L('حفظ المعاينة', 'Save preview') : L('المعاينة محفوظة ✓', 'Preview saved ✓')) : (dt ? L('تطبيق', 'Apply') : L('مطبّق ✓', 'Applied ✓'));
    b.disabled = !dt;
    $('w-reset').textContent = L('افتراضي', 'Default');
    $('w-reset').disabled = JSON.stringify(DRAFT[cur]) === JSON.stringify(defaults());
  }

   
  var installed = {};
  function kinds() {
    var box = $('w-kinds'), plat = platform(), canPin = native && native.canPin;
    box.innerHTML = '';
    KINDS.forEach(function (kd) {
      var li = d.createElement('li'), n = installed[kd[0]] || 0;
      li.innerHTML = '<div class="j-row"><span class="j-row__icon" style="--c:var(' + kd[2] + ')"><svg class="ji" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#' + kd[1] + '"/></svg></span>'
        + '<span class="j-row__body"><span class="j-row__title">' + esc(en ? kd[4] : kd[3]) + (n ? '<span class="wg-count">✓ ' + dig(n) + '</span>' : '') + '</span><span class="j-row__sub">' + esc(en ? kd[6] : kd[5]) + '</span></span>'
        + (native && EXTRA.has(kd[0]) && !widgetSupported(kd[0]) ? '<span class="wg-later">' + L('التحديث القادم', 'Next update') + '</span>' : '')  
        + (plat === 'android' && canPin && widgetSupported(kd[0]) ? '<button class="wg-add" type="button">' + L('إضافة', 'Add') + '</button>' : '') + '</div>';
      var btn = li.querySelector('.wg-add');
      if (btn) btn.addEventListener('click', function () {
        btn.disabled = true;
        native.pin(kd[0]).then(function () { setTimeout(refreshInstalled, 4000); }).catch(function () { toast(L('أضف الودجة من الشاشة الرئيسية', 'Add it from the home screen')); })
          .then(function () { btn.disabled = false; });
      });
      box.appendChild(li);
    });
    $('h-add').textContent = L('أضف ودجة', 'Add a widget'); addNow();
    $('f-add').textContent = plat === 'android' ? L('أو اضغط مطولًا على الشاشة الرئيسية ← الأدوات (Widgets) ← المطوع.', 'Or touch and hold the home screen → Widgets → Al Mutawwa.')
      : plat === 'ios' ? L('على iPhone تُضاف الودجة من الشاشة الرئيسية (الخطوات تحت).', 'On iPhone you add widgets from the Home Screen (steps below).')
      : L('الودجات متاحة في تطبيق المطوع على iPhone وAndroid.', 'Widgets are in the Al Mutawwa app for iPhone and Android.');
    how();
    iftar();
  }
  

  function iftar() {
    var C = window.Capacitor, JA = C && C.Plugins && C.Plugins.JawnaAlarm, ok = false;
    try { var H = C && C.PluginHeaders; if (H) for (var i = 0; i < H.length; i++) if (H[i] && H[i].name === 'JawnaAlarm') { ok = (H[i].methods || []).some(function (m) { return m && m.name === 'iftarLive'; }); break; } } catch (e) {}
    if (!ok || !JA || platform() !== 'ios' || $('s-iftar')) return;
    var how0 = $('s-how'); if (!how0) return;
    JA.iftarLive({}).then(function (r) {
      if (!r || $('s-iftar')) return;
      var s = d.createElement('section'); s.className = 'j-section'; s.id = 's-iftar';
      s.innerHTML = '<ul class="j-list"><li><label class="j-row"><span class="j-row__body"><span class="j-row__title">' + esc(L('عدّاد المغرب في رمضان', 'Ramadan Maghrib countdown')) + '</span><span class="j-row__sub">'
        + esc(L('على شاشة القفل في الساعة الأخيرة قبل المغرب، ويتوقف عند المغرب.', 'On the Lock Screen in the last hour before Maghrib; it stops at Maghrib.')) + '</span></span><input type="checkbox" class="j-switch" role="switch" id="w-iftar"' + (r.on ? ' checked' : '') + '></label></li></ul>';
      how0.parentNode.insertBefore(s, how0);
      $('w-iftar').addEventListener('change', function (e) { JA.iftarLive({ on: !!e.target.checked }).catch(function () {}); });
    }).catch(function () {});
  }
  function how() {
    var plat = platform(), h = '';
    var ios = '<div class="wc-how__card"><h3> iPhone</h3><ol>'
      + L('<li>اضغط مطولًا على مكان فارغ في الشاشة الرئيسية حتى تهتز الأيقونات.</li><li>اضغط «تعديل» ثم «إضافة أداة».</li><li>ابحث عن «المطوع» واختر الودجة والحجم ثم «إضافة أداة».</li><li>للشاشة المقفلة: اضغط مطولًا عليها ← «تخصيص» ← الشاشة المقفلة ← أضف ودجة المطوع.</li>',
        '<li>Touch and hold an empty spot on the Home Screen until the icons jiggle.</li><li>Tap Edit, then Add Widget.</li><li>Search “Al Mutawwa”, pick the widget and size, then Add Widget.</li><li>Lock Screen: touch and hold it → Customize → Lock Screen → add an Al Mutawwa widget.</li>')
      + '</ol><p>' + L('الودجة تتبع اختياراتك هنا بعد «تطبيق». ولتغيير ودجة واحدة فقط: اضغط عليها مطولًا ← «تعديل الأداة».', 'The widget follows your choices here after Apply. To change just one widget: touch and hold it → Edit Widget.') + '</p></div>';
    var andr = '<div class="wc-how__card"><h3>Android</h3><ol>'
      + L('<li>' + (plat === 'android' ? 'اضغط «إضافة» بجانب الودجة في القائمة فوق، أو:' : 'من التطبيق: الإعدادات ← الودجات ← «إضافة»، أو:') + '</li><li>اضغط مطولًا على مكان فارغ في الشاشة الرئيسية ← «الأدوات» (Widgets).</li><li>ابحث عن «المطوع» واسحب الودجة إلى الشاشة، ثم غيّر حجمها بالسحب.</li>',
        '<li>' + (plat === 'android' ? 'Tap Add next to a widget in the list above, or:' : 'In the app: Settings → Widgets → Add, or:') + '</li><li>Touch and hold an empty spot on the home screen → Widgets.</li><li>Find “Al Mutawwa”, drag the widget to the screen, then resize it.</li>')
      + '</ol><p>' + L('ولتغيير ودجة واحدة: اضغط عليها مطولًا ← الإعدادات.', 'To change one widget: touch and hold it → settings.') + '</p></div>';
    if (plat === 'ios') h = ios; else if (plat === 'android') h = andr; else h = ios + andr + '<div class="wc-how__card"><p style="margin:0">' + L('لست في التطبيق؟ نزّل المطوع، ثم افتح الإعدادات ← الودجات. اختياراتك هنا محفوظة في هذا المتصفح فقط.', 'Not in the app? Get Al Mutawwa, then open Settings → Widgets. Choices here stay in this browser only.') + ' <a href="/islam/download/">' + L('تنزيل التطبيق', 'Get the app') + '</a></p></div>';
    $('h-how').textContent = L('طريقة إضافة الودجة', 'How to add a widget');
    $('w-how').innerHTML = h;
  }

  function refreshInstalled() {
    if (!native || !native.installed) return;
    native.installed().then(function (r) {
      installed = {};
      var map = { FawzNextPrayer: 'next', FawzLockPrayer: 'next', FawzPrayerDay: 'day', FawzDate: 'date', FawzDailyAyah: 'ayah', FawzDailyHadith: 'hadith', FawzDhikr: 'dhikr', FawzTasbih: 'tasbih', FawzKhatma: 'quran', FawzStreak: 'streak', FawzMinimalDay: 'mday', FawzMinimalNext: 'mnext', FawzLockMinimal: 'mnext', FawzMinimalDate: 'mdate', FawzOccasion: 'occasion' };
      ((r && r.widgets) || []).forEach(function (w) { var x = map[w.kind] || w.kind; installed[x] = (installed[x] || 0) + 1; });
      native.canPin = !!(r && r.canPin);
      o = DRAFT[cur]; kinds();
    }).catch(function () {});
  }

  function render() {
    $('w-title').textContent = L('الودجات', 'Widgets');
     
    picker(); caption(); options(); measure(); draw(); o = DRAFT[cur]; kinds(); bar();
  }

  function attach() {
    if (native || !window.FawzWidgets) return;
    native = window.FawzWidgets;
    refreshInstalled();
    render();
    looksProbe(); artProbe(); boardProbe();  
  }

  function start() {
    $('photo-file').addEventListener('change', function (e) { onPhoto(e.target.files && e.target.files[0]); e.target.value = ''; });
    $('w-apply').addEventListener('click', apply);
    $('w-reset').addEventListener('click', function () { DRAFT[cur] = defaults(); options(); draw(); bar(); picker(); });
    window.addEventListener('fawz-widgets-ready', attach);
    window.addEventListener('jawna:i18n-ready',function(){caption();draw();});
    window.addEventListener('resize', function () { invalidatePreviewLayout(); var z = zoom; measure(); if (z !== zoom) draw(); });
    attach();
    render();
    S.on('prayer',function(){dayCache={};occCache={key:'',v:{}};draw();});
     
    window.addEventListener('jawna-place', function () { dayCache = {}; occCache = {key:'',v:{}}; draw(); });
    EXTRA.load(function () { if (!$('w-opts').contains(document.activeElement)) options(); draw(); bar(); });
     
    var wall = $('w-wall'), pendingFit = 0;
    if (window.MutationObserver) {
      new MutationObserver(function (changes) {
        if (pendingFit || !changes.some(function (change) {
          var owner = change.target.nodeType === 3 ? change.target.parentElement : change.target;
          return owner && owner.closest('.wg > .in, .mn > .in');
        })) return;
        pendingFit = requestAnimationFrame(function () { pendingFit = 0; fitScale(wall); });
      }).observe(wall, { subtree: true, childList: true, characterData: true });
    }
    watchPreviewFonts();
    setInterval(function () { if (d.visibilityState === 'visible') draw(true); }, 1000);
    d.addEventListener('visibilitychange', function () { if (d.visibilityState === 'visible') { invalidatePreviewLayout(); refreshInstalled(); } });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
})();
