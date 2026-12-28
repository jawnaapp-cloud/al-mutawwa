

(function () {
  'use strict';
  var KEY = 'jawna.quran.wordLight', CACHE = 'jawna-quran-audio';
  var LETTER = /[\u0621-\u064A\u0671-\u06D3\u06FA-\u06FF]/;
  var on = true; try { on = localStorage.getItem(KEY) !== '0'; } catch (_) {}
  var data = {}, loading = {}, raf = 0, lit = null, map = null, mapKey = '', mapAt = 0, clockT = -1, clockAt = 0;
  var R = function () { return window.FawzQReader; };

  var css = document.createElement('style');
  css.textContent = '.playing .wl,.playing.wl{background:color-mix(in srgb,var(--accent) 24%,transparent);border-radius:.3em;-webkit-box-decoration-break:clone;box-decoration-break:clone}' +
    'body:not(.tj) .playing .wl{color:var(--accent)}';
  document.head.appendChild(css);

  function load(who, surah) {
    var k = who + '/' + surah; if (data[k] || loading[k]) return;
    var r = R(); if (!r) return;
    var url = r.url(surah, who, 'json');
    loading[k] = 1;
    var c = window.caches ? caches.open(CACHE).catch(function () { return null; }) : Promise.resolve(null);
    c.then(function (cache) {
      return (cache ? cache.match(url).catch(function () {}) : Promise.resolve()).then(function (hit) {
        return hit ? hit.clone().json().catch(function () { return null; }) : null;
      }).then(function (saved) {
        if (saved && Array.isArray(saved.words) && saved.words.length) return saved.words;
        return fetch(r.net ? r.net(url, true) : url + '?w=1').then(function (res) { if (!res.ok) throw new Error(res.status); return res.text(); }).then(function (txt) {
          var j = JSON.parse(txt);
           
          if (saved && cache && Array.isArray(j.words) && j.words.length) cache.put(url, new Response(txt, { headers: { 'Content-Type': 'application/json' } })).catch(function () {});
          return j.words;
        });
      });
    }).then(function (w) { data[k] = Array.isArray(w) && w.length ? w : 'none'; delete loading[k]; sync(); },
      function () { delete loading[k]; data[k] = 'none'; setTimeout(function () { if (data[k] === 'none') delete data[k]; }, 30000); });  
  }

  function clear() { if (lit) { lit.classList.remove('wl'); lit = null; } }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

   
  function wordsOnScreen(s, a, times) {
    var key = s + ':' + a;
    if (map && mapKey === key && (map.length ? map[0].isConnected && map[map.length - 1].isConnected : performance.now() - mapAt < 500)) return map;
    mapKey = key; mapAt = performance.now(); map = null;
    var nodes = document.querySelectorAll('[data-key="' + key + '"]'), out = [];
    for (var i = 0; i < nodes.length; i++) {
      var ws = nodes[i].querySelectorAll('.qw,.w');
      for (var j = 0; j < ws.length; j++) {
        var w = ws[j], u = w.getAttribute('data-u');
        if (u != null ? LETTER.test(u) : LETTER.test(w.textContent)) out.push(w);  
      }
    }
    map = out.length && out.length === times.length ? out : [];
    return map;
  }

   
  function now(audio) {
    var t = audio.currentTime * 1000, p = performance.now();
    if (typeof HTMLMediaElement !== 'undefined' && audio instanceof HTMLMediaElement) return t;  
    if (t !== clockT) { clockT = t; clockAt = p; return t; }
    return audio.paused ? t : t + Math.min(700, (p - clockAt) * (audio.playbackRate || 1));
  }

  function frame() {
    raf = 0;
    var r = R(); if (!r || !on) { clear(); return; }
    var audio = r.audio(), pl = r.playing(), who = r.loaded();
    if (!pl || !who || audio.paused || r.hifz()) { clear(); return; }
    var k = who.split('/'), w = data[who];
    if (Number(k[1]) !== pl[0]) { clear(); return; }
    if (w === undefined) { load(k[0], pl[0]); clear(); return; }
    var times = w && w !== 'none' ? w[pl[1] - 1] : null;
    if (!times || !times.length) { clear(); return; }
    var list = wordsOnScreen(pl[0], pl[1], times);
    if (!list.length) { clear(); }
    else {
      var ms = now(audio), idx = -1;
      for (var i = 0; i < times.length; i++) { var t = times[i]; if (!t) continue; if (t[0] <= ms) idx = i; else break; }
       
      var n = idx >= 0 ? list[idx] : null;
      if (n !== lit) { if (lit) lit.classList.remove('wl'); if (n) n.classList.add('wl'); lit = n; }
    }
    if (!document.hidden) raf = requestAnimationFrame(frame);
  }

  function sync() { if (!raf && on) raf = requestAnimationFrame(frame); if (!on) { stop(); clear(); } }

  function wire() {
    var r = R(); if (!r) return false;
    var a = r.audio();
    ['play', 'playing', 'seeked', 'timeupdate', 'ratechange'].forEach(function (e) { a.addEventListener(e, sync); });
    ['pause', 'ended', 'emptied'].forEach(function (e) { a.addEventListener(e, function () { stop(); clear(); }); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) sync(); });
    var b = document.getElementById('wl-toggle');
    if (b) {
      b.setAttribute('aria-checked', String(on));
      b.addEventListener('click', function () {
        on = !on; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (_) {}
        b.setAttribute('aria-checked', String(on)); sync();
      });
    }
    sync();
    return true;
  }
  window.FawzWordLight = { sync: sync, check: function (s, a) { var r = R(), who = r && r.loaded(), w = who && data[who]; return w && w !== 'none' && w[a - 1] ? { times: w[a - 1].length, screen: (wordsOnScreen(s, a, w[a - 1]) || []).length } : null; } };
  if (!wire()) document.addEventListener('DOMContentLoaded', wire, { once: true });
})();
