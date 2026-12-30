 
 
 
 
 
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var surahs = {}, loading = {}, legacy = null, legacyP = null;
  var CACHE = 'jawna-quran-tx-v1', BASE = '/quran/data/tx/dorar-mukhtasar/', REV = '1';
  var digits = '٠١٢٣٤٥٦٧٨٩';
  var TR = window.JawnaTr || null;
  function pad(n) { return ('00' + n).slice(-3); }
  function cachedFetch(url) {
    var store = window.caches ? caches.open(CACHE).catch(function () { return null; }) : Promise.resolve(null);
    function net(c) {
      var previous = c && c.keys(url, { ignoreSearch: true }).catch(function () { return []; });
      return fetch(url).then(function (r) {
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
    return store.then(function (c) {
      if (!c) return net(null);
      function refresh() {
        return net(c).catch(function (err) {
          return c.match(url, { ignoreSearch: true }).then(function (m) { if (!m) throw err; return m.json(); });
        });
      }
      return c.match(url).then(function (m) { return m ? m.json() : refresh(); });
    });
  }
   
  function loadLegacyLocal() {
    if (legacy) return Promise.resolve(legacy);
    if (!legacyP) {
      var fromCache = window.caches ? caches.match('/quran/data/muharrar.json', { ignoreSearch: true }).then(function (m) { return m ? m.json() : null; }).catch(function () { return null; }) : Promise.resolve(null);
      legacyP = fromCache.then(function (j) {
        if (j && j.dorar) { legacy = j; return j; }
        if (window.Capacitor && navigator.onLine === false) {
          return fetch('/quran/data/muharrar.json?v=db24a13d19ac').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) { if (d && d.dorar) legacy = d; return d; });
        }
        return null;
      }).catch(function () { legacyP = null; return null; });
    }
    return legacyP;
  }
  function loadSurah(s) {
    if (surahs[s]) return Promise.resolve(surahs[s]);
    if (legacy && legacy.dorar && legacy.dorar[s]) { surahs[s] = legacy.dorar[s]; return Promise.resolve(surahs[s]); }
    if (!loading[s]) {
      loading[s] = cachedFetch(BASE + pad(s) + '.json?v=' + REV).then(function (j) {
        if (!j || typeof j !== 'object') throw new Error('bad');
        surahs[s] = j;
        delete loading[s];
        return j;
      }).catch(function (err) {
        delete loading[s];
        return loadLegacyLocal().then(function (lg) {
          var sd = lg && lg.dorar && lg.dorar[s];
          if (!sd) throw err;
          surahs[s] = sd;
          return sd;
        });
      });
    }
    return loading[s];
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function read(k) { try { return localStorage.getItem('jawna.quran.' + k); } catch (_) { return null; } }
  function write(k, v) { try { if (v) localStorage.setItem('jawna.quran.' + k, v); else localStorage.removeItem('jawna.quran.' + k); } catch (_) {} }

  var style = document.createElement('style');
  style.textContent = ".mh-fn{margin:8px 0 2px}.mh-fn summary{cursor:pointer;font-size:13px;font-weight:600;color:var(--muted);list-style-position:inside}.mh-fn__t{white-space:pre-line;font-size:14px;line-height:1.7;color:var(--muted);margin-top:6px;max-height:40vh;overflow:auto}.mh-box{white-space:pre-line}.mh-sec{margin-top:14px}.mh-sec+.mh-sec{padding-top:12px;border-top:1px dashed var(--line,#ccc)}.mh-sec h3{margin:0 0 6px;font-size:15px}.mh-short{font-size:17px;line-height:1.9}.mh-quiet{opacity:.6;font-size:14px;margin-top:12px}.mh-skel{display:block;height:14px;margin:8px 0;border-radius:7px;background:var(--s-fill,rgba(118,118,128,.16))}.mh-err{margin-top:12px;padding:12px 14px;border-radius:12px;background:var(--s-fill,rgba(118,118,128,.1));display:flex;flex-direction:column;gap:8px;align-items:flex-start;white-space:normal}.mh-err p{margin:0;font-size:14px;color:var(--s-ink2,var(--muted))}.mh-retry{min-height:40px;padding:6px 14px;border:0;border-radius:10px;background:var(--s-cell,var(--card,#fff));color:var(--tint-ink,var(--accent));font:600 14px/1.2 inherit;cursor:pointer}.mh-h{display:flex;align-items:center;gap:8px;margin:0 0 6px}.mh-h h3{margin:0;flex:1}.mh-tog{position:relative;display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 10px 0 8px;border:0;border-radius:999px;background:var(--s-fill,rgba(118,118,128,.12));color:var(--s-ink2,var(--muted));font:700 12px/1 -apple-system,\"Segoe UI\",Roboto,sans-serif;letter-spacing:.04em;cursor:pointer;white-space:nowrap;transition:background-color .2s,color .2s;-webkit-tap-highlight-color:transparent}.mh-tog::after{content:\"\";position:absolute;inset:-8px -2px}.mh-tog .jtr-ic{width:16px;height:16px}.mh-tog[aria-pressed=\"true\"]{background:color-mix(in srgb,var(--accent) 15%,var(--s-cell,#fff));color:var(--tint-ink,var(--accent))}.mh-tog:active{opacity:.6}.mh-tog:focus-visible,.mh-tr__head:focus-visible{outline:2px solid var(--accent);outline-offset:2px}.mh-tr{--jtr-fs:clamp(15px,calc(var(--qsize,28px) * .54),21px);margin-top:12px;border-radius:12px;background:color-mix(in srgb,var(--s-ink,#000) 4.5%,var(--s-cell,var(--card)));white-space:normal;overflow:hidden}.mh-tr[hidden]{display:none}.mh-tr__head{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;margin:0;padding:8px 14px;border:0;background:none;color:var(--s-ink2,var(--muted));font-family:inherit;font-size:13px;font-weight:600;line-height:1.4;text-align:start;cursor:pointer;-webkit-tap-highlight-color:transparent}.mh-tr__head .jtr-ic{color:var(--tint-ink,var(--accent))}.mh-tr__head b{flex:1;font-weight:600}.mh-tr__head bdi{font-family:-apple-system,\"Segoe UI\",Roboto,sans-serif;font-weight:600}.mh-tr__chev{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:transform .25s}.mh-tr.is-shut .mh-tr__chev{transform:rotate(90deg)}[dir=rtl] .mh-tr.is-shut .mh-tr__chev{transform:rotate(-90deg)}.mh-tr__body{padding:0 14px 12px;color:var(--s-ink,var(--ink))}.mh-tr.is-shut .mh-tr__body{display:none}.mh-tr__body .jtr-text{color:inherit}.mh-tr__body .jtr-pill{margin-top:10px}.mh-trw{list-style:none;margin:0;padding:0}.mh-trw li{padding:6px 0}.mh-trw li+li{border-top:.5px solid var(--s-sep,var(--line))}.mh-trw__ar{display:block;margin-bottom:1px;font-family:\"Jawna Hafs\",\"Noto Naskh Arabic\",\"Geeza Pro\",serif;font-size:calc(var(--jtr-fs) * 1.15);line-height:1.6;color:var(--tint-ink,var(--accent))}";
  document.head.appendChild(style);

  var box = el('div', 'mh-box');
  var anchor = $('sheet-tafsir');
  anchor.parentNode.insertBefore(box, anchor.nextSibling);

  function current() {
      var sheet = $('sheet'), ss = Number(sheet.getAttribute('data-surah')), aa = Number(sheet.getAttribute('data-ayah')); if (ss >= 1 && ss <= 114 && aa >= 1) return [ss, aa];
    var m = /سورة (.+) - الآية (.+)$/.exec($('sheet-title').textContent); if (!m) return null;
    var s = Number($('surah').value);
    Array.prototype.forEach.call($('surah').options, function (o) { if (o.textContent.split(' - سورة ')[1] === m[1]) s = Number(o.value); });
    return [s, Number(m[2].replace(/[٠-٩]/g, function (d) { return digits.indexOf(d); }))];
  }
  function section(title, text, cls) {
    var sec = el('div', 'mh-sec');
    try { if (window.JawnaSettings && JawnaSettings.t && JawnaSettings.lang() !== 'ar') title = JawnaSettings.t(title); } catch (_) {}  
    var h82 = el('h3', '', title); try { if (JawnaSettings.lang() !== 'ar') h82.dir = 'auto'; } catch (_) {} sec.appendChild(h82);  
    sec.appendChild(el('div', cls || '', text));
    return sec;
  }

   
  var CHEV = '<svg class="mh-tr__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  var trTok = 0, trHide = read('trHide') === '1', trShut = read('trShut') === '1';
  function card(e, kind) {
    var c = el('div', 'mh-tr' + (trShut ? ' is-shut' : '')); c.setAttribute('data-kind', kind); c.hidden = trHide;
    var head = el('button', 'mh-tr__head'); head.type = 'button'; head.setAttribute('aria-expanded', String(!trShut));
    var lb = kind === 'w' ? 'معاني الكلمات' : 'الترجمة'; try { if (window.JawnaSettings && JawnaSettings.t) lb = JawnaSettings.t(lb); } catch (_) {}  
    head.innerHTML = TR.ICON + '<b></b>' + CHEV; head.querySelector('b').textContent = lb + ' · '; head.querySelector('b').dir = 'auto'; head.querySelector('b').appendChild(document.createElement('bdi'));
    head.querySelector('bdi').textContent = e.name;
    head.addEventListener('click', function () {
      trShut = !trShut; write('trShut', trShut ? '1' : '');
      Array.prototype.forEach.call(box.querySelectorAll('.mh-tr'), function (x) { x.classList.toggle('is-shut', trShut); x.querySelector('.mh-tr__head').setAttribute('aria-expanded', String(!trShut)); });
    });
    c.appendChild(head);
    var body = el('div', 'mh-tr__body');
    body.innerHTML = '<span class="jtr-skel" style="width:92%"></span><span class="jtr-skel" style="width:78%"></span><span class="jtr-skel" style="width:55%"></span>';
    c.appendChild(body);
    return c;
  }
  

  function uiT(a, en) { try { var S = window.JawnaSettings, L = S && S.lang && S.lang(); if (L === 'en') return en; if (!L || L === 'ar') return a; var o = S.t ? S.t(a) : a; return o && o !== a ? o : en; } catch (_) { return a; } }
  function withNotes(e, node, notes) {
    if (typeof notes !== 'string' || !notes.trim()) return node;
    var f = document.createDocumentFragment(), d = el('details', 'mh-fn'), sm = el('summary', '', uiT('الحواشي', 'Footnotes'));
    var body = el('div', 'mh-fn__t', notes.trim()); body.dir = e.dir; body.lang = e.code;
    d.appendChild(sm); d.appendChild(body); f.appendChild(node); f.appendChild(d); return f;
  }
  function textNode(e, text) { var p = el('p', 'jtr-text', text); p.dir = e.dir; p.lang = e.code; return p; }
   
  function wordsNode(e, text) {
    var ul = el('ul', 'mh-trw'); ul.dir = e.dir; ul.lang = e.code;
    text.split('\n').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (line) {
      var li = el('li'), m = /^[-–•*]?\s*([^:：]{1,80}?)\s*[:：]\s*([\s\S]+)$/.exec(line);
      if (m && /[؀-ۿ]/.test(m[1])) {
        var w = el('bdi', 'mh-trw__ar', m[1]); w.dir = 'rtl'; w.lang = 'ar'; li.appendChild(w);
        li.appendChild(textNode(e, m[2]));
      } else li.appendChild(textNode(e, line.replace(/^[-–•*]\s*/, '')));
      ul.appendChild(li);
    });
    return ul;
  }
  function fill(c, node, pill, e) {
    var body = c.querySelector('.mh-tr__body'); body.textContent = '';
    body.appendChild(node);
    if (pill) body.insertAdjacentHTML('beforeend', TR.pillHTML(e));
  }
  function na() { var t = document.createElement('template'); t.innerHTML = TR.naHTML(); return t.content.firstChild; }
  function toggleChip(e) {
    var b = el('button', 'mh-tog'); b.type = 'button';
    b.innerHTML = TR.ICON + '<span></span>';
    b.lastChild.textContent = e.code.split('-')[0].toUpperCase();
    function sync() { var en74 = false; try { en74 = !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en'); } catch (_) {} b.setAttribute('aria-pressed', String(!trHide)); b.setAttribute('aria-label', en74 ? (trHide ? 'Show' : 'Hide') + ' translation (' + e.name + ')' : (trHide ? 'إظهار ' : 'إخفاء ') + 'الترجمة (' + e.name + ')'); }  
    sync();
    b.addEventListener('click', function () {
      trHide = !trHide; write('trHide', trHide ? '1' : ''); sync();
      Array.prototype.forEach.call(box.querySelectorAll('.mh-tr'), function (x) { x.hidden = trHide; });
      try { navigator.vibrate && navigator.vibrate(8); } catch (_) {}
    });
    return b;
  }
  function addTranslation(at, secT, secW) {
    var tok = ++trTok, code = TR && TR.lang();
    if (!code || (!secT && !secW)) return;
    TR.entry(code).then(function (e) {
      if (tok !== trTok || !e || !e.items || !e.items.quran) return;
      var first = secT || secW, h3 = first.querySelector('h3'), head = el('div', 'mh-h');
      first.insertBefore(head, h3); head.appendChild(h3); head.appendChild(toggleChip(e));
      var cT = secT ? card(e, 't') : null, cW = secW ? card(e, 'w') : null;
      if (cT) secT.appendChild(cT);
      if (cW) secW.appendChild(cW);
      TR.quran(e, at[0]).then(function (arr) {
        if (tok !== trTok) return;
        var row = Array.isArray(arr) ? arr[at[1] - 1] : null, t = row && row[0], w = row && row[1];
        if (cT) {
          if (TR.flagged(e, 't:' + at[0] + ':' + at[1]) || !TR.usable(e, t)) cT.hidden = true;  
          else fill(cT, withNotes(e, textNode(e, t), row[2]), true, e);
        }
        if (cW) {
          if (TR.flagged(e, 'w:' + at[0] + ':' + at[1]) || !TR.usable(e, w, true)) cW.hidden = true;  
          else fill(cW, wordsNode(e, w), !cT, e);
        }
      }, function () {
        if (tok !== trTok) return;
        [cT, cW].forEach(function (c) { if (c) { var p = el('p', 'jtr-na', 'تعذّر تحميل الترجمة. تحقق من الاتصال.'); fill(c, p, false, e); } });
      });
    });
  }

  var lastKey = '', lastFail = 0;
  function showLoading() {
    var sec = el('div', 'mh-sec');
    sec.innerHTML = '<span class="mh-skel" style="width:42%"></span><span class="mh-skel" style="width:94%"></span><span class="mh-skel" style="width:76%"></span>';
    box.appendChild(sec);
  }
  function showError() {
    box.textContent = '';
    if (window.FawzOpen && !FawzOpen.has('tafsir')) { box.innerHTML = FawzOpen.card(''); return; }
    var wrap = el('div', 'mh-err');
    wrap.appendChild(el('p', '', uiT('تعذّر تحميل التفسير المختصر. تحقق من الاتصال.', 'Could not load short tafsir. Check your connection.')));
    var btn = el('button', 'mh-retry', uiT('إعادة المحاولة', 'Retry'));
    btn.type = 'button';
    btn.addEventListener('click', function () { render(true); });
    wrap.appendChild(btn);
    box.appendChild(wrap);
  }

  function render(force) {
    box.textContent = '';
    var tok = ++trTok;
     
    var chooser = window.JawnaTafsirChooser;
    if (chooser && !chooser.mukhtasarEnabled()) return;
    if ($('sheet').hidden) return;
    var at = current(); if (!at) return;
    var sd = surahs[at[0]], key = at[0] + ':' + at[1];
    if (!sd) {
      if (force !== true && key === lastKey && Date.now() - lastFail < 3000) { showError(); return; }
      lastKey = key;
      showLoading();
      loadSurah(at[0]).then(function () {
        if (tok === trTok && !$('sheet').hidden) render(true);
      }, function () {
        lastFail = Date.now();
        if (tok === trTok && !$('sheet').hidden) showError();
      });
      return;
    }
     
    var d = sd[String(at[1])];
    if (!d) { box.appendChild(el('p', 'mh-quiet', (function (q) { try { return window.JawnaSettings && JawnaSettings.t ? JawnaSettings.t(q) : q; } catch (_) { return q; } })('التفسير المختصر لهذه الآية لم يُضف بعد.'))); return; }
    var secT = null, secW = null;
    if (d[0]) box.appendChild(secT = section('التفسير المختصر', d[0], 'mh-short'));
    if (d[1]) box.appendChild(secW = section('معاني الكلمات', d[1]));
    if (TR) addTranslation(at, secT, secW);
  }
  window.addEventListener('jawna-tafsir-selection', render);
  new MutationObserver(render).observe($('sheet-title'), { childList: true, characterData: true, subtree: true });
  new MutationObserver(render).observe($('sheet'), { attributes: true, attributeFilter: ['hidden'] });
   
  if (TR) TR.on(function () { trHide = read('trHide') === '1'; if (!$('sheet').hidden) render(); });
})();
