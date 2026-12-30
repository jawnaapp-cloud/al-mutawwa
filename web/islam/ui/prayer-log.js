

(function (root) {
  'use strict';
  if (root.FawzPrayerLog) return;
  var LOG = 'jawna.prayer.log', QADA = 'jawna.prayer.qada', FIVE = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  var doc = root.document;
  function readJSON(k, fb) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch (e) { return fb; } }
  function save(k, v) { var t = JSON.stringify(v); if (root.FawzSave) return root.FawzSave(k, t); try { localStorage.setItem(k, t); return true; } catch (e) { return false; } }
  function logGet() { var l = readJSON(LOG, {}); return l && typeof l === 'object' && !Array.isArray(l) ? l : {}; }
  function marks(l, k) { var s = String(l[k] || ''), o = []; for (var i = 0; i < 5; i++) { var v = +s.charAt(i); o.push(v >= 1 && v <= 5 ? v : 0); } return o; }
  function prayed(v) { return v >= 1 && v <= 3; }
  function setMark(k, i, v) {
    var l = logGet(), m = marks(l, k); m[i] = v;
    if (m.join('') === '00000') delete l[k]; else l[k] = m.join('');
    var ks = Object.keys(l).sort(); while (ks.length > 400) delete l[ks.shift()];
    return save(LOG, l);
  }
  function qadaGet() { var q = readJSON(QADA, {}) || {}, o = {}; FIVE.forEach(function (p) { var n = Math.round(+q[p]); o[p] = isFinite(n) && n > 0 ? Math.min(n, 99999) : 0; }); return o; }
  function qadaAdd(p, d) { var q = qadaGet(); q[p] = Math.max(0, Math.min(99999, q[p] + d)); save(QADA, q); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function key(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function kDate(k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function addDays(k, n) { var d = kDate(k); d.setDate(d.getDate() + n); return key(d); }

  var CSS = '.pl{padding:0 0 var(--j-s4,16px)}' +
    '.pl-nav{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 6px}' +
    '.pl-nav b{font-size:var(--j-fs-headline,17px);font-weight:700}' +
    '.pl-nav button{width:40px;height:40px;border:0;border-radius:50%;background:var(--j-fill-3);color:var(--j-label);display:grid;place-items:center;cursor:pointer}' +
    '.pl-nav button:disabled{opacity:.3;cursor:default}' +
    '.pl-nav svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}' +
    '[dir=rtl] .pl-nav svg{transform:scaleX(-1)}' +
    '.pl-sum{margin:0 0 10px;text-align:center;font-size:var(--j-fs-footnote,13px);color:var(--j-label-2)}' +
    '.pl-sum b{color:var(--j-label);font-weight:600}' +
    '.pl-wk,.pl-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px}' +
    '.pl-wk span{text-align:center;font-size:var(--j-fs-caption,12px);color:var(--j-label-3);padding:2px 0}' +
    '.pl-d{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;min-height:50px;padding:5px 0 6px;border:0;border-radius:10px;background:var(--j-fill-4,transparent);color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.pl-d:disabled{opacity:.35;cursor:default;background:none}' +
    '.pl-d.is-sel{box-shadow:inset 0 0 0 2px var(--j-tint)}' +
    '.pl-d.is-today .pl-n{color:var(--j-tint);font-weight:700}' +
    '.pl-n{font-size:var(--j-fs-subhead,15px);font-variant-numeric:tabular-nums;line-height:1.1}' +
    '.pl-m{display:flex;gap:2px}' +
    '.pl-m i{width:5px;height:5px;border-radius:50%;box-shadow:inset 0 0 0 1px var(--j-label-4)}' +
    '.pl-m i[data-s="1"],.pl-r [data-s="1"]{background:var(--j-c-green);box-shadow:none}' +
    '.pl-m i[data-s="2"],.pl-r [data-s="2"]{background:var(--j-teal,#0a8f80);box-shadow:none}' +
    '.pl-m i[data-s="3"],.pl-r [data-s="3"]{background:var(--j-gold);box-shadow:none}' +
    '.pl-m i[data-s="4"],.pl-m i[data-s="5"]{background:var(--j-label-3);box-shadow:none}' +
    '.pl-key{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 12px;margin:8px 0 0;font-size:var(--j-fs-caption,12px);color:var(--j-label-2)}' +
    '.pl-key span{display:inline-flex;align-items:center;gap:4px}.pl-key i{width:7px;height:7px;border-radius:50%}' +
    '.pl-day{margin:14px 0 0;padding:12px;border-radius:14px;background:var(--j-bg-2,var(--j-fill-4))}' +
    '.pl-dh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 8px}' +
    '.pl-dh b{font-size:var(--j-fs-subhead,15px);font-weight:700}' +
    '.pl-all{min-width:0;border:0;border-radius:999px;padding:7px 12px;min-height:34px;background:var(--j-c-green);color:#fff;font:inherit;font-size:var(--j-fs-footnote,13px);font-weight:600;cursor:pointer}' +
    '.pl-all:disabled{opacity:.4;cursor:default}' +
    '.pl-p{padding:6px 0;border-top:.5px solid var(--j-separator,rgba(127,127,127,.25))}' +
    '.pl-p:first-of-type{border-top:0}' +
    '.pl-pn{font-size:var(--j-fs-footnote,13px);font-weight:600;margin:0 0 4px}' +
    '.pl-r{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px}' +
    '.pl-r button{min-height:36px;padding:0 2px;border:0;border-radius:9px;background:var(--j-fill-3);color:var(--j-label);font:inherit;font-size:var(--j-fs-caption,12px);font-weight:600;cursor:pointer;line-height:1.15;overflow-wrap:anywhere}' +
    '.pl-r button[aria-pressed="false"]{background:var(--j-fill-3)!important;color:var(--j-label)}' +
    '.pl-r button[aria-pressed="true"]{color:#fff}' +
    '.pl-r button[data-s="4"][aria-pressed="true"]{background:var(--j-label-2);color:var(--j-bg,#fff)}' +
    '.pl-r button:disabled{opacity:.4;cursor:default}' +
    '.pl-q{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:6px 0 0;font-size:var(--j-fs-caption,12px);color:var(--j-label-2)}' +
    '.pl-q button{border:0;background:none;color:var(--j-tint);font:inherit;font-weight:600;min-height:32px;padding:0 4px;cursor:pointer}' +
    '.pl-wait{margin:0;font-size:var(--j-fs-footnote,13px);color:var(--j-label-2)}' +
    '.pl-mk{margin:16px 0 0}.pl-mk h3{margin:0 0 4px;font-size:var(--j-fs-subhead,15px);font-weight:700}' +
    '.pl-mk p{margin:0 0 6px;font-size:var(--j-fs-footnote,13px);color:var(--j-label-2)}' +
    '.pl-mr{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;border-top:.5px solid var(--j-separator,rgba(127,127,127,.25))}';
  function css() { if (doc.getElementById('pl-css')) return; var s = doc.createElement('style'); s.id = 'pl-css'; s.textContent = CSS; doc.head.appendChild(s); }

  var BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>', FWD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
  function open(o) {
    var UI = root.JawnaUI; if (!UI || !UI.sheet) return;
    css();
    var tx = o.tx || function (a, e) { return a; }, today = o.today, en = o.lang !== 'ar', names = o.names || FIVE;
    var loc = (en ? (o.lang && o.lang !== 'en' ? o.lang : 'en') : 'ar') + '-u-nu-latn-ca-gregory';
    var ST = [tx('لم تُسجَّل', 'Not marked'), tx('في وقتها', 'On time'), tx('جماعة', 'In congregation'), tx('متأخرة', 'Late'), tx('لم أصلِّها', 'Not prayed')];
    var SHORT = [ST[1], tx('جماعة', 'Group'), ST[3], tx('لم أصلِّ', 'Not prayed')];
    var first = addDays(today, -399), sel = today, td = kDate(today), ym = [td.getFullYear(), td.getMonth()], changed = false;
    function fmt(d, opt) { try { return new Intl.DateTimeFormat(loc, opt).format(d); } catch (e) { return key(d); } }
    var wrap = doc.createElement('div'); wrap.className = 'pl';
    var sh = UI.sheet({ title: tx('سجل الصلوات', 'Prayer log'), body: wrap, detents: ['large'], done: tx('تم', 'Done'), onClose: function () { root.removeEventListener('storage', onStore); if (o.onClose) o.onClose(); if (changed && o.onChange) o.onChange(); } });
    function canEdit(k, i) { return k < today ? k >= first : k === today ? !!(o.due && o.due[i]) : false; }
     
    function updateDay(day, editing) {
      if (day.today === today && day.due.join() === o.due.join()) return;
      var previous = today, target = sel;
      today = day.today; o.due = day.due;
      if (today !== previous) {
        first = addDays(today, -399); td = kDate(today);
        if (sel === previous || sel > today) sel = today;
        else if (sel < first) sel = first;
        var start = key(new Date(ym[0], ym[1], 1, 12)), end = key(new Date(ym[0], ym[1] + 1, 0, 12));
        if (end < first) { var oldest = kDate(first); ym = [oldest.getFullYear(), oldest.getMonth()]; }
        else if ((sel === today && previous >= start && previous <= end) || start > today) ym = [td.getFullYear(), td.getMonth()];
      }
      if (!editing || sel !== target) redraw();  
    }
     
    function redraw() {
      var active = doc.activeElement, selector;
      if (wrap.contains(active)) {
        var ds = active.dataset;
        if (ds.step) selector = '[data-p="' + active.parentNode.dataset.p + '"] [data-step="' + ds.step + '"]';
        else if (ds.v) selector = '[data-i="' + ds.i + '"][data-v="' + ds.v + '"]';
        else ['k', 'nav', 'all', 'q', 'uq'].some(function (key) {
          if (!ds[key]) return false;
          selector = '[data-' + key + '="' + ds[key] + '"]'; return true;
        });
      }
      draw();
      if (!selector) return;
      var next = wrap.querySelector(selector);
      if (!next || next.disabled) next = wrap.querySelector('.pl-d.is-sel') || wrap.querySelector('.pl-d:not(:disabled)');
      if (next) next.focus({ preventScroll: true });
    }
    function draw() {
      var l = logGet(), y = ym[0], mo = ym[1], start = new Date(y, mo, 1, 12), days = new Date(y, mo + 1, 0).getDate();
      var wkStart = en ? 0 : 6, lead = (start.getDay() - wkStart + 7) % 7;
      var c = [0, 0, 0, 0, 0, 0], h = '';
      for (var dd = 1; dd <= days; dd++) { var k0 = key(new Date(y, mo, dd, 12)); if (k0 > today || k0 < first) continue; marks(l, k0).forEach(function (v, i) { if (k0 === today && !(o.due && o.due[i])) return; c[v === 5 ? 4 : v]++; }); }
      var pr = c[1] + c[2] + c[3], all = pr + c[4] + c[0];
      h += '<div class="pl-nav"><button type="button" data-nav="-1" aria-label="' + tx('الشهر السابق', 'Previous month') + '"' + (key(new Date(y, mo, 0, 12)) < first ? ' disabled' : '') + '>' + BACK + '</button><b>' + fmt(start, { month: 'long', year: 'numeric' }) + '</b>' +
        '<button type="button" data-nav="1" aria-label="' + tx('الشهر التالي', 'Next month') + '"' + (y > td.getFullYear() || (y === td.getFullYear() && mo >= td.getMonth()) ? ' disabled' : '') + '>' + FWD + '</button></div>';
      var sum = [], nb = function (n) { return '<b>' + n + '</b>'; };  
      if (pr) sum.push(tx('صلّيت', 'Prayed') + ' ' + nb(pr)); if (c[2]) sum.push(ST[2] + ' ' + c[2]); if (c[3]) sum.push(ST[3] + ' ' + c[3]); if (c[4]) sum.push(ST[4] + ' ' + c[4]); if (c[0]) sum.push(ST[0] + ' ' + c[0]);
      h += '<p class="pl-sum">' + (all ? sum.join(' · ') : tx('لا أيام بعد في هذا الشهر', 'No days yet in this month')) + '</p>';
      h += '<div class="pl-wk" aria-hidden="true">';
      for (var w = 0; w < 7; w++) h += '<span>' + fmt(new Date(2026, 10, 1 + ((wkStart + w) % 7), 12), { weekday: 'narrow' }) + '</span>';  
      h += '</div><div class="pl-grid">';
      for (var b = 0; b < lead; b++) h += '<span></span>';
      for (var d = 1; d <= days; d++) {
        var dt = new Date(y, mo, d, 12), k = key(dt), m = marks(l, k), off = k > today || k < first;
        var lab = fmt(dt, { weekday: 'long', day: 'numeric', month: 'long' }) + ': ' + m.map(function (v, i) { return names[i] + ' ' + ST[v === 5 ? 4 : v]; }).join(', ');
        h += '<button type="button" class="pl-d' + (k === sel ? ' is-sel' : '') + (k === today ? ' is-today' : '') + '" data-k="' + k + '"' + (off ? ' disabled' : '') + ' aria-label="' + lab.replace(/"/g, '') + '"' + (k === sel ? ' aria-current="date"' : '') + '><span class="pl-n">' + d + '</span><span class="pl-m">' + m.map(function (v) { return '<i data-s="' + v + '"></i>'; }).join('') + '</span></button>';
      }
      h += '</div><div class="pl-key" aria-hidden="true"><span><i style="background:var(--j-c-green)"></i>' + ST[1] + '</span><span><i style="background:var(--j-teal,#0a8f80)"></i>' + ST[2] + '</span><span><i style="background:var(--j-gold)"></i>' + ST[3] + '</span><span><i style="background:var(--j-label-3)"></i>' + ST[4] + '</span></div>';
      h += dayBox(l) + makeup();
      wrap.innerHTML = h;
      if (UI.wire) UI.wire(wrap);
    }
    function dayBox(l) {
      var k = sel, m = marks(l, k), dt = kDate(k), anyEdit = false, h = '';
      FIVE.forEach(function (p, i) { if (canEdit(k, i)) anyEdit = true; });
      var allOn = m.every(function (v, i) { return v || !canEdit(k, i); }), some = m.some(function (v) { return v; });  
      h += '<div class="pl-day" id="pl-day"><div class="pl-dh"><b>' + (k === today ? tx('اليوم', 'Today') + ' · ' : k === addDays(today, -1) ? tx('أمس', 'Yesterday') + ' · ' : '') + fmt(dt, { weekday: 'long', day: 'numeric', month: 'long' }) + '</b>' +
        (anyEdit ? '<button type="button" class="pl-all" data-all="1"' + (allOn ? ' disabled' : '') + '>' + (some && !allOn ? tx('الباقي في وقته', 'Rest on time') : tx('كلها في وقتها', 'All on time')) + '</button>' : '') + '</div>';
      FIVE.forEach(function (p, i) {
        var v = m[i], ok = canEdit(k, i);
        h += '<div class="pl-p"><p class="pl-pn">' + names[i] + (ok ? '' : ' · ' + tx('لم يحن وقتها', 'Not yet time')) + '</p><div class="pl-r" role="group" aria-label="' + names[i] + '">';
        for (var s = 1; s <= 4; s++) { var on = v === s || (s === 4 && v === 5); h += '<button type="button" data-i="' + i + '" data-v="' + s + '" data-s="' + s + '" aria-pressed="' + on + '"' + (ok ? '' : ' disabled') + '>' + SHORT[s - 1] + '</button>'; }
        h += '</div>';
        if (v === 4) h += '<div class="pl-q"><span>' + tx('تريد قضاءها؟', 'Make it up later?') + '</span><button type="button" data-q="' + i + '"' + (ok ? '' : ' disabled') + '>' + tx('أضفها إلى القضاء', 'Add to make-up') + '</button></div>';
        if (v === 5) h += '<div class="pl-q"><span>' + tx('أُضيفت إلى القضاء', 'Added to make-up') + '</span><button type="button" data-uq="' + i + '"' + (ok ? '' : ' disabled') + '>' + tx('تراجع', 'Undo') + '</button></div>';
        h += '</div>';
      });
      return h + '</div>';
    }
    function makeup() {
      var q = qadaGet(), tot = FIVE.reduce(function (a, p) { return a + q[p]; }, 0);
      return '<div class="pl-mk"><h3>' + tx('صلوات القضاء', 'Make-up prayers') + ' · ' + tot + '</h3><p>' + tx('عدد الصلوات الفائتة التي تريد قضاءها. اضغط − بعد كل صلاة تقضيها.', 'Missed prayers to make up. Tap − after each one you make up.') + '</p>' +
        FIVE.map(function (p, i) { return '<div class="pl-mr"><span>' + names[i] + '</span><div class="j-stepper" data-p="' + p + '" data-min="0" data-max="99999" data-value="' + q[p] + '"><button data-step="-1"></button><output></output><button data-step="1"></button></div></div>'; }).join('') + '</div>';
    }
    function fullMark(k) { var m = marks(logGet(), k); if (m.every(prayed) && root.JawnaStreak && root.JawnaStreak.mark) root.JawnaStreak.mark('salah', kDate(k)); }
    function put(i, v) {
      var k = sel, cur = marks(logGet(), k)[i];
      if (!canEdit(k, i)) return;
      if (v === cur || (v === 4 && cur === 5)) v = 0;  
      if (!setMark(k, i, v)) return;
      if (cur === 5) qadaAdd(FIVE[i], -1);  
      changed = true; fullMark(k);
      if (prayed(v) && UI.haptic) UI.haptic();
    }
    wrap.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('button') : null; if (!t || t.disabled || !wrap.contains(t)) return;
      var ds = t.dataset;
      if (ds.nav) { var n = new Date(ym[0], ym[1] + (+ds.nav), 1); ym = [n.getFullYear(), n.getMonth()]; draw(); return; }
      if (ds.k) {
         
        var prev = wrap.querySelector('.pl-d.is-sel');
        if (prev) { prev.classList.remove('is-sel'); prev.removeAttribute('aria-current'); }
        sel = ds.k;
        t.classList.add('is-sel'); t.setAttribute('aria-current', 'date');
        wrap.querySelector('#pl-day').outerHTML = dayBox(logGet());
        return;
      }
       
      if (o.currentDay && (ds.v || ds.all || ds.q || ds.uq)) {
        var day = o.currentDay(), target = sel, shown = sel === today ? o.due : null;
        if (!day) return;
        updateDay(day, true);
        if (sel !== target) return;
      }
      if (ds.all) { FIVE.forEach(function (p, i) { if (!canEdit(sel, i) || (shown && !shown[i]) || marks(logGet(), sel)[i]) return; setMark(sel, i, 1); });   changed = true; fullMark(sel); if (UI.haptic) UI.haptic(); draw(); return; }
      if (ds.v) { put(+ds.i, +ds.v); draw(); return; }
      if (ds.q) { var qi = +ds.q; if (marks(logGet(), sel)[qi] === 4 && canEdit(sel, qi) && setMark(sel, qi, 5)) { qadaAdd(FIVE[qi], 1); changed = true; } draw(); return; }
      if (ds.uq) { var ui = +ds.uq; if (marks(logGet(), sel)[ui] === 5 && canEdit(sel, ui) && setMark(sel, ui, 4)) { qadaAdd(FIVE[ui], -1); changed = true; } draw(); return; }
    });
    wrap.addEventListener('change', function (e) {
      var t = e.target.closest ? e.target.closest('.j-stepper') : null; if (!t || !t.dataset.p) return;
      var q = qadaGet(); q[t.dataset.p] = Math.max(0, Math.min(99999, +(e.detail && e.detail.value) || 0)); save(QADA, q); changed = true;
      var h3 = wrap.querySelector('.pl-mk h3'); if (h3) h3.textContent = tx('صلوات القضاء', 'Make-up prayers') + ' · ' + FIVE.reduce(function (a, p) { return a + q[p]; }, 0);
    });
    sh.updateDay = updateDay;
    function onStore(e) { if (e.key === LOG || e.key === QADA || !e.key) redraw(); }
    root.addEventListener('storage', onStore);
    draw();
    return sh;
  }
  root.FawzPrayerLog = { open: open, marks: marks, get: logGet };
})(window);
