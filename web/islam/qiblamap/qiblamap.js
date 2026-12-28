 
 
 
 
 
 
 
 
 
 
(function (root) {
  'use strict';
  var doc = root.document;
  if (!doc || root.FawzQMap) return;
  var KAABA = { lat: 21.4225241, lon: 39.8261818 };
  var S = root.JawnaSettings, UI = root.JawnaUI;
  var EN = false; try { EN = !!(S && S.lang && S.lang() === 'en'); } catch (e) {}
  var UIL = 'ar'; try { UIL = (S && S.lang && S.lang()) || 'ar'; } catch (e) {}
  var NONAR = UIL !== 'ar', LTR = !/^(ar|fa|ur|ps|sd|ku|ug|pa)$/.test(UIL), LAT = LTR;  
  var MAPL = EN ? 'en' : !LAT ? 'ar' : /^(fr|de|es|it|pt|nl|tr|ru|id|ms|zh|th|vi|pl)$/.test(UIL) ? UIL : 'en';
  function T(a, e) { if (EN) return e; if (!NONAR) return a; try { if (S.i18nOk && S.i18nOk()) { var o = S.t(a); if (o && o !== a) return o; } } catch (x) {} return e; }  
  var RAD = Math.PI / 180;
  function dg(s) { return String(s); }  
  function deg(n) { return dg(Math.round(((n % 360) + 360) % 360)) + '°'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function readJSON(k, fb) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch (e) { return fb; } }
  function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function valid(p) { return !!p && isFinite(p.lat) && isFinite(p.lon) && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180 && !(+p.lat === 0 && +p.lon === 0); }
  function wrapLon(l) { return ((l + 180) % 360 + 360) % 360 - 180; }
  function distText(m) {
    if (NONAR && !EN) { try { var u82 = m < 1000; return new Intl.NumberFormat(UIL, { style: 'unit', unit: u82 ? 'meter' : 'kilometer', unitDisplay: 'short', maximumFractionDigits: u82 ? 0 : m < 10000 ? 1 : 0, numberingSystem: 'latn' }).format(u82 ? Math.max(10, Math.round(m / 10) * 10) : m / 1000); } catch (e) {} }  
    if (m < 1000) return dg(Math.max(10, Math.round(m / 10) * 10)) + (S && S.lang && S.lang() !== 'ar' ? ' m' : ' م');  
    var k = m / 1000, s = k < 10 ? k.toFixed(1).replace(/\.0$/, '') : Math.round(k).toLocaleString('en');
    return dg(s) + (S && S.lang && S.lang() !== 'ar' ? ' km' : T(' كم', ' km'));
  }
  function kmText(km) { return dg(Math.round(km).toLocaleString('en')) + T(' كم', ' km'); }

   
  function bearing(a, b) {
    var y = Math.sin((b.lon - a.lon) * RAD) * Math.cos(b.lat * RAD);
    var x = Math.cos(a.lat * RAD) * Math.sin(b.lat * RAD) - Math.sin(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.cos((b.lon - a.lon) * RAD);
    return (Math.atan2(y, x) / RAD + 360) % 360;
  }
  function meters(a, b) {
    var dp = (b.lat - a.lat) * RAD, dl = (b.lon - a.lon) * RAD;
    var h = Math.sin(dp / 2) * Math.sin(dp / 2) + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(dl / 2) * Math.sin(dl / 2);
    return 2 * 6371008.8 * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  function offset(target, heading) { return ((target - heading + 540) % 360) - 180; }
   
  function gcPath(a, b) {
    var d = meters(a, b) / 6371008.8; if (d < 1e-7) return [[a.lat, a.lon], [b.lat, b.lon]];
    var p1 = a.lat * RAD, l1 = a.lon * RAD, p2 = b.lat * RAD, l2 = b.lon * RAD, out = [], prev = null, sd = Math.sin(d);
    var fs = []; for (var i = 0; i <= 24; i++) fs.push(Math.pow(i / 24, 3) * 0.02); for (i = 1; i <= 160; i++) fs.push(0.02 + 0.98 * i / 160);
    fs.forEach(function (f) {
      var A = Math.sin((1 - f) * d) / sd, B = Math.sin(f * d) / sd;
      var x = A * Math.cos(p1) * Math.cos(l1) + B * Math.cos(p2) * Math.cos(l2), y = A * Math.cos(p1) * Math.sin(l1) + B * Math.cos(p2) * Math.sin(l2), z = A * Math.sin(p1) + B * Math.sin(p2);
      var lat = Math.atan2(z, Math.sqrt(x * x + y * y)) / RAD, lon = Math.atan2(y, x) / RAD;
      if (prev != null) { while (lon - prev > 180) lon -= 360; while (lon - prev < -180) lon += 360; }
      prev = lon; out.push([lat, lon]);
    });
    return out;
  }
  function merc(lat) { return Math.log(Math.tan(Math.PI / 4 + Math.max(-85, Math.min(85, lat)) * RAD / 2)); }
  function unmerc(y) { return (2 * Math.atan(Math.exp(y)) - Math.PI / 2) / RAD; }

   
  function initialPlace() {
    var q = readJSON('jawna.qibla.place', null), m = readJSON('jawna.mosques.last', null), a = readJSON('jawna-alarm-place', null), own = readJSON('jawna.qmap.me', null);
    if (own && valid(own) && Date.now() - (own.at || 0) < 864e5 * 30) return { lat: +own.lat, lon: +own.lon, src: 'saved' };
    if (valid(q)) return { lat: +q.lat, lon: +q.lon, src: 'saved' };
    if (m && valid(m.me)) return { lat: +m.me.lat, lon: +m.me.lon, src: 'saved' };
    if (valid(a)) return { lat: +a.lat, lon: +a.lon, src: 'saved' };
    try { if (S && S.place) { var sp = S.place(); if (valid(sp) && !sp.isDefault) return { lat: +sp.lat, lon: +sp.lon, src: 'saved' }; } } catch (e) {}  
    return { lat: 24.2075, lon: 55.7447, src: 'default' };
  }
  

  function cityPlace() {
    var manual = false, p = null;
    try { manual = localStorage.getItem('jawna.place.manual') === '1'; } catch (e) {}
    if (!manual) return null;
    try { p = S && S.place ? S.place() : readJSON('jawna-alarm-place', null); } catch (e) { p = readJSON('jawna-alarm-place', null); }
    return valid(p) && !p.isDefault && !p.auto ? { lat: +p.lat, lon: +p.lon, src: 'city' } : null;
  }
  function nativeGeo() { try { var C = root.Capacitor; return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.Geolocation || null; } catch (e) { return null; } }
  function Geo(onFix, onFail) {
    var native = nativeGeo(), wid = null, nid = null, on = false;
    var o = { enableHighAccuracy: true, timeout: 20000, maximumAge: 10000 };
    function ok(pos) { if (pos && pos.coords && isFinite(pos.coords.latitude)) onFix({ lat: pos.coords.latitude, lon: pos.coords.longitude, acc: pos.coords.accuracy || 0 }); }
    function start() {
      if (on) return; on = true;
      if (native && native.watchPosition) {
        try { Promise.resolve(native.watchPosition(o, function (p, err) { if (err) onFail(err); else ok(p); })).then(function (id) { if (!on) { try { native.clearWatch({ id: id }); } catch (e) {} } else nid = id; }, onFail); } catch (e) { onFail(e); }
      } else if (root.navigator.geolocation) wid = root.navigator.geolocation.watchPosition(ok, function (e) { onFail(e); }, o);
      else onFail({ code: 2 });
    }
    function stop() {
      on = false;
      if (wid != null) { try { root.navigator.geolocation.clearWatch(wid); } catch (e) {} wid = null; }
      if (nid != null && native) { try { native.clearWatch({ id: nid }); } catch (e) {} nid = null; }
    }
    function granted() {
      try {
        if (native && native.checkPermissions) return Promise.resolve(native.checkPermissions()).then(function (r) { return !!r && (r.location === 'granted' || r.coarseLocation === 'granted'); }, function () { return false; });
        if (root.navigator.permissions && root.navigator.permissions.query) return root.navigator.permissions.query({ name: 'geolocation' }).then(function (r) { return r.state === 'granted'; }, function () { return false; });
      } catch (e) {}
      return Promise.resolve(false);
    }
    function ask() {
      if (native && native.requestPermissions) return Promise.resolve(native.requestPermissions()).then(function (r) { if (r && (r.location === 'granted' || r.coarseLocation === 'granted')) start(); else onFail({ code: 1 }); }, function () { onFail({ code: 1 }); });
      start(); return Promise.resolve();
    }
    return { start: start, stop: stop, granted: granted, ask: ask, isOn: function () { return on; } };
  }
  var calibShown = false;  
  function calibHint() {
    if (calibShown || !doc.getElementById('qm-map') || !UI || !UI.toast) return; calibShown = true;
    UI.toast(T('البوصلة تحتاج معايرة: حرّك الجوال في الهواء على شكل رقم ٨ عدة مرات', 'Compass needs calibrating: move your phone in a figure 8 a few times'), { icon: 'compass' });
  }
  

  var nhShared = null;
  function nativeHeading() {
    if (nhShared) return nhShared;
    var P = null;
    try { var C = root.Capacitor; if (C && C.isPluginAvailable && C.isPluginAvailable('FawzHeading')) P = C.Plugins.FawzHeading; } catch (e) {}
    if (!P) return null;
    var subs = [], quiet = function () {};
    var nTrue = false;  
    try { var G = root.Capacitor.Plugins.Geolocation; if (G && G.checkPermissions) G.checkPermissions().then(function (r) { nTrue = !!r && (r.location === 'granted' || r.coarseLocation === 'granted'); }, function () {}); } catch (e) {}
    P.addListener('heading', function (d) { var e = { webkitCompassHeading: d.heading, webkitCompassAccuracy: d.accuracy, trueNorth: typeof d.trueNorth === 'boolean' ? d.trueNorth : nTrue }; subs.slice().forEach(function (f) { f(e); }); });
    nhShared = {
      on: function (f) { if (subs.indexOf(f) < 0) subs.push(f); if (subs.length === 1) P.start().catch(quiet); },
      off: function (f) { var i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); if (!subs.length) P.stop().catch(quiet); }
    };
    root.addEventListener('pagehide', function () { P.stop().catch(quiet); });
    return nhShared;
  }
   
  var declCache = null;
  function declHere(p) {
    var k = p ? (+p.lat).toFixed(1) + ',' + (+p.lon).toFixed(1) : '';
    if (declCache && declCache.k === k && Date.now() - declCache.t < 6e4) return declCache.v;
    var v = 0; try { if (p && root.FawzWMM) v = root.FawzWMM.declination(+p.lat, +p.lon, 0); } catch (e) {}
    declCache = { k: k, t: Date.now(), v: isFinite(v) ? v : 0 }; return declCache.v;
  }
  function Compass(onHeading, origin) {
    var NH = nativeHeading();
    var EV = 'ondeviceorientationabsolute' in root ? 'deviceorientationabsolute' : 'deviceorientation';
    var needsTap = !NH && !!(root.DeviceOrientationEvent && typeof root.DeviceOrientationEvent.requestPermission === 'function');
    var listening = false, wanted = false, got = false;
    function sa() { return (root.screen && root.screen.orientation && root.screen.orientation.angle) || root.orientation || 0; }
    function h(e) {
      var v = null;
      if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) v = e.webkitCompassHeading;
      else if (e.absolute && e.alpha != null) v = 360 - e.alpha;
      if (v == null) return;
      if (typeof e.webkitCompassAccuracy === 'number' && (e.webkitCompassAccuracy < 0 || e.webkitCompassAccuracy > 25)) calibHint();  
      got = true; onHeading((v + (e.trueNorth === true ? 0 : declHere(origin())) + sa() + 720) % 360);  
    }
    function on() { if (listening) return; listening = true; if (NH) NH.on(h); else root.addEventListener(EV, h); }
    function off() { if (!listening) return; listening = false; if (NH) NH.off(h); else root.removeEventListener(EV, h); }
    return {
      supported: !!(NH || root.DeviceOrientationEvent), needsTap: needsTap,
      start: function () { wanted = true; on(); },
      ask: function () {
        return (needsTap ? root.DeviceOrientationEvent.requestPermission() : Promise.resolve('granted')).then(function (s) { if (s !== 'granted') throw new Error('denied'); wanted = true; writeJSON('jawna.qmap.compassOk', true); on(); });
      },
      pause: off, resume: function () { if (wanted) on(); }, stop: function () { wanted = false; off(); },
      got: function () { return got; }, wanted: function () { return wanted; }
    };
  }

   
  var ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/';
  var ESRI_ATTR = 'Powered by <a href="https://www.esri.com/" target="_blank" rel="noopener">Esri</a> · Esri, Maxar, Earthstar Geographics, GIS User Community';
  var OSM_ATTR = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
  function mosqAttr() { return T('المساجد', 'Mosques') + ' © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> (ODbL)'; }  

   
   
   
   
  function loadScript(src, attrs) {
    return new Promise(function (ok, no) {
      var s = doc.createElement('script'); s.src = src; s.async = true;
      if (attrs) Object.keys(attrs).forEach(function (k) { s.setAttribute(k, attrs[k]); });
      s.onload = ok; s.onerror = function () { no(new Error('script ' + src.split('?')[0])); }; doc.head.appendChild(s);
    });
  }
  var MK_URL = 'https://cdn.apple-mapkit.com/mk/5.81.72/mapkit.js', MK_SKIP = 'jawna.qmap.mkfail', MK_TOKEN = '/islam/api/mapkit-token';
  var mkP = null, mkLive = false, mkOnBreak = [];
  var MK_TOKC = 'qm-mk-token';    
  function mkToken(fresh) {
    if (!fresh) { try { var c = JSON.parse(root.sessionStorage.getItem(MK_TOKC) || 'null'); if (c && typeof c.t === 'string' && c.x - Date.now() > 300000) return Promise.resolve(c.t); } catch (e) {} }
    return root.fetch(MK_TOKEN, { credentials: 'omit', headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) { var e = new Error('token ' + r.status); e.auth = r.status === 401 || r.status === 403; throw e; } return r.json(); })
      .then(function (j) { if (!j || !j.token) { var e = new Error('token empty'); e.auth = true; throw e; }
        try { var x = JSON.parse(root.atob(String(j.token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp * 1000; if (x > Date.now()) root.sessionStorage.setItem(MK_TOKC, JSON.stringify({ t: j.token, x: x })); } catch (e) {}
        return j.token; });
  }
   
  function mapkitReady() {
    if (mkP) return mkP;
    mkP = new Promise(function (ok, no) {
      var skip = readJSON(MK_SKIP, 0);
      if (root.__qmNoMapKit || (skip && Date.now() - skip < 30 * 60 * 1000)) return no(new Error('mapkit skipped'));
      var done = false, timer = setTimeout(function () { fin(new Error('mapkit timeout')); }, 9000);
      function fin(err) {
        if (done) return; done = true; clearTimeout(timer);
        if (!err) { mkLive = true; return ok(root.mapkit); }
        try { root.sessionStorage.removeItem(MK_TOKC); } catch (e) {}  
        if (err.auth) writeJSON(MK_SKIP, Date.now());  
        mkReport(err);
        no(err);
      }
      var tok = mkToken(); tok.catch(fin);
      (root.mapkit && root.mapkit.init ? Promise.resolve() : loadScript(MK_URL, { crossorigin: 'anonymous', 'data-libraries': 'map,annotations,overlays,services' })).then(function () {
        var mk = root.mapkit; if (!mk || !mk.init) return fin(new Error('no mapkit'));
        mk.addEventListener('configuration-change', function (e) { if (e && (e.status === 'Initialized' || e.status === 'Refreshed')) fin(); });
        mk.addEventListener('error', function (e) {
          var err = new Error('mapkit ' + (e && e.status)); err.auth = true;
          if (!done) return fin(err);
           
          try { root.sessionStorage.removeItem(MK_TOKC); } catch (x) {} writeJSON(MK_SKIP, Date.now()); mkOnBreak.forEach(function (f) { try { f(); } catch (x) {} });
        });
        var first = true;
        mk.init({ language: MAPL, authorizationCallback: function (cb) { var p = first ? tok : mkToken(true); first = false; p.then(cb, function () {}); } });
      }, fin);
    });
    return mkP;
  }
   
  function mkReport(err) {
    try {
      if (Date.now() - (readJSON('jawna.qmap.mkrep', 0) || 0) < 6 * 36e5) return; writeJSON('jawna.qmap.mkrep', Date.now());
      var C = root.Capacitor, plat = C && C.getPlatform ? C.getPlatform() : 'web';
      root.fetch(MK_TOKEN + '?fail=' + encodeURIComponent(String(err && err.message || err).slice(0, 80)) + '&p=' + encodeURIComponent(plat) + '&o=' + encodeURIComponent(String(root.location.protocol).slice(0, 12)) + '&mk=' + (root.mapkit ? 1 : 0), { credentials: 'omit' }).catch(function () {});
    } catch (e) {}
  }
   
  function isIOS() {
    try { var C = root.Capacitor; if (C && C.getPlatform) { var p = C.getPlatform(); if (p === 'ios') return true; if (p === 'android') return false; } } catch (e) {}
    var n = root.navigator || {}; return /iPhone|iPad|iPod/.test(n.userAgent || '') || (n.platform === 'MacIntel' && n.maxTouchPoints > 1);
  }
  function mapSrc() { var v = readJSON('jawna.qmap.src', null); if (v === 'google' && !readJSON('jawna.qmap.gkey', null)) v = null; return v === 'apple' || v === 'osm' || v === 'google' ? v : isIOS() ? 'apple' : 'osm'; }
  function setMapSrc(v) { writeJSON('jawna.qmap.src', v); }
  var gP = null;
  function googleReady(key) {
    if (gP) return gP;
    gP = new Promise(function (ok, no) {
      if (root.google && root.google.maps && root.google.maps.Map) return ok(root.google.maps);
      var t = setTimeout(function () { no(new Error('google timeout')); }, 9000);
      root.__qmGReady = function () { clearTimeout(t); if (root.google && root.google.maps && root.google.maps.Map) ok(root.google.maps); else no(new Error('no google')); };
      root.gm_authFailure = function () { writeJSON('jawna.qmap.gkey', null); };
      loadScript('https://maps.googleapis.com/maps/api/js?key=' + encodeURIComponent(key) + '&v=weekly&language=' + MAPL + '&callback=__qmGReady').catch(function (e) { clearTimeout(t); no(e); });
    });
    return gP;
  }
  function leafletReady(js, css) {
    if (css && !doc.querySelector('link[data-qm-lcss]')) { var l = doc.createElement('link'); l.rel = 'stylesheet'; l.href = css; l.setAttribute('data-qm-lcss', ''); doc.head.appendChild(l); }
    if (root.L && root.L.map) return Promise.resolve(root.L);
    return loadScript(js).then(function () { if (!root.L) throw new Error('no leaflet'); return root.L; });
  }
  function isDark() {
    var t = doc.documentElement.getAttribute('data-theme');
    if (t) return t === 'dark';
    return !!(root.matchMedia && root.matchMedia('(prefers-color-scheme: dark)').matches);
  }

   
  var TILE_OPT = { maxZoom: 20, referrerPolicy: 'strict-origin-when-cross-origin', crossOrigin: false, keepBuffer: 3, updateWhenZooming: false };
  function lfEngine(Lf, box, o) {
     
     
     
    function again(t, n) {
      if (!t.parentNode || n > 4) return; t._qmTry = n;
      var u = t.src.replace(/[?&]qmr=\d+$/, '');
      t.src = u + (u.indexOf('?') < 0 ? '?' : '&') + 'qmr=' + n;
    }
    function retry(tl) {
      return tl.on('tileerror', function (e) {
        var t = e.tile; if (!t || !t.src) return;
        var n = (t._qmTry || 0) + 1; clearTimeout(t._qmStall);
        setTimeout(function () { again(t, n); }, 400 * n * n);
      }).on('tileloadstart', function (e) {
        var t = e.tile; if (!t) return;
        (function watch() {
          clearTimeout(t._qmStall);
          t._qmStall = setTimeout(function () {
            if (t.complete && t.naturalWidth) return;
            again(t, (t._qmTry || 0) + 1); if (t._qmTry < 4) watch();
          }, 2500);
        })();
      }).on('tileload', function (e) { if (e.tile) clearTimeout(e.tile._qmStall); });
    }
    function layer(kind, labels) {
      if (kind === 'map') return retry(Lf.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', Lf.extend({}, TILE_OPT, { maxNativeZoom: 19, attribution: OSM_ATTR })));
      var g = [retry(Lf.tileLayer(ESRI + 'World_Imagery/MapServer/tile/{z}/{y}/{x}', Lf.extend({}, TILE_OPT, { maxNativeZoom: 18, attribution: ESRI_ATTR })))];
      if (labels) g.push(retry(Lf.tileLayer(ESRI + 'Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', Lf.extend({}, TILE_OPT, { maxNativeZoom: 18, opacity: 0.9 }))));
      return Lf.layerGroup(g);
    }
    var map, base, cattr;
    if (o.interactive) {
      map = Lf.map(box, { zoomControl: false, attributionControl: false, zoomSnap: 0, zoomDelta: 0.5, wheelPxPerZoomLevel: 100, maxZoom: 20, minZoom: 2, inertiaDeceleration: 2600, worldCopyJump: false })
        .setView([o.lat, o.lon], o.zoom, { animate: false });
      var attr = Lf.control.attribution({ position: 'bottomleft', prefix: '<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>' }).addTo(map);
      attr.addAttribution(mosqAttr());
      if (o.fine) Lf.control.zoom({ position: 'topleft', zoomInTitle: T('تكبير', 'Zoom in'), zoomOutTitle: T('تصغير', 'Zoom out') }).addTo(map);
      base = layer(o.kind, o.labels).addTo(map);
    } else {
      map = Lf.map(box, { dragging: false, touchZoom: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false, zoomControl: false, attributionControl: false, zoomSnap: 0, fadeAnimation: true })
        .setView([o.lat, o.lon], o.zoom, { animate: false });
      cattr = Lf.control.attribution({ position: 'topright', prefix: false }).addTo(map);
      base = layer('sat', false).addTo(map);
      cattr.removeAttribution(ESRI_ATTR); cattr.addAttribution('Esri, Maxar, Earthstar · © OpenStreetMap');
    }
    function divIcon(ic) { return Lf.divIcon({ className: ic.cls, html: ic.html, iconSize: [ic.w, ic.h], iconAnchor: [ic.ax, ic.ay] }); }
    return {
      name: 'leaflet', map: map,
      kind: function (k) { map.removeLayer(base); base = layer(k, o.labels).addTo(map); base.eachLayer && base.eachLayer(function (l) { l.bringToBack && l.bringToBack(); }); },
      line: function (st) { var pl = Lf.polyline([], Lf.extend({ interactive: false }, st)).addTo(map); return { set: function (pts) { pl.setLatLngs(pts); } }; },
      circle: function (lat, lon) {
        var c = Lf.circle([lat, lon], { radius: 1, color: '#fff', weight: 1, opacity: 0.5, fillColor: '#fff', fillOpacity: 0.08, interactive: false });
        return { set: function (la, lo, r) { c.setLatLng([la, lo]).setRadius(r); }, show: function () { if (!map.hasLayer(c)) c.addTo(map); } };
      },
      marker: function (lat, lon, ic, op) {
        var mo = { icon: divIcon(ic), keyboard: !!op.keyboard, interactive: op.interactive !== false };
        if (op.title) mo.title = op.title; if (op.alt) mo.alt = op.alt; if (op.rise) mo.riseOnHover = true; if (op.z) mo.zIndexOffset = op.z;
        var mk = Lf.marker([lat, lon], mo);
        if (op.click) mk.on('click', op.click);
        mk.addTo(map);
        return { el: function () { return mk.getElement(); }, pos: function (la, lo) { mk.setLatLng([la, lo]); }, icon: function (i) { mk.setIcon(divIcon(i)); }, z: function (n) { mk.setZIndexOffset(n); } };
      },
      zoom: function () { return map.getZoom(); },
      center: function () { var c = map.getCenter(); return { lat: c.lat, lon: Lf.Util.wrapNum(c.lng, [-180, 180], true) }; },
      view: function (lat, lon, z, anim) { map.setView([lat, lon], z == null ? map.getZoom() : z, { animate: !!anim }); },
      pan: function (lat, lon) { map.panTo([lat, lon], { animate: true, duration: 0.6 }); },
      fly: function (lat, lon, z, dur) { map.flyTo([lat, lon], z, { duration: dur || 0.8 }); },
      fit: function (a, b, pad, dur) { map.flyToBounds(Lf.latLngBounds([[a.lat, a.lon], [b.lat, b.lon]]), { padding: pad, duration: dur || 1.2 }); },
      offCenter: function (lat, lon) { return map.latLngToContainerPoint([lat, lon]).distanceTo(map.getSize().divideBy(2)); },
      on: function (ev, fn) { map.on(ev === 'drag' ? 'dragstart' : 'moveend', fn); },
      resize: function () { map.invalidateSize(); }
    };
  }

   
  function mkEngine(mk, box, o) {
    function C(lat, lon) { return new mk.Coordinate(lat, wrapLon(lon)); }
     
    var pad = { top: 0, bottom: 0 };
    function size() { var r = box.getBoundingClientRect(); return { w: r.width || root.innerWidth || 390, h: Math.max(100, (r.height || root.innerHeight || 600) - pad.top - pad.bottom) }; }
     
    function region(lat, lon, z) {
      var s = size(), world = 256 * Math.pow(2, z), ppr = world / (2 * Math.PI), y = merc(lat);
      var top = unmerc(y + s.h / 2 / ppr), bot = unmerc(y - s.h / 2 / ppr);
      return new mk.CoordinateRegion(C(lat, lon), new mk.CoordinateSpan(Math.max(1e-6, Math.min(170, top - bot)), Math.max(1e-6, Math.min(359, 360 * s.w / world))));
    }
    function type(k) { return k === 'map' ? mk.Map.MapTypes.Standard : o.labels ? mk.Map.MapTypes.Hybrid : mk.Map.MapTypes.Satellite; }
    if (o.pad) { try { pad = o.pad(); } catch (e) {} }
    var FV = mk.FeatureVisibility || {};
    var opts = {
      mapType: type(o.kind), showsCompass: FV.Hidden, showsScale: FV.Hidden, showsMapTypeControl: false,
      showsZoomControl: !!(o.interactive && o.fine), showsUserLocationControl: false,
      isRotationEnabled: false, isScrollEnabled: !!o.interactive, isZoomEnabled: !!o.interactive,
      region: region(o.lat, o.lon, o.zoom)
    };
    if (pad.top || pad.bottom) opts.padding = new mk.Padding(pad.top, 0, pad.bottom, 0);
    if (mk.Map.ColorSchemes) opts.colorScheme = isDark() ? mk.Map.ColorSchemes.Dark : mk.Map.ColorSchemes.Light;
    if (mk.PointOfInterestFilter && mk.PointOfInterestFilter.excludingAllCategories) opts.pointOfInterestFilter = mk.PointOfInterestFilter.excludingAllCategories;
    else opts.showsPointsOfInterest = false;
    if ('isPitchEnabled' in mk.Map.prototype) opts.isPitchEnabled = false;
    var map = new mk.Map(box, opts);
    box.classList.add('qm-mk');
     
    var credit = doc.createElement('div'); credit.className = 'qm-mkcredit' + (LTR ? ' is-r' : '');   credit.innerHTML = o.interactive ? mosqAttr() : OSM_ATTR;
    function keepCredit() { if (credit.parentNode !== box) box.appendChild(credit); }  
    keepCredit(); setTimeout(keepCredit, 1500); setTimeout(keepCredit, 5000); map.addEventListener('region-change-end', keepCredit);
    if (root.matchMedia) try { root.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { if (mk.Map.ColorSchemes) map.colorScheme = isDark() ? mk.Map.ColorSchemes.Dark : mk.Map.ColorSchemes.Light; }); } catch (e) {}
    function line(st) {
      var style = new mk.Style({ strokeColor: st.color, strokeOpacity: st.opacity == null ? 1 : st.opacity, lineWidth: st.weight, lineCap: 'round', lineJoin: 'round' });
      var ovs = [];
      return {
        set: function (pts) {
           
          var segs = [[]], last = null;
          pts.forEach(function (p) { var lo = wrapLon(p[1]); if (last != null && Math.abs(lo - last) > 180) segs.push([]); segs[segs.length - 1].push(new mk.Coordinate(p[0], lo)); last = lo; });
          segs = segs.filter(function (s) { return s.length > 1; });
          if (ovs.length === segs.length) { segs.forEach(function (s, i) { ovs[i].points = s; }); return; }
          if (ovs.length) map.removeOverlays(ovs);
          ovs = segs.map(function (s) { return new mk.PolylineOverlay(s, { style: style, enabled: false }); });
          if (ovs.length) map.addOverlays(ovs);
        }
      };
    }
    return {
      name: 'mapkit', map: map,
      kind: function (k) { map.mapType = type(k); },
      line: line,
      circle: function (lat, lon) {
        var c = new mk.CircleOverlay(C(lat, lon), 1, { enabled: false, style: new mk.Style({ strokeColor: '#fff', strokeOpacity: 0.5, lineWidth: 1, fillColor: '#fff', fillOpacity: 0.08 }) }), on = false;
        return { set: function (la, lo, r) { c.coordinate = C(la, lo); c.radius = Math.max(1, r); }, show: function () { if (!on) { on = true; map.addOverlay(c); } } };
      },
      marker: function (lat, lon, ic, op) {
        var el = doc.createElement('div'), cur = ic;
        function paint(i) { cur = i; el.className = i.cls + ' qm-mkann'; el.innerHTML = i.html; el.style.width = i.w + 'px'; el.style.height = i.h + 'px'; }
        paint(ic);
        if (op.title) el.title = op.title;
        if (op.alt) el.setAttribute('aria-label', op.alt);
        var a = new mk.Annotation(C(lat, lon), function () { return el; }, {
          anchorOffset: new root.DOMPoint(ic.ax - ic.w / 2, ic.ay - ic.h), calloutEnabled: false, animates: false,
          enabled: !!op.click, size: { width: ic.w, height: ic.h }, title: '', accessibilityLabel: op.alt || op.title || ''
        });
        if (op.click) a.addEventListener('select', function () { op.click(); setTimeout(function () { a.selected = false; }, 0); });
        map.addAnnotation(a);
        function lift(n) { el.style.zIndex = n ? String(1000 + n) : ''; }
        if (op.z) setTimeout(function () { lift(op.z); }, 0);
        return { el: function () { return el; }, pos: function (la, lo) { a.coordinate = C(la, lo); }, icon: function (i) { paint(i); }, z: lift };
      },
      zoom: function () { var r = map.region; return Math.log(360 * size().w / (256 * Math.max(1e-9, r.span.longitudeDelta))) / Math.LN2; },
      center: function () { var c = map.center; return { lat: c.latitude, lon: wrapLon(c.longitude) }; },
      view: function (lat, lon, z, anim) { if (z == null) map.setCenterAnimated(C(lat, lon), !!anim); else map.setRegionAnimated(region(lat, lon, z), !!anim); },
      pan: function (lat, lon) { map.setCenterAnimated(C(lat, lon), true); },
      fly: function (lat, lon, z) { map.setRegionAnimated(region(lat, lon, z), true); },
      fit: function (a, b, pad) {
        var s = size(), ya = merc(a.lat), yb = merc(b.lat), dx = Math.abs(a.lon - b.lon) / 360, dy = Math.abs(ya - yb) / (2 * Math.PI);
        var z = Math.log(Math.min((s.w - 2 * pad[0]) / (256 * Math.max(dx, 1e-9)), (s.h - 2 * pad[1]) / (256 * Math.max(dy, 1e-9)))) / Math.LN2;
        map.setRegionAnimated(region(unmerc((ya + yb) / 2), (a.lon + b.lon) / 2, Math.min(18, z)), true);
      },
      offCenter: function (lat, lon) {
        var p = map.convertCoordinateToPointOnPage(C(lat, lon)), r = box.getBoundingClientRect();
        return Math.sqrt(Math.pow(p.x - (root.pageXOffset || 0) - (r.left + r.width / 2), 2) + Math.pow(p.y - (root.pageYOffset || 0) - (r.top + pad.top + (r.height - pad.top - pad.bottom) / 2), 2));
      },
      on: function (ev, fn) { map.addEventListener(ev === 'drag' ? 'scroll-start' : 'region-change-end', fn); },
      resize: function () {}
    };
  }
   
  function gEngine(g, box, o) {
    function type(k) { return k === 'map' ? 'roadmap' : o.labels ? 'hybrid' : 'satellite'; }
    var map = new g.Map(box, {
      center: { lat: o.lat, lng: o.lon }, zoom: o.zoom, mapTypeId: type(o.kind), isFractionalZoomEnabled: true,
      disableDefaultUI: true, zoomControl: !!(o.interactive && o.fine), keyboardShortcuts: !!o.interactive, clickableIcons: false, tilt: 0, heading: 0,
      gestureHandling: o.interactive ? 'greedy' : 'none', backgroundColor: '#1c1c1e', colorScheme: isDark() ? 'DARK' : 'LIGHT',
      styles: [{ featureType: 'poi', stylers: [{ visibility: 'off' }] }, { featureType: 'transit', stylers: [{ visibility: 'off' }] }]  
    });
    box.classList.add('qm-gm');
    var credit = doc.createElement('div'); credit.className = 'qm-mkcredit qm-gcredit' + (LTR ? ' is-r' : ''); credit.innerHTML = o.interactive ? mosqAttr() : OSM_ATTR;
    box.appendChild(credit);
     
    function HtmlMarker(lat, lon, ic, op) { this.p = new g.LatLng(lat, lon); this.op = op; this.el = doc.createElement('div'); this.paint(ic); this.setMap(map); }
    HtmlMarker.prototype = new g.OverlayView();
    HtmlMarker.prototype.paint = function (i) { this.ic = i; var e = this.el; e.className = i.cls + ' qm-gann'; e.innerHTML = i.html; e.style.cssText = 'position:absolute;width:' + i.w + 'px;height:' + i.h + 'px;' + (this.zi ? 'z-index:' + this.zi + ';' : ''); this.draw && this.getProjection && this.getProjection() && this.draw(); };
    HtmlMarker.prototype.onAdd = function () {
      var self = this, op = this.op, e = this.el;
      if (op.title) e.title = op.title; if (op.alt) e.setAttribute('aria-label', op.alt);
      if (op.click) { e.style.cursor = 'pointer'; e.addEventListener('click', function (ev) { ev.stopPropagation(); op.click(); }); g.OverlayView.preventMapHitsAndGesturesFrom(e); }
      this.getPanes()[op.click ? 'overlayMouseTarget' : 'overlayImage'].appendChild(e);
      if (op.z) self.zi = 1000 + op.z;
    };
    HtmlMarker.prototype.draw = function () { var pr = this.getProjection(); if (!pr) return; var pt = pr.fromLatLngToDivPixel(this.p); this.el.style.left = (pt.x - this.ic.ax) + 'px'; this.el.style.top = (pt.y - this.ic.ay) + 'px'; this.el.style.zIndex = this.zi ? String(this.zi) : String(Math.round(pt.y)); };
    HtmlMarker.prototype.onRemove = function () { if (this.el.parentNode) this.el.parentNode.removeChild(this.el); };
    var proj = new g.OverlayView(); proj.onAdd = function () {}; proj.draw = function () {}; proj.setMap(map);
    return {
      name: 'google', map: map,
      kind: function (k) { map.setMapTypeId(type(k)); },
      line: function (st) { var pl = new g.Polyline({ map: map, clickable: false, strokeColor: st.color, strokeOpacity: st.opacity == null ? 1 : st.opacity, strokeWeight: st.weight, geodesic: false }); return { set: function (pts) { pl.setPath(pts.map(function (p) { return { lat: p[0], lng: p[1] }; })); } }; },
      circle: function (lat, lon) {
        var c = new g.Circle({ center: { lat: lat, lng: lon }, radius: 1, strokeColor: '#fff', strokeOpacity: 0.5, strokeWeight: 1, fillColor: '#fff', fillOpacity: 0.08, clickable: false });
        return { set: function (la, lo, r) { c.setCenter({ lat: la, lng: lo }); c.setRadius(Math.max(1, r)); }, show: function () { if (!c.getMap()) c.setMap(map); } };
      },
      marker: function (lat, lon, ic, op) {
        var m = new HtmlMarker(lat, lon, ic, op);
        return { el: function () { return m.el; }, pos: function (la, lo) { m.p = new g.LatLng(la, lo); m.draw(); }, icon: function (i) { m.paint(i); }, z: function (n) { m.zi = n ? 1000 + n : 0; m.draw(); } };
      },
      zoom: function () { return map.getZoom(); },
      center: function () { var c = map.getCenter(); return { lat: c.lat(), lon: wrapLon(c.lng()) }; },
      view: function (lat, lon, z) { if (z != null) map.setZoom(z); map.setCenter({ lat: lat, lng: lon }); },
      pan: function (lat, lon) { map.panTo({ lat: lat, lng: lon }); },
      fly: function (lat, lon, z) { map.panTo({ lat: lat, lng: lon }); if (z != null) map.setZoom(z); },
      fit: function (a, b, pad) { var bd = new g.LatLngBounds(); bd.extend({ lat: a.lat, lng: a.lon }); bd.extend({ lat: b.lat, lng: b.lon }); map.fitBounds(bd, { top: pad[1], bottom: pad[1], left: pad[0], right: pad[0] }); },
      offCenter: function (lat, lon) {
        var pr = proj.getProjection(); if (!pr) return 0;
        var p = pr.fromLatLngToContainerPixel(new g.LatLng(lat, lon)), r = box.getBoundingClientRect();
        return Math.sqrt(Math.pow(p.x - r.width / 2, 2) + Math.pow(p.y - r.height / 2, 2));
      },
      on: function (ev, fn) { map.addListener(ev === 'drag' ? 'dragstart' : 'idle', fn); },
      resize: function () {}
    };
  }
   
   
  function withEngine(box, ljs, lcss, o) {
    var src = mapSrc(), lf = function () { return leafletReady(ljs, lcss).then(function (Lf) { return lfEngine(Lf, box, o); }); };
    if (src === 'osm') return lf();
    if (src === 'google') return googleReady(readJSON('jawna.qmap.gkey', '')).then(function (g) { return gEngine(g, box, o); }).catch(function (e) {
      if (box.classList.contains('qm-gm')) throw e; return lf();
    });
    return mapkitReady().then(function (mk) { return mkEngine(mk, box, o); }).catch(function (e) {
      if (box.classList.contains('qm-mk')) throw e;  
      return lf();
    });
  }

   
  var KAABA_SVG = '<g class="qm-k"><path d="M-12 -7.5 0 -12l12 4.5v15L0 12l-12-4.5Z" class="qm-k__body"/><path d="M-12 -3.5 0 -8l12 4.5" class="qm-k__band"/><path d="M-12 -7.5 0 -3l12-4.5M0 -3v15" class="qm-k__edge"/><rect x="2.5" y="1" width="4" height="7" rx="1" class="qm-k__door"/></g>';
   
  var MOSQUE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2a1.6 1.6 0 1 0 1.2 2.7 1.9 1.9 0 1 1-1.2-2.7Z" class="g-cres"/><path d="M12 6.4c-3.4 1.6-5.6 3.9-5.6 6.6h11.2c0-2.7-2.2-5-5.6-6.6Z"/><path d="M5.2 14h13.6v7.3H5.2Z"/><path d="M10.2 21.3v-3.4a1.8 1.8 0 0 1 3.6 0v3.4Z" class="g-door"/><path d="M2.4 9.6h1.8v11.7H2.4zM19.8 9.6h1.8v11.7h-1.8z"/><path d="M3.3 7.2l.9 2.4H2.4z M20.7 7.2l.9 2.4h-1.8z"/></svg>';
    var MAT_SVG = '<g class="qm-mat"><g class="qm-mat__fr"><path d="M-17 40v5M-11 40v5M-5 40v5M1 40v5M7 40v5M13 40v5M17 40v5M-17 -40v-5M-11 -40v-5M-5 -40v-5M1 -40v-5M7 -40v-5M13 -40v-5M17 -40v-5"/></g><rect x="-24" y="-40" width="48" height="80" rx="4" class="qm-mat__rug"/><rect x="-19" y="-35" width="38" height="70" rx="2" class="qm-mat__line"/><path d="M-13 30V-10a13 17 0 0 1 26 0V30Z" class="qm-mat__arch"/><path d="M0 -21v6" class="qm-mat__line"/><path d="M0 -12l3.5 4L0 -4l-3.5-4Z" class="qm-mat__lamp"/><path d="M-13 30h26" class="qm-mat__line"/></g>';
  function letters() { return LAT ? ['N', 'E', 'S', 'W'] : ['ش', 'ق', 'ج', 'غ']; }
  function meHTML(big) {
    var R = big ? 100 : 0, L = letters(), s = '<svg viewBox="-120 -120 240 240" aria-hidden="true"><defs><radialGradient id="qmCone' + (big ? 'B' : 'S') + '" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="' + (big ? 96 : 60) + '"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>';
    if (big) {
      s += '<circle r="' + R + '" class="qm-ring"/><circle r="' + R + '" class="qm-ring2"/>';
      [[0, -R], [R, 0], [0, R], [-R, 0]].forEach(function (p, i) { s += '<g transform="translate(' + p[0] + ' ' + p[1] + ')" class="qm-tick' + (i === 0 ? ' n' : '') + '"><circle r="9"/><text dy=".35em">' + L[i] + '</text></g>'; });
      s += '<g class="qm-qdot"><g class="qm-qk" transform="translate(0 -' + R + ')"><circle r="15" class="qm-qkbg"/><g transform="scale(.82)">' + KAABA_SVG + '</g></g></g>';  
    }
    s += '<g class="qm-hd" style="display:none"><path class="qm-cone" d="M0 0L-' + (big ? 40 : 26) + ' -' + (big ? 88 : 56) + 'A' + (big ? 96 : 62) + ' ' + (big ? 96 : 62) + ' 0 0 1 ' + (big ? 40 : 26) + ' -' + (big ? 88 : 56) + 'Z" fill="url(#qmCone' + (big ? 'B' : 'S') + ')"/>' + (big ? '<circle cy="-' + R + '" r="7.5" class="qm-hdot"/>' : '') + '</g>';
    s += big ? MAT_SVG : '<circle r="11" class="qm-center"/><circle r="6.5" class="qm-centerdot"/>';  
    return s + '</svg>';
  }
  function turnSVG(right) { return '<svg viewBox="0 0 24 24" aria-hidden="true" class="qm-turn"><path d="' + (right ? 'M6 20v-7a5 5 0 0 1 5-5h8M15 4l4 4-4 4' : 'M18 20v-7a5 5 0 0 0-5-5H5M9 4 5 8l4 4') + '"/></svg>'; }
  function kaabaChip() { return '<svg viewBox="-14 -14 28 28" aria-hidden="true" class="qm-kchip">' + KAABA_SVG + '</svg>'; }

   
  function mName(m) { return LAT ? (m.nameEn || m.name || T('مسجد', 'Mosque')) : (m.name || m.nameEn || 'مسجد'); }
   
  function fetchMosques(c, r, g) {
    var JSn = root.JawnaSettings;  
    return (!g && JSn && JSn.mosquesNear ? JSn.mosquesNear(c.lat.toFixed(4), c.lon.toFixed(4), r, true) : root.fetch('/islam/api/mosques?lat=' + c.lat.toFixed(4) + '&lon=' + c.lon.toFixed(4) + '&r=' + r + '&auto=1'   + (g ? '&g=1' : ''), { headers: { Accept: 'application/json' } })
      .then(function (res) { if (!res.ok) throw new Error('status ' + res.status); return res.json(); }))
      .then(function (d) {
        writeJSON('jawna.qmap.gkey', d && typeof d.gmap === 'string' && d.gmap ? d.gmap : null);  
        return (d && Array.isArray(d.mosques) ? d.mosques : []).filter(function (m) { return valid(m) && m.id && (g || m.src !== 'google'); });
      });
  }
   
  var MOSQ_RE = /مسجد|جامع|مصلى|مصلّى|mosque|masjid|masjed|musall|jami/i;
  function appleMosques(c) {
    function shape(list) {
      var out = [], seen = {};
      (list || []).forEach(function (p) {
        var name = String(p.name || ''), lat = +p.lat, lon = +p.lon;
        if (!name || !MOSQ_RE.test(name) || !isFinite(lat) || !isFinite(lon)) return;
        var id = 'a:' + (p.id || (lat.toFixed(5) + ',' + lon.toFixed(5))); if (seen[id]) return; seen[id] = 1;
        var ar = /[؀-ۿ]/.test(name);
        out.push({ id: id, name: ar ? name : '', nameEn: ar ? '' : name, lat: Math.round(lat * 1e6) / 1e6, lon: Math.round(lon * 1e6) / 1e6, address: p.address ? String(p.address).slice(0, 160) : undefined, src: 'apple' });
      });
      return out;
    }
    try {
      var C = root.Capacitor, hd = C && C.PluginHeaders || [], fn = hd.filter(function (h) { return h.name === 'FawzMaps'; })[0];
      if (fn && (fn.methods || []).some(function (m) { return m.name === 'searchMosques'; }) && C.Plugins.FawzMaps) {
         
        return Promise.all([1000, 5000].map(function (rad) { return Promise.resolve(C.Plugins.FawzMaps.searchMosques({ lat: c.lat, lon: c.lon, radius: rad })).then(function (r) { return (r && r.places) || []; }, function () { return []; }); }))
          .then(function (a) { return shape(a[0].concat(a[1])); });
      }
    } catch (e) {}
    var mk = root.mapkit; if (!mkLive || !mk || !mk.Search) return Promise.resolve([]);
    return new Promise(function (ok) {
      var all = [], left = 4, done = false;  
      function fin() { if (!done) { done = true; ok(shape(all)); } }
      setTimeout(fin, 9000);
      [0.02, 0.09].forEach(function (span) { (LAT ? ['mosque', 'مسجد'] : ['مسجد', 'mosque']).forEach(function (q) {  
        try {
          var s = new mk.Search({ language: MAPL, region: new mk.CoordinateRegion(new mk.Coordinate(c.lat, c.lon), new mk.CoordinateSpan(span, span)), includeAddresses: false, includeQueries: false, includePhysicalFeatures: false, includePointsOfInterest: true });
          s.search(q, function (err, data) {
            if (!err && data && data.places) data.places.forEach(function (p) { if (p.coordinate) all.push({ id: p.id || p.muid, name: p.name, lat: p.coordinate.latitude, lon: p.coordinate.longitude, address: p.formattedAddress }); });
            if (--left === 0) fin();
          });
        } catch (e) { if (--left === 0) fin(); }
      }); });
    });
  }
  function cachedMosques(near) {
    var a = readJSON('jawna.qmap.last', null), b = readJSON('jawna.mosques.last', null), best = null;
    [a, b].forEach(function (c) { if (c && c.me && valid(c.me) && Array.isArray(c.mosques) && c.mosques.length && (!near || meters(near, c.me) < 3000) && (!best || c.at > best.at)) best = c; });
    return best;
  }
  function saveMosques(c, list) { writeJSON('jawna.qmap.last', { at: Date.now(), me: { lat: Math.round(c.lat * 1000) / 1000, lon: Math.round(c.lon * 1000) / 1000 }, mosques: list.filter(function (m) { return !m.src; }).slice(0, 60) }); }  
  function countText(n) {
    if (NONAR) return n === 1 ? '1 mosque nearby' : n + ' mosques nearby';
    if (n === 0) return 'لا مساجد مسجّلة قريبة';
    if (n === 1) return 'مسجد واحد قريب';
    if (n === 2) return 'مسجدان قريبان';
    return dg(n) + (n <= 10 ? ' مساجد قريبة' : ' مسجدًا قريبًا');
  }
   
  function isAndroidApp() { try { var C = root.Capacitor; return !!(C && C.getPlatform && C.getPlatform() === 'android'); } catch (e) { return false; } }
  function dirURL(m) {
    var ll = m.lat + ',' + m.lon, n = mName(m);
    if (isIOS()) return 'https://maps.apple.com/?daddr=' + ll + '&q=' + encodeURIComponent(n);
    if (isAndroidApp()) return 'geo:' + ll + '?q=' + ll + '(' + encodeURIComponent(n) + ')';
    return 'https://www.google.com/maps/dir/?api=1&destination=' + ll;
  }
  function goDirections(m) {
    var u = dirURL(m);
    if (u.indexOf('geo:') === 0) { root.location.href = u; return; }
    var a = doc.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.style.display = 'none';
    doc.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 0);
  }
  function dirLinks(m) {
    var ll = m.lat + ',' + m.lon, n = encodeURIComponent(mName(m));
    return '<div class="qm-dlinks"><a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' + ll + '">' + T('خرائط Google', 'Google Maps') + '</a><a target="_blank" rel="noopener" href="https://maps.apple.com/?daddr=' + ll + '&q=' + n + '">' + T('خرائط Apple', 'Apple Maps') + '</a></div>';
  }
  function haptic(p) { try { if (root.navigator.vibrate) root.navigator.vibrate(p || 8); } catch (e) {} }

   
   
   
  function page() {
    var $ = function (id) { return doc.getElementById(id); };
    var box = $('qm-map'); if (!box || box._qm) return; box._qm = true;
    if (EN) {
      doc.title = 'Qibla & Mosques';
      [['qm-title', 'Qibla & Mosques'], ['qm-back-t', 'Prayer'], ['qm-ask-btn', 'Locate me'], ['qm-compass', 'Start compass']].forEach(function (p) { if ($(p[0])) $(p[0]).textContent = p[1]; });
      [['qm-search', 'Search for a mosque'], ['qm-layer', 'Satellite or map'], ['qm-kaaba', 'My location, then the whole Qibla line'], ['qm-map', 'Qibla and mosques map']].forEach(function (p) { if ($(p[0])) $(p[0]).setAttribute('aria-label', p[1]); });
    }
    var place = initialPlace(), compassView = root.location.hash === '#compass';
    if (compassView) {
      var point = null;
      try {
        point = JSON.parse(sessionStorage.getItem('qm-from-compass'));
        sessionStorage.removeItem('qm-from-compass');
      } catch (e) {}
      if (!valid(point) || !Number.isFinite(point.lat) || !Number.isFinite(point.lon) ||
          !Number.isFinite(point.at) || point.at > Date.now() || Date.now() - point.at > 60000) {
        root.location.replace('/islam/qibla/'); return;
      }
      place = { lat: +point.lat, lon: +point.lon, src: 'compass', label: point.label };
      $('qm-back-t').textContent = T('القبلة', 'Qibla');
      var back = $('qm-back-t').closest('a');
      back.href = '/islam/qibla/';
       
      if (root.history.length > 1) {
        back.addEventListener('click', function (e) { e.preventDefault(); root.history.back(); });
      }
      doc.title = $('qm-title').textContent = NONAR ? T('الخريطة', 'Qibla map') : 'خريطة القبلة';
      doc.querySelector('h1').textContent = doc.title;
      box.setAttribute('aria-label', doc.title);
      $('qm-search').hidden = $('qm-count').hidden = true;
    }
    var kind = readJSON('jawna.qmap.layer', 'sat') === 'map' ? 'map' : 'sat';
    var fromCard = null; try { fromCard = JSON.parse(sessionStorage.getItem('qm-from-card') || 'null'); sessionStorage.removeItem('qm-from-card'); } catch (e) {}
    if (fromCard && (compassView || !valid(fromCard) || !(Date.now() - fromCard.at < 15000 && isFinite(fromCard.z)))) fromCard = null;
    if (fromCard) {
       
      place = { lat: +fromCard.lat, lon: +fromCard.lon, src: fromCard.src || (cityPlace() ? 'city' : 'saved') };
      doc.documentElement.classList.add('qm-from-card'); kind = 'sat';
    }
    var keep = null; try { keep = JSON.parse(sessionStorage.getItem('qm-keep-view') || 'null'); sessionStorage.removeItem('qm-keep-view'); } catch (e) {}  
    if (keep && (compassView || !(Date.now() - keep.at < 15000 && isFinite(keep.z) && valid(keep)))) keep = null;
    if (keep && keep.city && !fromCard) place = cityPlace() || place;
    var o = { interactive: true, labels: true, kind: kind, fine: !!(root.matchMedia && root.matchMedia('(pointer:fine)').matches),
      pad: function () { var n = doc.querySelector('.j-nav'), t = doc.querySelector('.j-tabbar'), h = root.innerHeight; return { top: n ? Math.max(0, Math.round(n.getBoundingClientRect().bottom)) : 0, bottom: t && t.getBoundingClientRect().width > t.getBoundingClientRect().height ? Math.max(0, Math.round(h - t.getBoundingClientRect().top)) : 0 };   },
      lat: fromCard ? fromCard.lat : keep ? keep.lat : place.lat, lon: fromCard ? fromCard.lon : keep ? keep.lon : place.lon, zoom: fromCard ? fromCard.z : keep ? keep.z : place.src === 'default' ? 12 : 16 };
    withEngine(box, box.getAttribute('data-ljs'), box.getAttribute('data-lcss'), o).then(function (M) { pageRun(M, $, box, place, kind, fromCard); }, function () {
      doc.documentElement.classList.add('qm-ready', 'qm-nomap');
      if (compassView) {
        $('qm-layer').hidden = $('qm-kaaba').hidden = true;
        $('qm-ask').hidden = false; $('qm-ask-btn').hidden = true;
        $('qm-ask-text').textContent = T('تعذّر تحميل الخريطة', 'Could not load the map') + ' · ' + deg(bearing(place, KAABA));
      }
    });
  }
  function pageRun(M, $, box, place, kind, fromCard) {
    var fix = null, follow = true, heading = null, shown = 0, raf = 0, facing = false;
    var compassView = place.src === 'compass';
    function reloadMap() {
      if (compassView) {
        var p = origin();
        try { sessionStorage.setItem('qm-from-compass', JSON.stringify({ lat: p.lat, lon: p.lon, at: Date.now(), label: fix ? T('موقعك الحالي', 'Your location') : place.label })); } catch (e) {}
      } else {
        try { var cc = M.center(); sessionStorage.setItem('qm-keep-view', JSON.stringify({ z: M.zoom(), lat: cc.lat, lon: cc.lon, city: !fix && place.src === 'city', at: Date.now() })); } catch (e) {}
      }
      root.location.reload();
    }
    doc.documentElement.classList.add('qm-eng-' + M.name);
    function setKind(k) { kind = k; M.kind(kind); writeJSON('jawna.qmap.layer', kind); $('qm-layer').setAttribute('aria-pressed', String(kind === 'map')); }
     
    $('qm-layer').addEventListener('click', function () {
      haptic();
      if (!UI || !UI.sheet) { setKind(kind === 'sat' ? 'map' : 'sat'); return; }
      var cur = mapSrc(), live = M.name === 'mapkit' ? 'apple' : M.name === 'google' ? 'google' : 'osm';
      var srcs = [['apple', T('خرائط Apple', 'Apple Maps')], ['osm', T('OpenStreetMap / القمر الصناعي', 'OpenStreetMap / satellite')]];
      if (readJSON('jawna.qmap.gkey', null)) srcs.push(['google', T('خرائط Google', 'Google Maps')]);
      var w = doc.createElement('div'); w.className = 'qm-srcs'; w.setAttribute('data-no-i18n', '');
      function group(title, items, on, cb) {
        var h = doc.createElement('p'); h.className = 'qm-srcs__h'; h.textContent = title; w.appendChild(h);
        var g = doc.createElement('div'); g.className = 'qm-srcs__g'; g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', title);
        items.forEach(function (it) {
          var b = doc.createElement('button'); b.type = 'button'; b.className = 'qm-srcs__b' + (it[0] === on ? ' is-on' : ''); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(it[0] === on)); b.textContent = it[1];
          b.addEventListener('click', function () { haptic(); cb(it[0]); }); g.appendChild(b);
        });
        w.appendChild(g);
      }
      var sh;
      group(T('مصدر الخريطة', 'Map source'), srcs, cur, function (v) {
        if (v === cur) { sh.close(); return; }
        setMapSrc(v); sh.close();
        if (v !== live) reloadMap();
      });
      group(T('العرض', 'View'), [['sat', T('قمر صناعي', 'Satellite')], ['map', T('خريطة', 'Map')]], kind, function (v) { sh.close(); if (v !== kind) setKind(v); });
      if (live !== cur) { var n = doc.createElement('p'); n.className = 'qm-srcs__n'; n.textContent = T('تعذّر تحميل الخريطة المختارة، فظهرت OpenStreetMap.', 'The chosen map could not load, so OpenStreetMap is shown.'); w.appendChild(n); }
      sh = UI.sheet({ title: T('الخريطة', 'Map'), detents: ['fit'], body: w });
    });
    $('qm-layer').setAttribute('aria-pressed', String(kind === 'map'));

    var lineGlow = M.line({ color: '#f5c451', weight: 9, opacity: 0.28, lineCap: 'round' });
    var line = M.line({ color: '#f2c14e', weight: 3, opacity: 0.95, lineCap: 'round' });
    var accCircle = M.circle(place.lat, place.lon);
    var me = M.marker(place.lat, place.lon, { cls: 'qm-me', html: meHTML(true), w: 240, h: 240, ax: 120, ay: 120 }, { interactive: false, z: 500 });
    M.marker(KAABA.lat, KAABA.lon, { cls: 'qm-kpin', html: '<svg viewBox="-16 -16 32 32" aria-hidden="true"><circle r="15"/>' + KAABA_SVG + '</svg>', w: 34, h: 34, ax: 17, ay: 17 }, { title: T('الكعبة المشرفة', 'The Kaaba') });

    function origin() { return fix || place; }
    function qibla() { return bearing(origin(), KAABA); }
    function drawPlace() {
      var o = origin(), q = qibla();
      var pts = gcPath(o, KAABA); line.set(pts); lineGlow.set(pts);
      me.pos(o.lat, o.lon);
      var el = me.el(); if (el) { var g = el.querySelector('.qm-qdot'); if (g) g.setAttribute('transform', 'rotate(' + q.toFixed(1) + ')');
         
        var mt = el.querySelector('.qm-mat'); if (mt) mt.setAttribute('transform', 'rotate(' + q.toFixed(1) + ')');
        var kq = el.querySelector('.qm-qk'); if (kq) kq.setAttribute('transform', 'translate(0 -100) rotate(' + (-q).toFixed(1) + ')'); }
      $('qm-qibla').innerHTML = kaabaChip() + '<span>' + T('القبلة', 'Qibla') + ' <bdi>' + deg(q) + '</bdi></span>';
      $('qm-dist').innerHTML = '<bdi>' + kmText(meters(o, KAABA) / 1000) + '</bdi>';
      $('qm-dist').title = T('المسافة إلى مكة', 'Distance to Makkah');
      renderHeading(); renderCount();
    }
    function renderHeading() {
      var el = me.el(), g = el && el.querySelector('.qm-hd'), chip = $('qm-head'), q = qibla();
      if (heading == null) { if (g) g.style.display = 'none'; chip.hidden = true; if (el) el.classList.remove('is-facing'); return; }
      if (g) { g.style.display = ''; g.setAttribute('transform', 'rotate(' + shown.toFixed(1) + ')'); }
      var off = offset(q, heading), abs = Math.abs(off), now = facing ? abs <= 7 : abs <= 4;
      if (now && !facing) haptic([30, 40, 30]);
      facing = now;
      if (el) el.classList.toggle('is-facing', facing);
      chip.hidden = false; chip.classList.toggle('is-facing', facing);
      chip.innerHTML = facing ? kaabaChip() + '<span>' + T('باتجاه القبلة', 'Facing Qibla') + '</span>' : turnSVG(off > 0) + '<b><bdi>' + deg(shown) + '</bdi></b>';
      chip.setAttribute('aria-label', facing ? T('أنت باتجاه القبلة', 'You are facing the Qibla') : (off > 0 ? T('استدر يمينًا', 'Turn right') : T('استدر يسارًا', 'Turn left')) + ' ' + Math.round(abs) + '°');
    }
    function animate() {
      raf = 0; if (heading == null) return;
      var d = offset(heading, shown); shown = (shown + d * 0.22 + 360) % 360; renderHeading();
      if (Math.abs(d) > 0.15) raf = root.requestAnimationFrame(animate);
    }
    var compass = Compass(function (h) {
      var first = heading == null; heading = h; if (first) { shown = h; $('qm-compass').hidden = true; }
      if (!raf) raf = root.requestAnimationFrame(animate);
    }, origin);
    if (compass.supported && !compass.needsTap) compass.start();
    else if (compass.needsTap && !compassView) {
      compass.start();  
       
      compass.ask().catch(function () {
        doc.addEventListener('click', function once() {
          doc.removeEventListener('click', once, true);
          if (heading == null) compass.ask().then(function () { setTimeout(function () { if (heading == null && UI) UI.toast(T('البوصلة غير متاحة في هذا الجهاز', 'No compass on this device'), { icon: 'compass' }); }, 2500); }, function () { if (UI) UI.toast(T('لم يُسمح بالبوصلة', 'Compass not allowed'), { icon: 'warning' }); });
        }, true);
      });
    }
    $('qm-compass').hidden = true; $('qm-compass').style.display = 'none';
    $('qm-compass').addEventListener('click', function () {
      compass.ask().then(function () { setTimeout(function () { if (heading == null && UI) UI.toast(T('البوصلة غير متاحة في هذا الجهاز', 'No compass on this device'), { icon: 'compass' }); }, 2500); }, function () { if (UI) UI.toast(T('لم يُسمح بالبوصلة', 'Compass not allowed'), { icon: 'warning' }); });
    });

     
    (function () { var qc = $('qm-qibla'); if (!qc) return; qc.setAttribute('role', 'link'); qc.tabIndex = 0; qc.style.cursor = 'pointer'; qc.setAttribute('aria-label', T('افتح بوصلة القبلة', 'Open the Qibla compass'));
      function go() { haptic(); if (compassView) $('qm-back-t').closest('a').click(); else root.location.href = '/islam/qibla/'; }
      qc.addEventListener('click', go); qc.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); })();

     
    function showAsk(text) { var a = $('qm-ask'); a.hidden = !text; if (text) $('qm-ask-text').textContent = text; }
    var geo = Geo(function (p) {
      var firstFix = !fix; fix = p; showAsk('');
      writeJSON('jawna.qmap.me', { lat: Math.round(p.lat * 1000) / 1000, lon: Math.round(p.lon * 1000) / 1000, at: Date.now() });
      writeJSON('jawna.qibla.place', { lat: Math.round(p.lat * 1000) / 1000, lon: Math.round(p.lon * 1000) / 1000 });
      accCircle.set(p.lat, p.lon, Math.min(p.acc || 0, 2000)); if (p.acc > 15) accCircle.show();
      drawPlace();
      if (firstFix) { fitUntil = Date.now() + 15000; M.view(p.lat, p.lon, Math.max(M.zoom(), 16), meters(place, p) < 5000); loadAround({ lat: p.lat, lon: p.lon }, true); }
      else if (follow) M.pan(p.lat, p.lon);
    }, function (err) {
      if (fix) return;
      geo.stop();  
      showAsk(err && err.code === 1
        ? T('لم يُسمح بالوصول إلى موقعك. فعّله من إعدادات الجوال أو المتصفح، والخريطة الآن حول موقعك المحفوظ.', 'Location is not allowed. Turn it on in your phone or browser settings. The map shows your saved place for now.')
        : T('تعذر تحديد موقعك الآن. تأكد من تشغيل خدمات الموقع.', 'Could not get your location. Check that location services are on.'));
    });
    $('qm-ask-btn').addEventListener('click', function () { $('qm-ask-text').textContent = T('جارٍ تحديد موقعك…', 'Finding you…'); geo.ask(); });
    if (compassView) showAsk(place.label || T('الموقع المحدد على البوصلة', 'Location from compass'));
    else if (place.src === 'city') showAsk(T('الخريطة حول آخر موقع محفوظ. اسمح بالموقع للدقة.', 'Showing your last saved place. Allow location for accuracy.'));
    else geo.granted().then(function (g) {
      if (g) geo.start();
      else showAsk(place.src === 'default'
        ? T('اسمح بالموقع لرؤية القبلة والمساجد من مكانك.', 'Allow location to see the Qibla and mosques from where you are.')
        : T('الخريطة حول آخر موقع محفوظ. اسمح بالموقع للدقة.', 'Showing your last saved place. Allow location for accuracy.'));
    });

     
    var mosques = {}, markers = {}, sel = null, lastQ = null, busy = false, pendQ = null, qTimer = 0, loadFailed = false, fitUntil = 0;
     
    function nearFit() {
      if (!fix || !follow || Date.now() > fitUntil) return;
      var n = sorted()[0]; if (!n || n._d > 3000) return;
      var r = box.getBoundingClientRect(), room = Math.min(r.width, r.height - 220) / 2 - 40;
      if (M.offCenter(n.lat, n.lon) <= room) return;
      var o = origin();
      M.fit({ lat: n.lat, lon: n.lon }, { lat: 2 * o.lat - n.lat, lon: 2 * o.lon - n.lon }, [50, 130], 0.9);
    }
    function pinIcon(m, on) {
      var o = origin(), lab = on ? '<span class="qm-lab"><b dir="auto">' + esc(mName(m)) + '</b><small>' + esc(distText(meters(o, m))) + '</small></span>' : '';
      return { cls: 'qm-pin' + (on ? ' is-sel' : ''), html: '<span class="qm-pin__b">' + MOSQUE_SVG + '</span>' + lab, w: 34, h: 42, ax: 17, ay: 40 };
    }
    function select(m, open) {
      if (sel && markers[sel.id]) { markers[sel.id].icon(pinIcon(sel, false)); markers[sel.id].z(0); }
      sel = m;
      if (m && markers[m.id]) { markers[m.id].icon(pinIcon(m, true)); markers[m.id].z(800); }
      if (open && m) details(m);
    }
     
    function twinOf(m) {
      var nm = norm(m.name || m.nameEn), best = null;
      Object.keys(mosques).forEach(function (k) {
        var x = mosques[k]; if (x.src === m.src) return;
        var d = meters(x, m), xn = norm(x.name || x.nameEn);
        if (d < 25 || (d < 60 && (!nm || !xn || nm.indexOf(xn) >= 0 || xn.indexOf(nm) >= 0))) if (!best || d < best.d) best = { x: x, d: d };
      });
      return best && best.x;
    }
    function add(list) {
      list.forEach(function (m) {
        if (mosques[m.id]) return;
        var tw = twinOf(m);
        if (tw) { if (!tw.name && m.name) tw.name = m.name; if (!tw.nameEn && m.nameEn) tw.nameEn = m.nameEn; if (!tw.address && m.address) tw.address = m.address; return; }
        mosques[m.id] = m;
        markers[m.id] = M.marker(m.lat, m.lon, pinIcon(m, false), { title: mName(m), alt: mName(m), rise: true, keyboard: true, click: function () { if (sel === m) details(m); else select(m); haptic(); } });
      });
    }
    function sorted() { var o = origin(); return Object.keys(mosques).map(function (k) { var m = mosques[k]; m._d = meters(o, m); return m; }).filter(function (m) { return m._d <= 50000; })  .sort(function (a, b) { return a._d - b._d; }); }
    function renderCount() {
      var all = sorted(), near = all.filter(function (m) { return m._d <= 5000; });
      $('qm-count-t').textContent = loadFailed && !all.length ? T('تعذر التحميل · أعد المحاولة', 'Not loaded · retry') : lastQ || all.length ? (near.length || !all.length ? countText(near.length) : T('أقرب مسجد على بُعد ', 'Nearest mosque ') + distText(all[0]._d))   : T('جارٍ البحث عن المساجد…', 'Looking for mosques…');
      if (all.length && (!sel || !mosques[sel.id] || all.indexOf(sel) < 0 || sel._d - all[0]._d > 1000)) select(all[0]);  
      else if (sel) select(sel);
    }
    function loadAround(c, force) {
      if (compassView) return;  
      if (busy) { pendQ = { c: c, force: force || (pendQ && pendQ.force) }; return; }  
      if (!force && lastQ && meters(lastQ, c) < 2200) return;
      busy = true; var at = { lat: c.lat, lon: c.lon };
      if (M.name === 'mapkit') appleMosques(at).then(function (al) { if (al.length) { add(al); renderCount(); nearFit(); } });
      fetchMosques(at, 5000, M.name === 'google').then(function (list) {
        busy = false; lastQ = at; loadFailed = false; add(list); renderCount(); nearFit();
        if (fix && meters(fix, at) < 300) saveMosques(at, list);
        nextQ();
      }).catch(function () {
        busy = false; lastQ = at;
        var c2 = cachedMosques(at); if (c2) add(c2.mosques); else loadFailed = true;
        renderCount(); nextQ();
      });
    }
    function nextQ() { if (pendQ) { var q = pendQ; pendQ = null; loadAround(q.c, q.force); } }
    M.on('drag', function () { follow = false; });
    M.on('moveend', function () {
      clearTimeout(qTimer);
      qTimer = setTimeout(function () { if (M.zoom() >= 12) loadAround(M.center()); }, 900);
    });

     
    function details(m) {
      if (!UI || !UI.sheet) return;
      var o = origin(), d = meters(o, m), b = bearing(o, m);
      var sub = LAT ? (m.name && m.nameEn ? m.name : '') : (m.name && m.nameEn ? m.nameEn : '');
      var body = '<div class="qm-det" data-no-i18n><p class="qm-det__d"><b>' + esc(distText(d)) + '</b> · ' + T('الاتجاه ', 'bearing ') + '<bdi>' + deg(b) + '</bdi></p>' +
        (sub ? '<p class="qm-det__s" dir="auto">' + esc(sub) + '</p>' : '') + (m.address ? '<p class="qm-det__s" dir="auto">' + esc(m.address) + '</p>' : '') +
        (m.jumuah === 'yes' ? '<p class="qm-det__s">' + T('تُقام فيه الجمعة', 'Friday prayer held here') + '</p>' : '') + dirLinks(m) + '</div>';
      UI.sheet({ title: mName(m), detents: ['fit'], body: body });
    }
    function norm(s) { return String(s || '').replace(/[ً-ٰٟـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase(); }
    function listSheet(focus) {
      if (!UI || !UI.sheet) return;
      var wrap = doc.createElement('div'); wrap.className = 'qm-sheet'; wrap.setAttribute('data-no-i18n', '');
      wrap.innerHTML = '<div class="j-search qm-search"><input type="search" autocomplete="off" enterkeyhint="search"></div><ul class="qm-list"></ul><p class="qm-src">' + mosqAttr() + (M.name === 'mapkit' ? ' · ' + T('خرائط Apple', 'Apple Maps') : M.name === 'google' ? ' · Google Maps' : '') + '</p>';
      var inp = wrap.querySelector('input'), ul = wrap.querySelector('ul');
      inp.placeholder = T('ابحث باسم المسجد', 'Search by mosque name'); inp.setAttribute('aria-label', inp.placeholder);
      var sh = UI.sheet({ title: T('المساجد القريبة', 'Nearby mosques'), body: wrap, detents: ['medium', 'large'] });
      function fill() {
        var q = norm(inp.value).trim(), rows = sorted().filter(function (m) { return !q || norm(m.name + ' ' + m.nameEn + ' ' + (m.address || '')).indexOf(q) >= 0; }).slice(0, 80);
        ul.innerHTML = rows.length ? '' : '<li class="qm-none">' + T('لا نتائج', 'No results') + '</li>';
        rows.forEach(function (m) {
          var li = doc.createElement('li'), bt = doc.createElement('button'); bt.type = 'button'; bt.className = 'qm-row';
          bt.innerHTML = '<span class="qm-row__i">' + MOSQUE_SVG + '</span><span class="qm-row__t" dir="auto">' + esc(mName(m)) + '</span><span class="qm-row__d">' + esc(distText(m._d)) + '</span>';
          bt.addEventListener('click', function () { sh.close(); follow = false; M.fly(m.lat, m.lon, Math.max(M.zoom(), 17), 0.8); select(m); setTimeout(function () { details(m); }, 360); });  
          li.appendChild(bt); ul.appendChild(li);
        });
      }
      inp.addEventListener('input', fill); fill();
      if (focus) setTimeout(function () { try { inp.focus(); } catch (e) {} }, 350);
    }
    $('qm-search').addEventListener('click', function () { listSheet(true); });
    $('qm-count').addEventListener('click', function () {
      if (loadFailed && !Object.keys(mosques).length) { loadFailed = false; $('qm-count-t').textContent = T('جارٍ البحث عن المساجد…', 'Looking for mosques…'); loadAround(M.center(), true); return; }
      listSheet(false);
    });

     
    $('qm-kaaba').addEventListener('click', function () {
      var o = origin();
      haptic();
      if (M.offCenter(o.lat, o.lon) > 30 || M.zoom() < 15) { follow = true; M.fly(o.lat, o.lon, Math.max(16, Math.min(M.zoom(), 17)), 0.8); }
      else { follow = false; M.fit(o, KAABA, [60, 90], 1.2); }
    });

     
    var geoWas = false;
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) { geoWas = geo.isOn(); geo.stop(); compass.pause(); if (raf) { root.cancelAnimationFrame(raf); raf = 0; } }
      else { if (geoWas) geo.start(); compass.resume(); }
    });
    root.addEventListener('pagehide', function () { geo.stop(); compass.pause(); });
    root.addEventListener('orientationchange', function () { setTimeout(function () { M.resize(); }, 200); });
     
    mkOnBreak.push(function () { try { if (!sessionStorage.getItem('qm-mk-reload')) { sessionStorage.setItem('qm-mk-reload', '1'); reloadMap(); } } catch (e) {} });

    drawPlace();
    var c0 = !compassView && cachedMosques(place); if (c0) { add(c0.mosques); renderCount(); }
    if (place.src !== 'default' || !c0) loadAround(place, true);
    doc.documentElement.classList.add('qm-ready');
     
    if (fromCard && fromCard.z > 16.2) setTimeout(function () { var c = M.center(); M.fly(c.lat, c.lon, 16, 0.9); }, 350);
    root.FawzQMapPage = { engine: M.name, map: M.map, setFix: function (p) { fix = p; drawPlace(); }, setHeading: function (h) { heading = h; shown = h; renderHeading(); } };  
  }

   
   
   
  function card(el) {
    if (!el || el._qm) return; el._qm = true;
    var box = el.querySelector('.qm-card__map');
    var place = cityPlace() || initialPlace();  
     
    var o = { interactive: el.hasAttribute('data-qm-mosques')  , labels: false, kind: 'sat', lat: place.lat, lon: place.lon, zoom: place.src === 'default' ? 12 : 15.5, pad: function () { return { top: 0, bottom: 30 }; } };
    return withEngine(box, el.getAttribute('data-ljs'), el.getAttribute('data-lcss'), o).then(function (M) { cardRun(M, el, box, place); return M.name; });
  }
  function cardRun(M, el, box, place) {
    var chip = el.querySelector('.qm-card__chip'), near = el.querySelector('.qm-card__near');
    var heading = null, shown = 0, raf = 0, visible = false;
    el.classList.add('qm-eng-' + M.name);
    var glow = M.line({ color: '#f5c451', weight: 8, opacity: 0.3 });
    var line = M.line({ color: '#f2c14e', weight: 3 });
     
    var MQ = el.hasAttribute('data-qm-mosques'), pins = {};
    var MQ_PIN = '<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="13.5" fill="#1f7a55" stroke="#fff" stroke-width="2"/><path d="M15 7.5c2.8 2.3 5.6 4 5.6 7.4v1H9.4v-1c0-3.4 2.8-5.1 5.6-7.4Z" fill="#fff"/><path d="M9.4 16.9h11.2v5.6H9.4z" fill="#fff"/></svg>';
    function pinAll(list) { (list || []).forEach(function (m) { if (!m || !isFinite(m.lat) || !isFinite(m.lon)) return; var k = (+m.lat).toFixed(5) + ',' + (+m.lon).toFixed(5); if (pins[k]) return; try { pins[k] = M.marker(+m.lat, +m.lon, { cls: 'qm-mq', html: MQ_PIN, w: 30, h: 30, ax: 15, ay: 15 }, { title: mName(m), alt: mName(m), click: function () { haptic(); window.dispatchEvent(new CustomEvent('jawna-mosque-pin', { detail: { lat: +m.lat, lon: +m.lon } })); } });   } catch (e) {} }); fitNear(list); }
    var fitted = false;
    function fitNear(list) {  
      if (fitted || !list || !list.length) return; fitted = true;
      var ds = list.filter(function (m) { return m && isFinite(m.lat) && isFinite(m.lon); }).map(function (m) { return { m: m, d: meters(place, m) }; }).sort(function (a, b) { return a.d - b.d; });
      if (!ds.length) return; var t = ds[Math.min(4, ds.length - 1)].m, far = { lat: +t.lat, lon: +t.lon }, mir = { lat: 2 * place.lat - far.lat, lon: 2 * place.lon - far.lon };
      try { M.fit(far, mir, [36, 36], 0.6); } catch (e) {}
    }
    var me = M.marker(place.lat, place.lon, { cls: 'qm-me qm-me--s', html: meHTML(false), w: 120, h: 120, ax: 60, ay: 60 }, { interactive: false });
    function q() { return bearing(place, KAABA); }
    function draw() {
      if (!MQ) { var p = gcPath(place, KAABA); line.set(p); glow.set(p); } me.pos(place.lat, place.lon);
      M.view(place.lat, place.lon, M.zoom() < 13 && place.src !== 'default' ? 15.5 : M.zoom(), false);
      chipDraw();
    }
    function chipDraw() {
      if (MQ) { chip.hidden = true; return; }
      var g = me.el() && me.el().querySelector('.qm-hd');
      if (heading == null) { if (g) g.style.display = 'none'; chip.innerHTML = kaabaChip() + '<span>' + T('القبلة', 'Qibla') + ' <bdi>' + deg(q()) + '</bdi></span>'; return; }
      if (g) { g.style.display = ''; g.setAttribute('transform', 'rotate(' + shown.toFixed(1) + ')'); }
      var off = offset(q(), heading), facing = Math.abs(off) <= 5;
      chip.classList.toggle('is-facing', facing);
      chip.innerHTML = facing ? kaabaChip() + '<span>' + T('باتجاه القبلة', 'Facing Qibla') + '</span>' : turnSVG(off > 0) + '<b><bdi>' + deg(shown) + '</bdi></b>';
    }
    function animate() { raf = 0; if (heading == null || !visible) return; var d = offset(heading, shown); shown = (shown + d * 0.22 + 360) % 360; chipDraw(); if (Math.abs(d) > 0.2) raf = root.requestAnimationFrame(animate); }
    var compass = Compass(function (h) { var first = heading == null; heading = h; if (first) shown = h; if (!raf) raf = root.requestAnimationFrame(animate); }, function () { return place; });
    var near82 = null;
    function nearDraw(list) {
      near82 = list;
      if (!list || !list.length) { nearBest = null; near.textContent = place.src === 'default' ? T('اضغط لتحديد موقعك ورؤية المساجد', 'Tap to find you and see mosques') : T('اضغط لرؤية المساجد حولك', 'Tap to see mosques around you'); return; }
      var best = list.reduce(function (a, m) { var d = meters(place, m); return !a || d < a.d ? { m: m, d: d } : a; }, null);
      nearBest = best.m; near.title = mName(best.m); if (MQ) pinAll(list);  
      near.textContent = T('أقرب مسجد على بعد ', 'Nearest mosque ') + distText(best.d) + (EN ? ' away' : '');
    }
    if (NONAR && !EN) root.addEventListener('jawna:i18n-ready', function () { chipDraw(); nearDraw(near82); });  
     
    var nearBest = null;
    near.setAttribute('role', 'button'); near.tabIndex = 0; near.style.cursor = 'pointer';
    function nearGo(e) { if (!nearBest) return; e.preventDefault(); e.stopPropagation(); haptic(); goDirections(nearBest); }
    near.addEventListener('click', nearGo);
    near.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') nearGo(e); });
    var nearSeq = 0;  
    function loadNear() {
      var my = ++nearSeq, at = { lat: place.lat, lon: place.lon, src: place.src };
      var c = cachedMosques(at);
      if (c && Date.now() - (c.at || 0) < 30 * 60 * 1000) { nearDraw(c.mosques); return; }
      if (c) nearDraw(c.mosques); else nearDraw(null);
      if (place.src === 'default') return;
      var osm = fetchMosques(at, 5000).then(function (list) { saveMosques(at, list); if (my === nearSeq) nearDraw(list); return list; }, function () { return c ? c.mosques : []; });
      if (M.name === 'mapkit') Promise.all([osm, appleMosques(at)]).then(function (r) { if (r[1].length && my === nearSeq) nearDraw(r[0].concat(r[1])); });  
    }
     
    var geo = Geo(function (p) {
      geo.stop(); var moved = meters(place, p) > 150; place = { lat: p.lat, lon: p.lon, src: 'gps' };
      writeJSON('jawna.qmap.me', { lat: Math.round(p.lat * 1000) / 1000, lon: Math.round(p.lon * 1000) / 1000, at: Date.now() });
      draw(); if (moved) loadNear();
    }, function () { geo.stop(); });
    geo.granted().then(function (g) { if (g && place.src !== 'city') geo.start(); });  
    function followPlace() {  
      var c = cityPlace();
      if (c) { geo.stop(); if (place.src !== 'city' || meters(place, c) > 150) { place = c; draw(); loadNear(); } return; }
      if (place.src === 'city') { place = initialPlace(); draw(); loadNear(); geo.granted().then(function (g) { if (g) geo.start(); }); }
    }
    root.addEventListener('jawna-place', followPlace);
    root.addEventListener('storage', function (e) { if (!e || !e.key || e.key === 'jawna-alarm-place' || e.key === 'jawna.place.manual') followPlace(); });
    function setVisible(v) {
      visible = v && !doc.hidden && !(root.JawnaSettings && JawnaSettings.saver && JawnaSettings.saver());  
      if (visible) { if (compass.supported) compass.start(); }  
      else { compass.pause(); if (raf) { root.cancelAnimationFrame(raf); raf = 0; } }
    }
    var inView = true;
    if (root.IntersectionObserver) new root.IntersectionObserver(function (es) { inView = es[0].isIntersecting; setVisible(inView); }).observe(el);
    doc.addEventListener('visibilitychange', function () { setVisible(inView); });
    root.addEventListener('jawna-saver', function () { setVisible(inView); });
    root.addEventListener('pagehide', function () { geo.stop(); compass.pause(); });
    draw(); loadNear(); setVisible(true);

     
    function open(ev) {
      if (ev && ev.target && ev.target.closest && ev.target.closest('a[href]')) return;  
      if (ev) ev.preventDefault();
      var href = el.getAttribute('data-href') || '/islam/qiblamap/';
      var reduce = root.matchMedia && root.matchMedia("(width < 0px)").matches;
      function transfer(z) {
        try { sessionStorage.setItem('qm-from-card', JSON.stringify({ z: z, lat: place.lat, lon: place.lon, src: place.src, at: Date.now() })); } catch (e) {}
      }
      if (reduce || !box.animate) { transfer(16); root.location.href = href; return; }
      var r = box.getBoundingClientRect(), ov, W = root.innerWidth, H = root.innerHeight;
      if (M.name === 'mapkit') {
         
        box.parentNode.style.minHeight = el.offsetHeight + 'px';
        ov = box; ov.classList.add('qm-zoom', 'qm-zoom--live');
      } else {
        ov = doc.createElement('div');
        ov.className = 'qm-zoom'; ov.setAttribute('aria-hidden', 'true');
        var clone = box.cloneNode(true); clone.removeAttribute('id'); clone.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border-radius:0;margin:0';
        ov.appendChild(clone); doc.body.appendChild(ov);
      }
       
      ov.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
      var sc = Math.max(W / r.width, H / r.height) * 1.02;
      transfer(Math.min(18.5, M.zoom() + Math.log(sc) / Math.LN2));
      var dx = W / 2 - (r.left + r.width / 2), dy = H / 2 - (r.top + r.height / 2);
      var a = ov.animate([
        { transform: 'translate(0px,0px) scale(1)', borderRadius: '14px' },
        { transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')', borderRadius: '0px' }
      ], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
      var go = false; function nav() { if (go) return; go = true; root.location.href = href; }
      a.onfinish = nav; setTimeout(nav, 450);
      haptic();
    }
    if (!MQ) el.addEventListener('click', open);
    if (!MQ) el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') open(e); });
    root.addEventListener('pageshow', function (e) {
      if (!e.persisted) return;
      Array.prototype.forEach.call(doc.querySelectorAll('.qm-zoom:not(.qm-zoom--live)'), function (n) { n.remove(); });
      if (box.classList.contains('qm-zoom--live')) { box.getAnimations && box.getAnimations().forEach(function (an) { an.cancel(); }); box.classList.remove('qm-zoom', 'qm-zoom--live'); box.style.cssText = ''; box.parentNode.style.minHeight = ''; }
    });
  }

  root.FawzQMap = { card: card, page: page, bearing: bearing, gcPath: gcPath, meters: meters, engine: mapkitReady, apple: appleMosques, src: mapSrc };
  var direction = doc.getElementById('qm-direction');
  if (direction) direction.id = 'qm-map';
  if (doc.getElementById('qm-map')) page();
  Array.prototype.forEach.call(doc.querySelectorAll('.qm-card[data-qm-card]'), function (c) { card(c).then(function () { c.classList.add('is-live'); }, function () { c.classList.add('is-off'); }); });
})(typeof window !== 'undefined' ? window : this);

 
 
