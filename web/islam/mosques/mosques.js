 
 
 
 
 
(function () {
  'use strict';
  var S = window.JawnaSettings, UI = window.JawnaUI;
  var $ = function (id) { return document.getElementById(id); };
  var locGen = 0, EN = false; try { EN = !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en'); } catch (e) {}
  var UIL = 'ar'; try { UIL = (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang()) || 'ar'; } catch (e) {}
  var NONAR = UIL !== 'ar', LAT = NONAR && !/^(fa|ur|ps|sd|ku|ug|pa)$/.test(UIL);  
  function TX(a, e) { if (UIL === 'ar') return a; if (UIL === 'en') return e; try { var J = window.JawnaSettings; if (J.i18nOk && J.i18nOk()) { var o = J.t(a); if (o && (o !== a || /^(ur|fa|ps|sd|ku|ug|pa)$/.test(UIL))) return o; } } catch (x) {} return e; }    
  var PLACE_KEY = 'jawna-alarm-place', RADIUS_KEY = 'jawna.mosques.radius', LAST_KEY = 'jawna.mosques.last';
  var RADII = [1000, 3000, 5000, 10000];
  var SVGNS = 'http://www.w3.org/2000/svg';
  var DIRS = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'];
  var DIRS_EN = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];  
  var PRAYER_NAMES = { fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };

  function readJSON(key, fallback) { try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; } }
  function writeJSON(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function icon(n, c) { return UI ? UI.icon(n, c) : ''; }

  var saved = readJSON(PLACE_KEY, null);
  if (!(saved && isFinite(saved.lat) && isFinite(saved.lon))) saved = null;
  var radius = readJSON(RADIUS_KEY, 3000);
  if (RADII.indexOf(radius) === -1) radius = 3000;
  var me = null;           
  var mosques = [];
  var heading = null;      
  var gen = 0, askAt = null, askR = 0, asking = false;  
  var shownR = 0;         

   
  function rad(d) { return d * Math.PI / 180; }
  function bearing(a, b) {
    var y = Math.sin(rad(b.lon - a.lon)) * Math.cos(rad(b.lat));
    var x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lon - a.lon));
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  }
  function meters(a, b) {  
    var dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * 6371008.8 * Math.asin(Math.min(1, Math.sqrt(h)));
  }
   
  function unitText(n, unit) {
    if (NONAR && !EN) { try { var o = { style: 'unit', unit: unit, unitDisplay: 'short', maximumFractionDigits: 1, numberingSystem: 'latn' }, loc = UIL === 'ku' ? 'ckb' : UIL === 'pa' ? 'pa-Arab' : UIL; var u = new Intl.NumberFormat(loc, o).format(n); if (u) return u.replace(/ /g, '\u00a0');   } catch (e) {} }
    return n + ' ' + (unit === 'meter' ? 'm' : unit === 'kilometer' ? 'km' : 'min');
  }
  function distText(m) {  
    var en = NONAR;  
    if (m < 1000) { var mm = Math.max(10, Math.round(m / 10) * 10); return en ? unitText(mm, 'meter') : ar(mm) + ' م'; }
    var km = m / 1000, v = km >= 10 ? Math.round(km) : Math.round(km * 10) / 10;  
    return en ? unitText(v, 'kilometer') : ar(v % 1 === 0 ? v : v.toFixed(1)).replace('.', '٫') + ' كم';
  }
  function minutesText(n, g) { return n === 1 ? 'دقيقة' : n === 2 ? (g && window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'ar' ? 'دقيقتين' : 'دقيقتان')   : ar(n) + ' ' + (n >= 3 && n <= 10 ? 'دقائق' : 'دقيقة'); }
  function hoursText(n, g) { return n === 1 ? 'ساعة' : n === 2 ? (g && window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'ar' ? 'ساعتين' : 'ساعتان') : ar(n) + ' ' + (n >= 3 && n <= 10 ? 'ساعات' : 'ساعة'); }
   
  function travelText(m) {
    var road = m * 1.3;
    if (m <= 1500) return minutesText(Math.max(1, Math.round(road / 80))) + ' مشيًا';
    return minutesText(Math.max(2, Math.round(road / 400))) + ' بالسيارة';
  }
  var FOOT = '<path d="M4 16v-2.4C4 11.5 3 10.5 3 8c0-2.7 1.5-6 4.5-6C9.4 2 10 3.8 10 5.5c0 3.1-2 5.7-2 8.7V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.4c0-2.1 1-3.1 1-5.6 0-2.7-1.5-6-4.5-6C14.6 6 14 7.8 14 9.5c0 3.1 2 5.7 2 8.7V20a2 2 0 1 0 4 0Z"/><path d="M16 17h4"/><path d="M4 13h4"/>',
      CAR = '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>';
  function travelEl(m) {
    var road = m * 1.3, walk = m <= 1500, n = walk ? Math.max(1, Math.round(road / 80)) : Math.max(2, Math.round(road / 400));
    var s = el('small', 'c-travel'); s.setAttribute('data-no-i18n', ''); s.setAttribute('role', 'img');
    s.setAttribute('aria-label', EN ? n + ' min ' + (walk ? 'walking' : 'by car') : NONAR ? unitText(n, 'minute') : travelText(m));
    s.innerHTML = '<svg class="ji ji-xs" viewBox="0 0 24 24" aria-hidden="true">' + (walk ? FOOT : CAR) + '</svg><span aria-hidden="true"></span>';
    s.lastChild.textContent = NONAR ? unitText(n, 'minute') : minutesText(n); s.lastChild.dir = 'auto';  
    return s;
  }
  function untilText(ms) {
    var mins = Math.max(1, Math.round(ms / 60000)), h = Math.floor(mins / 60), m = mins % 60;
    if (!h) return 'بعد ' + minutesText(m, 1);
    return 'بعد ' + hoursText(h, 1) + (m ? ' و' + minutesText(m, 1) : '');
  }
  function ago(t) {
    var m = Math.round((Date.now() - t) / 60000);
    if (m < 60) return m < 2 ? 'قبل لحظات' : 'قبل ' + minutesText(m, 1);
    var h = Math.round(m / 60); if (h < 24) return 'قبل ' + hoursText(h, 1);
    var d = Math.round(h / 24); return d === 1 ? 'أمس' : 'قبل ' + ar(d) + (d <= 10 ? ' أيام' : ' يومًا');
  }

   
  function renderNext() {
    var A = window.adhan; if (!A || !S) return;
    var place = me || saved || S.place();
    if (place === me && !place.cc && !place.tz) {
      var known = S.place();
      if (!known.isDefault && meters(place, known) < 1000) place = known;
      else if (place.source === 'gps') place = Object.assign({}, place, {tz:Intl.DateTimeFormat().resolvedOptions().timeZone});
    }
    var now = new Date(), civil = S.prayerToday(now, place), best = null;
    for (var dd = 0; dd < 2 && !best; dd++) {
      var day = new Date(civil.getFullYear(), civil.getMonth(), civil.getDate() + dd);
      var t; try { t = S.prayerTimes(A, place, day); } catch (e) { return; }
      ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].some(function (p) { if (t[p] && t[p] > now) { best = { prayer: p, at: t[p] }; return true; } return false; });
    }
    if (!best) return;
    $('next-name').textContent = 'صلاة ' + PRAYER_NAMES[best.prayer];
    $('next-in').textContent = untilText(best.at - now) + (me || saved ? '' : ' · قرب العين (تقريبي)');  
    $('next-time').textContent = S.clock(best.at);
    var use = $('next-icon').querySelector('use'); if (use) use.setAttribute('href', '/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-' + best.prayer);
  }

   
  function busy(on) {
    var btn = $('locate');
    btn.disabled = on; btn.querySelector('span').textContent = on ? 'جارٍ تحديد موقعك…' : 'استخدم موقعي';
    $('refresh').classList.toggle('spin', on);
  }
  function locate() {
    if (!navigator.geolocation) { askError('هذا المتصفح لا يدعم تحديد الموقع.'); return; }
    busy(true);
     
    var got = false, lg = ++locGen;
    navigator.geolocation.getCurrentPosition(function (pos) {
      if (got || lg !== locGen) return;
      me = { lat: pos.coords.latitude, lon: pos.coords.longitude, source: 'gps' };
      renderNext(); search();
    }, function () {}, { enableHighAccuracy: false, timeout: 4000, maximumAge: 600000 });
    navigator.geolocation.getCurrentPosition(function (pos) {
      busy(false); if (lg !== locGen) return; got = true;
      var p = { lat: pos.coords.latitude, lon: pos.coords.longitude, source: 'gps' };
      if (me && me.source === 'gps' && meters(me, p) < 150 && (mosques.length || (asking && askAt && askR === radius && meters(askAt, p) < 150))) { me = p; return; }  
      me = p; renderNext(); search();
    }, function (err) {
      busy(false); if (lg !== locGen) return;
      if (me) { if (UI) UI.toast('تعذر تحديث الموقع', { icon: 'warning' }); return; }    
      $('locate').querySelector('span').textContent = 'حاول مرة أخرى';
      askError(err && err.code === 1
        ? 'لم يُسمح بالوصول إلى موقعك. اسمح به من إعدادات المتصفح (الموقع) ثم حاول مرة أخرى.'
        : 'تعذر تحديد موقعك الآن. تأكد من تشغيل خدمات الموقع وحاول مرة أخرى.');
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  }
  function askError(text) {
    $('results').hidden = true; $('ask').hidden = false; $('refresh').hidden = true;
    $('ask-text').textContent = text + (saved ? ' أو ابحث حول موقعك المحفوظ (تقريبي).' : '');
    $('use-saved').hidden = !saved;
  }

   
  function setSeg() { var s = $('radius'); if (s.jSet) s.jSet(String(radius)); }
  function show(state) {
    $('skeleton').hidden = state !== 'loading';
    $('list').hidden = state !== 'list';
    $('radar-wrap').hidden = state !== 'list';
    $('empty').hidden = state !== 'empty';
    $('error').hidden = state !== 'error';
  }
   
  function staleOffline(t) {
    var JS = window.JawnaSettings, lg = JS && JS.lang ? JS.lang() : 'ar';
    if (lg === 'ar') return 'لا اتصال الآن. هذه آخر نتائج محفوظة (' + ago(t) + ').';
    var m = Math.round((Date.now() - t) / 60000), h = Math.round(m / 60), d = Math.round(h / 24), when;
    if (lg === 'en') when = m < 2 ? 'just now' : m < 60 ? m + ' min ago' : h < 24 ? h + ' h ago' : d === 1 ? 'yesterday' : d + ' days ago';
    else { var tt = function (a) { try { return JS.t(a); } catch (e) { return a; } }; when = m < 2 ? tt('قبل لحظات') : d === 1 && h >= 24 ? tt('أمس') : tt('منذ ' + (m < 60 ? minutesText(m, 1) : h < 24 ? hoursText(h, 1) : ar(d) + ' ' + (d <= 10 ? 'أيام' : 'يومًا'))); }
    if (lg !== 'en' && when) when = when.charAt(0).toLocaleLowerCase(lg) + when.slice(1);  
    var head = lg === 'en' ? 'You’re offline. These are the last saved results' : (JS && JS.t ? JS.t('لا اتصال الآن. هذه آخر نتائج محفوظة') : 'لا اتصال الآن. هذه آخر نتائج محفوظة');
    return head + ' (' + when + ').';
  }
  function stale(text) { $('stale').hidden = !text; $('stale-text').textContent = text || ''; }

   
  function mapStart() {
    var el = $('qm-card'), w = el && el.parentNode;
    if (!w || !w.hidden || !me) return;
    if (me.source === 'gps') writeJSON('jawna.qmap.me', { lat: Math.round(me.lat * 1000) / 1000, lon: Math.round(me.lon * 1000) / 1000, at: Date.now() });
    w.hidden = false; el.setAttribute('data-qm-card', '');
    var Q = window.FawzQMap; if (Q && Q.card) Q.card(el).then(function () { el.classList.add('is-live'); }, function () { el.classList.add('is-off'); });
  }
  function search() {
    if (!me) return;
    mapStart();
    var my = ++gen;
    $('ask').hidden = true; $('results').hidden = false; $('refresh').hidden = false;
    $('where').textContent = me.source === 'gps' ? 'حول موقعك الحالي' : me.source === 'cache' ? 'حول آخر موقع بحثت منه' : 'حول موقعك المحفوظ (تقريبي)';
     
    var keep = !$('list').hidden && mosques.length && listAt && meters(listAt, me) < 2000 && listR === radius;
    setSeg(); if (!keep) show('loading'); stale('');
    askAt = me; askR = radius; asking = true;
    var url = '/islam/api/mosques?lat=' + me.lat.toFixed(4) + '&lon=' + me.lon.toFixed(4) + '&r=' + radius + '&auto=1';    
    var JSn = window.JawnaSettings;  
    (JSn && JSn.mosquesNear ? JSn.mosquesNear(me.lat.toFixed(4), me.lon.toFixed(4), radius, true) : fetch(url, { headers: { Accept: 'application/json' } }).then(function (res) {
      if (!res.ok) throw new Error('status ' + res.status);
      return res.json();
    })).then(function (data) {
      if (my !== gen) return;
      asking = false;
      shownR = data && data.r > 0 ? Math.max(radius, data.r) : radius;
      mosques = (data && Array.isArray(data.mosques) ? data.mosques : []).filter(function (m) { return isFinite(m.lat) && isFinite(m.lon); })
        .map(function (m) { m.distance = Math.round(meters(me, m)); return m; })
        .filter(function (m) { return m.distance <= shownR; })
        .sort(function (a, b) { return a.distance - b.distance; });
      if (!mosques.length) { renderEmpty(); return; }
      writeJSON(LAST_KEY, { at: Date.now(), radius: radius, r: shownR, me: { lat: Math.round(me.lat * 1000) / 1000, lon: Math.round(me.lon * 1000) / 1000, source: me.source }, mosques: mosques.slice(0, 100) });  
      renderList(); show('list'); listAt = me; listR = radius;
      addApple(my);
    }).catch(function () {
      if (my !== gen) return;
      asking = false;
      if (keep) { stale(EN ? 'Couldn’t refresh just now. These are the earlier results.' : 'تعذّر التحديث الآن. هذه النتائج السابقة.')  ; return; }
      var last = readJSON(LAST_KEY, null);
      if (last && Array.isArray(last.mosques) && last.mosques.length) {
        mosques = last.mosques; shownR = last.r || 0; renderList(last.me); show('list');
        stale(staleOffline(last.at));
      } else show('error');
    });
  }

  function renderEmpty() {
    var bigger = RADII.filter(function (r) { return r > radius; })[0];
     
    var e1 = TE('لم نجد مساجد مسجّلة ضمن'), e2 = TE('من موقعك.'), w1 = TE('وسّع البحث إلى');
    $('empty-text').textContent = e1 && e2 ? e1 + ' ' + distText(radius) + (/^[\s,，.。、]/.test(e2) ? '' : ' ') + e2 : 'لم نجد مساجد مسجّلة ضمن ' + distText(radius) + ' من موقعك.';
    $('widen').hidden = !bigger;
    if (bigger) { $('widen').textContent = (w1 ? w1 + ' ' : 'وسّع البحث إلى ') + distText(bigger); $('widen').setAttribute('data-r', bigger); }
    show('empty');
  }

   
  var listAt = null, listR = 0;
  function addApple(my) {
    var Q = window.FawzQMap; if (!Q || !Q.apple || !me) return;
    var at = me;
    Promise.resolve(Q.apple(at)).then(function (list) {
      if (my !== gen || !list || !list.length) return;
      var lim = Math.max(radius, shownR || 0), added = 0, named = 0;
      list.forEach(function (a) {
        var best = null, bd = 61;
        mosques.forEach(function (m) { var d = meters(m, a); if (d < bd) { bd = d; best = m; } });
        if (best) { if (!best.name && !best.nameEn && !best.aName) { best.aName = a.name || a.nameEn; named++; } return; }
        var d = Math.round(meters(at, a)); if (d > lim) return;
        a.distance = d; a.aName = a.name || a.nameEn; a.name = ''; a.nameEn = ''; mosques.push(a); added++;
      });
      if (!added && !named) return;
      mosques.sort(function (x, y) { return x.distance - y.distance; });
      renderList();
    }, function () {});
  }
  function street(a) {  
    var t = String(a || '').split(/[،,]/)[0].replace(/^\s*\d+[a-z]?(?=[\s\-])[\s\-]*/i, '').replace(/^\s*[a-z]\s+/i, '').trim();
    if (/^(شارع|طريق|street|st\.?|road|rd\.?)$/i.test(t)) return '';  
    t = t.replace(/^([0-9a-z]+)\s+(شارع|طريق)$/i, '$2 $1');  
    if (LAT) t = t.replace(/^شارع\s+(?=[\w])/, 'Street ').replace(/^طريق\s+(?=[\w])/, 'Road ');
    else t = t.replace(/^(street|st\.?)\s+(?=\d)/i, 'شارع ').replace(/^(road|rd\.?)\s+(?=\d)/i, 'طريق ');  
    return t.length > 2 ? t : '';
  }
  function nearStreet(m) {
    var s = street(m.address); if (s) return s;
    var best = '', bd = 400;
    mosques.forEach(function (o) { if (o === m || !o.address) return; var d = meters(m, o); var t = d < bd && street(o.address); if (t) { bd = d; best = t; } });
    return best;
  }
   
  function nearNamed(m) {
    var best = '', bd = 1000;
    mosques.forEach(function (o) { if (o === m || !(o.name || o.nameEn)) return; var d = meters(m, o); if (d < bd) { bd = d; best = capName(displayName(o)); } });
    return best;
  }
   
  function farNamed(m) {
    var best = null, bd = 5000;
    mosques.forEach(function (o) { if (o === m || !(o.name || o.nameEn)) return; var d = meters(m, o); if (d < bd) { bd = d; best = o; } });
    if (!best) return '';
    var n = capName(displayName(best)), dt = distText(Math.round(bd / 100) * 100);
    return UIL === 'ar' ? 'على بعد ' + dt + ' من ' + n : UIL === 'en' ? dt + ' from ' + n : TPL('على بعد {d} من {x}', { d: dt, x: n }) || n + ' · ' + dt;  
  }
   
  function TPL(k, v) { if (!NONAR || EN) return null; try { var J = window.JawnaSettings; if (!(J.i18nOk && J.i18nOk())) return null; var s = J.tExact(k); if (!s || s === k) return null; for (var x in v) s = s.split('{' + x + '}').join(v[x]); return s; } catch (e) { return null; } }
  function TE(k) { if (!NONAR || EN) return null; try { var J = window.JawnaSettings; if (!(J.i18nOk && J.i18nOk())) return null; var s = J.tExact(k); return s && s !== k ? s : null; } catch (e) { return null; } }
  function nearText(x) { return NONAR ? TPL('قرب {x}', { x: x }) || TX('قرب', 'Near') + ' ' + x : 'قرب ' + x; }
  function displayName(m) { var n = (LAT ? m.nameEn || m.name : m.name || m.nameEn) || m.aName; if (n && UIL === 'ar' && !/[؀-ۿ]/.test(n)) n = arMosque(n); return n || TX('مسجد', 'Mosque'); }
  

  function arMosque(t) {
    t = String(t).trim();
    var kind = /\bmusall?a\b/i.test(t) ? 'مصلى' : /\bgrand\s+(?:mosque|masjid)\b|\bjam(?:i'?e?|e|a'?)\b/i.test(t) ? 'جامع' : 'مسجد';
    var core = t.replace(/\b(?:grand\s+)?(?:mosque|masjid|masjed|masjeed|musall?a|jam(?:i'?e?|e|a'?))\b/ig, ' ').replace(/\s+/g, ' ').replace(/^[\s,.-]+|[\s,.-]+$/g, '');
    return core ? kind + ' ' + capName(core) : kind;
  }  
   
  function capName(t) { t = String(t || ''); return /[؀-ۿ]/.test(t) ? t : t.replace(/(^|[\s(-])([a-z])([a-z']*)/g, function (all, pre, c, rest) { return /^(bin|bint|ibn|al|el|of|the|and)$/.test(c + rest) && pre ? all : pre + c.toUpperCase() + rest; }); }
   
  function nameWords(t) { return String(t || '').toLowerCase().replace(/[^a-z0-9؀-ۿ\s]/g, ' ').split(/\s+/).filter(function (w) { return w && !/^(al|el|mosque|masjid|masjed|jami|مسجد|جامع)$/.test(w); }).sort().join(' '); }

  var MORE_N = 15, showAll = false;  
  var lastFrom80 = null; try { window.addEventListener('jawna:i18n-ready', function () { if (NONAR && mosques && mosques.length && $('list') && $('list').children.length) renderList(lastFrom80); }); } catch (_) {}  
  function renderList(from) {
    lastFrom80 = from || null;
    var origin = from || me, list = $('list');
    list.textContent = '';
    mosques.forEach(function (m, i) {
      m.bearing = bearing(origin, m);
      var name = capName(displayName(m)), di8 = Math.round(m.bearing / 45) % 8, dir = TX(DIRS[di8], DIRS_EN[di8]);
      var li = el('li', 'j-card m-card' + (i === 0 ? ' is-first' : '') + (i < 8 ? ' j-rise' : ''));
      if (i < 8) li.style.setProperty('--d', i);
      li.id = 'm-' + m.id;
      var top = el('div', 'c-top');
      var arrow = el('div', 'c-arrow');
      arrow.setAttribute('role', 'img'); arrow.setAttribute('aria-label', TX('الاتجاه', 'Direction') + ': ' + dir);   arrow.title = dir;
      arrow.innerHTML = '<svg class="ji" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V4.5"/><path d="M6 10.5 12 4.5l6 6"/></svg>';
      top.appendChild(arrow);

      var main = el('div', 'c-main');
      main.appendChild(el('p', 'c-name', name));
      var other = LAT ? m.name : m.nameEn, addr = LAT ? capName(String(m.address || '').replace(/\s*،\s*/g, ', ')) : /[؀-ۿ]/.test(m.address || '') ? m.address : capName(m.address || '');      
      if (other && (nameWords(other) === nameWords(name) || /[؀-ۿ]/.test(other) === /[؀-ۿ]/.test(name))) other = '';
      var sub = m.name && m.nameEn && other ? other : addr;
      if (addr && other) sub = other + ' · ' + addr;
      if (!m.name && !m.nameEn) { var st = m.src === 'apple' ? street(m.address) : nearStreet(m); sub = st ? nearText(LAT ? capName(st) : st) : ''; if (!sub) { var lm = nearNamed(m); if (lm) sub = nearText(lm); else sub = farNamed(m); } }    
      if (sub && !/[ء-ي]/.test(sub)) sub = sub.replace(/\s*،\s*/g, ', ');  
      if (sub) { var s = el('p', 'c-sub', sub); if (!/[ء-ي]/.test(sub)) s.dir = 'ltr'; else if (LAT && sub === other) { s.setAttribute('data-no-i18n', ''); s.lang = 'ar'; }   main.appendChild(s); }
      var tags = el('div', 'c-tags');
      if (i === 0) tags.appendChild(el('span', 'j-badge j-badge--gold', 'الأقرب'));
      if (m.jumuah && m.jumuah !== 'no') tags.appendChild(el('span', 'j-badge j-badge--soft', m.jumuah === 'yes' ? 'تُقام فيه الجمعة' : 'الجمعة: ' + m.jumuah));
      if (tags.children.length) main.appendChild(tags);
      top.appendChild(main);

      var dist = el('div', 'c-dist');
      var db = el('b', null, distText(m.distance)); db.dir = 'auto'; dist.appendChild(db);
      dist.appendChild(travelEl(m.distance));  
      top.appendChild(dist);
      li.appendChild(top);

      var act = el('div', 'c-act');
      var ll = m.lat + ',' + m.lon;
      var apple = el('a'); apple.href = 'https://maps.apple.com/?daddr=' + ll + '&q=' + encodeURIComponent(name);
      apple.innerHTML = icon('map') + '<span>' + TX('خرائط Apple', 'Apple Maps') + '</span>';
      var google = el('a'); google.href = 'https://www.google.com/maps/dir/?api=1&destination=' + ll;
      google.innerHTML = icon('location') + '<span>' + TX('خرائط Google', 'Google Maps') + '</span>';
      var droid = /Android/i.test(navigator.userAgent || '');  
      (droid ? [google] : [apple, google]).forEach(function (a) { a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', a.textContent + ': ' + TX('الطريق إلى', 'directions to') + ' ' + name);     act.appendChild(a); });
      try { if (window.Capacitor && Capacitor.getPlatform && Capacitor.getPlatform() === 'android') { google.href = 'geo:' + ll + '?q=' + ll + '(' + encodeURIComponent(name) + ')'; google.removeAttribute('target'); } } catch (e) {}  
      li.appendChild(act);
      if (!showAll && i >= MORE_N) li.hidden = true;
      list.appendChild(li);
    });
    var n = mosques.length;
    if (!showAll && n > MORE_N) { var mi = el('li', 'm-more'), mb = el('button', 'j-btn j-btn--secondary j-btn--block', EN ? 'Show ' + (n - MORE_N) + ' more' : NONAR ? TX('عرض المزيد', 'Show more') + ' · ' + (n - MORE_N) : (function (k) { return k === 1 ? 'عرض مسجد آخر' : k === 2 ? 'عرض مسجدين آخرين' : 'عرض ' + ar(k) + (k <= 10 ? ' مساجد أخرى' : ' مسجدًا آخر'); })(n - MORE_N)); mb.type = 'button';
      mb.addEventListener('click', function () { showAll = true; Array.prototype.forEach.call(list.querySelectorAll('li.m-card[hidden]'), function (x) { x.hidden = false; }); mi.remove(); }); mi.appendChild(mb); list.appendChild(mi); }
    $('count').textContent = n === 1 ? 'مسجد واحد قريب' : n === 2 ? 'مسجدان قريبان' : ar(n) + (n <= 10 ? ' مساجد' : ' مسجدًا') + ' ضمن ' + distText(Math.max(radius, shownR || 0));
    $('nearest').textContent = 'الأقرب على بعد ' + distText(mosques[0].distance);
    renderRadar();
    orient();
  }

  function renderRadar() {
    var g = $('radar-dots');
    g.textContent = '';
    var maxD = Math.max(radius, mosques.reduce(function (a, m) { return Math.max(a, m.distance || 0); }, 0));
    mosques.slice().reverse().forEach(function (m) {    
      var rr = Math.min(1, m.distance / maxD) * 78;
      var c = document.createElementNS(SVGNS, 'circle');
      c.setAttribute('cx', (100 + Math.sin(rad(m.bearing)) * rr).toFixed(1));
      c.setAttribute('cy', (100 - Math.cos(rad(m.bearing)) * rr).toFixed(1));
      c.setAttribute('r', m === mosques[0] ? 7 : 5);
      c.setAttribute('class', 'r-dot' + (m === mosques[0] ? ' first' : ''));
      g.appendChild(c);
    });
  }

   
  function orient() {
    var h = heading == null ? 0 : heading;
    Array.prototype.forEach.call(document.querySelectorAll('#list .c-arrow svg'), function (s, i) {
      if (mosques[i]) s.style.transform = 'rotate(' + ((mosques[i].bearing - h + 360) % 360).toFixed(1) + 'deg)';
    });
    var t = heading == null ? '' : 'rotate(' + (-h).toFixed(1) + ' 100 100)';
    ['radar-dots', 'radar-n'].forEach(function (id) { if (t) $(id).setAttribute('transform', t); else $(id).removeAttribute('transform'); });
  }

   
  var lastOrient = 0;
  function screenAngle() { return (screen.orientation && screen.orientation.angle) || window.orientation || 0; }
  function onOrientation(e) {
    var h = null;
    if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
    else if (e.absolute && e.alpha != null) h = 360 - e.alpha;
    if (h == null) return;
    heading = (h + screenAngle() + 360) % 360;
    var now = Date.now();
    if (now - lastOrient > 80) { lastOrient = now; orient(); }
  }
  var ORIENT_EVENT = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
  $('compass').addEventListener('change', function () {
    var tg = $('compass');
    if (!tg.checked) { heading = null; window.removeEventListener(ORIENT_EVENT, onOrientation); orient(); return; }
    var ask = window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission ? DeviceOrientationEvent.requestPermission() : Promise.resolve('granted');
    ask.then(function (state) {
      if (state !== 'granted') throw new Error('denied');
      window.addEventListener(ORIENT_EVENT, onOrientation);
      setTimeout(function () { if (tg.checked && heading == null) { tg.checked = false; window.removeEventListener(ORIENT_EVENT, onOrientation); if (UI) UI.toast('البوصلة غير متاحة، الشمال للأعلى', { icon: 'compass' }); } }, 3000);
    }).catch(function () { tg.checked = false; if (UI) UI.toast('لم يُسمح بالبوصلة', { icon: 'warning' }); });
  });

   
  $('locate').addEventListener('click', locate);
  $('refresh').addEventListener('click', locate);
  $('use-saved').addEventListener('click', function () { me = Object.assign({}, saved, {source: 'saved'}); renderNext(); search(); });
   
  var pc = $('pick-city');
  if (pc) pc.addEventListener('click', function () {
    if (!S || !S.pickPlace) return;
    S.pickPlace(function (p) { if (!p || !isFinite(p.lat) || !isFinite(p.lon)) return; saved = { lat: +p.lat, lon: +p.lon }; me = { lat: +p.lat, lon: +p.lon, source: 'saved' }; renderNext(); search(); });
  });
  $('retry').addEventListener('click', search);
  $('widen').addEventListener('click', function () { radius = Number($('widen').getAttribute('data-r')); writeJSON(RADIUS_KEY, radius); search(); });
  $('radius').addEventListener('change', function (e) { radius = Number(e.detail.value); writeJSON(RADIUS_KEY, radius); search(); });
  setSeg();
  if (S) S.on('prayer', renderNext);
  window.addEventListener('jawna-prayer-table', renderNext);
   
  window.addEventListener('jawna-mosque-pin', function (e) { var d = e.detail, best = null, bd = 1e9; mosques.forEach(function (m) { var k = Math.abs(m.lat - d.lat) + Math.abs(m.lon - d.lon); if (k < bd) { bd = k; best = m; } }); var li = best && bd < 0.001 && document.getElementById('m-' + best.id); if (!li) return; li.hidden = false; li.scrollIntoView({ block: 'center', behavior: 'smooth' }); li.classList.remove('m-flash'); void li.offsetWidth; li.classList.add('m-flash'); });
  renderNext();
  setInterval(renderNext, 30000);

   
  var last = readJSON(LAST_KEY, null);
  if (last && last.me && Array.isArray(last.mosques) && last.mosques.length) {
    me = { lat: last.me.lat, lon: last.me.lon, source: 'cache' };
    if (RADII.indexOf(last.radius) >= 0) radius = last.radius;
    mosques = last.mosques; shownR = last.r || 0;
    $('ask').hidden = true; $('results').hidden = false; $('refresh').hidden = false;
    $('where').textContent = 'آخر بحث · ' + ago(last.at);
    setSeg(); renderList(); show('list'); listAt = me; listR = radius;
    if (!navigator.onLine) stale(staleOffline(last.at));
  }
  try {
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'geolocation' }).then(function (p) { if (p.state === 'granted' && navigator.onLine !== false) locate(); }, function () {});
    }
  } catch (e) {}
})();
 
