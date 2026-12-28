 
(function () {
  'use strict';
  var byId = {}, pending = false;
  function enhance() {
    pending = false;
    document.querySelectorAll('.rp-pick[data-id]').forEach(function (button) {
      if (button.querySelector('.rp-photo')) return;
      var item = byId[button.getAttribute('data-id')]; if (!item) return;
      var image = document.createElement('img'); image.className = 'rp-photo'; image.alt = ''; image.width = 48; image.height = 48; image.loading = 'lazy'; image.decoding = 'async';
      image.src = '/islam/quran-media/' + item.file;
      image.addEventListener('error', function () { image.classList.add('rp-photo-fallback'); });
      var name = button.querySelector('span'); button.insertBefore(image, name || null);
    });
    var list = document.querySelector('.rp-list');
    if (list && !list.querySelector('.rp-photo-credits')) {
      var a = document.createElement('a'); a.className = 'rp-photo-credits'; a.href = '/islam/quran-media/credits.html';
      a.textContent = document.documentElement.lang === 'en' ? 'Photo credits' : 'مصادر الصور'; list.appendChild(a);
    }
  }
  function queue() { if (!pending) { pending = true; requestAnimationFrame(enhance); } }
  fetch('/islam/quran-media/reciter-photos.json?v=6360e2ea2f0e').then(function (response) { if (!response.ok) throw new Error('photos'); return response.json(); }).then(function (data) {
    data.photos.forEach(function (item) { item.ids.forEach(function (id) { byId[id] = item; }); });
    new MutationObserver(queue).observe(document.body, { childList: true, subtree: true }); enhance();
  }).catch(function () {   });
})();
