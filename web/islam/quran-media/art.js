

(function (root) {
  'use strict';
  var MAP = {};
  function base() { return (root.location || {}).origin || ''; }
  

  root.FawzReciterArt = function (id) {
    var p = MAP[String(id || '')], l = root.location || {}, C = root.Capacitor;
    var app = l.hostname === 'localhost' && !!(C && C.isNativePlatform && C.isNativePlatform());
    var b = (app ? l.protocol + '//' + l.host : base()) + '/islam/quran-media/art/';
    return [96, 256, 512].map(function (n) { return p ? { src: b + p + '-' + n + '.webp', sizes: n + 'x' + n, type: 'image/webp' } : { src: b.replace('quran-media/art/', 'icons/icon-' + (n === 512 ? 512 : 192) + '.png'), sizes: n === 512 ? '512x512' : '192x192', type: 'image/png' }; });
  };
  root.FawzReciterArt.has = function (id) { return !!MAP[String(id || '')]; };
   
  var EN = ["Al-Fatihah", "Al-Baqarah", "Al 'Imran", "An-Nisa'", "Al-Ma'idah", "Al-An'am", "Al-A'raf", "Al-Anfal", "At-Tawbah", "Yunus", "Hud", "Yusuf", "Ar-Ra'd", "Ibrahim", "Al-Hijr", "An-Nahl", "Al-Isra'", "Al-Kahf", "Maryam", "Ta-Ha", "Al-Anbiya'", "Al-Hajj", "Al-Mu'minun", "An-Nur", "Al-Furqan", "Ash-Shu'ara'", "An-Naml", "Al-Qasas", "Al-'Ankabut", "Ar-Rum", "Luqman", "As-Sajdah", "Al-Ahzab", "Saba'", "Fatir", "Ya-Sin", "As-Saffat", "Sad", "Az-Zumar", "Ghafir", "Fussilat", "Ash-Shura", "Az-Zukhruf", "Ad-Dukhan", "Al-Jathiyah", "Al-Ahqaf", "Muhammad", "Al-Fath", "Al-Hujurat", "Qaf", "Adh-Dhariyat", "At-Tur", "An-Najm", "Al-Qamar", "Ar-Rahman", "Al-Waqi'ah", "Al-Hadid", "Al-Mujadilah", "Al-Hashr", "Al-Mumtahanah", "As-Saff", "Al-Jumu'ah", "Al-Munafiqun", "At-Taghabun", "At-Talaq", "At-Tahrim", "Al-Mulk", "Al-Qalam", "Al-Haqqah", "Al-Ma'arij", "Nuh", "Al-Jinn", "Al-Muzzammil", "Al-Muddaththir", "Al-Qiyamah", "Al-Insan", "Al-Mursalat", "An-Naba'", "An-Nazi'at", "'Abasa", "At-Takwir", "Al-Infitar", "Al-Mutaffifin", "Al-Inshiqaq", "Al-Buruj", "At-Tariq", "Al-A'la", "Al-Ghashiyah", "Al-Fajr", "Al-Balad", "Ash-Shams", "Al-Layl", "Ad-Duha", "Ash-Sharh", "At-Tin", "Al-'Alaq", "Al-Qadr", "Al-Bayyinah", "Az-Zalzalah", "Al-'Adiyat", "Al-Qari'ah", "At-Takathur", "Al-'Asr", "Al-Humazah", "Al-Fil", "Quraysh", "Al-Ma'un", "Al-Kawthar", "Al-Kafirun", "An-Nasr", "Al-Masad", "Al-Ikhlas", "Al-Falaq", "An-Nas"];
  root.FawzReciterArt.en = function () { try { return !!(root.JawnaSettings && root.JawnaSettings.lang && root.JawnaSettings.lang() === 'en'); } catch (_) { return false; } };
  root.FawzReciterArt.ayah = function (s, a) { return 'Surah ' + (EN[s - 1] || s) + ' · Ayah ' + a; };
})(window);


