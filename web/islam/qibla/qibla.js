 
 
 
 
(function (root) {
  'use strict';
  var KAABA = { lat: 21.4225241, lon: 39.8261818 };  
  var DUBAI = { lat: 25.2048, lon: 55.2708 };
  var rad = Math.PI / 180;

  function qiblaBearing(lat, lon) {
    var p1 = lat * rad, p2 = KAABA.lat * rad, dl = (KAABA.lon - lon) * rad;
    var y = Math.sin(dl), x = Math.cos(p1) * Math.tan(p2) - Math.sin(p1) * Math.cos(dl);
    return (Math.atan2(y, x) / rad + 360) % 360;
  }
  function distanceKm(lat, lon) {
    var dp = (KAABA.lat - lat) * rad, dl = (KAABA.lon - lon) * rad;
    var a = Math.sin(dp / 2) * Math.sin(dp / 2) + Math.cos(lat * rad) * Math.cos(KAABA.lat * rad) * Math.sin(dl / 2) * Math.sin(dl / 2);
    return 6371.0088 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
   
  function offset(qibla, heading) { return ((qibla - heading + 540) % 360) - 180; }

  var api = { qiblaBearing: qiblaBearing, distanceKm: distanceKm, offset: offset, KAABA: KAABA, DUBAI: DUBAI };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;
  root.JawnaQibla = api;

   
  var $ = function (id) { return document.getElementById(id); };
  var NS = 'http://www.w3.org/2000/svg';
  var DIG = '٠١٢٣٤٥٦٧٨٩';
  function setLtr(el, pre, num) { el.textContent = pre; var b = document.createElement('bdi'); b.setAttribute('dir', 'ltr'); b.textContent = num; el.appendChild(b); }  
function ar(v) { return String(v).replace(/\d/g, function (d) { return DIG[d]; }).replace(/,/g, '٬'); }
  function readJSON(k, fb) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch (e) { return fb; } }
  function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var vibrate = readJSON('jawna.qibla.vibrate', true) !== false;
   
  function hap() { try { var C = root.Capacitor; return C && C.Plugins && C.Plugins.Haptics; } catch (e) { return null; } }
  function buzz(p) { if (!vibrate) return; try { var H = hap(); if (H && H.impact) { H.impact({ style: (+p || (p && p[0]) || 0) > 30 ? 'HEAVY' : 'MEDIUM' }); return; } if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
   
  function areaName(p) { var S = root.JawnaSettings; try { var sp = S && S.place && S.place(); if (sp && !sp.isDefault && Math.abs(sp.lat - p.lat) < 0.03 && Math.abs(sp.lon - p.lon) < 0.03) return S.placeLabel ? S.placeLabel(sp) : sp.name; } catch (e) {} return (S && S.nearName && S.nearName(p.lat, p.lon)) || ''; }
  function coord(v, max) { return (typeof v === 'number' || (typeof v === 'string' && v.trim())) && Math.abs(v) <= max; }
  function valid(p) { return p && coord(p.lat, 90) && coord(p.lon, 180) && (+p.lat !== 0 || +p.lon !== 0); }

   
   
  var place, placeLabel, placeholder, freshFix = false;
  function pickedCity(p) {
    return valid(p) && !p.auto && !p.isDefault && readJSON('jawna.place.manual', 0) === 1;
  }
  function cityName(p) {
     
    var S = root.JawnaSettings, city = S && S.uaeCity && /^uae-/.test(p.id) && S.uaeCity(p);
    if (city && p.id === 'uae-' + city.id) return S.lang() === 'en' ? city.nameEn : city.name;
    return p.name;
  }
  function savedPlace() {
    var own = readJSON('jawna.qibla.place', null), alarm = readJSON('jawna-alarm-place', null);
    placeholder = false;
    if (valid(own) && !own.isDefault && !pickedCity(alarm)) { place = own; placeLabel = areaName(own) || 'آخر موقع محدد'; }  
    else if (valid(alarm) && !alarm.isDefault) { place = { lat: +alarm.lat, lon: +alarm.lon }; placeLabel = cityName(alarm) || 'موقعك المحفوظ'; }  
    else if (root.JawnaSettings && valid(root.JawnaSettings.place())) { placeholder = true; place = root.JawnaSettings.place(); placeLabel = 'قرب العين (تقريبي)'; }
    else { placeholder = true; place = DUBAI; placeLabel = 'دبي (افتراضي)'; }
  }
  savedPlace();

   
  (function () {
    var t = $('ticks');
    for (var a = 0; a < 360; a += 5) {
      var major = a % 30 === 0, l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', 150); l.setAttribute('x2', 150); l.setAttribute('y1', 14); l.setAttribute('y2', major ? 30 : 22);
      l.setAttribute('class', 'tick' + (major ? ' major' : ''));
      l.setAttribute('transform', 'rotate(' + a + ' 150 150)');
      t.appendChild(l);
    }
    var lg81 = (root.JawnaSettings && root.JawnaSettings.lang && root.JawnaSettings.lang()) || 'ar', cp81 = lg81 === 'ar' ? null : ({ de: 'NOSW', fr: 'NESO', es: 'NESO', it: 'NESO', pt: 'NLSO', tr: 'KDGB', id: 'UTSB', ms: 'UTSB', nl: 'NOZW', pl: 'NWSZ', ru: 'СВЮЗ', bs: 'SIJZ' }[lg81] || 'NESW');  
    (cp81 ? [[cp81.charAt(0), 0, 'n'], [cp81.charAt(1), 90, ''], [cp81.charAt(2), 180, ''], [cp81.charAt(3), 270, '']] : [['ش', 0, 'n'], ['ق', 90, ''], ['ج', 180, ''], ['غ', 270, '']]).forEach(function (c) {
      var x = 150 + 74 * Math.sin(c[1] * rad), y = 150 - 74 * Math.cos(c[1] * rad);
      var tx = document.createElementNS(NS, 'text');
      tx.setAttribute('x', x.toFixed(1)); tx.setAttribute('y', y.toFixed(1));
      tx.setAttribute('class', 'letter ' + c[2]); tx.textContent = c[0]; if (cp81) tx.setAttribute('data-no-i18n', '');
      tx.setAttribute('data-x', x.toFixed(1)); tx.setAttribute('data-y', y.toFixed(1)); tx.setAttribute('data-a', c[1]);
      $('letters').appendChild(tx);
    });
    $('rose').appendChild($('letters'));  
  })();

  var qibla = 0, heading = null, shown = 0, raf = 0, facing = false, lastEvent = 0;
  

  var EN = !!(root.JawnaSettings && root.JawnaSettings.lang && root.JawnaSettings.lang() === 'en');
  function T(a, e) { return EN ? e : a; }
  var decl = 0, hAcc = null, trueSrc = false;
  function setDecl() { try { decl = root.FawzWMM ? root.FawzWMM.declination(place.lat, place.lon, 0) : 0; } catch (e) { decl = 0; } if (!isFinite(decl)) decl = 0; }
  function declText() { var v = Math.round(decl * 10) / 10, t = (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1) + '°'; return EN ? t : ar(t).replace('.', '٫'); }

   
  var mapButton = $('q-map'), opening = false;
  function mapAction() {
    if (!mapButton) return;
    var offline = navigator.onLine === false;
    mapButton.hidden = placeholder && !(root.JawnaSettings && root.JawnaSettings.pickPlace && root.JawnaUI);
    mapButton.disabled = opening || (!placeholder && offline) || !$('place-act').textContent;
    var lang = document.documentElement.lang;
    var label = placeholder ? T('اختيار مدينة لمواقيت الصلاة والقبلة', 'Set city for prayer times and Qibla')
      : offline ? T('الخريطة غير متاحة دون اتصال', 'Map unavailable offline') : T('القبلة على الخريطة', 'Show Qibla on map');
    if (lang !== 'ar' && lang !== 'en') label = placeholder ? 'اختر مدينتك' : offline ? 'غير متصل' : 'الخريطة';
    $('q-map-label').textContent = label;
  }
  root.addEventListener('online', mapAction);
  root.addEventListener('offline', mapAction);
  function followCity() {
    if (freshFix || !$('place-act').textContent) return;
    savedPlace(); drawPlace();
  }
  root.addEventListener('pageshow', function (e) { if (e.persisted) { opening = false; mapAction(); followCity(); } });
  root.addEventListener('storage', function (e) {
    if (!e.key || e.key === 'jawna-alarm-place' || e.key === 'jawna.place.manual') followCity();
  });
  if (mapButton) mapButton.addEventListener('click', function () {
    if (opening || mapButton.disabled || mapButton.hidden) return;
    if (placeholder) {
      if (document.querySelector('.j-sheet:not([inert])')) return;
      root.JawnaSettings.pickPlace(function (p) {
        if (!valid(p) || p.isDefault) return;
        ++locationRequest;
        freshFix = !!p.auto;
        place = { lat: +p.lat, lon: +p.lon }; placeLabel = cityName(p) || areaName(place) || 'موقعك المحفوظ';
        placeholder = false; $('place-act').textContent = 'تحديث'; drawPlace();
      });
       
      if (!root.JawnaAlarmCore) {
        var scripts = document.querySelectorAll('script[src^="/alarm/alarm-core.js"]'), loader = scripts[scripts.length - 1];
        if (loader) {
          opening = true; mapAction();
          loader.addEventListener('load', function () { opening = false; mapAction(); });
          loader.addEventListener('error', function () { opening = false; mapAction(); JawnaUI.toast(T('تعذّر التحميل', 'Could not load'), { icon: 'warning' }); });
        }
      }
      return;
    }
    if (navigator.onLine === false || !valid(place) || !$('place-act').textContent) return;
     
    try {
      sessionStorage.setItem('qm-from-compass', JSON.stringify({ lat: +place.lat, lon: +place.lon, at: Date.now(), label: $('place').textContent }));
    } catch (e) {
      if (root.JawnaUI) JawnaUI.toast(T('تعذّر فتح الخريطة', 'Could not open the map'), { icon: 'warning' });
      return;
    }
     
    opening = true; mapAction();
    root.location.href = '/islam/qiblamap/' + (navigator.serviceWorker && navigator.serviceWorker.controller ? 'index.html' : '') + '#compass';
  });

  function drawPlace() {
    mapAction();
    setDecl();
    qibla = qiblaBearing(place.lat, place.lon);
     
    Array.prototype.forEach.call($('letters').children, function (t) { var a = +t.getAttribute('data-a'), dd = Math.abs(((qibla - a) % 360 + 540) % 360 - 180), r = dd < 24 ? 54 : 74, nr = t.classList.toggle('near', dd < 24), x = 150 + r * Math.sin(a * rad), y = 150 - r * Math.cos(a * rad); t.setAttribute('x', x.toFixed(1)); t.setAttribute('y', y.toFixed(1)); t.setAttribute('data-x', x.toFixed(1)); t.setAttribute('data-y', y.toFixed(1)); });
    var d = Math.round(qibla);
    $('bearing').textContent = ar(d) + '°';
    $('bearing').setAttribute('aria-label', d + ' درجة');
    var qL = root.JawnaSettings && JawnaSettings.lang ? JawnaSettings.lang() : 'ar'; $('dist').textContent = ar(Math.round(distanceKm(place.lat, place.lon)).toLocaleString(qL === 'ar' || qL === 'en' ? 'en-US' : qL + '-u-nu-latn')) + ' كم';  
    $('place').textContent = placeLabel;
    $('nc-deg').textContent = ar(d) + '°';
    $('qline').setAttribute('transform', 'rotate(' + qibla.toFixed(1) + ' 150 150)');
    render();
  }

  var letQ31 = null;
   
  function letters31() {
    if (letQ31 === qibla) return; letQ31 = qibla;
    Array.prototype.forEach.call($('letters').children, function (t) {
      var a = +t.getAttribute('data-a'), d = Math.abs(((a - qibla + 540) % 360) - 180), r = d < 25 ? 54 : 74;
      var x = (150 + r * Math.sin(a * rad)).toFixed(1), y = (150 - r * Math.cos(a * rad)).toFixed(1);
      t.setAttribute('x', x); t.setAttribute('y', y); t.setAttribute('data-x', x); t.setAttribute('data-y', y);
    });
  }
  function render() {
    var rot = heading == null ? 0 : -shown;
    letters31();
    $('rose').setAttribute('transform', 'rotate(' + rot.toFixed(2) + ' 150 150)');
     
    Array.prototype.forEach.call($('letters').children, function (t) {
      t.setAttribute('transform', 'rotate(' + (-rot).toFixed(2) + ' ' + t.getAttribute('data-x') + ' ' + t.getAttribute('data-y') + ')');
    });
    $('kaaba').setAttribute('transform', 'rotate(' + (-(rot + qibla)).toFixed(2) + ' 150 47)');

    var stage = $('stage');
    if (heading == null) {
      stage.classList.remove('facing', 'live');
      $('heading').hidden = true; turnArc(null);
      setLtr($('status'), 'القبلة على ', ar(Math.round(qibla)) + '°');
      $('sub').textContent = tapHint ? (EN ? 'Tap the screen to start the compass' : 'المس الشاشة لتشغيل البوصلة')   : 'من الشمال باتجاه عقارب الساعة';  
      return;
    }
    stage.classList.add('live');
    $('heading').hidden = false; $('heading').textContent = Math.round(shown) % 360 + '°' + (hAcc != null && hAcc >= 0 && hAcc <= 90 ? ' · ±' + Math.max(1, Math.round(hAcc)) + '°' : '');  
    var off = offset(qibla, heading), abs = Math.abs(off);
    var now = facing ? abs <= 7 : abs <= 4;  
    if (now && !facing && !root.FawzQcamOpen) buzz([30, 40, 30]);  
    facing = now;
    stage.classList.toggle('facing', facing);
    turnArc(facing ? null : offset(qibla, shown));
    if (facing) { $('status').textContent = 'أنت باتجاه القبلة'; $('sub').textContent = 'ثبّت الجوال وصلِّ إلى هذا الاتجاه'; }
    else { setLtr($('status'), off > 0 ? 'استدر يمينًا ' : 'استدر يسارًا ', ar(Math.round(abs)) + '°'); $('sub').textContent = 'حتى يصبح رمز الكعبة في الأعلى'; }
  }

   
  function turnArc(off) {
    var el = $('turn'); if (!el) return;
    if (off == null || Math.abs(off) < 1) { el.setAttribute('d', ''); return; }
    var r = 146, a = off * rad, x = 150 + r * Math.sin(a), y = 150 - r * Math.cos(a);
    el.setAttribute('d', 'M150 ' + (150 - r) + ' A' + r + ' ' + r + ' 0 0 ' + (off > 0 ? 1 : 0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1));
  }
   
  function animate() {
    raf = 0;
    if (heading == null) return;
    var d = offset(heading, shown);
    shown = (shown + d * 0.22 + 360) % 360;
    render();
    if (Math.abs(d) > 0.15) raf = requestAnimationFrame(animate);
  }
  

  function backHeading(alpha, beta, gamma) {
    var a = alpha * rad, b = beta * rad, g = (gamma || 0) * rad;
    var rA = -Math.cos(a) * Math.sin(g) - Math.sin(a) * Math.sin(b) * Math.cos(g), rB = -Math.sin(a) * Math.sin(g) + Math.cos(a) * Math.sin(b) * Math.cos(g);
    return (Math.atan2(rA, rB) / rad + 360) % 360;
  }
  function screenAngle() { return (screen.orientation && screen.orientation.angle) || window.orientation || 0; }
  function onOrientation(e, isTrue) {
    var h = null;
     
    if (heading == null && typeof Event === 'function' && e instanceof Event && e.alpha == null && e.beta == null && e.gamma == null && typeof e.webkitCompassHeading !== 'number') { $('nocompass').hidden = false; return; }
    if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) {
      h = e.webkitCompassHeading;
      var acc = e.webkitCompassAccuracy;
      $('calib').hidden = !(typeof acc === 'number' && (acc < 0 || acc > 25));
    } else if (e.absolute && e.alpha != null) h = Math.abs(e.beta || 0) > 55 ? backHeading(e.alpha, e.beta, e.gamma) : 360 - e.alpha;
    if (h == null) return;
    var first = heading == null;
    hAcc = typeof e.webkitCompassAccuracy === 'number' ? e.webkitCompassAccuracy : null;
    trueSrc = !!isTrue;
    heading = (h + (trueSrc ? 0 : decl) + screenAngle() + 720) % 360;  
    root.FawzQiblaHeading = heading;  
    lastEvent = Date.now();
    if (first) { shown = heading; $('start').hidden = true; $('nocompass').hidden = true; $('denied').hidden = true; }
    render();  
    if (!raf) raf = requestAnimationFrame(animate);
  }
  var listening = false;
  function listen() {
    if (listening) return; listening = true;
    window.addEventListener('ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation', onOrientation);
  }
  

  var tapHint = false, NH = null;
  try { if (root.Capacitor && Capacitor.isPluginAvailable && Capacitor.isPluginAvailable('FawzHeading')) NH = Capacitor.Plugins.FawzHeading; } catch (e) {}
  var needsTap = !NH && !!(window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function');
  $('start').hidden = true; $('start').style.display = 'none';
  function noCompassLater() { setTimeout(function () { if (heading == null) $('nocompass').hidden = false; }, 2500); }
  if (NH) {
    var nativeTrue = false;  
    try { var G = root.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Geolocation; if (G && G.checkPermissions) G.checkPermissions().then(function (r) { nativeTrue = !!r && (r.location === 'granted' || r.coarseLocation === 'granted'); }, function () {}); } catch (e) {}
    NH.addListener('heading', function (d) { onOrientation({ webkitCompassHeading: d.heading, webkitCompassAccuracy: d.accuracy }, typeof d.trueNorth === 'boolean' ? d.trueNorth : nativeTrue); });
    var nhOn = function () { NH.start().then(function (r) { if (r && r.available === false) $('nocompass').hidden = false; }, function () {}); };
    nhOn();
    document.addEventListener('visibilitychange', function () { if (document.hidden) NH.stop().catch(function () {}); else nhOn(); });
    root.addEventListener('pagehide', function () { NH.stop().catch(function () {}); });
  } else if (!window.DeviceOrientationEvent) $('nocompass').hidden = false;
  else if (!needsTap && !(root.navigator && navigator.maxTouchPoints > 0) && root.matchMedia && !matchMedia('(any-pointer: coarse)').matches) { $('nocompass').hidden = false; listen(); }  
  else if (!needsTap) { listen(); noCompassLater(); }
  else {
    var askNow = function () { return DeviceOrientationEvent.requestPermission().then(function (s) { if (s !== 'granted') throw new Error('denied'); tapHint = false; listen(); noCompassLater(); render(); }); };
    askNow().catch(function () {
      tapHint = true; render();
      function once(e) {
        if (e.target.closest && e.target.closest('#q-map, .j-sheet, .j-scrim')) return;
        document.removeEventListener('click', once, true);
        $('dial').removeEventListener('click', once);
        askNow().catch(function () { tapHint = false; $('denied').hidden = false; render(); });
      }
       
      $('dial').addEventListener('click', once);
      document.addEventListener('click', once, true);
    });
  }

   
  var locationRequest = 0;
  function locate(manual) {
    var n = root.navigator || {}, g = n.geolocation;
    if (!g) return;  
    var run = ++locationRequest, before = readJSON('jawna.qibla.place', null), manualBefore = readJSON('jawna.place.manual', false);
    function current() { return run === locationRequest && (manual || (JSON.stringify(before) === JSON.stringify(readJSON('jawna.qibla.place', null)) && manualBefore === readJSON('jawna.place.manual', false))); }
    if (manual) { $('place').textContent = 'جارٍ تحديد الموقع…'; $('place-act').textContent = ''; mapAction(); }
    function go(Geo) {
      if (!current()) return;
      function ok(pos) {
        if (!current()) return;
        place = { lat: Math.round(pos.coords.latitude * 1000) / 1000, lon: Math.round(pos.coords.longitude * 1000) / 1000 };
        placeholder = false; freshFix = true;
        placeLabel = areaName(place) || 'موقعك الحالي';
        writeJSON('jawna.qibla.place', place);
        $('place-act').textContent = 'تحديث'; drawPlace();
        if (manual && root.JawnaUI) JawnaUI.toast('تم تحديث الموقع', { icon: 'location' });
      }
      function fail(err) {
        if (!current()) return;
        $('place-act').textContent = 'تحديث';
        if (manual) { if (!freshFix) { savedPlace(); drawPlace(); } else { mapAction(); $('place').textContent = placeLabel; } if (root.JawnaUI) JawnaUI.toast(err && err.code === 1 ? T('الموقع غير مسموح. فعّله من إعدادات الجهاز، أو اختر مدينتك من الإعدادات.', 'Location is off for this app. Turn it on in your phone settings, or pick your city in Settings.') : 'تعذر تحديد الموقع', { icon: 'warning' }); }  
      }
      var options = { enableHighAccuracy: false, timeout: 15000, maximumAge: 10 * 60 * 1000 };
      if (Geo && Geo.getCurrentPosition) { try { Geo.getCurrentPosition(options).then(ok, fail); } catch (e) { fail(); } }
      else g.getCurrentPosition(ok, fail, options);
    }
    if (manual) { go(); return; }
    var C = root.Capacitor, Geo = null, check;
    try {
      Geo = C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.Geolocation;
      if (Geo && Geo.checkPermissions) check = Geo.checkPermissions().then(function (r) { return !!r && (r.location === 'granted' || r.coarseLocation === 'granted'); });
      else if (n.permissions && n.permissions.query) check = n.permissions.query({ name: 'geolocation' }).then(function (r) { return !!r && r.state === 'granted'; });
    } catch (e) {}
    if (check) Promise.resolve(check).then(function (granted) { if (granted) go(Geo); }, function () {});
  }
  $('locate').addEventListener('click', function () { locate(true); });
  $('place-row').addEventListener('click', function () { locate(true); });
  if (!hap() && !navigator.vibrate) $('vib').closest('li').hidden = true;  
  root.addEventListener('jawna-place', function () { var n = areaName(place); if (n && n !== placeLabel && $('place-act').textContent) { placeLabel = n; $('place').textContent = n; } });
  (function () { var nc = $('nc-deg'), sp = nc && nc.parentNode; if (!sp) return; var T2 = function (a, e) { return EN ? e : a; };  
    sp.innerHTML = '<b>' + T2('لا تتوفر بوصلة في هذا الجهاز', 'No compass on this device') + '</b><br>' + T2('استخدم الزاوية أعلاه مع بوصلة أخرى أو خريطة.', 'Use the angle above with another compass or a map.') + '<bdi id="nc-deg" hidden></bdi>'; })();
   
  (function () { var nc = $('nocompass'), sec = $('vib').closest('section'); if (!nc || !sec || !window.MutationObserver) return;
    var sync = function () { sec.hidden = !nc.hidden; }; sync(); new MutationObserver(sync).observe(nc, { attributes: true, attributeFilter: ['hidden'] }); })();
  $('vib').checked = vibrate;
  $('vib').addEventListener('change', function () { vibrate = this.checked; writeJSON('jawna.qibla.vibrate', vibrate); if (vibrate) buzz(20); });
  $('tips').addEventListener('click', function () {
    if (!root.JawnaUI) return;
    JawnaUI.sheet({ title: 'دقة البوصلة', detents: ['fit'], body:
      '<ol class="tips"><li>ضع الجوال مسطّحًا على يدك أو على سطح مستوٍ.</li>' +
      '<li>ابتعد عن المعادن والأجهزة الكهربائية وأغطية الجوال المغناطيسية.</li>' +
      '<li>إذا اضطرب الاتجاه، حرّك الجوال في الهواء على شكل رقم ٨ عدة مرات لمعايرة البوصلة.</li>' +
      '<li>عند الوصول للاتجاه يتحول القرص إلى اللون الأخضر ويهتز الجوال (إن كان يدعم الاهتزاز).</li>' +
      '<li>بدون بوصلة؟ استخدم الزاوية من الشمال: <bdi>' + ar(Math.round(qibla)) + '°</bdi> باتجاه عقارب الساعة.</li>' +
      '<li>' + T('الاتجاه من الشمال الحقيقي، لا المغناطيسي. فرق البوصلة في موقعك ', 'The direction is from true north, not magnetic north. The compass difference at your place is ') + '<bdi dir="ltr">' + declText() + '</bdi>' + T('، ويُصحَّح تلقائيًا (نموذج WMM2025).', ', corrected automatically (WMM2025 model).') + '</li></ol>' });
  });
  addEventListener('orientationchange', function () { if (heading != null) render(); });

  drawPlace();
  locate(false);

   
  root.JawnaQiblaLive = { qibla: function () { return qibla; }, heading: function () { return heading; }, decl: function () { return decl; }, buzz: buzz, T: T, ar: ar };
  { var cs = document.createElement('script'); cs.src = '/islam/qibla/qibla-cam.js?v=023575cf1fa2'; cs.defer = true; document.head.appendChild(cs); }
})(typeof window !== 'undefined' ? window : this);
