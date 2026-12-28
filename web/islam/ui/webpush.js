

(function (root) {
  'use strict';
  if (root.FawzWebPush) return;
  var TOKEN = 'jawna.islam.device.token', DISABLED = 'jawna.islam.device.disabled', KEY = 'jawna.prayer.pushKey', ON = 'jawna.prayer.pushOn';
  var RC = 'fawzrings', RURL = '/islam/__rings.json', API = '/api/islam/device-prefs';
  var FIVE = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'], PEN = { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };
  var DAYS = 8, DAY = 864e5, timer = 0, busy = false;
  var ls = root.localStorage;
  function get(k) { try { return ls.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v == null) ls.removeItem(k); else ls.setItem(k, v); } catch (e) {} }
  function rj(k, fb) { try { var v = JSON.parse(get(k)); return v == null ? fb : v; } catch (e) { return fb; } }
  function pushable() { return root.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in root && 'Notification' in root; }
  function token() { var t = get(TOKEN); return get(DISABLED) !== '1' && /^[A-Za-z0-9_-]{43}$/.test(t || '') ? t : null; }

   
  function build(C) {
    var S = root.JawnaSettings, en = false; try { en = !!(S && S.lang && S.lang() === 'en'); } catch (e) {}
    var on = rj('jawna-adhan', { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true }) || {};
    var pl = C.loadPlace(), now = Date.now(), out = [];
    var nm = String(C.placeName(pl)).replace(/\s*\([^)]*\)/g, '').trim(); if (en && pl.isDefault) nm = 'UAE'; else if (en && S && S.t) nm = S.t(nm);
    FIVE.forEach(function (p) {
      if (on[p] === false) return;
      var from = new Date(now - 60000);
      for (var k = 0; k < DAYS; k++) {
        var at = C.nextRing({ prayer: p, offset: 0, days: [] }, from); if (!at) break;
        if (at.getTime() - now > DAYS * DAY) break;
        var t = C.placeClock(at, pl); if (!en) t = String(t).replace(/\s?AM$/, ' \u0635').replace(/\s?PM$/, ' \u0645');
        out.push({ p: p, at: at.getTime(), quiet: !!(C.quietAt && C.quietAt(at.getTime())),
          title: en ? 'Time for ' + PEN[p] + ' prayer' : '\u062d\u0627\u0646 \u0648\u0642\u062a \u0635\u0644\u0627\u0629 ' + C.PRAYERS[p],
          body: (en ? PEN[p] : C.PRAYERS[p]) + ' ' + t + (nm ? ' \u00b7 ' + nm : '') });
        from = new Date(at.getTime() + 60000);
      }
    });
    return out.sort(function (a, b) { return a.at - b.at; }).slice(0, 48);
  }
  function writeList(items) {
    if (!root.caches) return Promise.resolve();
    return caches.open(RC).then(function (c) { return c.put(RURL, new Response(JSON.stringify({ items: items }), { headers: { 'content-type': 'application/json' } })); }).catch(function () {});
  }
  function call(tok, body) {
    return fetch(API, { method: 'PUT', credentials: 'omit', cache: 'no-store', redirect: 'error',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-Requested-With': 'FawzApp', Authorization: 'Bearer ' + tok },
      body: JSON.stringify({ webRings: body }) }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error('webRings ' + r.status); e.status = r.status; throw e; } return j; });
    });
  }
  function b64(s) { var p = '='.repeat((4 - s.length % 4) % 4), raw = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(raw, function (c) { return c.charCodeAt(0); }); }
  function off(tok) {
    if (!get(ON) || !tok) return Promise.resolve();
    return call(tok, { op: 'off' }).then(function () { set(ON, null); set(KEY, null); });
  }
  function post(C, force) {
    var tok = token();
    if (!tok) return Promise.resolve();
    if (Notification.permission !== 'granted') return Notification.permission === 'denied' ? off(tok) : Promise.resolve();
    var items = build(C);
    return writeList(items).then(function () {
      if (!items.length) return off(tok);
      return navigator.serviceWorker.getRegistration('/islam/').then(function (reg) { return reg && !reg.active && /^\/islam\//.test(location.pathname) ? navigator.serviceWorker.ready : reg; }).then(function (reg) {
        if (!reg || !reg.active || !reg.pushManager) return;
        return reg.pushManager.getSubscription().then(function (sub) {
          return sub || call(tok, { op: 'key' }).then(function (k) { return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(k.publicKey) }); });
        }).then(function (sub) {
          var rings = items.map(function (x) { return x.at; }).filter(function (at, i, a) { return at > Date.now() && a.indexOf(at) === i; });
          var key = tok.slice(0, 8) + sub.endpoint + rings.join(), last = rj(KEY, null);
           
          if (!force && last && last.k === key && Date.now() - last.t < DAY) return;
          if (force && last && last.k === key && Date.now() - last.t < 60000) return;
          return call(tok, { op: 'set', endpoint: sub.endpoint, rings: rings }).then(function () { set(KEY, JSON.stringify({ k: key, t: Date.now() })); set(ON, '1'); });
        });
      });
    });
  }
   
  function sync(C, force, n) {
    if (!pushable() || !C || !C.nextRing) return;
    n = n || 0; clearTimeout(timer);
    if (busy) { timer = setTimeout(function () { sync(C, force, n); }, 2000); return; }
    busy = true;
    post(C, force).then(function () { busy = false; }, function (e) {
      busy = false; set(KEY, null);
      if (!(e && e.status >= 400 && e.status < 500) && n < 3) timer = setTimeout(function () { sync(C, force, n + 1); }, 15000 * Math.pow(4, n));
    });
  }
   
  function ask() {
    if (!pushable() || Notification.permission !== 'default') return;
    try { Notification.requestPermission().then(function (p) { if (p === 'granted') try { root.dispatchEvent(new CustomEvent('fawz-notifications-allowed')); } catch (e) {} }, function () {}); } catch (e) {}
  }
  root.FawzWebPush = { sync: sync, ask: ask, build: build };
})(window);
