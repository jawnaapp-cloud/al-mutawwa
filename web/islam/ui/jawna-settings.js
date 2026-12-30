 
(function (w) {
  'use strict';
  if (w.JawnaLab) return;
  var keys = ['font','evensize','water','alerts','auto','dream','dreamFallback','widgets2','controls','qparts','fontplus','themeplus','langone','prayone','dnspics','carmode','loudalarm'];
  function get(k) { try { return w.localStorage.getItem(k) || ''; } catch (_) { return ''; } }

   
   
  try { if (!w.localStorage.getItem('jawna.typography.v29')) {
    var all=JSON.parse(get('jawna.textsections')||'{}')||{},residual={},global=parseFloat(get('jawna.textscale'))||1;
    [['adhkar','jawna.adhkar.size',22,[19,22,26,30]],['hadith','jawna.hadith.fs',19,[15,17,19,21,24,27]],['words','jawna.words.size',28,[20,22,24,26,28,30,32,36,40,44]]].forEach(function(row){
      var raw=w.localStorage.getItem(row[1]);if(raw===null||raw==='')return;var n=Number(raw);if(row[0]==='hadith')n=row[3][n];if(row[3].indexOf(n)<0)return;
      var actual=(row[0]==='words'?1:(parseFloat(all[row[0]])||global))*n/row[2],mapped=Math.max(.85,Math.min(2,actual));
      all[row[0]]=mapped;if(Math.abs(actual-mapped)>.00001)residual[row[0]]=actual/mapped;
    });
    w.localStorage.setItem('jawna.textsections',JSON.stringify(all));w.localStorage.setItem('jawna.textlegacy',JSON.stringify(residual));w.localStorage.setItem('jawna.typography.v29','1');
  }} catch(_) {}

   
  function on(k) { return keys.indexOf(k) >= 0; }
   
  var quickSynced = false;
  function quick() { var c = w.Capacitor; return c && c.Plugins && c.Plugins.FawzQuick; }
  function syncQuick(ask) {
    var p = quick();
    if (!p || typeof p.setEnabled !== 'function') return;
    try { Promise.resolve(p.setEnabled({ on: true, ask: false })).catch(function () {}); } catch (_) {}
  }
  function bootQuick() {
    if (quickSynced || !quick()) return;
    quickSynced = true;
    syncQuick(false);  
  }
  function apply() {
    var h = document.documentElement;
    keys.forEach(function (k) { h.toggleAttribute('data-lab-' + k, on(k)); });
     
    var f = get('jawna.font'), fs = {}; try { fs = JSON.parse(get('jawna.fontsections') || '{}') || {}; } catch (_) {}
    var legacy={};try{legacy=JSON.parse(get('jawna.textlegacy')||'{}')||{};}catch(_){} h.style.setProperty('--fawz-legacy',String(legacy[section()]||1));
    var id = section(), catalog = w.JawnaTabs && w.JawnaTabs.catalog;
    var known = catalog ? !!catalog[id] : /^(quran|adhkar|hadith|prayer|tasbih|today|qibla|calendar|mosques|reminders|alarm|hifz|tasmee|words|hajj|zakat|inspire|books|settings)$/.test(id);
    var sf = fs[known ? id : 'other']; if (sf === 'def' || /^(naskh|sans|kufi)$/.test(sf || '')) f = sf;
    if (/^(naskh|sans|kufi)$/.test(f)) h.setAttribute('data-font', f); else h.removeAttribute('data-font');
  }
  w.JawnaLab = { on: on, apply: apply, set: function () { apply(); } };
   
  function section() {
    var path = w.location.pathname, match = path.match(/^\/(?:islam\/)?([^/]+)/), id = match && match[1];
    if (id === 'adhkar' && /^#tasbih(?:$|[^\w-])/.test(w.location.hash)) return 'tasbih';
    return id || 'other';
  }
  w.FawzFontPlus = {
    section: section,
    resolve: function (global) {
      if (!on('fontplus')) return Math.max(0.85, Math.min(1.4, global || 1));
      var all = {}; try { all = JSON.parse(get('jawna.textsections') || '{}') || {}; } catch (_) {}
      var id = section(), catalog = w.JawnaTabs && w.JawnaTabs.catalog;
      var known = catalog ? !!catalog[id] : /^(quran|adhkar|hadith|prayer|tasbih|today|qibla|calendar|mosques|reminders|alarm|hifz|tasmee|words|hajj|zakat|inspire|books|settings)$/.test(id);
      var value = all[known ? id : 'other'];
      return Math.max(0.85, Math.min(2, parseFloat(value) || global || 1));
    }
  };
   
  var androidSynced = false;
  function bootAndroid() {
    var c = w.Capacitor;
    if (androidSynced || !c || !c.isNativePlatform || !c.isNativePlatform() || !c.getPlatform || c.getPlatform() !== 'android') return;
    var p = c.Plugins && c.Plugins.JawnaAlarm, car = c.Plugins && c.Plugins.FawzCar;
    if (!p) return;
    androidSynced = true;
    ['setAutoEnabled', 'setDreamEnabled', 'setDreamFallbackEnabled'].forEach(function (method) {
      if (typeof p[method] === 'function') try { Promise.resolve(p[method]({ enabled: true })).catch(function () {}); } catch (_) {}
    });
     
    if (car && typeof car.set === 'function' && !get('fawz.car.defaultOn')) try { Promise.resolve(car.set({ on: true })).then(function () { try { w.localStorage.setItem('fawz.car.defaultOn', '1'); } catch (_) {} }).catch(function () {}); } catch (_) {}
  }
  apply();
  bootQuick();
  bootAndroid();
  document.addEventListener('DOMContentLoaded', bootAndroid, { once: true });
  w.addEventListener('load', bootAndroid, { once: true });
  document.addEventListener('DOMContentLoaded', bootQuick, { once: true });
  w.addEventListener('load', bootQuick, { once: true });
  w.addEventListener('hashchange', function () { apply(); });
  w.addEventListener('storage', function (e) { if (!e.key || /^(jawna\.lab\.|jawna\.font$|jawna\.fontsections$)/.test(e.key)) apply(); });
})(window);

 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
(function (root) {
  'use strict';
   
  var APP_NAME = 'المطوع';
  var KEY = 'jawna.settings', VERSION = 1, PLACE_KEY = 'jawna-alarm-place', DEFAULT_PLACE = { lat: 24.2075, lon: 55.7447 };

   
     
  var METHODS = [
    { id: 'UAE', en: 'UAE (official Awqaf timetables)', noteEn: 'Official city timetables · pick your city or area', name: 'الإمارات (الجداول الرسمية للأوقاف)', note: 'جداول المدن الرسمية · اختر مدينتك أو منطقتك' },  
    { id: 'Dubai', en: 'Dubai (IACAD, 18.2°)', noteEn: 'Fajr and Isha 18.2° · calculated, approximate', name: 'دبي (حساب ١٨٫٢°)', note: 'الفجر والعشاء ١٨٫٢° · حساب تقريبي' },
    { id: 'UmmAlQura', en: 'Umm al-Qura (Makkah)', noteEn: 'Saudi Arabia · Isha 90 min after Maghrib', name: 'أم القرى', note: 'السعودية · العشاء بعد المغرب بـ٩٠ دقيقة' },
    { id: 'MuslimWorldLeague', en: 'Muslim World League', noteEn: 'Europe and parts of Asia · 18° / 17°', name: 'رابطة العالم الإسلامي', note: 'أوروبا وأجزاء من آسيا · ١٨° / ١٧°' },
    { id: 'Egyptian', en: 'Egyptian General Authority of Survey', noteEn: 'Egypt and Africa · 19.5° / 17.5°', name: 'الهيئة المصرية العامة للمساحة', note: 'مصر وأفريقيا · ١٩٫٥° / ١٧٫٥°' },
    { id: 'Karachi', en: 'Karachi (University of Islamic Sciences)', noteEn: 'Pakistan, India and Bangladesh · 18° / 18°', name: 'جامعة العلوم الإسلامية بكراتشي', note: 'باكستان والهند وبنغلاديش · ١٨° / ١٨°' },
    { id: 'Kuwait', en: 'Kuwait', noteEn: '18° / 17.5°', name: 'الكويت', note: '١٨° / ١٧٫٥°' },
    { id: 'Qatar', en: 'Qatar', noteEn: 'Isha 90 min after Maghrib', name: 'قطر', note: 'العشاء بعد المغرب بـ٩٠ دقيقة' },
    { id: 'Singapore', en: 'Singapore (MUIS)', noteEn: 'Singapore, Malaysia and Indonesia · 20° / 18°', name: 'سنغافورة', note: 'سنغافورة وماليزيا وإندونيسيا · ٢٠° / ١٨°' },
    { id: 'Turkey', en: 'Turkey (Diyanet)', noteEn: '18° / 17°', name: 'تركيا (رئاسة الشؤون الدينية)', note: '١٨° / ١٧°' },
    { id: 'NorthAmerica', en: 'ISNA (Islamic Society of North America)', noteEn: 'North America · 15° / 15°', name: 'أمريكا الشمالية (ISNA)', note: '١٥° / ١٥°' }
  ];
  var MADHABS = ['shafi', 'hanafi'];
  var HIGHLAT = ['auto', 'middleofthenight', 'seventhofthenight', 'twilightangle'];
  var PRAYERS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  var THEMES = ['system', 'light', 'dark'];
   
  var PALETTES = ["auto","white","paper","sepia","mint","rose","lavender","night","black","navy","emerald","dusk","custom"]  , DARK_PALETTES = ["night","black","navy","emerald","dusk"], PAL_BG = {"white":"#f4f5f3","paper":"#f7f8f2","sepia":"#faf3e8","mint":"#e9f4ee","rose":"#f8eeee","lavender":"#f1eff8","night":"#1c1c1e","black":"#000000","navy":"#0f1a2b","emerald":"#0f2a22","dusk":"#1f1a14"};
    var PAL6 = ["white","rose","sepia","black","navy","emerald"], PAL6_MAP = {"auto":"black","paper":"white","mint":"white","lavender":"rose","night":"black","dusk":"black"};
  function palIsDark(p) { if (p === 'custom') return activeCustom().dark === true;   return DARK_PALETTES.indexOf(p) >= 0; }
   
  function fawzCustomPal(hex, dark, accent, background) {
     
    function rgb(h) { h = String(h || '').replace('#', '').toLowerCase(); if (/^[0-9a-f]{3}$/.test(h)) h = h.replace(/./g, '$&$&'); if (!/^[0-9a-f]{6}$/.test(h)) h = '22784e'; var n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
    function hx(c) { return '#' + c.map(function (v) { v = Math.round(Math.max(0, Math.min(255, v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
    function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t].map(Math.round); }
    function lum(c) { return c.reduce(function (s, v, i) { v /= 255; v = v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); return s + v * [0.2126, 0.7152, 0.0722][i]; }, 0); }
    function cr(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
    function fit(c, bgs, k, to) { for (var i = 0; i < 60 && bgs.some(function (b) { return cr(c, b) < k; }); i++) c = mix(c, to, 0.05); if (background && bgs.some(function (b) { return cr(c, b) < k; })) c = to.slice(); return c; }
    function ra(c, a) { return 'rgba(' + c.join(',') + ',' + a + ')'; }
    var A = rgb(hex), W = [255, 255, 255], K = [0, 0, 0], t = {}, B, on;
    if (!dark) {
      t.bg = mix([246, 246, 244], A, 0.07); t.surface = mix(W, A, 0.025); t.s2 = mix([236, 236, 233], A, 0.09); t.elev = t.surface;
      B = [t.bg, t.surface, t.s2];
      t.label = fit(mix([20, 20, 20], A, 0.18), B, 7.2, K); t.label2 = fit(mix([86, 86, 86], A, 0.16), B, 4.6, K); t.label3 = fit(mix([106, 106, 106], A, 0.16), B, 4.6, K);
      t.sepO = mix([220, 220, 220], A, 0.12); t.tint = fit(A, B, 4.6, K); t.tint2 = mix(t.tint, K, 0.18); t.gold = [133, 96, 31];
    } else {
      t.bg = mix([16, 16, 17], A, 0.08); t.surface = mix([29, 29, 30], A, 0.1); t.s2 = mix([42, 42, 43], A, 0.12); t.elev = mix([33, 33, 34], A, 0.1);
      B = [t.bg, t.surface, t.s2, t.elev];
      t.label = fit(mix([238, 238, 238], A, 0.06), B, 7.2, W); t.label2 = fit(mix([178, 178, 180], A, 0.1), B, 4.6, W); t.label3 = fit(mix([150, 150, 152], A, 0.1), B, 4.6, W);
      t.sepO = mix([52, 52, 54], A, 0.12); t.tint = fit(A, B, 4.6, W); t.tint2 = mix(t.tint, K, 0.12); t.gold = [227, 189, 107];
    }
    if (background) {
      t.bg = rgb(background); t.surface = mix(t.bg, W, 0.07); t.s2 = mix(t.bg, W, 0.13);
      if (dark) { t.surface = fit(t.surface, [W], 4.6, K); t.s2 = fit(t.s2, [W], 4.6, K); } t.elev = t.surface;
      B = [t.bg, t.surface, t.s2]; var end = dark ? W : K;
      t.label = fit(dark ? [238,238,238] : [20,20,20], B, 7.2, end);
      t.label2 = fit(dark ? [178,178,180] : [86,86,86], B, 4.6, end); t.label3 = t.label2;
      t.tint = fit(accent ? rgb(accent) : A, B, 4.6, end); t.tint2 = fit(mix(t.tint, end, 0.12), B, 4.6, end);
      t.sepO = mix(t.bg, t.label, 0.2);
    }
    on = [t.bg, W, K].sort(function (x, y) { return cr(y, t.tint) - cr(x, t.tint); })[0]; if (cr(t.bg, t.tint) >= 4.5) on = t.bg; t.onTint = on;
    var o = {}; for (var k in t) o[k] = hx(t[k]);
    var css = ':root:root:root[data-pal="custom"]{color-scheme:' + (dark ? 'dark' : 'light') + ';--j-bg:' + o.bg + ';--j-surface:' + o.surface + ';--j-surface-2:' + o.s2 + ';--j-elevated:' + o.elev +
      ';--j-label:' + o.label + ';--j-label-2:' + o.label2 + ';--j-label-3:' + o.label3 + ';--j-separator:' + ra(t.label, dark ? 0.2 : 0.16) + ';--j-separator-opaque:' + o.sepO +
      ';--j-tint:' + o.tint + ';--j-tint-2:' + o.tint2 + ';--j-on-tint:' + o.onTint + ';--j-gold:' + o.gold + ';--j-gold-bright:' + o.gold + (dark ? '' : ';--j-green:#1d7534') +
      ';--j-fill:' + ra(t.label, dark ? 0.16 : 0.14) + ';--j-fill-2:' + ra(t.label, dark ? 0.13 : 0.11) + ';--j-fill-3:' + ra(t.label, dark ? 0.1 : 0.08) + ';--j-highlight:' + ra(t.label, dark ? 0.1 : 0.07) +
      ';--j-material:' + ra(t.bg, 0.84) + ';--j-material-thick:' + ra(t.bg, 0.94) + ';--j-tabbar-bg:' + ra(t.bg, 0.9) + '}\n' +
      ':root:root[data-qtheme="custom"]{--paper:' + o.bg + ';--card:' + o.surface + ';--ink:' + o.label + ';--muted:' + o.label2 + ';--line:' + o.sepO + ';--accent:' + o.tint + ';color-scheme:' + (dark ? 'dark' : 'light') +
      (dark ? ';--s-bg:' + o.surface + ';--s-cell:' + o.s2 + ';--s-ink:' + o.label + ';--s-ink2:' + o.label2 + ';--s-sep:' + ra(t.label, 0.2) + ';--s-fill:' + ra(t.label, 0.16) + ';--s-seg:' + hx(mix(t.s2, W, 0.25)) + ';--s-page:' + o.bg + ';--s-pcell:' + o.surface + ';--tint-ink:var(--accent)' : '') + '}\n' +
      (dark ? ':root:root[data-pal="custom"] .j-seg::before,:root:root[data-pal="custom"] .h-tabs::before,:root:root[data-pal="custom"] .h-seg button[aria-checked="true"],:root:root[data-pal="custom"] .hp-mini-seg button[aria-pressed="true"],:root:root[data-pal="custom"] .seg button[aria-selected="true"],:root:root[data-pal="custom"] .p-switch a[aria-current="page"]{background:color-mix(in srgb,var(--j-label) 24%,var(--j-surface))}\n' : '');
    return { a: hx(A), dark: !!dark, bg: o.bg, tokens: o, css: css };
  }
  function customPal() { try { var s = store(), c = s && JSON.parse(s.getItem('jawna.custompal') || 'null'); if (c && typeof c === 'object') return c; } catch (e) {} return {}; }
  function activeCustom() { var c = customPal(); return root.JawnaLab && root.JawnaLab.on('themeplus') && c.plus ? c.plus : c; }
  function customApply() {
    var c = activeCustom(), d = root.document; if (!d || !c.css) return; if (c.bg) PAL_BG.custom = c.bg;
    var el = d.getElementById('fawz-custompal'); if (!el) { el = d.createElement('style'); el.id = 'fawz-custompal'; (d.head || d.documentElement).appendChild(el); }
    if (el.textContent !== c.css) el.textContent = c.css;
  }
  root.FawzCustomPal = {
    make: fawzCustomPal,
    getPlus: function () { var c = activeCustom(), legacy = customPal(); return { background: c.background || c.bg || '#000000', accent: c.accent || (c.tokens && c.tokens.tint) || fawzCustomPal(legacy.a, legacy.dark).tokens.tint }; },
    savePlus: function (background, accent) {
      if (!root.JawnaLab || !root.JawnaLab.on('themeplus') || !/^#[0-9a-f]{6}$/i.test(background)) return;
      var n = parseInt(background.slice(1), 16), light = [n >> 16 & 255, n >> 8 & 255, n & 255].reduce(function (v, x, i) { x /= 255; return v + (x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)) * [0.2126,0.7152,0.0722][i]; }, 0);
      var o = fawzCustomPal(background, light < 0.175, accent, background), c = customPal();
      if (!c.css) c = fawzCustomPal(background, o.dark);
      o.background = background; o.accent = o.tokens.tint; c.plus = o;
      try { var s = store(); if (s) s.setItem('jawna.custompal', JSON.stringify(c)); } catch (_) {}
      set('appearance.palette', 'custom'); customApply(); applyAppearance(); return o;
    },
    get: function () { var c = customPal(); return c.a ? { a: c.a, dark: c.dark === true } : null; },
    save: function (hex, dark) {
      var o = fawzCustomPal(hex, dark); try { var s = store(); if (s) s.setItem('jawna.custompal', JSON.stringify({ a: o.a, dark: o.dark, bg: o.bg, css: o.css })); } catch (e) {}
      customApply(); set({ appearance: { palette: 'custom' } }); applyAppearance(); return o;
    }
  };
  if (root.addEventListener) root.addEventListener('storage', function (e) { if (e.key === 'jawna.custompal') applyAppearance(); });
  function legacyPalette(a, raw) {
    var q = null; try { var st0 = store(); q = st0 && st0.getItem('jawna.quran.theme'); } catch (e) {}
    if (q === 'light') q = 'paper'; else if (q === 'dark') q = 'night';
    if (PALETTES.indexOf(q) < 0) q = null;
    var has = raw && raw.appearance && typeof raw.appearance.theme === 'string', t = has ? a.theme : null;
    var ap = t === 'dark' ? (a.black === true ? 'black' : 'night') : t === 'system' ? 'auto' : null;
    if (q && q !== 'auto') { if (ap === 'black' && q === 'night') return 'black'; if (!ap || ap === 'auto' || palIsDark(q) === palIsDark(ap)) return q; return ap; }
    return ap || 'black';  
  }
  function palTheme(ap) {
    var p = ap.palette;
    if (p === 'auto') ap.theme = 'system';
    else if (p === 'black') { ap.theme = 'dark'; ap.black = true; }
    else { ap.theme = palIsDark(p) ? 'dark' : 'light'; ap.black = false; }
  }
  function palFromTheme(m, cur) {
    if (m.theme === 'system') return 'auto';
    if (m.theme === 'dark') return m.black ? 'black' : (palIsDark(cur) && cur !== 'black' ? cur : 'night');
    return !palIsDark(cur) && cur !== 'auto' ? cur : 'sepia';
  }
  var TINTS = ['emerald', 'teal', 'blue', 'indigo', 'gold', 'rose'];
  var CLOCKS = ['auto', '12', '24'];
  var SAVERS = ['off', 'auto', 'on'];  
  var LANGS = ["ar", "en", "ur", "id", "tr", "bn", "fa", "fr", "ms", "ha", "sw", "ru", "de", "es", "hi", "ps", "so", "ku", "uz", "az", "sq", "pt", "it", "nl", "bs", "pl", "ml", "ta", "te", "gu", "pa", "sd", "zh", "th", "vi", "tl", "am", "yo", "kk", "ky", "tg", "ug"];  
  var HADITH_LENGTHS = ['tiny', 'short', 'normal', 'full'];
  var TR_CODE = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$/;

  var DEFAULTS = {
    v: VERSION,
    ui: { lang: 'ar' },  
    appearance: { palette: 'black',   theme: 'light', tint: 'gold', black: false   },
    power: { saver: 'off' }  ,
    prayer: {
      method: 'Dubai', madhab: 'shafi', highLat: 'auto', clock: 'auto', hijriAdjust: 0,
      adjust: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
      iqama: { on: true, min: {}, jumua: '', fixed: {}, alerts: {}, lead: 5 }  ,
      methodAuto: true  
    },
    otherCities: [],  
    hadith: { length: 'short' },
    content: { tr: '' },  
    quran: {}  
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function oneOf(v, list, d) { return list.indexOf(v) >= 0 ? v : d; }
  function store() { try { return root.localStorage || null; } catch (e) { return null; } }
   
  (function () {
    var d = root.document; if (!d) return;
    var st = store();
    if (st) {
      try {
        var savedApp = null; try { savedApp = JSON.parse(st.getItem('jawna.settings') || 'null'); } catch (_) {}
        var hasAppTheme = savedApp && savedApp.appearance && typeof savedApp.appearance.theme === 'string';
         
        if (st.getItem('jawna.quran.layout') === null) {
          st.setItem('jawna.quran.layout', 'text');
          if (st.getItem('jawna.quran.view') === null) st.setItem('jawna.quran.view', 'flow');
        }
        if (st.getItem('jawna.quran.size') === null) st.setItem('jawna.quran.size', '35');    
        if (st.getItem('jawna.quran.digits') === null) st.setItem('jawna.quran.digits', 'west');  
        if (st.getItem('jawna.quran.txSize') === null) st.setItem('jawna.quran.txSize', '19');
        if (st.getItem('jawna.adhkar.size') === null) st.setItem('jawna.adhkar.size', '26');
        if (st.getItem('jawna.hadith.fs') === null) st.setItem('jawna.hadith.fs', '3');
      } catch (_) {}
    }
    if (d.querySelector('[data-fawz-comfort-defaults]')) return;  
    var link = d.createElement('link'); link.rel = 'stylesheet'; link.href = '/islam/ui/fawz-defaults.css?v=908508b5f1ab';  
    link.setAttribute('data-fawz-comfort-defaults', ''); (d.head || d.documentElement).appendChild(link);
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function () { d.head.appendChild(link); }, { once: true });
  })();

  function readRaw() { var s = store(); if (!s) return null; try { return JSON.parse(s.getItem(KEY)); } catch (e) { return null; } }

   
   
  var AR_ZONES = /^(Asia\/(Dubai|Riyadh|Qatar|Bahrain|Kuwait|Muscat|Aden|Baghdad|Amman|Damascus|Beirut|Gaza|Hebron)|Africa\/(Cairo|Tripoli|Tunis|Algiers|Casablanca|El_Aaiun|Khartoum|Nouakchott|Mogadishu|Djibouti))$/;
  function firstLang(raw) {
    if (raw && typeof raw === 'object') return 'ar';
    try {
      var l = ((root.navigator && (root.navigator.languages || [])[0]) || (root.navigator && root.navigator.language) || '').toLowerCase();
      if (/^ar\b/.test(l)) return 'ar';
      var tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '');
      return AR_ZONES.test(tz) ? 'ar' : 'en';
    } catch (e) { return 'ar'; }
  }

   
  var TZ_METHOD = [[/^Asia\/Dubai$/, 'UAE'], [/^Asia\/(Muscat|Bahrain)$/, 'Dubai'], [/^Asia\/(Riyadh|Aden)$/, 'UmmAlQura'], [/^Asia\/Qatar$/, 'Qatar'], [/^Asia\/Kuwait$/, 'Kuwait'],
    [/^Africa\/(Cairo|Khartoum|Tripoli|Juba)$/, 'Egyptian'], [/^(Europe|Asia)\/Istanbul$/, 'Turkey'], [/^Asia\/(Karachi|Kolkata|Calcutta|Dhaka|Kabul)$/, 'Karachi'],
    [/^Asia\/(Kuala_Lumpur|Kuching|Singapore|Jakarta|Pontianak|Makassar|Jayapura|Brunei)$/, 'Singapore'],
    [/^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Indiana\/.+|Kentucky\/.+|Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Montreal)|Pacific\/Honolulu)$/, 'NorthAmerica'],
    [/^Europe\//, 'MuslimWorldLeague']];
  function computedMethod(pl) {
    pl = pl || {};
    if (pl.cc === 'AE' || (pl.lat > 22.6 && pl.lat < 26.1 && pl.lon > 51.6 && pl.lon < 56.4)) return 'UAE';
    var cc = {SA:'UmmAlQura',YE:'UmmAlQura',QA:'Qatar',KW:'Kuwait',OM:'Dubai',BH:'Dubai',EG:'Egyptian',SD:'Egyptian',LY:'Egyptian',TR:'Turkey',PK:'Karachi',IN:'Karachi',BD:'Karachi',MY:'Singapore',SG:'Singapore',ID:'Singapore',US:'NorthAmerica',CA:'NorthAmerica'};
    if (cc[pl.cc]) return cc[pl.cc];
    var tz = placeZone(pl);
    for (var i = 0; i < TZ_METHOD.length; i++) if (TZ_METHOD[i][0].test(tz)) return TZ_METHOD[i][1];
    return /^(Africa|Asia|America|Australia|Pacific|Indian|Atlantic)\//.test(tz) ? 'MuslimWorldLeague' : 'Dubai';
  }
  var OFFICIAL_TZ = {
    'Europe/Vienna':'AT', 'Asia/Baku':'AZ', 'Europe/Sarajevo':'BA', 'Europe/Brussels':'BE', 'Asia/Brunei':'BN',
    'Europe/Berlin':'DE', 'Europe/Paris':'FR', 'Asia/Jakarta':'ID', 'Asia/Jayapura':'ID', 'Asia/Makassar':'ID',
    'Asia/Pontianak':'ID', 'Asia/Almaty':'KZ', 'Asia/Aqtau':'KZ', 'Asia/Aqtobe':'KZ', 'Asia/Atyrau':'KZ',
    'Asia/Oral':'KZ', 'Asia/Qostanay':'KZ', 'Asia/Qyzylorda':'KZ', 'Africa/Casablanca':'MA',
    'Asia/Kuala_Lumpur':'MY', 'Asia/Kuching':'MY', 'Europe/Amsterdam':'NL', 'Asia/Riyadh':'SA',
    'Asia/Singapore':'SG', 'Europe/Istanbul':'TR', 'Asia/Istanbul':'TR', 'Asia/Muscat':'OM', 'Europe/London':'GB'
  };
  function cityMethod(pl) {
    var cc = officialCountry(pl);
    return cc && cc !== 'GB' ? 'Official' : computedMethod(pl);  
  }
  function autoMethod() {
    var pl = {};
    try { var st = store(); pl = st && JSON.parse(st.getItem(PLACE_KEY)) || {}; } catch (e) {}
    if (!pl.tz) try { pl.tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    return cityMethod(pl);
  }
  function cleanOtherCities(value) {
    var seen = {}, out = [];
    (Array.isArray(value) ? value : []).forEach(function(p) {
      if (!p || typeof p.name !== 'string' || !p.name.trim() || p.lat == null || p.lon == null || !isFinite(+p.lat) || !isFinite(+p.lon) || Math.abs(+p.lat)>90 || Math.abs(+p.lon)>180 || typeof p.tz !== 'string') return;
      try { new Intl.DateTimeFormat('en', {timeZone:p.tz}); } catch (_) { return; }
      var key = (+p.lat).toFixed(4)+','+(+p.lon).toFixed(4);
      if (seen[key] || out.length>=3) return;
      seen[key]=true;out.push({name:p.name.trim().slice(0,80),lat:+p.lat,lon:+p.lon,tz:p.tz,cc:/^[A-Z]{2}$/.test(p.cc)?p.cc:''});
    });
    return out;
  }
  function normalize(raw) {
    var c = clone(DEFAULTS), r = raw && typeof raw === 'object' ? raw : {};
    var a = r.appearance || {}, p = r.prayer || {}, h = r.hadith || {};
    c.otherCities = cleanOtherCities(r.otherCities);
    c.ui.lang = oneOf(r.ui && r.ui.lang, LANGS, firstLang(raw));
    c.appearance.theme = oneOf(a.theme, THEMES, 'light');
    c.appearance.tint = oneOf(a.tint, TINTS, 'gold');
    c.appearance.black = a.black === true;   c.appearance.palette = oneOf(a.palette, PALETTES, '') || legacyPalette(a, raw); c.appearance.palette = PAL6_MAP[c.appearance.palette] || c.appearance.palette;   palTheme(c.appearance); c.power.saver = oneOf(r.power && r.power.saver, SAVERS, 'off');  
    c.prayer.method = p.method === 'Official' || METHODS.some(function (m) { return m.id === p.method; }) ? p.method : 'Dubai';
     
    c.prayer.methodAuto = !p.method || p.methodAuto === true || (p.method === 'Dubai' && p.methodAuto == null);   if (c.prayer.methodAuto) c.prayer.method = autoMethod();
    c.prayer.madhab = oneOf(p.madhab, MADHABS, 'shafi');
    c.prayer.highLat = oneOf(p.highLat, HIGHLAT, 'auto');
    c.prayer.clock = oneOf(String(p.clock), CLOCKS, 'auto');
    c.prayer.hijriAdjust = Math.max(-2, Math.min(2, Math.round(Number(p.hijriAdjust)) || 0));
    PRAYERS.forEach(function (k) { var n = Math.round(Number(p.adjust && p.adjust[k])); c.prayer.adjust[k] = isFinite(n) ? Math.max(-30, Math.min(30, n)) : 0; });
      var iq = p.iqama || {}; c.prayer.iqama.on = iq.on !== false;
    ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].forEach(function (k) { var v = iq.min && iq.min[k]; if (v == null || v === '') return; var n = Math.round(Number(v)); if (isFinite(n)) c.prayer.iqama.min[k] = Math.max(0, Math.min(90, n)); });
    c.prayer.iqama.jumua = iq.jumua === 'off' || /^([01]\d|2[0-3]):[0-5]\d$/.test(iq.jumua) ? iq.jumua : '';
     
    ['fajr','dhuhr','asr','maghrib','isha','jumua'].forEach(function (k) {
      var clock = iq.fixed && iq.fixed[k];
      if (typeof clock === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(clock)) c.prayer.iqama.fixed[k] = clock;
      c.prayer.iqama.alerts[k] = !!(iq.alerts && iq.alerts[k] === true);
    });
    c.prayer.iqama.lead = oneOf(Number(iq.lead), [0,5,10], 5);
     
    var legacyLen = null; try { legacyLen = store() && store().getItem('jawna.hadith.length'); } catch (e) {}
    c.hadith.length = oneOf(h.length, HADITH_LENGTHS, oneOf(legacyLen, HADITH_LENGTHS, 'short'));
    var ct = r.content || {}, legacyTr = null; try { legacyTr = store() && store().getItem('jawna.content.tr'); } catch (e) {}
    c.content.tr = ct.tr === '' || (typeof ct.tr === 'string' && TR_CODE.test(ct.tr)) ? ct.tr : (legacyTr && TR_CODE.test(legacyTr) ? legacyTr : (c.ui.lang === 'en' ? 'en' : ''));
    if (r.quran && typeof r.quran === 'object') c.quran = clone(r.quran);
    return c;
  }

  function reresolve() { var prev = cache; cache = normalize(clone(cache)); emit(prev); }  
   
  (function () { try { var s0 = store(); if (s0 && !readRaw() && !s0.getItem('jawna.onboard') && !(root.navigator && root.navigator.webdriver)) s0.setItem('jawna.onboard', 'lang'); } catch (e) {} })();
  var cache = normalize(readRaw());
    (function () { try { var s1 = store(); if (!s1 || s1.getItem('jawna.blackdef')) return; s1.setItem('jawna.blackdef', '1'); if (cache.appearance.palette === 'auto') { cache.appearance.palette = 'black'; palTheme(cache.appearance); if (s1.getItem(KEY)) s1.setItem(KEY, JSON.stringify(cache)); } } catch (e) {} })();
    (function () { try { var r6 = readRaw(); if (r6 && r6.appearance && PAL6_MAP[r6.appearance.palette]) { var s6 = store(); if (s6) s6.setItem(KEY, JSON.stringify(cache)); } } catch (e) {} })();
    (function () { try { var r0 = readRaw(); if (r0 && typeof r0 === 'object' && !(r0.appearance && typeof r0.appearance.palette === 'string')) { var s0 = store(); if (s0) s0.setItem(KEY, JSON.stringify(cache)); } } catch (e) {} })();
    (function () { try { var r0 = readRaw(); if (cache.prayer.methodAuto && !(r0 && r0.prayer && r0.prayer.method === cache.prayer.method && r0.prayer.methodAuto === true)) { var s0 = store(); if (s0) s0.setItem(KEY, JSON.stringify(cache)); } } catch (e) {} })();
  var listeners = [];

  function getPath(obj, path) { return String(path).split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj); }
  function get(path) { var c = clone(cache); return path ? getPath(c, path) : c; }

  function deepMerge(target, src) {
    Object.keys(src).forEach(function (k) {
      if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k]) && target[k] && typeof target[k] === 'object') deepMerge(target[k], src[k]);
      else target[k] = src[k];
    });
    return target;
  }
  function diff(a, b, prefix, out) {
    Object.keys(Object.assign({}, a, b)).forEach(function (k) {
      var p = prefix ? prefix + '.' + k : k;
      if (a && b && typeof a[k] === 'object' && typeof b[k] === 'object' && a[k] && b[k]) diff(a[k], b[k], p, out);
      else if (JSON.stringify(a && a[k]) !== JSON.stringify(b && b[k])) out.push(p);
    });
    return out;
  }
  function emit(prev, paths) {
    var changed = paths || diff(prev, cache, '', []);
    if (!changed.length) return;
    if (!paths) applyAppearance();
    listeners.slice().forEach(function (l) {
      if (l.path === '*' || changed.some(function (c) { return c === l.path || c.indexOf(l.path + '.') === 0 || l.path.indexOf(c + '.') === 0; })) {
        try { l.fn(get(), changed); } catch (e) { setTimeout(function () { throw e; }); }
      }
    });
    try { root.dispatchEvent(new CustomEvent('jawna-settings', { detail: { settings: get(), changed: changed } })); } catch (e) {}
  }

  function set(path, value) {
    var patch = path;
    if (typeof path === 'string') { patch = {}; var keys = path.split('.'), o = patch; keys.forEach(function (k, i) { o = o[k] = i === keys.length - 1 ? value : {}; }); }
    var merged = deepMerge(clone(cache), patch || {});
      if (patch && patch.prayer && patch.prayer.method !== undefined && patch.prayer.methodAuto !== true) merged.prayer.methodAuto = false;
      if (patch && patch.appearance && patch.appearance.palette === undefined && (patch.appearance.theme !== undefined || patch.appearance.black !== undefined)) merged.appearance.palette = palFromTheme(merged.appearance, cache.appearance.palette);
    var prev = cache, next = normalize(merged);
     
    try { var s9 = store(); if (s9) {
      if (prev.ui.lang !== next.ui.lang) { if (next.ui.lang === 'ar' && s9.getItem('jawna.content.tr.auto') === '1') { if (next.content.tr === 'en') next.content.tr = ''; s9.removeItem('jawna.content.tr.auto'); } }
      else if (prev.content.tr !== next.content.tr) s9.removeItem('jawna.content.tr.auto');
    } } catch (e) {}
    var s = store();
    try { s.setItem(KEY, JSON.stringify(next)); }
    catch (e) {
      if (patch && patch.prayer) {
        if (root.JawnaUI) root.JawnaUI.toast(lang() === 'en' ? 'The change was not saved.' : 'لم يُحفظ التغيير', {icon:'info'});
        return get();
      }
    }
    cache = next;
     
    if (s && prev.hadith.length !== cache.hadith.length) { try { s.setItem('jawna.hadith.length', cache.hadith.length); } catch (e) {} }
    if (s && prev.content.tr !== cache.content.tr) { try { if (cache.content.tr) s.setItem('jawna.content.tr', cache.content.tr); else s.removeItem('jawna.content.tr'); } catch (e) {} }
    emit(prev);
    return get();
  }
  function reset(section) {
    if (section && DEFAULTS[section]) { var p = {}; p[section] = clone(DEFAULTS[section]); return set(p); }
    return set(clone(DEFAULTS));
  }
  function on(path, fn) {
    var l = { path: path || '*', fn: fn }; listeners.push(l);
    return function () { var i = listeners.indexOf(l); if (i >= 0) listeners.splice(i, 1); };
  }

   
  root.addEventListener && root.addEventListener('storage', function (e) {
    if (e.key !== KEY) return;
    var prev = cache; cache = normalize(readRaw()); emit(prev);
  });

   
  var mql = root.matchMedia ? root.matchMedia('(prefers-color-scheme: dark)') : null;
  

  var sv = { low: null, slow: null, on: false }, svWatched = false, fpsAt = 0;
  try { var sv0 = JSON.parse(root.sessionStorage.getItem('jawna.saver.auto') || 'null'); if (sv0 && Date.now() - sv0.at < 600000) { sv.low = sv0.low; sv.slow = sv0.slow; } } catch (e) {}
  function svKeep() { try { root.sessionStorage.setItem('jawna.saver.auto', JSON.stringify({ low: sv.low, slow: sv.slow, at: Date.now() })); } catch (e) {} }
  function saverOn() { return false;   var m = cache.power.saver; return m === 'on' || (m === 'auto' && (sv.low === true || (sv.low === null && sv.slow === true))); }
  function applySaver() {
    var d = root.document && root.document.documentElement; if (!d) return;
    var on = saverOn(); if (on) d.setAttribute('data-saver', ''); else d.removeAttribute('data-saver');
    if (on !== sv.on) { sv.on = on; try { root.dispatchEvent(new CustomEvent('jawna-saver', { detail: { on: on } })); } catch (e) {} }
    if (cache.power.saver === 'auto') svWatch();
  }
  function svWatch() {
    if (svWatched) return; svWatched = true;
    var n = root.navigator || {};
    if (n.getBattery) { n.getBattery().then(function (b) { var u = function () { sv.low = b.level < 0.2 || (!b.charging && b.level < 0.3); svKeep(); applySaver(); }; b.addEventListener('levelchange', u); b.addEventListener('chargingchange', u); u(); }, svFps); return; }
    var D = root.Capacitor && root.Capacitor.Plugins && root.Capacitor.Plugins.Device;
    if (D && typeof D.getBatteryInfo === 'function') {
      var poll = function () { D.getBatteryInfo().then(function (i) { if (i && typeof i.batteryLevel === 'number' && i.batteryLevel >= 0) { sv.low = i.batteryLevel < 0.2 || (!i.isCharging && i.batteryLevel < 0.3); svKeep(); applySaver(); } else svFps(); }, svFps); };
      poll(); root.setInterval(function () { if (!root.document.hidden) poll(); }, 300000); return;
    }
    svFps();
  }
  function svFps() {
    var d = root.document; if (!d || !root.requestAnimationFrame || svFps.on) return; svFps.on = true;
    var run = function () {
      if (d.hidden || Date.now() - fpsAt < 60000 || cache.power.saver !== 'auto' || sv.low !== null) return; fpsAt = Date.now();
      var t = [], last = 0, go = function (ts) { if (last) t.push(ts - last); last = ts; if (t.length < 40 && !d.hidden) root.requestAnimationFrame(go); else done(); };
      var done = function () { if (t.length < 20) return; t.sort(function (a, b) { return a - b; }); sv.slow = t[t.length >> 1] > 25; svKeep(); applySaver(); };
      root.requestAnimationFrame(go);
    };
    if (d.readyState === 'complete') root.setTimeout(run, 2500); else root.addEventListener('load', function () { root.setTimeout(run, 2500); }, { once: true });
    d.addEventListener('visibilitychange', function () { if (!d.hidden) root.setTimeout(run, 1500); });
  }
   
  if (root.addEventListener) root.addEventListener('pageswap', function (e) { try { if (e.viewTransition && saverOn()) e.viewTransition.skipTransition(); } catch (x) {} });
  function isDark() { var t = cache.appearance.theme; return t === 'dark' || (t === 'system' && !!(mql && mql.matches)); }
  function applyAppearance() {
    var d = root.document && root.document.documentElement; if (!d) return;
    if (isDark() && cache.appearance.black) d.setAttribute('data-oled', ''); else d.removeAttribute('data-oled');  
    applySaver();
     
    var pal = cache.appearance.palette;
    if (pal === 'custom') customApply();  
    try { var s1 = store(); if (s1 && s1.getItem('jawna.quran.theme') !== pal) s1.setItem('jawna.quran.theme', pal); } catch (e) {}
    if (d.hasAttribute('data-own-theme')) { if (pal === 'auto') d.removeAttribute('data-qtheme'); else d.setAttribute('data-qtheme', pal); return; }
    var t = cache.appearance.theme;
    if (t === 'system') d.removeAttribute('data-theme'); else d.setAttribute('data-theme', t);
    if (pal === 'auto') d.removeAttribute('data-pal'); else d.setAttribute('data-pal', pal);
    if (cache.appearance.tint === 'emerald') d.removeAttribute('data-tint'); else d.setAttribute('data-tint', cache.appearance.tint);
    var meta = root.document.querySelector('meta[name="theme-color"]:not([media])');
    if (meta && !meta.hasAttribute('data-fixed')) meta.setAttribute('content', PAL_BG[pal] || (isDark() ? '#000000' : '#f2f2f7'));  
  }
  if (mql && mql.addEventListener) mql.addEventListener('change', applyAppearance);
  applyAppearance();
  

  (function () {
    try {
      var d = root.document, n = root.navigator || {}, ua = n.userAgent || '';
      if (!d || !(/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && n.maxTouchPoints > 1))) return;
      if (!root.CSS || !CSS.supports || !CSS.supports('font', '-apple-system-body')) return;
      var p = d.createElement('i'); p.style.cssText = 'font:-apple-system-body;position:absolute;visibility:hidden;pointer-events:none';
      d.documentElement.appendChild(p); var px = parseFloat(root.getComputedStyle(p).fontSize); p.parentNode.removeChild(p);
      if (!(px > 8 && px < 80)) return;
      var k = Math.max(0.88, Math.min(1.25, px / 17)); if (Math.abs(k - 1) < 0.03) return;
      d.documentElement.style.fontSize = (106.25 * k).toFixed(2) + '%'; d.documentElement.setAttribute('data-textsize', k.toFixed(2));
    } catch (e) {}
  })();

   
  (function () {
    var d = root.document; if (!d || root.FawzTouchGuard) return;
    var multi = false, until = 0, fingers = 0, pointers = {};
    function blocked() { return multi || Date.now() < until; }
    function mark() {
      if (!multi) { multi = true; root.dispatchEvent(new CustomEvent('fawz-multitouch')); }
    }
    function finish() { if (multi && !fingers && !Object.keys(pointers).length) { multi = false; until = Date.now() + 350; } }
    root.FawzTouchGuard = { blocked: blocked, pinch: mark };
    root.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'touch') return; pointers[e.pointerId] = 1; if (Object.keys(pointers).length > 1) mark(); }, { capture: true, passive: true });
    ['pointerup','pointercancel'].forEach(function (type) { root.addEventListener(type, function (e) { delete pointers[e.pointerId]; finish(); }, { capture: true, passive: true }); });
    root.addEventListener('touchstart', function (e) { fingers = e.touches.length; if (fingers > 1) mark(); else if (multi) { multi = false; pointers = {}; }   }, { capture: true, passive: true });
    ['touchend','touchcancel'].forEach(function (type) { root.addEventListener(type, function (e) { fingers = e.touches.length; if (!fingers) pointers = {}; finish(); }, { capture: true, passive: true }); });
    root.addEventListener('gesturestart', mark, { capture: true, passive: true });
    root.addEventListener('gestureend', finish, { capture: true, passive: true });
    root.addEventListener('click', function (e) { if (!blocked()) return; e.preventDefault(); e.stopImmediatePropagation(); }, true);
    root.addEventListener('blur', function () { fingers = 0; pointers = {}; finish(); });
  })();

  

  (function () {
    var d = root.document, html = d && d.documentElement; if (!html) return;
    var DEF = 112.5  , BASE = (html.hasAttribute('data-textsize') && parseFloat(html.style.fontSize)) || DEF, LO = 0.85, HI = 1.4;  
    function fzPx(k) { html.toggleAttribute('data-text-large', k > 1.25); if (Math.abs(k - 1) < 0.001) { html.style.removeProperty('--fz'); html.removeAttribute('data-fz'); return; } html.style.setProperty('--fz', String(k)); html.setAttribute('data-fz', '');
      window.fawzFz = window.fawzFz || (function () { var seen = typeof WeakSet === 'function' ? new WeakSet() : null, hooked = false;
      function walk(rs) { for (var i = 0; i < rs.length; i++) { var r = rs[i], s = r.style; if (s && !(seen && seen.has(r))) { if (seen) seen.add(r); var v = s.getPropertyValue('font-size'); if (v && /\dpx/.test(v) && !/var\(|em\b|%|v[wh]\b|vmin|vmax/.test(v)) s.setProperty('font-size', 'calc(' + v + ' * var(--fz, 1))', s.getPropertyPriority('font-size')); } if (r.cssRules) try { walk(r.cssRules); } catch (e) {} } }
      return function fz() { var dd = document; if (!hooked) { hooked = true; dd.addEventListener('load', function (e) { var t = e.target; if (t && (t.tagName === 'LINK' || t.tagName === 'STYLE')) fz(); }, true); dd.addEventListener('DOMContentLoaded', fz); window.addEventListener('load', fz); }
        for (var j = 0; j < dd.styleSheets.length; j++) { try { walk(dd.styleSheets[j].cssRules); } catch (e) {} } }; })();
      root.fawzFz(); }
    function plus() { return root.JawnaLab && root.JawnaLab.on('fontplus'); }
    function clamp(k) { return Math.max(LO, Math.min(plus() ? 2 : HI, Math.round(k * 20) / 20)); }
    function rdScale() { var v = 1; try { v = parseFloat(root.localStorage.getItem('jawna.textscale')) || 1; } catch (e) {} return clamp(v); }
    function put(k) { if (k === 1 && BASE === DEF) html.style.fontSize = ''; else html.style.fontSize = (BASE * k).toFixed(2) + '%'; fzPx(k); }
    function on() { try { return root.localStorage.getItem('jawna.pinchfont') === '1'; } catch (e) { return false; } }
    function effective() { return root.FawzFontPlus ? root.FawzFontPlus.resolve(rdScale()) : rdScale(); }
    function sections() { try { return JSON.parse(root.localStorage.getItem('jawna.textsections') || '{}') || {}; } catch (_) { return {}; } }
    function refresh() { scale = effective(); put(scale); fitHeader(); }
     
    var headerObserver;
    function fitHeader() {
      var actions = d.querySelector('.wc-apply'); if (actions) html.style.setProperty('--fawz-apply-h', Math.ceil(actions.getBoundingClientRect().height) + 'px');
      var hud = d.querySelector('.hud-top'); if (hud) html.style.setProperty('--fawz-hud-h', Math.ceil(hud.getBoundingClientRect().height) + 'px');
      var bar = d.querySelector('.j-nav__bar'); if (!bar) return;
      if (!html.hasAttribute('data-text-large')) { html.style.removeProperty('--j-nav-h'); return; }
      var h = Math.ceil(bar.getBoundingClientRect().height);
      if (h > 0) html.style.setProperty('--j-nav-h', h + 'px');
    }
    function watchHeader() { var actions = d.querySelector('.wc-apply'); if (actions && root.ResizeObserver) new ResizeObserver(fitHeader).observe(actions); var hud = d.querySelector('.hud-top'); if (hud && root.ResizeObserver) new ResizeObserver(fitHeader).observe(hud); var bar = d.querySelector('.j-nav__bar'); if (bar && root.ResizeObserver) { headerObserver = new ResizeObserver(fitHeader); headerObserver.observe(bar); } fitHeader(); }
    d.addEventListener('DOMContentLoaded', watchHeader); root.addEventListener('resize', fitHeader);
    var scale = effective(); if (scale !== 1 || html.hasAttribute('data-fz')) put(scale);
    root.FawzTextScale = {
      get: rdScale, enabled: on,
      set: function (k) { k = clamp(k); try { root.localStorage.setItem('jawna.textscale', String(k)); } catch (e) {} refresh(); },
      sections: sections,
      setSection: function (id, k) { if (!plus()) return; try { var residual=JSON.parse(root.localStorage.getItem('jawna.textlegacy')||'{}'); delete residual[id]; root.localStorage.setItem('jawna.textlegacy',JSON.stringify(residual)); if(root.FawzFontPlus.section()===id)html.style.setProperty('--fawz-legacy','1'); } catch(_) {} var all = sections(); all[id] = k === '' ? '' : clamp(k); try { root.localStorage.setItem('jawna.textsections', JSON.stringify(all)); } catch (_) {} refresh(); },
      setCurrent: function (k) {
        var id = root.FawzFontPlus && root.FawzFontPlus.section(), catalog = root.JawnaTabs && root.JawnaTabs.catalog;
        if (!catalog || !catalog[id]) id = 'other';
        if (plus() && sections()[id]) root.FawzTextScale.setSection(id, k); else root.FawzTextScale.set(k);
      },
      refresh: refresh
    };
    root.addEventListener('storage', function (e) { if (e.key === 'jawna.textscale' || e.key === 'jawna.textsections' || e.key === 'jawna.lab.fontplus') refresh(); });
    root.addEventListener('hashchange', refresh);
    var g = null, pill = null, hideT = 0, raf = 0;
    function dist(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }
    function own(t) { return !!(t && t.closest && t.closest('.leaflet-container,[data-pinch-own],input,textarea,select')); }
    function show(pct) {
      clearTimeout(hideT);
      if (!pill) { pill = d.createElement('div'); pill.setAttribute('aria-hidden', 'true'); pill.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top,0px) + 14px);left:50%;transform:translateX(-50%);z-index:2147483000;padding:6px 16px;border-radius:999px;background:rgba(0,0,0,.74);color:#fff;font:600 15px/1.3 -apple-system,system-ui,sans-serif;pointer-events:none;direction:ltr;font-variant-numeric:tabular-nums'; }
      pill.textContent = 'Aa ' + pct + '%'; if (!pill.parentNode && d.body) d.body.appendChild(pill);
    }
    function hide() { clearTimeout(hideT); hideT = setTimeout(function () { if (pill && pill.parentNode) pill.parentNode.removeChild(pill); }, 700); }
    root.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 2) { if (e.touches.length > 2) g = null; return; }
      if (!on() || own(e.target)) return;
      if (root.FawzTouchGuard) root.FawzTouchGuard.pinch();
      var d0 = dist(e.touches); if (d0 < 12) return;
      var q = root.fawzPinchFont || null;
      g = { d0: d0, q: q, v0: q ? q.get() : scale, v: null };
    }, { capture: true, passive: true });
    root.addEventListener('touchmove', function (e) {
      if (!g || e.touches.length !== 2) return;
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      var r = dist(e.touches) / g.d0, v = g.q ? Math.round(g.v0 * r) : clamp(g.v0 * r);
      if (v === g.v) return; g.v = v;
      if (raf) root.cancelAnimationFrame(raf);
      raf = root.requestAnimationFrame(function () {
        raf = 0; if (!g) return;
        if (g.q) { g.v = g.q.live(g.v); show(Math.round(100 * g.v / (g.q.base() || 36))); }
        else { put(g.v); show(Math.round(100 * g.v)); }
      });
    }, { capture: true, passive: false });
    function end(e) {
      if (!g || (e.touches && e.touches.length >= 2)) return;
      var x = g; g = null; if (raf) { root.cancelAnimationFrame(raf); raf = 0; }
      if (x.v != null) { if (x.q) x.q.set(x.v); else root.FawzTextScale.setCurrent(x.v); }
      hide();
    }
    root.addEventListener('touchend', end, { capture: true, passive: true });
    root.addEventListener('touchcancel', end, { capture: true, passive: true });
     
    ['gesturestart', 'gesturechange'].forEach(function (n) { d.addEventListener(n, function (e) { if (on() && !own(e.target) && e.cancelable) e.preventDefault(); }, { passive: false }); });
  })();

   
   
   
   
   
   
  var I18N_URLS = { am: '/islam/i18n/ui-am.json?v=8e1fbc7081cf', az: '/islam/i18n/ui-az.json?v=5ba76dcb3fff', bn: '/islam/i18n/ui-bn.json?v=8af722dcf060', bs: '/islam/i18n/ui-bs.json?v=8e97884739a4', de: '/islam/i18n/ui-de.json?v=e9e7eefe8629', en: '/islam/i18n/ui-en.json?v=26e778b26cb2', es: '/islam/i18n/ui-es.json?v=2fe9aebada2c', fa: '/islam/i18n/ui-fa.json?v=5c300d24f9f3', fr: '/islam/i18n/ui-fr.json?v=e06c2e762c69', gu: '/islam/i18n/ui-gu.json?v=53eba4735a80', ha: '/islam/i18n/ui-ha.json?v=36a3b37a9d83', hi: '/islam/i18n/ui-hi.json?v=abcca293e80d', id: '/islam/i18n/ui-id.json?v=1e08d38839cd', it: '/islam/i18n/ui-it.json?v=9c6e47641be7', kk: '/islam/i18n/ui-kk.json?v=717349c8967b', ku: '/islam/i18n/ui-ku.json?v=13505a364a5e', ky: '/islam/i18n/ui-ky.json?v=cf5ebd37a005', ml: '/islam/i18n/ui-ml.json?v=3ade21e2c45c', ms: '/islam/i18n/ui-ms.json?v=21833e7976ed', nl: '/islam/i18n/ui-nl.json?v=1ff4f95a55b8', pa: '/islam/i18n/ui-pa.json?v=699c682b3a7f', pl: '/islam/i18n/ui-pl.json?v=2eb3e919e8a4', ps: '/islam/i18n/ui-ps.json?v=8c645492a325', pt: '/islam/i18n/ui-pt.json?v=bb111b43737b', ru: '/islam/i18n/ui-ru.json?v=ce9fa3f8ca3f', sd: '/islam/i18n/ui-sd.json?v=cc9dbe05722d', so: '/islam/i18n/ui-so.json?v=ea4bb7326744', sq: '/islam/i18n/ui-sq.json?v=1bc2f9563dcb', sw: '/islam/i18n/ui-sw.json?v=9cdf37692bc9', ta: '/islam/i18n/ui-ta.json?v=8d39ca326c59', te: '/islam/i18n/ui-te.json?v=b37f0ac91adb', tg: '/islam/i18n/ui-tg.json?v=3288275aa1d9', th: '/islam/i18n/ui-th.json?v=5258cce36376', tl: '/islam/i18n/ui-tl.json?v=0a724fac5414', tr: '/islam/i18n/ui-tr.json?v=6d371bc88fed', ug: '/islam/i18n/ui-ug.json?v=804aba9db7a7', ur: '/islam/i18n/ui-ur.json?v=3cb47d2b654f', uz: '/islam/i18n/ui-uz.json?v=ab9b7b5cc749', vi: '/islam/i18n/ui-vi.json?v=1be6f7b9c936', yo: '/islam/i18n/ui-yo.json?v=384d98e0b2df', zh: '/islam/i18n/ui-zh.json?v=9156e0d5d0af' };
  var I18N_P = { today: '2aeb2041bc96', hajj: '7e4fea7c6e59', adhkar: '97597650367f', about: '932d213b79a9', privacy: '5c80dcd2457d', tasmee: '6dc2902ce69c', hifz: 'fad144296d81', quran: '468ee26d42d3', hadith: '1d24775932ef', settings: '3e6434648a3a', widgets: '8a90f4bc6b6c', zakat: '2c8a013c8e41', calendar: '4f0e5ec4dfcf', reminders: '9d774328c69c', tajweed: 'c3e90cbfb68e' };
  var I18N_P_NO_EN = { privacy: 1, widgets: 1, tajweed: 1 };  
  var I18N_EN_URL = I18N_URLS.en;
  var I18N_CUR_URL = I18N_URLS[lang()] || ('/islam/i18n/ui-' + lang() + '.json?v=' + I18N_EN_URL.slice(I18N_EN_URL.indexOf('?v=') + 3));
  var I18N_V = I18N_CUR_URL.slice(I18N_CUR_URL.indexOf('?v=') + 3);
  var SKIP = '[translate=no],[data-no-i18n],script,style,textarea,code,pre,.quran,.j-quran,.mushaf,.verse,.verse__text,.f-hafs,.ref__ayah,.mark,.txt.q,.mlist .q,.freq .q,.pop .q,.pop .heard,.zx,.w-bism,.w-word__text,.w-preview__text,.t-phrase,.dua .t,.ad-hsheet__text,.ad-qsheet__text,.ad-name__n,.ad-namesheet__n,.ad-fav__t,.h-text,.h-trt,.hadith__text,.h-ch,.h-title,.h-navtitle,.feed .txt,.feed .meaning,.bismillah,.mh-box,.tx-box,.guide__sample,.legend .ex,.st-end';
   
  if (lang() !== 'ar' && lang() !== 'en') SKIP = SKIP.replace('[data-no-i18n],', '[data-no-i18n][lang=ar],#fzc-pv,.jo-native,.jo-en,');  
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  var RTL_CONTENT = '.quran,.j-quran,.mushaf,.verse,.verse__text,.f-hafs,.ref__ayah,.txt.q,.mlist .q,.freq .q,.pop .q,.zx,.w-bism,.w-word__text,.w-preview__text,.t-phrase,.dua .t,.dua,.ad-hsheet__text,.ad-qsheet__text,.ad-name__n,.ad-namesheet__n,.ad-fav__t,.h-text,.h-ch,.h-title,.h-navtitle,.hadith__text,.feed .txt,.feed .meaning,.bismillah,.mh-box,.tx-box,[data-no-i18n][lang=ar]';
  var AR_RE = /[ء-يٮ-ۓۺ-ۿﭐ-﷿ﹰ-﻿]/;  
  var DIGITS = '٠١٢٣٤٥٦٧٨٩';
  var dict = null, observer = null, translatedNodes = new WeakMap();
  function lang() { return cache.ui.lang; }
  function westDigits(s) { return s.replace(/[٠-٩]/g, function (d) { return String(DIGITS.indexOf(d)); }).replace(/٫/g, '.').replace(/٬/g, ',').replace(/٪/g, '%').replace(/←/g, '→'); }
  function pageSec() {
    var p = (root.location && root.location.pathname) || '';
    var m = /^\/(?:islam\/)?(today|hajj|adhkar|about|privacy|tasmee|hifz|quran|hadith|settings|widgets|zakat|calendar|reminders|tajweed)(?:\/|$)/.exec(p);
    if (!m) return '';
    var k = m[1];
    return (I18N_P[k] && !(lang() === 'en' && I18N_P_NO_EN[k])) ? k : '';
  }
   
   
  var DICT_KEY = 'jawna.i18n.' + lang(), SEC = pageSec(), PACK_KEY = SEC ? DICT_KEY + '.' + SEC : '', PACK_V = SEC ? I18N_P[SEC] : '';
  var dictRaw = null, dictRefresh = false, dictPromise = null, dictChecked = false, dictReady = false, coreDict = null, packDict = null;
  function dictUrl() { return I18N_CUR_URL; }
  function packUrl() { return SEC ? '/islam/i18n/p/' + SEC + '/' + lang() + '.json?v=' + PACK_V : ''; }
  function dictWrap(v, t) { return '{"v":' + JSON.stringify(v) + ',"d":' + t + '}'; }
  function dictSaveKey(key, v, t) { var w = dictWrap(v, t); try { var s = store(); if (s) s.setItem(key, w); } catch (e) { try { store().removeItem(key); } catch (e2) {} } return w; }
  function validDict(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function mergeDict() {
    if (!coreDict) return;
    if (!SEC || !packDict) { dict = coreDict; return; }
    var m = {}, k;
    for (k in coreDict) if (Object.prototype.hasOwnProperty.call(coreDict, k)) m[k] = coreDict[k];
    for (k in packDict) if (Object.prototype.hasOwnProperty.call(packDict, k)) m[k] = packDict[k];
    dict = m;
  }
  function dictLater() {
    if (dictRefresh || !root.fetch || I18N_URLS[lang()]) return; dictRefresh = true;
    var go = function () { setTimeout(function () { root.fetch(dictUrl()).then(function (r) { return r.ok ? r.text() : null; }).then(function (t) {
      if (!t) return; var next = JSON.parse(t); if (!validDict(next) || dictWrap(I18N_V, t) === dictRaw) return;
      coreDict = next; dictRaw = dictSaveKey(DICT_KEY, I18N_V, t); mergeDict(); trTree(root.document.body); trTitle();
      try { root.dispatchEvent(new CustomEvent('jawna:i18n-ready', { detail: { lang: lang(), refreshed: true } })); } catch (e) {}
    }).catch(function () {}); }, 1500); };
    if (root.document.readyState === 'complete') go(); else root.addEventListener('load', go, { once: true });
  }
  var oldCore = false, oldPack = false;
  function dictNew() {
    if (!root.fetch) return;
    var get = function (url) { return root.fetch(url).then(function (r) { if (!r.ok) throw new Error('Dictionary'); return r.text(); }).then(function (t) { var n = JSON.parse(t); if (!validDict(n)) throw new Error('Dictionary'); return [n, t]; }); };
    Promise.all([oldCore ? get(dictUrl()).then(function (x) { coreDict = x[0]; dictRaw = dictSaveKey(DICT_KEY, I18N_V, x[1]); oldCore = false; }) : 0, oldPack ? get(packUrl()).then(function (x) { packDict = x[0]; dictSaveKey(PACK_KEY, PACK_V, x[1]); oldPack = false; }) : 0]).then(function () {
      mergeDict(); if (root.document.body) trTree(root.document.body); trTitle();
      try { root.dispatchEvent(new CustomEvent('jawna:i18n-ready', { detail: { lang: lang(), refreshed: true } })); } catch (e) {}
    }).catch(function () {});
  }
  function loadDict() {
    if (!dictChecked) {
      dictChecked = true;
      try {
        var s0 = store();
        dictRaw = s0 && s0.getItem(DICT_KEY);
        var o = dictRaw && JSON.parse(dictRaw);
        if (o && o.v === I18N_V && validDict(o.d)) coreDict = o.d;
        else if (o && validDict(o.d)) { coreDict = o.d; oldCore = true; }  
        if (SEC) {
          var pr = s0 && s0.getItem(PACK_KEY), po = pr && JSON.parse(pr);
          if (po && po.v === PACK_V && validDict(po.d)) packDict = po.d;
          else if (po && validDict(po.d)) { packDict = po.d; oldPack = true; }
        }
        if (coreDict && (!SEC || packDict)) { mergeDict(); dictReady = true; if (oldCore || oldPack) dictNew(); else dictLater(); }
        else if (coreDict) { dict = coreDict; }
      } catch (e) {}
    }
    if (dictReady) return dict;
    if (!dictPromise && root.fetch) {
      var needCore = !coreDict || oldCore, needPack = !!(SEC && !packDict);
      var pCore = needCore ? root.fetch(dictUrl()).then(function (r) { if (!r.ok) throw new Error('Dictionary'); return r.text(); }).then(function (t) {
        var next = JSON.parse(t); if (!validDict(next)) throw new Error('Dictionary');
        coreDict = next; oldCore = false; dictRaw = dictSaveKey(DICT_KEY, I18N_V, t);
      }).catch(function (e) { if (!coreDict) throw e; }) : Promise.resolve();
      var pPack = needPack ? root.fetch(packUrl()).then(function (r) { if (!r.ok) throw new Error('Pack'); return r.text(); }).then(function (t) {
        var next = JSON.parse(t); if (!validDict(next)) throw new Error('Pack');
        packDict = next; dictSaveKey(PACK_KEY, PACK_V, t);
      }).catch(function () { packDict = packDict || {}; }) : Promise.resolve();
      dictPromise = Promise.all([pCore, pPack]).then(function () {
        if (!coreDict) throw new Error('Dictionary');
        mergeDict(); dictReady = true; scheduleWalk();
        try { root.dispatchEvent(new CustomEvent('jawna:i18n-ready', { detail: { lang: lang() } })); } catch (e) {}
        return true;
      }).catch(function () { dictPromise = null; return false; });
    }
    return dict || {};
  }
  function whenI18nReady() { if (lang() === 'ar') return Promise.resolve(true); loadDict(); return dictReady ? Promise.resolve(true) : (dictPromise || Promise.resolve(false)); }
   
   
  var PIECE = /([0-9٠-٩][0-9٠-٩٫٬.,:]*|[A-Za-z][A-Za-z0-9'’.\-]*(?: [A-Za-z][A-Za-z0-9'’.\-]*)*|[·•|/—–:()«»"%+،؛,!؟?…←→⁦⁧⁨⁩‎‏]+|\s-\s|\.(?=\s|$))/;
  var UNITS = { 'م.ب': 'MB', 'ك.ب': 'KB', 'ج.ب': 'GB', 'ميغابايت': 'MB', 'كيلوبايت': 'KB', 'غيغابايت': 'GB', 'د': 'min', 'س': 'h', 'كم': 'km', 'م': 'm', 'ث': 's' };
   
  var WEEK1 = { 'ح': 'S', 'ن': 'M', 'ث': 'T', 'ر': 'W', 'خ': 'T', 'ج': 'F', 'س': 'S' };
  var COMPASS1 = { 'ش': 'N', 'ج': 'S', 'ق': 'E', 'غ': 'W' };
  function look(k) {
    var e = dict[k]; if (e != null) return e;
    if (k === 'و') return lang() === 'en' ? 'and' : (dict[k] || null);
    for (var q = 0; q < 4; q++) { e = dict[k + '.:؟!'.charAt(q)]; if (e != null) return e.replace(/[.:?!]$/, ''); }
    if (/^و[ء-ي]{3,}$/.test(k) && dict[k.slice(1)] != null) return lang() === 'en' ? 'and ' + dict[k.slice(1)] : (dict['و'] ? dict['و'] + ' ' + dict[k.slice(1)] : null);
    return null;
  }
   
  var PL_AR = { 'مرة': '{n} مرة', 'مرات': '{n} مرة', 'ذكر': '{n} ذكر', 'أذكار': '{n} ذكر', 'ذكرًا': '{n} ذكر', 'جزء': '{n} جزء', 'أجزاء': '{n} جزء', 'جزءًا': '{n} جزء', 'صفحة': '{n} صفحة', 'صفحات': '{n} صفحة', 'آية': '{n} آية', 'آيات': '{n} آية', 'فصل': '{n} فصل', 'فصلًا': '{n} فصل', 'فصول': '{n} فصل', 'نتيجة': '{n} نتيجة', 'نتائج': '{n} نتيجة', 'جلسة': '{n} جلسة', 'جلسات': '{n} جلسة', 'دقيقة': '{n} دقيقة', 'دقائق': '{n} دقيقة', 'ركعة': '{n} ركعة', 'ركعات': '{n} ركعة', 'يوم': 'يوم', 'أيام': 'يوم', 'يومًا': 'يوم', 'أيام متتالية': '{n} يوم متتالٍ', 'يومًا متتاليًا': '{n} يوم متتالٍ', 'بطاقة لليوم': '{n} بطاقة لليوم', 'بطاقات لليوم': '{n} بطاقة لليوم' };
  function pluralPiece(n, core, lead) {
    var base = PL_AR[core], rest = '';
    if (!base) { var sp = core.indexOf(' '); if (sp < 0) return null; base = PL_AR[core.slice(0, sp)]; rest = core.slice(sp + 1); if (!base) return null; }
    var pv = plural(n, base); if (!pv) return null;
    if (base.indexOf('{n}') < 0) pv = n + ' ' + pv;
    if (rest) {
      var tk = rest === 'يوميًا' ? '{x} في اليوم' : rest === 'أسبوعيًا' ? '{x} في الأسبوع' : '', tv = tk && dict[tk];
      if (tv) pv = tv.replace('{x}', pv); else { var rt = look(rest) || trRun(rest); if (rt == null) return null; pv += ' ' + rt; }
    }
    return /\u00a0/.test(lead) ? pv.replace(' ', '\u00a0') : pv;
  }
  function trRun(run) {
    var w = run.split(/\s+/).filter(Boolean), out = [], i = 0, phrases = 0;
    while (i < w.length) {
      var found = null, L = Math.min(10, w.length - i);
      for (; L > 0 && found == null; L--) found = look(w.slice(i, i + L).join(' '));
      if (found == null) return null;
      if (L + 1 > 1) phrases++;
      out.push(found); i += L + 1;
    }
     
    if (w.length > 3 && !phrases) return null;
    return out.join(' ');
  }
  function clockFmt(clock) { try { var h = Number(westDigits(clock[1])) % 12 + (clock[3] === 'م' ? 12 : 0), date = new Date(Date.UTC(2020, 0, 1, h, Number(westDigits(clock[2])))); return new Intl.DateTimeFormat((lang() === 'ku' ? 'ckb' : lang() === 'pa' ? 'pa-Arab' : lang()), {hour:'numeric', minute:'2-digit', hour12:true, timeZone:'UTC'}).format(date).replace(/^.*[A-Za-z].*$/, function (r) { return /^(ur|ps|sd|ku|ug|pa)$/.test(lang()) ? '\u2066' + r + '\u2069' : r; }); } catch (_) {}return null; }  
   
   
  var dynCompact = false;
  function dynamicLocale() { return lang() === 'ku' ? 'ckb' : lang() === 'pa' ? 'pa-Arab' : lang(); }
  function dynamicTemplate(key, values) {
    var template = dict[key]; if (!template) return null;
    return template.replace(/\{(\w+)\}/g, function (_, k) { return values[k] == null ? _ : values[k]; });
  }
  function dynamicNumber(n) {
    try { return new Intl.NumberFormat(dynamicLocale(), {useGrouping:false, numberingSystem:'latn'}).format(n); }
    catch (_) { return String(n); }
  }
  function dynamicUnit(n, unit, short) {
    if (unit === 'day' && !short && !dynCompact && n === Math.floor(n)) { var dw = plural(n, 'يوم'); if (dw) return n + ' ' + dw; }  
     
    if (lang() !== 'pa' && lang() !== 'ku') {
      try {
        if (Intl.NumberFormat.supportedLocalesOf([dynamicLocale()]).length) {
          var uo = {style:'unit', unit:unit, unitDisplay:(short || dynCompact) ? 'short' : 'long', numberingSystem:'latn'};
          var u = new Intl.NumberFormat(dynamicLocale(), uo).format(n);
           
          if (u !== new Intl.NumberFormat('en', uo).format(n)) return u;
        }
      } catch (_) {}
    }
    var names = {hour:['ساعة','ساعات'],minute:['دقيقة','دقائق'],second:['ثانية','ثوان'],day:['يوم','أيام'],week:['أسبوع','أسابيع'],month:['شهر','أشهر'],year:['سنة','سنوات']};
    var pair = names[unit];
    return pair ? dynamicTemplate('{n} ' + pair[n === 1 ? 0 : 1], {n:dynamicNumber(n)}) : null;
  }
  function dynamicJoin(parts) {
    if (parts.length === 1) return parts[0];
     
    if (['ug','ku','pa'].indexOf(lang()) < 0) {
      try {
        if (Intl.ListFormat && Intl.ListFormat.supportedLocalesOf([dynamicLocale()]).length) {
           
          if (dynCompact) return new Intl.ListFormat(dynamicLocale(), {type:'unit',style:'narrow'}).format(parts);
          var probe = new Intl.ListFormat(dynamicLocale(), {type:'conjunction',style:'long'}).format(['\u0001','\u0002']);
          if (!/ and |^\u0001, \u0002$/.test(probe)) return new Intl.ListFormat(dynamicLocale(), {type:'conjunction',style:'long'}).format(parts);
        }
      } catch (_) {}
    }
    return dict['و'] ? parts.join(' ' + dict['و'] + ' ') : null;
  }
  function parseDuration(text) {
    var s = westDigits(text).replace(/[\u064B-\u065F\u0670\u0640]/g, '').trim(), parts = [];
     
     
    var re = /^(?:(\d+(?:\.\d+)?)\s*)?(ساعتان|ساعتين|ساعات|ساعة|دقيقتان|دقيقتين|دقائق|دقيقة|ثانيتان|ثانيتين|ثواني|ثوان|ثانية|يومان|يومين|أيام|يوما|يوم|أسبوعان|أسبوعين|أسابيع|أسبوع|شهران|شهرين|أشهر|شهر|سنتان|سنتين|سنوات|سنة|د|س|ث)(?=\s|و|$)/;
    if (s === 'نصف ساعة') return dynamicUnit(.5, 'hour', false);
    while (s) {
      var m = re.exec(s); if (!m) return null;
      var word = m[2], n = m[1] == null ? (/ان$|ين$/.test(word) ? 2 : 1) : Number(m[1]);
      var unit = /^(سا|س$)/.test(word) ? 'hour' : /^(دق|د$)/.test(word) ? 'minute' : /^(ثا|ثو|ث$)/.test(word) ? 'second' : /^(يوم|يوما|أيام)/.test(word) ? 'day' : /^(أسبوع|أسابيع)/.test(word) ? 'week' : /^(شهر|أشهر)/.test(word) ? 'month' : 'year';
      s = s.slice(m[0].length).trim();
      if (s === 'ونصف' || s === 'و نصف') { n += .5; s = ''; }
      var out = dynamicUnit(n, unit, word.length === 1); if (!out) return null; parts.push(out);
      if (!s) break;
      if (s.charAt(0) !== 'و') return null; s = s.slice(1).trim(); if (!s) return null;
    }
    return parts.length ? dynamicJoin(parts) : null;
  }
   
  function durAcc(x) { return x && lang() === 'ru' ? x.replace(/(минут|секунд|недел)[аяи](?=$|[\s,.])/g, function (w, st, i, all) { return /^\d*1 $/.test(all.slice(Math.max(0, i - 4), i).replace(/.*?(\d+ )$/, '$1')) && !/11 $/.test(all.slice(Math.max(0, i - 4), i)) ? st + (st === 'недел' ? 'ю' : 'у') : w; }) : x; }
  function trDynamic(text) {
    var inDays = /^بعد\s+(?:([0-9٠-٩]+)\s+(?:أيام|يومًا|يوما|يوم)|(يومين))$/.exec(text);  
    if (inDays) { var dn = inDays[2] ? 2 : Number(westDigits(inDays[1])), dv = plural(dn, 'بعد {n} يوم'); if (dv) return dv; }
    var offset = /^(قبل|بعد)\s+(.+?)\s+بـ?(.+)$/.exec(text);
    if (offset) {
      var span = durAcc(parseDuration(offset[3])), anchor = look(offset[2]) || trRun(offset[2]);
      if (span && anchor) {
         
        var otp = dict[offset[1] + ' {event} بـ{duration}'], oph = dict[offset[1] + ' ' + offset[2]], ow = otp && oph && /(\S+) \{event\}/.exec(otp), olp = ow && oph.charAt(0).toLowerCase() + oph.slice(1);
        if (ow && olp.indexOf(ow[1].toLowerCase() + ' ') === 0) return otp.replace(ow[0], olp).replace('{duration}', span);
        return dynamicTemplate(offset[1] + ' {event} بـ{duration}', {event:anchor,duration:span});
      }
    }
    var m = /^(?:(.+?)\s+)?(بعد|منذ)\s+(.+)$/.exec(text);
    if (m) {
      var duration = durAcc(parseDuration(m[3]));
      if (duration) {
        if (!m[1]) return dynamicTemplate(m[2] + ' {duration}', {duration:duration});
        var event = look(m[1]) || trRun(m[1]);
        if (event) return dynamicTemplate('{event} ' + m[2] + ' {duration}', {event:event,duration:duration});
      }
    }
    var count = /^(?:(.+?)\s+)?([0-9٠-٩]+)\s+من\s+([0-9٠-٩]+)(?:\s+(.+))?$/.exec(text);
    if (count) {
      var values = {n:dynamicNumber(Number(westDigits(count[2]))),total:dynamicNumber(Number(westDigits(count[3])))}, tail = count[4] ? (look(count[4]) || trRun(count[4])) : '';
      if (count[4] && !tail) return null;
      if (count[1]) { values.event = look(count[1]) || trRun(count[1]); if (!values.event) return null; return dynamicTemplate('{event}: {n} من {total}', values) + (tail ? ' ' + tail : ''); }
      return dynamicTemplate('{n} من {total}', values) + (tail ? ' ' + tail : '');
    }
    return /^[0-9٠-٩]|(?:ان|ين)$|^نصف | و/.test(text) ? parseDuration(text) : null;
  }
  function trText(s, el) {
    if (!s || !AR_RE.test(s)) return null;
    var t = s.replace(/\s+/g, ' ').trim(), hit = dict[t];
    if (lang() !== 'ar' && lang() !== 'en' && el && el.closest) {
       
      var fontButton = el.closest('#font-each-opts [data-v]'), fontKey = fontButton && {naskh:'خط النسخ',sans:'الخط الحديث',kufi:'الخط الكوفي'}[fontButton.getAttribute('data-v')];
      if (fontKey) { var fontName = dict[fontKey]; return fontName == null ? null : s.replace(/\S[\s\S]*\S|\S/, function () { return fontName; }); }
    }
    if (lang() !== 'ar' && lang() !== 'en') { dynCompact = !!(el && el.closest && el.closest('.j-row__sub')); var dynamic; try { dynamic = trDynamic(t); } finally { dynCompact = false; } if (dynamic != null) return s.replace(/\S[\s\S]*\S|\S/, function () { return dynamic; }); }
     
    if (lang() !== 'en') {
      var clock = /^([0-9٠-٩]{1,2}):([0-9٠-٩]{2})\s*([صم])$/.exec(t);
      if (clock) { var c1 = clockFmt(clock); if (c1) return c1; }
       
      var cm = /([0-9٠-٩]{1,2}):([0-9٠-٩]{2})\s*([صم])(?![ء-ي])/.exec(t), cf = cm && clockFmt(cm);
      if (cf) { var pre = t.slice(0, cm.index), post = t.slice(cm.index + cm[0].length);
        var tp = AR_RE.test(pre) ? (trText(pre, el) || (pre.length <= 24 || /[\u0679-\u06D3]/.test(pre) ? pre : null)) : westDigits(pre), to = AR_RE.test(post) ? (trText(post, el) || (post.length <= 24 || /[\u0679-\u06D3]/.test(post) ? post : null)) : westDigits(post);  
        if (tp != null && to != null) return tp + (pre && /\s$/.test(pre) && !/\s$/.test(tp) ? ' ' : '') + cf + (post && /^\s/.test(post) && !/^\s/.test(to) ? ' ' : '') + to; }
    }
    if (lang() !== 'en' && t.length === 1 && el && el.closest && el.closest('[class*="qibla"],[class*="compass"],[class*="dial"],[id*="qibla"],[id*="compass"]') && COMPASS1[t]) hit = COMPASS1[t];
    if (lang() !== 'en' && lang() !== 'ar' && t === 'غ' && el && el.closest && el.closest('.u-g,[class*="unit"]')) hit = 'g';  
    if (hit == null && t.length === 1) {
      var compass = el && el.closest && el.closest('[class*="qibla"],[class*="compass"],[class*="dial"],[id*="qibla"],[id*="compass"]');
      hit = el && el.closest && el.closest('.u-g,[class*="unit"]') && t === 'غ' ? 'g' : (compass ? COMPASS1 : WEEK1)[t];
      if (hit == null) hit = COMPASS1[t];
    }
    if (hit == null && UNITS[t]) hit = UNITS[t];
    if (hit == null && /[:؟?!.،…]$/.test(t)) { hit = dict[t.slice(0, -1).trim()]; if (hit != null) hit += /[\u0600-\u06ff]/.test(hit) ? t.slice(-1) : t.slice(-1).replace('؟', '?').replace('،', ',');   }
    if (hit != null && lang() === 'fr') hit = String(hit).replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');  
    if (hit != null) return s.replace(/\S[\s\S]*\S|\S/, function () { return hit; });
    if (lang() !== 'ar' && lang() !== 'en') { var hd = /^([0-9٠-٩]{1,2}) (محرم|صفر|ربيع الأول|ربيع الآخر|جمادى الأولى|جمادى الآخرة|رجب|شعبان|رمضان|شوال|ذو القعدة|ذو الحجة) ([0-9٠-٩]{3,4}) هـ$/.exec(t), ho = hd && hijriOther(+westDigits(hd[1]), HM_AR.indexOf(hd[2]) + 1, +westDigits(hd[3])); if (ho) return s.replace(/\S[\s\S]*\S|\S/, function () { return ho; }); }
    if (lang() !== 'ar' && lang() !== 'en') {  
      var rf = /^(.+?)\s*[،,·]\s*(?:الآية|الآيات)\s+([0-9٠-٩]+)(?:\s*[–-]\s*([0-9٠-٩]+))?(?:\s*[،,]\s*([^0-9٠-٩].*))?$/.exec(t), rs = rf && (look(rf[1]) || trRun(rf[1])), rk = rf && (rf[3] ? '{s}، الآيات {a}–{b}' : '{s}، الآية {a}'), rt = rf && rf[4] ? trText(rf[4]) : '';
      if (rs && dict[rk] && rt != null) { var ro = dynamicTemplate(rk, {s:rs, a:dynamicNumber(+westDigits(rf[2])), b:rf[3] ? dynamicNumber(+westDigits(rf[3])) : ''}); if (rt) ro += (/،/.test(dict[rk]) ? '، ' : ', ') + rt; return s.replace(/\S[\s\S]*\S|\S/, function () { return ro; }); }
    }
    if (t.length > 200) return null;
    var src = s.replace(/(^|[\s(])و(?=[0-9٠-٩])/g, '$1و ').replace(/([0-9٠-٩])\s*(م\.ب|ك\.ب|ج\.ب)/g, '$1 $2');
    for (var u in UNITS) if (u.length > 1 && u.indexOf('.') > 0) src = src.split(u).join(UNITS[u]);
    var parts = src.split(PIECE);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i]; if (!p) continue;
      if (!AR_RE.test(p)) { parts[i] = westDigits(p).replace(/،/g, /^(fa|ur|ps|sd|ug|ku)$/.test(lang()) ? '،' : ',')  .replace(/؛/g, ';').replace(/؟/g, '?'); continue; }
      var core = p.trim(), lead = p.slice(0, p.indexOf(core)), tail = p.slice(p.indexOf(core) + core.length);
      if (i > 1 && /^\d+$/.test(parts[i - 1]) && lang() !== 'ar' && lang() !== 'en') { var pw = pluralPiece(+parts[i - 1], core, lead); if (pw != null) { parts[i - 1] = ''; parts[i] = pw + tail; continue; } }
      if (/^[\u0621-\u064a](?:\s+[\u0621-\u064a])*$/.test(core) && !(i > 0 && /[0-9٠-٩]$/.test(parts[i - 1] || ''))) { parts[i] = p; continue; }  
      var e = look(core) || trRun(core) || (UNITS[core] || null);
      if (e == null) return null;
        if (!tail && /\u0640$/.test(core) && !/\s$/.test(e) && /^[0-9\u0660-\u0669]/.test(parts[i + 1] || '')) tail = ' ';
      parts[i] = lead + e + tail;
    }
    return parts.join('').replace(/\s+([,.;:?!])/g, '$1').replace(/\s{2,}/g, ' ');
  }
   
  var skipSeen = null;
  function skipped(el) {
    try {
      if (!el || !el.closest) return false;
      if (!skipSeen) return !!el.closest(SKIP);
      var path = [], e = el, hit = false;
      for (; e && e.nodeType === 1; e = e.parentElement) { var known = skipSeen.get(e); if (known !== undefined) { hit = known; break; } path.push(e); if (e.matches(SKIP)) { hit = true; break; } }
      for (var i = 0; i < path.length; i++) skipSeen.set(path[i], hit);
      return hit;
    } catch (e) { return false; }
  }
  

  var trAttrOut = new WeakMap();
  function trKey(s) { return String(s).replace(/\s+/g, ' ').trim(); }
  function trFromLabel(el, v) { if (lang() === 'en') return false; var k = trKey(v); for (var d = 0; el && el.nodeType === 1 && d < 4; d++, el = el.parentNode) { var m = trAttrOut.get(el); if (m) for (var a in m) if (trKey(m[a]) === k) return true; } return false; }
  function trNode(n) {
    if (n.nodeType === 3) {
      var v = n.nodeValue; if (lang() !== 'en' && translatedNodes.get(n) === v) return; if (!v || !v.trim() || skipped(n.parentNode)) return;
      if (trFromLabel(n.parentNode, v)) { translatedNodes.set(n, v); return; }  
      var kd80 = /[٠-٩]/.test(v) && n.parentNode && n.parentNode.closest && n.parentNode.closest('[data-keep-digits]');
      var out = AR_RE.test(v) ? trText(v, n.parentNode) : (/[٠-٩]/.test(v) && !kd80 ? westDigits(v) : null); if (kd80 && out) out = out.replace(/[0-9]/g, function (c) { return DIGITS.charAt(+c); });  
      if (out != null && out !== v) { if (lang() !== 'en') translatedNodes.set(n, out); n.nodeValue = out;  var pe = n.parentNode; if (pe && pe.nodeType === 1 && pe.getAttribute('dir') === 'rtl' && /^ar/.test(pe.getAttribute('lang') || '') && !AR_RE.test(pe.textContent)) { pe.setAttribute('dir', 'auto'); pe.removeAttribute('lang'); }   }
    } else if (n.nodeType === 1) {
      if (skipped(n) && !(/^(TEXTAREA|INPUT)$/.test(n.tagName) && !skipped(n.parentNode))) return;  
      for (var i = 0; i < ATTRS.length; i++) {
        var a = n.getAttribute(ATTRS[i]); if (!a || !AR_RE.test(a)) continue;
        var am = trAttrOut.get(n); if (am && am[ATTRS[i]] === a) continue;  
        var o = trText(a); if (o != null && o !== a) { n.setAttribute(ATTRS[i], o); if (lang() !== 'en') { if (!am) trAttrOut.set(n, am = {}); am[ATTRS[i]] = o; } }
      }
      if (n.tagName === 'INPUT' && /^(button|submit)$/i.test(n.type) && AR_RE.test(n.value)) { var vm = trAttrOut.get(n); if (!(vm && vm.value === n.value)) { var ov = trText(n.value); if (ov != null) { n.value = ov; if (lang() !== 'en') { if (!vm) trAttrOut.set(n, vm = {}); vm.value = ov; } } } }
    }
  }
   
  var walkJobs = [], walkTimer = null, walkPending = [new WeakSet(), new WeakSet()];
  function scheduleWalk() { if (walkTimer == null && walkJobs.length) walkTimer = setTimeout(function () { pumpWalk(0); }, 0); }
  function queueWalk(node, mode) {
    if (!node || (node.nodeType !== 1 && node.nodeType !== 3 && node.nodeType !== 9 && node.nodeType !== 11) || walkPending[mode].has(node)) return;
    if (mode === 0 && node.nodeType === 1 && skipped(node) && !(/^(TEXTAREA|INPUT)$/.test(node.tagName) && !skipped(node.parentNode))) return;  
    walkPending[mode].add(node); walkJobs.push({ node: node, mode: mode, walker: null, first: true }); scheduleWalk();
  }
     
  function pumpWalk(budget) { skipSeen = new Map(); try { walkSlice(budget); } finally { skipSeen = null; } }
  function walkSlice(budget) {
    if (walkTimer != null) { clearTimeout(walkTimer); walkTimer = null; }
    budget = typeof budget === 'number' && budget > 0 ? budget : 0;
    var start = Date.now(), count = 0;
    while (walkJobs.length && (budget || count < 96) && Date.now() - start < (budget || 4)) {
      var job = walkJobs[0];
      if (job.mode === 0 && !dictReady) return;  
      var node;
      if (job.first) {
        job.first = false; node = job.node;
        if (node.nodeType !== 3) job.walker = root.document.createTreeWalker(node, 5, { acceptNode: function (n) {
          if (n.nodeType !== 1) return 1;
          return n.matches && n.matches(job.mode === 0 ? SKIP : DIGIT_SKIP) && !(job.mode === 0 && /^(TEXTAREA|INPUT)$/.test(n.tagName)) ? 2 : 1;  
        } });
      } else node = job.walker && job.walker.nextNode();
      if (!node) { walkPending[job.mode].delete(job.node); walkJobs.shift(); continue; }
      count++; if (job.mode === 0) trNode(node); else digitNode(node);
    }
    scheduleWalk();
  }
  function trTree(rootNode) { queueWalk(rootNode, 0); }
  function trTitle() {
     
     
    var d = root.document; if (d.title && d.title !== trTitle.t && AR_RE.test(d.title)) { var o = trText(d.title); if (o != null && o !== d.title) d.title = o; trTitle.t = d.title; }
    var m = d.querySelector('meta[name="description"]'); if (m && m.content !== trTitle.m && AR_RE.test(m.content)) { var om = trText(m.content); if (om != null && om !== m.content) m.content = om; trTitle.m = m.content; }
  }
   
   
  function englishIntl() {
    var OrigDTF = Intl.DateTimeFormat;  
    function mapLoc(l) {
      if (Array.isArray(l)) return l.map(mapLoc);
       
      var latn = function (x) { return lang() !== 'ar' && lang() !== 'en' && /^(bn|fa|ckb|ku|pa|ps|sd)(\b|-|_|$)/i.test(x) && !/-nu-/i.test(x) ? x + (/-u-/i.test(x) ? '-nu-latn' : '-u-nu-latn') : x; };
      if (typeof l !== 'string') return l;
      if (!/^ar(\b|-|_)/i.test(l)) return latn(l);
      if (lang() === 'en') return l.replace(/^ar(-[A-Za-z]{2})?/i, 'en').replace(/nu-arab/g, 'nu-latn');
       
      var greg = function (x) { return /-ca-/i.test(x) || !/^(fa|th)(\b|-|_|$)/i.test(x) ? x : x + (/-u-/i.test(x) ? '-ca-gregory' : '-u-ca-gregory'); };
      if (lang() !== 'ar') return latn(greg(l.replace(/^ar(-[A-Za-z]{2})?/i, (lang() === 'ku' ? 'ckb' : lang() === 'pa' ? 'pa-Arab' : lang())).replace(/nu-arab/g, 'nu-latn')));
       
      l = l.replace(/nu-arab/g, 'nu-latn');
      return /-u-.*nu-/.test(l) ? l : (/-u-/.test(l) ? l + '-nu-latn' : l + '-u-nu-latn');
    }
    

    var HM_EN = ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah'];
    function hijriEn(Orig, l, o) {
      var l0 = Array.isArray(l) ? l[0] : l;
      if (typeof l0 !== 'string' || !/^en\b/i.test(l0) || !/ca-islamic/i.test(l0) || !o || !/^(long|short)$/.test(o.month)) return null;
      try {
        var num = new Orig(l, { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: o.timeZone });
        var wd = o.weekday ? new Orig(l, { weekday: o.weekday, timeZone: o.timeZone }) : null;
        var f = new Orig(l, o);
        var parts = function (d) {
          var p = {}; num.formatToParts(d == null ? new Date() : d).forEach(function (x) { p[x.type] = x.value; });
          var m = parseInt(String(p.month).replace(/\D/g, ''), 10), out = [];
          var push = function (t, v) { if (out.length) out.push({ type: 'literal', value: out[out.length - 1].type === 'weekday' ? ', ' : ' ' }); out.push({ type: t, value: v }); };
          if (wd) push('weekday', wd.format(d == null ? new Date() : d));
          if (o.day) push('day', String(p.day).replace(/\D/g, ''));
          push('month', HM_EN[m - 1] || p.month);
          if (o.year) { push('year', String(p.year).replace(/\D/g, '')); out.push({ type: 'literal', value: ' ' }); out.push({ type: 'era', value: 'AH' }); }
          return out;
        };
        Object.defineProperty(f, 'formatToParts', { value: parts, configurable: true });
        Object.defineProperty(f, 'format', { value: function (d) { return parts(d).map(function (x) { return x.value; }).join(''); }, configurable: true });
        return f;
      } catch (e) { return null; }
    }
    

    var GM_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], GW_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    var WD_EN = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }, noNames = {};
    function dictDates(Orig, l, o) {
      var L = lang(), l0 = Array.isArray(l) ? l[0] : l;
      if (L === 'ar' || L === 'en' || !o || typeof l0 !== 'string' || /ca-/i.test(l0) || (o.calendar && o.calendar !== 'gregory') || o.dateStyle || o.timeStyle || o.hour || o.minute || o.era) return null;
      var wm = /^(long|short)$/.test(o.month), ww = /^(long|short)$/.test(o.weekday);
      if (!wm && !ww) return null;
      var base = l0.split('-u-')[0];
      if (!(base in noNames)) try { noNames[base] = !Orig.supportedLocalesOf([base]).length || /(^|\s)M\d/.test(new Orig(base, { month: 'long' }).format(new Date(2026, 11, 4))); } catch (_) { noNames[base] = false; }
      if (!noNames[base]) return null;
      try {
        var num = new Orig('en-u-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', weekday: 'short', timeZone: o.timeZone });
        var f = new Orig(l, o), sep = ['ps', 'sd', 'ug', 'ku', 'fa', 'ur'].indexOf(L) >= 0 ? '، ' : ', ';
        var nm = function (a) { return dict && dict[a] ? dict[a] : a; };
        var parts = function (d) {
          var p = {}; num.formatToParts(d == null ? new Date() : d).forEach(function (x) { p[x.type] = x.value; });
          var out = [], push = function (t, v) { if (out.length) out.push({ type: 'literal', value: out[out.length - 1].type === 'weekday' ? sep : ' ' }); out.push({ type: t, value: v }); };
          if (o.weekday) push('weekday', ww ? nm(GW_AR[WD_EN[p.weekday]]) : p.weekday);
          if (o.day) push('day', p.day);
          if (o.month) push('month', wm ? nm(GM_AR[+p.month - 1]) : p.month);
          if (o.year) push('year', p.year);
          return out;
        };
        Object.defineProperty(f, 'formatToParts', { value: parts, configurable: true });
        Object.defineProperty(f, 'format', { value: function (d) { return parts(d).map(function (x) { return x.value; }).join(''); }, configurable: true });
        return f;
      } catch (e) { return null; }
    }
    function wrapCtor(name) {
      var Orig = Intl[name]; if (!Orig) return;
      var W = function (l, o) { var ml = mapLoc(l); return (name === 'DateTimeFormat' && (hijriEn(Orig, ml, o) || dictDates(Orig, ml, o))) || new Orig(ml, o); };  
      W.prototype = Orig.prototype; W.supportedLocalesOf = Orig.supportedLocalesOf;
      try { Intl[name] = W; } catch (e) {}
    }
    ['DateTimeFormat', 'NumberFormat', 'RelativeTimeFormat', 'PluralRules', 'ListFormat'].forEach(wrapCtor);
    function wrapMethod(proto, m) {
      var orig = proto[m]; if (!orig) return;
      proto[m] = function (l, o) { var ml = mapLoc(l), f = m === 'toLocaleDateString' && Intl.DateTimeFormat.prototype && dictDates(OrigDTF, ml, o); return f ? f.format(this) : orig.call(this, ml, o); };
    }
    wrapMethod(Date.prototype, 'toLocaleDateString'); wrapMethod(Date.prototype, 'toLocaleTimeString');
    wrapMethod(Date.prototype, 'toLocaleString'); wrapMethod(Number.prototype, 'toLocaleString');
  }
   
   
  var DIGIT_SKIP = 'script,style,textarea,[data-keep-digits]';
  function arDigits(v) { return westDigits(v).replace(/→/g, '←'); }
    var MER = /\b[AP]M\b/;
  function arMer(v) { return v.replace(/(\d)\s?AM\b/g, '$1 ص').replace(/(\d)\s?PM\b/g, '$1 م').replace(/^(\s*)AM(\s*)$/, '$1ص$2').replace(/^(\s*)PM(\s*)$/, '$1م$2'); }
  function arText(v) { var o = /[٠-٩٫٬٪]/.test(v) ? arDigits(v) : v; return MER.test(o) ? arMer(o) : o; }
  function digitNode(n) {
    if (n.nodeType === 3) { var v = n.nodeValue; if (v && (/[٠-٩٫٬٪]/.test(v) || MER.test(v)) && !(n.parentNode && n.parentNode.closest && n.parentNode.closest(DIGIT_SKIP))) { var ov = arText(v); if (ov !== v) n.nodeValue = ov; } }
    else if (n.nodeType === 1) { for (var i = 0; i < ATTRS.length; i++) { var a = n.getAttribute(ATTRS[i]); if (a && (/[٠-٩]/.test(a) || MER.test(a))) { var oa = arText(a); if (oa !== a) n.setAttribute(ATTRS[i], oa); } } }
  }
  function digitTree(r) { queueWalk(r, 1); }
  function startDigits() {
    var d = root.document;
    var run = function () {
      if (!root.MutationObserver) return;
      new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          var m = muts[i];
          if (m.type === 'childList') { for (var j = 0; j < m.addedNodes.length; j++) digitTree(m.addedNodes[j]); }
          else digitNode(m.target);
        }
        pumpWalk(24);
      }).observe(d.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    };
    run();
    var first = function () { digitTree(d.body); pumpWalk(120); if (/[٠-٩]/.test(d.title)) d.title = arDigits(d.title); };
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', first); else first();
  }
  function startI18n() {
    var d = root.document; if (!d) return;
    var el = d.documentElement;
    var unwait = function () { el.removeAttribute('data-i18n-wait'); };  
    englishIntl();
    if (lang() === 'ar') { unwait(); el.setAttribute('lang', 'ar'); el.setAttribute('dir', 'rtl'); startDigits(); return; }
    el.setAttribute('lang', lang()); el.setAttribute('dir', ['ur','fa','ps','ku','sd','ug','pa'].indexOf(lang()) >= 0 ? 'rtl' : 'ltr');
    if (lang() !== 'en') { var localizedStyle = d.createElement('link'); localizedStyle.rel = 'stylesheet'; localizedStyle.href = '/islam/i18n/ui-layout.css?v=9276e6e062d3'; (d.head || el).appendChild(localizedStyle); }
     
    if (!readRaw()) { var s0 = store(); if (s0) { try { s0.setItem(KEY, JSON.stringify(cache)); if (cache.content.tr) { s0.setItem('jawna.content.tr', cache.content.tr); s0.setItem('jawna.content.tr.auto', '1'); } } catch (e) {} } }  
    loadDict();
    var st = d.createElement('style');
    st.textContent = RTL_CONTENT + '{direction:rtl;unicode-bidi:isolate}';
    (d.head || el).appendChild(st);
    var watch = function () {
      if (!observer && root.MutationObserver) {
        observer = new MutationObserver(function (muts) {
          for (var i = 0; i < muts.length; i++) {
            var m = muts[i];
            if (m.type === 'childList') { for (var j = 0; j < m.addedNodes.length; j++) { var an = m.addedNodes[j]; trTree(an); if (an.nodeType === 1 && lang() !== 'ar' && lang() !== 'en' && (an.matches(FIT_SEL) || an.querySelector(FIT_SEL))) fitSoon(); } }  
            else if (m.type === 'characterData') { if (AR_RE.test(m.target.nodeValue || '') || /[٠-٩]/.test(m.target.nodeValue || '')) trTree(m.target); }
            else if (m.type === 'attributes') { var v = m.target.getAttribute(m.attributeName); if (v && AR_RE.test(v)) trTree(m.target); }
          }
          if (dictReady && d.title && AR_RE.test(d.title)) trTitle();
          if (dictReady) pumpWalk(d.readyState === 'complete' ? 24 : 80);
        });
        observer.observe(d.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
      }
    };
    function translateAriaLabels() {
      if (!dictReady) return;
      d.querySelectorAll('[data-i18n-aria]').forEach(function (node) {
        var translated = t(node.getAttribute('data-i18n-aria'));
        if (node.getAttribute('aria-label') !== translated) node.setAttribute('aria-label', translated);
      });
    }
    root.addEventListener('jawna:i18n-ready', translateAriaLabels);
     
    var fitCv = null, fitT = 0, FIT_SEL = '.j-seg>button,.j-seg>a,.p-switch>a,.alarm-tabs>button,.h-tabs>button,.h-seg>button,.z-hero__actions>.z-act'  ;
    function fitTabs() {
      if (lang() === 'ar' || lang() === 'en') return;
      try { fitCv = fitCv || d.createElement('canvas').getContext('2d'); } catch (e) { return; }
      d.querySelectorAll(FIT_SEL).forEach(function (b) {
        b.style.fontSize = ''; var cs = getComputedStyle(b), w = b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); if (!(w > 0)) return;
        var fs = parseFloat(cs.fontSize), wide = 0; fitCv.font = cs.fontWeight + ' ' + fs + 'px ' + cs.fontFamily;
        (/^(nowrap|pre)$/.test(cs.whiteSpace) ? [String(b.textContent || '').trim().replace(/\s+/g, ' ')] : String(b.textContent || '').trim().split(/\s+/)).forEach(function (x) { if (x) wide = Math.max(wide, fitCv.measureText(x).width); });  
        wide *= 1.05;  
        if (wide > w + 0.5) b.style.fontSize = Math.max(fs * (d.documentElement.hasAttribute('data-text-large') ? 0.56 : 0.72)  , Math.floor(fs * w / wide * 4) / 4) + 'px';
      });
    }
    function fitSoon() { clearTimeout(fitT); fitT = setTimeout(fitTabs, 120); }
    root.addEventListener('jawna:i18n-ready', fitSoon); root.addEventListener('resize', fitSoon); root.addEventListener('load', function () { fitSoon(); setTimeout(fitTabs, 1500); });
    var run = function () {
      translateAriaLabels();
      trTree(d.body); if (dictReady) { pumpWalk(150); unwait(); }
      whenI18nReady().then(function (ready) { if (ready) { trTitle(); trTree(d.body); } unwait(); });
      watch();
    };
    if (dictReady) watch();
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', run); else run();
    root.addEventListener('online', function () { whenI18nReady().then(function (ready) { if (ready) { trTitle(); trTree(d.body); } }); });
  }
   
  function dictHit(labels, k) {
    if (Object.prototype.hasOwnProperty.call(labels, k)) return labels[k];
    if (/[:؟?!.،…]$/.test(k)) {
      var b = k.slice(0, -1).trim();
      if (Object.prototype.hasOwnProperty.call(labels, b)) {
        var v = labels[b];
        return v + (/[؀-ۿ]/.test(v) ? k.slice(-1) : k.slice(-1).replace('؟', '?').replace('،', ','));
      }
    }
    return null;
  }
  function exactInterfaceLabel(source) {
    if (lang() === 'ar') return source;
    var h = dictHit(loadDict(), source);
    return h != null ? h : source;
  }
  function t(s) { if (lang() === 'ar') return s; dict = loadDict(); var o = trText(String(s)); return o == null ? s : o; }
   
  var SAME_SCRIPT = { ur: 1, fa: 1, ps: 1, ku: 1, sd: 1, ug: 1, pa: 1 };
  function known(s) { var l = lang(); if (l === 'ar') return true; dict = loadDict(); if (!dictReady || !dict) return false; var k = String(s).replace(/\s+/g, ' ').trim(); var h = dictHit(dict, k); if (h == null) return false; return h !== k || !!SAME_SCRIPT[l]; }
   
  function plural(n, base) { try { var l = lang(); if (l === 'ar' || l === 'en') return null; dict = loadDict(); if (!dictReady) return null; var c = 'other'; try { c = new Intl.PluralRules(l === 'ku' ? 'ckb' : l).select(n); } catch (e) {} var k = base + '#' + c, o = trText(k); if (o == null || o === k) { k = base + '#other'; o = trText(k); } return o == null || o === k ? null : String(o).replace('{n}', String(n)); } catch (e) { return null; } }
  startI18n();
  on('ui.lang', function () { try { root.location.reload(); } catch (e) {} });
   
  (function () { var d = root.document, st = null; try { st = root.localStorage.getItem('jawna.onboard'); } catch (e) {}
    if (st === 'qlater' && !/^\/(islam\/)?quran\//.test(root.location.pathname)) return;  
    if (!d || (st !== 'lang' && st !== 'quran' && st !== 'qlater') || root.top !== root || /^\/islam\/(download|widgets)\//.test(root.location.pathname)) return;
    var sc = d.createElement('script'); sc.src = '/islam/ui/jawna-onboard.js?v=c65459bdbd44'; sc.async = true; (d.head || d.documentElement).appendChild(sc); })();

  

  var UAE_OFFICIAL = (function () {
    var R = Math.PI / 180;
    var A = [];
    var P = "";
    var EXC = {};
    var pts = null;
    function points() {
      if (pts) return pts; pts = [];
      for (var i = 0; i + 8 <= P.length; i += 8) pts.push([(parseInt(P.substr(i, 3), 36) + 2200) / 100, (parseInt(P.substr(i + 3, 3), 36) + 5100) / 100, parseInt(P.substr(i + 6, 2), 36)]);
      return pts;
    }
    function jd(y, m, d) { if (m <= 2) { y--; m += 12; } var a = Math.floor(y / 100), b = 2 - a + Math.floor(a / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5; }
    function sun(J) {
      var T = (J - 2451545) / 36525;
      var L0 = (280.46646 + 36000.76983 * T + 0.0003032 * T * T) % 360;
      var M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
      var e = 0.016708634 - 0.000042037 * T;
      var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M * R) + (0.019993 - 0.000101 * T) * Math.sin(2 * M * R) + 0.000289 * Math.sin(3 * M * R);
      var om = 125.04 - 1934.136 * T, lam = L0 + C - 0.00569 - 0.00478 * Math.sin(om * R);
      var eps = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60 + 0.00256 * Math.cos(om * R);
      var dec = Math.asin(Math.sin(eps * R) * Math.sin(lam * R)) / R, yv = Math.pow(Math.tan(eps * R / 2), 2);
      var eot = 4 / R * (yv * Math.sin(2 * L0 * R) - 2 * e * Math.sin(M * R) + 4 * e * yv * Math.sin(M * R) * Math.cos(2 * L0 * R) - 0.5 * yv * yv * Math.sin(4 * L0 * R) - 1.25 * e * e * Math.sin(2 * M * R));
      return { dec: dec, eot: eot };
    }
     
    function raw(y, m, d, lat, lon, a, f) {
      var J0 = jd(y, m, d), tz = 4;
      function at(t) { return sun(J0 + (t / 60 - tz) / 24); }
      var noon = 720; for (var i = 0; i < 3; i++) noon = 720 - 4 * lon - at(noon).eot + tz * 60;
      function ev(alt, dir) {
        var t = noon + dir * 360;
        for (var k = 0; k < 4; k++) {
          var s = at(t), tr = 720 - 4 * lon - s.eot + tz * 60;
          var c = (Math.sin(alt * R) - Math.sin(lat * R) * Math.sin(s.dec * R)) / (Math.cos(lat * R) * Math.cos(s.dec * R));
          if (c < -1 || c > 1) return NaN;
          t = tr + dir * Math.acos(c) / R * 4;
        }
        return t;
      }
      var sa = at(noon + 200), asrAlt = Math.atan(1 / (f + Math.tan(Math.abs(lat - sa.dec) * R))) / R;
      return [ev(-a[3], -1), ev(-a[5], -1), noon, ev(asrAlt, 1), ev(-a[9], 1), ev(-a[11], 1)];
    }
    function doy(y, m, d) { return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 864e5); }
    var excCache = {}, DV = { '+': 1, '-': -1, '>': 2, '<': -2, '}': 3, '{': -3 };
    

    var NEWS = null;
    function news(j) {
      if (!j || j.v !== 1 || !j.years || typeof j.years !== 'object') return false;
      NEWS = j.years; excCache = {}; return true;
    }
    function exc(y, ai) {
      var k = y + ':' + ai; if (k in excCache) return excCache[k];
      var s = EXC[y] && EXC[y][ai], o = null;
      if (s) { o = {}; s.split(';').forEach(function (g, p) { for (var i = 0; i + 3 <= g.length; i += 3) o[parseInt(g.substr(i, 2), 36) * 10 + p] = DV[g.charAt(i + 2)] || 0; }); }
      var late = NEWS && NEWS[y] && NEWS[y][A[ai][0]];
      if (late) { o = o || {}; Object.keys(late).forEach(function (q) { o[q] = (o[q] || 0) + late[q]; }); }
      return (excCache[k] = o);
    }
    function km(a, b, c, e) { var x = (e - b) * R * Math.cos((a + c) / 2 * R), y = (c - a) * R; return Math.sqrt(x * x + y * y) * 6371; }
    function area(lat, lon) {
      if (!(lat > 22.4 && lat < 26.4 && lon > 51.3 && lon < 56.6) || !A.length) return -1;
      var p = points(), best = -1, bd = 30;
      for (var i = 0; i < p.length; i++) { var k = km(lat, lon, p[i][0], p[i][1]); if (k < bd && (k < 2 || A[p[i][2]][0] !== 52)) {   bd = k; best = p[i][2]; } }
      return best;
    }
    function times(lat, lon, y, m, d, hanafi) { var ai = area(lat, lon); return ai < 0 ? null : timesArea(ai, y, m, d, hanafi); }
    function timesArea(ai, y, m, d, hanafi) {
      var a = A[ai], r = raw(y, m, d, a[1], a[2], a, hanafi ? 2 : 1), off = [a[4], a[6], a[7], a[8], a[10], a[12]], x = exc(y, ai), dd = doy(y, m, d), out = [];
      for (var p = 0; p < 6; p++) { var v = Math.round(r[p] + off[p]); if (x && x[dd * 10 + p] && !(hanafi && p === 3)) v += x[dd * 10 + p]; out.push(v); }
      return isFinite(out[0] + out[5]) ? out : null;
    }
    function widgetArea(pl, hanafi, at) {
      var index = at == null ? area(pl.lat, pl.lon) : at; if (index < 0) return null;
      var a = A[index], years = {};
      Object.keys(EXC).concat(Object.keys(NEWS || {}).filter(function (year) { return !EXC[year]; })).forEach(function (year) {
        var row = exc(year, index) || {}, edits = {};
        Object.keys(row).forEach(function (key) { if (!hanafi || Number(key) % 10 !== 3) edits[key] = row[key]; });
        years[year] = edits;
      });
      return {v:1,zone:'Asia/Dubai',lat:a[1],lon:a[2],params:[a[3],a[4],a[5],a[6],a[7],hanafi ? 2 : 1,a[8],a[9],a[10],0,a[11],a[12],0],
        ranges:null,offsets:{},ramadan:[],years:years};
    }
    return { news: news, widgetArea:widgetArea, index: area, times: times, timesArea: timesArea, area: function (lat, lon) { var i = area(lat, lon); return i < 0 ? null : A[i][0]; }, raw: raw, _areas: A };
  })();
   
   
  var UAE_TIMETABLE = (function () {
    var data = {"v":1,"acquired":"","cities":[],"nt":0}, decoded = {};
    function distance(a, b, c, e) { var r = Math.PI / 180, x = (e - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return Math.sqrt(x*x+y*y)*6371; }
    function city(pl) {
      var id = String(pl.id || '').replace(/^uae-/, '');
      for (var i = 0; i < data.cities.length; i++) if (String(data.cities[i][0]) === id) return data.cities[i];
      if (!(pl.lat > 22.4 && pl.lat < 26.4 && pl.lon > 51.3 && pl.lon < 56.6)) return null;
      var best = null, limit = 30;
      for (var j = 0; j < data.cities.length; j++) { var c = data.cities[j], km = distance(pl.lat, pl.lon, c[3], c[4]); if (km < limit) { limit = km; best = c; } }
      return best;
    }
    

    var TT_URL = '/islam/ui/uae-timetable-v1.json?v=848abf88a8bd', TT_KEY = 'fawz.uaett', all = null, kept = null, loading = null;  
    function keptTables() {
      if (kept) return kept;
      try { kept = JSON.parse(root.localStorage.getItem(TT_KEY) || '{}') || {}; } catch (_) { kept = {}; }
      return kept;
    }
    function keep(index, s) {
      var k = keptTables(); if (k[index] === s) return;
      if (Object.keys(k).length >= 30) kept = k = {};
      k[index] = s; try { root.localStorage.setItem(TT_KEY, JSON.stringify(k)); } catch (_) {}
    }
    function load() {
      if (loading || !root.fetch) return;
      loading = root.fetch(TT_URL).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
        if (!j || j.v !== 1 || !Array.isArray(j.tables) || j.tables.length !== data.nt) throw 0;
        all = j.tables;
        try { var c = timetableCity(place()); if (c) c[8].forEach(function (r) { if (r != null) table(r); }); } catch (_) {}
        try { emit(cache, ['prayer.table']); } catch (_) {}
        try { root.dispatchEvent(new CustomEvent('jawna-prayer-table', { detail: 'ae' })); } catch (_) {}
      }).catch(function () { setTimeout(function () { loading = null; }, 60000); });
    }
    function table(index) {
      if (all) { if (all[index]) keep(index, all[index]); return all[index] || null; }
      var s = keptTables()[index];
      if (typeof s === 'string' && s.length > 18) return s;
      load(); return null;
    }
    function ready(c) { return !!c && c[8].every(function (r) { return r == null || !!table(r); }); }
    function unpack(index) {
      if (decoded[index]) return decoded[index];
      var s = table(index), last = [], out = [], at = 18;
      if (!s) return null;
      for (var i = 0; i < 6; i++) last.push(parseInt(s.slice(i*3,i*3+3),36));
      out.push(last);
      while (at < s.length) { var row = []; for (var k = 0; k < 6; k++) { if (s[at] === '~') { row.push(parseInt(s.slice(at+1,at+4),36)); at += 4; } else { row.push(last[k]+s.charCodeAt(at)-64); at++; } } out.push(row); last = row; }
      decoded[index] = out; return out;
    }
    function times(c, year, month, day) {
      if (!c || month < 1 || month > 12 || day < 1 || day > 31) return null;
      var y = year, span = c[6]-c[5];
      if (c[7] === 3) y = c[5];
      else if (c[7] === 2) y = c[5]+((y-c[5])%span+span)%span;
      else if (y >= c[6]) y = c[6]-1;
      var ref = c[8][y-c[5]];
      var t = ref == null ? null : unpack(ref), row = t && t[(month-1)*31+day-1];
      return row ? row.slice() : null;
    }
    return { city: city, times: times, ready: ready, cities: data.cities, acquired: data.acquired };
  })();
  function timetableCity(pl) {
    var saved = place();
    if (!pl.id && saved.id && Number(saved.lat) === Number(pl.lat) && Number(saved.lon) === Number(pl.lon)) pl = saved;
    return UAE_TIMETABLE.city(pl);
  }
  function timetableInfo(pl) {
    var c = timetableCity(pl || place());
    return c ? { id: c[0], name: c[1], nameEn: c[2], lat: c[3], lon: c[4], acquired: UAE_TIMETABLE.acquired } : null;
  }

  

  var UAE_CITY_AREA = {129:75,596:75,799:75,199:67,468:71,504:69,725:73,382:61,234:54,807:70};
  function uaeAreaIndex(pl, city) {
    var id = city && UAE_CITY_AREA[city[0]];
    if (id) for (var i = 0; i < UAE_OFFICIAL._areas.length; i++) if (UAE_OFFICIAL._areas[i][0] === id) return i;
    var at = UAE_OFFICIAL.index(pl.lat, pl.lon);
    return at < 0 && city ? UAE_OFFICIAL.index(city[3], city[4]) : at;
  }
  var AWQAF_KEY = 'fawz.awqaf', AWQAF_URL = '/islam/ui/awqaf-times.json', awqafAsked = false;
  try { UAE_OFFICIAL.news((JSON.parse(root.localStorage.getItem(AWQAF_KEY) || 'null') || {}).j); } catch (_) {}
  function awqafNews() {  
    if (awqafAsked || !root.fetch || !root.setTimeout) return; awqafAsked = true;
    var kept = null; try { kept = JSON.parse(root.localStorage.getItem(AWQAF_KEY) || 'null'); } catch (_) {}
    if (kept && Date.now() - kept.at < 6048e5 && kept.at <= Date.now()) return;
    root.setTimeout(function () {
      root.fetch(AWQAF_URL).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
        var was = JSON.stringify(kept && kept.j && kept.j.years || {});
        if (!UAE_OFFICIAL.news(j)) return;
        try { root.localStorage.setItem(AWQAF_KEY, JSON.stringify({ at: Date.now(), j: j })); } catch (_) {}
        if (JSON.stringify(j.years) === was) return;
        try { emit(cache, ['prayer.table']); } catch (_) {}
        try { root.dispatchEvent(new CustomEvent('jawna-prayer-table', { detail: 'ae' })); } catch (_) {}
      }).catch(function () {});
    }, 6000);
  }
  function uaeTimes(pl, noon, pr) {
    awqafNews();
    pr = pr || cache.prayer;
    var y = noon.getFullYear(), m = noon.getMonth() + 1, dd = noon.getDate(), city = timetableCity(pl), at = uaeAreaIndex(pl, city);
    var r = at < 0 ? null : UAE_OFFICIAL.timesArea(at, y, m, dd, !city && pr.madhab === 'hanafi'); if (r) city = null; else r = city ? UAE_TIMETABLE.times(city, y, m, dd) : null;
    if (!r) return null;
    var o = { date: noon, coordinates: { latitude: pl.lat, longitude: pl.lon }, official: 'UAE', timetableCity: city ? city[0] : null, timetableDate: city ? UAE_TIMETABLE.acquired : null };
    PRAYERS.forEach(function (k, i) { o[k] = new Date(Date.UTC(y, m - 1, dd, 0, r[i] + (pr.adjust[k] || 0) - 240)); });
    return o;
  }

   
  var R = Math.PI / 180;
  function jd(y, m, d) { if (m <= 2) { y--; m += 12; } var a = Math.floor(y / 100), b = 2 - a + Math.floor(a / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5; }
  function sun(J) {
    var T = (J - 2451545) / 36525;
    var L0 = (280.46646 + 36000.76983 * T + 0.0003032 * T * T) % 360;
    var M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    var e = 0.016708634 - 0.000042037 * T;
    var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M * R) + (0.019993 - 0.000101 * T) * Math.sin(2 * M * R) + 0.000289 * Math.sin(3 * M * R);
    var om = 125.04 - 1934.136 * T, lam = L0 + C - 0.00569 - 0.00478 * Math.sin(om * R);
    var eps = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60 + 0.00256 * Math.cos(om * R);
    var dec = Math.asin(Math.sin(eps * R) * Math.sin(lam * R)) / R, yv = Math.pow(Math.tan(eps * R / 2), 2);
    var eot = 4 / R * (yv * Math.sin(2 * L0 * R) - 2 * e * Math.sin(M * R) + 4 * e * yv * Math.sin(M * R) * Math.cos(2 * L0 * R) - 0.5 * yv * yv * Math.sin(4 * L0 * R) - 1.25 * e * e * Math.sin(2 * M * R));
    return { dec: dec, eot: eot };
  }
   
  function raw(y, m, d, lat, lon, a, f, tz) {
    var J0 = jd(y, m, d);
    function at(t) { return sun(J0 + (t / 60 - tz) / 24); }
    var noon = 720; for (var i = 0; i < 3; i++) noon = 720 - 4 * lon - at(noon).eot + tz * 60;
    function ev(alt, dir) {
      var t = noon + dir * 360;
      for (var k = 0; k < 4; k++) {
        var s = at(t), tr = 720 - 4 * lon - s.eot + tz * 60;
        var c = (Math.sin(alt * R) - Math.sin(lat * R) * Math.sin(s.dec * R)) / (Math.cos(lat * R) * Math.cos(s.dec * R));
        if (c < -1 || c > 1) return NaN;
        t = tr + dir * Math.acos(c) / R * 4;
      }
      return t;
    }
    var sa = at(noon + 200), asrAlt = Math.atan(1 / (f + Math.tan(Math.abs(lat - sa.dec) * R))) / R;
    return [ev(-a[3], -1), ev(-a[5], -1), noon, ev(asrAlt, 1), ev(-a[9], 1), ev(-a[11], 1)];
  }

   
   
  function predict(date, lat, lon, p, tz, ramadan) {
    const [y,m,d] = date.split('-').map(Number);
    const a=[0,lat,lon,p[0],p[1],p[2],p[3],p[4],p[6],p[7],p[8],p[10],p[11]];
    const r=raw(y,m,d,lat,lon,a,p[5],tz);
    if (!Number.isFinite(r[0])) r[0]=r[1]-(1440-r[4]+r[1])*p[0]/60;
    if (!Number.isFinite(r[5])) r[5]=r[4]+(1440-r[4]+r[1])*p[10]/60;
    const off=[p[1],p[3],p[4],p[6],p[8],p[11]];
    const result=r.map((x,i)=>Math.round(x+off[i]));
    if(p[9]===1) result[5]=Math.round(r[4]+p[8]+(ramadan && p[12] ? p[12]:p[10])+p[11]);
    return result.map(x=>((x%1440)+1440)%1440);
  }
  const deltas={'+':1,'-':-1,'>':2,'<':-2,'}':3,'{':-3};
  function unpack(s) {
    const out={};
    s.split(';').forEach((g,p)=>{
      if(g[0]==='@'){
        const alphabet='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';let i=1,day=0;
        function uint(){let n=0,shift=0,b;do{b=alphabet.indexOf(g[i++]);if(b<0||shift>25)throw Error('Invalid EXC varint');n+=(b&31)*2**shift;shift+=5;}while(b&32);return n;}
        while(i<g.length){const count=uint(),z=uint(),v=z&1?-(z+1)/2:z/2;if(count<1||day+count>366)throw Error('Invalid EXC run');for(let k=0;k<count;k++,day++)if(v)out[day*10+p]=v;}
        return;
      }
      const gapEncoded=g[0]==='^';let last=-1;
      for(let i=gapEncoded?1:0;i<g.length;){
        let day;
        if(gapEncoded){let gap;if(g[i]==='~'){const end=g.indexOf(',',i+1);if(end<0)throw Error('Invalid gap');gap=parseInt(g.slice(i+1,end),36);i=end+1;}else gap=parseInt(g[i++],36);day=last+gap+1;last=day;}
        else {day=parseInt(g.slice(i,i+2),36);i+=2;}
        const c=g[i++];
        if(c==='~'||c==='!'){const end=g.indexOf(',',i);if(end<0)throw Error('Invalid EXC');const n=parseInt(g.slice(i,end),36);i=end+1;out[day*10+p]=c==='!'?{absolute:n}:n;}
        else {if(!(c in deltas))throw Error('Invalid delta');out[day*10+p]=deltas[c];}
      }
    });
    return out;
  }

   
   
  function officialDay(date) {
    return Math.round((Date.parse(date) - Date.parse(date.slice(0, 4) + '-01-01')) / 86400000);
  }

  var officialOffsets = new Map(), officialZoneFormats = new Map(), officialExceptions = new WeakMap();
  function zoneParts(zone, instant) {
    if (!officialZoneFormats.has(zone)) officialZoneFormats.set(zone, new Intl.DateTimeFormat('en-CA', {
      timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
    }));
    var parts = {};
    officialZoneFormats.get(zone).formatToParts(instant).forEach(function (p) { parts[p.type] = Number(p.value); });
    return parts;
  }
  function tableOffset(selection, date) {
    var year = date.slice(0, 4), profile = selection.offsets[year];
    if (profile) {
      var day = officialDay(date), offset = profile[0][1];
      for (var i = 1; i < profile.length && profile[i][0] <= day; i++) offset = profile[i][1];
      return offset;
    }
    var key = selection.zone + ':' + date;
    if (!officialOffsets.has(key)) {
      var noon = new Date(date + 'T12:00:00Z'), p = zoneParts(selection.zone, noon);
      if (officialOffsets.size >= 1024) officialOffsets.clear();
      officialOffsets.set(key, (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - noon.getTime()) / 3600000);
    }
    return officialOffsets.get(key);
  }

  function tableHas(selection, date) {
    return typeof selection.city[6][date.slice(0, 4)] === 'string'
      && (!selection.ranges || selection.ranges.some(function (r) { return date >= r[0] && date <= r[1]; }));
  }
  

  function carriedCorrection(selection, date) {
    var year = +date.slice(0, 4), years = Object.keys(selection.city[6]).map(Number).sort(function (a, b) { return Math.abs(a - year) - Math.abs(b - year) || b - a; });
    for (var i = 0; i < years.length; i++) {
      var rest = date.slice(4), same = years[i] + (rest === '-02-29' && years[i] % 4 ? '-02-28' : rest);
      if (tableHas(selection, same)) return { year: String(years[i]), day: officialDay(same) };
    }
    return null;
  }
  function tableEdits(city, year) {
    var byYear = officialExceptions.get(city[6]);
    if (!byYear) { byYear = {}; officialExceptions.set(city[6], byYear); }
    return byYear[year] || (byYear[year] = unpack(city[6][year]));
  }
  function carriedMinutes(change) {
    if (typeof change !== 'number') return 0;
    var n = ((change + 720) % 1440 + 1440) % 1440 - 720, size = Math.abs(n);
    return size > 1 && size < 55 ? n : 0;
  }
  function evaluateOfficial(selection, date, exact, offset) {
    var city = selection.city, year = date.slice(0, 4);
    var ramadan = selection.ramadan.some(function (r) { return date >= r[0] && date <= r[1]; });
    var minutes = predict(date, city[3], city[4], city[5], offset, ramadan);
    if (!exact) {
      var near = carriedCorrection(selection, date);
      if (near) {
        var last = tableEdits(city, near.year);
        minutes = minutes.map(function (value, i) { return value + carriedMinutes(last[near.day * 10 + i]); });
      }
    } else {
      var corrections = tableEdits(city, year);
      var day = officialDay(date);
      minutes = minutes.map(function (value, i) {
        var change = corrections[day * 10 + i];
         
        if (i > 0 && i < 5 && Math.abs(typeof change === 'object' ? change.absolute - value : change || 0) >= 45) return value;
        return typeof change === 'object' ? change.absolute : value + (change || 0);
      });
    }
    return minutes;
  }

  var officialFiles = new Map(), officialRequests = new Map(), officialSelections = new Map(), officialAttempts = new Map();
  var OFFICIAL_CACHE = 'fawz-prayer-official-v1';
  var officialClocks = new WeakMap();
  function placeZone(pl) {
    if (pl.tz) return pl.tz;
    if (pl.auto || pl.id === 'here') try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) {}
    return '';
  }
  function officialCountry(pl) {
    if (!pl || pl.isDefault) return '';
    var cc = String(pl.cc || OFFICIAL_TZ[placeZone(pl)] || '').toUpperCase();
    if (cc === 'GB') return Math.abs(pl.lat - 51.529) < 0.55 && Math.abs(Number(pl.lon) + 0.165) < 0.88 ? cc : '';  
    return /^(AT|AZ|BA|BE|BN|DE|FR|ID|KZ|MA|MY|NL|OM|SA|SG|TR)$/.test(cc) ? cc : '';
  }
  function officialKey(pl, cc) {
    return cc + ':' + Number(pl.lat).toFixed(4) + ',' + Number(pl.lon).toFixed(4);
  }
  function nearestOfficial(data, pl) {
    var skip = new Set(data.model.estimatedReferencePoints || []), country = data.model.geographicCountries || {};
    var best = null, limit = Math.sin(60 / (2 * 6371)) ** 2, rad = Math.PI / 180;
    for (var city of data.cities) {
      if (skip.has(city[0]) || (country[city[0]] && country[city[0]] !== data.cc)) continue;
      var distance = Math.sin((city[3] - pl.lat) * rad / 2) ** 2
        + Math.cos(pl.lat * rad) * Math.cos(city[3] * rad) * Math.sin((city[4] - pl.lon) * rad / 2) ** 2;
      if (distance > limit || (best && distance === limit)) continue;
      limit = distance;
      best = city;
    }
    if (!best) return null;
    var zone = Array.isArray(data.tz) ? data.tz[best[7]] : data.tz;
    return {
      city: best, zone: zone, authority: data.authority, sourceUrl: data.sourceUrl, acquired: data.acquired,
      ranges: data.coverage ? data.coverage[best[0]] || [] : null,
      offsets: (data.model.utcOffsets || {})[zone] || {}, ramadan: data.model.ramadan || []
    };
  }
   
  var OFFICIAL_URLS = { om: '/islam/prayer-official/om.json?v=e3f96adcdf5e', gb: '/islam/prayer-official/gb.json?v=3d226de64a07', at: '/islam/prayer-official/at.json?v=8e6976a69586', az: '/islam/prayer-official/az.json?v=4876cd0cb9a0', ba: '/islam/prayer-official/ba.json?v=d95f36e8f614', be: '/islam/prayer-official/be.json?v=8ac2a61eb89f', bn: '/islam/prayer-official/bn.json?v=2789d45f8303', de: '/islam/prayer-official/de.json?v=90b24b49f499', fr: '/islam/prayer-official/fr.json?v=c35d84aecb7f', id: '/islam/prayer-official/id.json?v=88ff1e491bcc', kz: '/islam/prayer-official/kz.json?v=142e2dbc0ad2', ma: '/islam/prayer-official/ma.json?v=704901f531f2', my: '/islam/prayer-official/my.json?v=4db8c2e208b3', nl: '/islam/prayer-official/nl.json?v=4e784a9ef2a6', sa: '/islam/prayer-official/sa.json?v=3810e0892924', sg: '/islam/prayer-official/sg.json?v=35c1e2691e12', tr: '/islam/prayer-official/tr.json?v=f5d09152f921' };
  function fetchOfficial(cc) {
    var low = cc.toLowerCase(), base = '/islam/prayer-official/' + low + '.json', url = OFFICIAL_URLS[low] || base, stamped = url !== base;
    var cache = root.caches ? root.caches.open(OFFICIAL_CACHE).catch(function () { return null; }) : Promise.resolve(null);
    return cache.then(function (copy) {
      function accept(response, remember) {
        if (!response || !response.ok) throw new Error('Prayer table unavailable');
        return response.clone().json().then(function (data) {
          if (data.v !== 1 || data.cc !== cc || !Array.isArray(data.cities) || !data.model || !data.authority) throw new Error('Invalid prayer table');
          if (remember && copy) copy.delete(base, { ignoreSearch: true }).then(function () { return copy.put(url, response); }).catch(function () {});
          officialFiles.set(cc, data);
          return data;
        });
      }
      function fromNet() {
        return root.fetch(url).then(function (response) { return accept(response, true); })
          .catch(function () {
            if (!copy) return null;
            return copy.match(base, { ignoreSearch: true }).then(function (response) { return accept(response, false); });
          }).catch(function () { return null; });
      }
      if (stamped && copy) {
        return copy.match(url).then(function (hit) { return hit ? accept(hit, false).catch(fromNet) : fromNet(); }, fromNet);
      }
      return fromNet();
    });
  }
  function officialSelection(pl) {
    var cc = officialCountry(pl);
    if (!cc || !isFinite(pl.lat) || !isFinite(pl.lon)) return null;
    var key = officialKey(pl, cc), saved = officialSelections.get(key);
     
     
    var storageKey = 'jawna.prayer-official.v1.' + key, storage = store();
    if (!saved) {
      try { saved = JSON.parse(storage && storage.getItem(storageKey)); } catch (_) {}
      if (!saved || !saved.at) saved = { at: 0, selection: null };
      officialSelections.set(key, saved);
    }
    if (officialFiles.has(cc)) {
      if (!saved.resolved) {
        saved = { at: Date.now(), selection: nearestOfficial(officialFiles.get(cc), pl), resolved: true };
        officialSelections.set(key, saved);
        try {
          if (storage && saved.selection) storage.setItem(storageKey, JSON.stringify(saved));
          else if (storage) storage.removeItem(storageKey);
        } catch (_) {}
      }
      return saved.selection;
    }
    var now = Date.now();
    if (root.fetch && !officialRequests.has(cc) && now - saved.at >= 86400000
      && now - (officialAttempts.get(cc) || 0) >= 60000) {
      officialAttempts.set(cc, now);
      officialRequests.set(cc, fetchOfficial(cc).then(function (data) {
        officialRequests.delete(cc);
        if (!data) return;
         
        officialSelections.forEach(function (entry, k) { if (k.indexOf(cc + ':') === 0) entry.resolved = false; });
        var primary = place();
        if (officialCountry(primary) === cc && (cache.prayer.methodAuto || cache.prayer.method === 'Official')) {
          var prev = officialSelections.get(officialKey(primary, cc));
          var next = officialSelection(primary);
          if (JSON.stringify(prev && prev.selection || null) !== JSON.stringify(next)) emit(cache, ['prayer.table']);
        }
        try { root.dispatchEvent(new CustomEvent('jawna-prayer-table', { detail: cc })); } catch (_) {}
      }));
    }
    return saved.selection;
  }
   
   
  var widgetProfiles = new WeakMap();
  function widgetPrayerProfile(pl) {
    pl = pl || place();
    var method = selectedMethod(pl);
    if (method === 'UAE') {
      var uae = timetableCity(pl);
      var uaeAt = uaeAreaIndex(pl, uae);
      if (uaeAt >= 0) return UAE_OFFICIAL.widgetArea(pl, !uae && cache.prayer.madhab === 'hanafi', uaeAt);  
      if (!uae || !UAE_TIMETABLE.ready(uae)) return null;  
      if (widgetProfiles.has(uae)) return widgetProfiles.get(uae);
      var archive = {};
      for (var y=uae[5]; y<uae[6]; y++) {
        var bytes = '';
        for (var m=1; m<=12; m++) for (var d=1; d<=31; d++) {
          var values = UAE_TIMETABLE.times(uae,y,m,d);
          if (!values) break;
          values.forEach(function (n) { bytes += String.fromCharCode(n & 255, n >> 8); });
        }
        if (bytes.length === 4464) archive[y] = btoa(bytes);
      }
      var profile = {v:1,zone:'Asia/Dubai',lat:uae[3],lon:uae[4],params:[],ranges:null,offsets:{},ramadan:[],years:{},
        uae:{first:uae[5],last:uae[6],mode:uae[7],schedules:archive}};
      widgetProfiles.set(uae, profile);
      return profile;
    }
    if (method !== 'Official') return null;
    var selected = withMadhab(officialSelection(pl), cache.prayer.madhab);
    if (!selected) return null;
    if (widgetProfiles.has(selected)) return widgetProfiles.get(selected);
    var city = selected.city, years = {};
    Object.keys(city[6]).forEach(function (year) {
      var values = unpack(city[6][year]), edits = {};
      Object.keys(values).forEach(function (key) {
        var v = values[key];
         
        edits[key] = typeof v === 'object' ? 10000 + v.absolute : v;
      });
      years[year] = edits;
    });
    var record = {v:1, zone:selected.zone, lat:city[3], lon:city[4], params:city[5],
      ranges:selected.ranges, offsets:selected.offsets, ramadan:selected.ramadan, years:years};
    widgetProfiles.set(selected,record);
    return record;
  }
  function civilISO(day) {
    return day.getFullYear() + '-' + pad(day.getMonth() + 1) + '-' + pad(day.getDate());
  }
  

  var hanafiTables = new WeakMap();
  function withMadhab(selection, madhab) {
    if (!selection || madhab !== 'hanafi' || (selection.city[5][5] === 2 && Math.abs(selection.city[5][6]) < 30)) return selection;
    if (!hanafiTables.has(selection)) {
      var city = selection.city.slice(), years = {};
      city[5] = city[5].slice(); city[5][5] = 2; if (Math.abs(city[5][6]) > 30) city[5][6] = 2;  
      Object.keys(city[6]).forEach(function (y) { var g = city[6][y].split(';'); if (g.length > 3) g[3] = ''; years[y] = g.join(';'); });
      city[6] = years; hanafiTables.set(selection, Object.assign({}, selection, {city: city, hanafi: true}));
    }
    return hanafiTables.get(selection);
  }
  function officialTimes(pl, noon, pr) {
    var selection = withMadhab(officialSelection(pl), pr.madhab);
    if (!selection) return null;
    var date = civilISO(noon), offset, minutes;
    try {
      var exact = tableHas(selection, date);
      offset = tableOffset(selection, date);
      minutes = evaluateOfficial(selection, date, exact, offset);
       
      if (exact && minutes[4] < minutes[3]) {
        exact = false;
        minutes = evaluateOfficial(selection, date, false, offset);
      }
      if (!minutes.every(Number.isFinite)) return null;
      var result = {
        date: noon, coordinates: {latitude: pl.lat, longitude: pl.lon},
        official: exact ? 'Official' : null, estimated: !exact, hanafi: !!selection.hanafi,
        authority: selection.authority, sourceUrl: selection.sourceUrl, timetableCity: selection.city[0],
        timetableName: selection.city.slice(1, 3), timetableDate: selection.acquired, timeZone: selection.zone
      };
      PRAYERS.forEach(function (k, i) {
        var minute = minutes[i] + (pr.adjust[k] || 0);
        var nextDay = k === 'isha' && minutes[i] < minutes[4] ? 1440 : 0;
        var instant = new Date(Date.parse(date) + (minute + nextDay - offset * 60) * 60000);
        officialClocks.set(instant, { offset: offset });
        result[k] = instant;
      });
      return result;
    } catch (_) { return null; }
  }

   
  function place() {
    var s = store(), p = null; try { p = s && JSON.parse(s.getItem(PLACE_KEY)); } catch (e) {}
    return p && isFinite(p.lat) && isFinite(p.lon) ? p : { lat: DEFAULT_PLACE.lat, lon: DEFAULT_PLACE.lon, isDefault: true };
  }
   
   
  function prayerDay(now, pl, useTable) {
    pl = pl || place();
    now = now || new Date();
    var deviceDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
    var zone = placeZone(pl), selection = useTable && officialCountry(pl) && officialSelection(pl);
    try {
      if (selection) {
        var date = now.toISOString().slice(0, 10), offset = tableOffset(selection, date);
        var local = new Date(+now + offset * 3600000);
        return new Date(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), 12);
      }
      if (zone) {
        var parts = zoneParts(zone, now);
        return new Date(parts.year, parts.month - 1, parts.day, 12);
      }
    } catch (_) {}
    return deviceDay;
  }
  function selectedMethod(pl, overrides) {
    if (overrides && overrides.method) return overrides.method;
    if (officialCountry(pl) === 'GB') officialSelection(pl);  
    return cache.prayer.methodAuto && !pl.isDefault ? cityMethod(pl) : cache.prayer.method;
  }
  function fallbackMethod(pl) {
    if (!pl.isDefault) return computedMethod(pl);
    var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (_) {}
    return computedMethod({tz: tz});
  }
  function prayerParams(adhan, overrides) {
    adhan = adhan || root.adhan; if (!adhan) return null;
    var pr = Object.assign({}, cache.prayer, overrides);
    var method = pr.method === 'Official' ? fallbackMethod(place()) : pr.method;
    var factory = adhan.CalculationMethod[method] || adhan.CalculationMethod.Dubai;
    var params = factory();
    params.rounding = 'none';
    params.madhab = pr.madhab === 'hanafi' ? adhan.Madhab.Hanafi : adhan.Madhab.Shafi;
    if (pr.highLat !== 'auto' && adhan.HighLatitudeRule) {
      params.highLatitudeRule = { middleofthenight: adhan.HighLatitudeRule.MiddleOfTheNight, seventhofthenight: adhan.HighLatitudeRule.SeventhOfTheNight, twilightangle: adhan.HighLatitudeRule.TwilightAngle }[pr.highLat];
    }
     
    params.adjustments = params.adjustments || {};
    PRAYERS.forEach(function (k) { params.adjustments[k] = (params.adjustments[k] || 0) + (pr.adjust[k] || 0); });
    return params;
  }
  

  var AUTO_FIT = {
    IQ: {fajr: 18, isha: 17, add: {fajr: 0, sunrise: -1, dhuhr: 4.9, asr: 3.1, maghrib: 3, isha: 0}},
    SY: {fajr: 18, isha: 17, add: {fajr: 0, sunrise: 0, dhuhr: 1, asr: 0, maghrib: 2.3, isha: 0}},
    PS: {fajr: 18, isha: 18, add: {fajr: -0.6, sunrise: -2.9, dhuhr: -0.4, asr: -0.4, maghrib: 6.6, isha: -0.2}},
    LY: {fajr: 18, isha: 18, add: {fajr: -2, sunrise: -0.5, dhuhr: 3.5, asr: -0.5, maghrib: 4.2, isha: 1}},
    LB: {fajr: 18, isha: 18, add: {fajr: 0, sunrise: 0, dhuhr: 1.5, asr: 1, maghrib: 5, isha: -1}}
  };
  var FIT_TZ = {'Asia/Baghdad':'IQ', 'Asia/Damascus':'SY', 'Asia/Gaza':'PS', 'Asia/Hebron':'PS', 'Africa/Tripoli':'LY', 'Asia/Beirut':'LB'};
  function autoFit(pl) {
    if (Math.abs(pl.lat - 31.78) < 0.1 && Math.abs(pl.lon - 35.23) < 0.1) return AUTO_FIT.PS;  
    return AUTO_FIT[pl.cc || FIT_TZ[placeZone(pl)]] || null;
  }
  function prayerTimes(adhan, coords, date, overrides) {
    var pl = coords || place(), method = selectedMethod(pl, overrides);
    var d = date || prayerDay(new Date(), pl, method === 'Official');
    var noon = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
    var pr = Object.assign({}, cache.prayer, overrides, {method: method});
    if (method === 'UAE') { var uo = uaeTimes(pl, noon, pr); if (uo) return uo; }  
    if (method === 'Official') {
      var official = officialTimes(pl, noon, pr);
      if (official) return official;
      pr.method = fallbackMethod(pl);
    }
    adhan = adhan || root.adhan;
    if (!adhan || !adhan.CalculationMethod) return null;
    var params = prayerParams(adhan, pr), c = new adhan.Coordinates(pl.lat, pl.lon);
     
    if (pr.method === 'Qatar') { var qh = hijriParts(noon, {official: true}), qa = qh.m === 9 ? 2.5 : 1.5; params.methodAdjustments = Object.assign({}, params.methodAdjustments, {fajr: -1, maghrib: qa, isha: qa}); }  
     
    if (pr.method === 'UmmAlQura' && (pl.cc ? pl.cc === 'SA' : placeZone(pl) === 'Asia/Riyadh') && hijriParts(noon, {official: true}).m === 9) params.ishaInterval = 120;
    if (pr.highLat === 'auto' && adhan.HighLatitudeRule && adhan.HighLatitudeRule.recommended) {
      try { params.highLatitudeRule = adhan.HighLatitudeRule.recommended(c); } catch (_) {}
    }
     
    var jordan = pr.method === 'MuslimWorldLeague' && (pl.cc ? pl.cc === 'JO' : placeZone(pl) === 'Asia/Amman') && (overrides && overrides.method ? !!overrides.auto : cache.prayer.methodAuto && !pl.isDefault);
    

    if (jordan) { params.fajrAngle = params.ishaAngle = 18; params.maghribAngle = 2.15; params.methodAdjustments = Object.assign({}, params.methodAdjustments, {fajr: -0.5, dhuhr: 0.3, asr: 0.5, isha: 0.5}); }
    

    var bahrain = pr.method === 'Dubai' && (pl.cc ? pl.cc === 'BH' : placeZone(pl) === 'Asia/Bahrain') && (overrides && overrides.method ? !!overrides.auto : cache.prayer.methodAuto && !pl.isDefault);
    if (bahrain) { params.fajrAngle = 18; params.ishaInterval = 90; params.methodAdjustments = {fajr: 0.1, sunrise: 0.1, dhuhr: 0.1, asr: 0.1, maghrib: 0.6, isha: 0.6}; }
    

    var algeria = pr.method === 'MuslimWorldLeague' && (pl.cc ? pl.cc === 'DZ' : placeZone(pl) === 'Africa/Algiers') && (overrides && overrides.method ? !!overrides.auto : cache.prayer.methodAuto && !pl.isDefault);
    if (algeria) params.methodAdjustments = Object.assign({}, params.methodAdjustments, {sunrise: 0.98, dhuhr: 0, maghrib: 3.3});
    

    var tunisia = pr.method === 'MuslimWorldLeague' && (pl.cc ? pl.cc === 'TN' : placeZone(pl) === 'Africa/Tunis') && (overrides && overrides.method ? !!overrides.auto : cache.prayer.methodAuto && !pl.isDefault);
    if (tunisia) { params.fajrAngle = params.ishaAngle = 18; params.methodAdjustments = Object.assign({}, params.methodAdjustments, {fajr: -1.2, dhuhr: 7, maghrib: 3.3, isha: 1.3}); }
     
    var fit = !jordan && !tunisia && !algeria && !bahrain && (overrides && overrides.method ? !!overrides.auto : cache.prayer.methodAuto && !pl.isDefault) && pr.method === computedMethod(pl) ? autoFit(pl) : null;
    if (fit) { params.fajrAngle = fit.fajr; params.ishaAngle = fit.isha; params.ishaInterval = 0; params.methodAdjustments = Object.assign({}, fit.add); }
    var egypt = pr.method === 'Egyptian' && (pl.cc ? pl.cc === 'EG' : placeZone(pl) === 'Africa/Cairo');
    if (egypt) params.methodAdjustments = Object.assign({}, params.methodAdjustments, {dhuhr: 0});
    var times = new adhan.PrayerTimes(c, noon, params), zone = placeZone(pl);
     
    if (zone && Math.abs(pl.lon) > 150) try {
      var local = zoneParts(zone, times.dhuhr), slip = Math.round((Date.UTC(local.year, local.month - 1, local.day) - Date.UTC(noon.getFullYear(), noon.getMonth(), noon.getDate())) / 86400000);
      if (slip) times = new adhan.PrayerTimes(c, new Date(noon.getFullYear(), noon.getMonth(), noon.getDate() - slip, 12), params);
    } catch (_) {}
    if (jordan || bahrain || algeria || tunisia || fit) times.estimated = true;
    if (jordan && times.sunset) times.sunrise = new Date(+times.sunrise - (times.maghrib - times.sunset) + (pr.adjust.maghrib || 0) * 60000);
    PRAYERS.forEach(function (k) {
      times[k] = new Date((egypt || jordan || bahrain || tunisia || fit ? Math.round : k === 'sunrise' ? Math.floor : Math.ceil)(times[k].getTime() / 60000) * 60000);
    });
    return times;
  }

  

  var hijriFormatter, hijriCache = new Map(), hijriFormats = {};
  function hijriCivil(date, opts) {
    var d = new Date(date == null ? Date.now() : date), o = opts || {};
    if (o.utc) return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12);
    if (o.timeZone) {
      var p = {}; new Intl.DateTimeFormat('en-US-u-nu-latn', {timeZone:o.timeZone, year:'numeric', month:'numeric', day:'numeric'}).formatToParts(d).forEach(function(x){p[x.type]=+x.value;});
      return Date.UTC(p.year, p.month-1, p.day, 12);
    }
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12);
  }
  function hijriOffset(opts) { return opts && opts.official ? 0 : cache.prayer.hijriAdjust; }
  function hijriParts(date, opts) {
    var stamp = hijriCivil(date, opts) + hijriOffset(opts) * 86400000, result = hijriCache.get(stamp);
    if (!result) {
      hijriFormatter = hijriFormatter || new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {day:'numeric', month:'numeric', year:'numeric', timeZone:'UTC'});
      var p = {}; hijriFormatter.formatToParts(new Date(stamp)).forEach(function(x){p[x.type]=+x.value;});
      result = {y:p.year,m:p.month,d:p.day};
      if (hijriCache.size > 1200) hijriCache.clear();
      hijriCache.set(stamp, result);
    }
    return {y:result.y,m:result.m,d:result.d};
  }
   
  var HM_AR = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  function hijriOther(d, m, y) { var tpl = dict && dict['{d} {m} {y} هـ'], mn = dict && dict[HM_AR[m - 1]]; return tpl && mn ? tpl.replace('{d}', d).replace('{m}', mn).replace('{y}', y) : null; }
  function hijri(date, opts) {
    var o = opts || {}, locale;
    if (lang() !== 'ar' && lang() !== 'en' && (!o.locale || /^ar\b/i.test(o.locale))) {
      var hp = hijriParts(date, o); loadDict();
      if (!dictReady) return hp.d + ' ' + HM_AR[hp.m - 1] + ' ' + hp.y + ' هـ';  
      var hs = hijriOther(hp.d, hp.m, hp.y); if (hs) return hs;
    }
    locale = o.locale || (lang() === 'en' ? 'en-u-ca-islamic-umalqura-nu-latn' : 'ar-SA-u-ca-islamic-umalqura-nu-arab');
    var fmt = hijriFormats[locale] || (hijriFormats[locale] = new Intl.DateTimeFormat(locale, {day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}));
    return fmt.format(new Date(hijriCivil(date, o) + hijriOffset(o) * 86400000));
  }
  function fromHijri(y, m, d, opts) {
    if (!Number.isInteger(y) || m < 1 || m > 12 || d < 1 || d > 30) return null;
    var t = Date.UTC(2026,10,17,12), base = hijriParts(new Date(t), {utc:true,official:true});
    t += Math.round(((y-base.y)*12+m-base.m)*29.530589+d-base.d)*86400000;
    for(var i=0;i<60;i++) {
      var h=hijriParts(new Date(t), {utc:true,official:true}), c=h.y-y||h.m-m||h.d-d;
      if(!c) {var q=new Date(t-hijriOffset(opts)*86400000);return opts&&opts.utc?q:new Date(q.getUTCFullYear(),q.getUTCMonth(),q.getUTCDate(),12);}
      t+=(c>0?-1:1)*86400000;
    }
    return null;  
  }

  var deviceH12 = (function () {
    try { var o = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions(); return o.hourCycle ? /^h1[12]$/.test(o.hourCycle) : o.hour12 !== false; } catch (e) { return true; }
  })();
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function prayerOffset(d, minutes) {
    var adjusted = new Date(+d + minutes * 60000), table = officialClocks.get(d);
    if (table) officialClocks.set(adjusted, table);
    return adjusted;
  }
  function prayerWeekday(d) {
    var table = officialClocks.get(d);
    if (table) return new Date(+d + table.offset * 3600000).getUTCDay();
    var far = farClock(d);
    return far ? new Date(Date.UTC(far.year, far.month - 1, far.day)).getUTCDay() : d.getDay();
  }
   
  function farClock(d) {
    try {
      var zone = placeZone(place()), here = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      return zone && zone !== here && !isNaN(+d) ? zoneParts(zone, d) : null;
    } catch (_) { return null; }
  }
  function prayerFixed(d, hm) {
    var parts = hm.split(':'), table = officialClocks.get(d);
    if (table) {
      var local = new Date(+d + table.offset * 3600000);
      return prayerOffset(d, +parts[0] * 60 + +parts[1] - local.getUTCHours() * 60 - local.getUTCMinutes());
    }
    var far = farClock(d);
    if (far) return prayerOffset(d, +parts[0] * 60 + +parts[1] - far.hour * 60 - far.minute);
    var x = new Date(+d); x.setHours(+parts[0], +parts[1], 0, 0); return x;
  }
  function tableLabel(ar, en) {
    if (lang() === 'ar') return ar;
    var translated = t(ar);
    return translated === ar ? en : translated;
  }
  function officialMethodLabel(authority) {
    if (!authority) return tableLabel('الجدول الرسمي', 'Official table');
    if (authority.mosque) return tableLabel('جدول المسجد ({authority})', 'Mosque timetable ({authority})').replace('{authority}', lang() === 'ar' ? authority.ar : authority.en);
    return tableLabel('الجدول الرسمي ({authority})', 'Official table ({authority})')
      .replace('{authority}', lang() === 'ar' ? authority.ar : authority.en);
  }
  function methodOptions(pl) {
    var p = pl || place(), selection = officialCountry(p) ? officialSelection(p) : null;
    var result = [{value:'auto', label:tableLabel('تلقائي', 'Auto')}];
    if (selection) result.push({value:'Official', label:officialMethodLabel(selection.authority)});
    return result.concat(METHODS.map(function (m) {
      return {value:m.id, label:lang() === 'en' ? m.en : m.name, sub:lang() === 'en' ? m.noteEn : m.note};
    }));
  }
  function chooseMethod(value) {
    if (value === 'auto') return set({prayer:{methodAuto:true}});
    if (value) return set('prayer.method', value);
  }
  function clock(d, placeStyle) {
    if (!d) return '';
    if (isNaN(+d)) return '\u2014';  
    var h12 = cache.prayer.clock === '12' || (cache.prayer.clock === 'auto' && (deviceH12 || lang() === 'ar'))  ;  
    var table = officialClocks.get(d);
    var local = table ? new Date(+d + table.offset * 3600000) : d;
    var h = table ? local.getUTCHours() : local.getHours(), m = pad(table ? local.getUTCMinutes() : local.getMinutes());
    return h12 ? (h % 12 || 12) + ':' + m + ' ' + (placeStyle || lang() === 'en' ? (h < 12 ? 'AM' : 'PM') : (h < 12 ? 'ص' : 'م')) : pad(h) + ':' + m;
  }

   
  function applyName() {
    var d = root.document; if (!d) return;
    d.querySelectorAll('[data-app-name]').forEach(function (e) { e.textContent = APP_NAME; });
    if (/ · فوز$/.test(d.title)) d.title = d.title.replace(/ · فوز$/, ' · ' + APP_NAME);  
    var m = d.querySelector('meta[name="apple-mobile-web-app-title"]'); if (m) m.setAttribute('content', APP_NAME);
  }
  if (root.document) { if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', applyName); else applyName(); }

  root.JawnaSettings = {
    APP_NAME: APP_NAME, reresolvePlace: reresolve,  
    get: get, set: set, on: on, reset: reset, isDark: isDark, applyAppearance: applyAppearance,
    saver: saverOn, isBlack: function () { return isDark() && cache.appearance.black; }, SAVERS: SAVERS,   PALETTES: PAL6,   palette: function () { return cache.appearance.palette; },  
    lang: lang, t: t, known: known  , plural: plural, i18nOk: function () { loadDict(); return dictReady; }  , tExact: exactInterfaceLabel, whenI18nReady: whenI18nReady, digits: function (v) { return westDigits(String(v)); }, translateTree: function (n) { if (lang() !== 'ar') { loadDict(); trTree(n); } },
    uaeCity: timetableInfo, uaeCities: UAE_TIMETABLE.cities.map(function (c) { return { id: 'uae-'+c[0], name: c[1], nameEn: c[2], lat: c[3], lon: c[4], tz: 'Asia/Dubai', group: 'uae' }; }),
    widgetPrayerProfile: widgetPrayerProfile, cityMethod: cityMethod, computedMethod: fallbackMethod, methodOptions: methodOptions, chooseMethod: chooseMethod,
    officialMethodLabel: officialMethodLabel, tableLabel: tableLabel, cleanOtherCities: cleanOtherCities,
    hijri: hijri, hijriParts: hijriParts, fromHijri: fromHijri,
    prayerParams: prayerParams, prayerTimes: prayerTimes, prayerDay: prayerDay,
    prayerToday: function (now, pl) { return prayerDay(now, pl, selectedMethod(pl || place()) === 'Official'); },
    hasTableClock: function (date) { return officialClocks.has(date); },
    prayerOffset: prayerOffset, prayerWeekday: prayerWeekday, prayerFixed: prayerFixed, uaeArea: function (lat, lon) { return UAE_OFFICIAL.area(lat, lon); }  , clock: clock, place: place,
    METHODS: METHODS, TINTS: TINTS, PRAYERS: PRAYERS, defaults: clone(DEFAULTS), KEY: KEY, normalize: normalize
  };
})(typeof window !== 'undefined' ? window : globalThis);


