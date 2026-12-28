

(function () {
  'use strict';
  if (window.__fawzWidgets) return;
  window.__fawzWidgets = true;
  var C = window.Capacitor;
  if (!C || typeof C.isNativePlatform !== 'function' || !C.isNativePlatform()) return;
  var P = C.Plugins && C.Plugins.FawzIslam;
  if (!P && typeof C.registerPlugin === 'function' && (!C.isPluginAvailable || C.isPluginAvailable('FawzIslam'))) {
    try { P = C.registerPlugin('FawzIslam'); } catch (e) { P = null; }
  }
  if (!P || typeof P.setPrayerSettings !== 'function') return;

  var KEY = 'jawna.settings', PLACE_KEY = 'jawna-alarm-place', DEFAULT_PLACE = { lat: 24.2075, lon: 55.7447, isDefault: true };
  var W_KEY = 'jawna.widgets', T_KEY = 'jawna.adhkar.tasbih.v2', Q_KEY = 'jawna.quran.lastRead', S_KEY = 'jawna.streak', H_KEY = 'jawna.hifz.state';
  var DATA_KEYS = [W_KEY, T_KEY, Q_KEY, S_KEY, H_KEY, 'jawna.prayer.log'];  

  function readJSON(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  function obj(v) { return v && typeof v === 'object' ? v : {}; }
  function widgetPrefs() { return obj(readJSON(W_KEY)); }

   
  

  var wl = {};    
  function nativeHas(m) {
    try {
      var h = (C.PluginHeaders || []).filter(function (x) { return x && x.name === 'FawzIslam'; })[0];
      if (h && Array.isArray(h.methods)) return h.methods.some(function (x) { return x && x.name === m; });
    } catch (e) {}
    return null;  
  }
  function widgetLang(code) {
    if (code === 'ar' || code === 'en') return code;
    if (!/^[a-z]{2,3}$/.test(code)) return 'en';
    if (wl[code] === 'ok') return code;
    if (wl[code] === 'no' || wl[code] === 'busy') return 'en';
    if (nativeHas('setWidgetStrings') === false || typeof P.setWidgetStrings !== 'function') { wl[code] = 'no'; return 'en'; }
    wl[code] = 'busy';
    fetch('/islam/i18n/w-' + code + '.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (d) {
        var map = obj(d && d.strings);
        return P.setWidgetStrings({ lang: code, rtl: d && d.dir === 'rtl', strings: map });
      })
      .then(function () { wl[code] = 'ok'; lastPrayer = ''; send(); })
      .catch(function () { wl[code] = 'no'; });
    return 'en';
  }

   
  function prayerPayload() {
    var S = window.JawnaSettings;
     
    var s = (S && S.get && S.get()) || readJSON(KEY) || {};
    var place = (S && S.place && S.place()) || null;
    if (!place) { var p = readJSON(PLACE_KEY); place = p && isFinite(p.lat) && isFinite(p.lon) ? p : DEFAULT_PLACE; }
    var ui = s.ui || {};
    var uiLang = String(ui.lang || (S && S.lang && S.lang()) || document.documentElement.getAttribute('lang') || 'ar').toLowerCase();
    var lang = widgetLang(uiLang);
    var name = place.isDefault ? 'الإمارات' : String(place.name || '');
    if (name && lang !== 'ar' && S && typeof S.t === 'function') { try { name = S.t(name); } catch (e) {} }
    if (place.isDefault && lang === 'en') name = 'UAE';
    var pr = s.prayer || {};
     
     
    var method = pr.method || 'Dubai';
    if (!S && method === 'Official') return null;
    if (pr.methodAuto && !place.isDefault && S && S.cityMethod) method = S.cityMethod(place);
    var fallback = method === 'Official' ? S.computedMethod(place) : method;
    if (fallback === 'UAE') fallback = 'Dubai';
    var out = {
      placeName: name.slice(0, 80),
      timeZone: '',  
      method: fallback,
      madhab: pr.madhab === 'hanafi' ? 'hanafi' : 'shafi',
      highLatitude: String(pr.highLat || 'auto'),
       
      clock: ['12', '24'].indexOf(String(pr.clock)) >= 0 ? String(pr.clock) : (lang === 'ar' ? '12' : 'auto'),
      hijriAdjust: Math.max(-2, Math.min(2, Number(pr.hijriAdjust) || 0)),
      adjustments: {},
      language: lang,
      digits: widgetPrefs().digits === 'arabic' ? 'arabic' : 'latin'
    };
    if (S && typeof S.widgetPrayerProfile === 'function') {
      var profile = S.widgetPrayerProfile(place);
      out.authorityProfile = profile ? JSON.stringify(profile) : '';
      out.timeZone = profile ? profile.zone : String(place.tz || (method === 'UAE' ? 'Asia/Dubai' : ''));
    }
    var lat = Number(place.lat), lon = Number(place.lon);
    if (isFinite(lat) && isFinite(lon)) { out.latitude = lat; out.longitude = lon; }
    var adj = pr.adjust || {};
    ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].forEach(function (k) {
      var n = Math.round(Number(adj[k]) || 0);
      out.adjustments[k] = Math.max(-60, Math.min(60, n));
    });
    

    if (S && S.iqama) { try { var q = S.iqama.conf(place); out.iqama = { on: q.on, fajr: q.min.fajr, dhuhr: q.min.dhuhr, asr: q.min.asr, maghrib: q.min.maghrib, isha: q.min.isha, jumua: q.jumua || '', fixed: q.fixed || {} }; } catch (e) {} }
    if (S && typeof S.prayerTimes === 'function') {
      var windowTimes = prayerWindow(S, place);
      if (windowTimes !== null) out.official = windowTimes;
    }
    return out;
  }

  function prayerWindow(S, place) {
    var today = S.prayerToday(new Date(), place), parts = [];
    function two(n) { return (n < 10 ? '0' : '') + n; }
    for (var i = -1; i <= 31; i++) {
      var day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i, 12);
      var t = S.prayerTimes(window.adhan, place, day);
      if (!t) return null;
      var minutes = S.PRAYERS.map(function (k) { return t[k].getTime() / 60000; });
      if (!minutes.every(Number.isInteger)) return null;
      parts.push(day.getFullYear() + '-' + two(day.getMonth() + 1) + '-' + two(day.getDate()) + ':' + minutes.join(','));
    }
    return parts.join(';');
  }

   
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

   
   
  var KIND_IDS = ["next", "day", "date", "ayah", "hadith", "dhikr", "tasbih", "quran", "streak", "mday", "mnext", "mdate", "occasion", "prayercalendar", "monthcalendar", "routine", "wudu", "personal", "names", "ramadan", "fast", "readinggoal", "hifz", "clock"];
  var KIND_STR = ['theme', 'image', 'mode', 'accent', 'hex', 'size', 'digits', 'clock', 'corner', 'dhikr', 'occasion', 'bg', 'spot'];  
  var KIND_SHOW = ['city', 'hijri', 'countdown', 'seconds', 'arc', 'iqama', 'star'];  
  function kindsPayload(ks) {
    if (!ks || typeof ks !== 'object') return null;
    var out = {}, n = 0;
    KIND_IDS.forEach(function (id) {
      var k = ks[id]; if (!k || typeof k !== 'object') return;
      var o = {};
      KIND_STR.forEach(function (f) { if (typeof k[f] === 'string' && k[f].length <= 16) o[f] = k[f]; });
      if (typeof k.opacity === 'number') o.opacity = Math.max(0,Math.min(100,Math.round(k.opacity)));
      if (k.list === 5 || k.list === 6) o.list = k.list;
      if (k.show && typeof k.show === 'object') { var sh = {}; KIND_SHOW.forEach(function (p) { if (typeof k.show[p] === 'boolean') sh[p] = k.show[p]; }); o.show = sh; }
      out[id] = o; n++;
    });
    return n ? out : null;
  }

  var SURAH_LENGTHS = [7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110, 98, 135, 112, 78, 118, 64, 77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45, 83, 182, 88, 75, 85, 54, 53, 89, 59, 37, 35, 38, 29, 18, 45, 60, 49, 62, 55, 78, 96, 29, 22, 24, 13, 14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28, 28, 20, 56, 40, 31, 50, 40, 46, 42, 29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8, 19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6];
  var DUA_KEYS = ["h:11015", "h:11704", "h:11020", "h:10984", "h:11010", "h:10989", "h:4494", "h:11024", "h:11033", "h:11002", "h:11013", "h:10996", "h:10997", "h:11018", "h:10999", "h:434", "h:10730"];
   
  var LOCAL_KEY = 'jawna.widgets.local.v1', MARKS_KEY = 'jawna.adhkar.tashkeel';
  DATA_KEYS.push(LOCAL_KEY, MARKS_KEY);
  function localPayload() {
    var raw = obj(readJSON(LOCAL_KEY)), out = {v:1, display:{}, showDiacritics:readJSON(MARKS_KEY) === true};
    function integer(n, a, b, fallback) { return typeof n === 'number' && Number.isInteger(n) && n >= a && n <= b ? n : fallback; }
    function plain(s, n) { return typeof s === 'string' && !/[<>]/.test(s) ? Array.from(s.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g,'')).slice(0,n).join('') : ''; }
    function day(s) { if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return ''; var d = new Date(s+'T12:00:00'); return !isNaN(d) && d.getFullYear() === +s.slice(0,4) && d.getMonth()+1 === +s.slice(5,7) && d.getDate() === +s.slice(8,10) ? s : ''; }
    var p = obj(raw.personal), sa = typeof p.verse === 'string' ? p.verse.split(':').map(Number) : [], verse = sa.length===2 && sa[0]>=1 && sa[0]<=114 && Number.isInteger(sa[1]) && sa[1]>=1 && sa[1]<=SURAH_LENGTHS[sa[0]-1] ? sa.join(':') : '89:27';
    out.personal = {type:['verse','dua','text'].indexOf(p.type)>=0?p.type:'verse', verse:verse, dua:DUA_KEYS.indexOf(p.dua)>=0?p.dua:'h:11015', text:'', title:''};
    if(out.personal.type==='text') { out.personal.text=plain(p.text,280); out.personal.title=plain(p.title,40); }
    out.names={index:integer(obj(raw.names).index,0,98,0)};
    out.monthcalendar={system:obj(raw.monthcalendar).system==='gregorian'?'gregorian':'hijri'};
    var routine=obj(raw.routine); out.routine={day:day(routine.day),checks:{}};
    ['fajr','dhuhr','asr','maghrib','isha','quran','dhikr'].forEach(function(k){out.routine.checks[k]=obj(routine.checks)[k]===true;});
    var w=obj(raw.wudu), at=integer(w.at,0,4102444800000,0), state=['unknown','yes','no'].indexOf(w.state)>=0?w.state:'unknown';
    out.wudu={state:state!=='unknown' && !at?'unknown':state,at:at};
    var r=obj(raw.readinggoal); out.readinggoal={day:day(r.day),target:integer(r.target,1,100,2),done:integer(r.done,0,100,0)};
    KIND_IDS.forEach(function(k){var b=obj(obj(raw.display)[k]).showDiacritics;if(typeof b==='boolean')out.display[k]={showDiacritics:b};});
    return out;
  }

  

  function appTheme() {
    var a = obj(obj(readJSON(KEY)).appearance), t = a.theme;
    if (t !== 'light' && t !== 'dark') { try { t = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch (e) { t = 'light'; } }
    return t === 'dark' ? 'dark' : 'light';
  }

  function dataPayload() {
    var out = {local:localPayload()};
    var w = widgetPrefs();
    out.prefs = { theme: w.theme || appTheme(), image: w.image || 'night', accent: w.accent || 'sand', digits: w.digits === 'arabic' ? 'arabic' : 'latin' };
    var ks = kindsPayload(w.kinds);  
    if (ks) out.prefs.kinds = ks;
     
    var HX = /^#[0-9a-f]{6}$/i;
    out.prefs.customBg = HX.test(w.customBg || '') ? String(w.customBg).toLowerCase() : '';
    out.prefs.customAccent = HX.test(w.customAccent || '') ? String(w.customAccent).toLowerCase() : '';
    if (typeof P.takeWatchMarks === 'function') out.prayerLog = prayerLogPayload();  
    var T = readJSON(T_KEY);
    if (T && T.v === 2 && Array.isArray(T.items)) {
      out.tasbih = {
        items: T.items.filter(function (x) { return x && x.id && x.t; }).slice(0, 50)
          .map(function (x) { return { id: String(x.id), t: String(x.t), target: Math.max(1, parseInt(x.target, 10) || 33) }; }),
        sel: String(T.sel || ''), cont: T.cont !== false, cur: obj(T.cur), today: obj(obj(T.days)[dayKey()])
      };
    }
    var q = readJSON(Q_KEY);
    if (q && typeof q.key === 'string') {
      var sa = q.key.split(':').map(Number);
      if (sa[0] >= 1 && sa[0] <= 114 && sa[1] >= 1) out.quran = { s: sa[0], a: sa[1], at: Number(q.at) || 0 };
    }
    var st = readJSON(S_KEY);
    if (st && st.days && typeof st.days === 'object') {
      out.streak = {
        days: Object.keys(st.days).filter(function (k) { return Array.isArray(st.days[k]) && st.days[k].length; }).sort().slice(-400),
        best: Math.max(0, parseInt(st.best, 10) || 0)
      };
    }
    var h = readJSON(H_KEY);
    if (h && typeof h === 'object') {
      var act = obj(h.act), mem = Array.isArray(h.mem) ? h.mem : [], ayahs = 0;
      var ranges = mem.filter(function(r){return Array.isArray(r)&&r.length>1&&Number.isInteger(r[0])&&Number.isInteger(r[1]);}).map(function(r){return [Math.max(0,r[0]),Math.min(6235,r[1])];}).filter(function(r){return r[0]<=r[1];}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1];}), end=-1;
      ranges.forEach(function(r){if(r[1]>end){ayahs+=r[1]-Math.max(end+1,r[0])+1;end=r[1];}});
      out.hifz = {
        days: Object.keys(act).filter(function (k) { return act[k] > 0; }).map(Number).filter(function(n){return Number.isInteger(n)&&n>0;}).sort(function (a, b) { return a - b; }).slice(-400),
        ayahs: Math.min(6236, ayahs)
      };
    }
    return out;
  }

   
  function applyTaps(TS, taps, sel) {
    if (!TS || !Array.isArray(TS.items)) return 0;
    TS.cur = obj(TS.cur); TS.days = obj(TS.days); TS.all = obj(TS.all);
    var added = 0;
    Object.keys(obj(taps)).forEach(function (day) {
      var per = obj(taps[day]);
      Object.keys(per).forEach(function (id) {
        var it = TS.items.filter(function (x) { return x && x.id === id; })[0], n = parseInt(per[id], 10) || 0, k = 0;
        if (!it || n <= 0) return;
        var target = Math.max(1, parseInt(it.target, 10) || 33), c = TS.cur[id] || (TS.cur[id] = { c: 0, r: 0 });
        for (var i = 0; i < n; i++) {
          if (TS.cont === false && c.c >= target) break;
          c.c++; k++;
          if (c.c >= target && TS.cont !== false) { c.r++; c.c = 0; }
        }
        var d = TS.days[day] || (TS.days[day] = {});
        d[id] = (d[id] || 0) + k;
        TS.all[id] = (TS.all[id] || 0) + k;
        added += k;
      });
    });
    if (sel && TS.items.some(function (x) { return x && x.id === sel; })) TS.sel = sel;
    return added;
  }

  function collectTaps() {
    if (typeof P.takeTasbihTaps !== 'function') return Promise.resolve();
    return P.takeTasbihTaps().then(function (r) {
      var taps = obj(r && r.taps), sel = r && r.sel;
      if (!Object.keys(taps).length && !sel) return;
       
      if (typeof window.JawnaTasbihMerge === 'function') { window.JawnaTasbihMerge(function (TS) { applyTaps(TS, taps, sel); }); return; }
      var TS = readJSON(T_KEY);
      if (!TS || TS.v !== 2) return;
      applyTaps(TS, taps, sel);
      try { localStorage.setItem(T_KEY, JSON.stringify(TS)); } catch (e) { return; }
       
      if (/^\/islam\/adhkar\//.test(location.pathname)) { try { if (!sessionStorage.getItem('fawz-taps-reload')) { sessionStorage.setItem('fawz-taps-reload', '1'); location.reload(); } } catch (e) {} }
    }).catch(function () {});
  }

  

  var PLOG = 'jawna.prayer.log', PQADA = 'jawna.prayer.qada', FIVE = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  function collectMarks() {
    if (typeof P.takeWatchMarks !== 'function') return Promise.resolve();
    return P.takeWatchMarks().then(function (r) {
      var list = r && Array.isArray(r.marks) ? r.marks : [];
      if (!list.length) return;
      var l = obj(readJSON(PLOG)), q = obj(readJSON(PQADA)), qch = false, ch = false;
      list.forEach(function (m) {
        var i = +m.i, k = String(m.day || '');
        if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !(i >= 0 && i < 5) || (m.v !== '0' && m.v !== '1')) return;
        var s = String(l[k] || '00000'); if (!/^[0-5]{5}$/.test(s)) s = '00000';
        var cur = +s.charAt(i), nv = m.v === '1' ? (cur >= 1 && cur <= 3 ? cur : 1) : 0;
        if (nv === cur) return;
        if (cur === 5) { q[FIVE[i]] = Math.max(0, (Math.round(+q[FIVE[i]]) || 0) - 1); qch = true; }
        s = s.slice(0, i) + nv + s.slice(i + 1);
        if (s === '00000') delete l[k]; else l[k] = s;
        ch = true;
      });
      if (!ch) return;
      var save = window.FawzSave || function (k, t) { try { localStorage.setItem(k, t); return true; } catch (e) { return false; } };
      save(PLOG, JSON.stringify(l));
      if (qch) save(PQADA, JSON.stringify(q));
      try { window.dispatchEvent(new StorageEvent('storage', { key: PLOG })); } catch (e) {}
    }).catch(function () {});
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function logDay(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function prayerLogPayload() {
    var l = obj(readJSON(PLOG)), out = {}, d = new Date();
    for (var n = 0; n < 2; n++) {
      var k = logDay(d), s = String(l[k] || '00000');
      out[k] = /^[0-5]{5}$/.test(s) ? s : '00000';
      d.setDate(d.getDate() - 1);
    }
    return out;
  }

   
  var lastPrayer = '', lastData = '', timer = 0, requestedAdhan = false;
  function withAdhan() {
    if (!window.JawnaSettings || window.adhan || requestedAdhan) return;
    requestedAdhan = true;
    var script = document.createElement('script');
    script.src = '/alarm/adhan.min.js';
    script.onload = send;
    script.onerror = function () { requestedAdhan = false; };
    document.head.appendChild(script);
  }
  function send() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var prayer, data;
      withAdhan();
      try { prayer = prayerPayload(); } catch (e) { prayer = null; }
      if (prayer) {
        var pk = JSON.stringify(prayer);
        if (pk !== lastPrayer) {
          lastPrayer = pk;
          P.setPrayerSettings(prayer).catch(function (e) { lastPrayer = ''; try { console.log('[fawz] widget settings not saved:', e && e.message); } catch (_) {} });
        }
      }
      if (typeof P.setWidgetData !== 'function') return;
      try { data = dataPayload(); } catch (e) { return; }
      var dk = JSON.stringify(data);
      if (dk === lastData) return;
      lastData = dk;
      P.setWidgetData(data).catch(function () { lastData = ''; });
    }, 300);
  }

  function refresh() { collectTaps().then(collectMarks).then(send); }

   
  try {
    var proto = window.Storage && Storage.prototype;
    ['setItem', 'removeItem'].forEach(function (m) {
      var orig = proto && proto[m];
      if (!orig) return;
      proto[m] = function (k) {
        var r = orig.apply(this, arguments);
        if (k === PLACE_KEY || k === KEY || DATA_KEYS.indexOf(k) >= 0) send();
        return r;
      };
    });
  } catch (e) {   }
  window.addEventListener('storage', function (e) { if (!e.key || e.key === PLACE_KEY || e.key === KEY || DATA_KEYS.indexOf(e.key) >= 0) send(); });
  if (window.JawnaSettings && typeof JawnaSettings.on === 'function') JawnaSettings.on('*', send);
  window.addEventListener('jawna-prayer-table', send);
  try { var mq = window.matchMedia && matchMedia('(prefers-color-scheme: dark)'); if (mq && mq.addEventListener) mq.addEventListener('change', send); } catch (e) {}  
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') refresh(); });
  if (typeof P.addListener === 'function') { try { P.addListener('watchHandoff', refresh); } catch (e) {} }  

   
  window.FawzWidgets = {
    native: true,
    supportedKinds: KIND_IDS.slice(0,13),
    platform: C.getPlatform ? C.getPlatform() : '',
    sync: function () { lastData = ''; lastPrayer = ''; send(); },
     
    setSee: function (dataUrl) { return P.setWidgetSee ? P.setWidgetSee(dataUrl ? { image: dataUrl } : { clear: true }) : Promise.reject(new Error('unavailable')); },
    setPhoto: function (jpegDataUrl) { return P.setWidgetPhoto ? P.setWidgetPhoto(jpegDataUrl ? { jpeg: jpegDataUrl } : { clear: true }) : Promise.reject(new Error('unavailable')); },
    installed: function () { return (P.getInstalledWidgets ? P.getInstalledWidgets() : Promise.resolve({ widgets: [] })).then(function(r){r=r||{};window.FawzWidgets.supportedKinds=Array.isArray(r.supportedKinds)?r.supportedKinds.filter(function(k){return KIND_IDS.indexOf(k)>=0;}):KIND_IDS.slice(0,13);return r;}); },
    pin: function (kind) { return P.pinWidget ? P.pinWidget({ kind: kind }) : Promise.reject(new Error('unavailable')); },
    lockNotice: function (on) {
      if (!P.getLockNotice) return Promise.resolve({ supported: false });
      return on === undefined ? P.getLockNotice() : P.setLockNotice({ on: !!on });
    }
  };

   
   
  function lockRow() {
    if (!P.getLockNotice || !/^\/islam\/widgets\/?$/.test(location.pathname) || document.getElementById('fawz-lock')) return;
    var anchor = document.getElementById('w-kinds');
    var sec = anchor && anchor.closest('section');
    if (!sec) return;
    var S = window.JawnaSettings, lg = (S && S.lang && S.lang()) || 'ar';
     
    function L(a, e) { if (lg === 'ar') return a; if (lg === 'en') return e; var t = a; try { t = S.t(a); } catch (x) {} return t && t !== a ? t : e; }
    var box = document.createElement('section');
    box.className = 'j-section'; box.id = 'fawz-lock';
    box.innerHTML = '<h2 class="j-section-header">' + L('شاشة القفل', 'Lock screen') + '</h2>'
      + '<ul class="j-list has-icons"><li><label class="j-row"><span class="j-row__icon" style="--c:var(--j-c-orange)"><svg class="ji" aria-hidden="true"><use href="/islam/ui/icons.svg?v=1#i-bell"/></svg></span>'
      + '<span class="j-row__body"><span class="j-row__title">' + L('الصلاة القادمة على شاشة القفل', 'Next prayer on the lock screen') + '</span>'
      + '<span class="j-row__sub">' + L('إشعار صامت دائم بالعد التنازلي ووقت الإقامة', 'Silent ongoing notice with countdown and iqama') + '</span></span>'
      + '<input type="checkbox" class="j-switch" role="switch" id="fawz-lock-sw"></label></li></ul>'
      + '<p class="j-section-footer" id="fawz-lock-f"></p>';
    sec.parentNode.insertBefore(box, sec);
    var sw = document.getElementById('fawz-lock-sw'), foot = document.getElementById('fawz-lock-f');
    function show(r) {
      sw.checked = !!(r && r.on);
      foot.textContent = r && r.on && r.allowed === false
        ? L('الإشعارات متوقفة للتطبيق: فعّلها من إعدادات الهاتف.', 'Notifications are off for the app: turn them on in phone settings.')
        : L('لا يصدر صوتًا ولا يهتز، ويتحدّث وحده عند كل صلاة وإقامة.', 'No sound or vibration; it updates itself at each prayer and iqama.');
    }
    P.getLockNotice().then(show).catch(function () {});
    sw.addEventListener('change', function () {
      var on = sw.checked, LN = C.Plugins && C.Plugins.LocalNotifications;
      var ask = on && LN && LN.requestPermissions ? LN.requestPermissions().catch(function () {}) : Promise.resolve();
      ask.then(function () { return P.setLockNotice({ on: on }); }).then(show).catch(function () { sw.checked = !on; });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lockRow); else lockRow();
  try { window.dispatchEvent(new CustomEvent('fawz-widgets-ready')); } catch (e) {}
  refresh();
})();