(function (w) {
  'use strict';
  if (w.location.protocol !== 'capacitor:' || !w.HTMLMediaElement || !w.AudioContext || w.FawzKeepAwake) return;
  var LIMIT = 30 * 60000, ctx = null, held = null, limit = 0, watch = 0, cutAt = 0, hidAt = 0, seen = -1, P = w.HTMLMediaElement.prototype, play = P.play, pause = P.pause;
  function listed() { try { return !!(navigator.mediaSession && navigator.mediaSession.metadata); } catch (_) { return false; } }
  function release() {
    held = null; clearTimeout(limit); clearInterval(watch);
    if (ctx && ctx.state !== 'closed') ctx.suspend().catch(function () {});
  }
   
  function again() {
    if (!held || !cutAt || !hidAt || Math.abs(cutAt - hidAt) > 1500) return;
    cutAt = hidAt = 0;
    try { ctx.close().catch(function () {}); } catch (_) {}
    ctx = null; hold(held);
  }
  function hold(a) {
    if (!ctx) {
      ctx = new w.AudioContext();
      var b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0), s = ctx.createBufferSource();
      for (var i = 0; i < d.length; i++) d[i] = i & 1 ? 0.00004 : -0.00004;  
      s.buffer = b; s.loop = true; s.connect(ctx.destination); s.start();
      var c = ctx;
      c.onstatechange = function () {
        if (c !== ctx || !held || c.state !== 'interrupted') return;
        cutAt = Date.now(); again();
        setTimeout(function () { if (c === ctx && c.state !== 'running') release(); }, 1600);  
      };
    }
    held = a; clearTimeout(limit); clearInterval(watch);
    limit = setTimeout(release, LIMIT);
    seen = -1;
    watch = setInterval(function () {  
      if (!held || !held.paused || !listed() || ctx.currentTime === seen) return release();
      seen = ctx.currentTime;
    }, 5000);
    ctx.resume().catch(release);
  }
  P.play = function () {
    var a = this;
    if (!a.fawzKeep) {
      a.fawzKeep = true;
      a.addEventListener('playing', release);
      a.addEventListener('emptied', function () { if (held === a) release(); });
    }
    return play.apply(a, arguments);
  };
  P.pause = function () {
    var a = this, on = a.fawzKeep && !a.paused && !a.ended && a.duration > 2;
    var r = pause.apply(a, arguments);
    if (on && listed()) try { hold(a); } catch (_) { release(); }
    return r;
  };
  var m = navigator.mediaDevices, mic = m && m.getUserMedia;
  if (mic) m.getUserMedia = function () { release(); return mic.apply(m, arguments); };
  document.addEventListener('visibilitychange', function () { hidAt = document.hidden ? Date.now() : 0; again(); });
  w.addEventListener('pagehide', release);
  w.FawzKeepAwake = { hold: function (a) { try { hold(a); } catch (_) { release(); } }  , release: release, held: function () { return !!held; }, state: function () { return ctx ? ctx.state : 'none'; } };
})(window);


(function (w) {
  'use strict';
  var md = navigator.mediaDevices, mic = md && md.getUserMedia;
  if (!mic) return;
  md.getUserMedia = function (wanted) {
    var C, R = null, listen = function () { return mic.call(md, wanted); };
    try {
      C = w.Capacitor && w.Capacitor.Plugins ? w.Capacitor : w.top.Capacitor;  
      if (localStorage.getItem('fawz.reader.nativeActive') === '1' && C && C.isPluginAvailable('FawzReader')) R = C.Plugins.FawzReader;
    } catch (_) {}
    if (!R || !wanted || !wanted.audio) return listen();
    var quiet = R.command({ action: 'state' }).then(function (s) { return s && s.active ? R.command({ action: 'pause', id: s.id }) : 0; }).catch(function () {});
    return Promise.race([quiet, new Promise(function (ok) { setTimeout(ok, 500); })]).then(listen);
  };
})(window);
