 
 
 
 
 
 
 
 
(function (root) {
  'use strict';

  var KEY = 'jawna.reminders', FIRED_KEY = 'jawna.reminders.fired', NATIVE_KEY = 'jawna.reminders.native';
  var PLACE_KEY = 'jawna-alarm-place', DEFAULT_PLACE = { lat: 24.2075, lon: 55.7447, isDefault: true };
  var VERSION = 1, DAY = 86400000, GRACE = 10 * 60000;
  var PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  var PRAYER_NAMES = { fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
  var SALAWAT_TIMES = { 1: ['12:00'], 3: ['10:00', '14:00', '20:00'], 5: ['09:00', '11:30', '14:00', '17:00', '20:30'] };

  var DEFAULTS = {
    v: VERSION,
    suhoor: { on: false, before: 30 },
    iftar: { on: false },
    taraweeh: { on: false, after: 30 },
    morning: { on: false, mode: 'fajr', after: 30, time: '06:30' },
    evening: { on: false, mode: 'asr', after: 15, time: '17:00' },
    quran: { on: false, time: '20:00', target: 0, unit: 'pages' },
    kahf: { on: false, time: '09:00' },
    hifz: { on: false, time: '05:30' },  
    prayer: { on: false, prayers: PRAYERS.slice(), before: 10 },
    monthu: { on: false, time: '21:00' },
    white: { on: false, time: '21:00', each: true },
    salawat: { on: false, count: 3 },
    group: { on: false, prayers: [], line: '', hadith: true }  
  };

   
    function xsync(){return root.JawnaXSync&&root.JawnaXSync.enabled()&&root.JawnaXSyncReminders;}
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function isHM(s) { return typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s); }
  function oneOf(v, list, d) { return list.indexOf(v) !== -1 ? v : d; }

   
  function normalize(raw) {
    var c = clone(DEFAULTS), r = raw && typeof raw === 'object' ? raw : {};
    Object.keys(DEFAULTS).forEach(function (k) {
      if (k === 'v' || !r[k] || typeof r[k] !== 'object') return;
      Object.keys(DEFAULTS[k]).forEach(function (f) { if (r[k][f] !== undefined) c[k][f] = r[k][f]; });
      c[k].on = c[k].on === true;
    });
    ['morning', 'evening', 'quran', 'kahf', 'hifz', 'monthu', 'white'].forEach(function (k) { if (!isHM(c[k].time)) c[k].time = DEFAULTS[k].time; });
    c.suhoor.before = oneOf(Number(c.suhoor.before), [15,30,45,60,90], 30);
    c.taraweeh.after = oneOf(Number(c.taraweeh.after), [0,15,30,45,60], 30);
    c.morning.mode = oneOf(c.morning.mode, ['fajr', 'fixed'], 'fajr');
    c.morning.after = oneOf(Number(c.morning.after), [15, 30, 45, 60], 30);
    c.evening.mode = oneOf(c.evening.mode, ['asr', 'fixed'], 'asr');
    c.evening.after = oneOf(Number(c.evening.after), [0, 15, 30, 60], 15);
    c.quran.target = Math.max(0, Math.min(604, Math.round(Number(c.quran.target) || 0)));
    c.quran.unit = oneOf(c.quran.unit, ['pages', 'ayahs'], 'pages');
    c.prayer.prayers = Array.isArray(c.prayer.prayers) ? PRAYERS.filter(function (p) { return c.prayer.prayers.indexOf(p) !== -1; }) : PRAYERS.slice();
    c.prayer.before = oneOf(Number(c.prayer.before), [5, 10, 15, 30], 10);
    c.white.each = c.white.each !== false;
    c.salawat.count = oneOf(Number(c.salawat.count), [1, 3, 5], 3);
      c.group.prayers = PRAYERS.filter(function (p) { return Array.isArray(c.group.prayers) && c.group.prayers.indexOf(p) !== -1; });
    c.group.line = String(c.group.line || '').slice(0, 140); c.group.hadith = c.group.hadith !== false; if (!c.group.prayers.length) c.group.on = false;
      c.custom = (Array.isArray(r.custom) ? r.custom : []).filter(function (x) { return x && typeof x === 'object'; }).slice(0, 30).map(function (x, i) {
      var days = Array.isArray(x.days) ? x.days.map(Number).filter(function (d, j, a) { return d >= 0 && d <= 6 && d === Math.floor(d) && a.indexOf(d) === j; }) : [];
      var out = { id: /^[a-z0-9]{1,24}$/.test(String(x.id)) ? String(x.id) : 'c' + i, on: x.on === true, title: String(x.title || '').slice(0, 60) || 'تذكير', body: String(x.body || '').slice(0, 200),
        mode: oneOf(x.mode, ['time', 'prayer'], 'time'), time: isHM(x.time) ? x.time : '08:00', prayer: oneOf(x.prayer, PRAYERS, 'fajr'),
        offset: Math.max(-120, Math.min(180, Math.round(Number(x.offset) || 0))), days: days.length === 7 ? [] : days };
       
      if(x.target)out.target=clone(x.target);
      if(x.prayer==='sunrise')out.prayer='sunrise';
      return xsync()?xsync().custom(x,out):out;
    });
     
    ['arafah','ashura','tasua','shawwal'].forEach(function (k) { c[k] = { on: !!(r[k] && r[k].on === true) }; });
    return c;
  }

  function storage() { try { return root.localStorage || null; } catch (e) { return null; } }
  function readJSON(key, fallback) { try { var s = storage(); var v = s && JSON.parse(s.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; } }
  

  function writeJSON(key, value) {
    var s = storage(), text = JSON.stringify(value);
    if (!s) return false;
    try { s.setItem(key, text); return true; } catch (e) {}
    try { for (var i = s.length - 1; i >= 0; i--) { var k = s.key(i); if (k && k.indexOf('jawna.words.') === 0) s.removeItem(k); } s.setItem(key, text); return true; } catch (e2) {}
    return false;
  }
  var fullSaid = 0;
  function saveFailed(user) {
    if (!user && Date.now() - fullSaid < 10000) return; fullSaid = Date.now();
    var ar = !root.document || (root.document.documentElement.lang || 'ar').indexOf('ar') === 0;
    var msg = ar ? 'مساحة الجهاز ممتلئة، لم يُحفظ التغيير' : 'Phone storage is full. The change was not saved.';
    try { if (root.JawnaUI && root.JawnaUI.toast) root.JawnaUI.toast(msg, { icon: 'info' }); } catch (_) {}
  }
  function load() { return normalize(readJSON(KEY, null)); }
  function save(cfg, onFailure) {
    var c = normalize(cfg);
    if (writeJSON(KEY, c)) return c;
    if (onFailure) onFailure();
    saveFailed(!!onFailure);
    return load();
  }
  function waterConfig() {
    if (!root.JawnaLab || !root.JawnaLab.on('water')) return null;
    var w = readJSON('jawna.water.v1', {});
    return w && w.reminders === true ? w : null;
  }
  function ramadanOn() { return true; }  
  function hijriDate(d) { return root.JawnaSettings.hijriParts(d); }
  function iqamaOn() {
    var iq = root.JawnaSettings && root.JawnaSettings.iqama, alerts = iq && iq.conf().alerts;
    return !!alerts && Object.keys(alerts).some(function (k) { return alerts[k]; });
  }
  function anyOn(cfg) { return iqamaOn() || !!waterConfig() || Object.keys(DEFAULTS).some(function (k) { return k !== 'v' && (['suhoor','iftar','taraweeh'].indexOf(k)<0 || ramadanOn()) && cfg[k] && cfg[k].on; }) || (cfg.custom || []).some(function (x) { return x.on; }); }

   
  function at(day, hm) { var p = hm.split(':'); return new Date(day.getFullYear(), day.getMonth(), day.getDate(), +p[0], +p[1], 0, 0); }
  function addDays(day, n) { return new Date(day.getFullYear(), day.getMonth(), day.getDate() + n); }
  function dateKey(d) { return d.getFullYear() + '-' + (d.getMonth() < 9 ? '0' : '') + (d.getMonth() + 1) + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate(); }
  function arabicDigits(v) { return String(v).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }

  function hijriDay(d) { return hijriDate(d).d; }

   
   
   
  function getPlace() { var p = readJSON(PLACE_KEY, null); return p && isFinite(p.lat) && isFinite(p.lon) ? p : DEFAULT_PLACE; }
  function adhanPrayerTime(place) {
    var cache = {};
    return function (prayer, day) {
      var adhan = root.adhan;
      if (!adhan) return null;
      var noon = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 12), k = noon.getTime(), t = cache[k];
      if (!t) {
        var S = root.JawnaSettings;
        try { t = S && S.prayerTimes ? S.prayerTimes(adhan, place, noon) : null; } catch (e) { t = null; }
        if (!t) t = new adhan.PrayerTimes(new adhan.Coordinates(place.lat, place.lon), noon, adhan.CalculationMethod.Dubai());
        cache[k] = t;
      }
      return t[prayer] || null;
    };
  }

  function minutesWord(n) { return arabicDigits(n) + ' ' + (n >= 3 && n <= 10 ? 'دقائق' : 'دقيقة'); }

   
  function noFast(h) { return (h.m === 10 && h.d === 1) || (h.m === 12 && h.d >= 10 && h.d <= 13); }
   
  function fastingDay(day, cfg, h) {
    h = h || hijriDate(day); cfg = cfg || load();
    function on(k) { return !!(cfg[k] && cfg[k].on === true); }
    if (h.m === 9) return true;
    if (noFast(h)) return false;
    var planned = readJSON('jawna.ramadan.v1', {}).qadaPlan;
    if (Array.isArray(planned) && planned.indexOf(dateKey(day)) >= 0) return true;
    return (on('monthu') && (day.getDay() === 1 || day.getDay() === 4)) ||
      (on('white') && h.d >= 13 && h.d <= 15) ||
      (on('arafah') && h.m === 12 && h.d === 9) ||
      (on('ashura') && h.m === 1 && h.d === 10) || (on('tasua') && h.m === 1 && h.d === 9) ||
      (on('shawwal') && h.m === 10 && h.d >= 2 && h.d <= 7);
  }

   
   
   
  function schedule(cfg, from, opts) {
    cfg = normalize(cfg);
    opts = opts || {};
    var days = opts.days || 7, grace = opts.grace == null ? 0 : opts.grace;
    var place = opts.place || getPlace(), S = root.JawnaSettings;
    var pt = opts.prayerTime || adhanPrayerTime(place);
    var hd = opts.hijriDay || hijriDay;
    var start = from.getTime() - grace, end = from.getTime() + days * DAY;
    var out = [], seen = {}, IQ = root.JawnaSettings && root.JawnaSettings.iqama;
    var iqc = IQ && IQ.conf(place), base = S && S.prayerToday ? S.prayerToday(from, place) : new Date(from.getFullYear(), from.getMonth(), from.getDate());
     
     
    var windows = [];
    for (var w = -2; w <= days + 2; w++) PRAYERS.forEach(function (p) {
      var ad = pt(p, addDays(base, w)); if (!ad) return;
      var key = p === 'dhuhr' && (S && S.prayerWeekday ? S.prayerWeekday(ad) : ad.getDay()) === 5 ? 'jumua' : p;
      var iqAt = IQ && IQ.alertAt(key, ad, iqc), khutbah = IQ && key === 'jumua' && IQ.jumuaAt(ad, iqc);
      windows.push({ start: +ad, end: Math.max(+ad + 30 * 60000, iqAt ? +iqAt + 10 * 60000 : 0, khutbah ? +khutbah + 30 * 60000 : 0) });
    });
    windows.sort(function (a, b) { return a.start - b.start; });
    function protect(when) {
      var t = +when;
      windows.forEach(function (win) { if (t >= win.start && t <= win.end) t = win.end + 60000; });
      return new Date(t);
    }
    function push(kind, when, title, body, url, extra, prayerTied) {
      if (!when || isNaN(when)) return;
      var original = when;
      if (kind !== 'prayer' && kind !== 'iqama' && !prayerTied) when = protect(when);
      var t = when.getTime();
      if (t <= start || +original > end) return;
       
      

      var idDay = original; try { if (S && S.prayerToday) idDay = S.prayerToday(original, place); } catch (_) {}
      var id = kind + (extra ? '-' + extra : '') + '-' + dateKey(idDay);
      if (seen[id]) return;
      if(xsync()&&root.JawnaXSync.hasAck(id))return;  
      seen[id] = true;
      var settings = root.JawnaSettings, code = settings && settings.lang ? settings.lang() : 'ar';
      var originalTitle = title, itemLang = code;
      if (kind === 'custom') {
        itemLang = '';
      } else if (code === 'ar' || code === 'en') {
        title = legacyText(title);
        body = legacyText(body);
        if (code === 'en' && /[ء-ي]/.test(title)) itemLang = 'ar';
      } else {
        title = exact(title);
        if (title === originalTitle) itemLang = 'ar';
         
        if (['morning','evening','iftar','salawat'].indexOf(kind) < 0) body = exact(body);
      }
      out.push({ id: id, kind: kind, at: new Date(t), title: title, body: body, url: url, lang: itemLang });
      function exact(v) { return settings && settings.tExact ? settings.tExact(v) : v; }
      function legacyText(v) {
        v = String(v == null ? '' : v).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
        return code === 'en' && settings && settings.t ? settings.t(v) : v;
      }
    }
    for (var i = -2; i <= days; i++) {
      var day = addDays(base, i), wd = day.getDay(), tomorrow = addDays(day, 1), tw = tomorrow.getDay();
      var hday = (opts.hijriDate || hijriDate)(day);
      if (cfg.suhoor.on && fastingDay(day, cfg, hday)) {
        var sf = pt('fajr', day), sen = root.JawnaSettings && root.JawnaSettings.lang() === 'en';
        if (sf) push('suhoor', new Date(+sf - cfg.suhoor.before * 60000), sen ? 'Suhoor reminder' : 'تذكير السحور', sen ? 'Fajr is approaching. Prepare for your fast.' : 'اقترب الفجر. استعد لصيامك.', '/islam/ramadan/', null, true);
      }
      if (iqc) PRAYERS.forEach(function (p) {
        var ad = pt(p, day); if (!ad) return;
        var key = p === 'dhuhr' && day.getDay() === 5 ? 'jumua' : p;
        if (!iqc.alerts[key]) return;
        var clock = IQ.alertAt(key, ad, iqc); if (!clock) return;
        var en = root.JawnaSettings.lang() === 'en', name = en ? {fajr:'Fajr',dhuhr:'Dhuhr',asr:'Asr',maghrib:'Maghrib',isha:'Isha',jumua:'Jumuah'}[key] : (key === 'jumua' ? 'الجمعة' : PRAYER_NAMES[key]);
        var message = en ? name + (iqc.lead ? ' iqama in ' + iqc.lead + ' min' : ' iqama now') : (iqc.lead ? 'إقامة ' + name + ' بعد ' + minutesWord(iqc.lead) : 'حان وقت إقامة ' + name);
        push('iqama', new Date(+clock - iqc.lead * 60000), en ? name + ' iqama' : 'إقامة ' + name, message, '/islam/prayer/', key);
      });
      

      var ramOn = opts.ramadanOn === undefined ? ramadanOn() : opts.ramadanOn, ten = root.JawnaSettings && root.JawnaSettings.lang && root.JawnaSettings.lang() === 'en';
      var ti = cfg.taraweeh.on && ramOn && (opts.hijriDate || hijriDate)(tomorrow).m === 9 && pt('isha', day);
      if (ti) push('taraweeh', new Date(+ti + cfg.taraweeh.after * 60000), ten ? 'Taraweeh reminder' : 'تذكير التراويح', ten ? 'Time for your Ramadan night prayer.' : 'حان وقت قيام رمضان.', '/islam/ramadan/', null, true);
       
      if ((opts.ramadanOn === undefined ? ramadanOn() : opts.ramadanOn) && hday.m === 9) {
        var ren = root.JawnaSettings && root.JawnaSettings.lang && root.JawnaSettings.lang() === 'en';
        var rf = pt('fajr', day), rm = pt('maghrib', day), ri = pt('isha', day);
        if (cfg.iftar.on && rm) push('iftar', rm, ren ? 'Iftar time' : 'حان الإفطار', ren ? 'Dhahaba adh-dhama’u wabtallatil-‘uruqu wa thabatal-ajru in sha’ Allah. Abu Dawud 2357.' : 'ذهب الظمأ وابتلت العروق وثبت الأجر إن شاء الله. أبو داود ٢٣٥٧.', '/islam/ramadan/', null, true);
      }
       
      var water = waterConfig();
      if (water) PRAYERS.forEach(function (p, index) {
        var slot = (water.slots || {})[p] || {};
        if (slot.on === false) return;
        var ad = pt(p, day); if (!ad) return;
        var before = slot.mode === 'before', when = new Date(+ad + (before ? -15 : 10) * 60000);
        var en = root.JawnaSettings && root.JawnaSettings.lang() === 'en';
        var names = ['Fajr','Dhuhr','Asr','Maghrib','Isha'];
        push('water', when, en ? 'Water time 💧' : 'حان وقت الماء 💧',
          en ? 'A glass ' + (before ? 'before ' : 'after ') + names[index] : 'كوب ' + (before ? 'قبل' : 'بعد') + ' صلاة ' + PRAYER_NAMES[p] + ' يجدد نشاطك', '/islam/water/', p);
      });
      if (cfg.morning.on) {
        var f = cfg.morning.mode === 'fajr' ? pt('fajr', day) : null;
        push('morning', f ? new Date(f.getTime() + cfg.morning.after * 60000) : (cfg.morning.mode === 'fixed' ? at(day, cfg.morning.time) : null),
          'أذكار الصباح', 'أصبحنا وأصبح الملك لله. حان وقت أذكار الصباح.', '/islam/adhkar/', null, !!f);
      }
      if (cfg.evening.on) {
        var a = cfg.evening.mode === 'asr' ? pt('asr', day) : null;
        push('evening', a ? new Date(a.getTime() + cfg.evening.after * 60000) : (cfg.evening.mode === 'fixed' ? at(day, cfg.evening.time) : null),
          'أذكار المساء', 'أمسينا وأمسى الملك لله. حان وقت أذكار المساء.', '/islam/adhkar/', null, !!a);
      }
      if (cfg.quran.on) {
        var tgt = cfg.quran.target;
        var goal = tgt ? ' هدف اليوم: ' + arabicDigits(tgt) + ' ' + (cfg.quran.unit === 'pages' ? (tgt === 1 ? 'صفحة' : tgt <= 10 ? 'صفحات' : 'صفحة') : (tgt === 1 ? 'آية' : tgt <= 10 ? 'آيات' : 'آية')) + '.' : '';
        push('quran', at(day, cfg.quran.time), 'ورد القرآن اليومي', 'حان وقت وردك من القرآن.' + goal, '/islam/quran/');
      }
      if (cfg.hifz && cfg.hifz.on) push('hifz', at(day, cfg.hifz.time), 'ورد الحفظ اليومي', 'حان وقت حفظك ومراجعتك اليومية.', '/islam/quran/?tool=hifz');  
      if (cfg.kahf.on && wd === 5) push('kahf', at(day, cfg.kahf.time), 'سورة الكهف', 'يوم الجمعة. لا تنسَ قراءة سورة الكهف.', '/islam/quran/#18');
      if (cfg.prayer.on) {
        cfg.prayer.prayers.forEach(function (p) {
          var t = pt(p, day);
          if (t) push('prayer', new Date(t.getTime() - cfg.prayer.before * 60000), 'صلاة ' + PRAYER_NAMES[p],
            'صلاة ' + PRAYER_NAMES[p] + ' بعد ' + minutesWord(cfg.prayer.before) + '.', '/islam/prayer/', p);
        });
      }
       
      var whiteTomorrow = false, noFastTomorrow = noFast((opts.hijriDate || hijriDate)(tomorrow));  
      if (cfg.white.on && !noFastTomorrow) {
        var h = hd(tomorrow);
        if (h === 13 || (cfg.white.each && (h === 14 || h === 15))) {
          whiteTomorrow = true;
          var nth = { 13: 'أول', 14: 'ثاني', 15: 'ثالث' }[h];
          push('white', at(day, cfg.white.time), 'صيام الأيام البيض',
            'غدًا ' + arabicDigits(h) + ' من الشهر الهجري، ' + nth + ' الأيام البيض.' + (tw === 1 || tw === 4 ? ' ويوافق ' + (tw === 1 ? 'الاثنين' : 'الخميس') + '.' : ''), '/islam/calendar/', String(h));
        }
      }
      if (cfg.monthu.on && !noFastTomorrow && (tw === 1 || tw === 4) && !(whiteTomorrow && cfg.white.time === cfg.monthu.time)) {
        push('monthu', at(day, cfg.monthu.time), 'صيام ' + (tw === 1 ? 'الاثنين' : 'الخميس'),
          'غدًا ' + (tw === 1 ? 'الاثنين' : 'الخميس') + '. تذكير بنية الصيام.', '/islam/calendar/');
      }
      if (cfg.salawat.on && wd === 5) {
        SALAWAT_TIMES[cfg.salawat.count].forEach(function (hm, n) {
          push('salawat', at(day, hm), 'الصلاة على النبي ﷺ', 'اللهم صلِّ وسلم على نبينا محمد.', '/islam/adhkar/', String(n + 1));
        });
      }
        if (cfg.group.on) {
        var gEn = false; try { gEn = !!(root.JawnaSettings && root.JawnaSettings.lang() === 'en'); } catch (e) {}
        var GEN = { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };
        cfg.group.prayers.forEach(function (p) {
          push('group', pt(p, day), gEn ? 'Send the ' + GEN[p] + ' reminder to your group' : 'أرسل تذكير ' + PRAYER_NAMES[p] + ' للمجموعة',
            gEn ? (cfg.group.hadith ? "Tap to share the prayer reminder with today's hadith." : 'Tap to share the prayer reminder.') : (cfg.group.hadith ? 'اضغط لمشاركة تذكير الصلاة مع حديث اليوم.' : 'اضغط لمشاركة تذكير الصلاة.'),
            '/islam/reminders/?group=' + p, p, true);  
        });
      }
        (cfg.custom || []).forEach(function (x) {
        if (!x.on || (x.days.length && x.days.indexOf(wd) < 0)) return;
        var ct = x.mode === 'prayer' ? pt(x.prayer, day) : at(day, x.time);
        if (ct && x.mode === 'prayer') ct = new Date(ct.getTime() + x.offset * 60000);
        push('custom', ct, x.title, x.body || x.title, xsync()&&x.target?xsync().url(x.target,root.location&&root.location.origin):'/islam/reminders/', x.id, x.mode === 'prayer');    
      });
    }
    if(xsync()&&xsync().extras) (xsync().extras(from,days) || []).forEach(function (item) {
      if (item.kind !== 'prayer' && item.kind !== 'iqama') item.at = protect(item.at);
       
      if (+item.at > start) out.push(item);
    });  
    out.sort(function (x, y) { return x.at - y.at; });
    return out;
  }

  var api = {
    KEY: KEY, VERSION: VERSION, DEFAULTS: DEFAULTS, PRAYERS: PRAYERS, PRAYER_NAMES: PRAYER_NAMES, SALAWAT_TIMES: SALAWAT_TIMES,
    hijriDate: hijriDate, ramadanOn: ramadanOn, normalize: normalize, load: load, save: save, anyOn: anyOn, schedule: schedule, fastingDay: fastingDay, hijriDay: hijriDay, getPlace: getPlace,
    adhanPrayerTime: adhanPrayerTime, arabicDigits: arabicDigits, dateKey: dateKey
  };
  root.JawnaReminders = api;
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  if (typeof document === 'undefined') return;

   
  var timer = null, tabToken = Math.random().toString(36).slice(2);

  function nativePlugin() { var c = root.Capacitor; return c && c.Plugins && c.Plugins.LocalNotifications || null; }

  function ensureAdhan(cb) {
    if (root.adhan) return cb();
    var s = document.querySelector('script[src*="/alarm/adhan.min.js"]');
    if (!s) { s = document.createElement('script'); s.src = '/alarm/adhan.min.js?v=7a1a69cd4f59c04e6b41d0f0b6d51178d2c8fe18f41b82dffee1641676aa7822'; s.async = true; document.head.appendChild(s); }  
    var done = false, finish = function () { if (!done) { done = true; cb(); } };
    s.addEventListener('load', finish); s.addEventListener('error', finish);
    setTimeout(finish, 8000);
  }

   
   
  function show(item) {
    var N = root.Notification;
    if (!N || N.permission !== 'granted') return Promise.resolve(false);
    var options = { body: item.body, tag: 'islam-reminder-' + item.id, icon: '/app-icon-192.png', badge: '/app-icon-192.png', lang: 'ar', dir: 'rtl', data: { url: item.url, kind: 'islam-reminder' } };
    if (item.lang) {
      options.lang = item.lang;
      var doc = root.document && root.document.documentElement;
      options.dir = item.lang === 'ar' ? 'rtl' : item.lang === 'en' ? 'ltr' :
        (doc && doc.lang === item.lang ? doc.dir : 'auto');
    } else if (item.kind === 'custom') {
      delete options.lang; options.dir = 'auto';
    }
    if(xsync())xsync().webOptions(item,options);  
    if (['water','suhoor','iftar','taraweeh','iqama'].indexOf(item.kind)>=0) {
      options.silent = item.kind === 'water';
      if (!item.lang && root.JawnaSettings && root.JawnaSettings.lang() === 'en') { options.lang = 'en'; options.dir = 'ltr'; }
    }
    var sw = root.navigator && root.navigator.serviceWorker;
    var viaPage = function () {
      try {
        var n = new N(item.title, options);
        n.onclick = function () { if(xsync())xsync().action('open',item);   try { root.focus(); } catch (e) {} root.location.href = item.url; n.close(); };
        return true;
      } catch (e) { return false; }
    };
    if (!sw || !sw.getRegistration) return Promise.resolve(viaPage());
    return sw.getRegistration().then(function (reg) {
      if (reg && reg.active && reg.showNotification) return reg.showNotification(item.title, options).then(function () { return true; });
      return viaPage();
    }).catch(function () { return viaPage(); });
  }

   
  function claim(id) {
    var fired = readJSON(FIRED_KEY, {}), now = Date.now();
    if (fired[id]) return Promise.resolve(false);
    Object.keys(fired).forEach(function (k) { if (now - (fired[k].t || 0) > 3 * DAY) delete fired[k]; });
    fired[id] = { t: now, by: tabToken };
    writeJSON(FIRED_KEY, fired);
    return new Promise(function (resolve) {
      setTimeout(function () { var f = readJSON(FIRED_KEY, {}); resolve(!!f[id] && f[id].by === tabToken); }, 60 + Math.random() * 140);
    });
  }

  function nativeActive() { return !!nativePlugin() && readJSON(NATIVE_KEY, null) != null; }

  var lateNativeLanguage = null;
  function readyToSchedule(callback, nativePlan) {
    ensureAdhan(function () {
      var S = root.JawnaSettings, lang = S && S.lang ? S.lang() : 'ar';
      if (lang === 'ar' || lang === 'en' || !S.whenI18nReady) { callback(); return; }
      var resumed = false;
      function continueOnce() { if (!resumed) { resumed = true; callback(); } }
      var timeout = setTimeout(continueOnce, 1500);
      S.whenI18nReady().then(function (loaded) {
        clearTimeout(timeout);
        if (!resumed) continueOnce();
        else if (nativePlan && loaded && S.lang() === lang && lateNativeLanguage !== lang) {
          lateNativeLanguage = lang;
          syncQueue.then(function (applied) {
            if (applied && S.lang() === lang && (readJSON(NATIVE_KEY, []) || []).length) syncNative();
          });
        }
      }, function () { clearTimeout(timeout); continueOnce(); });
    });
  }

  function check() {
    if (timer) { clearTimeout(timer); timer = null; }
    var cfg = load();
    if (!anyOn(cfg)) return;
    readyToSchedule(function () {
      var now = new Date();
      var items = schedule(cfg, now, { days: 2, grace: GRACE });
      var fired = readJSON(FIRED_KEY, {});
      var canFire = !nativeActive() && root.Notification && root.Notification.permission === 'granted';
      var due = items.filter(function (it) { return it.at <= now && !fired[it.id]; });
      var next = items.filter(function (it) { return it.at > now; })[0];
      var chain = Promise.resolve();
      if (canFire) due.forEach(function (it) { chain = chain.then(function () { return claim(it.id); }).then(function (ok) { if (ok) return show(it); }); });
      else due.forEach(function (it) { fired[it.id] = { t: Date.now(), by: 'skip' }; });
      if (!canFire && due.length) writeJSON(FIRED_KEY, fired);
       
      var wait = next ? Math.min(next.at - now + 500, 15 * 60000) : 15 * 60000;
      chain.then(function () { timer = setTimeout(check, Math.max(1000, wait)); });
    });
  }

  function reminderTone(kind) {
    var tones=readJSON('fawz.reminder.sounds',{}),id=tones[kind];
    return ['note','drop','pulse'].indexOf(id)>=0?id:'note';
  }
  function nativeSound(id){return root.Capacitor&&Capacitor.getPlatform&&Capacitor.getPlatform()==='android'?'fawz_reminder_'+id+'.wav':'fawz-reminder-'+id+'.wav';}
  function reminderChannels(){
    var LN=nativePlugin();
    if(!LN||!LN.createChannel||!root.Capacitor||!Capacitor.getPlatform||Capacitor.getPlatform()!=='android')return Promise.resolve();
    return Promise.all(['note','drop','pulse'].map(function(id){return LN.createChannel({id:'fawz-reminder-'+id,name:'Reminder · '+id,importance:3,vibration:true,sound:'fawz_reminder_'+id});})).then(function (results) {
      if (!results.every(accepted)) throw Error('channel');
    });
  }
   
  function hashId(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h) % 2000000000 + 1; }
  var syncQueue = Promise.resolve();
  function syncNative() {
    syncQueue = syncQueue.then(syncNativeOnce, syncNativeOnce);
    return syncQueue;
  }
  function accepted(r) {
    return r !== false && !(r && (r.error || r.ok === false || r.success === false || r.scheduled === false || r.display === 'denied'));
  }
  function permission(LN, ask) {
    var fn = ask && LN.requestPermissions || LN.checkPermissions;
    if (!fn) return Promise.resolve(false);
    return Promise.resolve().then(function () { return fn.call(LN); }).then(function (p) { return !!p && p.display === 'granted'; }, function () { return false; });
  }
  api.permission = function (ask) { var LN = nativePlugin(); return LN ? permission(LN, ask) : Promise.resolve(false); };
  function syncNativeOnce() {
    var LN = nativePlugin(), cap = root.Capacitor;
    var planner = cap && cap.getPlatform && cap.getPlatform() === 'ios' &&
      (cap.PluginHeaders || []).some(function (h) {
        return h.name === 'JawnaAlarm' && (h.methods || []).some(function (m) { return m.name === 'planReminders'; });
      }) && cap.Plugins.JawnaAlarm;
    if (!LN) return Promise.resolve(false);
    return new Promise(function (resolve) { readyToSchedule(resolve, true); }).then(function () {
      var cfg = load(), prev = readJSON(NATIVE_KEY, []) || [];
      var enabled = anyOn(cfg);
      var needsTimes = cfg.prayer.on || cfg.group.on || iqamaOn() ||
        (cfg.morning.on && cfg.morning.mode === 'fajr') || (cfg.evening.on && cfg.evening.mode === 'asr') ||
        cfg.custom.some(function (x) { return x.on && x.mode === 'prayer'; }) ||
        (ramadanOn() && (cfg.suhoor.on || cfg.iftar.on || cfg.taraweeh.on));
      if (enabled && needsTimes && !root.adhan) return false;
      return (enabled ? permission(LN, true) : Promise.resolve(true)).then(function (allowed) {
        if (!allowed || (enabled && !planner && !LN.schedule)) return false;
        if (enabled && !planner) return reminderChannels();
        return true;
      }).then(function (ready) {
        if (ready === false) return false;
        if (planner || !prev.length) return true;
        if (!LN.cancel) return false;
        return LN.cancel({ notifications: prev.map(function (id) { return { id: id }; }) });
      }).then(function (cancelled) {
        if (!accepted(cancelled)) return false;
        if (!enabled) {
          return (planner ? planner.planReminders({ notifications: [] }) : Promise.resolve()).then(function (r) {
            return accepted(r) && writeJSON(NATIVE_KEY, []);
          });
        }
        var items = schedule(cfg, new Date(), { days: 7 }).slice(0, (planner||xsync())?200:((root.Capacitor&&Capacitor.getPlatform&&Capacitor.getPlatform()==='ios')?48:200));
        var list = items.map(function (it) { var tone=reminderTone(it.kind); return { id: hashId(it.id), title: it.title, body: it.body, schedule: { at: it.at, allowWhileIdle: true }, sound: nativeSound(tone), channelId: 'fawz-reminder-'+tone, extra: { url: it.url, rid: it.id } }; });
        if(xsync()&&xsync().prefetchConfig)xsync().prefetchConfig(cfg);  
        if (planner) {
          list.forEach(function (n) { n.at = +n.schedule.at; if (xsync()) n.actionTypeId = 'XSYNC_REMINDER'; });
          return planner.planReminders({notifications:list}).then(function (result) {
            return accepted(result) && !!result && Array.isArray(result.ids) && (!list.length || result.ids.length > 0) && writeJSON(NATIVE_KEY, result.ids);
          });
        }
        var waterCount = items.filter(function (it) { return it.kind === 'water'; }).length;
        var requested = list.length;
        function send(planned) {
          list = planned;
          if (!list.length) return requested ? Promise.reject(Error('no slots')) : Promise.resolve();
          if (xsync()) list.forEach(function (n) { n.actionTypeId = 'XSYNC_REMINDER'; });
           
          return LN.schedule({notifications:list}).then(function (r) {
            if (!accepted(r)) throw Error('schedule');
            var partial = r && Array.isArray(r.notifications) && r.notifications.length < list.length;
            var ids = list.map(function (n) { return n.id; });
            if (!partial && writeJSON(NATIVE_KEY, ids)) return;
             
            if (!LN.cancel) throw Error('tracking');
            return LN.cancel({notifications:ids.map(function (id) { return {id:id}; })}).then(function (cancelled) {
              if (!accepted(cancelled)) writeJSON(NATIVE_KEY, ids);
              throw Error('tracking');
            });
          });
        }
        return (xsync()?xsync().deliver(list,send):send(list)).then(function () {
          if (!list.length && !writeJSON(NATIVE_KEY, [])) return false;
          if (waterCount && root.console) root.console.info('[Water] scheduled', waterCount); return true; });
      });
    }).catch(function () { return false; });
  }

  var nativeClickBound = false;
  function bindNativeClick() {
    var LN = nativePlugin();
    if (!LN || nativeClickBound || !LN.addListener) return;
    nativeClickBound = true;
    try { LN.addListener('localNotificationActionPerformed', function (e) { if(xsync()&&xsync().nativeAction(e))return;   var u = e && e.notification && e.notification.extra && e.notification.extra.url; if (u && (xsync()?!!xsync().safeUrl(u,root.location.origin):/^\/islam\//.test(u))) root.location.href = u; }); } catch (e) {}
  }

  api.ensureAdhan = ensureAdhan;  
  api.hashId = hashId;  
  api.show = show;
  api.check = check;
  api.syncNative = syncNative;
  api.hasNative = function () { return !!nativePlugin(); };
  api.test = function () {
    var LN = nativePlugin();
    var item = { id: 'test-' + Date.now(), title: 'تجربة التذكير', body: 'هكذا سيظهر التذكير. سبحان الله وبحمده.', url: '/islam/reminders/' };
    if (LN) return permission(LN, true).then(function (allowed) { if (!allowed) return false; return reminderChannels().then(function(){return LN.schedule({ notifications: [{ id: hashId(item.id), title: item.title, body: item.body, sound:nativeSound(reminderTone(item.kind)),channelId:'fawz-reminder-'+reminderTone(item.kind),schedule: { at: new Date(Date.now() + 1500) }, extra: { url: item.url } }] });}); }).then(function (r) { return accepted(r) && !(r && Array.isArray(r.notifications) && !r.notifications.length); }, function () { return false; });
    return show(item);
  };
   
  api.ensureAdhan = ensureAdhan;
  api.changed = function (userChange) {
    root.dispatchEvent(new CustomEvent('jawna-reminders-changed')); check();
    var cap = root.Capacitor;
    if (!nativePlugin() && !(cap && cap.isNativePlatform && cap.isNativePlatform())) return Promise.resolve(false);
    return syncNative().then(function (ok) {
      if (!ok && userChange === true && root.JawnaUI) root.JawnaUI.toast(document.documentElement.lang === 'en' ? 'Could not schedule reminders' : 'تعذّرت جدولة التذكيرات', {icon:'info'});
      return ok;
    });
  };

  root.addEventListener('storage', function (e) { if (e.key === 'fawz.reminder.sounds' || e.key === KEY || e.key === 'jawna.ramadan.v1' || e.key === 'jawna.water.v1' || e.key === 'jawna.lab.water') api.changed(); });
   
  if (root.JawnaSettings && root.JawnaSettings.on) root.JawnaSettings.on('prayer', function () { api.changed(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) api.changed(); });
   
  try { var mc=root.Capacitor, mp=mc&&mc.Plugins&&mc.Plugins.FawzMosqueMode;
    if(mp&&!root.JawnaMosqueMode&&!document.querySelector('script[src*="/settings/mosque-mode.js"]')) { var ms=document.createElement('script');ms.src='/islam/settings/mosque-mode.js?v=e28feae5481a';document.head.appendChild(ms); }
  }catch(e){}
  if (root.JawnaSettings && root.JawnaSettings.onPlace) root.JawnaSettings.onPlace(api.changed);
  bindNativeClick();
   
  if (nativePlugin()) {
    var last = readJSON('jawna.reminders.nativeSync', 0);
    if (Date.now() - last > DAY / 2 || waterConfig() || ramadanOn() || (readJSON(NATIVE_KEY, []) || []).length) { syncNative().then(function (ok) { if (ok) writeJSON('jawna.reminders.nativeSync', Date.now()); }); }
  }
  check();
})(typeof window !== 'undefined' ? window : globalThis);
