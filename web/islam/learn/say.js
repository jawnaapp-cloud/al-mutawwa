

(function (root) {
  'use strict';
  if (root.FawzSay) return;
  var S = root.speechSynthesis, U = root.SpeechSynthesisUtterance;
  var voices = [], waiters = [];
  function loadVoices() { try { voices = S.getVoices() || []; } catch (_) { voices = []; } if (voices.length) { var w = waiters; waiters = []; w.forEach(function (f) { f(); }); } }
  if (S && U) { loadVoices(); try { S.addEventListener ? S.addEventListener('voiceschanged', loadVoices) : (S.onvoiceschanged = loadVoices); } catch (_) {} }
  function voiceFor(lang) {
    var want = String(lang || 'ar').toLowerCase().slice(0, 2), best = null;
    voices.forEach(function (v) {
      var l = String(v.lang || '').toLowerCase().replace('_', '-');
      if (l.slice(0, 2) !== want) return;
      var score = (v.localService ? 2 : 0) + (/sa|ae|eg/.test(l.slice(3)) ? 1 : 0) + (/premium|enhanced|neural|natural/i.test(v.name) ? 3 : 0);
      if (!best || score > best.s) best = { v: v, s: score };
    });
    return best && best.v;
  }
  function ready(lang) {
    if (!S || !U) return Promise.resolve(false);
    if (voices.length) return Promise.resolve(!!voiceFor(lang));
    return new Promise(function (res) { var t = setTimeout(function () { res(!!voiceFor(lang)); }, 1500); waiters.push(function () { clearTimeout(t); res(!!voiceFor(lang)); }); });
  }
  function split(text) {
    var out = [];
    String(text || '').replace(/([.!؟?؛:\n])\s+/g, '$1\u0001').replace(/\s+/g, ' ').split('\u0001').forEach(function (p) {
      p = p.trim(); if (!p) return;
      while (p.length > 220) { var cut = p.lastIndexOf(' ', 200); if (cut < 60) cut = 200; out.push(p.slice(0, cut)); p = p.slice(cut).trim(); }
      if (p) out.push(p);
    });
    return out;
  }
  var cur = null;  
  function speakPart() {
    if (!cur) return;
    var me = cur;
    if (me.i >= me.parts.length) { var done = me.opts.onend; cur = null; if (done) done(true); return; }
    var u = new U(me.parts[me.i]); u.lang = me.opts.lang === 'en' ? 'en-US' : 'ar-SA';
    var v = voiceFor(me.opts.lang); if (v) u.voice = v;
    u.rate = me.opts.rate || 1;
    u.onend = function () { if (cur !== me || me.paused) return; me.i++; if (me.opts.onpart) me.opts.onpart(me.i, me.parts.length); setTimeout(speakPart, me.opts.gap || 0); };
    u.onerror = function (e) { if (cur !== me || me.paused) return; if (e && (e.error === 'interrupted' || e.error === 'canceled')) return; var f = me.opts.onend; cur = null; if (f) f(false); };
    try { S.speak(u); } catch (_) { cur = null; if (me.opts.onend) me.opts.onend(false); }
  }
  function speak(text, opts) {
    stop(true);
    opts = opts || {};
    var parts = Array.isArray(text) ? text.slice() : split(text);
    cur = { parts: parts, i: Math.max(0, Math.min(parts.length, opts.from || 0)), opts: opts, paused: false };
    try { S.cancel(); } catch (_) {}
    speakPart();
    return parts.length;
  }
  function stop(silent) {
    var me = cur; cur = null;
    try { if (S) S.cancel(); } catch (_) {}
    if (me && !silent && me.opts.onend) me.opts.onend(false);
  }
  function pause() { if (!cur) return -1; cur.paused = true; try { S.cancel(); } catch (_) {} return cur.i; }
  function resume() { if (!cur || !cur.paused) return; cur.paused = false; speakPart(); }
  root.FawzSay = { ready: ready, speak: speak, stop: stop, pause: pause, resume: resume, split: split,
    active: function () { return !!cur; }, paused: function () { return !!(cur && cur.paused); }, index: function () { return cur ? cur.i : -1; } };
  root.addEventListener('pagehide', function () { stop(true); });
})(window);
