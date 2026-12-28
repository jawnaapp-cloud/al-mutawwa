 
(function (root) {
  'use strict';
  var ROUNDS = 7;

  function clamp(n) {
    n = Math.floor(Number(n) || 0);
    return n < 0 ? 0 : n > ROUNDS ? ROUNDS : n;
  }

   
  function step(count, delta) { return clamp(clamp(count) + (delta < 0 ? -1 : 1)); }

   
  function tawaf(count, ramal) {
    var c = clamp(count);
    return {
      count: c,
      complete: c === ROUNDS,
      round: c < ROUNDS ? c + 1 : ROUNDS,    
      remaining: ROUNDS - c,
      ramal: !!ramal && c < 3                
    };
  }

   
  function sai(count) {
    var c = clamp(count);
    var lap = c < ROUNDS ? c + 1 : ROUNDS;
    var from = lap % 2 === 1 ? 'safa' : 'marwah';
    return {
      count: c,
      complete: c === ROUNDS,
      lap: lap,
      from: from,
      to: from === 'safa' ? 'marwah' : 'safa',
      at: c % 2 === 0 ? 'safa' : 'marwah',     
      remaining: ROUNDS - c
    };
  }

   
  function progress(done, ids) {
    var n = 0, total = ids ? ids.length : 0;
    for (var i = 0; i < total; i++) if (done && done[ids[i]]) n++;
    return { done: n, total: total, pct: total ? Math.round(n * 100 / total) : 0, complete: total > 0 && n === total };
  }

   
  function nextOpen(done, ids) {
    for (var i = 0; i < ids.length; i++) if (!(done && done[ids[i]])) return ids[i];
    return null;
  }

  var digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function toArabic(n) { return String(n).replace(/\d/g, function (d) { return digits[d]; }); }

  var api = { ROUNDS: ROUNDS, clamp: clamp, step: step, tawaf: tawaf, sai: sai, progress: progress, nextOpen: nextOpen, toArabic: toArabic };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JawnaHajjCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
