 
 
 
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var S = window.JawnaSettings, M = window.JawnaQuranMeta;
   
  function pclock(d, city) {
    if (!d || isNaN(d) || !S.place) return S.clock(d);
    var p = city || S.place(), tz = p && p.tz, dz = '';
    if (S.hasTableClock && S.hasTableClock(d)) return S.clock(d);
     
     
    if (!tz) return city && !city.auto && city.id !== 'here' ? '' : S.clock(d);
    try { dz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) {}
    if (tz === dz || (!dz && !city)) return S.clock(d);
    try {
      var o = {};
      new Intl.DateTimeFormat('en-US', {hourCycle:'h23', hour:'2-digit', minute:'2-digit', timeZone:tz})
        .formatToParts(d).forEach(function (x) { o[x.type] = x.value; });
      return S.clock(new Date(2020, 0, 1, +o.hour % 24, +o.minute));
    } catch (_) { return city ? '' : S.clock(d); }
  }
  var SPRITE = (function () { try { var u = document.querySelector('link[rel=preload][href*="/islam/ui/icons.svg?v="],use[href*="/islam/ui/icons.svg?v="]'), h = u && u.getAttribute('href'); if (h) return h.split('#')[0] + '#i-'; } catch (e) {} return '/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-'; })();  
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function readJSON(k, fb) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch (e) { return fb; } }
  function getJSON(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function ic(name, cls) { return '<svg class="ji' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="' + SPRITE + name + '"/></svg>'; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

   
  function greeting(h) { return h >= 4 && h < 12 ? 'صباح الخير' : h >= 12 && h < 17 ? 'طاب يومك' : h >= 17 && h < 22 ? 'مساء الخير' : 'ليلة طيبة'; }
   
  var OCC = {101:'رأس السنة الهجرية',109:'تاسوعاء',110:'عاشوراء',1001:'عيد الفطر',1208:'يوم التروية',1209:'يوم عرفة',1210:'عيد الأضحى',1211:'أيام التشريق',1212:'أيام التشريق',1213:'أيام التشريق'};
  function occasion(now, host, cls) {
    var o = ''; try { var h = window.JawnaSettings.hijriParts(now); o = OCC[h.m * 100 + h.d] || ''; } catch (e) {}
    var el = host.querySelector('.' + cls);
    if (!o) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('span'); el.className = cls; host.appendChild(el); }
    if (el.dataset.o !== o) { el.dataset.o = o; el.textContent = ''; var sp = document.createElement('span'); sp.setAttribute('aria-hidden', 'true'); sp.textContent = ' · '; var tx = document.createElement('span'); tx.textContent = o; el.appendChild(sp); el.appendChild(tx); }
  }
  var vw = window.innerWidth; window.addEventListener('resize', function () { vw = window.innerWidth; });  
  function drawDates(now) {
    $('greet').textContent = greeting(now.getHours());
    var sh = gregShort || vw < 430;   try { $('greg').textContent = new Intl.DateTimeFormat('ar-u-nu-arab', { weekday: sh ? 'short' : 'long', day: 'numeric', month: sh ? 'short' : 'long', year: 'numeric' }).format(now);   } catch (e) { $('greg').textContent = now.toDateString(); }
    try { $('hijri').textContent = window.JawnaSettings.hijri(now,{locale:'ar-SA-u-ca-islamic-umalqura-nu-arab'}); } catch (e) { $('hijri').parentNode.hidden = true; }
    try { occasion(now, $('hijri'), 'h-occ'); } catch (e) {}
    var morning = now.getHours() >= 3 && now.getHours() < 15;
    $('q-adhkar').href = '/islam/adhkar/#' + (morning ? 'q-morning' : 'q-evening');
    $('q-adhkar-t').textContent = morning ? 'أذكار الصباح' : 'أذكار المساء';
    $('q-adhkar-ic').setAttribute('href', SPRITE + (morning ? 'sun' : 'moon'));
  }

   
  var ORDER = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  var NAMES = { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
  var day = null;  
  function dayKey(d) { return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); }
  function compute(now) {
    if (!window.adhan || !S) return null;
    var pl = S.place(), civil = S.prayerToday(now, pl), k = dayKey(civil);
    if (day && day.key === k) return day;
    var t = S.prayerTimes(window.adhan, pl, civil);
    var tm = S.prayerTimes(window.adhan, pl, new Date(civil.getFullYear(), civil.getMonth(), civil.getDate() + 1));
    var y = S.prayerTimes(window.adhan, pl, new Date(civil.getFullYear(), civil.getMonth(), civil.getDate() - 1));
    day = { key: k, civil: civil, t: t, tomorrowFajr: tm.fajr, yesterdayIsha: y.isha, y: y, place: pl, iqc: IQ ? IQ.conf(pl) : null };  
    $('place').textContent = (S.placeHint && S.placeHint()) || (S.placeLabel ? S.placeLabel(pl) : (pl.isDefault ? 'قرب العين (تقريبي)' : (pl.name || 'موقعك')));    
    drawArcBase();
    return day;
  }
  function state(now) {
    var d = compute(now); if (!d) return null;
    if (d.y.isha > now) {  
      var ly = ORDER.map(function (p) { return { p: p, at: d.y[p] }; }), rn = { next: ly[4], prev: ly[3], idx: 4, list: ly };
      rn.iq = IQ ? IQ.phase('maghrib', d.y.maghrib, now, d.iqc) : null; return rn;
    }
    var list = ORDER.map(function (p) { var j = IQ && p === 'dhuhr' ? IQ.jumuaAt(d.t[p], d.iqc) : null; return j && j > d.t[p] ? { p: p, at: j, adhan: d.t[p], jumua: true } : { p: p, at: d.t[p] }; });  
    var r = null;
    for (var i = 0; i < list.length; i++) if (list[i].at > now) { r = { next: list[i], prev: i ? list[i - 1] : { p: 'isha', at: d.yesterdayIsha }, idx: i, list: list }; break; }
    if (!r) r = { next: { p: 'fajr', at: d.tomorrowFajr, tomorrow: true }, prev: list[4], idx: 5, list: list };
    r.iq = IQ ? IQ.phase(r.prev.p, r.prev.adhan || r.prev.at, now, d.iqc) : null;
    return r;
  }

   
   
  var W = 340, H = 86, BASE = 62, AMP = 50, XS = [0.1, 0.3, 0.5, 0.7, 0.9];
  var rtl = document.documentElement.dir === 'rtl';
  function xAt(f) { var x = f * W; return rtl ? W - x : x; }
   
  var G = [[0, -0.14], [0.1, 0], [0.3, 0.5], [0.5, 0.74], [0.7, 1], [0.9, 1.12], [1, 1.2]];
  function g(f) { for (var i = 1; i < G.length; i++) if (f <= G[i][0]) { var a = G[i - 1], b = G[i]; return a[1] + (b[1] - a[1]) * (f - a[0]) / (b[0] - a[0]); } return G[G.length - 1][1]; }
  function yAt(f) { var v = Math.sin(Math.PI * g(Math.max(0, Math.min(1, f)))); return BASE - (v > 0 ? AMP : AMP * 0.45) * v; }
  function pathFor(f0, f1) {
    var pts = []; for (var i = 0; i <= 40; i++) { var f = f0 + (f1 - f0) * i / 40; pts.push((i ? 'L' : 'M') + xAt(f).toFixed(1) + ' ' + yAt(f).toFixed(1)); }
    return pts.join('');
  }
  function drawArcBase() {
    var svg = $('arc');
    svg.innerHTML = '<defs><linearGradient id="arcGrad" x1="' + (rtl ? 1 : 0) + '" x2="' + (rtl ? 0 : 1) + '" y1="0" y2="0"><stop offset="0" stop-color="#d9b25f" stop-opacity=".35"/><stop offset="1" stop-color="#ffe39a"/></linearGradient>' +
      '<radialGradient id="sunGlow"><stop offset="0" stop-color="#ffe39a" stop-opacity=".55"/><stop offset="1" stop-color="#ffe39a" stop-opacity="0"/></radialGradient></defs>' +
      '<line class="horizon" x1="0" x2="' + W + '" y1="' + BASE + '" y2="' + BASE + '"/>' +
      '<path class="base" d="' + pathFor(0, 1) + '"/><path class="done" id="arc-done" d=""/>' +
      XS.map(function (f, i) { return '<circle class="tick" id="tick-' + i + '" cx="' + xAt(f).toFixed(1) + '" cy="' + yAt(f).toFixed(1) + '" r="4"/>'; }).join('') +
      '<circle class="sun-glow" id="sun-glow" r="16" cx="-50" cy="-50"/><circle class="sun" id="sun" r="5.5" cx="-50" cy="-50"/>';
  }
  function sunFraction(st, now) {
    var L = st.list;
    if (st.idx === 0) {  
      var a = st.prev.at, b = L[0].at, k = (now - a) / Math.max(1, b - a);
      return XS[0] * Math.max(0, Math.min(1, k));
    }
    if (st.idx === 5) { var a2 = L[4].at, b2 = st.next.at, k2 = (now - a2) / Math.max(1, b2 - a2); return XS[4] + (1 - XS[4]) * Math.max(0, Math.min(1, k2)); }
    var i = st.idx - 1, f0 = XS[i], f1 = XS[i + 1], kk = (now - L[i].at) / Math.max(1, L[i + 1].at - L[i].at);
    return f0 + (f1 - f0) * Math.max(0, Math.min(1, kk));
  }
   
   
  var LOG = 'jawna.prayer.log', shownPrayer = '', pressedPrayer = null;
  var OWNER = 'fawz.sync.activeMember', logOwner = '', signed = window.JawnaXSync ? window.JawnaXSync.status().signedIn : null;
  function prayerCheck(civil, times, now) {
    try {
       
      var owner = localStorage.getItem(OWNER);
      if (owner && !logOwner) logOwner = owner;
      if (localStorage.getItem('fawz.sync.restoreMember') || (logOwner && (owner !== logOwner ||
          (signed !== true && !(signed == null && !navigator.onLine && readJSON('fawz.acct.v1', {}).in))))) {
        return { id: '', count: null };
      }
      var key = window.JawnaStreak.dayKey(civil), index = -1;
      ORDER.forEach(function (p, i) { if (times[p] && times[p] <= now) index = i; });
      var log = JSON.parse(localStorage.getItem(LOG) || '{}');
      if (!log || typeof log !== 'object' || Array.isArray(log)) return null;
      var marks = log[key] == null ? '00000' : log[key];
      if (typeof marks !== 'string' || !/^[0-5]{5}$/.test(marks)) return null;
       
      var legacy = localStorage.getItem('jawna.prayer.salahMig') !== '1' && readJSON('jawna.adhkar.salah.v1', null);
      var bits = legacy && legacy.d && legacy.d[key], count = 0;
      for (var i = 0; i < 5; i++) {
        if (/[123]/.test(marks[i]) || (marks[i] === '0' && (bits & (1 << i)))) count++;
      }
      var editable = !bits && index >= 0 && +marks[index] <= 1;
      return { key: key, log: log, marks: marks, index: index, count: count,
        id: editable ? (owner || '') + ':' + key + ':' + index + ':' + marks[index] : '' };
    } catch (_) { return null; }
  }
  function rememberPrayer() { pressedPrayer = shownPrayer; }
  function togglePrayer() {
     
    var pressed = pressedPrayer;
    pressedPrayer = null;
    if (pressed !== null && pressed !== shownPrayer) return;
     
    var now = new Date(), pl = S.place(), civil = S.prayerToday(now, pl);
    var check = prayerCheck(civil, S.prayerTimes(window.adhan, pl, civil), now);
    if (!check || !check.id || check.id !== shownPrayer) { placeRedraw(); return; }
    var i = check.index, marks = check.marks.split(''), log = check.log;
    marks[i] = marks[i] === '1' ? '0' : '1';
    var value = marks.join('');
    if (value === '00000') delete log[check.key]; else log[check.key] = value;
     
    var keys = Object.keys(log);
    if (keys.length > 400) keys.sort().slice(0, -400).forEach(function (k) { delete log[k]; });
    if (window.FawzSave(LOG, JSON.stringify(log)) && check.count === 4 && marks[i] === '1') {
      window.JawnaStreak.mark('salah');
    }
    drawPrayerCheck(now);
  }
  function drawPrayerCheck(now) {
    var row = $('home-salah'), check = day && prayerCheck(day.civil, day.t, now);
    shownPrayer = check ? check.id : '';
    if (!check) { if (row) row.hidden = true; return; }
    if (!row) {
      row = document.createElement('div'); row.id = 'home-salah'; row.setAttribute('data-no-i18n', '');
      row.innerHTML = '<button type="button">' + ic('check') + '<span></span></button>' +
        '<a href="/islam/today/"><span></span><bdi dir="ltr" aria-live="polite"></bdi></a>';
      row.firstChild.addEventListener('pointerdown', rememberPrayer);
      row.firstChild.addEventListener('keydown', rememberPrayer);
      row.firstChild.addEventListener('click', togglePrayer);
      $('times').insertAdjacentElement('afterend', row);
    }
    row.hidden = false;
    var lang = S.lang(), translated = lang !== 'ar' && lang !== 'en';
     
    if (translated && !S.i18nOk()) { row.style.visibility = 'hidden'; return; }
    if (row.style.visibility) row.style.visibility = '';
    var button = row.firstChild, link = row.lastChild, score = check.count == null ? '' : check.count + '/5';
    button.hidden = !shownPrayer;
    if (shownPrayer) {
      var p = ORDER[check.index], name = pn(p, day.t[p]);
      if (translated) name = S.t(name);
      var label = lang === 'ar' ? 'صلّيت ' + name : lang === 'en' ? 'I prayed ' + name : name;
      var pressed = check.marks[check.index] === '1' ? 'true' : 'false';
      if (button.lastChild.textContent !== label) button.lastChild.textContent = label;
      if (button.getAttribute('aria-pressed') !== pressed) button.setAttribute('aria-pressed', pressed);
    }
    var title = tx('متابعة الصلاة', 'Prayer log');
    if (link.firstChild.textContent !== title) link.firstChild.textContent = title;
    if (link.lastChild.textContent !== score) link.lastChild.textContent = score;
  }
  window.addEventListener('storage', function (e) {
    if (!e.key || e.key === 'jawna-alarm-place') placeRedraw();
    else if (e.key === 'fawz.acct.v1' && !readJSON(e.key, {}).in) { signed = false; drawPrayerCheck(new Date()); }
    else if (e.key === LOG || e.key === OWNER || e.key === 'fawz.sync.restoreMember' ||
             e.key === 'jawna.prayer.salahMig' || e.key === 'jawna.adhkar.salah.v1') drawPrayerCheck(new Date());
  });
  window.addEventListener('jawna-xsync-status', function (e) {
    if (!e.detail || signed === e.detail.signedIn) return;
    signed = e.detail.signedIn;
    drawPrayerCheck(new Date());
  });
  ['jawna-xsync-change', 'jawna:i18n-ready', 'pageshow', 'online', 'offline'].forEach(function (e) {
    window.addEventListener(e, function () { drawPrayerCheck(new Date()); });
  });

   
   
  function drawSunrise(now) {
    var t = day && day.t, el = $('home-sunrise');
     
    var morning = t && t.sunrise && t.sunrise < t.dhuhr && now < t.dhuhr;
    if (morning && day.sunriseClock == null) day.sunriseClock = pclock(t.sunrise, day.place);
    if (!morning || !day.sunriseClock) {
      if (el) { el.parentNode.classList.remove('has-sunrise'); el.remove(); }
      return;
    }
    var lang = S.lang(), translated = lang !== 'ar' && lang !== 'en';
    if (translated && (!S.i18nOk() || !S.known(NAMES.sunrise))) return;
    if (!el) {
      el = document.createElement('span'); el.id = 'home-sunrise';
      el.innerHTML = '<span>' + ic('sunrise') + '<span></span></span> <bdi dir="auto"></bdi>';
      $('place').parentNode.insertAdjacentElement('afterend', el);
      el.parentNode.classList.add('has-sunrise');
    }
    var label = PEN9 ? PEN9.sunrise : S.t(NAMES.sunrise), clock = day.sunriseClock;
    if (translated) clock = S.t(clock);
    if (el.firstChild.lastChild.textContent !== label) el.firstChild.lastChild.textContent = label;
    if (el.lastChild.textContent !== clock) el.lastChild.textContent = clock;
  }
  window.addEventListener('jawna:i18n-ready', function () { drawSunrise(new Date()); });

  function drawTimes(st) {
    var ol = $('times'); ol.textContent = '';
    st.list.forEach(function (it, i) {
      var li = document.createElement('li');
       
      var nt = i === 0 && st.idx >= st.list.length && st.next && st.next.p === 'fajr' && st.next.tomorrow ? st.next : null;
      if (i === st.idx || nt) li.className = 'is-next'; else if (i < st.idx) li.className = 'past';
      li.innerHTML = '<b></b><bdi dir="ltr"></bdi>';
      li.firstChild.textContent = pn(it.p, it.adhan || it.at);
      li.lastChild.textContent = pclock(nt ? (nt.adhan || nt.at) : (it.adhan || it.at)).replace(/ (AM|PM)$/, '');
       
      var tp = document.createElement('a'); tp.className = 'hero__tap'; tp.href = '/islam/prayer/#' + it.p; tp.setAttribute('aria-label', li.textContent); li.appendChild(tp);
      ol.appendChild(li);
      var t = $('tick-' + i); if (t) t.setAttribute('class', 'tick' + (i < st.idx ? ' past' : i === st.idx ? ' next' : ''));
    });
  }
  var lastIdx = -1, lastMinute = -1;
  function inWords(name, h, m) {
    if (S.lang && S.lang() === 'en') return S.t(name) + ' in ' + (h ? h + ' h' + (m ? ' ' : '') : '') + (m || !h ? m + ' min' : '');
    var GEN = !!(S.lang && S.lang() === 'ar');
    function hw(n) { return n === 1 ? 'ساعة' : n === 2 ? (GEN ? 'ساعتين' : 'ساعتان')   : ar(n) + (n <= 10 ? ' ساعات' : ' ساعة'); }
    function mw(n) { return n === 1 ? 'دقيقة' : n === 2 ? (GEN ? 'دقيقتين' : 'دقيقتان') : ar(n) + (n <= 10 ? ' دقائق' : ' دقيقة'); }
    return 'صلاة ' + name + ' بعد ' + (h ? hw(h) + (m ? ' و' : '') : '') + (m || !h ? mw(m) : '');
  }
    function placeRedraw() { day = null; lastIdx = -1; lastMinute = -1; tick(); }
  if (S && S.askPlaceOnce) S.askPlaceOnce(placeRedraw); window.addEventListener('jawna-place-hint', placeRedraw);
  (function () { var pe = document.querySelector('.hero__place'); if (!pe || !S || !S.tapPlace) return;
    pe.setAttribute('role', 'button'); pe.setAttribute('tabindex', '0'); pe.setAttribute('aria-label', 'تغيير الموقع');
    var go = function (e) { e.preventDefault(); e.stopPropagation(); S.tapPlace(placeRedraw); };  
    pe.addEventListener('click', go); pe.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') go(e); });
  })();  
  function homeQibla(){
    var bar=document.querySelector('#hero .hero__top'),tabs=window.JawnaTabs;
    if(!bar||!tabs||!tabs.menuItems||document.getElementById('home-qibla'))return;
    var item=tabs.menuItems('more').find(function(x){return x.id==='qibla';});
    if(!item)return;
    var a=document.createElement('a');
    a.id='home-qibla';a.href=item.href;a.className='hero__place';a.textContent=item.label;
    a.style.cssText='margin-inline-start:auto;min-height:44px;padding-inline:14px;text-decoration:none';
    bar.appendChild(a);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',homeQibla,{once:true});else homeQibla();
   
  var IQ = S && S.iqama, lastIq = '', heroEl = $('hero'), cl = document.querySelector('.hero__count-label'), cl0 = null, eb0 = null;
  var PEN9 = S && S.lang && S.lang() === 'en' ? { fajr: 'Fajr', sunrise: 'Sunrise', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' } : null;  
  function pn(p, at) { return (IQ && IQ.name(p, at)) || (PEN9 ? PEN9[p] : NAMES[p]); }
  function iqLine() {
    var e = $('next-iq'); if (e) return e;
    e = document.createElement('p'); e.className = 'j-iq'; e.id = 'next-iq'; e.hidden = true;
    var a = document.querySelector('.hero__at'); a.parentNode.insertBefore(e, a.nextSibling); return e;
  }
  function homeIq(st, now) {
    if (!IQ || !cl || !heroEl) return;
    if (cl0 == null) { cl0 = ''; }  
    var T = IQ.T, iq = st.iq, n = st.next, line = iqLine();
    heroEl.classList.toggle('is-iqama', !!iq); heroEl.classList.toggle('is-jumua', !iq && !!n.jumua);
    if (iq) {
      $('next-name').innerHTML = '<span></span>'; $('next-name').lastChild.textContent = pn(iq.p, iq.adhan);
      $('next-time').textContent = T('الإقامة ', 'Iqama ') + pclock(iq.at);
      cl.textContent = T('الإقامة بعد', 'Iqama in');
      line.textContent = T('الأذان ', 'Adhan ') + pclock(iq.adhan); line.hidden = false;
      var mi = Math.max(1, Math.round((iq.at - now) / 60000));
      $('hero-in').textContent = T('الإقامة بعد ', 'Iqama in ') + mi + T(' د', ' min');
      return;
    }
    $('next-name').lastChild.textContent = pn(n.p, n.adhan || n.at);
    cl.textContent = n.jumua ? T('خطبة الجمعة بعد', 'Jumuah khutbah in') : cl0;
    if (n.jumua) {
      $('next-time').textContent = T('الخطبة ', 'Khutbah ') + pclock(n.at);
      line.textContent = T('الأذان ', 'Adhan ') + pclock(n.adhan); line.hidden = false;
      return;
    }
    var a = IQ.at(n.p, n.at, day && day.iqc);
    line.hidden = !a; if (a) line.textContent = T('الإقامة ', 'Iqama ') + pclock(a);
     
    try { if (S.hijriParts && (n.p === 'maghrib' || n.p === 'fajr') && S.hijriParts(n.p === 'fajr' ? n.at : now).m === 9) cl.textContent = n.p === 'maghrib' ? T('الإفطار بعد', 'Iftar in') : T('ينتهي السحور بعد', 'Suhoor ends in'); } catch (e) {}
  }
   
  var fcLen = -1;
  function fitCount() {
    var c = $('countdown'), b = c && c.parentNode; if (!b) return;
    c.style.removeProperty('font-size');
    var room = b.clientWidth; if (!(room > 0)) return;
    for (var i = 0; i < 6; i++) {  
      var w = Math.max(c.getBoundingClientRect().width, c.scrollWidth);
      if (w <= room) break;
      c.style.setProperty('font-size', Math.max(12, parseFloat(getComputedStyle(c).fontSize) * room / w * 0.96).toFixed(1) + 'px', 'important');
    }
  }
  window.addEventListener('resize', function () { fitCount(); });
  function tick() {
    var now = new Date(), st = state(now);
    if (!st) return;
    var ms = Math.max(0, st.next.at - now), s = Math.floor(ms / 1000);
    $('countdown').textContent = st.iq ? IQ.left(st.iq.at - now) : pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60); if ($('countdown').textContent.length !== fcLen || now.getMinutes() !== lastMinute) { fcLen = $('countdown').textContent.length; fitCount(); }    
    var iqKey = st.iq ? st.iq.p : '';  
    if (st.idx !== lastIdx || now.getMinutes() !== lastMinute || iqKey !== lastIq) {
      lastIdx = st.idx; lastMinute = now.getMinutes(); lastIq = iqKey;
      $('next-name').innerHTML = '<span></span>';  
      $('next-name').lastChild.textContent = PEN9 ? PEN9[st.next.p] : NAMES[st.next.p];
      $('next-time').textContent = pclock(st.next.at) + (st.next.tomorrow ? ' · غدًا' : '');
      var mins = Math.max(1, Math.round(ms / 60000)), h = Math.floor(mins / 60), m = mins % 60;
       
      var hat = st.next.adhan || st.next.at, hen = PEN9 || (S.lang && S.lang() === 'en');
      $('hero-in').textContent = inWords(hen ? pn(st.next.p, hat) : ((st.next.p === 'dhuhr' && IQ && IQ.isFriday && IQ.isFriday(hat)) ? 'الجمعة' : NAMES[st.next.p]), h, m);
      homeIq(st, now);
       
      try { var rc = document.querySelector('#ramadan-home .j-row__sub'); if (rc && IQ) { var mg = st.list.filter(function (x) { return x.p === 'maghrib'; })[0], nx = st.next;
        if (rc.dataset.base == null) rc.dataset.base = rc.textContent;
        rc.textContent = nx.p === 'fajr' && (!S.hijriParts || S.hijriParts(nx.at).m === 9) ? IQ.T('ينتهي السحور ', 'Suhoor ends ') + pclock(nx.adhan || nx.at) : mg && now < mg.at ? IQ.T('الإفطار ', 'Iftar ') + pclock(mg.adhan || mg.at) : rc.dataset.base; } } catch (e) {}
      drawSunrise(now);
      drawTimes(st);
      drawPrayerCheck(now);
      drawDates(now);
      drawNow(st, now);
      var f = sunFraction(st, now), x = xAt(f), y = yAt(f);
      $('sun').setAttribute('cx', x.toFixed(1)); $('sun').setAttribute('cy', y.toFixed(1));
      $('sun-glow').setAttribute('cx', x.toFixed(1)); $('sun-glow').setAttribute('cy', y.toFixed(1));
      $('arc-done').setAttribute('d', pathFor(0, f));
      var night = st.idx === 0 || st.idx === 5;
      $('sun').style.fill = night ? '#e8eefc' : ''; $('sun-glow').style.opacity = night ? '.4' : '';
    }
  }

   
  function drawRead() {
    if (!M) return;
    var last = readJSON('jawna.quran.lastRead', null), pos = last && M.parseKey(last.key);
    if (!pos) { var s = parseInt(localStorage.getItem('jawna.quran.surah'), 10); if (s >= 1 && s <= 114) pos = { s: s, a: 1 }; }
    if (!pos) { $('read-pct').parentNode.hidden = true; $('read-title').textContent = 'سورة الفاتحة'; return; }
    $('read-pct').parentNode.hidden = false;
    $('read').href = '/islam/quran/#' + pos.s + ':' + pos.a;
    $('read-eyebrow').textContent = 'تابع القراءة';
    $('read-title').textContent = 'سورة ' + M.names[pos.s - 1] + ' · الآية ' + ar(pos.a);
    var p = M.index(pos.s, pos.a) / M.total;
    $('read-bar').style.setProperty('--p', p.toFixed(4));
    $('read-pct').textContent = ar(Math.max(1, Math.round(p * 100))) + '٪ من المصحف';
  }

  function showSavedVerse() {
    var tile=document.querySelector('#fz-menu [data-menu="quran"]'),last=readJSON('jawna.quran.lastRead',null);
    var pos=last&&M&&M.parseKey(last.key);
    if(!tile||!pos)return;
    var key=pos.s+':'+pos.a, badge=tile.querySelector('.fz-saved-verse');
    if(!badge){
      badge=document.createElement('small');badge.className='fz-saved-verse';badge.setAttribute('aria-hidden','true');
      badge.innerHTML=ic('bookmark')+'<bdi dir="ltr"></bdi>';tile.appendChild(badge);
    }
    badge.querySelector('bdi').textContent=key;
    var label=tile.getAttribute('aria-label')||'';
    if(label&&label.indexOf(' · ')===-1)tile.dataset.readerLabel=label;
    if(tile.dataset.readerLabel)tile.setAttribute('aria-label',tile.dataset.readerLabel+' · '+key);
  }
  window.addEventListener('pageshow',showSavedVerse);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)showSavedVerse();});
   
  var WEEK = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
  function drawStreak() {
    var J = window.JawnaStreak; if (!J) return;
    var st = J.get(), n = st.current, done = st.today.length > 0;
    $('streak-n').textContent = n ? ar(n) : '';
    $('streak-unit').textContent = n === 0 ? 'سلسلتك اليومية' : n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : n <= 10 ? 'أيام متتالية' : 'يومًا متتاليًا';
    $('flame').classList.toggle('lit', done);
    $('streak-hint').textContent = done ? (n > 1 ? 'أحسنت، سلسلتك مستمرة. أفضل سلسلة: ' + ar(st.best) : 'بداية مباركة. عُد غدًا لتستمر.') : n > 0 ? 'أنجز عملًا واحدًا اليوم حتى لا تنقطع سلسلتك.' : 'ابدأ سلسلتك اليوم بقراءة آية اليوم.';
    var ol = $('week'); ol.textContent = '';
    var base = new Date();
    for (var i = 6; i >= 0; i--) {
      var d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - i, 12);
      var k = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()), on = st.days[k] && st.days[k].length;
      var li = document.createElement('li'); li.className = (on ? 'on' : '') + (i === 0 ? ' today' : '');
      li.innerHTML = '<i>' + ic('check') + '</i><span></span>';
      li.lastChild.textContent = i === 0 ? 'اليوم' : WEEK[d.getDay()];
      li.setAttribute('aria-label', new Intl.DateTimeFormat('ar', { weekday: 'long' }).format(d) + (on ? ': تم' : ': لم يتم'));
      ol.appendChild(li);
    }
  }

   
  

  var NOW_KEY = 'jawna.home.now', nowKey = null, MIN = 60000;
  function tx(a, e) { var l = S && S.lang ? S.lang() : 'ar'; if (l === 'ar') return a; if (l === 'en') return e; try { if (S.i18nOk && S.i18nOk() && S.t) { var o = S.t(a); if (o && o !== a) return o; } } catch (_) {} return e; }
  function adhkarRead(tag, now) {  
    var p = readJSON('jawna.adhkar.progress', null), n = 0, re = new RegExp('^c\\d+' + tag + ':'), c;
    if (!p || !p.c || p.day !== now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate()) return '';
    for (c in p.c) if (re.test(c) && p.c[c] > 0) n++;
    return n ? tx('\u0642\u0631\u0623\u062a {n} \u062d\u062a\u0649 \u0627\u0644\u0622\u0646', '{n} read so far').replace('{n}', n) : '';
  }
  function quranNow() {
    var K = window.JawnaKhatma, t = null, last = readJSON('jawna.quran.lastRead', null), pos = last && M && M.parseKey(last.key);
    try { if (K) { K.advance(); t = K.today(); } } catch (e) { t = null; }
    var WIRD = tx('\u0648\u0631\u062f \u0627\u0644\u064a\u0648\u0645', 'Today\u2019s part');  
    if (t && t.finished) return { ic: 'quran', t: tx('\u062e\u062a\u0645 \u0627\u0644\u0642\u0631\u0622\u0646', 'Finish the Quran'), s: tx('\u0623\u062a\u0645\u0645\u062a \u0627\u0644\u062e\u062a\u0645\u0629\u060c \u0627\u0628\u062f\u0623 \u0645\u0646 \u062c\u062f\u064a\u062f', 'Khatma finished \u00b7 start again'), href: '/islam/quran/?khatma=1' };
    if (t && t.doneToday) return { ic: 'check-circle', t: tx('\u062a\u0645\u0651 \u0648\u0631\u062f \u0627\u0644\u064a\u0648\u0645', "Today's part is done"), href: '/islam/today/', p: 1 };
    if (t) return { ic: 'quran', t: WIRD, s: tx('\u0627\u0644\u0635\u0641\u062d\u0627\u062a {a}\u2013{b} \u00b7 \u0628\u0642\u064a {n}', 'Pages {a}\u2013{b} \u00b7 {n} left').replace('{a}', t.fromPage).replace('{b}', t.toPage).replace('{n}', t.left), href: t.link, p: t.perDay ? Math.min(1, t.readToday / t.perDay) : 0 };
    if (pos && last.key !== '1:1') { var nm = '\u0633\u0648\u0631\u0629 ' + M.names[pos.s - 1]; return { ic: 'quran', t: tx('\u062a\u0627\u0628\u0639 \u0627\u0644\u0642\u0631\u0627\u0621\u0629', 'Continue reading'), s: (S && S.t ? S.t(nm) : nm) + ' \u00b7 ' + pos.a, href: '/islam/quran/#' + last.key }; }
    return { ic: 'quran', t: tx('\u062e\u062a\u0645 \u0627\u0644\u0642\u0631\u0622\u0646', 'Finish the Quran'), s: tx('\u0627\u062e\u062a\u0645 \u0641\u064a 30 \u064a\u0648\u0645\u064b\u0627 \u00b7 21 \u0635\u0641\u062d\u0629 \u064a\u0648\u0645\u064a\u064b\u0627', 'Finish in 30 days \u00b7 21 pages a day'), href: '/islam/quran/?khatma=1' };
  }
  function alertChosen() {  
    try { var ls = localStorage, snd = readJSON('jawna-adhan-sound', null) || {}, ao = readJSON('jawna.adhan.options', null); if (ls.getItem('jawna.prayer.alertAsked') || ls.getItem('jawna-adhan') != null || (ao && typeof ao === 'object')) return true; return ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].some(function (p) { return /^(adhan|beeps|note)$/.test(snd[p] || ''); }); } catch (e) { return true; }
  }
  function pickNow(st, now) {
    if (!st) return quranNow();
    var done = [], mem = readJSON(NOW_KEY, null) || {}, pv = st.prev, adhan = +(pv.adhan || pv.at), id = pv.p + adhan, iq = null, from;
    try { done = window.JawnaStreak.get().today || []; } catch (e) {}
    function todo(k) { return done.indexOf(k) < 0; }
    try { iq = !pv.jumua && IQ && IQ.at ? IQ.at(pv.p, new Date(adhan), day && day.iqc) : null; } catch (e) {}
    var dk = now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate(), aq = mem.aq || { n: 0 };
    if (!alertChosen() && (aq.d === dk || aq.n < 3)) return { ic: 'bell', t: tx('\u0627\u062e\u062a\u0631 \u0635\u0648\u062a \u0627\u0644\u0623\u0630\u0627\u0646', 'Choose adhan sound'), s: tx('\u0623\u0630\u0627\u0646 \u0623\u0648 \u0646\u063a\u0645\u0629 \u0623\u0648 \u0645\u0637\u0641\u0623', 'Adhan, chime or off'), href: '/islam/prayer/#p-ask', ask: { aq: aq.d === dk ? aq : { d: dk, n: aq.n + 1 } } };
    from = pv.jumua ? +pv.at + 35 * MIN : iq ? +iq + 5 * MIN : adhan + 15 * MIN;  
    if (now >= from && now - from < 35 * MIN && mem.ap !== id) return { ic: 'hands', t: tx('\u0623\u0630\u0643\u0627\u0631 \u0628\u0639\u062f \u0627\u0644\u0635\u0644\u0627\u0629', 'After-prayer adhkar'), href: '/islam/adhkar/#q-prayer', mem: { ap: id } };
    var fri = now.getDay() === 5 && todo('kahf') && (pv.p === 'fajr' || pv.p === 'dhuhr' || pv.p === 'asr');
    if (pv.p === 'fajr' && todo('adhkar-m')) return { ic: 'sun', t: tx('\u0623\u0630\u0643\u0627\u0631 \u0627\u0644\u0635\u0628\u0627\u062d', 'Morning adhkar'), s: adhkarRead('m', now), href: '/islam/adhkar/#q-morning' };
    if ((pv.p === 'asr' || pv.p === 'maghrib') && todo('adhkar-e')) return { ic: 'moon', t: tx('\u0623\u0630\u0643\u0627\u0631 \u0627\u0644\u0645\u0633\u0627\u0621', 'Evening adhkar'), s: adhkarRead('e', now), href: '/islam/adhkar/#q-evening' };
    if (fri) return { ic: 'quran', t: tx('\u0633\u0648\u0631\u0629 \u0627\u0644\u0643\u0647\u0641', 'Surah Al-Kahf'), href: '/islam/quran/#18' };
    if (pv.p === 'isha' && now - adhan > 60 * MIN && now - adhan < 8 * 60 * MIN && mem.sl !== id) return { ic: 'crescent', t: tx('\u0623\u0630\u0643\u0627\u0631 \u0627\u0644\u0646\u0648\u0645', 'Sleep adhkar'), href: '/islam/adhkar/#q-sleep', mem: { sl: id } };
    return quranNow();
  }
  var nowItem = null;
  function drawNow(st, now) {
    var a = $('fz-go'); if (!a) return;
    var f = tx('\u0627\u0628\u062d\u062b \u0641\u064a \u0627\u0644\u0642\u0631\u0622\u0646 \u0648\u0627\u0644\u062d\u062f\u064a\u062b \u0648\u0627\u0644\u0623\u0630\u0643\u0627\u0631', 'Search Quran, hadith, adhkar');
    if ($('fz-find-t').textContent !== f) { $('fz-find-t').textContent = f; $('fz-find').setAttribute('aria-label', f); }
    var x; try { x = pickNow(st, now); } catch (e) { x = quranNow(); }
    var k = JSON.stringify(x); if (k === nowKey) return; nowKey = k; nowItem = x;
    if (x.ask) try { localStorage.setItem(NOW_KEY, JSON.stringify(Object.assign({}, readJSON(NOW_KEY, null) || {}, x.ask))); } catch (e) {}
    a.href = x.href; $('fz-go-ic').setAttribute('href', SPRITE + x.ic); $('fz-go-t').textContent = x.t;
    $('fz-go-s').textContent = x.s || ''; $('fz-go-s').hidden = !x.s; a.setAttribute('aria-label', x.t + (x.s ? ', ' + x.s : ''));
    var b = $('fz-go-bar'); b.hidden = x.p == null; b.style.setProperty('--p', x.p || 0);
  }
  if ($('fz-go')) $('fz-go').addEventListener('click', function () { if (nowItem && nowItem.mem) try { localStorage.setItem(NOW_KEY, JSON.stringify(Object.assign({}, readJSON(NOW_KEY, null) || {}, nowItem.mem))); } catch (e) {} });
  function redrawNow() { var n = new Date(); nowKey = null; drawNow(state(n), n); }
  ['jawna-streak', 'jawna:i18n-ready', 'storage', 'jawna-xsync-change', 'pageshow'].forEach(function (e) { window.addEventListener(e, redrawNow); });
   
  var gregShort = false, tallSet = false;
  function tallSave(on) { try { var k = 'fz.home.tall', v = innerWidth + 'x' + innerHeight; if (on) { if (localStorage.getItem(k) !== v) localStorage.setItem(k, v); } else if (localStorage.getItem(k) != null) localStorage.removeItem(k); } catch (e) {} }  
  function heroFit() {  
    var n = $('next-name'), m = document.querySelector('.hero__main'), c = document.querySelector('.hero__count'), z; if (!n || !n.textContent.trim()) return;
    function fit() { n.style.removeProperty('font-size'); z = parseFloat(getComputedStyle(n).fontSize); while (n.offsetHeight >= z * 1.6 && z > 22) { z = Math.max(22, z - 2); n.style.setProperty('font-size', z + 'px', 'important'); } }
    if (m) m.classList.remove('fz-stack'); fit();
    if (m && c && (c.clientWidth < 120 || c.getBoundingClientRect().top >= n.getBoundingClientRect().bottom + 20)) { m.classList.add('fz-stack'); fit(); fitCount(); }  
  }
  if (window.ResizeObserver && $('next-name')) new ResizeObserver(function () { heroFit(); }).observe($('next-name'));
   
  var heroBase = 0;
  function fitSave(v) { try { if (v) { v = innerWidth + 'x' + innerHeight + '|' + v; if (localStorage.getItem('fz.home.fit') !== v) localStorage.setItem('fz.home.fit', v); } else if (localStorage.getItem('fz.home.fit') != null) localStorage.removeItem('fz.home.fit'); } catch (e) {} }  
  function fitHome() {
    heroFit();
    var hd = document.querySelector('.h-head'), gr = $('greg'), box = $('fz-now'), main = box && box.parentNode;
    if (hd && gr && !gregShort && hd.offsetHeight > 46) { gregShort = true; drawDates(new Date()); }
    if (!main) return;
    var D = document.documentElement, menu = $('fz-menu'), ram = $('ramadan-home'), hj = document.querySelector('.h-head .h-hijri'), wasTall = box.classList.contains('is-tall');
    if (!tallSet && !(wasTall && !(nowItem && menu && menu.children.length))) box.classList.remove('is-tall');  
     
    var phone = window.innerWidth < 600, hero = $('hero'), ready = !!(nowItem && menu && menu.children.length);  
    function unfit() { main.style.removeProperty('--fz-cut'); main.classList.remove('fz-fit'); main.style.removeProperty('--fz-th'); }
    if (ready || !phone) { unfit(); main.style.removeProperty('--fz-air'); }  
    if (ram) { ram.style.display = ''; if (hj) hj.setAttribute('href', '/islam/calendar/'); }
    var hint = menu && menu.nextElementSibling; if (!hint || !hint.classList.contains('fz-tasmee-hint')) hint = null;
    if (hint) hint.style.display = '';  
    if (D.classList.contains('fz-nomore') || D.hasAttribute('data-text-large')) { if (!tallSet) { box.classList.remove('is-tall'); tallSave(false); } unfit(); main.style.removeProperty('--fz-air'); fitSave(''); return; }
    if (phone && !ready) return;  
    function free() { return window.innerHeight - parseFloat(getComputedStyle(main).paddingBottom) - window.pageYOffset - Math.max(box.getBoundingClientRect().bottom, hint ? hint.getBoundingClientRect().bottom : 0); }
    var f = free(), cut = 0, i;
    function broken() {  
      if (!menu) return []; var L = [].slice.call(menu.querySelectorAll('span:last-child')).filter(function (l) { return l.textContent.trim(); });
      if (/^(th|zh)/.test(D.lang)) return [];  
      L.forEach(function (l) { l.style.overflowWrap = 'normal'; l.style.hyphens = 'manual'; }); var h = L.map(function (l) { return l.scrollWidth > l.clientWidth ? 0 : l.offsetHeight; });
      L.forEach(function (l) { l.style.overflowWrap = 'anywhere'; }); var r = L.filter(function (l, i) { return l.offsetHeight > h[i]; }); L.forEach(function (l) { l.style.overflowWrap = l.style.hyphens = ''; }); return r;
    }
    function words() {  
      for (var b = broken(), z = 13.5; b.length && z >= 10; z -= .5) { b.forEach(function (l) { l.style.setProperty('font-size', z + 'px', 'important'); }); b = broken(); }
    }
    if (menu) [].forEach.call(menu.querySelectorAll('span:last-child'), function (l) { if (l.style.fontSize) l.style.fontSize = ''; });
    if (!tallSet && ready && f >= 52 && window.innerWidth < 600) box.classList.add('is-tall');
    if (tallSet && wasTall && f < 0) { box.classList.remove('is-tall'); f = free(); tallSave(false); }
    if (ready && !tallSet) { tallSet = true; tallSave(box.classList.contains('is-tall')); }
    var tw = phone ? menu.children[0].offsetWidth : 0, rows = phone ? Math.ceil(menu.children.length / 3) : 0, cap = phone ? Math.floor(tw * .27) * rows : 72;
    function setCut() { if (phone) { main.style.setProperty('--fz-th', (tw - cut / rows).toFixed(2) + 'px'); main.classList.add('fz-fit'); } else main.style.setProperty('--fz-cut', cut + 'px'); }
    function shrink() { for (i = 0; i < 3 && f < 0 && cut < cap; i++) { cut = Math.min(cap, cut + Math.ceil(-f)); setCut(); f = free(); } }  
    shrink();
    if (!phone && hint && cut && broken().length) { hint.style.display = 'none'; hint = null; cut = 0; main.style.removeProperty('--fz-cut'); f = free(); shrink(); }  
    if (f < 0 && hint) { hint.style.display = 'none'; hint = null; cut = 0; unfit(); f = free(); shrink(); }  
    if (f < 0 && ram) { ram.style.display = 'none'; if (hj) hj.setAttribute('href', '/islam/ramadan/'); cut = 0; unfit(); f = free(); shrink(); }  
    if (phone) {
      f = Math.floor(free()) - 1; var air = 0;
      if (!cut && f > 0) { air = Math.min(f, 48); main.style.setProperty('--fz-air', air + 'px'); if (f > air) { cut = -Math.min(f - air, rows * 16); setCut(); } }
      heroBase = hero ? hero.offsetHeight - air : 0; fitSave(air + '|' + (cut ? main.style.getPropertyValue('--fz-th') : ''));
    }
    words();
  }
  if (window.ResizeObserver && $('hero')) new ResizeObserver(function () {  
    var m = $('hero').parentNode; if (heroBase && window.innerWidth < 600 && Math.abs($('hero').offsetHeight - (parseFloat(m.style.getPropertyValue('--fz-air')) || 0) - heroBase) > 1) fitHome();
  }).observe($('hero'));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fitHome); else fitHome();
  if (window.MutationObserver && $('fz-now')) new MutationObserver(function () { fitHome(); }).observe($('fz-now').parentNode, { childList: true });  
  window.addEventListener('load', fitHome); window.addEventListener('jawna:i18n-ready', function () { setTimeout(fitHome, 0); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitHome(); fitCount(); }); window.addEventListener('resize', function () { tallSet = false; fcLen = -1; if (gregShort) { gregShort = false; drawDates(new Date()); } fitHome(); });

   
  function dayNumber(d) { return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function order(n, seed) { var a = [], r = rng(seed), i, j, t; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(n, seed, d) { if (!n) return -1; var o = order(n, seed), k = dayNumber(d) % n; return o[(k + n) % n]; }
  var SEEDS = { verse: 0x51A7E1, hadith: 0x4AD17 };
  var today = new Date();
  function todayKey() { return today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate()); }
  var tcache = readJSON('jawna.today.cache', null); if (!tcache || tcache.day !== todayKey()) tcache = null;
  var verse = null;
  function drawVerse(v) {
    verse = v;
    var p = $('verse'); p.textContent = '';
    v.text.forEach(function (x, i) {
      p.appendChild(document.createTextNode(x.trim() + ' '));
      var n = document.createElement('span'); n.className = 'n'; n.textContent = '﴿' + ar(v.f + i) + '﴾'; p.appendChild(n);
      if (i < v.text.length - 1) p.appendChild(document.createTextNode(' '));
    });
    $('verse-ref').textContent = 'سورة ' + v.name + ' · ' + (v.t > v.f ? ar(v.f) + '–' + ar(v.t) : ar(v.f));
    $('v-open').href = '/islam/quran/#' + v.s + ':' + v.f;
  }
  function verseError() { $('verse').innerHTML = '<span class="j-secondary j-subhead" style="font-family:var(--j-font)">تعذر تحميل الآية. تحقق من الاتصال.</span>'; }
  function loadVerse() {
    if (tcache && tcache.verse && tcache.verse.text) return drawVerse(tcache.verse);
    getJSON('/islam/today/data/verses.json?v=03083ff95d42')  .then(function (refs) {
      var r = refs[pick(refs.length, SEEDS.verse, today)], s = r[0];
      return getJSON('/islam/words/data/' + ('00' + s).slice(-3) + '.json?v=2'  ).then(function (w) {
        var text = w.ayahs.slice(r[1] - 1, r[2]).map(function (words) { return words.join(' '); });
        drawVerse({ s: s, f: r[1], t: r[2], name: M ? M.names[s - 1] : '', text: text });
      });
    }).catch(verseError);
  }
  $('v-share').addEventListener('click', function () {
    if (!verse) return;
    var text = verse.text.map(function (x, i) { return x.trim() + ' ﴿' + ar(verse.f + i) + '﴾'; }).join(' ') + '\n— ' + $('verse-ref').textContent;
    function failed(e) { if (window.JawnaUI && (!e || e.name !== 'AbortError')) JawnaUI.toast(tx('تعذّرت المشاركة', 'Could not share'), {icon:'info'}); }
    if (navigator.share) navigator.share({ title: 'آية اليوم', text: text }).catch(failed);
    else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { window.JawnaUI && JawnaUI.toast('تم نسخ الآية'); }, failed);
    else failed();
  });
  function drawHadith(h) {
    $('hadith').textContent = h.text;
    if (h.grade) { $('hadith-grade').textContent = h.grade; $('hadith-grade').hidden = false; }
  }
  function loadHadith() {
    if (tcache && tcache.hadith && tcache.hadith.text && !!tcache.hadithEn === !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en')) return drawHadith(tcache.hadith);
    var HS = '/islam/today/data/hadiths-short.json?v=1aff35acfdd7', en = !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en');  
     
    var hk = en ? 'e' : 'a', hn = en ? 60 : 720, hi = pick(hn, SEEDS.hadith, today), src = HS.split('?v=')[1];
    getJSON('/islam/today/data/hs/' + hk + Math.floor(hi / 16) + '.json?v=' + src).then(function (c) {
      var x = c && c.src === src && c.n === hn && c.rows[hi % 16]; if (!x || typeof x[1] !== 'string' || !x[1].trim()) throw new Error('stale');
      drawHadith({ n: x[0], text: x[1], grade: x[2] || '' });
    }).catch(function () { return getJSON(HS).then(function (d) {
      var h = en && d.en && d.en.length ? d.h[d.en[pick(d.en.length, SEEDS.hadith, today)]] : d.h[pick(d.h.length, SEEDS.hadith, today)];
      drawHadith({ n: h[0], text: h[1], grade: d.grades[h[2]] || '' });
    }); }).catch(function () { $('hadith').textContent = 'تعذر تحميل الحديث. تحقق من الاتصال.'; });
  }

   
  drawDates(new Date());
  drawRead();
  function boot() {
    tick(); setInterval(tick, 1000); if (!day) redrawNow();
    drawStreak(); window.addEventListener('jawna-streak', drawStreak);
    

    var vsec = document.querySelector('.verse-sec');
    if (!vsec || getComputedStyle(vsec).display !== 'none') { loadVerse(); (window.requestIdleCallback || function (f) { setTimeout(f, 300); })(loadHadith); }
  }
  if (window.adhan) boot(); else window.addEventListener('load', boot);
  if (S) S.on('prayer', function () { day = null; lastIdx = -1; drawDates(new Date()); tick(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { today = new Date(); day = null; lastIdx = -1; tick(); drawRead(); drawStreak(); } });
})();


