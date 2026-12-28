 
(function () {
  'use strict';
  if (window.FawzSupport || window.parent !== window) return;
  var KEY = 'fawz.support.token.v1', READY = 'fawz.support.ready.v1', token, identityPromise, pollTimer, inFlight;
  function get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }
  function put(k, v) { localStorage.setItem(k, v); }
  function valid(t) { return /^[A-Za-z0-9_-]{43}$/.test(t || ''); }
  function random() { var a = new Uint8Array(32); crypto.getRandomValues(a); return btoa(String.fromCharCode.apply(null, a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function en() { return document.documentElement.lang === 'en'; }
  function identity() {
    if (identityPromise) return identityPromise;
    identityPromise = Promise.resolve().then(function () {
      var saved = get(KEY), proposal = valid(saved) ? saved : random(), C = window.Capacitor;
      var name = C && C.getPlatform && C.getPlatform() === 'android' ? 'FawzOffline' : 'FawzIslam';
      var h = C && (C.PluginHeaders || []).find(function (h) { return h.name === name; });
      var available = h && (h.methods || []).some(function (m) { return m.name === 'getSupportIdentity'; });
      var plugin = available && C.Plugins && C.Plugins[name];
       
      return plugin ? plugin.getSupportIdentity({ token: proposal }).then(function (r) { if (!valid(r.token)) throw new Error('identity'); return r.token; }) : proposal;
    }).then(function (t) {
      token = t; put(KEY, t); return t;
    }).catch(function (e) { identityPromise = null; throw e; });
    return identityPromise;
  }
  function request(path, data) {
    return identity().then(function (t) {
      var controller = new AbortController(), timeout = setTimeout(function () { controller.abort(); }, 12000);
      var options = { method: data === undefined ? 'GET' : 'POST', headers: { Authorization: 'Bearer ' + t }, credentials: 'omit', cache: 'no-store', signal: controller.signal };
      if (data !== undefined) { options.headers['Content-Type'] = 'application/json'; options.body = JSON.stringify(data); }
      return fetch('/islam/api/support/' + path, options).then(function (r) {
        return r.json().then(function (v) { if (!r.ok) { var e = new Error(v.error && v.error.message || 'request'); e.status = r.status; e.code = v.error && v.error.code; throw e; } return v; });
      }).finally(function () { clearTimeout(timeout); });
    });
  }
  function badge(n) {
    document.querySelectorAll('[data-support-label]').forEach(function (e) { e.textContent = en() ? 'Contact me' : 'تواصل معي'; });
    document.querySelectorAll('[data-support-badge]').forEach(function (e) { e.hidden = !n; e.textContent = n > 99 ? '99+' : String(n); e.setAttribute('aria-label', en() ? n + ' unread replies' : n + ' ردود غير مقروءة'); });
    var notice = document.getElementById('fawz-support-notice');
    if (n && !/^\/islam\/contact\//.test(location.pathname)) {
      if (!notice) { notice = document.createElement('a'); notice.id = 'fawz-support-notice'; notice.href = '/islam/contact/'; notice.setAttribute('data-no-i18n', ''); document.body.appendChild(notice); }
      notice.textContent = en() ? 'New reply · Contact me (' + n + ')' : 'رد جديد · تواصل معي (' + n + ')';
    } else if (notice) notice.remove();
    window.dispatchEvent(new CustomEvent('fawz:support-unread', { detail: n }));
  }
  function poll() {
    clearTimeout(pollTimer);
    if (document.hidden || get(READY) !== '1' || /^\/islam\/contact\//.test(location.pathname)) return;
    if (inFlight) return;
    inFlight = request('updates').then(function (v) { badge(v.unread || 0); }).catch(function () {}).finally(function () { inFlight = null; pollTimer = setTimeout(poll, 30000); });
  }
   
  var PUSHK = 'fawz.support.push.v1', pushBound = false;
  function pushPlugin() {
    var C = window.Capacitor;
    if (!C || !C.isNativePlatform || !C.isNativePlatform()) return null;
    var has = (C.PluginHeaders || []).some(function (h) { return h.name === 'PushNotifications'; });
    return has && C.Plugins && C.Plugins.PushNotifications || null;
  }
  function bindPush(P) {
    if (pushBound) return;
    pushBound = true;
    P.addListener('registration', function (r) {
      var t = r && r.value, lang = document.documentElement.lang || 'en', platform = window.Capacitor.getPlatform();
      if (!t) return;
      identity().then(function (cap) {
        var sig = cap.slice(-6) + '|' + t + '|' + lang, old = {};
        try { old = JSON.parse(get(PUSHK) || '{}'); } catch (_) {}
        if (old.s === sig && Date.now() - (old.at || 0) < 7 * 864e5) return;
        return request('push', { token: t, platform: platform, lang: lang }).then(function () { put(PUSHK, JSON.stringify({ s: sig, at: Date.now() })); });
      }).catch(function () {});
    });
    P.addListener('pushNotificationActionPerformed', function () { if (!/^\/islam\/contact\//.test(location.pathname)) location.href = '/islam/contact/'; });
  }
  function push(ask) {
    var P = pushPlugin();
    if (!P || get(READY) !== '1') return;
    bindPush(P);
    P.checkPermissions().then(function (s) {
      if (s.receive === 'granted') return P.register();
      if (ask && s.receive !== 'denied') return P.requestPermissions().then(function (n) { if (n.receive === 'granted') return P.register(); });
    }).catch(function () {});
  }
  window.FawzSupport = { identity: identity, request: request, badge: badge, poll: poll, push: push, ready: function () { put(READY, '1'); push(true); } };
  var style = document.createElement('style'); style.textContent = '[data-support-badge]{background:var(--j-tint);color:var(--j-on-tint);border-radius:2em;min-width:1.5em;padding:2px 7px;text-align:center;font-size:.75em}#fawz-support-notice{position:fixed;z-index:1000;inset-inline:16px;bottom:calc(env(safe-area-inset-bottom,0px) + 78px);max-width:600px;margin:auto;padding:12px 16px;border:1px solid var(--j-tint);border-radius:16px;background:var(--j-surface);color:var(--j-label);font-size:.85rem;line-height:1.5;text-align:center;text-decoration:none;box-shadow:var(--j-shadow-2)}'; document.head.appendChild(style);
  badge(0);
  identity().then(function () { poll(); push(false); }).catch(function () {});
  document.addEventListener('visibilitychange', poll);
  window.addEventListener('online', poll);
  window.addEventListener('pageshow', poll);
  window.addEventListener('pagehide', function () { clearTimeout(pollTimer); });
  new MutationObserver(function () { badgeLabel(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  function badgeLabel() { document.querySelectorAll('[data-support-label]').forEach(function (e) { e.textContent = en() ? 'Contact me' : 'تواصل معي'; }); }
  window.dispatchEvent(new Event('fawz:support-ready'));
})();
