 
 
 
 
 
(function (root) {
  'use strict';
  var KEY = 'jawna.streak', SEEN = 'jawna.streak.seen', KEEP_DAYS = 400;
  var KINDS = ['quran', 'adhkar', 'adhkar-m', 'adhkar-e', 'hadith', 'hifz', 'lesson', 'verse', 'kahf', 'salah'];    
  var api = { now: function () { return new Date(); } };

  function store() { try { return root.localStorage || null; } catch (e) { return null; } }
  function readJSON(k) { var s = store(); if (!s) return null; try { return JSON.parse(s.getItem(k)); } catch (e) { return null; } }
   
  var FZS = root.FawzSave || (root.FawzSave = (function () {
    var said = 0;
    function tell() {
      if (Date.now() - said < 10000) return; said = Date.now();
      var a = ((root.document && root.document.documentElement.lang) || 'ar').indexOf('ar') === 0;
      try { if (root.JawnaUI && root.JawnaUI.toast) root.JawnaUI.toast(a ? 'مساحة الجهاز ممتلئة، لم يُحفظ التغيير' : 'Phone storage is full. The change was not saved.', { icon: 'info' }); } catch (_) {}
    }
    return function (k, text, quiet) {
      var s; try { s = root.localStorage; if (!s) return false; } catch (e) { return false; }
      try { s.setItem(k, text); return true; } catch (e) {}
      try { for (var i = s.length - 1; i >= 0; i--) { var x = s.key(i); if (x && x.indexOf('jawna.words.') === 0) s.removeItem(x); } s.setItem(k, text); return true; } catch (e2) {}
      if (!quiet) tell(); return false;
    };
  })());
  function writeJSON(k, v) { return FZS(k, JSON.stringify(v)); }

   
   
   
  var IDB = 'jawna-streak-bk';
  function idb(fn) {
    try {
      var r = root.indexedDB.open(IDB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('s'); };
      r.onsuccess = function () { try { fn(r.result); } catch (e) {} };
    } catch (e) {}
  }
  function mirror(v) { idb(function (db) { db.transaction('s', 'readwrite').objectStore('s').put(JSON.stringify(v), 'streak'); }); }
  function restore() {
    idb(function (db) {
      var q = db.transaction('s', 'readonly').objectStore('s').get('streak');
      q.onsuccess = function () {
        var b; try { b = JSON.parse(q.result); } catch (e) { b = null; }
        if (!b || !b.days) { mirror(load()); return; }
        var s = load(), changed = false;
        Object.keys(b.days).forEach(function (d) { (b.days[d] || []).forEach(function (k) { if (add(s, d, k)) changed = true; }); });
        if (b.best > s.best) { s.best = b.best; changed = true; }
        if (changed) { writeJSON(KEY, s); emit(); }
        mirror(s);
      };
    });
  }

   
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { d = d || api.now(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function keyDate(k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function addDays(k, n) { var d = keyDate(k); d.setDate(d.getDate() + n); return dayKey(d); }

  function load() {
    var s = readJSON(KEY);
    if (!s || typeof s !== 'object' || !s.days || typeof s.days !== 'object') s = { v: 1, days: {}, best: 0 };
    if (!(s.best >= 0)) s.best = 0;
    return s;
  }

   
  function stats(days, today) {
    var cur = 0, k = days[today] && days[today].length ? today : addDays(today, -1);
    while (days[k] && days[k].length) { cur++; k = addDays(k, -1); }
    var keys = Object.keys(days).filter(function (x) { return days[x] && days[x].length; }).sort(), longest = 0, run = 0, prev = null;
    keys.forEach(function (x) { run = prev && addDays(prev, 1) === x ? run + 1 : 1; if (run > longest) longest = run; prev = x; });
    return { current: cur, longest: longest };
  }

  function emit() {
    try { root.dispatchEvent(new root.CustomEvent('jawna-streak', { detail: get() })); } catch (e) {}
  }

  function add(s, day, kind) {
    var list = s.days[day] || (s.days[day] = []);
    if (list.indexOf(kind) >= 0) return false;
    list.push(kind); return true;
  }

   
   
   
  function mark(kind, at, exact) {
    if (KINDS.indexOf(kind) < 0) return get();
    at = at || api.now();
    var s = load(), day = dayKey(at), changed = add(s, day, kind);
    if (kind === 'adhkar-m' || kind === 'adhkar-e') changed = add(s, day, 'adhkar') || changed;
    if (kind === 'adhkar' && !exact) { var h = at.getHours(); changed = add(s, day, h >= 3 && h < 15 ? 'adhkar-m' : 'adhkar-e') || changed; }
    if (changed) {
      var cut = addDays(dayKey(api.now()), -KEEP_DAYS);
      Object.keys(s.days).forEach(function (k) { if (k < cut) delete s.days[k]; });
      var st = stats(s.days, dayKey(api.now()));
      s.best = Math.max(s.best, st.longest, st.current);
      writeJSON(KEY, s); mirror(s);
      emit();
    }
    return get();
  }

  function get() {
    var s = load(), today = dayKey(api.now()), st = stats(s.days, today), days = {};
    Object.keys(s.days).forEach(function (k) { days[k] = s.days[k].slice(); });
    return { day: today, today: (days[today] || []).slice(), current: st.current, best: Math.max(s.best, st.longest, st.current), days: days };
  }

   
  var WATCH = [
     
    [/^jawna\.quran\.(lastRead|bookmark|position|pos|ayah|page|last|wird\..*)$/, 'quran'],
    [/^jawna\.words\.surah$/, 'quran'],
    [/^jawna\.hifz\.(state|test)$/, 'hifz'],
    [/^jawna\.hadith\.(lastRead|last|read|seen|bookmarks?)$/, 'hadith']
  ];
  function hash(v) { var h = 5381; v = String(v); for (var i = 0; i < v.length; i++) h = ((h << 5) + h + v.charCodeAt(i)) | 0; return v.length + ':' + h; }
   
  function stampedToday(raw, today) {
    var v; try { v = JSON.parse(raw); } catch (e) { return false; }
    if (!v || typeof v !== 'object') return false;
    var keys = ['t', 'at', 'ts', 'time', 'updated', 'updatedAt', 'date', 'day'];
    for (var i = 0; i < keys.length; i++) {
      var x = v[keys[i]]; if (x == null) continue;
      var d = typeof x === 'number' ? new Date(x) : /^\d{4}-\d{1,2}-\d{1,2}$/.test(x) ? keyDate(x) : new Date(x);
      if (!isNaN(d) && dayKey(d) === today) return true;
    }
    return false;
  }
  function detect() {
    var s = store(); if (!s) return;
    var today = dayKey(api.now()), seen = readJSON(SEEN), first = !seen || typeof seen !== 'object', next = {}, found = [];
    try {
      for (var i = 0; i < s.length; i++) {
        var k = s.key(i), kind = null;
        for (var w = 0; w < WATCH.length; w++) if (WATCH[w][0].test(k)) { kind = WATCH[w][1]; break; }
        if (!kind) continue;
        var raw = s.getItem(k), lr = k === 'jawna.quran.lastRead', at = null;
        if (lr) { try { at = (JSON.parse(raw) || {}).key || null; } catch (e) {} }  
        var h = hash(lr ? String(at) : raw);
        next[k] = h;
        if (lr) {  
          if (api.now().getDay() === 5) { var km = /^18:(\d+)$/.exec(String(at)); if (km && +km[1] >= 100) found.push('kahf'); }  
        }  
        else if ((!first && seen[k] !== h) || stampedToday(raw, today)) found.push(kind);
      }
       
      var p = JSON.parse(s.getItem('jawna.adhkar.progress') || 'null'), now = api.now();
      if (p && p.c && p.day === now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate()) {
        Object.keys(p.c).forEach(function (c) {
          if (!(p.c[c] > 0)) return;
          found.push('adhkar');  
        });
      }
    } catch (e) {}
    writeJSON(SEEN, next);
    found.filter(function (k, i) { return found.indexOf(k) === i; }).forEach(function (k) {
      mark(k, null, true);
    });
  }

   
   
  function repairable() {
    var s = load(), today = dayKey(api.now()), y = addDays(today, -1), b = addDays(today, -2);
    if ((s.days[today] || []).length || (s.days[y] || []).length || !(s.days[b] || []).length) return 0;
    if (s.repaired && s.repaired > addDays(today, -30)) return 0;
    var n = 0, k = b; while ((s.days[k] || []).length) { n++; k = addDays(k, -1); }
    return n >= 3 ? n : 0;
  }
  function repair() {
    var n = repairable(); if (!n) return false;
    var s = load(), today = dayKey(api.now());
    add(s, addDays(today, -1), 'repair'); s.repaired = today;
    s.best = Math.max(s.best, stats(s.days, today).current);
    writeJSON(KEY, s); mirror(s); emit(); return true;
  }
  api.repairable = repairable; api.repair = repair;
  api.KINDS = KINDS; api.mark = mark; api.get = get; api.detect = detect; api.dayKey = dayKey; api.addDays = addDays; api.stats = stats;
  root.JawnaStreak = api;
  if (root.document && root.addEventListener) {
    restore();
    detect();
    root.addEventListener('pageshow', function (e) { if (e.persisted) detect(); });
    root.document.addEventListener('visibilitychange', function () { if (root.document.visibilityState === 'visible') detect(); });
  }
})(typeof window !== 'undefined' ? window : globalThis);
