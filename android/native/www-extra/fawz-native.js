

(function () {
  'use strict';
  if (window.FawzNative) return;
  var BUNDLE = __FAWZ_BUNDLE_JSON__;
  var REMOTE = BUNDLE.remote || 'https://your-server.example';
  var C = window.Capacitor;
  var isNative = !!(C && typeof C.isNativePlatform === 'function' && C.isNativePlatform());
  var platform = isNative && C.getPlatform ? C.getPlatform() : 'web';
  var local = location.origin !== REMOTE;
   
  var ON_DEMAND = /^\/islam\/mushaf\/(fonts\/[A-Za-z0-9_-]+\.woff2|p\d{3}\.json)$|^\/hadith\/data\/[A-Za-z0-9_\/-]+\.json$|^\/quran\/data\/(muharrar\.json|tajweed\/\d{3}\.json|dorar-tr\/[A-Za-z0-9_\/-]+\.json|tx\/[a-z0-9-]+\/\d{3}\.json)$/;
  var PREFS = '/api/islam/prefs';
  var prefixes = BUNDLE.remotePrefixes || ['/quran/audio/', '/quran/wbw/', '/islam/api/', '/api/'];

  function plugin(name) {
    if (!C) return null;
    var P = C.Plugins || (C.Plugins = {});
    if (!P[name] && isNative && typeof C.registerPlugin === 'function' && (!C.isPluginAvailable || C.isPluginAvailable(name))) {
      try { P[name] = C.registerPlugin(name); } catch (e) {   }
    }
    return P[name] || null;
  }
  if (isNative) ['LocalNotifications', 'JawnaAlarm', 'FawzIslam', 'FawzOffline', 'Haptics', 'Share', 'App', 'Geolocation', 'CapacitorUpdater', 'SplashScreen', 'StatusBar'].forEach(plugin);
   
  var Offline = isNative && C.isPluginAvailable && C.isPluginAvailable('FawzOffline') ? plugin('FawzOffline') : null;

   
  function remoteUrl(input) {
    if (!local || input == null) return null;
    var u;
    try { u = new URL(String(input), location.href); } catch (e) { return null; }
    if (u.origin !== location.origin) return null;
    for (var i = 0; i < prefixes.length; i++) if (u.pathname.indexOf(prefixes[i]) === 0) return REMOTE + u.pathname + u.search;
    if (!Offline && ON_DEMAND.test(u.pathname)) return REMOTE + u.pathname + u.search;
    return null;
  }
  function pathOf(input) { try { return new URL(String(input), location.href).pathname; } catch (e) { return ''; } }

   
  var dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (resolve, reject) {
      if (!window.indexedDB) return reject(new Error('no idb'));
      var req = indexedDB.open('fawz-remote', 1);
      req.onupgradeneeded = function () { req.result.createObjectStore('files'); };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
    return dbp;
  }
  function idb(mode, fn) {
    return db().then(function (d) {
      return new Promise(function (resolve, reject) {
        var tx = d.transaction('files', mode), r = fn(tx.objectStore('files'));
        tx.oncomplete = function () { resolve(r && r.result); };
        tx.onerror = tx.onabort = function () { reject(tx.error); };
      });
    });
  }
  function jsonResponse(text) { return new Response(text, { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } }); }

    function nativeAccount() {
      var cap = window.Capacitor;
      return cap && cap.isPluginAvailable && cap.isPluginAvailable('FawzDeviceAccount') && cap.Plugins.FawzDeviceAccount;
    }
     
    var ls=window.localStorage, J='jawna.xsync.journal.';
    var ADHAN=['jawna-adhan','jawna-adhan-sound','jawna-adhan-repeat','jawna.adhan.options'];
    function get(k){return ls.getItem(k);}
    var scopeKey = 'fawz.sync.activeMember', switchKey = 'fawz.sync.restoreMember';
    var projection = ['jawna.reminders','jawna-alarms','jawna.water.v1','jawna.prayer.log','jawna.prayer.qada',
      'jawna.streak','jawna.adhkar.tasbih.v2','jawna.adhkar.wird.v1','jawna.adhkar.progress','jawna.quran.lastRead',
      'jawna.xsync.doc','jawna.xsync.base','jawna.xsync.pending','jawna.xsync.seeded','jawna.alarm.nativeSrc'];
    function projectionKeys() {
      var names = [];
      for (var i = 0; i < ls.length; i++) {
        var key = ls.key(i);
        if (projection.indexOf(key) >= 0 || ADHAN.indexOf(key) >= 0 ||
            key.indexOf(J) === 0 || key.indexOf('jawna.xsync.pre.') === 0) names.push(key);
      }
      return names;
    }
    function restoreMember(next) {
      if (!/^[a-f0-9]{64}$/.test(next || '')) throw Error('Invalid account');
      var old = get(scopeKey), recovering = get(switchKey);
      if (!old || (old === next && !recovering)) { ls.setItem(scopeKey,next); return false; }
      var archive = 'fawz.sync.member.', values = {};
      if (!recovering) {
        projectionKeys().forEach(function (key) { values[key] = get(key); });
        ls.setItem(archive + old, JSON.stringify(values));
        ls.setItem(switchKey,next);
      } else next = recovering;
      var saved = JSON.parse(get(archive + next) || '{}');
      if (window.JawnaXSync) window.JawnaXSync.stop();
      {
        projectionKeys().forEach(function (key) { ls.removeItem(key); });
        Object.keys(saved).forEach(function (key) { ls.setItem(key,saved[key]); });
        ls.setItem(scopeKey,next);
        ls.removeItem(switchKey);
        ls.removeItem(archive + next);
      }
      window.location.reload();
      return true;
    }
    function nativeXSync(path,url,init) {
      var account = nativeAccount();
      if (!account || path !== '/api/islam/xsync' || new URL(String(url),location.href).origin !== location.origin) return null;
      var method=(init && init.method || 'GET').toUpperCase();
      if (method !== 'GET' && method !== 'PUT') return Promise.resolve(new Response('',{status:405}));
      if (get('jawna.lab.xsync') !== '1') return Promise.resolve(jsonResponse('{"signedIn":false}'));
      var payload = method === 'PUT' ? {scope:get(scopeKey),doc:JSON.parse(init.body).doc} : {};
      return account.configure({enabled:true}).then(function(){
        if (get('jawna.lab.xsync') !== '1') return {signedIn:false};
        return account.exchange(payload);
      }).then(function(result){
        if(result.signedIn && restoreMember(result.scope))result={signedIn:false};
        return jsonResponse(JSON.stringify(result));
      });
    }
    if (get(switchKey)) restoreMember(get(switchKey));

  var nativeFetch = window.fetch && window.fetch.bind(window);
  if (local && nativeFetch) {
    window.fetch = function (input, init) {
      var url = input && typeof input === 'object' && 'url' in input ? input.url : input;
      var path = pathOf(url);
      var accountCall = nativeXSync(path,url,init);
      if (accountCall) return accountCall;
       
      if (path === PREFS && pathOf(location.href) !== PREFS && new URL(String(url), location.href).origin === location.origin) {
        return Promise.resolve(jsonResponse('{"signedIn":false,"app":true}'));
      }
      var to = remoteUrl(url);
      if (!to) return nativeFetch(input, init);
      if (ON_DEMAND.test(path) && /\.json$/.test(path)) {
        return idb('readonly', function (s) { return s.get(path); }).catch(function () { return null; }).then(function (hit) {
          if (hit) return jsonResponse(hit);
          return nativeFetch(to, { mode: 'cors', credentials: 'omit' }).then(function (r) {
            if (!r.ok) return r;
            return r.text().then(function (t) {
              idb('readwrite', function (s) { return s.put(t, path); }).catch(function () {});
              return jsonResponse(t);
            });
          });
        });
      }
      if (input && typeof input === 'object' && 'url' in input) {
        try { return nativeFetch(new Request(to, input), init); } catch (e) {   }
      }
      var opts = {};
      if (init) for (var k in init) opts[k] = init[k];
      opts.mode = 'cors';
      if (!opts.credentials || opts.credentials === 'same-origin') opts.credentials = 'omit';
      return nativeFetch(to, opts);
    };
  }
  if (local && window.XMLHttpRequest) {
    var xopen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (method, url) {
      var to = remoteUrl(url);
      if (to) arguments[1] = to;
      return xopen.apply(this, arguments);
    };
  }
   
  function patchSrc(proto) {
    if (!proto) return;
    var d = Object.getOwnPropertyDescriptor(proto, 'src');
    if (!d || !d.set) return;
    Object.defineProperty(proto, 'src', {
      configurable: true, enumerable: d.enumerable,
      get: d.get, set: function (v) { var to = remoteUrl(v); d.set.call(this, to || v); }
    });
    var setAttr = proto.setAttribute || Element.prototype.setAttribute;
    proto.setAttribute = function (name, value) {
      if (String(name).toLowerCase() === 'src') { var to = remoteUrl(value); if (to) value = to; }
      return setAttr.call(this, name, value);
    };
  }
  if (local) {
    patchSrc(window.HTMLMediaElement && HTMLMediaElement.prototype);
    patchSrc(window.HTMLSourceElement && HTMLSourceElement.prototype);
    if (window.Audio) {
      var NativeAudio = window.Audio;
      var FawzAudio = function Audio(src) { var a = new NativeAudio(); if (arguments.length) a.src = src; return a; };
      FawzAudio.prototype = NativeAudio.prototype;
      window.Audio = FawzAudio;
    }
  }

   
  if (local && !Offline && window.FontFace) {
    var NativeFontFace = window.FontFace;
    var FawzFontFace = function FontFace(family, source, descriptors) {
      if (typeof source === 'string') {
        source = source.replace(/url\((['"]?)([^'")]+)\1\)/g, function (m, q, u) { var to = remoteUrl(u); return to ? 'url(' + q + to + q + ')' : m; });
      }
      return new NativeFontFace(family, source, descriptors);
    };
    FawzFontFace.prototype = NativeFontFace.prototype;
    window.FontFace = FawzFontFace;
  }

   
   
  if (local) { try { delete Navigator.prototype.serviceWorker; } catch (e) {   } }

   
  if (isNative) {
    document.documentElement.setAttribute('data-native-app', platform);

    var Haptics = plugin('Haptics');
    if (Haptics) {
      navigator.vibrate = function (p) {
        var ms = Array.isArray(p) ? p.reduce(function (a, b) { return a + b; }, 0) : Number(p) || 0;
        if (ms <= 0) return true;
        if (ms < 20) Haptics.impact({ style: 'LIGHT' }).catch(function () {});
        else if (ms < 60) Haptics.impact({ style: 'MEDIUM' }).catch(function () {});
        else Haptics.vibrate({ duration: Math.min(ms, 1000) }).catch(function () {});
        return true;
      };
    }
    var Share = plugin('Share');
    if (Share && !navigator.share) {
      navigator.share = function (data) {
        data = data || {};
        if (data.files && data.files.length) return Promise.reject(new DOMException('Files are not supported', 'NotAllowedError'));
        return Share.share({ title: data.title, text: data.text, url: data.url, dialogTitle: data.title }).then(function () {});
      };
    }
     
    var Geo = platform === 'ios' ? plugin('Geolocation') : null;
    if (Geo && navigator.geolocation) {
      var toPos = function (p) { return { coords: p.coords, timestamp: p.timestamp }; };
      var toErr = function (e) {
        var msg = String(e && e.message || e), code = /denied|permission/i.test(msg) ? 1 : /timeout/i.test(msg) ? 3 : 2;
        return { code: code, message: msg, PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 };
      };
      var watches = {}, seq = 0;
      navigator.geolocation.getCurrentPosition = function (ok, fail, o) {
        Geo.getCurrentPosition({ enableHighAccuracy: !!(o && o.enableHighAccuracy), timeout: o && o.timeout || 20000, maximumAge: o && o.maximumAge || 0 })
          .then(function (p) { ok && ok(toPos(p)); }, function (e) { fail && fail(toErr(e)); });
      };
      navigator.geolocation.watchPosition = function (ok, fail, o) {
        var id = ++seq;
        Geo.watchPosition({ enableHighAccuracy: !!(o && o.enableHighAccuracy), timeout: o && o.timeout || 20000 }, function (p, e) {
          if (e) { fail && fail(toErr(e)); } else if (p) { ok && ok(toPos(p)); }
        }).then(function (nid) { if (watches[id] === 'cleared') Geo.clearWatch({ id: nid }); else watches[id] = nid; });
        return id;
      };
      navigator.geolocation.clearWatch = function (id) {
        if (watches[id] && watches[id] !== 'cleared') Geo.clearWatch({ id: watches[id] });
        watches[id] = 'cleared';
      };
    }
  }

   
   
   
  if (isNative && (platform === 'ios' || platform === 'android')) {
    var loadWidgets = function () {
      if (window.__fawzWidgets || !document.head) return;
      var sc = document.createElement('script'); sc.src = '/fawz-widgets.js'; sc.async = true;
      document.head.appendChild(sc);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loadWidgets); else loadWidgets();
  }

   
   
  var Updater = isNative ? plugin('CapacitorUpdater') : null;
  var App = isNative ? plugin('App') : null;
  

  var CHECK_KEY = 'fawz.update.checkedAt', HOURS = 10 / 60;
  var updT0 = Date.now(), updTouched = false, updHiddenAt = 0, updPending = null;
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (e) { window.addEventListener(e, function () { updTouched = true; }, { capture: true, passive: true }); });
  function updBusy() {
    var a = document.activeElement;
    if (a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) return true;
    if (/alarm|ring/i.test(location.pathname + location.search)) return true;
    var m = document.querySelectorAll('audio,video');
    for (var i = 0; i < m.length; i++) if (!m[i].paused && !m[i].ended) return true;
    return false;
  }
  function updApplyNow(r, since, why) {
    if (!r || !r.bundle || !r.bundle.id || !Updater.set) return;
    if (updTouched || Date.now() - since > 8000 || document.hidden || updBusy()) return;
    try { var k = 'fawz.update.applied'; if (sessionStorage.getItem(k) === String(r.version)) return; sessionStorage.setItem(k, String(r.version)); } catch (e) { return; }
    log('update', r.version, 'starts now (' + why + ')');
    Updater.set({ id: r.bundle.id }).catch(function () {});
  }
  function semverAtLeast(have, need) {
    var a = String(have || '0').split('.').map(Number), b = String(need || '0').split('.').map(Number);
    for (var i = 0; i < 3; i++) { if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0); }
    return true;
  }
  function log() { try { console.log.apply(console, ['[fawz]'].concat([].slice.call(arguments))); } catch (e) {} }
  var checking = null;
  function checkForUpdate(force) {
    if (!Updater) return Promise.resolve({ status: 'unsupported' });
    if (checking) return checking;
    var last = 0;
    try { last = Number(localStorage.getItem(CHECK_KEY)) || 0; } catch (e) {}
    if (!force && Date.now() - last < HOURS * 3600000) return Promise.resolve({ status: 'recent' });
    if (navigator.onLine === false) return Promise.resolve({ status: 'offline' });
    checking = Promise.all([
      nativeFetch(REMOTE + '/islam/app-bundle/manifest.json?t=' + Date.now(), { cache: 'no-store', mode: 'cors', credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error('manifest ' + r.status); return r.json(); }),
      App ? App.getInfo().catch(function () { return {}; }) : Promise.resolve({}),
      Updater.list().catch(function () { return { bundles: [] }; }),
      Updater.getNextBundle ? Updater.getNextBundle().catch(function () { return null; }) : Promise.resolve(null)
    ]).then(function (res) {
      var m = res[0], info = res[1], list = (res[2] && res[2].bundles) || [], next = res[3];
      try { localStorage.setItem(CHECK_KEY, String(Date.now())); } catch (e) {}
      if (!m || !m.version) return { status: 'bad-manifest' };
      if (Number(m.version) <= Number(BUNDLE.version)) return { status: 'current', version: BUNDLE.version };
      if (m.minNativeVersion && info.version && !semverAtLeast(info.version, m.minNativeVersion)) return { status: 'needs-store-update', need: m.minNativeVersion };
      if (next && next.version === String(m.version)) return { status: 'ready', version: m.version, bundle: next };
      var have = list.filter(function (b) { return b.version === String(m.version) && b.status === 'success'; })[0];
      function archive() {
        if (!/^[a-f0-9]{64}$/i.test(m.sha256)) throw new Error('Missing update checksum');
        return Updater.download({ version: String(m.version), url: m.url, checksum: m.sha256 });
      }
      var ready = have ? Promise.resolve(have) : m.files && m.files.length
        ? Updater.download({ version: String(m.version), url: m.url, manifest: m.files }).catch(archive)
        : archive();
      var got = null;
      return ready.then(function (b) { got = b; return Updater.next({ id: b.id }); }).then(function () {
        log('update', m.version, 'downloaded; it starts on the next launch');
        return { status: 'downloaded', version: m.version, bundle: got };
      });
    }).catch(function (e) { log('update check failed', e && e.message); return { status: 'error', message: String(e && e.message || e) }; })
      .then(function (r) { checking = null; if (r && r.bundle && (r.status === 'downloaded' || r.status === 'ready')) updPending = r; return r; });
    return checking;
  }
  if (Updater) {
     
    var ready = function () { Updater.notifyAppReady().catch(function () {}); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
    var updCold = true;
    try { updCold = !sessionStorage.getItem('fawz.update.session'); sessionStorage.setItem('fawz.update.session', '1'); } catch (e) {}
    if (updCold) setTimeout(function () { checkForUpdate(true).then(function (r) { updApplyNow(r, updT0, 'start'); }); }, 800);
    else setTimeout(function () { checkForUpdate(false); }, 4000);
    document.addEventListener('visibilitychange', function () { if (document.hidden) updHiddenAt = Date.now(); });
    if (App && App.addListener) App.addListener('resume', function () {
      var away = updHiddenAt ? Date.now() - updHiddenAt : 0, t = Date.now();
      updHiddenAt = 0;
       
       
      if (away < 60000) { checkForUpdate(false); return; }
      updTouched = false;
      if (updPending && updPending.bundle) { updApplyNow(updPending, t, 'pending, back after ' + Math.round(away / 1000) + ' s'); return; }
      checkForUpdate(true).then(function (r) { updApplyNow(r, t, 'back after ' + Math.round(away / 60000) + ' min'); });
    });
    window.addEventListener('online', function () { checkForUpdate(false); });
  }

   
   
   
   
  if (isNative && (platform === 'ios' || platform === 'android')) (function () {
    var LN = plugin('LocalNotifications'), JA = plugin('JawnaAlarm');
    if (!LN || !LN.checkPermissions) return;
    var SKEY = 'fawz.notifAsk.open', fromSettings = false;
    function L(a, e) { var S = window.JawnaSettings, lg = 'ar', t = a; try { lg = (S && S.lang && S.lang()) || 'ar'; } catch (x) {} if (lg === 'ar') return a; if (lg === 'en') return e; try { t = S.t(a); } catch (x) {} return t && t !== a ? t : e; }  
    function seen() { try { return sessionStorage.getItem(SKEY) === '1'; } catch (e) { return false; } }
    function mark(v) { try { if (v) sessionStorage.setItem(SKEY, '1'); else sessionStorage.removeItem(SKEY); } catch (e) {} }
    function busy() { return /[?&]ring=/.test(location.search) || /onboard|welcome/.test(location.pathname) || document.documentElement.hasAttribute('data-onboarding') || document.getElementById('fawz-notif-ask'); }
    function scheduleNow() {
       
      try { var R = window.JawnaReminders; if (R && R.syncNative) R.syncNative(); } catch (e) {}
      try { window.dispatchEvent(new CustomEvent('fawz-notifications-allowed')); } catch (e) {}
    }
    function perm() { return LN.checkPermissions().then(function (p) { return (p && p.display) || 'prompt'; }, function () { return 'granted'; }); }
    function request() {
      var P = platform === 'ios' && JA && JA.requestPermissions ? JA : LN;
      return P.requestPermissions().then(function (p) { return (p && p.display) || 'prompt'; }, function () { return 'denied'; });
    }
    function openSettings() {
      fromSettings = true;
      if (JA && JA.openAppSettings) return JA.openAppSettings().catch(function () { if (platform === 'ios') location.href = 'app-settings:'; });
      if (platform === 'ios') location.href = 'app-settings:';
      return Promise.resolve();
    }
    function sheet(denied) {
      var how = platform === 'ios'
        ? L('الإعدادات ‹ المطوع ‹ الإشعارات ‹ السماح بالإشعارات', 'Settings › المطوع › Notifications › Allow Notifications')
        : L('الإعدادات ‹ التطبيقات ‹ المطوع ‹ الإشعارات ‹ تشغيل', 'Settings › Apps › المطوع › Notifications › On');
      var rtl = document.documentElement.getAttribute('dir') === 'rtl' ? 'rtl' : 'ltr', box = document.createElement('div');
      box.id = 'fawz-notif-ask';
      box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.dir = rtl;
      box.innerHTML = '<style>#fawz-notif-ask{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45);font:inherit}'
        + '#fawz-notif-ask .na{width:100%;max-width:520px;box-sizing:border-box;background:var(--j-bg-elevated,var(--j-surface,#fff));color:var(--j-label,#111);border-radius:22px 22px 0 0;padding:22px 20px calc(18px + env(safe-area-inset-bottom));text-align:center;box-shadow:0 -6px 30px rgba(0,0,0,.25)}'
        + '#fawz-notif-ask .ni{display:flex;justify-content:center;line-height:1;margin-bottom:8px;color:var(--j-gold,#c9a227)}#fawz-notif-ask h2{margin:0 0 8px;font-size:20px}'
        + '#fawz-notif-ask p{margin:0 0 14px;font-size:15px;line-height:1.6;opacity:.85}#fawz-notif-ask .nh{font-size:13px;opacity:.75;margin-top:-6px}'
        + '#fawz-notif-ask button{display:block;width:100%;border:0;border-radius:14px;padding:14px;font:inherit;font-size:16px;font-weight:600;margin-top:8px;cursor:pointer}'
        + '#fawz-notif-ask .nb1{background:var(--j-tint,#0d4a37);color:#fff}#fawz-notif-ask .nb2{background:transparent;color:var(--j-tint,#0d4a37)}'
        + '@media (prefers-color-scheme:dark){#fawz-notif-ask .na{background:var(--j-bg-elevated,#1c1c1e);color:var(--j-label,#fff)}}</style>'
        + '<div class="na"><div class="ni" aria-hidden="true"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg></div><h2></h2><p class="nt"></p><p class="nh" hidden></p>'
        + '<button type="button" class="nb1"></button><button type="button" class="nb2"></button></div>';
      var h = box.querySelector('h2'), t = box.querySelector('.nt'), hp = box.querySelector('.nh'), b1 = box.querySelector('.nb1'), b2 = box.querySelector('.nb2');
      h.textContent = L('فعّل التنبيهات', 'Turn on notifications');
      t.textContent = L('لتصلك تنبيهات الأذان ومواقيت الصلاة والإقامة، وتذكيرات الأذكار.', 'Get adhan, prayer time and iqama alerts, and adhkar reminders.');
      function settingsMode() { hp.textContent = how; hp.hidden = false; b1.textContent = L('افتح الإعدادات', 'Open Settings'); b1.dataset.mode = 'settings'; }
      b1.textContent = L('فعّل التنبيهات', 'Turn on notifications');
      b2.textContent = L('لاحقًا', 'Later');
      if (denied) settingsMode();
      function close() { if (box.parentNode) box.parentNode.removeChild(box); }
      b2.addEventListener('click', close);
      box.addEventListener('click', function (e) { if (e.target === box) close(); });
      b1.addEventListener('click', function () {
        if (b1.dataset.mode === 'settings') { openSettings(); close(); return; }
        request().then(function (d) {
          if (d === 'granted') { close(); scheduleNow(); } else settingsMode();
        });
      });
      document.body.appendChild(box);
    }
    var waits = 0;
    function check() {
      if (seen() || busy() || !document.body) return;
       
      if (document.querySelector('dialog[open], .j-sheet, .j-scrim, [aria-modal="true"]:not([hidden]):not(#fawz-notif-ask)')) { if (++waits < 40) setTimeout(check, 3000); return; }
      perm().then(function (d) {
        if (d === 'granted' || seen()) return;
        mark(true);
        sheet(d === 'denied');
      });
    }
    function later() { setTimeout(check, 2500); }
     
    var firstWait = (function () { try { if (localStorage.getItem('fawz.notifAsk.first')) return false; var v = +(sessionStorage.getItem('fawz.notifAsk.views') || 0) + 1; sessionStorage.setItem('fawz.notifAsk.views', String(v)); if (v >= 2) { localStorage.setItem('fawz.notifAsk.first', '1'); return false; } return true; } catch (e) { return false; } })();
    function start() { if (!firstWait) return later(); setTimeout(function () { try { localStorage.setItem('fawz.notifAsk.first', '1'); } catch (e) {} check(); }, 60000); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
    var AppP = plugin('App');
    if (AppP && AppP.addListener) AppP.addListener('resume', function () {
      if (fromSettings) {
         
        fromSettings = false;
        perm().then(function (d) { if (d === 'granted') scheduleNow(); });
        return;
      }
      mark(false); later();
    });
  })();

   
  window.FawzNative = {
    version: 1,
    isNative: isNative,
    platform: platform,
    bundle: BUNDLE,
    remote: REMOTE,
    haptic: function (kind) {
      var H = plugin('Haptics'); if (!H) return Promise.resolve(false);
      if (kind === 'success' || kind === 'warning' || kind === 'error') return H.notification({ type: kind.toUpperCase() }).then(function () { return true; });
      if (kind === 'selection') return H.selectionStart().then(function () { return H.selectionChanged(); }).then(function () { return H.selectionEnd(); }).then(function () { return true; });
      return H.impact({ style: kind === 'heavy' ? 'HEAVY' : kind === 'medium' ? 'MEDIUM' : 'LIGHT' }).then(function () { return true; });
    },
    share: function (data) {
      var S = plugin('Share');
      if (S) return S.share(data || {}).then(function () { return true; }, function () { return false; });
      return navigator.share ? navigator.share(data).then(function () { return true; }, function () { return false; }) : Promise.resolve(false);
    },
    openExternal: function (url) {
       
      location.href = url;
    },
    checkForUpdate: function () { return checkForUpdate(true); },
    currentBundle: function () { return Updater ? Updater.current() : Promise.resolve({ bundle: { version: 'web' } }); },
     
    downloadTafsir: function (id, onProgress) {
      if (!/^(ibnkathir|saadi)$/.test(id)) return Promise.reject(new Error('unknown tafsir'));
      var n = 0, done = 0;
      function next() {
        if (n >= 114) return Promise.resolve(true);
        var s = ++n, p = '/quran/data/tx/' + id + '/' + ('00' + s).slice(-3) + '.json';
        return window.fetch(p).then(function (r) { if (!r.ok) throw new Error(p + ' ' + r.status); done++; if (onProgress) onProgress(done, 114); }).then(next);
      }
      return next();
    },
    hasTafsir: function (id) {
      if (Offline) {
        var list = [];
        for (var i = 1; i <= 114; i++) list.push('/quran/data/tx/' + id + '/' + ('00' + i).slice(-3) + '.json');
        return Offline.packStatus({ id: 'tafsir:' + id, urls: list }).then(function (s) { return s.stored >= 114; }, function () { return false; });
      }
      return idb('readonly', function (s) { return s.count(IDBKeyRange.bound('/quran/data/tx/' + id + '/', '/quran/data/tx/' + id + '/￿')); }).then(function (c) { return c >= 114; }, function () { return false; });
    },
     
     
     
     
    offline: (function () {
      var packsP = null;
      function packs() {
        if (!packsP) packsP = (nativeFetch || window.fetch)('/offline-packs.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
          .then(function (j) { return (j && j.packs) || []; }, function (e) { packsP = null; throw e; });
        return packsP;
      }
      function pack(id) { return packs().then(function (l) { var p = l.filter(function (x) { return x.id === id; })[0]; if (!p) throw new Error('unknown pack ' + id); return p; }); }
      function off() { return Promise.reject(new Error('offline downloads need the app')); }
      return {
        available: !!Offline,
        packs: packs,
        status: function (id) { return Offline ? pack(id).then(function (p) { return Offline.packStatus({ id: id, urls: p.files }); }) : off(); },
        download: function (id) { return Offline ? pack(id).then(function (p) { return Offline.downloadPack({ id: id, urls: p.files, wifiOnly: localStorage.getItem('fawz.downloads.wifiOnly')==='1' }); }) : off(); },
        pause: function (id) { return Offline ? Offline.controlDownload({id:id,action:'pause'}) : off(); },
        resume: function (id) { return Offline ? Offline.controlDownload({id:id,action:'resume'}) : off(); },
        cancel: function (id) { return Offline ? Offline.cancelPack({ id: id }) : off(); },
        remove: function (id) { return Offline ? pack(id).then(function (p) { return Offline.deletePack({ id: id, urls: p.files }); }) : off(); },
        usage: function () { return Offline ? Offline.storageUsage() : off(); },
        onProgress: function (fn) { return Offline ? Offline.addListener('packProgress', fn) : null; }
      };
    })()
  };

  if (Offline && Offline.downloadStatus && Offline.controlDownload) {
    function downloadsChip() {
      if (!document.body) return;
      Offline.downloadStatus().then(function(r){
        var jobs=(r.jobs||[]).filter(function(j){return j.state==='running'||j.state==='paused'||j.state==='error';});
        var chip=document.getElementById('fawz-download-chip');
        if(!jobs.length){if(chip)chip.remove();return;}
        if(!chip){chip=document.createElement('a');chip.id='fawz-download-chip';chip.href='/islam/settings/downloads/';chip.style.cssText='position:fixed;bottom:calc(80px + env(safe-area-inset-bottom));inset-inline-end:12px;z-index:150;padding:8px 12px;border-radius:20px;background:var(--j-surface,#fff);color:var(--j-label,#111);box-shadow:0 2px 12px #0003;max-width:75vw;font:inherit;font-size:14px';document.body.appendChild(chip);}
        var total=0,done=0; jobs.forEach(function(j){total+=j.total||0;done+=(j.percent!=null?j.percent/100*(j.total||0):j.done||0);});
        chip.textContent='↓ '+(total?Math.floor(done*100/total)+'%':'…')+' · '+jobs.length;
      }).catch(function(){});
    }
    addEventListener('DOMContentLoaded',downloadsChip);addEventListener('pageshow',downloadsChip);
    setInterval(downloadsChip,3000);
  }
})();