(function (root) {
  'use strict';
  var d = root.document; if (!d) return;
  var MENU = true;  
  var KEY = 'jawna.tabs', MAX = 10, MIN = 2, DEF = ['quran', 'prayer', 'adhkar', 'hadith', 'tasbih', 'settings'];      
  var SPRITE = '/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-';
   
  var C = {
    quran: ['/islam/quran/', 'quran', 'quran-fill', 'القرآن', 'Quran', 'emerald', '/quran/'],
    adhkar: ['/islam/adhkar/', 'adhkar', 'adhkar', 'الأذكار', 'Adhkar', 'emerald'],
    hadith: ['/islam/hadith/', 'hadith', 'hadith-fill', 'الحديث', 'Hadith', 'brown', '/hadith/'],
    prayer: ['/islam/prayer/', 'mosque', 'mosque-fill', 'الصلاة', 'Prayer', 'green', '/prayer/'],
    tasbih: ['/islam/adhkar/#tasbih', 'tasbih', 'tasbih', 'السبحة', 'Tasbih', 'green'],  
    today: ['/islam/today/', 'sun', 'sun', 'اليوم', 'Today', 'orange'],
    qibla: ['/islam/qibla/', 'compass', 'compass', 'القبلة', 'Qibla', 'gold'],
    calendar: ['/islam/calendar/', 'calendar-moon', 'calendar-moon', 'التقويم', 'Calendar', 'teal'],
    mosques: ['/islam/mosques/', 'map', 'map', 'المساجد', 'Mosques', 'blue'],
    reminders: ['/islam/reminders/', 'bell', 'bell', 'التذكيرات', 'Reminders', 'red'],
    alarm: ['/islam/alarm/', 'alarm', 'alarm', 'المنبّه', 'Alarm', 'orange', '/alarm/'],
    hifz: ['/islam/hifz/', 'book-open-check', 'book-open-check', 'الحفظ', 'Hifz', 'emerald'],
    tasmee: ['/islam/tasmee/', 'mic', 'mic', 'التسميع', 'Tasmee', 'orange'],
    words: ['/islam/words/', 'waveform', 'waveform', 'كلمة كلمة', 'Words', 'purple'],
    hajj: ['/islam/hajj/', 'kaaba', 'kaaba', 'الحج', 'Hajj', 'brown'],
    zakat: ['/islam/zakat/', 'wallet', 'wallet', 'الزكاة', 'Zakat', 'gold'],
    inspire: ['/islam/inspire/', 'sparkles', 'sparkles', 'إلهام', 'Inspire', 'pink'],
    books: ['/islam/books/', 'quran', 'quran', 'المكتبة', 'Library', 'brown'],  
    fatwa: ['/islam/fatwa/', 'globe', 'globe', 'اسأل عن فتوى', 'Ask a fatwa', 'brown'],  
    feqh: ['/islam/feqh/', 'quran', 'quran', 'تعلّم الفقه', 'Learn Fiqh (Arabic)', 'green'],  
    aqeeda: ['/islam/aqeeda/', 'quran', 'quran', 'تعلّم العقيدة', 'Learn Aqeedah (Arabic)', 'green'],  
    tajweed: ['/islam/tajweed/', 'quran', 'quran', 'تعلّم التجويد', 'Learn Tajweed', 'green'],  
    charity: ['/islam/charity/', 'heart', 'heart', 'جمعيات خيرية', 'Charities', 'red'],  
    settings: ['/islam/settings/', 'gear', 'gear', 'الإعدادات', 'Settings', 'gray']
  };
  var ORDER = Object.keys(C);
   
  var PARENT = { alarm: 'prayer', qibla: 'prayer', calendar: 'settings', mosques: 'prayer', reminders: 'settings',   hifz: 'quran', tasmee: 'quran', words: 'quran', hajj: 'adhkar', tasbih: 'adhkar', about: 'settings'   };  

  function en() { try { return root.JawnaSettings && root.JawnaSettings.lang() === 'en'; } catch (e) { return false; } }
  function label(id) { return C[id][en() ? 4 : 3]; }
  function store() { try { return root.localStorage; } catch (e) { return null; } }
  function clean(s) {
    var seen = {}, list = (s && Array.isArray(s.list) ? s.list : []).map(function (id) { return id === 'home' ? 'prayer' : id === 'tools' ? 'tasbih' : id; })    .filter(function (id) { if (!C[id] || seen[id]) return false; seen[id] = 1; return true; }).slice(0, MAX);
    if (list.length < MIN) list = DEF.slice();
    var st0 = s && (s.start === 'home' || s.start === 'tools' ? 'prayer' : s.start);    
    var start = st0 && C[st0] && list.indexOf(st0) >= 0 ? st0 : (list.indexOf('quran') >= 0 ? 'quran' : list[0]);
    return { v: 1, list: list, start: start };
  }
  function saved() { var s = store(), raw = null; try { raw = s && s.getItem(KEY); } catch (e) {} if (!raw) return null; try { return clean(JSON.parse(raw)); } catch (e) { return null; } }
  function get() { return saved() || clean(null); }
  function isDefault(st) { return st.start === 'quran' && st.list.join() === DEF.join(); }
  function save(st) {
    st = clean(st); var s = store();
    try { if (s) { if (isDefault(st)) s.removeItem(KEY); else s.setItem(KEY, JSON.stringify(st)); } } catch (e) {}
    renderAll(); listeners.forEach(function (fn) { try { fn(st); } catch (e) {} });
    return st;
  }
  var listeners = [];
   
  (function () { var s = store(); try { if (!s || s.getItem('jawna.tabs.settab')) return; s.setItem('jawna.tabs.settab', '1'); var raw = s.getItem(KEY); if (!raw) return; var st = clean(JSON.parse(raw)); if (st.list.indexOf('settings') >= 0 || st.list.length >= MAX) return; st.list.push('settings'); if (isDefault(st)) s.removeItem(KEY); else s.setItem(KEY, JSON.stringify(st)); } catch (e) {} })();

   
  (function () {
    var ss = null; try { ss = root.sessionStorage; } catch (e) {}
    if (!ss) return;
    var seen = null; try { seen = ss.getItem('jawna.tabs.launched'); ss.setItem('jawna.tabs.launched', '1'); } catch (e) { return; }
    if (seen || root.top !== root || MENU) return;  
    try { if (root.localStorage.getItem('jawna.quran.resume') === '1' && /^\/(islam\/(home\/|prayer\/)?|prayer\/)(index\.html)?$/.test(root.location.pathname) && !/[?&](stay|ring)=/.test(root.location.search)) { root.location.replace('/islam/quran/'); return; } } catch (e) {}  
    var st = saved(); if (!st || st.start === 'prayer') return;
    var p = root.location.pathname;  
    if (/^\/(islam\/(home\/|prayer\/)?|prayer\/)(index\.html)?$/.test(p)) {
      if (!/[?&](stay|ring)=/.test(root.location.search)) root.location.replace(C[st.start][0]);
    }
  })();

   
  var css = '.j-tabbar[data-tn],.app-tabs[data-tn]{grid-template-columns:repeat(var(--tn),minmax(0,1fr))!important}' +
    '@media (min-width:768px){.j-tabbar[data-tn],.app-tabs[data-tn]{grid-template-columns:repeat(var(--tn),minmax(0,112px))!important;justify-content:center}}' +
    '.j-tabbar[data-tn] a span,.app-tabs[data-tn] a span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 1px}' +
    '.app-tabs a{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}' +
    '.app-tabs .ji{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '@media (max-width:767px){[data-tden="1"] a{font-size:10px!important}[data-tden="1"] a .ji{width:24px!important;height:24px!important}' +
    '[data-tden="2"] a{font-size:8.5px!important;letter-spacing:-.2px}[data-tden="2"] a .ji{width:22px!important;height:22px!important}}' +
     
    '@media (max-width:767px){[data-tden="3"] a{gap:0!important;padding-top:0!important;padding-bottom:0!important;justify-content:center!important}[data-tden="3"] a>span{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;white-space:nowrap!important;padding:0!important}[data-tden="3"] a .ji{width:28px!important;height:28px!important}}' +
    'html.jt-pending .j-tabbar,html.jt-pending .app-tabs{visibility:hidden}' +  'nav.fz-menubar{background:none!important;border:0!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;pointer-events:none;display:flex!important;justify-content:center;align-items:flex-end}' +'nav.fz-menubar::before,nav.fz-menubar::after{display:none!important}' +'nav.fz-menubar>a{pointer-events:auto;display:flex!important;flex-direction:row!important;align-items:center;justify-content:center;gap:8px;flex:none!important;width:auto!important;min-width:0;min-height:46px;padding:0 22px!important;border-radius:999px;background:color-mix(in srgb,var(--j-tint,#c9a227) 16%,var(--j-bg,#111));-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);box-shadow:0 4px 18px rgba(0,0,0,.25),0 0 0 .5px rgba(127,127,127,.35);color:var(--j-label,inherit)!important;font-weight:700;opacity:1!important}' +'nav.fz-menubar>a .ji{display:block!important;width:22px;height:22px}html nav.fz-menubar>a .fz-tab-label,html[data-tablook] nav.fz-menubar>a .fz-tab-label{display:inline!important;position:static!important;width:auto!important;height:auto!important;clip:auto!important;opacity:1!important;font-size:15px;max-width:none;overflow:visible}' +'#jt-editor{display:none!important}';
  var hasSaved = !!saved();
  d.documentElement.classList.add('jt-pending');  
  function addCss() { if (d.getElementById('jawna-tabs-css')) return; var s = d.createElement('style'); s.id = 'jawna-tabs-css'; s.textContent = css; (d.head || d.documentElement).appendChild(s); }
  addCss();
   
  var LOOKK = 'jawna.tabs.look';
  function look() { var v = null; try { var s0 = store(); v = s0 && s0.getItem(LOOKK); } catch (e) {} return v === 'both' || v === 'words' ? v : 'icons'; }  
  function applyLook() { d.documentElement.setAttribute('data-tablook', look()); }
  function setLook(v) { v = v === 'both' || v === 'words' ? v : 'icons'; try { var s0 = store(); if (s0) s0.setItem(LOOKK, v); } catch (e) {} applyLook(); }
  applyLook();
  root.addEventListener('storage', function (e) { if (e.key === LOOKK || e.key === null) applyLook(); });
  root.addEventListener('pageshow', applyLook);

   
  function pageId() {
    if (/^\/islam\/qiblamap(?:\/|$)/.test(root.location.pathname)) return 'prayer';
    if (/^\/islam\/adhkar\/(?:index\.html)?$/.test(root.location.pathname) && /^#tasbih(?:$|[^\w-])/.test(root.location.hash)) return 'tasbih';  
    var p = root.location.pathname.replace(/index\.html$/, ''); if (!/\/$/.test(p)) p += '/';
    var best = null, bl = 0;
    ORDER.concat(['about']).forEach(function (id) {
      var paths = id === 'about' ? ['/islam/about/'] : [C[id][0]].concat(C[id][6] ? [C[id][6].replace(/index\.html$/, '')] : []);
      paths.forEach(function (x) { if (p.indexOf(x) === 0 && x.length > bl) { best = id; bl = x.length; } });
    });
    return best;
  }
  function svg(cls, ic) { return '<svg class="ji icon ' + cls + '" aria-hidden="true"><use href="' + SPRITE + ic + '"/></svg>'; }
   
  function tabArt25(id) {
    if (id === 'hadith') return '<span class="fz-tab-salawat" aria-hidden="true" data-no-i18n>ﷺ</span>';
    if (id === 'feqh') return '<img class="fz-tab-art" src="/islam/home/tiles/quick/dark/m-feqh.webp?v=0efe3b21b4fd" alt="" aria-hidden="true" width="40" height="40" decoding="sync" style="border-radius:10px">';  
    if (id === 'aqeeda') return '<img class="fz-tab-art" src="/islam/home/tiles/quick/dark/m-aqeeda.webp?v=2efb03a1e96a" alt="" aria-hidden="true" width="40" height="40" decoding="sync" style="border-radius:10px">';  
    if (id === 'tajweed') return '<img class="fz-tab-art" src="/islam/home/tiles/quick/dark/m-tajweed.webp?v=7fd967a1762b" alt="" aria-hidden="true" width="40" height="40" decoding="sync" style="border-radius:10px">';  
    if (id === 'charity') return '<img class="fz-tab-art" src="/islam/home/tiles/quick/dark/m-charity.webp?v=71b18a5c5b1a" alt="" aria-hidden="true" width="40" height="40" decoding="sync" style="border-radius:10px">';  
    if (id === 'fatwa') return '<img class="fz-tab-art" src="/islam/home/tiles/quick/dark/m-fatwa.webp?v=50396381bec0" alt="" aria-hidden="true" width="40" height="40" decoding="sync" style="border-radius:10px">';  
    var art = id === 'hifz' || id === 'words' ? 'quran' : id === 'mosques' ? 'prayer' : id;
    return '<img class="fz-tab-art" src="/islam/ui/tab-art/' + art + '-v1.webp?v=' + ({"qibla":"f3c246361bf0","quran":"fbaf014c9b01","calendar":"8fbfa9fa5e12","tasbih":"fb8c45ec78ff","adhkar":"83cd09038ac3","hajj":"4a61fbe2790d","alarm":"0cba95c2ba4d","prayer":"f2e1395a0110","zakat":"7277705703ef","reminders":"f384b48db042","tasmee":"17da3180e805","books":"c42a08179799","today":"93164cd127c1","tools":"e7dd8c3f40bb","settings":"fb2616b01cff","inspire":"0590dc3c0c84"}[art] || '1') + '" alt="" aria-hidden="true" width="40" height="40" decoding="sync">';
  }
   
  var MENU_IDS = ['quran', 'adhkar', 'hadith', 'tasbih', 'hifz', 'tasmee', 'today', 'settings']; var MORE_IDS = ['books', 'feqh', 'tajweed', 'aqeeda', 'qibla', 'mosques', 'alarm', 'calendar', 'zakat', 'hajj', 'fatwa', 'charity'];      
  function menuItems(which) { var items = (which === 'more' ? MORE_IDS : MENU_IDS).filter(function (id) { return C[id]; }).map(function (id) { return { id: id, href: id === 'hifz' ? '/islam/quran/?tool=hifz'   : C[id][0] + (id === 'tasmee' ? '?go=1' : ''), label: id === 'alarm' ? (en() ? 'Alerts' : 'التنبيهات')   : label(id), art: tabArt25(id) }; }); if (which === 'more' && root.JawnaLab && root.JawnaLab.on('water')) items.push({id:'water',href:'/islam/water/',label:en()?'Water':'الماء',art:'<span aria-hidden="true">💧</span>'});   if (which === 'more' && getLSRam()) items.push({id:'ramadan',href:'/islam/ramadan/',label:en()?'Ramadan pack':'باقة رمضان',art:tabArt25('calendar')}); return items; }
  function getLSRam(){return true;  }
  

  function fitMoreNames() {
    var ls = d.querySelectorAll('.fz-more:not([hidden]) .fz-menu > :is(a,button)[data-menu] .fzd-l, .fz-more:not([hidden]) .fz-menu > :is(a,button)[data-menu]:not(.fzmt) > span:last-child');
    Array.prototype.forEach.call(ls, function (l) {
      var st = l.style; st.removeProperty('font-size'); st.removeProperty('hyphens'); st.removeProperty('-webkit-hyphens'); st.removeProperty('overflow-wrap');
      st.setProperty('white-space', 'normal', 'important'); st.setProperty('overflow', 'visible', 'important'); st.setProperty('text-overflow', 'clip', 'important');
      st.setProperty('overflow-wrap', 'normal', 'important'); st.setProperty('word-break', 'normal', 'important'); st.setProperty('line-height', '1.15', 'important');
      var fs = parseFloat(root.getComputedStyle(l).fontSize) || 14;
      function bad() {
        var lh = fs * 1.15, w = l.clientWidth; if (l.getBoundingClientRect().height > lh * 2 + 1) return true;
        var tw = d.createTreeWalker(l, 4), x, m, re, r = d.createRange();
        while ((x = tw.nextNode())) { re = /\S+/g; while ((m = re.exec(x.data))) { r.setStart(x, m.index); r.setEnd(x, m.index + m[0].length); if (r.getBoundingClientRect().width > w + 0.5) return true; } }
        return false;
      }
      for (var i = 0; i < 12 && fs > 12 && bad(); i++) { fs = Math.max(12, fs - 0.5); st.setProperty('font-size', fs + 'px', 'important'); }
      if (bad()) { st.setProperty('hyphens', 'auto'); st.setProperty('-webkit-hyphens', 'auto'); st.setProperty('overflow-wrap', 'anywhere', 'important'); }
    });
  }
  d.addEventListener('click', function (e) { var t = e.target; if (t && t.closest && t.closest('[data-menu="more"]')) { root.requestAnimationFrame(function () { root.requestAnimationFrame(fitMoreNames); }); setTimeout(fitMoreNames, 350); } }, true);
  root.addEventListener('resize', function () { if (d.querySelector('.fz-more:not([hidden])')) fitMoreNames(); });
  function menuBar(nav) {
    nav.hidden = true; menuBack(); return;  
    if (/^\/islam\/home\/?(index\.html)?$/.test(root.location.pathname)) { nav.hidden = true; return; }
    nav.classList.add('fz-menubar'); nav.removeAttribute('data-tden'); nav.setAttribute('data-tn', '1'); nav.style.setProperty('--tn', '1');
    var t = en() ? 'Menu' : 'القائمة';
    if (nav._fzMenu === t) return; nav._fzMenu = t;
    nav.innerHTML = '<a href="/islam/home/" data-tab="menu" aria-label="' + t + '"><svg class="ji" aria-hidden="true"><use href="' + SPRITE + 'grid"/></svg><span class="fz-tab-label">' + t + '</span></a>';
  }
   
  var mbDone = false;
  function shown(el) {
    var r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 0) return false;
    for (var n = el; n && n.nodeType === 1; n = n.parentElement) { var cs = root.getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.3) return false; }
    return true;
  }
  (function () { var st = d.createElement('style'); st.textContent = '.fz-menufloat{position:fixed;z-index:60;top:calc(env(safe-area-inset-top,0px) + 8px);inset-inline-start:max(12px,calc(50% - var(--j-maxw,720px) / 2 - 24px));display:flex;align-items:center;gap:3px;padding:7px 14px 7px 10px;border-radius:999px;background:color-mix(in srgb,var(--j-tint,#8a6233) 12%,var(--j-bg,#fff));color:var(--j-tint,#8a6233);font:600 15px/1.1 var(--j-font,system-ui);text-decoration:none;box-shadow:0 2px 10px rgba(0,0,0,.12)}.fz-menufloat[hidden]{display:none}.fz-menufloat svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}[dir=ltr] .fz-menufloat svg,[dir=ltr] .fz-menuback-q svg{transform:scaleX(-1)}'  ; (d.head || d.documentElement).appendChild(st); })();
  function menuBack() {
    if (mbDone || !MENU) return;
    var p = root.location.pathname.replace(/index\.html$/, '');
    if (/^\/islam\/home\/?$/.test(p)) return;
    var mine = Object.keys(C).some(function (id) { var c = C[id]; return c && (p === c[0].split('#')[0] || (c[6] && p === c[6])); });
    if (!mine) return;
     
    var fromP = /^\/islam\/alarm\/?$/.test(p) && (function () { try{var v=sessionStorage.getItem('fz.from')||'';var m=/^prayer:(\d+)$/.exec(v);return !!m&&Date.now()-m[1]<15000 } catch (e) { return false; } })(); try { sessionStorage.removeItem('fz.from'); } catch (e) {}
    var t = fromP ? (en() ? 'Prayer times' : 'مواقيت الصلاة') : en() ? 'Menu' : 'القائمة', homeU = fromP ? '/islam/prayer/' : '/islam/home/';
    var nav = d.querySelector('header.j-nav');
    if (nav) {
      mbDone = true;
      var b = nav.querySelector('.j-back');
      if (b) { b.setAttribute('href', homeU); var sp = b.querySelector('span'); if (sp && b.id !== 'back') sp.textContent = t; }
       
      var he = d.documentElement, tries = 0;
      setTimeout(function place() {
         
        if ((he.hasAttribute('data-i18n-wait') || he.hasAttribute('data-p-wait')) && tries++ < 40) { setTimeout(place, 100); return; }
        if (b && shown(b)) return;
        if (d.querySelector('.fz-menufloat')) return;
        var f = d.createElement('a'); f.className = 'fz-menufloat'; f.href = homeU; f.setAttribute('aria-label', t);
        f.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg><span>' + t + '</span>';
        d.body.appendChild(f);
        if (!b) { var lead = nav.querySelector('.j-nav__lead'); if (lead && lead.children.length) lead.style.paddingInlineStart = Math.ceil(f.getBoundingClientRect().width + 8) + 'px'; }  
        if (b) new MutationObserver(function () { f.hidden = shown(b); }).observe(nav, { attributes: true, subtree: true, attributeFilter: ['class', 'style', 'hidden'] });
        if (b) [600, 2000].forEach(function (ms) { setTimeout(function () { f.hidden = shown(b); }, ms); });  
        if (b) root.addEventListener('hashchange', function () { setTimeout(function () { f.hidden = false; f.hidden = shown(b); }, 80); });
      }, 350);
      return;
    }
    var hud = d.getElementById('hud-top'), g = hud && hud.querySelector('.hud-group');
    if (g) {
      mbDone = true;
      var a = d.createElement('a'); a.className = 'icon-btn fz-menuback-q'; a.href = '/islam/home/'; a.setAttribute('aria-label', t); a.title = t;
      a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round"><path d="M9 5l7 7-7 7"/></svg>';
      g.insertBefore(a, g.firstChild);
    }
  }
  if (MENU) { if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', menuBack); else setTimeout(menuBack, 0); }
  function render(nav, st) {
    if (MENU) { menuBar(nav); return; }
    st = st || get();
    var here = pageId(), cur = here && st.list.indexOf(here) >= 0 ? here : (here && PARENT[here] && st.list.indexOf(PARENT[here]) >= 0 ? PARENT[here] : null);
    if (!nav._jtOrig) { var o = nav.querySelector('[aria-current="page"]'); nav._jtOrig = o ? o.getAttribute('href') : ''; }
    if (!cur && !here && nav._jtOrig) { ORDER.forEach(function (id) { if (C[id][0] === nav._jtOrig && st.list.indexOf(id) >= 0) cur = id; }); if (!cur && st.list.indexOf('tools') >= 0 && nav._jtOrig === '/islam/tools/') cur = 'tools'; }
       
    var have = nav.querySelectorAll(':scope > a'), same = have.length === st.list.length && st.list.every(function (id, i) { return have[i].getAttribute('href') === C[id][0]; });
    if (same) st.list.forEach(function (id, i) { var a = have[i], s = a.querySelector('.fz-tab-label'); a.setAttribute('data-tab', id); a.setAttribute('aria-label', label(id)); if (id === cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); if (s && s.textContent !== label(id)) s.textContent = label(id); });
    else nav.innerHTML = st.list.map(function (id) {
      var c = C[id];
      return '<a href="' + c[0] + '" data-tab="' + id + '" aria-label="' + String(label(id)).replace(/"/g, '&quot;') + '"' + (id === cur ? ' aria-current="page"' : '') + '>' + tabArt25(id) + '<span class="fz-tab-label">' + label(id) + '</span></a>';
    }).join('');
    nav.setAttribute('data-tn', st.list.length); nav.style.setProperty('--tn', st.list.length);
    var n = st.list.length; if (n > 7) nav.setAttribute('data-tden', '3'); else if (n > 5) nav.setAttribute('data-tden', '1'); else nav.removeAttribute('data-tden');
    wireLong(nav); tkClick(nav);  
  }
  function bars() { return d.querySelectorAll('nav.j-tabbar:not(.j-tabbar--static), nav.app-tabs'); }
  function renderAll() {
    try {
      var st = get(), on = true;  
      if (on) Array.prototype.forEach.call(bars(), function (n) { render(n, st); }); else Array.prototype.forEach.call(bars(), wireLong);
      if (saved()) renderAll.done = true;
    } finally { d.documentElement.classList.remove('jt-pending'); }
  }

   
  function wireLong(nav) {
    if (nav._jtLong) return; nav._jtLong = true;
    var t = null, x = 0, y = 0, fired = false;
    function cancel() { if (t) { clearTimeout(t); t = null; } }
    nav.addEventListener('pointerdown', function (e) {
      fired = false; x = e.clientX; y = e.clientY; cancel();
      t = setTimeout(function () {
        t = null; fired = true;
        try { if (navigator.vibrate) navigator.vibrate(10); } catch (er) {}
        if (root.JawnaTabs.onLong) root.JawnaTabs.onLong(); else root.location.href = '/islam/settings/#tabs';
      }, 550);
    });
    nav.addEventListener('pointermove', function (e) { if (Math.abs(e.clientX - x) + Math.abs(e.clientY - y) > 12) cancel(); });
    nav.addEventListener('pointerup', cancel); nav.addEventListener('pointercancel', cancel);
    nav.addEventListener('click', function (e) { if (fired) { e.preventDefault(); e.stopPropagation(); fired = false; } }, true);
    nav.addEventListener('contextmenu', function (e) { e.preventDefault(); });
     
    nav.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a || !nav.contains(a)) return;
      Array.prototype.forEach.call(nav.querySelectorAll('a[aria-current]'), function (x) { if (x !== a) x.removeAttribute('aria-current'); });
      a.setAttribute('aria-current', 'page');
    });
  }

   
  function T(ar, enS) { if (en()) return enS; try { var J = root.JawnaSettings, L = J && J.lang && J.lang(); if (L && L !== 'ar' && J.t && J.i18nOk && J.i18nOk()) { var o = J.t(ar); return o && (o !== ar || (J.known && J.known(ar))) ? o : enS;   } } catch (e) {} return ar; }  
  function ic(name) { return '<svg class="ji" aria-hidden="true"><use href="' + SPRITE + name + '"/></svg>'; }
   
  function mountEditor(box) {
    if (!box || box._jt) return; box._jt = true;
    var addOpen = false;  
    var ecss = ".jt-row .j-row{gap:8px;padding-inline-end:6px}.jt-row .j-icon-btn{width:38px;height:38px}.jt-row .j-icon-btn[disabled]{opacity:.25}.jt-del{color:var(--j-c-red)!important}.jt-add{color:var(--j-tint)!important}.jt-start{font-size:var(--j-fs-footnote,13px);color:var(--j-tint);font-weight:600}.jt-select{font:inherit;color:var(--j-label-2);background:transparent;border:0;text-align:end;max-width:55%;-webkit-appearance:none;appearance:none;padding:6px 0}.jt-preview{margin:0 0 6px}.jt-preview nav{border-radius:var(--j-r-md,12px)}.jt-row.jt-flash .j-row{background:var(--j-fill-3)}#tabs .jt-row .j-row{min-height:46px;padding-top:5px;padding-bottom:5px}#tabs .jt-row .j-row__body{display:flex;flex-direction:column;gap:0;line-height:1.25}#tabs .jt-start{line-height:1.2}#tabs .j-section-footer{margin-top:6px}.jt-preview .j-tabbar a{min-height:50px}.jt-addtoggle .j-row__chev{transform:none!important;transition:transform .3s var(--j-ease,ease)}.jt-addtoggle[aria-expanded=\"true\"] .j-row__chev{transform:rotate(180deg)!important}.jt-addtoggle .j-row__value{font-variant-numeric:tabular-nums}.jt-addwrap{display:grid;grid-template-rows:0fr;transition:grid-template-rows .32s var(--j-ease,ease)}.jt-addwrap.is-open{grid-template-rows:1fr}.jt-addin{min-height:0;overflow:hidden}.jt-addin>.j-list{margin-top:8px}.jt-addwrap:not(.is-open) .jt-addin{visibility:hidden;transition:visibility 0s .32s}";
    var s = d.createElement('style'); s.textContent = ecss; d.head.appendChild(s);
    function draw(flashId) {
      var st = get(), n = st.list.length, more = ORDER.filter(function (id) { return st.list.indexOf(id) < 0; });
      var h = '<section class="j-section" id="tabs" aria-labelledby="h-tabs">' +
        '<h2 class="j-section-header" id="h-tabs">' + T('شريط التبويب', 'Tab bar') + ' · ' + n + '/' + MAX + '</h2>' +
        '<div class="jt-preview"><nav class="j-tabbar j-tabbar--static" aria-hidden="true" inert></nav></div>' +
        '<ul class="j-list has-icons">' + st.list.map(function (id, i) {
          var c = C[id];
          return '<li class="jt-row' + (id === flashId ? ' jt-flash' : '') + '" data-id="' + id + '"><div class="j-row">' +
            '<span class="j-row__icon" style="--c:var(--j-c-' + c[5] + ')">' + ic(c[1]) + '</span>' +
            '<span class="j-row__body"><span class="j-row__title">' + label(id) + '</span>' + (id === st.start ? '<span class="jt-start">' + T('صفحة البداية', 'Start page') + '</span>' : '') + '</span>' +
            '<button type="button" class="j-icon-btn jt-up" aria-label="' + T('تحريك للأمام', 'Move earlier') + '"' + (i === 0 ? ' disabled' : '') + '>' + ic('chevron-up') + '</button>' +
            '<button type="button" class="j-icon-btn jt-down" aria-label="' + T('تحريك للخلف', 'Move later') + '"' + (i === n - 1 ? ' disabled' : '') + '>' + ic('chevron-down') + '</button>' +
            '<button type="button" class="j-icon-btn jt-del" aria-label="' + T('إزالة', 'Remove') + ' ' + label(id) + '"' + (n <= MIN ? ' disabled' : '') + '>' + ic('minus') + '</button>' +
            '</div></li>';
        }).join('') + '</ul>' +
        '<p class="j-section-footer">' + T('حتى ' + MAX + ' تبويبات. اضغط مطولاً على شريط التبويب لفتح هذا الإعداد.', 'Up to ' + MAX + ' tabs. Long-press the tab bar to open this.')   + '</p></section>' +
        '<section class="j-section jt-addsec">' +
        (more.length ? '<ul class="j-list has-icons"><li><button type="button" class="j-row jt-addtoggle" aria-expanded="' + addOpen + '" aria-controls="jt-addlist">' +
          '<span class="j-row__icon" style="--c:var(--j-tint)">' + ic('plus') + '</span><span class="j-row__body"><span class="j-row__title">' + T('إضافة تبويب', 'Add a tab') + '</span></span>' +
          '<span class="j-row__value">' + more.length + '</span><svg class="ji j-row__chev" aria-hidden="true"><use href="' + SPRITE + 'chevron-down"/></svg></button></li></ul>' +
          '<div class="jt-addwrap' + (addOpen ? ' is-open' : '') + '" id="jt-addlist"><div class="jt-addin"><ul class="j-list has-icons">' + more.map(function (id) {
          var c = C[id];
          return '<li class="jt-row" data-id="' + id + '"><div class="j-row"><span class="j-row__icon" style="--c:var(--j-c-' + c[5] + ')">' + ic(c[1]) + '</span>' +
            '<span class="j-row__body"><span class="j-row__title">' + label(id) + '</span></span>' +
            '<button type="button" class="j-icon-btn jt-add" aria-label="' + T('إضافة', 'Add') + ' ' + label(id) + '"' + (n >= MAX ? ' disabled' : '') + '>' + ic('plus') + '</button></div></li>';
        }).join('') + '</ul></div></div>' : '') +
        (n >= MAX ? '<p class="j-section-footer">' + T('وصلت إلى الحد الأقصى (' + MAX + '). أزل تبويباً لإضافة غيره.', 'You have ' + MAX + ' tabs. Remove one to add another.') + '</p>' : '') + '</section>' +
        '<section class="j-section"><ul class="j-list"><li><label class="j-row"><span class="j-row__body"><span class="j-row__title">' + T('صفحة البداية', 'Start page') + '</span></span>' +
        '<select class="jt-select" id="jt-start">' + st.list.map(function (id) { return '<option value="' + id + '"' + (id === st.start ? ' selected' : '') + '>' + label(id) + '</option>'; }).join('') + '</select>' + ic('chevron-updown') + '</label></li>' +
        '<li><label class="j-row"><span class="j-row__body"><span class="j-row__title">' + T('شكل الشريط', 'Tab style') + '</span></span>' +  
        '<select class="jt-select" id="jt-look">' + [['both', T('أيقونات وكلمات', 'Icons + words')], ['icons', T('أيقونات فقط', 'Icons only')], ['words', T('كلمات فقط', 'Words only')]].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === look() ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' + ic('chevron-updown') + '</label></li>' +
        '<li><button type="button" class="j-row" id="jt-reset"' + (isDefault(st) ? ' disabled style="opacity:.4"' : '') + '><span class="j-row__body"><span class="j-row__title" style="color:var(--j-tint)">' + T('استعادة التبويبات الافتراضية', 'Restore default tabs') + '</span></span></button></li></ul>' +
        '</section>';
      box.innerHTML = h;
      render(box.querySelector('.jt-preview nav'), st);
      if (flashId) setTimeout(function () { var r = box.querySelector('.jt-flash'); if (r) r.classList.remove('jt-flash'); }, 450);
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.classList.contains('jt-addtoggle')) { addOpen = !addOpen; b.setAttribute('aria-expanded', String(addOpen)); var w = box.querySelector('.jt-addwrap'); if (w) w.classList.toggle('is-open', addOpen); return; }  
      var st = get(), row = b.closest('.jt-row'), id = row && row.getAttribute('data-id'), i = st.list.indexOf(id);
      if (b.id === 'jt-reset') { save({ list: DEF.slice(), start: 'prayer' }); draw(); return; }
      if (b.classList.contains('jt-up') && i > 0) { st.list.splice(i, 1); st.list.splice(i - 1, 0, id); }
      else if (b.classList.contains('jt-down') && i >= 0 && i < st.list.length - 1) { st.list.splice(i, 1); st.list.splice(i + 1, 0, id); }
      else if (b.classList.contains('jt-del') && st.list.length > MIN) st.list.splice(i, 1);
      else if (b.classList.contains('jt-add') && st.list.length < MAX && i < 0) st.list.push(id);
      else return;
      try { if (navigator.vibrate) navigator.vibrate(8); } catch (er) {}
      save(st); draw(b.classList.contains('jt-del') ? null : id);
      var again = box.querySelector('.jt-row[data-id="' + id + '"] .' + b.className.split(' ').filter(function (c) { return /^jt-/.test(c); })[0]);
      if (again && !again.disabled) again.focus();
    });
    box.addEventListener('change', function (e) { if (e.target.id === 'jt-look') { setLook(e.target.value); return; }   if (e.target.id === 'jt-start') { var st = get(); st.start = e.target.value; save(st); draw(); } });
    draw();
    if (root.location.hash === '#tabs') setTimeout(function () { var t = d.getElementById('tabs'); if (t) t.scrollIntoView({ block: 'start' }); }, 60);
  }

     
  var TK = 'jawna.tabs.keep', TKV = 'jawna.tabs.via';
  function tkRead() { try { var o = JSON.parse(root.sessionStorage.getItem(TK) || 'null'); return o && typeof o === 'object' && o.last && o.y ? o : { last: {}, y: {} }; } catch (e) { return { last: {}, y: {} }; } }
  function tkWrite(o) { try { root.sessionStorage.setItem(TK, JSON.stringify(o)); } catch (e) {} }
  function tkTab() { var st = get(), here = pageId(); return here && st.list.indexOf(here) >= 0 ? here : (here && PARENT[here] && st.list.indexOf(PARENT[here]) >= 0 ? PARENT[here] : null); }
  function tkHere() { return root.location.pathname + root.location.search + root.location.hash; }
  function tkRoot(id) { var a = d.createElement('a'); a.href = C[id][0]; return a.pathname + a.search + a.hash; }
  function tkQuran() { return /^\/(islam\/)?quran\//.test(root.location.pathname); }  
  root.addEventListener('pagehide', function () {
    try { var tab = tkTab(); if (!tab) return; var o = tkRead(), k = tkHere(); o.last[tab] = k; if (!tkQuran()) o.y[k] = Math.round(root.scrollY || 0); tkWrite(o); } catch (e) {}
  });
  function tkClick(nav) {
    if (nav._tk) return; nav._tk = true;
    nav.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target && e.target.closest ? e.target.closest('a[data-tab]') : null; if (!a || !nav.contains(a)) return;
      var id = a.getAttribute('data-tab'); if (!C[id]) return;
      var o = tkRead(), cur = tkTab(), home = tkRoot(id);
      if (id === cur) {  
        if (tkHere() === home) { e.preventDefault(); try { root.scrollTo({ top: 0, behavior: 'smooth' }); } catch (x) { root.scrollTo(0, 0); } return; }
        delete o.last[id]; o.y[home] = 0; tkWrite(o); return;
      }
      var to = o.last[id];
      if (to && to !== home && to.charAt(0) === '/' && to.charAt(1) !== '/') { a.setAttribute('href', to); setTimeout(function () { a.setAttribute('href', C[id][0]); }, 0); }  
      try { root.sessionStorage.setItem(TKV, to || home); } catch (x) {}
    }, true);
  }
  (function tkArrive() {
    var via = null; try { via = root.sessionStorage.getItem(TKV); root.sessionStorage.removeItem(TKV); } catch (e) { return; }
    if (!via || via !== tkHere() || tkQuran()) return;
    var y = tkRead().y[via]; if (!(y > 0)) return;
    try { root.history.scrollRestoration = 'manual'; } catch (e) {}
    (root.fawzHolds = root.fawzHolds || []).push(new Promise(function (done) {
      var t0 = Date.now();
      function go() { root.scrollTo(0, y); if (Math.abs((root.scrollY || 0) - y) < 2 || Date.now() - t0 > 800) return done(); root.requestAnimationFrame(go); }
      if (d.readyState === 'complete') go(); else root.addEventListener('load', go, { once: true });
    }));
  })();
     
  function snKeep(k) {
    try {
      var F = root.__fawzSnap; if (!F || F.on || !d.body || !k) return;  
      var b = d.body, parts = [], kids = b.children, i, c, sc = [];
      try { if ((JSON.parse(root.sessionStorage.getItem(F.SN + '.fast') || '{}') || {})[k]) return; } catch (x) {}  
      if (F.busy(b.querySelectorAll(F.BUSY))) return;  
      var vh = root.innerHeight || 800, vw = root.innerWidth || 400, D2 = d.implementation.createHTMLDocument('');  
      var trim = function (e, x) {
        var r = e.getBoundingClientRect();
        var side = r.width > 0 && (r.right < -vw / 2 || r.left > vw * 1.5);  
        if (side || r.bottom < -vh / 2 || r.top > vh * 1.5) {
          if (r.height > 0 && x.firstChild && root.getComputedStyle(e).display !== 'inline') { x.textContent = ''; if (side) { x.style.width = x.style.minWidth = r.width + 'px'; } x.style.height = r.height + 'px'; x.style.boxSizing = 'border-box'; x.style.overflow = 'hidden'; }
          return;
        }
        for (var j = 0, ek = e.children, xk = x.children; j < ek.length && j < xk.length; j++) trim(ek[j], xk[j]);
      };
      for (i = 0; i < kids.length; i++) {
        c = kids[i];
        if (/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT|DIALOG|IFRAME|LINK)$/.test(c.tagName) || c.id === 'fawz-snap') continue;
        if (c.matches('[role="dialog"],[aria-modal="true"],.j-toast,.j-sheet')) continue;
        var x = D2.importNode(c, true); trim(c, x); parts.push(x.outerHTML);  
      }
      var html = parts.join('').replace(/<(script|iframe|video|audio|canvas)\b[\s\S]*?<\/\1>/gi, '');
      if (html.length > 900000) return;
      Array.prototype.forEach.call(b.querySelectorAll('[id]'), function (x) { if (x.scrollTop > 0 || x.scrollLeft !== 0) sc.push([x.id, x.scrollTop, x.scrollLeft]); });
      var cs = root.getComputedStyle(b), r = b.getBoundingClientRect(), txt = b.innerText || '';
      var o = F.read();
      o[k] = { h: html, y: Math.round(root.scrollY || 0), sc: sc, n: txt.length, dash: /-{1,2}:-{2}/.test(txt),
        pad: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].join(' '), l: Math.round(r.left), w: Math.round(r.width), look: F.look(), t: Date.now() };
      var ks = Object.keys(o).sort(function (a, z) { return (o[z].t || 0) - (o[a].t || 0); }), tot = 0, keep = {};
      for (i = 0; i < ks.length && i < 6; i++) { tot += (o[ks[i]].h || '').length; if (tot > 3000000) break; keep[ks[i]] = o[ks[i]]; }
      try { root.sessionStorage.setItem(F.SN, JSON.stringify(keep)); }
      catch (x) { var one = {}; one[k] = o[k]; try { root.sessionStorage.setItem(F.SN, JSON.stringify(one)); } catch (y) { root.sessionStorage.removeItem(F.SN); } }
    } catch (e) {}
  }
  var snWas = tkTab() ? tkHere() : null;  
  if (root.__fawzSnap) root.__fawzSnap.hash = function () { snKeep(snWas); snWas = tkTab() ? tkHere() : null; };
   
  function snWho() { try { return (root.localStorage.getItem('fawz.sync.activeMember') || '') + '|' + (root.localStorage.getItem('fawz.acct.v1') || ''); } catch (e) { return ''; } }
  function snDrop() { try { root.sessionStorage.removeItem((root.__fawzSnap || {}).SN || 'jawna.tabs.snap'); } catch (e) {} }
  var snMe = snWho();
  try { var snOld = root.sessionStorage.getItem('jawna.tabs.snap.who'); if (snOld !== snMe) { if (snOld != null) snDrop(); root.sessionStorage.setItem('jawna.tabs.snap.who', snMe); } } catch (e) {}
  root.addEventListener('pagehide', function () {
    if (snWho() !== snMe) { snDrop(); snMe = snWho(); try { root.sessionStorage.setItem('jawna.tabs.snap.who', snMe); } catch (e) {} return; }
    if (tkTab()) snKeep(tkHere());
  });
  root.JawnaTabs = { menuMode: MENU, menuItems: menuItems,   look: look, setLook: setLook,   get: get, save: save, catalog: C, MAX: MAX, MIN: MIN, defaults: DEF.slice(), mountEditor: mountEditor, render: render, on: function (fn) { listeners.push(fn); } };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', renderAll); else renderAll();
  root.addEventListener('storage', function (e) { if (e.key === KEY) renderAll(); });
  root.addEventListener('hashchange', function () {    
    try { var st = get(), here = pageId(), cur = here && st.list.indexOf(here) >= 0 ? here : (here && PARENT[here] && st.list.indexOf(PARENT[here]) >= 0 ? PARENT[here] : null);
      Array.prototype.forEach.call(bars(), function (nav) { Array.prototype.forEach.call(nav.querySelectorAll('a[data-tab]'), function (a) { if (a.getAttribute('data-tab') === cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }); } catch (e) {}
  });
  root.addEventListener('pageshow', function (e) { if (e.persisted) renderAll(); });
})(typeof window !== 'undefined' ? window : globalThis);
 (function(d){if(!d)return;var st=d.createElement('style');st.textContent='a,img,button,[role=button]{-webkit-touch-callout:none}';(d.head||d.documentElement).appendChild(st);})(typeof document!=='undefined'?document:null);
 (function(d){if(!d)return;var st=d.createElement('style');st.textContent='html,body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}input,textarea,select,[contenteditable],[contenteditable] *{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}';(d.head||d.documentElement).appendChild(st);})(typeof document!=='undefined'?document:null);


(function (root) {
  var S = root.JawnaSettings, d = root.document; if (!S || !d) return;
  var CORE = '/alarm/alarm-core.js?v=088d60c1b15b', DEF_NAME = 'قرب العين (تقريبي)', PLACE_KEY = 'jawna-alarm-place';
  var FAIL = 'jawna.place.fail', MANUAL = 'jawna.place.manual', SEEN = 'jawna.place.at', DAY = 864e5;
  var cbs = [], busy = false, checking = false, geoPermission = 'unknown';
  function store() { try { return root.localStorage || null; } catch (e) { return null; } }
  function sget(k) { var s = store(); try { return s ? s.getItem(k) : null; } catch (e) { return null; } }
  function sset(k, v) { var s = store(); try { if (!s) return false; if (v == null) s.removeItem(k); else s.setItem(k, String(v)); return true; } catch (e) { return false; } }
  function T(a, e) { try { var L = S.lang && S.lang(); if (L === 'en') return e; if (L === 'ar' || !L || !S.i18nOk || !S.i18nOk()) return a; var o = S.t ? S.t(a) : a; return o && (o !== a || (S.known && S.known(a))) ? o : e; } catch (x) { return a; } }    
  function label(p) {
    p = p || S.place();
    if (p.isDefault) return DEF_NAME;
    if (S.lang() === 'ar') {
      var city = S.uaeCities.find(function (c) { return c.id === p.id || c.nameEn === p.name; });
      if (city && city.name) return city.name.replace(/ابو ظبي/g, 'أبوظبي');  
    }
    return p.name || 'موقعي';
  }
  function withCore(fn, fail) {
    if (root.JawnaAlarmCore && root.JawnaAlarmCore.placeSheet) return fn(root.JawnaAlarmCore);
    var s = d.createElement('script'); s.src = CORE;
    s.onload = function () { if (root.JawnaAlarmCore && root.JawnaAlarmCore.placeSheet) fn(root.JawnaAlarmCore); else if (fail) fail(); };
    if (fail) s.onerror = fail;
    (d.head || d.documentElement).appendChild(s);
  }
  function pick(onDone) {
    withCore(function (C) {
      var UI = root.JawnaUI; if (!UI || !UI.sheet) return;
      C.placeSheet(UI, C.loadPlace(), function (p) {   sset(FAIL, null); if (onDone) try { onDone(p); } catch (e) {} });
    }, function () { if (root.JawnaUI) root.JawnaUI.toast(T('تعذّر التحميل', 'Could not load')); });
  }
   
  var TOWNS = [
    ['دبي', 25.2048, 55.2708], ['أبوظبي', 24.4539, 54.3773], ['الشارقة', 25.3463, 55.4209], ['عجمان', 25.4052, 55.5136],
    ['أم القيوين', 25.5647, 55.5552], ['رأس الخيمة', 25.8007, 55.9762], ['الفجيرة', 25.1288, 56.3265], ['العين', 24.2075, 55.7447],
    ['خورفكان', 25.339, 56.356], ['كلباء', 25.074, 56.355], ['دبا', 25.592, 56.261], ['حتا', 24.796, 56.118], ['الذيد', 25.288, 55.881],
    ['الرويس', 24.11, 52.73], ['مدينة زايد', 23.655, 53.704], ['ليوا', 23.12, 53.77], ['غياثي', 23.835, 52.81], ['المرفأ', 24.096, 53.444],
    ['مكة المكرمة', 21.4225, 39.8262], ['المدينة المنورة', 24.4672, 39.6111], ['الرياض', 24.7136, 46.6753], ['جدة', 21.4858, 39.1925],
    ['الدمام', 26.4207, 50.0888], ['الخبر', 26.2172, 50.1971], ['الطائف', 21.2703, 40.4158], ['الدوحة', 25.2854, 51.531],
    ['الكويت', 29.3759, 47.9774], ['المنامة', 26.2285, 50.586], ['مسقط', 23.588, 58.3829], ['صلالة', 17.0151, 54.0924], ['صحار', 24.346, 56.709],
    ['القاهرة', 30.0444, 31.2357], ['عمّان', 31.9454, 35.9284], ['القدس', 31.7683, 35.2137], ['إسطنبول', 41.0082, 28.9784],
    ['كراتشي', 24.8607, 67.0011], ['كوالالمبور', 3.139, 101.6869], ['جاكرتا', -6.2088, 106.8456], ['لندن', 51.5074, -0.1278],
    ['باريس', 48.8566, 2.3522], ['نيويورك', 40.7128, -74.006]
  ];
  function km(a, b, c, e) { var r = Math.PI / 180, x = (e - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return Math.sqrt(x * x + y * y) * 6371; }
  function nearName(lat, lon) {
    var best = null, bd = 30;
    for (var i = 0; i < TOWNS.length; i++) { var k = km(lat, lon, TOWNS[i][1], TOWNS[i][2]); if (k < bd) { bd = k; best = TOWNS[i][0]; } }
    return best;
  }
  function native() { try { return !!(root.Capacitor && root.Capacitor.isNativePlatform && root.Capacitor.isNativePlatform()); } catch (e) { return false; } }
  

  var MINE = ['موقعي الحالي', 'My location'], WV = 'acd09fc6e121', naming = false;
  function nameFar() {
    var p = S.place(), lg = S.lang ? S.lang() : 'ar';
    if (naming || !p || p.isDefault || !p.auto || (p.name && MINE.indexOf(p.name) < 0 && p.name !== T(MINE[0], MINE[1])) || !root.fetch) return;
    naming = true;
    var get = function (n) { return root.fetch('/islam/places/' + n + '.json?v=' + WV).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); };
    Promise.all([get('world'), lg === 'en' ? [''] : get(lg).catch(function () { return ['']; })]).then(function (r) {
      naming = false;
      var c = r[0].c, own = String(r[1][0] || '').split('|'), bi = -1, bd = 40, i, k;
      for (i = 0; i < c.length; i++) if (Math.abs(c[i][2] - p.lat) < 0.5) { k = km(p.lat, p.lon, c[i][2], c[i][3]); if (k < bd) { bd = k; bi = i; } }
      var q = S.place(); if (bi < 0 || q.isDefault || !q.auto || q.lat !== p.lat || q.lon !== p.lon) return;
      q = { lat: q.lat, lon: q.lon, name: own[bi] || c[bi][1], id: 'here', auto: true };
      if (!sset(PLACE_KEY, JSON.stringify(q))) return;
      if (root.JawnaAlarmCore && root.JawnaAlarmCore.setPlace) try { root.JawnaAlarmCore.setPlace(q); } catch (e) {}
      cbs.slice().forEach(function (fn) { try { fn(q); } catch (e) {} });
      try { root.dispatchEvent(new CustomEvent('jawna-place', { detail: q })); } catch (e) {}
      try { root.dispatchEvent(new StorageEvent('storage', { key: PLACE_KEY })); } catch (e) {}
    }, function () { naming = false; });
  }
  function nameSoon() { setTimeout(nameFar, 1200); }
  root.addEventListener('jawna-place', nameSoon); if (d.readyState === 'complete') nameSoon(); else root.addEventListener('load', nameSoon);
  function fire(p, manual) {
    cbs.slice().forEach(function (fn) { try { fn(p); } catch (e) {} });
    try { root.dispatchEvent(new CustomEvent('jawna-place', { detail: p })); } catch (e) {}
    try { root.dispatchEvent(new StorageEvent('storage', { key: PLACE_KEY })); } catch (e) {}
    try { if (S.reresolvePlace) S.reresolvePlace(); } catch (e) {}  
    try { var R = root.JawnaReminders; if (R && R.changed) R.changed(); } catch (e) {}
    nsync(true);
    drawHints();
  }
   
   
   
  function withAdhan(fn, fail) {
    if (root.adhan) return fn();
    var s = d.createElement('script'); s.src = '/alarm/adhan.min.js?v=7a1a69cd4f59c04e6b41d0f0b6d51178d2c8fe18f41b82dffee1641676aa7822'; s.onload = function () { if (root.adhan) fn(); else if (fail) fail(); }; if (fail) s.onerror = fail;  
    (d.head || d.documentElement).appendChild(s);
  }
  var nsT = null;
  var nsForced = false, nsDone = null;
  function nsync(force, done) {
    if (force && root.JawnaReminders) root.JawnaReminders.changed();
    if (force) nsForced = true;
    if (done) nsDone = done;
    clearTimeout(nsT);
    nsT = setTimeout(function () {
      var forced = nsForced, callback = nsDone;
      nsForced = false; nsDone = null;
      nsync1(forced, callback);
    }, 500);
  }
  function nsync1(force, done) {
    function fail() { if (done) done(false); }
    var P = root.Capacitor && root.Capacitor.Plugins;
    if (!native() && !(P && P.JawnaAlarm)) return webPush(force);  
    if (!P || !P.JawnaAlarm || /^\/alarm\//.test(root.location.pathname)) return fail();
    if (!force && Date.now() - (Number(sget('jawna.alarm.nativeSync')) || 0) < 6 * 3600e3) return;
    var denied = false;
    var go = function () { withAdhan(function () { withCore(function (C) { try { if (!C.refreshNative || !C.refreshNative(denied ? fail : done)) fail(); } catch (e) { fail(); } }, fail); }, fail); };
    function checkAlarm() {
      if (!done || !P.JawnaAlarm.permissionsStatus) return go();
      Promise.resolve().then(function () { return P.JawnaAlarm.permissionsStatus(); }).then(function (p) {
         
        denied = !!(p && ((p.sdk >= 31 && p.exact === false) || (p.sdk >= 33 && p.notifications === false)));
        go();
      }, function () { denied = true; go(); });
    }
    var LN = P.LocalNotifications;
    if (LN && LN.checkPermissions) Promise.resolve().then(function () { return LN.checkPermissions(); }).then(function (r) { if (r && r.display === 'granted') checkAlarm(); else fail(); }, fail);
    else checkAlarm();
  }
   
  var WP = '/islam/ui/webpush.js?v=74fe53fd5549';
  function withPush(fn) {
    if (root.FawzWebPush) return fn(root.FawzWebPush);
    var s = d.createElement('script'); s.src = WP; s.onload = function () { if (root.FawzWebPush) fn(root.FawzWebPush); };
    (d.head || d.documentElement).appendChild(s);
  }
  function webPush(force) {
    var N = root.Notification;
    if (!N || !root.isSecureContext || !('PushManager' in root) || !(N.permission === 'granted' || (N.permission === 'denied' && sget('jawna.prayer.pushOn')))) return;
    withAdhan(function () { withCore(function (C) { withPush(function (W) { W.sync(C, force); }); }); });
  }
   
  S.webPushAsk = function () {
    var N = root.Notification; if (native() || !N || N.permission !== 'default' || !root.isSecureContext || !('PushManager' in root)) return;
    try { var r = N.requestPermission(); if (r && r.then) r.then(function (v) { if (v === 'granted') nsync(true); }, function () {}); } catch (e) {}
  };
  function hint() {
    if (!S.place().isDefault) return '';  
    return sget(FAIL) || geoPermission !== 'granted' ? T('مواقيت العين · اختر مدينتك', 'Al Ain times · set your city') : '';  
  }
   
  function autoLocate(force, onDone, onFail) {
    var n = root.navigator || {}, g = n.geolocation, p = S.place();
    if (busy || checking) return false;
    if (!force) {
      if (sget(MANUAL) === '1' && !p.isDefault && !p.auto) return false;  
      var f = null; try { f = JSON.parse(sget(FAIL)); } catch (e) {}
      if (p.isDefault) { if (f && f.code === 1 && Date.now() - (f.t || 0) < DAY) return false; }
      else if (p.auto && Date.now() - (Number(sget(SEEN)) || 0) < DAY / 2) return false;  
    }
    if (!g) { sset(FAIL, JSON.stringify({ t: Date.now(), code: 2 })); drawHints(); if (onFail) onFail(); return false; }
    var refresh = !force && !p.isDefault;
    var go = function (Geo) {
      busy = true;
      var ok = function (pos) {
        busy = false; geoPermission = 'granted';
        var lat = Math.round(pos.coords.latitude * 100) / 100, lon = Math.round(pos.coords.longitude * 100) / 100;
        var cur = S.place(), same = !cur.isDefault && cur.lat === lat && cur.lon === lon;
        var np = { lat: lat, lon: lon, name: nearName(lat, lon) || 'موقعي الحالي', id: 'here', auto: true };
        if (!same && !sset(PLACE_KEY, JSON.stringify(np))) {
          if (onFail) onFail({ storage: true });
          if (force && root.JawnaUI) root.JawnaUI.toast(T('لم يُحفظ التغيير', 'The change was not saved.'), {icon:'info'});
          return;
        }
        sset(SEEN, Date.now()); sset(FAIL, null);
        if (force) sset(MANUAL, null);
        if (same) { drawHints(); if (onDone) onDone(cur); return; }
        if (root.JawnaAlarmCore && root.JawnaAlarmCore.setPlace) try { root.JawnaAlarmCore.setPlace(np); } catch (e) {}
        fire(np, false);
        if (onDone) try { onDone(np); } catch (e) {}
      };
      var fail = function (err) {
        busy = false;
        if (!refresh) { sset(FAIL, JSON.stringify({ t: Date.now(), code: err && err.code || 2 })); drawHints(); }
        if (onFail) onFail(err);
      };
      var options = { enableHighAccuracy: false, timeout: 20000, maximumAge: 30 * 60000 };
       
      if (Geo && Geo.getCurrentPosition) {
        try { Geo.getCurrentPosition(options).then(ok, function (e) { fail({ code: /denied|permission/i.test(String(e && e.message || e)) ? 1 : 2 }); }); } catch (e) { fail(e); }
      } else g.getCurrentPosition(ok, fail, options);
    };
    var tapped = force && (!n.userActivation || n.userActivation.isActive);
    if (tapped) { go(); return true; }
    checking = true;
    var placeBeforeCheck = sget(PLACE_KEY), manualBeforeCheck = sget(MANUAL);
    var Geo = native() && root.Capacitor && root.Capacitor.Plugins && root.Capacitor.Plugins.Geolocation;
    var check;
    try {
      if (Geo && Geo.checkPermissions) check = Geo.checkPermissions().then(function (r) { return r && (r.location === 'granted' || r.coarseLocation === 'granted') ? 'granted' : (r && r.location || 'unknown'); });
      else if (n.permissions && n.permissions.query) check = n.permissions.query({ name: 'geolocation' }).then(function (r) { return r && r.state || 'unknown'; });
    } catch (e) {}
    Promise.resolve(check || 'unknown').then(function (state) {
      checking = false; geoPermission = state;
      if (placeBeforeCheck !== sget(PLACE_KEY) || manualBeforeCheck !== sget(MANUAL)) {
        drawHints();
        if (onDone) onDone(S.place());
      } else if (state === 'denied') {
        drawHints();
        if (onFail) onFail({ code: 1 });
      } else go(Geo);  
    }, function () { checking = false; geoPermission = 'unknown'; drawHints(); if (onFail) onFail({ code: 2 }); });
    return true;
  }
  

  var AREA_KEY = 'jawna.place.area', areaBusy = '';
  function cellOf(p) { return (+p.lat).toFixed(2) + ',' + (+p.lon).toFixed(2); }
  function areaLabel(a) { var L = (S.lang && S.lang() !== 'ar' ? a.en : a.ar) || a.ar || {};   return String(areaDistrict(L) || L.city || '').slice(0, 40); }
   
  function areaDistrict(L) { var x = L && L.district || '', g = S.lang ? S.lang() : 'ar'; return !x || /[A-Za-z\u0621-\u064a]/.test(x) || (['ru', 'kk', 'ky', 'tg'].indexOf(g) >= 0 && /[\u0400-\u04ff]/.test(x)) ? x : ''; }
  S.areaDistrict = areaDistrict;
  function applyArea(a) {
    var nm = areaLabel(a), cur = null; if (!nm) return;
    try { cur = JSON.parse(sget(PLACE_KEY)); } catch (e) {}
    if (!cur || cur.id !== 'here' || cellOf(cur) !== a.k || cur.name === nm) return;
    cur.name = nm; if (sset(PLACE_KEY, JSON.stringify(cur))) fire(cur, false);
  }
   
  function placeReq(k) {
    var w = root, c = w.__fzPlaceReq; if (c && c.k === k) return c.p;
    var p = root.fetch('/islam/api/place?lat=' + k.split(',')[0] + '&lon=' + k.split(',')[1], { credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : null; });
    w.__fzPlaceReq = { k: k, p: p };
    p.then(function (j) { if (!j && w.__fzPlaceReq && w.__fzPlaceReq.p === p) w.__fzPlaceReq = null; }, function () { if (w.__fzPlaceReq && w.__fzPlaceReq.p === p) w.__fzPlaceReq = null; });
    return p;
  }
  function areaFor(p) {
    if (!p || p.isDefault || p.id !== 'here' || !isFinite(p.lat) || !root.fetch) return;
    var k = cellOf(p), a = null; try { a = JSON.parse(sget(AREA_KEY)); } catch (e) {}
    if (a && a.k === k && a.ar && Date.now() - (a.t || 0) < 30 * DAY) return applyArea(a);
    if (areaBusy === k || (root.navigator && root.navigator.onLine === false)) return;
    areaBusy = k;
    placeReq(k).then(function (j) {
      if (!j || !j.ar || !j.en || !(j.ar.city || j.ar.district)) { setTimeout(function () { areaBusy = ''; }, 60000); return; }
      areaBusy = ''; var e = { k: k, t: Date.now(), ar: j.ar, en: j.en }; sset(AREA_KEY, JSON.stringify(e)); applyArea(e);
    }, function () { setTimeout(function () { areaBusy = ''; }, 60000); });
  }
   
  function askOnce(onDone) { if (onDone) cbs.push(onDone); return false; }
   
  function tapPlace(onDone) {
    if (!hint()) return pick(onDone);
    var UI = root.JawnaUI;
    autoLocate(true, function (p) { if (UI && UI.toast) UI.toast(T('المواقيت لـ', 'Times for ') + label(p), { icon: 'location' }); if (onDone) onDone(p); }, function () { pick(onDone); });
  }
   
  function drawHints() { try { root.dispatchEvent(new CustomEvent('jawna-place-hint')); } catch (e) {} }
  S.placeChanged = function (p) { fire(p, true); };  
  S.pickOtherCity = function(onDone) { withCore(function(C) { C.placeSheet(root.JawnaUI, null, onDone, {selectOnly:true,title:S.t('إضافة مدينة')}); }); };
  S.placeLabel = label; S.pickPlace = pick; S.askPlaceOnce = askOnce; S.DEFAULT_PLACE_NAME = DEF_NAME;
  S.autoLocate = autoLocate; S.tapPlace = tapPlace; S.placeHint = hint; S.nearName = nearName; S.onPlace = function (fn) { cbs.push(fn); };
  cbs.push(function (p) { areaFor(p); }); setTimeout(function () { try { areaFor(S.place()); } catch (e) {} }, 1200);  
   
  

  function prayed() {
    var C0 = root.Capacitor, ok = false;
    try { var H = native() && C0.PluginHeaders; if (H) for (var i = 0; i < H.length; i++) if (H[i] && H[i].name === 'JawnaAlarm') { ok = (H[i].methods || []).some(function (m) { return m && m.name === 'takePrayed'; }); break; } } catch (e) {}
    if (ok) withCore(function (C) { if (C.takePrayed) try { C.takePrayed(); } catch (e) {} });
  }
  d.addEventListener('visibilitychange', function () { if (d.visibilityState === 'visible') prayed(); });
  function start() { setTimeout(function () { if (S.autoLocCheck) S.autoLocCheck('open'); else autoLocate(false);   }, 600); setTimeout(function () { nsync(false); }, 2500); setTimeout(prayed, 900); }
  root.addEventListener('fawz-notifications-allowed', function () { nsync(true); });
  if (S.on) S.on('prayer', function () { nsync(true); });
  S.nativeSync = nsync;
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
})(typeof window !== 'undefined' ? window : globalThis);
 


(function (root) {
  var S = root.JawnaSettings; if (!S || S.mosquesNear) return;
  var L = [], TTL = 5 * 60000;
  function m(a, b, c, e) { var r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((e - b) * r / 2), h = x * x + Math.cos(a * r) * Math.cos(c * r) * y * y; return 2 * 6371008 * Math.asin(Math.min(1, Math.sqrt(h))); }
  function cut(en, lat, lon, r, auto) {
    var d = en.d, list = d && Array.isArray(d.mosques) ? d.mosques : null; if (!list) return null;
    var cov = +d.r || 0; if (list.length >= 100) cov = Math.min(cov, m(en.lat, en.lon, list[list.length - 1].lat, list[list.length - 1].lon));
    var off = m(en.lat, en.lon, lat, lon), rr = r;
    for (;;) {
      if (off + rr > cov) return null;
      var out = list.map(function (x) { var y = {}; for (var k in x) y[k] = x[k]; y.distance = Math.round(m(lat, lon, x.lat, x.lon)); return y; })
        .filter(function (x) { return x.distance <= rr; }).sort(function (a, b) { return a.distance - b.distance; }).slice(0, 100);
      if (!auto || out.length >= 30 || rr >= 30000) { var o = {}; for (var k in d) o[k] = d[k]; o.mosques = out; o.r = rr; return o; }
      rr = Math.min(30000, rr * 2);
    }
  }
  function own(lat, lon, r, auto, q) {
    var en = { lat: lat, lon: lon, r: r, auto: auto, t: Date.now(), d: null };
    en.p = root.fetch('/islam/api/mosques?lat=' + q[0] + '&lon=' + q[1] + '&r=' + r + (auto ? '&auto=1' : ''), { headers: { Accept: 'application/json' }, credentials: 'omit' })
      .then(function (res) { if (!res.ok) throw new Error('status ' + res.status); return res.json(); })
      .then(function (d) { en.d = d; return d; }, function (e) { var i = L.indexOf(en); if (i >= 0) L.splice(i, 1); throw e; });
    L.push(en); if (L.length > 6) L.shift();
    return en.p;
  }
   
  S.mosquesNear = function (lat, lon, r, auto) {
    var q = [String(lat), String(lon)]; lat = +lat; lon = +lon; r = +r; auto = !!auto;
    var now = Date.now(), wait = null;
    for (var i = L.length - 1; i >= 0; i--) {
      var en = L[i]; if (now - en.t > TTL) continue;
      if (en.d) { var c = cut(en, lat, lon, r, auto); if (c) return Promise.resolve(c); }
      else if (!wait && (en.auto || m(en.lat, en.lon, lat, lon) + r <= en.r)) wait = en;
    }
    if (!wait) return own(lat, lon, r, auto, q);
    return wait.p.then(function () { return cut(wait, lat, lon, r, auto) || own(lat, lon, r, auto, q); }, function () { return own(lat, lon, r, auto, q); });
  };
})(typeof window !== 'undefined' ? window : globalThis);


(function (root) {
  var S = root.JawnaSettings, d = root.document; if (!S || !d || S.autoLocCheck) return;
  var PLACE_KEY = 'jawna-alarm-place', MANUAL = 'jawna.place.manual', AUTO = 'jawna.place.autoUpd', LAST = 'jawna.loc.check', TZK = 'jawna.tz.last';
  var MUTE = 'jawna.prayer.mute', MOSQ = 'jawna.prayer.mosqueMute', ATM = 'jawna.prayer.atMosque', NEAR = 'jawna.mosques.near';
  var GAP = 15 * 60000, WIN = 90 * 60000, busy = false;
  function sget(k) { try { return root.localStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { if (v == null) root.localStorage.removeItem(k); else root.localStorage.setItem(k, String(v)); return true; } catch (e) { return false; } }
  function T(a, e) { try { var L = S.lang && S.lang(); if (L === 'en') return e; if (L === 'ar' || !L || !S.i18nOk || !S.i18nOk()) return a; var o = S.t ? S.t(a) : a; return o && (o !== a || (S.known && S.known(a))) ? o : e; } catch (x) { return a; } }    
  

  function sheetOpen() { return !!d.querySelector('.fz-more:not([hidden]), .j-scrim.is-on, .j-sheet.is-on'); }
  (function () { try { var st = d.createElement('style'); st.textContent = 'body:has(.fz-more:not([hidden])) .j-toast{opacity:0!important;visibility:hidden!important}';   (d.head || d.documentElement).appendChild(st); } catch (e) {} })();
  function toast(t, ic) { var UI = root.JawnaUI, n = 0; if (!UI || !UI.toast) return; (function go() { if (sheetOpen()) { if (n++ < 60) setTimeout(go, 500); return; } try { UI.toast(t, { icon: ic || 'location' }); } catch (e) {} })(); }
  function meters(a, b, c, e) { var r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((e - b) * r / 2), h = x * x + Math.cos(a * r) * Math.cos(c * r) * y * y; return 2 * 6371008 * Math.asin(Math.min(1, Math.sqrt(h))); }
  function devTz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } }
  function native() { try { return !!(root.Capacitor && root.Capacitor.isNativePlatform && root.Capacitor.isNativePlatform()); } catch (e) { return false; } }
  function geo() { return native() && root.Capacitor.Plugins && root.Capacitor.Plugins.Geolocation || null; }
  function manualCity() { var p = S.place(); return sget(MANUAL) === '1' && !p.isDefault && !p.auto; }
  function autoOn() { return sget(AUTO) !== '0' && !manualCity(); }
  function mosqueOn() { return sget(MOSQ) !== '0'; }
  function atMosque() { var a = null; try { a = JSON.parse(sget(ATM)); } catch (e) {} return a && a.t && Date.now() - a.t < WIN ? a : null; }
  function changed() { try { root.dispatchEvent(new CustomEvent('fawz-quiet')); } catch (e) {} }
  function resync() { if (S.nativeSync) try { S.nativeSync(true); } catch (e) {} }
  function permission() {
    var G = geo(), n = root.navigator || {};
    try {
      if (G && G.checkPermissions) return G.checkPermissions().then(function (r) { return r && (r.location === 'granted' || r.coarseLocation === 'granted') ? 'granted' : (r && r.location || 'unknown'); }, function () { return 'unknown'; });
      if (n.permissions && n.permissions.query) return n.permissions.query({ name: 'geolocation' }).then(function (r) { return r && r.state || 'unknown'; }, function () { return 'unknown'; });
    } catch (e) {}
    return Promise.resolve('unknown');
  }
   
  function fix() {
    var G = geo(), g = root.navigator && root.navigator.geolocation, o = { enableHighAccuracy: false, timeout: 15000, maximumAge: 2 * 60000 };
    var take = function (pos) { return { lat: pos.coords.latitude, lon: pos.coords.longitude, acc: pos.coords.accuracy }; };
    if (G && G.getCurrentPosition) return G.getCurrentPosition(o).then(take);
    if (!g) return Promise.reject(new Error('no geolocation'));
    return new Promise(function (ok, no) { g.getCurrentPosition(function (p) { ok(take(p)); }, no, o); });
  }
  function movePlace(f, tzMoved) {
    var p = S.place(), first = !!p.isDefault, dist = p.isDefault ? Infinity : meters(p.lat, p.lon, f.lat, f.lon);
    sset('jawna.place.at', Date.now());
    if (dist < 1500) return false;
    var lat = Math.round(f.lat * 100) / 100, lon = Math.round(f.lon * 100) / 100;
    var np = { lat: lat, lon: lon, name: (S.nearName && S.nearName(lat, lon)) || T('موقعي الحالي', 'My location'), id: 'here', auto: true };
    if (!sset(PLACE_KEY, JSON.stringify(np))) return false;
    sset(MANUAL, null); sset('jawna.place.fail', null);
    if (root.JawnaAlarmCore && root.JawnaAlarmCore.setPlace) try { root.JawnaAlarmCore.setPlace(np); } catch (e) {}
    if (S.placeChanged) S.placeChanged(np); else resync();
     
     
     
     
     
     
    if (first && /^\/(?:islam\/)?(?:zakat|books|hajj|inspire|water|adhkar|hadith|quran|tasmee|hifz|words|contact|about|download|privacy|learn|cards|tools|qtools|calendar|widgets|settings|today|qibla|reminders|home|ramadan|alarm|helpers|hifzplus|charity|fatwa|feqh|aqeeda)\//.test((root.location && root.location.pathname) || '')) return true;
    if (dist >= 15000 || tzMoved) setTimeout(function () { var cp = S.place(), nm = cp && cp.id === 'here' && cp.name || np.name; toast(first ? T('تم تحديد موقعك: ', 'Location set: ') + nm : T('تم تحديث موقعك: ', 'Location updated: ') + nm + T(' · المواقيت والتنبيهات محدّثة', ' · times and alerts updated')); }, 1500);  
    return true;
  }
  function nearList(f) {
    var k = (Math.round(f.lat * 50) / 50).toFixed(2) + ',' + (Math.round(f.lon * 50) / 50).toFixed(2), c = null;
    try { c = JSON.parse(sget(NEAR)); } catch (e) {}
    var old = c && Array.isArray(c.list) ? c.list : [];
    if (c && c.k === k && Date.now() - (c.t || 0) < 7 * 864e5) return Promise.resolve(old);
    if (!root.fetch || (root.navigator && root.navigator.onLine === false)) return Promise.resolve(c && c.k === k ? old : []);
    var ll = k.split(',');
    return (S.mosquesNear ? S.mosquesNear(ll[0], ll[1], 2500, false).then(null, function () { return null; }) : root.fetch('/islam/api/mosques?lat=' + ll[0] + '&lon=' + ll[1] + '&r=2500', { credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : null; })).then(function (j) {  
      if (!j || !Array.isArray(j.mosques)) return c && c.k === k ? old : [];
      var list = j.mosques.filter(function (x) { return isFinite(x.lat) && isFinite(x.lon); }).slice(0, 100).map(function (x) {
        return [Math.round(x.lat * 1e5) / 1e5, Math.round(x.lon * 1e5) / 1e5, String(x.name || x.nameEn || '').slice(0, 40)];
      });
      sset(NEAR, JSON.stringify({ k: k, t: Date.now(), list: list }));
      return list;
    }, function () { return c && c.k === k ? old : []; });
  }
   
  function mosqueCheck(f) {
    return nearList(f).then(function (list) {
      var best = null, bd = Infinity, was = atMosque();
      list.forEach(function (x) { var m = meters(f.lat, f.lon, x[0], x[1]); if (m < bd) { bd = m; best = x; } });
      var good = f.acc == null || f.acc <= 250, at = !!best && bd <= 150 && good;
      if (at) {
        sset(ATM, JSON.stringify({ t: Date.now(), lat: Math.round(f.lat * 1e5) / 1e5, lon: Math.round(f.lon * 1e5) / 1e5, name: best[2], d: Math.round(bd) }));
        if (!was) toast(T('أنت في المسجد: تنبيهات الصلاة صامتة', 'At the mosque: prayer alerts are silent'), 'bell-slash');
        resync(); changed();
      } else if (was && good && bd > 300) { sset(ATM, null); resync(); changed(); }
      return at;
    });
  }
  function check(why) {
    var tz = devTz(), last = sget(TZK), tzMoved = !!(tz && last && last !== tz);
    if (tz && tz !== last) sset(TZK, tz);
    if (tzMoved) resync();  
    var wantLoc = autoOn(), wantMosq = mosqueOn();
    if (busy || (!wantLoc && !wantMosq)) return;
    if (why !== 'force' && !tzMoved && Date.now() - (+sget(LAST) || 0) < GAP) return;
    busy = true;
    permission().then(function (st) {
      if (st !== 'granted') {
        busy = false;
         
        if (why === 'open' && S.place().isDefault && S.autoLocate) S.autoLocate(false);
        return;
      }
      sset(LAST, Date.now());
      return fix().then(function (f) {
        busy = false;
        if (wantLoc) movePlace(f, tzMoved);
        if (wantMosq) mosqueCheck(f);
      });
    }).catch(function () { busy = false; });
  }
  S.autoLocCheck = check;
  S.prayerQuiet = { muteOn: function () { return sget(MUTE) === '1'; }, mosqueOn: mosqueOn, atMosque: atMosque, autoOn: autoOn };
  d.addEventListener('visibilitychange', function () { if (d.visibilityState === 'visible') setTimeout(function () { check('resume'); }, 400); });

   
  function iconHref() { var u = d.querySelector('use[href*="icons.svg"]'); return u ? u.getAttribute('href').split('#')[0] : '/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21'; }
  function row(id, icon, color, title, sub, on) {
    return '<li data-fpm="' + id + '"><label class="j-row" for="fpm-' + id + '"><span class="j-row__icon" style="--c:var(--j-c-' + color + ')"><svg class="ji" aria-hidden="true"><use href="' + iconHref() + '#i-' + icon + '"/></svg></span>' +
      '<span class="j-row__body"><span class="j-row__title" data-no-i18n>' + title + '</span><span class="j-row__sub" data-no-i18n id="fpm-' + id + '-s">' + sub + '</span></span>' +
      '<input type="checkbox" class="j-switch is-tinted" role="switch" id="fpm-' + id + '"' + (on ? ' checked' : '') + '></label></li>';
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mosqueSub() {
    var m = mosqueOn() && atMosque();
    if (m) return T('أنت الآن عند ', 'Now at ') + esc(m.name || T('مسجد', 'a mosque')) + T(': التنبيه صامت', ': alerts are silent');
    return T('يُكتم التنبيه هناك', 'Alerts go quiet there')  ;
  }
  function rowsQuiet() {
    return row('mute', 'bell-slash', 'red', T('كتم الأذان', 'Mute adhan'), T('إشعار صامت فقط', 'Silent notice only')  , sget(MUTE) === '1') +
      row('mosque', 'mosque', 'emerald', T('صامت تلقائيًا في المسجد', 'Silent at the mosque'), mosqueSub(), mosqueOn());
  }
  function rowLoc() { return row('loc', 'location-arrow', 'teal', T('تحديث الموقع تلقائيًا', 'Follow my location'), T('عند السفر تتحدث المواقيت والتنبيهات وحدها', 'Updates as you travel'), autoOn()); }  
  function refresh() {
    var x;
    if ((x = d.getElementById('fpm-mute'))) x.checked = sget(MUTE) === '1';
    if ((x = d.getElementById('fpm-mosque'))) x.checked = mosqueOn();
    if ((x = d.getElementById('fpm-mosque-s'))) x.innerHTML = mosqueSub();
    if ((x = d.getElementById('fpm-loc'))) x.checked = autoOn();
  }
  function wire() {
    var x;
    if ((x = d.getElementById('fpm-mute')) && !x.dataset.w) { x.dataset.w = '1'; x.addEventListener('change', function () {
      if (!sset(MUTE, this.checked ? '1' : null)) {
        this.checked = sget(MUTE) === '1';
        return toast(T('لم يُحفظ التغيير', 'The change was not saved.'), 'info');
      }
      resync(); changed();
      toast(this.checked ? T('كُتم الأذان: إشعار صامت فقط', 'Adhan muted: silent notice only') : T('عاد تنبيه الأذان', 'Adhan alerts are back'), this.checked ? 'bell-slash' : 'bell');
    }); }
    if ((x = d.getElementById('fpm-mosque')) && !x.dataset.w) { x.dataset.w = '1'; x.addEventListener('change', function () {
      var on = this.checked;
      if (!sset(MOSQ, on ? null : '0')) {
        this.checked = mosqueOn();
        return toast(T('لم يُحفظ التغيير', 'The change was not saved.'), 'info');
      }
      if (!on) { sset(ATM, null); resync(); changed(); toast(T('أُوقف الصمت التلقائي في المسجد', 'Auto-silent at the mosque is off'), 'bell'); return; }
       
      fix().then(function (f) { return mosqueCheck(f).then(function (at) { if (!at) toast(T('سيُكتم التنبيه تلقائيًا عندما تكون عند مسجد', 'Alerts go silent when you are at a mosque'), 'mosque'); }); },
        function () { toast(T('اسمح للتطبيق بالوصول إلى موقعك من إعدادات الجهاز', 'Allow location access in your device settings'), 'location'); });
      changed();
    }); }
    if ((x = d.getElementById('fpm-loc')) && !x.dataset.w) { x.dataset.w = '1'; x.addEventListener('change', function () {
      if (this.checked) {
        sset(AUTO, '1'); sset(MANUAL, null);
        if (S.autoLocate) S.autoLocate(true, function (p) { toast(T('المواقيت لـ ', 'Times for ') + (p && p.name || ''), 'location'); refresh(); }, function () { toast(T('اسمح للتطبيق بالوصول إلى موقعك من إعدادات الجهاز', 'Allow location access in your device settings'), 'location'); });
      } else { sset(AUTO, '0'); toast(T('يبقى الموقع الحالي ثابتًا', 'Location stays as it is'), 'location'); }
      refresh();
    }); }
  }
  function mount() {
    var path = root.location.pathname, place = d.getElementById('r-place'), times = d.getElementById('times');
    if (place && !d.querySelector('[data-fpm]')) {  
      var li = place.closest ? place.closest('li') : place.parentNode;
      if (li && li.parentNode) { li.insertAdjacentHTML('afterend', rowLoc()); li.parentNode.insertAdjacentHTML('beforeend', rowsQuiet()); }
    } else if (times && /\/prayer\//.test(path) && !d.getElementById('fpm-list')) {  
      times.insertAdjacentHTML('afterend', '<ul class="j-list has-icons" id="fpm-list" style="margin-top:12px">' + rowsQuiet() + '</ul>');
    }
    wire();
  }
  root.addEventListener('fawz-quiet', refresh);
  root.addEventListener('jawna-place', function () { refresh(); var vp = d.getElementById('v-place'); if (vp && S.placeLabel) try { vp.textContent = S.placeLabel(S.place()); } catch (e) {} });  
  root.addEventListener('storage', function (e) { if (e && e.key && /^jawna\.(prayer|place)\./.test(e.key)) refresh(); });

   
  function stopBar() {
    var C0 = root.Capacitor, JA = C0 && C0.Plugins && C0.Plugins.JawnaAlarm;
    if (!native() || !JA || !JA.addListener || /\/alarm\//.test(root.location.pathname)) return;
    var st = d.createElement('style');
    st.textContent = '.fpm-bar{position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 84px);z-index:2147483000;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 10px 10px 16px;border-radius:16px;background:var(--j-tint,#0d4a37);color:#fff;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,.25)}' +
      '.fpm-bar button{border:0;border-radius:12px;padding:10px 16px;background:#fff;color:var(--j-tint,#0d4a37);font:inherit;font-weight:800;min-height:44px}';
    (d.head || d.documentElement).appendChild(st);
    var bar = null, hideT = null;
    function hide() { clearTimeout(hideT); if (bar && bar.parentNode) bar.parentNode.removeChild(bar); bar = null; }
    

    function endAt(id) {
      var ring = bar, pr = String(id).slice(6), PS = C0.Plugins.FawzPrayerSound, AC = root.JawnaAlarmCore, o = null;
      try { o = AC && AC.adhanSound ? AC.adhanSound(pr) : null; } catch (e) {}
      if (!o || o.kind !== 'adhan') return;  
      function after(sec) { if (bar === ring && sec > 0 && isFinite(sec)) { clearTimeout(hideT); hideT = setTimeout(hide, sec * 1000 + 1500); } }
      function own() { if (o.length === 'short') return after(30); var a = new Audio(); a.preload = 'metadata'; a.muted = true; a.onloadedmetadata = function () { after(a.duration); a.removeAttribute('src'); }; a.src = o.voice === 'madinah' ? '/islam/alarm/audio/madinah.mp3' : '/alarm/adhan.mp3'; }
      if (PS && PS.status) Promise.resolve(PS.status({ prayer: pr })).then(function (r) { if (!(r && r.selected)) own(); }, own); else own();
    }
    try {
      JA.addListener('alarmRing', function (e) {
        var id = e && e.id; if (!id || !/^adhan-/.test(id)) return;
        var C = root.JawnaAlarmCore;
        if ((C && C.quietAt && C.quietAt()) || sget(MUTE) === '1') { JA.stopRinging({ id: id }).catch(function () {}); return; }  
        hide();
        bar = d.createElement('div'); bar.className = 'fpm-bar'; bar.setAttribute('role', 'alert'); bar.setAttribute('data-no-i18n', '');
        bar.innerHTML = '<span>' + T('الأذان', 'Adhan') + '</span><button type="button">' + T('إيقاف الأذان', 'Stop adhan') + '</button>';
        bar.querySelector('button').addEventListener('click', function () { JA.stopRinging({ id: id }).catch(function () {}); hide(); toast(T('تم إيقاف الأذان', 'Adhan stopped'), 'bell-slash'); });
        (d.body || d.documentElement).appendChild(bar);
        hideT = setTimeout(hide, 6 * 60000);
        endAt(id);
      });
      JA.addListener('alarmEnd', function (e) { if (bar && (!e || !e.id || /^adhan-/.test(e.id))) hide(); });  
    } catch (e) {}
  }
  function start() { mount(); stopBar(); setTimeout(mount, 1500); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
})(typeof window !== 'undefined' ? window : globalThis);
 
 


(function (root) {
  var S = root.JawnaSettings, d = root.document; if (!S || S.iqama) return;
  var FIVE = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  var GENERIC = { fajr: 20, dhuhr: 15, asr: 15, maghrib: 7, isha: 15 };
  var TABLE = {
    AE: { fajr: 25, dhuhr: 20, asr: 20, maghrib: 8, isha: 20, jumua: '12:45' },
    SA: { fajr: 25, dhuhr: 20, asr: 20, maghrib: 10, isha: 20 },
    MV: { fajr: 15, dhuhr: 12, asr: 12, maghrib: 8, isha: 10 }
  };
  var CNAME = { AE: ['الإمارات', 'UAE'], SA: ['السعودية', 'Saudi Arabia'], MV: ['المالديف', 'Maldives'] };
  var CITY = { uae: 'AE', dubai: 'AE', abudhabi: 'AE', sharjah: 'AE', ajman: 'AE', uaq: 'AE', rak: 'AE', fujairah: 'AE', alain: 'AE',
    makkah: 'SA', madinah: 'SA', riyadh: 'SA', jeddah: 'SA', doha: 'QA', kuwait: 'KW', manama: 'BH', muscat: 'OM', cairo: 'EG',
    amman: 'JO', quds: 'PS', istanbul: 'TR', karachi: 'PK', kl: 'MY', jakarta: 'ID', london: 'GB', paris: 'FR', newyork: 'US' };
  var TZ = { 'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA', 'Asia/Qatar': 'QA', 'Asia/Kuwait': 'KW', 'Asia/Bahrain': 'BH', 'Asia/Muscat': 'OM',
    'Africa/Cairo': 'EG', 'Asia/Amman': 'JO', 'Europe/Istanbul': 'TR', 'Asia/Karachi': 'PK', 'Asia/Kuala_Lumpur': 'MY',
    'Asia/Jakarta': 'ID', 'Europe/London': 'GB', 'Indian/Maldives': 'MV' };
  function devTz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } }
  function country(p) {
    p = p || S.place();
    if (!p || p.isDefault) return 'AE';
    if (p.cc) return p.cc;
    if (p.id && CITY[p.id]) return CITY[p.id];
    if (p.tz) return TZ[p.tz] || '';
    if (p.lat > 22.6 && p.lat < 26.1 && p.lon > 51.6 && p.lon < 56.4) return 'AE';
    return TZ[devTz()] || '';
  }
  function T(a, e) { try { var L = S.lang && S.lang(); if (L === 'en') return e; if (L === 'ar' || !L || !S.i18nOk || !S.i18nOk()) return a; var o = S.t ? S.t(a) : a; return o && (o !== a || (S.known && S.known(a))) ? o : e; } catch (x) { return a; } }    
  function conf(p) {
    var q = S.get('prayer.iqama') || {}, cc = country(p), def = TABLE[cc] || GENERIC, min = {}, cm = q.min || {};
    FIVE.forEach(function (k) { min[k] = cm[k] != null ? cm[k] : def[k]; });
    return { on: q.on !== false, cc: cc, known: !!TABLE[cc], def: def, min: min, custom: cm,
      jumua: q.jumua === 'off' ? '' : (q.jumua || def.jumua || ''), jumuaSet: q.jumua || '', fixed: q.fixed || {}, alerts: q.alerts || {}, lead: q.lead == null ? 5 : q.lead };
  }
  function isFri(x) { return !!x && S.prayerWeekday(x) === 5; }
   
  function jumuaAt(day, c) {
    c = c || conf(); if (!c.jumua || !isFri(day)) return null;
    return S.prayerFixed(day, c.jumua);
  }
   
  function at(p, adhan, c) {
    c = c || conf(); if (!c.on || !adhan || FIVE.indexOf(p) < 0 || (p === 'dhuhr' && isFri(adhan))) return null;
    if (c.fixed[p]) return fixedAt(c.fixed[p], adhan);
    var m = +c.min[p]; return m > 0 ? S.prayerOffset(adhan, m) : null;
  }
  function fixedAt(hm, day) {
    return S.prayerFixed(day, hm);
  }
   
  function alertAt(p, adhan, c) {
    c = c || conf(); if (!adhan) return null;
    if (p === 'jumua') return c.fixed.jumua ? fixedAt(c.fixed.jumua, adhan) : jumuaAt(adhan, c);
    if (FIVE.indexOf(p) < 0 || (p === 'dhuhr' && isFri(adhan))) return null;
    return c.fixed[p] ? fixedAt(c.fixed[p], adhan) : S.prayerOffset(adhan, c.min[p]);
  }
   
  function controls(p, withLead) {
    var box = d.createElement('div'), c = conf(); box.className = 'iq-alert-controls';
    var list = d.createElement('ul'); list.className = 'j-list'; box.appendChild(list);
    function row(label, control) {
      var li = d.createElement('li'), r = d.createElement('label'), text = d.createElement('span');
      r.className = 'j-row'; text.className = 'j-row__body'; text.textContent = S.t(label);
      r.appendChild(text); r.appendChild(control); li.appendChild(r); list.appendChild(li); return r;
    }
    if (p) {
      var toggle = d.createElement('input'); toggle.type = 'checkbox'; toggle.className = 'j-switch'; toggle.setAttribute('role','switch');
      toggle.dataset.iqAlert = p; toggle.checked = c.alerts[p] === true;
      toggle.setAttribute('aria-label', S.t('تنبيه الإقامة') + ' · ' + S.t({fajr:'الفجر',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء',jumua:'الجمعة'}[p]));
      row('تنبيه الإقامة', toggle); toggle.onchange = function () { toggle.checked = S.set('prayer.iqama.alerts.' + p, toggle.checked).prayer.iqama.alerts[p] === true; };
      var input = d.createElement('input'); input.type = 'time'; input.className = 'iq-time'; input.dataset.iqFixed = p; input.value = c.fixed[p] || '';
      input.setAttribute('aria-label', S.t('وقت ثابت') + ' · ' + S.t({fajr:'الفجر',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء',jumua:'الجمعة'}[p]));
      var r = row('وقت ثابت', input), clear = d.createElement('button'); clear.type = 'button'; clear.className = 'j-icon-btn';
      clear.textContent = '×'; clear.setAttribute('aria-label', S.t('مسح الوقت الثابت')); clear.hidden = !input.value; r.appendChild(clear);
      input.onchange = function () { input.value = S.set('prayer.iqama.fixed.' + p, input.value).prayer.iqama.fixed[p] || ''; clear.hidden = !input.value; };
      clear.onclick = function (e) { e.preventDefault(); input.value = ''; input.onchange(); };
    }
    if (withLead) {
      var li = d.createElement('li'); li.innerHTML = '<div class="j-row j-row--stack"><span class="j-row__body"><span class="j-row__title"></span><div class="j-seg" data-iq-lead><button value="0">0</button><button value="5">5</button><button value="10">10</button></div><span class="j-row__sub"></span></span></div>';
      li.querySelector('.j-row__title').textContent = S.t('تنبيه قبل الإقامة (دقائق)');
      li.querySelector('.j-row__sub').textContent = S.t('مدة واحدة لكل تنبيهات الإقامة. الوقت الثابت له الأولوية.');
      var seg = li.querySelector('.j-seg'); seg.setAttribute('aria-label', S.t('تنبيه قبل الإقامة (دقائق)'));
      seg.dataset.value = c.lead; seg.addEventListener('change', function (e) { if (e.detail) { var n = S.set('prayer.iqama.lead', Number(e.detail.value)).prayer.iqama.lead; if (seg.jSet) seg.jSet(String(n)); } }); list.appendChild(li);
    }
    return box;
  }
   
  function phase(p, adhan, now, c) { var a = at(p, adhan, c); return a && +adhan <= +now && +a > +now ? { p: p, adhan: adhan, at: a } : null; }
  function name(p, day) { return p === 'dhuhr' && isFri(day) ? T('صلاة الجمعة', 'Jumuah') : null; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function left(ms) { var s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + pad(m) : m) + ':' + pad(s % 60); }
  function countryName(cc) { var n = CNAME[cc]; return n ? T(n[0], n[1]) : ''; }
  if (d) {
    var st = d.createElement('style');
    st.textContent = '.j-iq{margin:3px 0 0;font-size:var(--j-fs-footnote,.82rem);font-weight:600;color:var(--j-hero-ink-2,rgba(255,255,255,.78));font-variant-numeric:tabular-nums}' +
      '.j-iq[hidden]{display:none}.is-iqama .p-hero__count-num,.is-iqama .hero__count-num,.is-jumua .p-hero__count-num,.is-jumua .hero__count-num{color:#ffe39a}' +
      '.iq-time{font:inherit;font-weight:600;color:var(--j-tint);background:transparent;border:0;min-width:96px;text-align:end;padding:4px 0}';
    (d.head || d.documentElement).appendChild(st);
  }
  S.iqama = { FIVE: FIVE, GENERIC: GENERIC, TABLE: TABLE, country: country, countryName: countryName, conf: conf, jumuaAt: jumuaAt,
    at: at, alertAt: alertAt, controls: controls, phase: phase, name: name, left: left, isFriday: isFri, T: T };
})(typeof window !== 'undefined' ? window : globalThis);
 

 
 
(function (root) {
  var d = root.document; if (!d || !d.addEventListener) return;
  var K = 'fawz.notifAsk.later', WAIT = 7 * 864e5, ID = 'fawz-notif-ask';
  function cool() { var t = 0; try { t = +(root.localStorage.getItem(K) || 0); } catch (e) {} return t > 0 && Date.now() - t < WAIT; }
  d.addEventListener('click', function (e) {
    var box = d.getElementById(ID), t = e.target; if (!box || !t) return;
    if (t === box || (t.closest && t.closest('#' + ID + ' .nb2'))) { try { root.localStorage.setItem(K, String(Date.now())); } catch (x) {} }
  }, true);
  function sweep() { var box = d.getElementById(ID); if (box && box.parentNode && cool()) box.parentNode.removeChild(box); }
  function watch() { try { new MutationObserver(sweep).observe(d.body, { childList: true }); } catch (e) {} sweep(); }
  if (d.body) watch(); else d.addEventListener('DOMContentLoaded', watch);
})(typeof window !== 'undefined' ? window : globalThis);


(function () {
  'use strict';
  if (!window.__fawzIconAuto) return;
  var C = window.Capacitor, S = window.JawnaSettings;
  if (!S || !C || !C.isNativePlatform || !C.isNativePlatform() || !C.isPluginAvailable || !C.isPluginAvailable('FawzIcon')) return;
  var P = C.Plugins && C.Plugins.FawzIcon;
  if (!P && C.registerPlugin) try { P = C.registerPlugin('FawzIcon'); } catch (_) {}
  if (!P || !P.setIcon || !P.getIcon) return;
  var current = null, busy = false, timer = 0, ready = false;
  var media = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
  function wanted() {
    var a = S.get('appearance') || {};
    var dark = a.theme === 'dark' || (a.theme === 'system' && media && media.matches);
    var PI = {"white":"cream","paper":"cream","sepia":"cream","mint":"cream","rose":"cream","lavender":"cream","night":"dark","navy":"dark","dusk":"dark","black":"black","emerald":"green"};  
    var w = PI[a.palette] || (dark ? (a.black ? 'black' : 'dark') : 'cream');
    return w === 'cream' ? 'green' : w;  
  }
  function apply() {
    if (!ready || busy) return;
    var next = wanted(); if (next === current) return;
    busy = true;
    Promise.resolve().then(function () { return P.setIcon({ icon: next }); })
      .then(function (r) { current = r && r.icon || next; })
      .catch(function () {   })
      .then(function () { busy = false; if (wanted() !== next) schedule(); });
  }
  function schedule() { clearTimeout(timer); timer = setTimeout(apply, 350); }
   
  try { localStorage.setItem('fawz.appIcon', JSON.stringify({ auto: true })); } catch (_) {}
  Promise.resolve().then(function () { return P.getIcon(); }).then(function (r) { current = r && r.icon || null; })
    .catch(function () {}).then(function () { ready = true; schedule(); });
  S.on('appearance', schedule);
  if (media && media.addEventListener) media.addEventListener('change', schedule);
})();

 

 
 



(function (w, d) {
  'use strict';
  var selector = 'a[href*="/tasmee/"],a[data-qtool="tasmee"],[data-tasmee-href]';
  var press = null, hint = null, hintSeen = false, hintKey = 'jawna.tasmee.holdHint.v1';
  var css = d.createElement('style');
  css.textContent = selector.split(',').map(function (s) { return s + ',' + s + ' *'; }).join(',') + '{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;-webkit-user-drag:none}' +
    '.fz-tasmee-hint{display:block;width:max-content;max-width:calc(100% - 24px);margin:6px auto 8px;padding:5px 10px;border-radius:12px;pointer-events:none;text-align:center;font:400 12px/1.4 var(--j-font,system-ui);color:var(--j-label-2,#aaa);background:var(--j-surface,#111)}' +
    '#start.tasmee-tap-needed{animation:tasmee-tap-pulse 1.2s ease-in-out infinite}' +
    '@keyframes tasmee-tap-pulse{50%{box-shadow:0 0 0 8px color-mix(in srgb,var(--j-tint,#b78a40) 24%,transparent)}}' +
    '@media(prefers-reduced-motion:reduce){#start.tasmee-tap-needed{animation:none;outline:3px solid var(--j-tint,#b78a40);outline-offset:4px}}';
  (d.head || d.documentElement).appendChild(css);
  function entry(target) {
    var a = target && target.closest && target.closest(selector);
    if (!a) return null;
    try { var u = new URL(a.getAttribute('data-tasmee-href') || a.getAttribute('href') || '/islam/tasmee/', location.href); return u.origin === location.origin && /^\/islam\/tasmee\/?$/.test(u.pathname) ? a : null; } catch (_) { return null; }
  }
  function open(href, hold) {
    var u = new URL(href || '/islam/tasmee/', location.href);
    u.searchParams.set('go', hold ? '0' : '1');
    u.searchParams.delete('embed');
    if (!hold) u.searchParams.set('returnTo', location.pathname + location.search + location.hash);
    else u.searchParams.delete('returnTo');
    location.assign(u.pathname + u.search + u.hash);
  }
  w.JawnaTasmeeEntry = { open: open };
   
  d.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !/^\/islam\/(home\/)?$/.test(location.pathname)) return;
    var a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a || a.target) return;
    try { var u = new URL(a.getAttribute('href'), location.href); if (u.origin !== location.origin || !/^\/islam\/hifz\/?$/.test(u.pathname) || u.searchParams.has('from')) return; u.searchParams.set('from', location.pathname); e.preventDefault(); location.assign(u.pathname + u.search + u.hash); } catch (_) {}
  });
  function cancel() { if (press) clearTimeout(press.timer); press = null; }
  w.addEventListener('pointerdown', function (e) {
    cancel(); var a = entry(e.target);
    if (!a || e.button || e.isPrimary === false || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    press = { a: a, x: e.clientX, y: e.clientY, id: e.pointerId, held: false };
    var p = press;
    p.timer = setTimeout(function () {
      if (press !== p) return; p.held = true;
      try { if (w.JawnaUI && JawnaUI.haptic) JawnaUI.haptic(); else if (navigator.vibrate) navigator.vibrate(15); } catch (_) {}
      open(a.getAttribute('data-tasmee-href') || a.href, true);
    }, 500);
  }, true);
  w.addEventListener('pointermove', function (e) { if (press && (e.pointerId !== press.id || Math.abs(e.clientX - press.x) > 10 || Math.abs(e.clientY - press.y) > 10)) cancel(); }, { capture: true, passive: true });
  w.addEventListener('pointerup', function () { if (press) clearTimeout(press.timer); }, true);
  w.addEventListener('pointercancel', cancel, true);
  w.addEventListener('scroll', cancel, { capture: true, passive: true });
  w.addEventListener('click', function (e) {
    var a = entry(e.target); if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var held = press && press.a === a && press.held; cancel();
    if (!held) open(a.getAttribute('data-tasmee-href') || a.href, false);
  }, true);
  ['contextmenu', 'dragstart', 'selectstart'].forEach(function (type) { w.addEventListener(type, function (e) { if (entry(e.target)) e.preventDefault(); }, true); });
  w.addEventListener('pagehide', function () { cancel(); if (hint) { hint.remove(); hint = null; } }, true);
   
  function watchHint() {
    if (!/^\/islam\/home\/?(?:index\.html)?$/.test(location.pathname)) return;
    try { if (localStorage.getItem(hintKey)) return; } catch (_) {}
    var io = new IntersectionObserver(function (rows) {
      rows.forEach(function (row) {
        if (!row.isIntersecting || hintSeen) return;
        hintSeen = true; io.disconnect(); mo.disconnect();
        hint = d.createElement('small'); hint.className = 'fz-tasmee-hint'; hint.setAttribute('role', 'note');
         
        hint.setAttribute('data-no-i18n', '');
        hint.textContent = (w.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en') ? 'Hold Tasmee for history & progress' : 'اضغط مطولًا على التسميع للسجل والتقدّم';
        var hm = row.target.closest('#fz-menu');
        if (hm) hm.insertAdjacentElement('afterend', hint); else d.body.appendChild(hint);
        try { localStorage.setItem(hintKey, '1'); } catch (_) {}
      });
    });
    function scan() { d.querySelectorAll('#fz-menu a[data-menu="tasmee"],a.j-tile[href*="/tasmee/"]').forEach(function (a) { io.observe(a); }); }
    var mo = new MutationObserver(scan); mo.observe(d.body, { childList: true, subtree: true }); scan();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', watchHint); else watchHint();
})(window, document);

 



(function (w) {
  'use strict';
  var KEY = 'jawna.fresh.', busy = {};
  function get(p) { try { return w.localStorage.getItem(KEY + p); } catch (_) { return null; } }
  w.FawzFresh = function (path, v) {
    var c = w.Capacitor, P;
    try { P = c && c.isNativePlatform && c.isNativePlatform() && c.Plugins && c.Plugins.FawzOffline; } catch (_) {}
    if (!P || !P.deletePack || !w.fetch || get(path) === v) return Promise.resolve(true);
    if (busy[path]) return busy[path];
    return busy[path] = w.fetch('https://your-server.example' + path + '?v=' + v, { method: 'HEAD', cache: 'no-store', credentials: 'omit' }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return P.deletePack({ id: 'fresh' + path.replace(/[^a-z0-9]/gi, '-'), paths: [path] });
    }).then(function () { try { w.localStorage.setItem(KEY + path, v); } catch (_) {} return true; }).catch(function () { return false; }).then(function (ok) { delete busy[path]; return ok; });
  };
})(window);
