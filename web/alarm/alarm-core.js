 
 
(function (root) {
  'use strict';

   
  var WAKE_DUA = 'الحمد لله الذي أحيانا بعد ما أماتنا وإليه النشور';

   
   
   
  var QURAN_PRESETS = [
    { id: 'imran', name: 'خواتيم آل عمران', sub: 'آل عمران ١٩٠–٢٠٠ · من سنة الاستيقاظ', surah: 3, from: 190, to: 200 },
    { id: 'fatiha', name: 'الفاتحة', sub: 'سورة الفاتحة كاملة', surah: 1, from: 1, to: 7 },
    { id: 'kursi', name: 'آية الكرسي', sub: 'البقرة ٢٥٥', surah: 2, from: 255, to: 255 },
    { id: 'baqarah-start', name: 'أول البقرة', sub: 'البقرة ١–٥', surah: 2, from: 1, to: 5 },
    { id: 'baqarah', name: 'خواتيم البقرة', sub: 'البقرة ٢٨٥–٢٨٦', surah: 2, from: 285, to: 286 },
    { id: 'mulk', name: 'أول سورة الملك', sub: 'الملك ١–٥', surah: 67, from: 1, to: 5 },
    { id: 'ikhlas', name: 'سورة الإخلاص', sub: 'الإخلاص ١–٤', surah: 112, from: 1, to: 4 },
    { id: 'muawwidhat', name: 'المعوذات', sub: 'الإخلاص والفلق والناس', surah: 112, from: 1, to: 4,
      parts: [{ surah: 112, from: 1, to: 4 }, { surah: 113, from: 1, to: 5 }, { surah: 114, from: 1, to: 6 }] },
    { id: 'rabbana', name: '«ربنا آتنا في الدنيا حسنة»', sub: 'دعاء من القرآن · البقرة ٢٠١', surah: 2, from: 201, to: 201 }
  ];
   
  function quranParts(p) { return p ? (p.parts || [{ surah: p.surah, from: p.from, to: p.to }]) : []; }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
   
  var H12 = (function () {
    try { var o = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions(); return o.hourCycle ? /^h1[12]$/.test(o.hourCycle) : o.hour12 !== false; } catch (e) { return true; }
  })();
  function clock(d) {
    var S0 = root.JawnaSettings; if (S0 && S0.clock) return S0.clock(d);  
    var h = d.getHours(), m = pad(d.getMinutes());
    if (!H12) return pad(h) + ':' + m;
    return (h % 12 || 12) + ':' + m + ' ' + (h < 12 ? 'AM' : 'PM');
  }
  function clockHM(hm) { var p = String(hm || '').split(':'), d = new Date(); d.setHours(Number(p[0]) || 0, Number(p[1]) || 0, 0, 0); return clock(d); }

  var PRAYERS = { fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
   
  var place = { lat: 24.2075, lon: 55.7447, isDefault: true };
  function setPlace(lat, lon) {
    place = typeof lat === 'object' && lat ? lat : {lat: lat, lon: lon};
  }

   
   
   
  function prayerTimes(day) {
    var adhan = root.adhan;
    if (!adhan) return null;
    var S = root.JawnaSettings;
    if (S && S.prayerTimes) { try { var st = S.prayerTimes(adhan, place, day); if (st) return st; } catch (e) {} }
    return new adhan.PrayerTimes(new adhan.Coordinates(place.lat, place.lon), day, adhan.CalculationMethod.Dubai());
  }
  function prayerTime(prayer, day) {
    if (!PRAYERS[prayer] && prayer !== 'sunrise') return null;
    var times = prayerTimes(day);
    return times ? times[prayer] : null;
  }

   
   
   
  var ANCHORS = {
    fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء',
    lastthird: 'الثلث الأخير من الليل', midnight: 'منتصف الليل'
  };
  function nightOf(day) {
    var m = prayerTime('maghrib', day);
    var f = prayerTime('fajr', new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1, 12, 0, 0, 0));
    if (!m || !f || f <= m) return null;
    return { maghrib: m, fajr: f, length: f.getTime() - m.getTime() };
  }
   
  function anchorTime(anchor, day) {
    if (anchor === 'lastthird' || anchor === 'midnight') {
      var n = nightOf(day);
      if (!n) return null;
      return anchor === 'lastthird' ? new Date(n.fajr.getTime() - Math.round(n.length / 3)) : new Date(n.maghrib.getTime() + Math.round(n.length / 2));
    }
    return prayerTime(anchor, day);
  }

   
  function durationText(mins) {
    mins = Math.abs(Math.round(mins || 0));
    var h = Math.floor(mins / 60), m = mins % 60;
    function minutes(n) { return n === 1 ? 'دقيقة' : n === 2 ? 'دقيقتين' : toArabicDigits(n) + (n <= 10 ? ' دقائق' : ' دقيقة'); }
    function hours(n) { return n === 1 ? 'ساعة' : n === 2 ? 'ساعتين' : toArabicDigits(n) + (n <= 10 ? ' ساعات' : ' ساعة'); }
    if (!h) return m === 30 ? 'نصف ساعة' : minutes(m);
    if (!m) return hours(h);
    return hours(h) + (m === 30 ? ' ونصف' : ' و' + minutes(m));
  }
   
  function withBi(text) { return /^[0-9٠-٩]/.test(text) ? 'بـ' + text : 'ب' + text; }
   
  function offsetText(anchor, offset) {
    var name = ANCHORS[anchor] || PRAYERS[anchor] || '';
    offset = Math.round(offset || 0);
     
    var S = root.JawnaSettings, en = false; try { en = !!(S && S.lang && S.lang() === 'en'); } catch (e) {}
    if (en) {
      var nm = { fajr: 'Fajr', sunrise: 'Sunrise', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha', midnight: 'Midnight', lastthird: 'the last third of the night' }[anchor] || name, a = Math.abs(offset), h = Math.floor(a / 60), m = a % 60;
      if (!offset) return 'At ' + nm;
      var span = h && m ? h + ' h ' + m + ' min' : h ? (h === 1 ? '1 hour' : h + ' hours') : m + ' min';
      return span + (offset < 0 ? ' before ' : ' after ') + nm;
    }
    if (!offset) return 'عند ' + name;
    return (offset < 0 ? 'قبل ' : 'بعد ') + name + ' ' + withBi(durationText(offset));
  }

   
  var PLACE_KEY = 'jawna-alarm-place';
  var DEFAULT_PLACE = { lat: 24.2075, lon: 55.7447, name: 'قرب العين (تقريبي)', id: 'uae' };  
  var CITIES = [
    { id: 'dubai', name: 'دبي', lat: 25.2048, lon: 55.2708, tz: 'Asia/Dubai', group: 'uae' },
    { id: 'abudhabi', name: 'أبوظبي', lat: 24.4539, lon: 54.3773, tz: 'Asia/Dubai', group: 'uae' },
    { id: 'sharjah', name: 'الشارقة', lat: 25.3463, lon: 55.4209, tz: 'Asia/Dubai', group: 'uae' },
    { id: 'ajman', name: 'عجمان', lat: 25.4052, lon: 55.5136, tz: 'Asia/Dubai', group: 'uae' },
    { id: 'uaq', al: 'ummalquwain|ummalqaiwain', name: 'أم القيوين', lat: 25.5647, lon: 55.5552, tz: 'Asia/Dubai', group: 'uae' },
    { id: 'rak', al: 'rasalkhaimah', name: 'رأس الخيمة', lat: 25.8007, lon: 55.9762, tz: 'Asia/Dubai', group: 'uae' },
    { id: 'fujairah', name: 'الفجيرة', lat: 25.1288, lon: 56.3265, tz: 'Asia/Dubai', group: 'uae' },
    { id: 'alain', name: 'العين', lat: 24.2075, lon: 55.7447, tz: 'Asia/Dubai', group: 'uae' },
    { id: 'makkah', al: 'mecca|makka|mekka', name: 'مكة المكرمة', lat: 21.4225, lon: 39.8262, tz: 'Asia/Riyadh', group: 'world' },
    { id: 'madinah', al: 'medina|madina|medinah', name: 'المدينة المنورة', lat: 24.4672, lon: 39.6111, tz: 'Asia/Riyadh', group: 'world' },
    { id: 'riyadh', name: 'الرياض', lat: 24.7136, lon: 46.6753, tz: 'Asia/Riyadh', group: 'world' },
    { id: 'jeddah', name: 'جدة', lat: 21.4858, lon: 39.1925, tz: 'Asia/Riyadh', group: 'world' },
    { id: 'doha', name: 'الدوحة', lat: 25.2854, lon: 51.531, tz: 'Asia/Qatar', group: 'world' },
    { id: 'kuwait', name: 'الكويت', lat: 29.3759, lon: 47.9774, tz: 'Asia/Kuwait', group: 'world' },
    { id: 'manama', name: 'المنامة', lat: 26.2285, lon: 50.586, tz: 'Asia/Bahrain', group: 'world' },
    { id: 'muscat', name: 'مسقط', lat: 23.588, lon: 58.3829, tz: 'Asia/Muscat', group: 'world' },
    { id: 'cairo', name: 'القاهرة', lat: 30.0444, lon: 31.2357, tz: 'Africa/Cairo', group: 'world' },
    { id: 'amman', name: 'عمّان', lat: 31.9454, lon: 35.9284, tz: 'Asia/Amman', group: 'world' },
    { id: 'quds', al: 'jerusalem|alquds|elquds', name: 'القدس', lat: 31.7683, lon: 35.2137, tz: 'Asia/Jerusalem', group: 'world' },
    { id: 'istanbul', name: 'إسطنبول', lat: 41.0082, lon: 28.9784, tz: 'Europe/Istanbul', group: 'world' },
    { id: 'karachi', name: 'كراتشي', lat: 24.8607, lon: 67.0011, tz: 'Asia/Karachi', group: 'world' },
    { id: 'kl', al: 'kualalumpur', name: 'كوالالمبور', lat: 3.139, lon: 101.6869, tz: 'Asia/Kuala_Lumpur', group: 'world' },
    { id: 'jakarta', name: 'جاكرتا', lat: -6.2088, lon: 106.8456, tz: 'Asia/Jakarta', group: 'world' },
    { id: 'london', name: 'لندن', lat: 51.5074, lon: -0.1278, tz: 'Europe/London', group: 'world' },
    { id: 'paris', name: 'باريس', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris', group: 'world' },
    { id: 'newyork', al: 'nyc', name: 'نيويورك', lat: 40.7128, lon: -74.006, tz: 'America/New_York', group: 'world' }
  ];
   
  if (root.JawnaSettings && root.JawnaSettings.uaeCities) CITIES = root.JawnaSettings.uaeCities.map(function (c) { return { id: c.id, name: root.JawnaSettings.lang() === 'en' ? c.nameEn : c.name, lat: c.lat, lon: c.lon, tz: c.tz, group: c.group }; }).concat(CITIES.filter(function (c) { return c.group !== 'uae'; }));
   
  (function () { var TOP = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Al Ain', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain'], en = {}, coll;
    try { (root.JawnaSettings && root.JawnaSettings.uaeCities || []).forEach(function (c) { en[c.id] = c.nameEn; }); coll = new Intl.Collator(root.JawnaSettings && root.JawnaSettings.lang() === 'en' ? 'en' : 'ar'); } catch (e) { return; }
    var uae = CITIES.filter(function (c) { return c.group === 'uae'; }), rest = CITIES.filter(function (c) { return c.group !== 'uae'; });
    var rank = function (c) { var i = TOP.indexOf(en[c.id] || ''); return i < 0 ? 99 : i; };
    uae.sort(function (a, b) { return rank(a) - rank(b) || coll.compare(a.name, b.name); }); CITIES = uae.concat(rest); })();
  function storage() { try { return root.localStorage || null; } catch (e) { return null; } }
   
  function loadPlace() {
    var s = storage(), p = null;
    try { p = s && JSON.parse(s.getItem(PLACE_KEY)); } catch (e) {}
    if (!p || !isFinite(p.lat) || !isFinite(p.lon)) p = { lat: DEFAULT_PLACE.lat, lon: DEFAULT_PLACE.lon, isDefault: true };
    setPlace(p);
    return p;
  }
  function savePlace(p) {
    var clean = { lat: Number(p.lat), lon: Number(p.lon) };
    if (p.name) clean.name = String(p.name).slice(0, 40);
    if (p.id) clean.id = String(p.id).slice(0, 20);
    if (p.tz) clean.tz = String(p.tz).slice(0, 40);
    if (p.cc) clean.cc = String(p.cc).slice(0, 2).toUpperCase();
    var s = storage();
    if (!s) return null;
    try { if (p.isDefault) s.removeItem(PLACE_KEY); else s.setItem(PLACE_KEY, JSON.stringify(clean)); } catch (e) { return null; }
    if (p.isDefault) clean.isDefault = true;
    setPlace(clean);
    return clean;
  }
  function placeName(p) {
    if (!p || p.isDefault) return DEFAULT_PLACE.name;
    if (p.name) return p.name;
    return 'موقعي';
  }
  var deviceTz = (function () { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } })();
  function foreignTz(p) { return p && p.tz && deviceTz && p.tz !== deviceTz ? p.tz : null; }
   
   
  function placeClock(d, p) {
    if (!d) return '';
    var S = root.JawnaSettings, tz = foreignTz(p);
    if (!tz || (S && S.hasTableClock && S.hasTableClock(d))) return S && S.clock ? S.clock(d, !!tz) : clock(d);
    var mode = S ? S.get('prayer.clock') : 'auto', h12 = mode === '12' || (mode !== '24' && (H12 || !S || !S.lang || S.lang() === 'ar'));
    try {
      var o = {};
      new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: h12, timeZone: tz }).formatToParts(d).forEach(function (x) { o[x.type] = x.value; });
      return h12 ? Number(o.hour) + ':' + o.minute + ' ' + String(o.dayPeriod || '').toUpperCase() : pad(Number(o.hour) % 24) + ':' + o.minute;
    } catch (e) { return clock(d); }
  }
   
  function placeToday(now, p) {
    var S = root.JawnaSettings;
    if (S && S.prayerToday) return S.prayerToday(now, p);
    var tz = foreignTz(p);
    if (tz) {
      try {
        var o = {};
        new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: tz }).formatToParts(now).forEach(function (x) { o[x.type] = x.value; });
        return new Date(Number(o.year), Number(o.month) - 1, Number(o.day), 12);
      } catch (e) {}
    }
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  }
  function qibla(p) {
    var adhan = root.adhan; p = p || place;
    return adhan && adhan.Qibla ? adhan.Qibla(new adhan.Coordinates(p.lat, p.lon)) : null;
  }

   
  function placeSheet(UI, current, onChange, options) {
    options = options || {};
     
    var S0 = root.JawnaSettings, tz = function (a, e) { try { return S0 && S0.lang && S0.lang() === 'en' ? e : a; } catch (x) { return a; } };
    var doc = root.document, SPR = '/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21';
    function icon(n, c) { return '<svg class="ji' + (c ? ' ' + c : '') + '" aria-hidden="true"><use href="' + SPR + '#i-' + n + '"/></svg>'; }
    function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    var manual = false; try { manual = root.localStorage.getItem('jawna.place.manual') === '1'; } catch (e) {}
    var curId = !current || current.isDefault || !manual ? 'here' : current.id || 'here';  
    function row(id, title, sub, ic, c) {
      return '<li><button class="j-row" type="button" data-place="' + id + '" aria-checked="' + (curId === id) + '">' +
        (ic ? '<span class="j-row__icon" style="--c:var(--j-c-' + (c || 'blue') + ')">' + icon(ic) + '</span>' : '') +
        '<span class="j-row__body"><span class="j-row__title">' + esc(title) + '</span>' + (sub ? '<span class="j-row__sub">' + esc(sub) + '</span>' : '') + '</span>' + icon('check', 'j-row__check') + '</button></li>';
    }
    var box = doc.createElement('div');
    box.setAttribute('tabindex', '-1'); box.setAttribute('autofocus', ''); box.style.outline = 'none';
    var hereSub = curId === 'here' && current && !current.isDefault ? (current.name || tz('موقعي الحالي', 'My location')) + tz(' · يتحدث تلقائيًا', ' · updates by itself') : tz('يحدد المواقيت والقبلة بدقة', 'Exact prayer times and qibla');
    box.innerHTML =
      (options.selectOnly ? '' : '<ul class="j-list has-icons" style="margin-bottom:22px">' + row('here', tz('موقعي الحالي', 'My current location'), hereSub, 'location-arrow', 'blue') + '</ul>') +
      '<label class="j-search" style="margin-bottom:16px">' + icon('search') + '<input type="search" placeholder="' + tz('ابحث عن مدينة', 'Search for a city') + '" aria-label="' + tz('البحث عن مدينة', 'Search for a city') + '"><button class="j-search__clear" type="button" aria-label="' + tz('مسح', 'Clear') + '" hidden>' + icon('xmark') + '</button></label>' +
      '<div data-list></div><p class="j-section-footer">' + tz('تظهر أوقات المدن البعيدة بتوقيتها المحلي. موقعك يبقى على جهازك.', 'Far cities show their own local time. Your location stays on your device.') + '</p>';  
    var listBox = box.querySelector('[data-list]'), input = box.querySelector('input');
    var LG = ''; try { LG = S0 && S0.lang ? S0.lang() : ''; } catch (e) {}
    var locMemo = {};
    function locNorm(n) {  
      if (!LG || LG === 'ar' || !S0 || !S0.t) return '';
      if (locMemo[n] != null) return locMemo[n];
      var v = ''; try { var o = S0.t(n); if (o && o !== n) v = placeNorm(o).toLowerCase(); } catch (e) {}
      try { if (S0.i18nOk && S0.i18nOk()) locMemo[n] = v; } catch (e) {}
      return v;
    }
     
    var brief = Math.ceil(root.innerHeight / 52) + 1;
    

    var world = null, worldP = null, WV = 'acd09fc6e121';
    function loadWorld() {
      if (worldP) return;
      var lg = LG || 'ar', get = function (n) { return root.fetch('/islam/places/' + n + '.json?v=' + WV).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); };
      worldP = Promise.all([get('world'), lg === 'en' ? [''] : get(lg).catch(function () { return ['']; })]).then(function (d) {
        var own = String(d[1][0] || '').split('|'), land = null;
        try { land = new Intl.DisplayNames([lg], { type: 'region' }); } catch (e) {}
        world = d[0].c.map(function (c, i) {
          return { id: 'g' + c[0], name: own[i] || c[1], en: c[1], lat: c[2], lon: c[3], tz: d[0].tz[c[4]], cc: c[5],
            get sub() { try { return c[5] !== 'IL' && land && land.of(c[5]) || ''; } catch (e) { return ''; } } };
        });
        draw();
      }, function () { worldP = null; world = false; draw(); });
    }
    function worldHits(q) {
      if (!q || !world) return [];
      var R = [[], [], []];
      world.forEach(function (c) {
        if (c.n == null) { c.n = placeNorm(c.name); c.m = c.en === c.name ? '' : placeNorm(c.en); }
        var k = c.n === q || c.m === q ? 0 : c.n.indexOf(q) === 0 || c.m.indexOf(q) === 0 ? 1 : (' ' + c.n).indexOf(' ' + q) > 0 || (' ' + c.m).indexOf(' ' + q) > 0 ? 2 : -1;
        if (k >= 0) R[k].push(c);
      });
      return R[0].concat(R[1], R[2]).slice(0, 30);
    }
    function draw() {
      var q = placeNorm(input.value).toLowerCase();  
      if (q) loadWorld();
      function group(g, title) {
        var items = CITIES.filter(function (c) { return c.group === g && (!q || placeNorm(c.name).toLowerCase().indexOf(q) >= 0 || locNorm(c.name).indexOf(q) >= 0 || String(c.id).indexOf(q.replace(/\s+/g, '')) >= 0 || (!!c.al && q.replace(/\s+/g, '').length > 2 && c.al.indexOf(q.replace(/\s+/g, '')) >= 0)); });   if (q) { var rank = function (c) { var n = placeNorm(c.name).toLowerCase(), m = locNorm(c.name); return n === q || m === q ? 0 : n.indexOf(q) === 0 || m.indexOf(q) === 0 ? 1 : 2; }; items.sort(function (a, b) { return rank(a) - rank(b); }); }
        if (!items.length) return '';
        return '<h3 class="j-section-header">' + title + '</h3><ul class="j-list" style="margin-bottom:22px">' + (brief ? items.slice(0, brief) : items).map(function (c) { return row(c.id, c.name, '', null); }).join('') + '</ul>';
      }
      var html0 = group('uae', tz('مدن الإمارات', 'UAE cities')), html = html0 + (brief && html0 ? '' : group('world', tz('مدن أخرى', 'Other cities')));
      var far = worldHits(q);
      if (far.length) html += (/data-place="(?!uae-)/.test(html.slice(html0.length)) ? '' : '<h3 class="j-section-header">' + tz('مدن أخرى', 'Other cities') + '</h3>') + '<ul class="j-list" style="margin-bottom:12px">' + far.map(function (c) { return row(c.id, c.name, c.sub, null); }).join('') + '</ul><p class="j-section-footer" dir="ltr">GeoNames · CC BY 4.0</p>';
      if (!q && !brief && /^g\d/.test(curId)) html = '<ul class="j-list" style="margin-bottom:22px">' + row(curId, current.name || '', '', null) + '</ul>' + html;
      if (!html && q && world === null) { listBox.textContent = ''; return; }
      listBox.innerHTML = html || '<p class="j-section-footer" style="text-align:center;padding:20px 0">' + (options.selectOnly ? tz('لا توجد مدينة بهذا الاسم. جرّب اسم مدينة كبيرة قريبة.', 'No city by that name. Try a big city nearby.') : tz('لا توجد مدينة بهذا الاسم. استخدم موقعك الحالي.', 'No city by that name. Use your current location.')) + '</p>';
    }
    draw();
    function drawAll() { if (brief) { brief = 0; draw(); } }
    setTimeout(drawAll, 430);
    input.addEventListener('input', function () { brief = 0; draw(); });
    var sh = UI.sheet({ title: options.title || tz('الموقع', 'Location'), body: box, detents: ['large'] });
    UI.wire(box);
    function notSaved() { if (UI.toast) UI.toast(tz('لم يُحفظ التغيير', 'The change was not saved.'), {icon:'info'}); }
    function choose(p) { if (options.selectOnly) { UI.haptic(); sh.close(); if (onChange) onChange({name:p.name,lat:p.lat,lon:p.lon,tz:p.tz,cc:p.cc || (S0 && S0.iqama ? S0.iqama.country(p) : '')}); return; }
      var key = 'jawna.place.manual', prior;
      try { prior = root.localStorage.getItem(key); root.localStorage.setItem(key, '1'); } catch (e) { return notSaved(); }
      var saved = savePlace(p);
      if (!saved) {
        try { if (prior == null) root.localStorage.removeItem(key); else root.localStorage.setItem(key, prior); } catch (e) {}
        return notSaved();
      }
      UI.haptic(); try { root.localStorage.removeItem('jawna.place.fail'); } catch (e) {}     try { if (S0 && S0.placeChanged) S0.placeChanged(saved); } catch (e) {} setTimeout(function () { sh.close(); }, 160); if (UI.toast) UI.toast(tz('المواقيت لـ ', 'Times for ') + (saved.name || ''), { icon: 'location' }); if (onChange) onChange(saved); }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-place]'); if (!b) return;
      var id = b.getAttribute('data-place');
      Array.prototype.forEach.call(box.querySelectorAll('[data-place]'), function (x) { x.setAttribute('aria-checked', String(x === b)); });
      if (id === 'here' && !options.selectOnly) {  
        var sub = b.querySelector('.j-row__sub');
        sub.textContent = tz('جارٍ تحديد موقعك…', 'Finding your location…');
        var ok = function (p) { if (!p) { sub.textContent = tz('لم يُحفظ التغيير', 'The change was not saved.'); return; } setTimeout(function () { sh.close(); }, 160); if (UI.toast) UI.toast(tz('المواقيت لـ ', 'Times for ') + (p.name || tz('موقعي الحالي', 'my location')), { icon: 'location' }); if (onChange) onChange(p); };
        var no = function () { sub.textContent = tz('تعذّر تحديد الموقع. اسمح بالوصول للموقع من إعدادات الجهاز أو اختر مدينتك.', 'Could not find you. Allow location in device settings or pick your city.'); };
        if (S0 && S0.autoLocate) { if (S0.autoLocate(true, ok, no) === false) no(); return; }
        if (!root.navigator.geolocation) { no(); return; }
        root.navigator.geolocation.getCurrentPosition(function (pos) {
          var la = Math.round(pos.coords.latitude * 100) / 100, lo = Math.round(pos.coords.longitude * 100) / 100;
          var saved = savePlace({ lat: la, lon: lo, name: (S0 && S0.nearName && S0.nearName(la, lo)) || tz('موقعي الحالي', 'My location'), id: 'here' });
          if (saved) try { root.localStorage.removeItem('jawna.place.manual'); } catch (e) {}
          ok(saved);
        }, no, { timeout: 15000, maximumAge: 600000 });
        return;
      }
      var c = CITIES.filter(function (x) { return x.id === id; })[0];
      if (c) choose({ lat: c.lat, lon: c.lon, name: c.name, id: c.id, tz: c.tz });
      else if ((c = (world || []).filter(function (x) { return x.id === id; })[0])) choose({ lat: c.lat, lon: c.lon, name: c.name, id: c.id, tz: c.tz, cc: c.cc });
      else if (id === curId) sh.close();
    });
    return sh;
  }

   
   
   
   
   
  var MAX_OFFSET = 300;
  function nextRing(alarm, now) {
    if (alarm.prayer) {
      if (!ANCHORS[alarm.prayer]) return null;
      var pdays = alarm.days || [], off = Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, Number(alarm.offset) || 0));
      var today = placeToday(now, place), S = root.JawnaSettings;
      for (var plus = -1; plus <= 8; plus++) {
        var day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + plus, 12);
        var t = anchorTime(alarm.prayer, day);
        if (!t || isNaN(t)) { if (plus < 1) continue; return null; }  
        var at = S && S.prayerOffset ? S.prayerOffset(t, off) : new Date(t.getTime() + off * 60000);
        at.setTime(Math.floor(at / 60000) * 60000);  
        if (at <= now) continue;
        if (!pdays.length || pdays.indexOf(S && S.prayerWeekday ? S.prayerWeekday(at) : at.getDay()) !== -1) return at;
      }
      return null;
    }
    var parts = String(alarm.time).split(':');
    var h = Number(parts[0]), m = Number(parts[1]);
    var days = alarm.days || [];
    for (var add = 0; add <= 7; add++) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + add, h, m, 0, 0);
      if (d <= now) continue;
      if (!days.length || days.indexOf(d.getDay()) !== -1) return d;
    }
    return null;
  }

   
  function untilText(ms) {
    var mins = Math.max(1, Math.round(ms / 60000));
    var h = Math.floor(mins / 60), m = mins % 60;
    var en = false; try { en = !!(root.document && root.document.documentElement && root.document.documentElement.lang === 'en'); } catch (e) {}  
    var unit = function (n, one, two, few) { return !en && n === 1 ? one : !en && n === 2 ? two : toArabicDigits(n) + ' ' + (n >= 3 && n <= 10 ? few : one); };
    if (en) return 'in ' + (h ? h + ' h' + (m ? ' ' + m + ' min' : '') : m + ' min');  
    if (!h) return 'بعد ' + unit(m, 'دقيقة', 'دقيقتين', 'دقائق');
    return 'بعد ' + unit(h, 'ساعة', 'ساعتين', 'ساعات') + (m ? ' و' + unit(m, 'دقيقة', 'دقيقتين', 'دقائق') : '');
  }

  function toArabicDigits(value) {
    return String(value).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }

  function toLatinDigits(value) {
    return String(value).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
      .replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); });
  }

  function randInt(rnd, min, max) { return min + Math.floor(rnd() * (max - min + 1)); }

   
  function mathProblem(level, rnd) {
    rnd = rnd || Math.random;
    var a, b, c;
    if (level <= 1) { a = randInt(rnd, 11, 49); b = randInt(rnd, 11, 49); return { text: a + ' + ' + b, answer: a + b }; }
    if (level === 2) { a = randInt(rnd, 3, 9); b = randInt(rnd, 12, 29); c = randInt(rnd, 11, 59); return { text: a + ' × ' + b + ' + ' + c, answer: a * b + c }; }
    a = randInt(rnd, 12, 39); b = randInt(rnd, 12, 29); c = randInt(rnd, 101, 299);
    return { text: a + ' × ' + b + ' − ' + c, answer: a * b - c };
  }

  function checkNumber(input, answer) {
    var n = toLatinDigits(String(input)).replace(/[\s,٬]/g, '').replace('−', '-');
    return /^-?\d+$/.test(n) && Number(n) === answer;
  }

   
   
  function normalizeArabic(text) {
    return String(text)
      .replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, '')
      .replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[^ء-ي\s]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }

   
   
  var PLACE_FOLD = { 'ی': 'ي', 'ے': 'ي', 'ۓ': 'ي', 'ې': 'ي', 'ۍ': 'ي', 'ک': 'ك', 'ڪ': 'ك', 'ګ': 'ك', 'گ': 'ك', 'ڭ': 'ك', 'ہ': 'ه', 'ۃ': 'ه', 'ە': 'ه', 'ھ': 'ه', 'ۀ': 'ه', 'ۂ': 'ه', 'ں': 'ن', 'ڼ': 'ن', 'پ': 'ب', 'چ': 'ج', 'ځ': 'ج', 'ژ': 'ز', 'ږ': 'ز', 'ٹ': 'ت', 'ټ': 'ت', 'ڈ': 'د', 'ډ': 'د', 'ڑ': 'ر', 'ړ': 'ر', 'ڤ': 'ف', 'ۆ': 'و', 'ۇ': 'و', 'ۈ': 'و', 'ۋ': 'و', 'ښ': 'ش', 'څ': 'ح' };
  var PLACE_FOLD_RE = /[یےۓېۍکڪګگڭہۃەھۀۂںڼپچځژږٹټڈډڑړڤۆۇۈۋښڅ]/g;
  function placeNorm(text) {
    var s = String(text).toLowerCase().replace(PLACE_FOLD_RE, function (c) { return PLACE_FOLD[c]; });
    var o = s.replace(/[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff\ufb50-\ufdff\ufe70-\ufeff]/g, ' ');
    try { o = o.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
    o = o.replace(/[\u0000-\u002f\u003a-\u0040\u005b-\u0060\u007b-\u00bf\u00d7\u00f7\u2000-\u206f\u2190-\u2bff\u3000-\u303f\uff01-\uff0f]/g, ' ');
    return (normalizeArabic(s) + ' ' + o).replace(/\s+/g, ' ').trim();
  }
  function checkDua(input) { return normalizeArabic(input) === normalizeArabic(WAKE_DUA); }

   
  function duaProgress(input) {
    var want = normalizeArabic(WAKE_DUA), got = normalizeArabic(input);
    var i = 0;
    while (i < got.length && got[i] === want[i]) i++;
    return i / want.length;
  }

   
   
   
  function ayahQuestion(quran, rnd, scope) {
    rnd = rnd || Math.random;
    var first = scope === 'juz30' ? 78 : 1;
    for (var tries = 0; tries < 200; tries++) {
      var s = randInt(rnd, first, quran.surahs.length);
      var verses = quran.surahs[s - 1].verses;
      var a = randInt(rnd, 1, verses.length);
      var words = verses[a - 1][0].split(/\s+/).filter(Boolean);
      if (words.length < 4 || words.length > 14) continue;
      var hide = randInt(rnd, 1, words.length - 1);
      var answer = words[hide];
      if (normalizeArabic(answer).length < 3) continue;
      var pool = [], seen = {};
      seen[normalizeArabic(answer)] = true;
      verses.forEach(function (v) {
        v[0].split(/\s+/).forEach(function (w) {
          var key = normalizeArabic(w);
          if (key.length >= 3 && !seen[key]) { seen[key] = true; pool.push(w); }
        });
      });
      if (pool.length < 3) continue;
      var choices = [answer];
      while (choices.length < 4) {
        var w = pool[Math.floor(rnd() * pool.length)];
        if (choices.indexOf(w) === -1) choices.push(w);
      }
      choices.sort(function () { return rnd() - 0.5; });
      return {
        surah: s, ayah: a, surahName: quran.surahs[s - 1].name,
        before: words.slice(0, hide).join(' '), after: words.slice(hide + 1).join(' '),
        answer: answer, choices: choices
      };
    }
    return null;
  }

   
   
  function shakeCounter(threshold) {
    var last = null, lastAt = 0, count = 0;
    return function (x, y, z, at) {
      var g = Math.sqrt(x * x + y * y + z * z);
      if (last !== null && Math.abs(g - last) > (threshold || 12) && at - lastAt > 250) { count++; lastAt = at; }
      last = g;
      return count;
    };
  }

  var api = {
    WAKE_DUA: WAKE_DUA, QURAN_PRESETS: QURAN_PRESETS, quranParts: quranParts, PRAYERS: PRAYERS, ANCHORS: ANCHORS, MAX_OFFSET: MAX_OFFSET, anchorTime: anchorTime, nightOf: nightOf, durationText: durationText, offsetText: offsetText, setPlace: setPlace, prayerTime: prayerTime, prayerTimes: prayerTimes, pad: pad, clock: clock, clockHM: clockHM, nextRing: nextRing, untilText: untilText,
    PLACE_KEY: PLACE_KEY, CITIES: CITIES, loadPlace: loadPlace, savePlace: savePlace, placeName: placeName, placeClock: placeClock, placeToday: placeToday, qibla: qibla, placeSheet: placeSheet,
    toArabicDigits: toArabicDigits, toLatinDigits: toLatinDigits, mathProblem: mathProblem, checkNumber: checkNumber,
    normalizeArabic: normalizeArabic, checkDua: checkDua, duaProgress: duaProgress, ayahQuestion: ayahQuestion,
    shakeCounter: shakeCounter
  };
  

  

  api.prayerSound = function (p) {
    var s = storage(), snd = null, ao = null;
    try { snd = JSON.parse(s.getItem('jawna-adhan-sound')); } catch (e) {}
    var v = snd && snd[p]; if (v === 'adhan' || v === 'beeps' || v === 'note') return v;
    try { ao = JSON.parse(s.getItem('jawna.adhan.options')); } catch (e) {}
    return ao && typeof ao === 'object' ? 'adhan' : 'note';
  };
   
  api.nativeGentle = function () {
    var C0 = root.Capacitor;
    try { var H = C0 && C0.PluginHeaders; if (H) for (var i = 0; i < H.length; i++) if (H[i] && H[i].name === 'JawnaAlarm') { if ((H[i].methods || []).some(function (m) { return m && m.name === 'gentle'; })) return true; break; } } catch (e) {}
    try { return storage().getItem('fawz.native.gentle') === '1'; } catch (e) { return false; }
  };
  api.noteGentle = function (r) { try { if (r && r.gentle) storage().setItem('fawz.native.gentle', '1'); } catch (e) {} };
  api.adhanVoice = function (id) { return ['madinah', 'kaga', 'colombo', 'hamtramck'].indexOf(id) >= 0 ? id : 'adam'; };
  api.adhanSound = function (p) {
    var k = api.prayerSound(p), ao = {};
    try { ao = JSON.parse(storage().getItem('jawna.adhan.options')) || {}; } catch (e) {}
    if (k === 'beeps') return { kind: 'beeps' };
    if (k === 'note' && api.nativeGentle()) return { kind: 'note' };
    return { kind: 'adhan', voice: api.adhanVoice(ao.voice), length: k === 'note' || ao.length === 'short' ? 'short' : 'full' };
  };
   
  api.loudOn = function (a) { return !!(a && !a.adhan && !/^adhan-/.test(a.id || '') && a.mission && a.mission !== 'none'); };
   
  api.adhanDays = function (rep) {
    

    var cap = root.Capacitor;
    if (cap && cap.getPlatform && cap.getPlatform() === 'android' && cap.Plugins && cap.Plugins.FawzIslam) return 30;
    if (!rep || rep.on !== true) return 7;
    var t = [2, 3, 5].indexOf(+rep.times) >= 0 ? +rep.times : 3;
    return Math.max(1, Math.min(7, Math.floor(7 / (1 + t))));
  };
  

  var heldSet = null;
  api.androidHoldMs = function (o, now) {
    var P = root.Capacitor, soon = null; now = now || Date.now();
    try { if (!P || !P.getPlatform || P.getPlatform() !== 'android') return 0; } catch (e) { return 0; }
    ((o && o.alarms) || []).forEach(function (a) {
      if (!a || a.enabled === false) return;
      var t = Array.isArray(a.upcoming) && a.upcoming.length ? +a.upcoming[0] : +a.nextAt;
      if (t > now && t - now <= 35000 && (soon == null || t < soon)) soon = t;
    });
    return soon == null ? 0 : soon - now + 3000;
  };
   
   
  var LAPSE_ID = 7420001;
  api.lapseAt = function (alarms, now) {
    var last = 0;
    (alarms || []).forEach(function (a) {
      if (!a || !a.enabled || !/^adhan-/.test(a.id || '') || !a.upcoming || a.upcoming.length < 3) return;
       
      last = Math.max(last, +a.upcoming[a.upcoming.length - 2] || 0);
    });
    return last > (now || Date.now()) + 3600e3 ? last + 30 * 60e3 : 0;
  };
  api.lapseNotice = function (o) {
    var P = root.Capacitor && root.Capacitor.Plugins, LN = P && P.LocalNotifications;
    if (!P || !P.FawzIslam || !LN || !LN.schedule || !LN.cancel || !LN.checkPermissions) return Promise.resolve();
    var at = api.lapseAt(o && o.alarms), S = root.JawnaSettings;
    var lg = 'ar';
    try { lg = (S && S.lang && S.lang()) || 'ar'; } catch (x) {}
    var AR = ['افتح المطوع ليستمر الأذان', 'تنبيهات الأذان على وشك الانتهاء. افتح التطبيق مرة واحدة لتستمر.'];
    var EN = ['Open Al-Mutawa to keep the adhan', 'Your adhan alerts are about to run out. Open the app once to keep them coming.'];
     
    var text = !at || lg === 'ar' || lg === 'en' || !root.fetch ? Promise.resolve(lg === 'ar' ? AR : EN)
      : root.fetch('/alarm/lapse-i18n.json?v=1bc38822fd95').then(function (r) { return r.json(); }).then(function (d) { return d[lg] || EN; }, function () { return EN; });
    return Promise.resolve(LN.cancel({ notifications: [{ id: LAPSE_ID }] })).then(function () {
      if (!at) return;
      return Promise.all([LN.checkPermissions(), text]).then(function (v) {
        var r = v[0], t = v[1];
        if (!r || r.display !== 'granted') return;
        return LN.schedule({ notifications: [{ id: LAPSE_ID,
          title: t[0], body: t[1],
          schedule: { at: new Date(at), allowWhileIdle: true } }] });
      });
    }).catch(function () {});
  };
  api.nativeSet = function (JA, o) {
    api.lapseNotice(o);
    if (heldSet) { heldSet.JA = JA; heldSet.o = o; return heldSet.p; }
    var wait = api.androidHoldMs(o);
    if (!wait) return JA.setAlarms(o);
    var h = heldSet = { JA: JA, o: o };
    h.p = new Promise(function (res, rej) {
      setTimeout(function () { heldSet = null; Promise.resolve().then(function () { return h.JA.setAlarms(h.o); }).then(res, rej); }, wait);
    });
    return h.p;
  };
  api.refreshNative = function (done) {
    var JA = root.Capacitor && root.Capacitor.Plugins && root.Capacitor.Plugins.JawnaAlarm, s = storage();
    if (!JA || !JA.setAlarms || !root.adhan || !s) return false;
    function rj(k, fb) { try { var v = JSON.parse(s.getItem(k)); return v == null ? fb : v; } catch (e) { return fb; } }
    var on = rj('jawna-adhan', { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true }), src = rj('jawna.alarm.nativeSrc', null);
    if (!Array.isArray(src)) {
      var own = rj('jawna-alarms', []); if (Array.isArray(own) && own.length && !(root.JawnaXSync&&root.JawnaXSync.enabled())) return false;  
      src = Object.keys(PRAYERS).map(function (p) {
        var a = { id: 'adhan-' + p, adhan: p, prayer: p, offset: 0, days: [0, 1, 2, 3, 4, 5, 6], enabled: true, time: '00:00' };
        return { a: a, o: { id: a.id, days: a.days, prayer: p, offset: 0, enabled: true, title: 'حان وقت صلاة ' + PRAYERS[p], snoozeMinutes: 0, ramp: false, sound: { kind: 'adhan' } } };
      });
    }
      if(root.JawnaXSync&&root.JawnaXSync.enabled()&&root.JawnaXSyncReminders)src=root.JawnaXSyncReminders.alarmSource(rj('jawna-alarms',[]),src,api);
    var S = root.JawnaSettings, en = false; try { en = !!(S && S.lang && S.lang() === 'en'); } catch (e) {}
    var rep = rj('jawna-adhan-repeat', null) || {}, pl = loadPlace(), now = new Date();
    var snd = rj('jawna-adhan-sound', {}) || {};  
    var PEN = { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };
    function body(p, at) {
      var t = placeClock(at, pl); if (!en) t = String(t).replace(/\s?AM$/, ' ص').replace(/\s?PM$/, ' م');
      var nm = String(placeName(pl)).replace(/\s*\([^)]*\)/g, '').trim(); if (en && pl.isDefault) nm = 'UAE'; else if (en && S && S.t) nm = S.t(nm);
      return (en ? PEN[p] : PRAYERS[p]) + ' ' + t + (nm ? ' · ' + nm : '');
    }
    var list = src.map(function (e) {
      var a = e.a || {}, o = JSON.parse(JSON.stringify(e.o || {}));
      if (o.sound && o.sound.kind === 'adhan') { var ao = rj('jawna.adhan.options', {}) || {}; o.sound.voice = api.adhanVoice(ao.voice); o.sound.length = ao.length === 'short' ? 'short' : 'full'; }  
      if (a.adhan) { a.enabled = !!on[a.adhan]; o.enabled = a.enabled; }
      o.loud = api.loudOn({ id: o.id, adhan: a.adhan, mission: o.mission });  
      if (!a.prayer && !(a.days && a.days.length)) return o;  
      var at = a.enabled ? nextRing(a, now) : null;
      o.time = at ? pad(at.getHours()) + ':' + pad(at.getMinutes()) : a.time; o.nextAt = at ? at.getTime() : null;
      if (a.adhan) {
        delete o.upcoming; delete o.bodies; delete o.body;
        if (at) {
          var times = [at.getTime()], bodies = [body(a.adhan, at)];
           
          for (var k = 1, pn = api.adhanDays(rep), from = at; k < pn; k++) { var n = nextRing({ prayer: a.adhan, offset: 0, days: [] }, new Date(from.getTime() + 60000)); if (!n) break; times.push(n.getTime()); bodies.push(body(a.adhan, n)); from = n; }
          o.upcoming = times; o.bodies = bodies; o.body = bodies[0];
        }
        o.title = en ? 'Time for ' + PEN[a.adhan] + ' prayer' : 'حان وقت صلاة ' + PRAYERS[a.adhan];
        if (snd[a.adhan] === 'beeps') o.sound = { kind: 'beeps' };  
        o.sound = api.adhanSound(a.adhan);  
        api.quietNative(o);  
      }
      return o;
    });
      var deliver=function(o){api.nativeOccurrences(o.alarms);return api.nativeSet(JA,o);},xs=root.JawnaXSync&&root.JawnaXSync.enabled()&&root.JawnaXSyncReminders;
    Promise.resolve().then(function () { return xs ? xs.alarms({alarms:list},deliver) : deliver({alarms:list}); }).then(function (r) {
      var ok = r !== false && !(r && (r.error || r.ok === false || r.success === false || r.authorized === false || r.scheduled === false || r.authorization === 'denied'));
      if (ok) {
        api.noteGentle(r); api.noteQuiet(r);
        try { s.setItem('jawna.alarm.nativeSync', String(Date.now())); } catch (e) {}
      }
      if (done) done(ok);
    }, function () { if (done) done(false); });
    return true;
  };
  

  var QUIET_AFTER = 90 * 60000;
  function sg(k) { try { return storage().getItem(k); } catch (e) { return null; } }
  api.muteOn = function () { return sg('jawna.prayer.mute') === '1'; };
  api.mosqueOn = function () { return sg('jawna.prayer.mosqueMute') !== '0'; };
  api.atMosque = function () { var a = null; try { a = JSON.parse(sg('jawna.prayer.atMosque')); } catch (e) {} return a && a.t && Date.now() - a.t < QUIET_AFTER ? a : null; };
  api.quietUntil = function () { var m = api.mosqueOn() && api.atMosque(); return m ? m.t + QUIET_AFTER : 0; };
   
  api.quietAt = function (when) {
    if (api.muteOn()) return 'manual';
    var t = when == null ? Date.now() : +when, u = api.quietUntil();
    return u && t <= u ? 'mosque' : '';
  };
  api.nativeQuiet = function () {
    var C0 = root.Capacitor;
    try { var H = C0 && C0.PluginHeaders; if (H) for (var i = 0; i < H.length; i++) if (H[i] && H[i].name === 'JawnaAlarm') { if ((H[i].methods || []).some(function (m) { return m && m.name === 'quiet'; })) return true; break; } } catch (e) {}
    return sg('fawz.native.quiet') === '1';
  };
  api.noteQuiet = function (r) { try { if (r && r.quiet) storage().setItem('fawz.native.quiet', '1'); } catch (e) {} };
  api.quietPayload = function () {
    var n = null; try { n = JSON.parse(sg('jawna.mosques.near')); } catch (e) {}
    var list = n && Array.isArray(n.list) ? n.list.slice(0, 80).map(function (x) { return [+x[0], +x[1]]; }) : [];
    return { manual: api.muteOn(), mosque: api.mosqueOn(), until: api.quietUntil(), mosques: api.mosqueOn() ? list : [], r: 150 };
  };
   
  api.quietNative = function (o) {
    if (!o || !/^adhan-/.test(String(o.id || ''))) return o;
    var q = api.quietPayload(); o.quiet = q;
    if (q.manual) delete o.repeat;
    if (api.nativeQuiet()) return o;
    if (q.manual) { o.enabled = false; o.nextAt = null; delete o.upcoming; delete o.bodies; return o; }
    if (q.until && Array.isArray(o.upcoming)) {
      var keep = [], kb = [];
      o.upcoming.forEach(function (t, i) { if (t > q.until) { keep.push(t); if (o.bodies) kb.push(o.bodies[i]); } });
      if (keep.length !== o.upcoming.length) {
        delete o.repeat;
        if (!keep.length) { o.enabled = false; o.nextAt = null; delete o.upcoming; delete o.bodies; return o; }
        o.upcoming = keep; o.nextAt = keep[0]; if (o.bodies) { o.bodies = kb; o.body = kb[0]; }
        var d0 = new Date(keep[0]); o.time = pad(d0.getHours()) + ':' + pad(d0.getMinutes());
      }
    }
    return o;
  };
   
  api.nativeOccurrences = function (alarms) {
    var xs = root.JawnaXSync, acks = xs && xs.enabled() ? Object.keys(xs.snapshot().acks || {}) : [];
    alarms.forEach(function (alarm) {
      alarm.nativePrayerRepeat = !!(alarm.prayer && alarm.days && alarm.days.length);
      var prefix = 'alarm.' + alarm.id + '.';
      alarm.skipDates = acks.filter(function (id) {
        return id.indexOf(prefix) === 0 && /^\d{4}-\d{2}-\d{2}$/.test(id.slice(prefix.length));
      }).map(function (id) { return id.slice(prefix.length); });
    });
    return alarms;
  };
  

  api.takePrayed = function () {
    var C0 = root.Capacitor, JA = C0 && C0.Plugins && C0.Plugins.JawnaAlarm, ok = false, s = storage();
    try { var H = C0 && C0.PluginHeaders; if (H) for (var i = 0; i < H.length; i++) if (H[i] && H[i].name === 'JawnaAlarm') { ok = (H[i].methods || []).some(function (m) { return m && m.name === 'takePrayed'; }); break; } } catch (e) {}
    if (!ok || !JA || !s) return false;
    JA.takePrayed().then(function (r) {
      var items = r && Array.isArray(r.items) ? r.items : [], FIVE = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'], K = 'jawna.prayer.log';
      if (!items.length) return;
      var l = null; try { l = JSON.parse(s.getItem(K)); } catch (e) {}
      if (!l || typeof l !== 'object' || Array.isArray(l)) l = {};
      var pl = loadPlace(), done = [];
      items.forEach(function (it) {
        var i = FIVE.indexOf(it && it.p), at = +(it && it.at);
        if (i < 0 || !(at > 0) || at > Date.now() + 36e5) return;
        var d = placeToday(new Date(at), pl), k = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
        var m = String(l[k] || '').split('').slice(0, 5); while (m.length < 5) m.push('0');
        m = m.map(function (c) { return +c >= 1 && +c <= 5 ? c : '0'; });
        if (m[i] !== '0') return;
        m[i] = '1'; l[k] = m.join(''); done.push(it.p + ' ' + k + ' ' + l[k]);
      });
      try { console.log('[fawz-prayed] ' + items.length + ' taken, marked: ' + (done.join(', ') || 'none')); } catch (e) {}
      if (!done.length) return;
      var t = JSON.stringify(l);
      if (root.FawzSave) root.FawzSave(K, t); else try { s.setItem(K, t); } catch (e) {}
      try { root.dispatchEvent(new StorageEvent('storage', { key: K })); } catch (e) {}
    }, function () {});
    return true;
  };
  

  function lastL(ar, en) {
    var J = root.JawnaSettings, l = J && J.lang ? J.lang() : 'ar';
    if (l === 'ar') return ar;
    if (l === 'en') return en;
    try { if (J.i18nOk && J.i18nOk()) { var o = J.t(ar); if (o && (o !== ar || (J.known && J.known(ar)))) return o; } } catch (e) {}
    return en;
  }
  api.lastAdhanView = function (rec, playing) {
    var names = { fajr: lastL('الفجر', 'Fajr'), dhuhr: lastL('الظهر', 'Dhuhr'), asr: lastL('العصر', 'Asr'), maghrib: lastL('المغرب', 'Maghrib'), isha: lastL('العشاء', 'Isha') };
    var why = rec.why || (playing ? 'playing' : 'cut');
    var words = {
      full: lastL('اكتمل حتى النهاية', 'Played to the end'),
      note: lastL('نغمة', 'Chime') + ' · ' + lastL('اكتمل حتى النهاية', 'Played to the end'),
      short: lastL('اكتمل المقطع القصير', 'The short version finished'),
      playing: lastL('يعمل الآن', 'Playing now'),
      stopped: lastL('توقف لأنك أوقفته', 'Stopped by you'),
      call: lastL('توقف بسبب مكالمة', 'Stopped by a call'),
      focus: lastL('توقف لأن تطبيقًا آخر شغّل صوتًا', 'Stopped: another app started playing sound'),
      replaced: lastL('توقف لأن تنبيهًا آخر حلّ محله', 'Stopped: another alarm took its place'),
      limit: lastL('توقف عند الحد الأقصى للمدة', 'Stopped at the time limit'),
      system: lastL('أوقفه الهاتف قبل نهايته', 'The phone stopped it before the end'),
      cut: lastL('أوقفه الهاتف قبل نهايته', 'The phone stopped it before the end'),
      file: lastL('لم يعمل: تعذّر تشغيل التسجيل', 'Not played: the recording could not be played'),
      tone: lastL('لم يعمل: اختيرت نغمة أخرى من إعدادات الهاتف', 'Not played: another tone is set in phone settings'),
      silent: lastL('لم يعمل: الهاتف على الصامت', 'Not played: the phone was on silent'),
      dnd: lastL('لم يعمل: وضع عدم الإزعاج مفعّل', 'Not played: Do Not Disturb was on'),
      muted: lastL('لم يعمل: الصوت مكتوم في التطبيق', 'Not played: muted in the app'),
      mosque: lastL('لم يعمل: كنت قرب مسجد', 'Not played: you were near a mosque'),
      missed: lastL('لم يعمل: كان الهاتف مطفأ أو التطبيق موقوفًا', 'Not played: the phone was off or the app was force-stopped')
    };
    return { prayer: names[rec.prayer] || '', result: words[why] || words.cut, ok: why === 'full' || why === 'short' || why === 'note' || why === 'playing', why: why };
  };
  api.showLastAdhan = function (el, wrap) {
    var C0 = root.Capacitor, has = false;
    try { var H = C0.PluginHeaders; for (var i = 0; i < H.length; i++) if (H[i].name === 'JawnaAlarm') has = (H[i].methods || []).some(function (m) { return m && m.name === 'lastAdhan'; }); } catch (e) {}
    if (!el || !has || C0.getPlatform() !== 'android') return false;
    function draw(r) {
      var rec = r && r.record, J = root.JawnaSettings, lang = J && J.lang ? J.lang() : 'ar';
      function line(text, strong) { var s = root.document.createElement(strong ? 'b' : 'span'); s.textContent = text; s.style.display = 'block'; el.appendChild(s); }
      el.textContent = '';
      if (!rec) line(lastL('آخر أذان: لم يُسجَّل أذان على هذا الهاتف بعد', 'Last adhan: none recorded on this phone yet'));
      else {
        var v = api.lastAdhanView(rec, r.playing), place = loadPlace();
        var time = function (ms) { var t = placeClock(new Date(ms), place); return lang === 'ar' ? String(t).replace(/\s?AM$/, ' \u0635').replace(/\s?PM$/, ' \u0645') : t; };
        var day = '';
        if (new Date(rec.planned).toDateString() !== new Date().toDateString()) {
          try { day = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-u-nu-latn' : lang, { weekday: 'long', day: 'numeric', month: 'short' }).format(new Date(rec.planned)); } catch (e) {}
        }
        line(lastL('آخر أذان', 'Last adhan') + ': ' + v.prayer + (day ? ' · ' + day : ''), true);
        var late = rec.start ? Math.round((rec.start - rec.planned) / 1000) : 0;
        line(lastL('الموعد', 'Planned') + ' ' + time(rec.planned) + (rec.start ? ' · ' + lastL('بدأ', 'Started') + ' ' + time(rec.start) : '') +
          (late >= 10 ? ' (' + lastL('تأخر بالثواني', 'seconds late') + ': ' + late + ')' : ''));
        line(v.result);
        el.setAttribute('data-why', v.why);
      }
      el.hidden = false; if (wrap) wrap.hidden = false;
    }
     
    var first = !el.fawzLast; el.fawzLast = el.fawzLast || {};
    if (first) root.addEventListener('jawna:i18n-ready', function again() {
      if (!el.isConnected) { root.removeEventListener('jawna:i18n-ready', again); return; }
      if (el.fawzLast.r) draw(el.fawzLast.r);
    });
    Promise.resolve(C0.nativePromise('JawnaAlarm', 'lastAdhan', {})).then(function (r) { el.fawzLast.r = r || {}; draw(r); }).catch(function () {});
    return true;
  };
  root.JawnaAlarmCore = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

 
