 
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'jawna.tools.filter';
  function norm(s) {
    return String(s || '').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').toLowerCase().trim();
  }
  var tiles = Array.prototype.slice.call(document.querySelectorAll('.j-tile[data-k]'));
  tiles.forEach(function (t) { t._k = norm(t.getAttribute('data-k')); });
    (function () { try { var JT = window.JawnaTabs, st = JT && JT.get(); if (!st) return; var paths = st.list.map(function (id) { return JT.catalog[id] && JT.catalog[id][0]; });
    tiles.forEach(function (t) { t._tab = paths.indexOf(t.getAttribute('href')) >= 0; }); } catch (e) {} })();
  var groups = Array.prototype.slice.call(document.querySelectorAll('.t-group'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('.t-chips .j-chip'));
  var q = $('q'), filter = 'all';
  try { filter = sessionStorage.getItem(KEY) || 'all'; } catch (e) {}
  function apply() {
    var words = norm(q.value).split(/\s+/).filter(Boolean), any = false;
    groups.forEach(function (g) {
      var inGroup = filter === 'all' || words.length || g.getAttribute('data-group') === filter, shown = 0;
      g.querySelectorAll('.j-tile').forEach(function (t) {
        var ok = inGroup && words.every(function (w) { return t._k.indexOf(w) >= 0; }) && !(t._tab && !words.length);
        if (ok && !words.length && t.getAttribute('href') === '/islam/settings/') ok = false;  
        t.hidden = !ok; if (ok) shown++;
      });
      g.hidden = !shown; if (shown) any = true;
    });
     
    $('empty').hidden = any;
    chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-filter') === filter)); });
  }
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      filter = c.getAttribute('data-filter');
      try { sessionStorage.setItem(KEY, filter); } catch (e) {}
      if (q.value) q.value = '', q.dispatchEvent(new Event('input'));
      apply(); window.JawnaUI && JawnaUI.haptic();
      c.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    });
  });
  q.addEventListener('input', apply);
  q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var f = tiles.find(function (t) { return !t.hidden; }); if (f) location.href = f.href; } });
  if (!chips.some(function (c) { return c.getAttribute('data-filter') === filter; })) filter = 'all';
  apply();

  function streak() {
    var J = window.JawnaStreak; if (!J) return;
    var st = J.get();
    $('t-flame').classList.toggle('lit', st.today.length > 0);
    var en = window.JawnaSettings && JawnaSettings.lang() === 'en';
    $('today').setAttribute('aria-label', (en ? 'Today' : 'اليوم') + (st.current > 0 ? (en ? ', ' + st.current + ' day streak' : '، سلسلتك ' + st.current + ' يوم') : ''));
  }
  streak(); window.addEventListener('jawna-streak', streak);
})();
