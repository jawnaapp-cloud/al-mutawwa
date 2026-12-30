 
 
 
 
 
 
 
 
 
 
 
 
 
 
(function (root) {
  'use strict';
  if (root.JawnaTr) return;
  var doc = root.document;
  var KEY = 'jawna.content.tr', SKEY = 'jawna.settings', INDEX_URL = '/islam/i18n/tr-index.json?v=713bd525b1ca', CACHE = 'jawna-tr-v1';  
  var CODE = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$/;
  var AR = /[؀-ۿ]/g, LETTER = /[A-Za-zÀ-ɏ؀-ۿЀ-ӿ]/g;

   
  function store() { try { return root.localStorage || null; } catch (e) { return null; } }
  function readCode() {
    var s = store(), v = null;
    if (s) {
      try { var raw = JSON.parse(s.getItem(SKEY)); if (raw && raw.content && typeof raw.content.tr === 'string') v = raw.content.tr; } catch (e) {}
      if (v == null) { try { v = s.getItem(KEY); } catch (e) {} }
       
      if (v == null && raw && !raw.content && raw.ui && raw.ui.lang === 'en') v = 'en';
    }
    return v && CODE.test(v) ? v : '';
  }
  var cur = readCode(), listeners = [];
  function emit() { listeners.slice().forEach(function (fn) { try { fn(cur); } catch (e) { setTimeout(function () { throw e; }); } }); }
  function check() { var n = readCode(); if (n !== cur) { cur = n; emit(); } }
  function set(code) {
    code = code && CODE.test(code) ? code : '';
    var s = store();
    if (s) { try { if (code) s.setItem(KEY, code); else s.removeItem(KEY); } catch (e) {} }
    var S = root.JawnaSettings;
    if (S) { try { S.set('content.tr', code); } catch (e) {} }
    else if (s) {
       
      try { var raw = JSON.parse(s.getItem(SKEY)); if (raw && raw.content && typeof raw.content === 'object') { raw.content.tr = code; s.setItem(SKEY, JSON.stringify(raw)); } } catch (e) {}
    }
    check();
  }
  function on(fn) { listeners.push(fn); return function () { var i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); }; }
  if (root.addEventListener) {
    root.addEventListener('storage', function (e) { if (e.key && e.key.indexOf('jawna.quran.edition.') === 0) emit(); else if (!e.key || e.key === KEY || e.key === SKEY) check(); });
    root.addEventListener('pageshow', check);
    root.addEventListener('jawna-settings', check);
    if (doc) doc.addEventListener('visibilitychange', function () { if (!doc.hidden) check(); });
  }

   
  function cachedJSON(url, mode) {
     
    var base = url.split('?')[0];
    var opened = root.caches ? root.caches.open(CACHE).catch(function () { return null; }) : Promise.resolve(null);
    function net(c) {
      var previous = c && c.keys(url, { ignoreSearch: true }).catch(function () { return []; });
      return fetch(url, mode === 'swr' ? { cache: 'no-cache' } : undefined).then(function (r) {
        if (!r.ok) throw new Error(String(r.status));
        var copy = c && r.clone();
        return r.json().then(function (data) {
          if (c) c.put(url, copy).then(function () { return previous; }).then(function (keys) {
            var saved = new URL(url, location.href).href;
            return Promise.all(keys.map(function (key) { if (key.url !== saved) return c.delete(key); }));
          }).catch(function () {});
          return data;
        });
      });
    }
    return opened.then(function (c) {
      if (!c) return net(null);
      if (mode === 'swr') return c.match(base, { ignoreSearch: true }).then(function (m) {
        if (!m) return net(c);
        net(c).catch(function () {});
        return m.json();
      });
      return c.match(url).then(function (m) { return m ? m.json() : net(c).catch(function (err) {  
        return c.match(base, { ignoreSearch: true }).then(function (o) { if (o) return o.json(); throw err; });
      }); });
    });
  }
  function valid(e) { return e && typeof e === 'object' && CODE.test(e.code) && e.items && typeof e.items === 'object' && e.name; }
  var idxP = null;
  function index() {
    if (!idxP) idxP = cachedJSON(INDEX_URL, 'cache').then(function (j) {
      var list = (j && Array.isArray(j.languages) ? j.languages : []).filter(valid);
      list.forEach(function (e) {
        e.dir = e.dir === 'rtl' ? 'rtl' : 'ltr';
        e._flag = {}; (Array.isArray(e.flagged) ? e.flagged : []).forEach(function (id) { e._flag[id] = 1; });
      });
      return list;
    }).catch(function () { idxP = null; return []; });
    return idxP;
  }
  function entry(code) {
    code = code === undefined ? cur : code;
    if (!code) return Promise.resolve(null);
    return index().then(function (list) { for (var i = 0; i < list.length; i++) if (list[i].code === code) return list[i]; return null; });
  }
  var files = {};
  function file(e, kind, name) {
    var it = e && e.items && e.items[kind];
    if (!it || !it.path) return Promise.reject(new Error('n/a'));
    var qe = kind === 'quran' ? quranEdition(e) : null;
    var path = (qe ? qe.path : it.path) + name, was = path + '?v=' + encodeURIComponent(it.rev || e.rev || '1'), url = qe && qe.rev ? path + '?v=' + encodeURIComponent(qe.rev) : was;
    

    if (!files[url]) files[url] = (url !== was && root.FawzFresh ? root.FawzFresh(path, qe.rev) : Promise.resolve(true)).then(function (ok) { if (!ok) delete files[url]; return cachedJSON(ok ? url : was, 'cache'); }).catch(function (err) { delete files[url]; throw err; });
    return files[url];
  }
  function quranEdition(e) {
    var q = e && e.items && e.items.quran, list = q && q.editions;
    if (!list || !list.length) return null;
    var id = q.default;
    try { id = root.localStorage.getItem('jawna.quran.edition.' + e.code) || id; } catch (_) {}
    return list.filter(function (x) { return x.id === id; })[0] || list.filter(function (x) { return x.id === q.default; })[0] || list[0];
  }
  function setQuranEdition(e, id) {
    var q = e && e.items && e.items.quran;
    if (!q || !q.editions || !q.editions.some(function (x) { return x.id === id; })) return;
    try { root.localStorage.setItem('jawna.quran.edition.' + e.code, id); } catch (_) {}
    emit();
  }
  function pad3(n) { return ('00' + n).slice(-3); }
  

  var NUMD = '0-9\u0660-\u0669\u06F0-\u06F9\u0966-\u096F\u09E6-\u09EF\u0AE6-\u0AEF\u0BE6-\u0BEF', NUMRE = new RegExp('^\\s*(?:\\[\\d{1,3}[.:]([' + NUMD + ']{1,3})\\]|\\(([' + NUMD + ']{1,3})\\)|([' + NUMD + ']{1,3})\\s*[.)\\-])\\s*');
  function digits(t) { var n = 0; for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i), b = [48, 0x660, 0x6F0, 0x966, 0x9E6, 0xAE6, 0xBE6].filter(function (z) { return c >= z && c <= z + 9; })[0]; n = n * 10 + (c - b); } return n; }
  function dropNum(t, n) { if (typeof t !== 'string') return t; var m = NUMRE.exec(t); return m && digits(m[1] || m[2] || m[3]) === n ? t.slice(m[0].length) : t; }
  function quran(e, s) { return file(e, 'quran', pad3(s) + '.json').then(function (a) { if (Array.isArray(a) && !a._jn) { a.forEach(function (r, i) { if (Array.isArray(r)) r[0] = dropNum(r[0], i + 1); }); try { Object.defineProperty(a, '_jn', { value: 1 }); } catch (_) {} } return a; }); }
  function hadithBook(e, b) { return file(e, 'hadith', 'book-' + Math.max(0, b) + '.json'); }
  function titles(e) { return e && e.items && e.items.hadith && e.items.hadith.titles ? file(e, 'hadith', 'titles.json') : Promise.reject(new Error('n/a')); }
   
  var editionHistory = {"en":{"version":"202611170612","ids":[1258,11185,10178,8403,2656,6936,9445,10179,13621,22,418,1856,1964,6617,8336,12015,1817,9076,9777,13392,4419,10197,12061,2221,11619],"narrators":[11619]},"ur":{"version":"202611161952","ids":[1258,11185,10178,2656,13621,22,418,1856,1964,6617,8336,12015,1817,9076,9777,13392,4419,10197]},"id":{"version":"202611162309","ids":[1258,11185,10178,8403,1622,2656,9445,10179,22,418,1856,1964,6617,8336,12015,1817,9777,13392,4419,12061,2221]},"bn":{"version":"202611170422","ids":[1258,11185,8403,6936,9445,10179,13621,22,418,1856,1964,6617,8336,12015,1817,9076,9777,13392,4419,10197,12061]},"tr":{"version":"202611170524","ids":[1258,11185,8403,1622,2656,6936,9445,13621,22,418,1856,1964,6617,8336,12015,1817,9076,9777,13392,4419,12061,2221,11619,15002,15458,1858,13731],"narrators":[11619,15002,15458,1858,13731]},"fr":{"version":"202611170737","ids":[11185,10178,1622,2656,6936,9445,10179,13621,22,418,1856,1964,6617,8336,12015,1817,9076,9777,13392,4419,10197,12061,1858,14484],"narrators":[1858,14484]},"fa":{"version":"202611170939","ids":[1258,11185,10178,8403,1622,2656,6936,9445,10179,13621,22,418,1856,1964,6617,8336,12015,1817,9076,9777,13392,4419,10197,12061]},"ru":{"version":"202611171021","ids":[1258,11185,10178,1622,2656,6936,9445,10179,13621,22,418,1856,1964,6617,8336,12015,1817,9076,9777,13392,4419,10197,12061,2221,1416,14961,210,9842,14773,2661,13707],"narrators":[1416,14961,210,9842,14773,2661,13707]},"es":{"version":"202611171247","ids":[1258,11185,1622,2656,6936,9445,10179,13621,22,418,1856,1964,6617,8336,12015,1817,9076,9777,13392,4419,10197,12061,2221,5705],"narrators":[5705]},"de":{"version":"202611171207","ids":[1258,1622,2656,6936,9445,10179,13621,22,418,1856,1964,6617,8336,12015,1817,9076,9777,13392,4419,10197,12061]},"az":{"version":"7a5316d00ae167fd","ids":[1258]},"sq":{"version":"9d4d06802992a916","ids":[1258,8403]},"ps":{"version":"f571eea271e82eda","ids":[1258,8403]},"hi":{"version":"ecf73c7d7df312ac","ids":[1258,11185,10178,8403,2221]},"sw":{"version":"4c67a51a81bef486","ids":[1258,8403]},"ha":{"version":"46470d8058a86eee","ids":[1258,11185,10178,8403]},"ku":{"version":"a758e5931e8f0a5d","ids":[1258,11185,10178,8403]},"ms":{"version":"202611170816","ids":[1622,2656,6936,9445,10179,13621,22,418,1856,1964,6617,8336,12015,1817,9076,9777,13392,4419,10197,12061]}};
  function flagged(e, id) {
    if (e && e._flag && e._flag[id]) return true;
    var record = e && editionHistory[e.code], book = e && e.items && e.items.hadith;
    if (!record || !book || typeof id !== 'string' || id.slice(0, 2) !== 'h:') return false;
    return String(book.rev || e.rev || '1') === record.version && record.ids.indexOf(Number(id.slice(2))) >= 0;
  }
   
  function usable(e, text, allowArabic) {
    if (typeof text !== 'string' || !text.trim()) return false;
    if (allowArabic || !e || e.dir === 'rtl') return true;
    var letters = (text.match(LETTER) || []).length, ar = (text.match(AR) || []).length;
    return !letters || ar / letters < 0.25;
  }

   
  var ICON = '<svg class="jtr-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 5.5h9M8 3.5v2M5.2 5.5c.9 3.2 3 5.6 5.8 6.8M10.8 5.5c-.8 3.4-3 6-6.3 7.4"/><path d="m12.5 20.5 4-9.5 4 9.5M13.9 17.3h5.2"/></svg>';
  var INFO = '<svg class="jtr-ic jtr-ic--sm" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><path d="M12 7.6v.2" stroke-width="2.4"/></svg>';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
   
  function E(ar, en) { var S = root.JawnaSettings; return S && S.lang && S.lang() === 'en' ? en : ar; }
  function uiText(s) { var S = root.JawnaSettings; if (S && S.lang && S.lang() === 'en') return {'الترجمة غير متاحة لهذا النص':"Translation unavailable for this text",'النص العربي هو المرجع':'The Arabic text is the reference','عن الترجمة':'About the translation','ترجمة معاني القرآن':'Translation of the meanings of the Quran'}[s] || S.t(s); return S && S.t ? S.t(s) : s; }
  function attrs(e) { return e ? ' dir="' + e.dir + '" lang="' + esc(e.code) + '"' : ''; }
  function label(e) { return 'الترجمة · ' + (e ? e.name : ''); }
  function pillHTML(e, kind, book, id) {
    var qe = !kind && quranEdition(e);
    if (qe) return '<button type="button" class="jtr-pill jtr-pill--published" data-jtr-info="' + esc(e.code) + '" data-jtr-kind="quran" aria-label="' + esc(qe.title) + '">' + INFO + '<span' + attrs(e) + '>' + esc(qe.title) + '</span></button>';
     
    var hn = e && e.items && e.items.hadith, txt = kind === 'he' ? hn && hn.heNote : kind === 'hadith' ? hn && hn.note : '';
    var locator = kind === 'he' && Number.isInteger(book) && Number.isInteger(id) ? ' data-jtr-locator="' + book + ':' + id + '"' : '';
    if (txt) return '<button type="button" class="jtr-pill" data-jtr-info="' + esc(e.code) + '" data-jtr-kind="' + (kind === 'he' ? 'he' : 'hadith') + '"' + locator + ' aria-label="' + esc(txt) + '">' + INFO + '<span' + attrs(e) + '>' + esc(kind === 'hadith' ? String(txt).split(' · ')[0] : txt) + '</span></button>';  
    return '<button type="button" class="jtr-pill" data-jtr-info="' + esc(e ? e.code : '') + '" aria-label="' + E('ترجمة آلية، قد تحتوي على أخطاء. اعرف المزيد', 'Machine translation, may contain mistakes. Learn more') + '">' + INFO + '<span>' + E('ترجمة آلية · قد تحتوي على أخطاء', 'Machine translation · may contain mistakes') + '</span></button>';
  }
  function naHTML() { return '<p class="jtr-na">' + esc(uiText("الترجمة غير متاحة لهذا النص")) + '</p>'; }

  var css =
    ".jtr-ic{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.jtr-ic--sm{width:14px;height:14px}.jtr-text{margin:0;font-family:-apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",Roboto,\"Helvetica Neue\",Arial,sans-serif;font-size:var(--jtr-fs,16px);line-height:1.62;letter-spacing:0;text-align:start;white-space:pre-line;overflow-wrap:anywhere;font-kerning:normal}@font-face{font-family:jtr-saw;src:local(\"Noto Naskh Arabic\"),local(\"Geeza Pro\"),local(\"Segoe UI\"),local(\"Arial\"),local(\"Noto Sans Arabic\"),local(\"NotoNaskhArabic-Regular\"),local(\"DejaVu Sans\");unicode-range:U+FDFA}.jtr-text:lang(ur),.jtr-text:lang(fa),.jtr-text:lang(ps),.jtr-text:lang(pa){font-family:jtr-saw,\"Noto Nastaliq Urdu\",\"Jameel Noori Nastaleeq\",\"Geeza Pro\",\"Noto Naskh Arabic\",serif;line-height:2.15}.jtr-pill{position:relative;display:inline-flex;align-items:center;gap:5px;min-height:26px;margin:0;padding:3px 10px;border:0;border-radius:999px;background:var(--j-fill-3,var(--s-fill,rgba(118,118,128,.12)));color:var(--j-label-2,var(--s-ink2,var(--muted,#6c6c70)));font:600 12px/1.3 \"Noto Naskh Arabic\",\"Geeza Pro\",\"Segoe UI\",Tahoma,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:opacity .15s,transform .15s}.jtr-pill::after{content:\"\";position:absolute;inset:-9px -4px}.jtr-pill:active{opacity:.6;transform:scale(.97)}.jtr-pill:focus-visible{outline:2px solid var(--j-tint,var(--accent,#0e7d57));outline-offset:2px}.jtr-na{margin:0;color:var(--j-label-2,var(--s-ink2,var(--muted,#6c6c70)));font-size:13px;line-height:1.6}.jtr-skel{display:block;height:.9em;margin:.45em 0;border-radius:6px;background:linear-gradient(90deg,var(--j-fill-3,rgba(118,118,128,.12)) 25%,var(--j-fill-2,rgba(118,118,128,.2)) 50%,var(--j-fill-3,rgba(118,118,128,.12)) 75%);background-size:200% 100%;animation:jtr-sh 1.3s linear infinite}@keyframes jtr-sh{to{background-position:-200% 0}}.jtr-bd{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.34);opacity:0;transition:opacity .3s ease}.jtr-bd.in{opacity:1}.jtr-sh{position:fixed;left:0;right:0;bottom:0;z-index:61;max-width:560px;margin:0 auto;max-height:88dvh;overflow:auto;overscroll-behavior:contain;background:var(--s-bg,var(--j-bg,#f2f2f7));color:var(--s-ink,var(--j-label,#000));border-radius:16px 16px 0 0;box-shadow:0 -12px 40px rgba(0,0,0,.2);padding:8px 16px calc(18px + env(safe-area-inset-bottom));transform:translateY(100%);transition:transform .45s cubic-bezier(.32,.72,0,1);font-family:\"Noto Naskh Arabic\",\"Geeza Pro\",\"Segoe UI\",Tahoma,sans-serif}.jtr-sh.in{transform:none}.jtr-sh__grab{width:36px;height:5px;margin:0 auto 8px;border-radius:3px;background:var(--s-sep,rgba(60,60,67,.3))}.jtr-sh__head{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;margin-bottom:4px}.jtr-sh__head h2{grid-column:2;margin:0;text-align:center;font-size:17px;font-weight:700}.jtr-sh__x{grid-column:3;justify-self:end;display:grid;place-items:center;width:30px;height:30px;padding:0;border:0;border-radius:50%;background:var(--s-fill,rgba(118,118,128,.12));color:var(--s-ink2,#6c6c70);cursor:pointer}.jtr-sh__x svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round}.jtr-info{padding:2px 0 4px}.jtr-info__hero{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;margin:6px 0 16px}.jtr-info__badge{display:grid;place-items:center;width:56px;height:56px;border-radius:16px;background:linear-gradient(160deg,#0d4a37,#06281e);color:#f4e7c5;box-shadow:0 8px 20px -10px rgba(6,40,30,.7)}.jtr-info__badge .jtr-ic{width:30px;height:30px;stroke-width:1.6}.jtr-info__title{margin:4px 0 0;font-size:20px;font-weight:800}.jtr-info__lead{margin:0;color:var(--j-label-2,var(--s-ink2,#6c6c70));font-size:15px;line-height:1.7}.jtr-info__card{background:var(--j-surface,var(--s-cell,#fff));border-radius:12px;overflow:hidden;margin:0 0 12px}.jtr-info__row{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;position:relative}.jtr-info__row+.jtr-info__row::before{content:\"\";position:absolute;top:0;inset-inline:52px 0;height:.5px;background:var(--j-separator,var(--s-sep,rgba(60,60,67,.24)))}.jtr-info__row .jtr-dot{flex:none;display:grid;place-items:center;width:26px;height:26px;margin-top:2px;border-radius:8px;color:#fff}.jtr-info__row .jtr-dot svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.jtr-info__row b{display:block;font-size:15px;font-weight:700;line-height:1.5}.jtr-info__row span{display:block;color:var(--j-label-2,var(--s-ink2,#6c6c70));font-size:14px;line-height:1.7}.jtr-info__meta{margin:4px 16px 14px;color:var(--j-label-2,var(--s-ink2,#6c6c70));font-size:13px;line-height:1.7}.jtr-info__btn{display:flex;align-items:center;justify-content:center;min-height:50px;border-radius:12px;background:var(--j-surface,var(--s-cell,#fff));color:var(--j-tint,var(--tint-ink,var(--accent,#0e7d57)));font-size:16px;font-weight:700;text-decoration:none}.jtr-info__btn:active{opacity:.6}";
  css += '.jtr-pill--published{max-width:100%;white-space:normal;text-align:start}.jtr-pill--published span{min-width:0;overflow-wrap:anywhere}.jtr-edition{display:block;width:100%;min-height:44px;margin-bottom:16px;font:inherit;color:inherit;max-width:100%}';
  function injectCSS() {
    if (!doc || doc.getElementById('jtr-css')) return;
    var st = doc.createElement('style'); st.id = 'jtr-css'; st.textContent = css; (doc.head || doc.documentElement).appendChild(st);
  }

  function fmtDate(iso) { try { return new Date(iso + 'T12:00:00').toLocaleDateString(E('ar-EG', 'en-GB'), { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return iso || ''; } }
  function publishedInfo(e) {
    var qe = quranEdition(e), q = e.items.quran, box = doc.createElement('div'); box.className = 'jtr-info';
    box.innerHTML = '<div class="jtr-info__hero"><span class="jtr-info__badge">' + ICON + '</span><p class="jtr-info__title">' + esc(uiText('ترجمة معاني القرآن')) + '</p><p class="jtr-info__lead">' + esc(uiText('النص العربي هو المرجع')) + '</p></div>';
    var select = doc.createElement('select'); select.className = 'jtr-edition'; select.setAttribute('aria-label', uiText('ترجمة معاني القرآن')); select.setAttribute('data-no-i18n', '');
    q.editions.forEach(function (x) { var o = doc.createElement('option'); o.value = x.id; o.textContent = x.title; select.appendChild(o); }); select.value = qe.id; box.appendChild(select);
    var meta = doc.createElement('div'); meta.className = 'jtr-info__meta'; meta.setAttribute('data-no-i18n', '');
    function describe(x) {
      meta.innerHTML = '<p><b>' + esc(x.title) + '</b></p><p>' + esc(x.publisher) + '</p><p><a href="' + esc(x.url) + '" target="_blank" rel="noopener noreferrer">' + esc(x.source) + '</a> · ' + esc(x.version) + '</p><p>' + esc(x.licence) + '</p><p><a href="' + esc(x.licence_url) + '" target="_blank" rel="noopener noreferrer">' + esc(x.source) + ' — Terms</a></p>';
    }
    describe(qe); select.addEventListener('change', function () { setQuranEdition(e, select.value); describe(quranEdition(e)); }); box.appendChild(meta);
    var back = doc.createElement('a'); back.className = 'jtr-info__btn'; back.href = '/islam/settings/#content-tr'; back.textContent = E('تغيير لغة الترجمة أو إيقافها', 'Change or turn off the translation'); box.appendChild(back); return box;
  }
   
  var publisherVersions = {"en":"d227d652f7425ff4","ur":"6f057d65b122afbf","id":"f65ea172a6eccab1","bn":"7d2e4b952caa85a4","tr":"1422a4eaf0337906","fr":"b1093656f57d609e","ms":"d74ccd27bfdee638","fa":"ccd8cc72d2a22586","ru":"43c0595cbf96f99c","es":"0302522038dd4e98","de":"de62c7a302ac92c1","az":"05a17af7421415d1","sq":"a0d5369fb34a5924","uz":"2597ac4a16d50291","ps":"582dd0e8d6e18aa7","hi":"6479e4912e650c53","sw":"8314ab94e27c0342","so":"24e6d5562571e5f3","ha":"9f04845732be982c","ku":"38d1845a73564e7b"};
  var publisherMaps = {};
  function attachPublisherLink(box, e, locator) {
    if (!e || !locator || !root.crypto || !root.crypto.subtle || !root.TextEncoder) return;
    var ref = /^(\d{1,3}):(\d{1,6})$/.exec(locator);
    var version = publisherVersions[e.code], anchor = box.querySelector('[data-jtr-publisher]');
    if (!ref || !version || !anchor) return;
    var book = Number(ref[1]), id = Number(ref[2]);
    if (!publisherMaps[e.code]) {
      var url = '/islam/hadith/sources/' + e.code + '.json?v=' + version;
      publisherMaps[e.code] = cachedJSON(url, 'cache').catch(function (err) {
        delete publisherMaps[e.code]; throw err;
      });
    }
    Promise.all([publisherMaps[e.code], hadithBook(e, book)]).then(function (values) {
      var row = values[0][id], pack = values[1];
      if (!Array.isArray(row) || !/^\d{1,8}$/.test(String(row[0])) || !/^[a-f0-9]{64}$/.test(row[1])) return;
      if (!pack || !Array.isArray(pack._he) || pack._he.indexOf(id) < 0 || typeof pack[id] !== 'string') return;
      return root.crypto.subtle.digest('SHA-256', new root.TextEncoder().encode(pack[id])).then(function (digest) {
        var hex = Array.prototype.map.call(new Uint8Array(digest), function (b) { return ('0'+b.toString(16)).slice(-2); }).join('');
        if (hex !== row[1]) return;
        anchor.href = 'https://hadeethenc.com/' + e.code + '/browse/hadith/' + row[0];
        anchor.appendChild(doc.createTextNode(' · ' + row[0]));
      });
    }).catch(function () {});
  }
  function infoBody(e, kind, locator) {
    if (kind === 'quran' && quranEdition(e)) return publishedInfo(e);
    var box = doc.createElement('div'); box.className = 'jtr-info';
    var langAr = e ? (e.ar || e.name) : '';
    var partialHadith = kind === 'hadith' && e && e.items.hadith && e.items.hadith.partial;
    function row(color, icon, title, text) {
      return '<div class="jtr-info__row"><span class="jtr-dot" style="background:' + color + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + icon + '</svg></span><div><b>' + title + '</b><span>' + text + '</span></div></div>';
    }
    box.innerHTML =
      '<div class="jtr-info__hero"><span class="jtr-info__badge">' + ICON + '</span><p class="jtr-info__title">' + E('ترجمة آلية', 'Machine translation') + '</p>' +
      '<p class="jtr-info__lead">' + (partialHadith ? E('هذه ترجمة آلية لنص الحديث عن العربية، ولم تُراجع بشريًا. النص العربي هو المرجع.', 'This is a machine translation of the hadith text from Arabic, not yet reviewed by a person. The Arabic text is the reference.') : e && e.items && e.items.hadith && e.items.hadith.by === 'fawz' ? E('تُرجمت نصوص الأحاديث إلى ' + esc(langAr) + ' في فوز بالذكاء الاصطناعي عن العربية مباشرة، مع مسرد ثابت للمصطلحات ومراجعة ثانية بنموذج آخر، دون مراجعة بشرية بعد. الترجمات البشرية من موسوعة الأحاديث النبوية (HadeethEnc.com) تظهر باسمها.', 'The hadith texts were translated into ' + esc(e.name) + ' by Al Mutawwa with AI, straight from the Arabic, with a fixed glossary of terms and a second check by another model. No human review yet. Human translations from HadeethEnc.com show their own name.') : E('تُرجمت هذه النصوص إلى ' + esc(langAr) + ' بنموذج ذكاء اصطناعي يعمل محليًا على أجهزتنا، دون مراجعة بشرية بعد.', 'These texts were translated into ' + esc(e ? e.name : '') + ' by an AI model running on our own machines. No human review yet.')) + '</p></div>' +
      '<div class="jtr-info__card">' +
      row('var(--j-c-emerald,#0e7d57)', '<path d="M6 4.5h9l3 3V19.5H6z"/><path d="M9 11h6M9 14.5h6"/>', uiText('النص العربي هو المرجع'), E('الترجمة تعين على الفهم فقط، وقد تخطئ في المعنى أو الأسماء أو المصطلحات الشرعية. عند أي شك ارجع إلى العربية وإلى أهل العلم.', 'The translation only helps you understand. It can get a meaning, a name or a religious term wrong. When in doubt, go back to the Arabic and to people of knowledge.')) +
      row('var(--j-c-blue,#0064d1)', '<path d="M4 6h16M4 12h16M4 18h10"/>', E('ما الذي يُترجم', 'What is translated'), E('التفسير المختصر ومعاني الكلمات (الدرر السنية)، ونصوص الأحاديث وعناوين الكتب والأبواب. الآيات والواجهة تبقى بالعربية.', 'The short tafsir and word meanings (Dorar.net), the hadith texts and the book and chapter titles. The Quran text stays in Arabic.')) +
      row('var(--j-c-orange,#c25e00)', '<path d="M12 4 3.5 19h17z"/><path d="M12 10v4.2M12 16.8v.2"/>', E('ما لم نتحقق منه مخفي', 'Unchecked text stays hidden'), E('النصوص التي رصدنا في ترجمتها خللًا تظهر بعبارة «الترجمة غير متاحة لهذا النص».', 'Texts where we found a problem in the translation show “Translation unavailable for this text”.')) +
      '</div>' +
      '<p class="jtr-info__meta">' + (e ? '<bdi dir="ltr">' + esc(e.name) + (e.model ? ' · ' + esc(e.model) : '') + '</bdi>' : '') + (e && e.built ? ' · <bdi>' + esc(fmtDate(e.built)) + '</bdi>' : '') + '</p>' +
      '<a class="jtr-info__btn" href="/islam/settings/#content-tr">' + E('تغيير لغة الترجمة أو إيقافها', 'Change or turn off the translation') + '</a>';
    if (kind === 'he') {
      box.innerHTML = '<div class="jtr-info__hero"><span class="jtr-info__badge">' + ICON + '</span><p class="jtr-info__title">HadeethEnc.com</p><p class="jtr-info__lead">' + esc(uiText('النص العربي هو المرجع')) + '</p></div>';
      var credit = doc.createElement('p'); credit.className = 'jtr-info__meta'; credit.setAttribute('data-no-i18n', '');
      credit.innerHTML = 'Hadith translation: <a data-jtr-publisher href="https://hadeethenc.com/" target="_blank" rel="noopener noreferrer">HadeethEnc.com — Encyclopedia of Translated Prophetic Hadiths</a>. <a href="https://hadeethenc.com/en/home/about/terms" target="_blank" rel="noopener noreferrer">Source and republication information</a>. Translation text retained unchanged. HadeethEnc API v1, snapshot 2026-11-16; the API supplies no per-translation revision number.';
      var uiLanguage = root.JawnaSettings && root.JawnaSettings.lang ? root.JawnaSettings.lang() : doc.documentElement.lang;
      var editionId = typeof locator === 'string' && /^\d{1,3}:(\d{1,6})$/.exec(locator);
      var differentEdition = editionId && flagged(e, 'h:' + editionId[1]);
      if (uiLanguage === 'ar') {
        credit.innerHTML = '<a data-jtr-publisher href="https://hadeethenc.com/" target="_blank" rel="noopener noreferrer">موسوعة الأحاديث النبوية المترجمة</a> · <a href="https://hadeethenc.com/ar/home/about/terms" target="_blank" rel="noopener noreferrer">شروط إعادة النشر</a>';
        credit.appendChild(doc.createTextNode(' · نُقل نص الترجمة عن الموسوعة كما هو، بتاريخ ١٦ نوفمبر ٢٠٢٦.'));
      }
      var history = e && editionHistory[e.code], book = e && e.items && e.items.hadith;
      var narrator = differentEdition && book && (book.attributionReview && book.attributionReview[editionId[1]]
        || history && history.narrators && String(book.rev || e.rev || '1') === history.version && history.narrators.indexOf(Number(editionId[1])) >= 0);
      if (narrator) {
        box.querySelector('.jtr-info__lead').textContent = uiLanguage === 'ar' ? 'تخضع نسبة الحديث إلى راويه في هذه الترجمة للمراجعة.' : uiLanguage === 'en' ? 'The narrator attribution in this translation is under review.' : uiText('الترجمة غير متاحة لهذا النص');
      } else if (differentEdition && (uiLanguage === 'ar' || uiLanguage === 'en')) {
        box.querySelector('.jtr-info__lead').textContent = uiLanguage === 'ar' ? 'تختلف رواية الموسوعة عن رواية هذه الطبعة. يمكنك قراءة نص الموسوعة من الرابط أدناه.' : 'The publisher translates a different version of this narration. You can read that version at the link below.';
      }
      box.appendChild(credit);
      attachPublisherLink(box, e, locator);
    }
    return box;
  }
  function ownSheet(title, body) {
    var bd = doc.createElement('div'); bd.className = 'jtr-bd';
    var sh = doc.createElement('section'); sh.className = 'jtr-sh'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-label', title);
    sh.innerHTML = '<div class="jtr-sh__grab" aria-hidden="true"></div><div class="jtr-sh__head"><h2></h2><button type="button" class="jtr-sh__x" aria-label="إغلاق"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg></button></div>';
    sh.querySelector('h2').textContent = title;
    sh.appendChild(body);
    var prev = doc.activeElement;
    function close() {
      sh.classList.remove('in'); bd.classList.remove('in'); doc.removeEventListener('keydown', key);
      setTimeout(function () { sh.remove(); bd.remove(); try { prev && prev.focus && prev.focus({ preventScroll: true }); } catch (e) {} }, 420);
    }
    function key(e) { if (e.key === 'Escape') close(); }
    bd.addEventListener('click', close); sh.querySelector('.jtr-sh__x').addEventListener('click', close);
    doc.addEventListener('keydown', key);
    doc.body.appendChild(bd); doc.body.appendChild(sh);
    requestAnimationFrame(function () { requestAnimationFrame(function () { bd.classList.add('in'); sh.classList.add('in'); sh.querySelector('.jtr-sh__x').focus({ preventScroll: true }); }); });
    return { close: close, el: sh };
  }
  function showInfo(code, kind, locator) {
    injectCSS();
    return entry(code || cur).then(function (e) {
      var body = infoBody(e, kind, locator), UI = root.JawnaUI;
      if (UI && UI.sheet) return UI.sheet({ title: uiText('عن الترجمة'), body: body, detents: ['fit'] });
      return ownSheet(uiText('عن الترجمة'), body);
    });
  }
  if (doc) {
    injectCSS();
    doc.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest && ev.target.closest('[data-jtr-info]');
      if (!b) return;
      ev.preventDefault(); ev.stopPropagation();
      showInfo(b.getAttribute('data-jtr-info'), b.getAttribute('data-jtr-kind'), b.getAttribute('data-jtr-locator'));
    }, true);
  }

  root.JawnaTr = {
    KEY: KEY,
    lang: function () { return cur; }, set: set, on: on,
    index: index, entry: entry, quran: quran, dropNum: dropNum, quranEdition: quranEdition, setQuranEdition: setQuranEdition, hadithBook: hadithBook, titles: titles,
    flagged: flagged, usable: usable,
    ICON: ICON, attrs: attrs, label: label, pillHTML: pillHTML, naHTML: naHTML, showInfo: showInfo, esc: esc
  };
})(typeof window !== 'undefined' ? window : globalThis);
