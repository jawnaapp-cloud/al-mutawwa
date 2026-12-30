 
 
 
 
(function () {
  'use strict';
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
   
  if (!/^https?:$/.test(location.protocol)) return;
   
   
  var used = false, mark = function () { used = true; };
  ['pointerdown', 'keydown', 'wheel'].forEach(function (n) { addEventListener(n, mark, { capture: true, passive: true, once: true }); });
  navigator.serviceWorker.addEventListener('message', function (e) {
    if (e.data && e.data.t === 'fawz-fresh-page' && !used && performance.now() < 4500) location.reload();
  });
  function register() {
    navigator.serviceWorker.register('/islam/sw.js?v=052db43036f5', { scope: '/islam/' }).then(function (reg) {
       
      var last = Date.now();
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden && Date.now() - last > 30 * 60000) { last = Date.now(); reg.update().catch(function () {}); }
      });
    }).catch(function () {});
  }
  if (document.readyState === 'complete') register(); else window.addEventListener('load', register);
   
  window.JawnaSW = {
    clearCaches: function () {
      var keys = window.caches ? caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('jawna-islam-') === 0; }).map(function (k) { return caches.delete(k); })); }) : Promise.resolve();
      return keys.then(function () { return navigator.serviceWorker.getRegistration('/islam/'); }).then(function (r) { if (r) return r.update().catch(function () {}); });
    }
  };
})();
