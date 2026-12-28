 
 
 
(function () {
  'use strict';
  var el = document.querySelector('.qm-card[data-qm-card]');
  if (!el) return;
  try {
    if (window.JawnaSettings && JawnaSettings.lang() === 'en') {
      el.querySelector('.qm-card__t').textContent = 'Qibla & Mosques';
      el.querySelector('.qm-live__t').textContent = 'LIVE';
      el.setAttribute('aria-label', 'Qibla & Mosques, live map');
      var tile = document.querySelector('.j-tile[data-qm-tile]');
      if (tile) { tile.setAttribute('data-no-i18n', ''); tile.querySelector('b').textContent = 'Qibla & Mosques'; tile.querySelector('small').textContent = 'Live satellite map'; }
    }
  } catch (e) {}
  var today = document.getElementById('today');
  function sync() { if (today) el.hidden = today.hidden; }
  if (today && window.MutationObserver) { new MutationObserver(sync).observe(today, { attributes: true, attributeFilter: ['hidden'] }); sync(); }
  var started = false;
  function js(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function start() {
    if (started) return; started = true;
    if (window.FawzQMap) return;
     
    js(el.getAttribute('data-core')).catch(function () { el.classList.add('is-off'); started = false; });
  }
   
  el.addEventListener('click', function () { if (!el.classList.contains('is-live')) location.href = el.getAttribute('data-href'); });
  if (window.IntersectionObserver) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '300px' });
    io.observe(el);
  } else start();
})();
