 
 
 
 
 
(function (root) {
  'use strict';
  if (root.JawnaGroup) return;
  var KEY = 'jawna.reminders', CACHE = 'jawna.today.cache', LINK = 'https://jawna.app/islam/';
  var PR = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  var PN = { fajr: ['الفجر', 'Fajr'], dhuhr: ['الظهر', 'Dhuhr'], asr: ['العصر', 'Asr'], maghrib: ['المغرب', 'Maghrib'], isha: ['العشاء', 'Isha'] };
  function S() { return root.JawnaSettings; }
  function en() { try { return !!S() && S().lang() === 'en'; } catch (e) { return false; } }
  function uiLang() { try { return (S() && S().lang && S().lang()) || 'ar'; } catch (e) { return 'ar'; } }
  function T(a) { try { return S() && S().t ? S().t(a) : a; } catch (e) { return a; } }  
  function L(a, e) { return en() ? e : T(a); }
  function pname(p) { return PN[p] ? (en() ? PN[p][1] : T(PN[p][0])) : ''; }
  function due(p) { return en() ? "It's time for " + pname(p) + ' prayer 🕌' : T('حان الآن وقت صلاة') + ' ' + pname(p) + ' 🕌'; }
  function readJSON(k, fb) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch (e) { return fb; } }
  function cfg() { var g = (readJSON(KEY, {}) || {}).group || {}; return { line: typeof g.line === 'string' ? g.line.trim().slice(0, 140) : '', hadith: g.hadith !== false }; }
  function svg(cls) { return '<svg class="ji' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 19.5c.7-3.4 3.3-5.5 6.5-5.5s5.8 2.1 6.5 5.5"/><path d="M15.5 4.6a3.5 3.5 0 0 1 0 6.8M17.6 14.3c2 .7 3.5 2.6 3.9 5.2"/></svg>'; }

   
  function dayNumber(d) { return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function order(n, seed) { var a = [], r = rng(seed), i, j, t; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function dayKey(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function hadith() {
    var now = new Date(), c = readJSON(CACHE, null);
    

    var lg = uiLang(), mk = function (n) { return (lg === 'en' ? '' : lg + ':') + n; };
    var withMean = function (h) { var m = lg !== 'ar' && c && c.day === dayKey(now) && c.hMean; return m && m.k === mk(h.n) && m.t ? Object.assign({}, h, { mean: m.t }) : h; };
    var HS = '/islam/today/data/hadiths-short.json?v=1aff35acfdd7', src = HS.split('?v=')[1];
    var HT_LANGS = { en: 1, ur: 1, id: 1, bn: 1, tr: 1, fr: 1, ms: 1, fa: 1, ru: 1, es: 1, de: 1 };
    var hk = lg !== 'ar' ? 'e' : 'a', hn = lg !== 'ar' ? 60 : 720, hi = order(hn, 0x4AD17)[dayNumber(now) % hn], chIdx = Math.floor(hi / 16);
     
    function fetchMean(h) {
      if (lg === 'ar' || h.mean || !h.n) return Promise.resolve(h);
      var ml = HT_LANGS[lg] ? lg : 'en';
      var getSlice = function (code) {
        return fetch('/islam/today/data/ht/' + code + '/e' + chIdx + '.json?v=' + src).then(function (r) { return r.ok ? r.json() : null; }).then(function (p) {
          return p && p.src === src && p.t && typeof p.t[h.n] === 'string' && p.t[h.n].trim() ? p.t[h.n].trim() : '';
        }).catch(function () { return ''; });
      };
      return getSlice(ml).then(function (t) { return t || (ml !== 'en' ? getSlice('en') : ''); }).then(function (t) {
        return t ? Object.assign({}, h, { mean: t }) : h;
      });
    }
    if (c && c.day === dayKey(now) && c.hadith && c.hadith.text) return fetchMean(withMean(c.hadith));
     
    return fetch('/islam/today/data/hs/' + hk + chIdx + '.json?v=' + src).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (ch) {
      var x = ch && ch.src === src && ch.n === hn && ch.rows && ch.rows[hi % 16];
      if (!x || typeof x[1] !== 'string' || !x[1].trim()) throw new Error('stale');
      return fetchMean(withMean({ n: x[0], text: x[1], grade: x[2] || '', chapter: x[3] || '' }));
    }).catch(function () {
      return fetch(HS).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
        var pool = lg !== 'ar' && d.en && d.en.length ? d.en : null, n = pool ? pool.length : d.h.length, o = order(n, 0x4AD17), k = o[dayNumber(now) % n], h = d.h[pool ? pool[k] : k];
        return fetchMean(withMean({ n: h[0], text: h[1], grade: d.grades[h[2]] || '', chapter: d.chapters[h[3]] || '' }));
      });
    });
  }

   
  function ensureAdhan() {
    if (root.adhan) return Promise.resolve();
    return new Promise(function (res) {
      var s = document.querySelector('script[src*="/alarm/adhan.min.js"]');
      if (!s) { s = document.createElement('script'); s.src = '/alarm/adhan.min.js?v=7a1a69cd4f59c04e6b41d0f0b6d51178d2c8fe18f41b82dffee1641676aa7822'; s.async = true; document.head.appendChild(s); }  
      s.addEventListener('load', res); s.addEventListener('error', res); setTimeout(res, 6000);
    });
  }
  function times(day) {
    var a = root.adhan; if (!a) return null;
    var s = S(), p = s ? s.place() : readJSON('jawna-alarm-place', null); if (!p || !isFinite(p.lat)) p = { lat: 24.2075, lon: 55.7447 };
    var noon = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 12), t = null;
    try { t = S() && S().prayerTimes ? S().prayerTimes(a, p, noon) : null; } catch (e) { t = null; }
    try { return t || new a.PrayerTimes(new a.Coordinates(p.lat, p.lon), noon, a.CalculationMethod.Dubai()); } catch (e) { return null; }
  }
  function clock0(d) { try { if (S() && S().clock) return S().clock(d); } catch (e) {} var h = d.getHours(); return (h % 12 || 12) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function clock(d) { var c = String(clock0(d)); return uiLang() !== 'ar' ? T(c)   : c.replace(/\s?AM$/, ' ص').replace(/\s?PM$/, ' م'); }  
   
  function prayerLine(hint) {
    var now = new Date(), s = S(), day = s && s.prayerToday ? s.prayerToday(now) : now, t = times(day); if (!t) return hint && PN[hint] ? due(hint) : '';
    var dp = null, next = null;
    PR.forEach(function (p) { var x = t[p]; if (!x) return; var m = (now - x) / 60000; if (m >= 0 && m <= 60 && (!dp || p === hint)) dp = p; if (x > now && !next) next = [p, x, false]; });
    if (dp) return due(dp);
    if (!next) { var tm = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1, 12), t2 = times(tm); if (t2 && t2.fajr) next = ['fajr', t2.fajr, true]; }
    if (!next) return '';
    return en() ? pname(next[0]) + ' prayer ' + (next[2] ? 'tomorrow' : 'today') + ' at ' + clock(next[1]) + ' 🕌'
      : T(next[2] ? 'موعد صلاة {p} غدًا {t}' : 'موعد صلاة {p} اليوم {t}').replace('{p}', pname(next[0])).replace('{t}', clock(next[1])) + ' 🕌';
  }

  function text(hint) {
    var c = cfg();
    return ensureAdhan().then(function () {
      var head = [prayerLine(hint), c.line].filter(Boolean).join('\n');
      var tail = L('تطبيق المطوع:', 'Al Mutawwa app:') + '\n' + LINK;
      if (!c.hadith) return head + '\n\n' + tail;
      return hadith().then(function (h) {
        var sep = /^(ar|ur|fa|ps|ku|sd|ug|pa)$/.test(uiLang()) ? '، ' : ', ';
        var gTxt = h.grade ? (uiLang() === 'ar' ? h.grade : T(h.grade)) : '';
        var src = [gTxt, uiLang() === 'ar' ? h.chapter : ''].filter(Boolean).join(sep);
        if (h.mean) return head + '\n\n' + L('من حديث اليوم:', 'Hadith of the day:') + '\n' + h.mean + '\n\n' + h.text + (src ? '\n[' + src + ']' : '') + '\n\n' + tail;
        return head + '\n\n' + L('من حديث اليوم:', 'Hadith of the day:') + '\n' + h.text + (src ? '\n[' + src + ']' : '') + '\n\n' + tail;
      }, function () { return head + '\n\n' + tail; });
    });
  }

   
  function native() { var C = root.Capacitor; try { return !!(C && C.isNativePlatform && C.isNativePlatform()); } catch (e) { return false; } }
  function toast(m, ic) { if (root.JawnaUI) root.JawnaUI.toast(m, { icon: ic || 'check-circle', ms: 1900 }); }
  function copy(t) {
    var ok = function () { toast(L('تم النسخ', 'Copied')); };
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(ok, fb);
    fb();
    function fb() { var a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { if (document.execCommand('copy')) ok(); else toast(L('تعذر النسخ', 'Could not copy'), 'warning'); } catch (e) { toast(L('تعذر النسخ', 'Could not copy'), 'warning'); } a.remove(); }
  }
  function whatsapp(t) {
    var q = encodeURIComponent(t);
    if (native()) { root.location.href = 'whatsapp://send?text=' + q; return; }  
    var u = 'https://wa.me/?text=' + q, w = null;
    try { w = root.open(u, '_blank'); if (w) w.opener = null; } catch (e) { w = null; }  
    if (!w) root.location.href = u;
  }
  function share(t) {
    var C = root.Capacitor, P = C && C.Plugins && C.Plugins.Share;
    function failed(e) { if (!e || (e.name !== 'AbortError' && !/cancel/i.test(e.message || ''))) toast(L('تعذّرت المشاركة', 'Could not share'), 'warning'); }
    function checked(r) { if (r === false || r && (r.error || r.ok === false || r.success === false)) failed(); }
    if (native() && P && P.share) return P.share({ text: t, dialogTitle: L('تذكير المجموعة', 'Group reminder') }).then(checked, failed);
    if (navigator.share) return navigator.share({ text: t }).then(checked, failed);
    copy(t);
  }

  var css = false;
  function style() {
    if (css) return; css = true;
    var st = document.createElement('style'); st.id = 'jawna-fawz-groupremind-css';
    st.textContent = '.g-share{display:flex;flex-direction:column;gap:12px}' +
      '.g-share__pre{margin:0;padding:12px 14px;max-height:38vh;overflow:auto;border-radius:12px;background:var(--j-fill-3);color:var(--j-label);font:inherit;font-size:var(--j-fs-subhead);line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere;unicode-bidi:plaintext;text-align:start}' +
      '.g-share__row{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
      '.g-share__note{margin:0;padding:0 4px;color:var(--j-label-2);font-size:var(--j-fs-footnote);line-height:1.6}';
    document.head.appendChild(st);
  }
  function btn(cls, label, ic) { var b = document.createElement('button'); b.type = 'button'; b.className = 'j-btn ' + cls; b.innerHTML = ic || ''; b.appendChild(document.createTextNode(label)); return b; }

   
  function open(hint) {
    var UI = root.JawnaUI; style();
    var body = document.createElement('div'); body.className = 'g-share';
    var pre = document.createElement('p'); pre.className = 'g-share__pre'; pre.setAttribute('data-no-i18n', ''); pre.textContent = L('جارٍ التحضير…', 'Preparing…');
    var wa = btn('j-btn--primary j-btn--block', L('إرسال عبر واتساب', 'Send on WhatsApp'));
    var row = document.createElement('div'); row.className = 'g-share__row';
    var sh = btn('j-btn--secondary j-btn--md', L('مشاركة', 'Share')), cp = btn('j-btn--secondary j-btn--md', L('نسخ', 'Copy'));
    row.appendChild(sh); row.appendChild(cp);
    var note = document.createElement('p'); note.className = 'g-share__note'; note.textContent = L('اختر المجموعة في واتساب ثم اضغط إرسال.', 'Pick the group in WhatsApp, then tap send.');
    body.appendChild(pre); body.appendChild(wa); body.appendChild(row); body.appendChild(note);
    var t = null; [wa, sh, cp].forEach(function (b) { b.disabled = true; });
    wa.addEventListener('click', function () { if (t) whatsapp(t); });
    sh.addEventListener('click', function () { if (t) share(t); });
    cp.addEventListener('click', function () { if (t) copy(t); });
    if (UI && UI.sheet) UI.sheet({ title: L('تذكير المجموعة', 'Group reminder'), body: body, detents: ['fit'] });
    return text(hint).then(function (s) { t = s; pre.textContent = s; [wa, sh, cp].forEach(function (b) { b.disabled = false; }); if (!UI || !UI.sheet) share(s); return s; });
  }

  root.JawnaGroup = { text: text, open: open, cfg: cfg, svg: svg, prayerLine: prayerLine };

   
  function wireToday() {
    var b = document.getElementById('h-group'); if (!b || b.dataset.wired) return;
    b.dataset.wired = '1';
    var lab = b.querySelector('.g-lab'); if (lab) lab.textContent = L('للمجموعة', 'To group');
    b.addEventListener('click', function () { open(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireToday); else wireToday();
})(window);
