 
 
 
 
 
 
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('sheet') || !$('sheet-title') || window.JawnaTafsirChooser) return;
  var BASE = '/quran/data/tx/', CACHE_NAME = 'jawna-quran-tx-v1', LONG = 900;
  var digits = '٠١٢٣٤٥٦٧٨٩';
  function toArabic(n) { return String(n).replace(/\d/g, function (d) { return digits[d]; }); }
  function fromArabic(s) { return String(s).replace(/[٠-٩]/g, function (d) { return digits.indexOf(d); }); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function svg(paths) {
    var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'tx-ic');
    paths.forEach(function (d) { var p = document.createElementNS(ns, 'path'); p.setAttribute('d', d); s.appendChild(p); });
    return s;
  }
  function read(key, fallback) { try { var v = localStorage.getItem('jawna.quran.' + key); return v == null ? fallback : JSON.parse(v); } catch (_) { return fallback; } }
  function write(key, value) { try { localStorage.setItem('jawna.quran.' + key, JSON.stringify(value)); } catch (_) {} }

  var selected = read('tx', []); if (!Array.isArray(selected)) selected = [];
   
  var mukhtasar = read('txMukhtasar', null);
  function baseEnabled() {
    if (typeof mukhtasar === 'boolean') return mukhtasar;
    if (!selected.length) return true;
    if (!index) return false;  
    return !ordered().some(function (s) { return s.type === 'tafsir'; });
  }
  function selectionChanged() { window.dispatchEvent(new Event('jawna-tafsir-selection')); }
  var under = read('txUnder', false) === true;
  var closed = read('txClosed', []); if (!Array.isArray(closed)) closed = [];

  var style = el('style');
  style.textContent =
    '.tx-ic{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}' +
    '.tx-box:empty{display:none}.tx-sec{margin-top:14px;padding-top:12px;border-top:1px dashed var(--line,#ccc)}' +
    '.tx-head{display:flex;align-items:center;gap:8px;width:100%;padding:0;margin:0 0 6px;border:0;background:none;color:inherit;font:inherit;cursor:pointer;text-align:start}' +
    '.tx-head b{font-size:15px}.tx-head .tx-ic{width:16px;height:16px;margin-inline-start:auto;color:var(--muted);transition:transform .2s}' +
    '.tx-sec.shut .tx-head .tx-ic{transform:rotate(90deg)}.tx-sec.shut .tx-body{display:none}' +
    '.tx-tag{font-size:11px;font-weight:700;line-height:1;padding:4px 7px;border-radius:999px;background:var(--chip,#eee);color:var(--muted)}' +
    '.tx-text{white-space:pre-line;font-size:16px;line-height:1.95;overflow-wrap:anywhere}' +
    '.tx-text[dir=ltr]{font-family:-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;line-height:1.65;text-align:left}' +
    '.tx-text.clip{max-height:15em;overflow:hidden;-webkit-mask-image:linear-gradient(#000 70%,transparent);mask-image:linear-gradient(#000 70%,transparent)}' +
    '.tx-more{margin-top:6px;border:0;background:none;padding:6px 0;color:var(--accent);font:inherit;font-size:14px;font-weight:700;cursor:pointer}' +
    '.tx-note,.tx-quiet{font-size:13px;color:var(--muted);margin:0 0 4px}' +
    '.tx-open{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:48px;margin-top:12px;border:0;border-radius:12px;background:var(--s-cell,var(--card));color:var(--tint-ink,var(--accent));font:inherit;font-size:15px;font-weight:600;cursor:pointer}.tx-open:active{opacity:.6}' +
    '.tx-open .tx-ic{color:var(--accent)}' +
    '.tx-bd{position:fixed;inset:0;background:rgba(0,0,0,.32);z-index:30;touch-action:none;opacity:0;transition:opacity .35s ease}.tx-bd.in{opacity:1}' +
    '.tx-ch{position:fixed;left:0;right:0;bottom:0;z-index:31;max-width:620px;margin:0 auto;max-height:88dvh;overflow:auto;overscroll-behavior:contain;background:var(--s-bg,var(--paper));color:var(--s-ink,var(--ink));border-radius:14px 14px 0 0;box-shadow:0 -12px 40px rgba(0,0,0,.18);padding:6px 16px calc(16px + env(safe-area-inset-bottom));transform:translateY(100%);transition:transform .5s cubic-bezier(.32,.72,0,1)}.tx-ch.in{transform:none}.tx-ch.dragging{transition:none}' +
    '.tx-ch-head{display:grid;grid-template-columns:40px 1fr 40px;align-items:center;position:sticky;top:-6px;margin:-6px -16px 4px;padding:6px 16px 8px;background:color-mix(in srgb,var(--s-bg,var(--paper)) 88%,transparent);-webkit-backdrop-filter:saturate(180%) blur(20px);backdrop-filter:saturate(180%) blur(20px);z-index:1;touch-action:none}' +
    '.tx-ch-head .grabber{grid-column:1/-1;margin:0 auto 6px}' +
    '.tx-ch-head h2{margin:0;text-align:center;font-size:17px;font-weight:700}' +
    '.tx-x{width:32px;height:32px;border-radius:50%;border:0;background:var(--s-fill,var(--chip,#eee));color:var(--s-ink2,var(--ink));display:grid;place-items:center;cursor:pointer;padding:0;justify-self:end}.tx-x .tx-ic{width:15px;height:15px;stroke-width:2.6}' +
    '.tx-ch h3{margin:16px 16px 6px;font-size:13px;font-weight:600;color:var(--s-ink2,var(--muted))}' +
    '.tx-list{background:var(--s-cell,var(--card));border-radius:12px;overflow:hidden}' +
    '.tx-row{display:flex;align-items:center;gap:12px;padding:10px 14px;min-height:56px;cursor:pointer;position:relative}.tx-row:active{background:var(--s-fill,transparent)}.tx-row+.tx-row::before{content:"";position:absolute;top:0;left:0;right:48px;height:.5px;background:var(--s-sep,var(--line))}' +
    '.tx-row input{position:absolute;opacity:0;pointer-events:none}' +
    '.tx-box2{width:22px;height:22px;flex:none;border-radius:50%;border:1.6px solid color-mix(in srgb,var(--s-ink,#000) 25%,transparent);display:grid;place-items:center;color:transparent;transition:background .15s,border-color .15s}' +
    '.tx-box2 .tx-ic{width:15px;height:15px;stroke-width:2.6}' +
    '.tx-row input:checked+.tx-box2{background:var(--accent);border-color:var(--accent);color:var(--on-accent,#fff)}' +
    '.tx-row input:focus-visible+.tx-box2{outline:2px solid var(--accent);outline-offset:2px}' +
    '.tx-row .tx-main{flex:1;min-width:0}.tx-row b{display:block;font-size:15px;font-weight:600;line-height:1.5}.tx-row small{display:block;font-size:12px;color:var(--s-ink2,var(--muted));line-height:1.5;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.tx-meta{display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex:none}.tx-meta span:last-child{font-size:11px;color:var(--muted)}' +
    '.tx-fixed{opacity:.75;cursor:default}' +
    '.tx-sw{position:relative;width:51px;height:31px;flex:none;border-radius:999px;background:color-mix(in srgb,var(--s-ink,#000) 16%,transparent);transition:background .25s}' +
    '.tx-sw::after{content:"";position:absolute;top:2px;inset-inline-start:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 3px 8px rgba(0,0,0,.15),0 1px 1px rgba(0,0,0,.16);transition:transform .3s cubic-bezier(.32,.72,0,1)}' +
    '.tx-row input:checked+.tx-sw{background:#34c759}.tx-row input:checked+.tx-sw::after{transform:translateX(-20px)}' +
    '[dir=ltr] .tx-row input:checked+.tx-sw::after{transform:translateX(20px)}' +
    '.tx-credit{font-size:12px;color:var(--s-ink2,var(--muted));margin:14px 4px 0;line-height:1.7}.tx-credit a{color:var(--accent)}' +
    '.tx-under{margin:2px 0 0;font-size:14px;line-height:1.7;color:var(--muted);white-space:pre-line}' +
    '.tx-under[dir=ltr]{font-family:-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;text-align:left;line-height:1.55}';
  document.head.appendChild(style);

   
  var index = null, indexLoading = null, files = {};
  function cachedFetch(url, preferNetwork) {
    var store = window.caches ? caches.open(CACHE_NAME).catch(function () { return null; }) : Promise.resolve(null);
    function network(c) {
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
      if (!c) return network(null);
      function refresh() {
        return network(c).catch(function (err) {
          return c.match(url, { ignoreSearch: true }).then(function (m) { if (!m) throw err; return m.json(); });
        });
      }
      if (preferNetwork) return refresh();
      return c.match(url).then(function (m) { return m ? m.json() : refresh(); });
    });
  }
  function loadIndex() {
    if (!indexLoading) indexLoading = cachedFetch(BASE + 'index.json', true).then(function (j) {
      index = j.sources || []; selectionChanged(); return index;
    }, function (e) { indexLoading = null; throw e; });
    return indexLoading;
  }
  function source(id) { if (!index) return null; for (var i = 0; i < index.length; i++) if (index[i].id === id) return index[i]; return null; }
   
  var FIXED = { 'saadi/2': '2026-12-28', 'saadi/23': '2026-12-28', 'saadi/26': '2026-12-28' };
   
  '1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 22 23 24 26 27 28 29 30 31 32 33 35 36 37 38 39 41 42 43 44 45 47 48 50 51 53 54 55 57 58 59 61 63 66 70 76 79 81 83 87 89 90 93 98 100 103 104 106 107 111 112'.split(' ').forEach(function (s) { FIXED['muyassar/' + s] = '2026-12-28'; });
  function surahFile(id, s) {
    var key = id + '/' + s, src = source(id), path = BASE + id + '/' + ('00' + s).slice(-3) + '.json', was = path + '?v=' + encodeURIComponent((src && src.rev) || '1');
    if (!files[key]) files[key] = (!FIXED[key] ? cachedFetch(was, false) : (window.FawzFresh ? window.FawzFresh(path, FIXED[key]) : Promise.resolve(true)).then(function (ok) {
      return ok ? cachedFetch(path + '?v=' + FIXED[key], false).catch(function () { return cachedFetch(was, false); }) : cachedFetch(was, false);
    }))
      .catch(function (e) { delete files[key]; throw e; });
    return files[key];
  }
  function ordered() { return (index || []).filter(function (s) { return selected.indexOf(s.id) >= 0; }); }

   
  var box = el('div', 'tx-box');
  var openBtn = el('button', 'tx-open'); openBtn.type = 'button';
  openBtn.appendChild(svg(['M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z', 'M9 8h7M9 11.5h5']));
  openBtn.appendChild(el('span', '', 'التفاسير والترجمات'));
  openBtn.addEventListener('click', function () { open(openBtn); });
  $('sheet').appendChild(box); $('sheet').appendChild(openBtn);

  function current() {
      var sheet = $('sheet'), ss = Number(sheet.getAttribute('data-surah')), aa = Number(sheet.getAttribute('data-ayah')); if (ss >= 1 && ss <= 114 && aa >= 1) return [ss, aa];
    var m = /سورة (.+) - الآية (.+)$/.exec($('sheet-title').textContent); if (!m) return null;
    var sel = $('surah'), s = sel ? Number(sel.value) : 0;
    if (sel) Array.prototype.forEach.call(sel.options, function (o) { if (o.textContent.split(' - سورة ')[1] === m[1]) s = Number(o.value); });
    var a = Number(fromArabic(m[2]));
    return s && a ? [s, a] : null;
  }
  var LANGS = { ar: 'عربي', en: 'الإنجليزية', ur: 'الأردية', id: 'الإندونيسية', fr: 'الفرنسية', tr: 'التركية', bn: 'البنغالية', 'ar-Latn': 'لاتيني' };
  function tag(src) { return el('span', 'tx-tag', LANGS[src.lang] || src.lang); }
  function textNode(src, text) {
    var t = el('div', 'tx-text', text); t.dir = src.dir; t.lang = src.lang;
    if (src.lang === 'ar' || src.lang === 'ur') t.style.fontSize = 'calc(var(--qsize,28px) * .6)';
    return t;
  }
  function section(src, ayah, verses) {
    var sec = el('section', 'tx-sec' + (closed.indexOf(src.id) >= 0 ? ' shut' : ''));
    var head = el('button', 'tx-head'); head.type = 'button';
    head.setAttribute('aria-expanded', String(closed.indexOf(src.id) < 0));
    var nm0 = latNm(src.id), hb = el('b', '', nm0 ? nm0[0] : src.name); if (nm0) hb.setAttribute('data-no-i18n', ''); head.appendChild(hb); head.appendChild(tag(src));
    head.appendChild(svg(['m15 6-6 6 6 6']));
    head.addEventListener('click', function () {
      var shut = sec.classList.toggle('shut'); head.setAttribute('aria-expanded', String(!shut));
      closed = closed.filter(function (x) { return x !== src.id; }); if (shut) closed.push(src.id); write('txClosed', closed);
    });
    sec.appendChild(head);
    var body = el('div', 'tx-body'); sec.appendChild(body);
    if (!verses) { body.appendChild(el('p', 'tx-quiet', 'جارٍ التحميل…')); return sec; }
    var text = verses[ayah - 1] || '', ref = /^@(\d+)$/.exec(text);
    if (ref) {
      body.appendChild(el('p', 'tx-note', 'تفسير هذه الآية مع الآية ' + toArabic(ref[1]) + ':'));
      text = verses[Number(ref[1]) - 1] || '';
    }
    if (!text) { body.appendChild(el('p', 'tx-quiet', 'لا يوجد نص لهذه الآية في هذا المصدر.')); return sec; }
    var t = textNode(src, text); body.appendChild(t);
    if (text.length > LONG) {
      t.classList.add('clip');
      var more = el('button', 'tx-more', 'عرض المزيد'); more.type = 'button';
      more.addEventListener('click', function () { var clip = t.classList.toggle('clip'); more.textContent = clip ? 'عرض المزيد' : 'عرض أقل'; });
      body.appendChild(more);
    }
    return sec;
  }
  var token = 0, shownKey = '';
  function render() {
    var at = $('sheet').hidden ? null : current();
    var key = at && selected.length ? at.join(':') + '|' + selected.join(',') : '';
    if (key && key === shownKey) return;  
    var my = ++token;
    shownKey = key;
    if (!key) { box.textContent = ''; return; }
    loadIndex().then(function () {
      if (my !== token) return;
      var list = ordered(); box.textContent = '';
      list.forEach(function (src) {
        var slot = box.appendChild(section(src, at[1], null));
        surahFile(src.id, at[0]).then(function (verses) {
          if (my === token) box.replaceChild(section(src, at[1], verses), slot);
        }, function () {
          if (my !== token) return;
          var body = slot.querySelector('.tx-body'); body.textContent = '';
          body.appendChild(el('p', 'tx-quiet', 'تعذّر التحميل. تحقّق من الاتصال.'));
          shownKey = '';
        });
      });
    }, function () { if (my === token) { box.textContent = ''; box.appendChild(el('p', 'tx-quiet', 'تعذّر تحميل قائمة التفاسير.')); shownKey = ''; } });
  }
  new MutationObserver(render).observe($('sheet-title'), { childList: true, characterData: true, subtree: true });
  new MutationObserver(render).observe($('sheet'), { attributes: true, attributeFilter: ['hidden'] });

   
  var list = $('list'), underToken = 0;
  function underSource() { var l = ordered(); for (var i = 0; i < l.length; i++) if (l[i].type === 'translation') return l[i]; return null; }
  function clearUnder() { if (list) Array.prototype.forEach.call(list.querySelectorAll('.tx-under'), function (n) { n.remove(); }); }
  function renderUnder() {
    if (!list) return;
    var my = ++underToken;
    if (!under || !selected.length) { clearUnder(); return; }
    loadIndex().then(function () {
      if (my !== underToken) return;
      var src = underSource();
      var items = list.querySelectorAll('li.ayah[data-key]');
      if (!src || !items.length) { clearUnder(); return; }
      var s = Number(items[0].getAttribute('data-key').split(':')[0]);
      surahFile(src.id, s).then(function (verses) {
        if (my !== underToken) return;
        Array.prototype.forEach.call(list.querySelectorAll('li.ayah[data-key]'), function (li) {
          var k = li.getAttribute('data-key').split(':'), old = li.querySelector('.tx-under');
          if (Number(k[0]) !== s) return;
          if (old && old.getAttribute('data-src') === src.id) return;
          if (old) old.remove();
          var text = verses[Number(k[1]) - 1] || ''; if (/^@\d+$/.test(text)) text = '';
          if (!text) return;
          var p = el('p', 'tx-under', text); p.dir = src.dir; p.lang = src.lang; p.setAttribute('data-src', src.id);
          li.appendChild(p);
        });
      }, function () {});
    }, function () {});
  }
  if (list) new MutationObserver(renderUnder).observe(list, { childList: true });

   
  var bd = null, ch = null, returnFocus = null;
  function sizeLabel(bytes) {
    var mb = bytes / 1048576;
    return mb >= 1 ? toArabic(mb.toFixed(1)).replace('.', '٫') + ' م.ب' : toArabic(Math.max(1, Math.round(bytes / 1024))) + ' ك.ب';
  }
  function row(input, after, main, meta) {
    var label = el('label', 'tx-row'); label.appendChild(input); label.appendChild(after); label.appendChild(main);
    if (meta) label.appendChild(meta); return label;
  }
  function checkMark() { var b = el('span', 'tx-box2'); b.appendChild(svg(['m5 12.5 4.5 4.5L19 7.5'])); return b; }
  function main(title, sub) { var m = el('span', 'tx-main'); m.appendChild(el('b', '', title)); if (sub) m.appendChild(el('small', '', sub)); return m; }
  function save() {
    write('tx', selected); write('txUnder', under); write('txMukhtasar', baseEnabled());
    selectionChanged();
    shownKey = ''; render(); clearUnder(); renderUnder();
  }
   
  function isEn() { try { return !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en'); } catch (_) { return false; } }
  function latNm(id) { try { var lg = JawnaSettings.lang(); if (!lg || lg === 'ar' || /^(ur|fa|ps|sd|ku|ug|pa)$/.test(lg)) return null; return EN_SRC[id] || null; } catch (_) { return null; } }  
  var EN_SRC = { muyassar: ['Tafsir Al-Muyassar', 'Scholars of the King Fahd Quran Complex'], saadi: ["Tafsir Al-Sa'di", "Abd al-Rahman ibn Nasir al-Sa'di"], jalalayn: ['Tafsir Al-Jalalayn', 'Jalal al-Din al-Mahalli and Jalal al-Din al-Suyuti'], ibnkathir: ['Tafsir Ibn Kathir', 'Al-Hafiz Imad al-Din Ibn Kathir'] };
  function build() {
    ch.textContent = '';
    var head = el('div', 'tx-ch-head'); var gb = el('div', 'grabber'); gb.setAttribute('aria-hidden', 'true'); head.appendChild(gb); head.appendChild(el('span'));
    var h = el('h2', '', 'التفاسير والترجمات'); h.id = 'tx-ch-title'; head.appendChild(h);
    var x = el('button', 'tx-x'); x.type = 'button'; x.setAttribute('aria-label', 'إغلاق'); x.appendChild(svg(['M6 6l12 12M18 6 6 18']));
    x.addEventListener('click', close); head.appendChild(x); ch.appendChild(head);
    if (!index) { ch.appendChild(el('p', 'tx-quiet', 'تعذّر تحميل القائمة. تحقّق من الاتصال ثم أعد المحاولة.')); return; }
    [['tafsir', 'التفاسير'], ['translation', 'الترجمات'], ['transliteration', 'النطق بالحروف اللاتينية']].forEach(function (g) {
      if (g[0] !== 'tafsir' && !index.some(function (s) { return s.type === g[0]; })) return;
      ch.appendChild(el('h3', '', g[1]));
      var listEl = el('div', 'tx-list');
      if (g[0] === 'tafsir') {
        var base = el('input'); base.type = 'checkbox'; base.checked = baseEnabled(); base.setAttribute('data-tafsir-default', '');
        base.addEventListener('change', function () { mukhtasar = base.checked; save(); });
        listEl.appendChild(row(base, checkMark(), main('التفسير المختصر ومعاني الكلمات', isEn() ? 'Default' : 'افتراضي')));
      }
      index.filter(function (s) { return s.type === g[0]; }).forEach(function (src) {
        var input = el('input'); input.type = 'checkbox'; input.checked = selected.indexOf(src.id) >= 0; input.setAttribute('data-tafsir-source', src.id);
        input.addEventListener('change', function () {
          selected = selected.filter(function (id) { return id !== src.id && source(id); });
          if (input.checked) selected.push(src.id);
          if (input.checked && src.type === 'tafsir') { mukhtasar = false; var b = ch.querySelector('[data-tafsir-default]'); if (b) b.checked = false; }
          save();
        });
        var meta = el('span', 'tx-meta'); meta.appendChild(tag(src)); meta.appendChild(el('span', '', sizeLabel(src.size)));
        var nm = latNm(src.id); if (nm && !isEn()) { try { var tn = JawnaSettings.t(src.name); if (tn && tn !== src.name && !/[\u0600-\u06FF]/.test(tn)) nm = [tn, nm[1]]; } catch (_) {} } var m = main(nm ? nm[0] : src.name, nm ? nm[1] : src.author); m.querySelector('b').dir = 'auto'; if (nm) m.setAttribute('data-no-i18n', '');
        listEl.appendChild(row(input, checkMark(), m, meta));
      });
      ch.appendChild(listEl);
    });
    ch.appendChild(el('h3', '', 'العرض'));
    var opt = el('div', 'tx-list'), sw = el('input'); sw.type = 'checkbox'; sw.checked = under; sw.setAttribute('role', 'switch');
    sw.addEventListener('change', function () { under = sw.checked; save(); });
    opt.appendChild(row(sw, el('span', 'tx-sw'), main('الترجمة تحت كل آية', 'أول ترجمة مختارة، في عرض «آية آية»')));
    ch.appendChild(opt);
    var credit = el('p', 'tx-credit');
    var en = isEn(); if (en) credit.setAttribute('data-no-i18n', '');
    credit.appendChild(document.createTextNode(en ? 'Texts from ' : 'النصوص من '));
    var a = el('a', '', 'Tanzil.net'); a.href = 'https://tanzil.net/trans/'; a.target = '_blank'; a.rel = 'noopener';
    credit.appendChild(a);
    credit.appendChild(document.createTextNode(en ? ' and QuranEnc.com. Each text belongs to its author and publisher. A tafsir you pick is kept on the device after you first read it.' : ' و QuranEnc.com، لكل نص حقوق مؤلفه وناشره. التفاسير المختارة تُحفظ على الجهاز بعد أول قراءة.'));
    ch.appendChild(credit);
  }
  function open(from) {
    returnFocus = from || document.activeElement;
    if (!ch) {
      bd = el('div', 'tx-bd'); bd.hidden = true; bd.addEventListener('click', close);
      ch = el('section', 'tx-ch'); ch.hidden = true; ch.setAttribute('role', 'dialog'); ch.setAttribute('aria-modal', 'true'); ch.setAttribute('aria-labelledby', 'tx-ch-title');
      document.body.appendChild(bd); document.body.appendChild(ch);
      if (window.JawnaSheet) window.JawnaSheet.draggable(ch, bd, close);
    }
    ch.textContent = ''; ch.appendChild(el('p', 'tx-quiet', 'جارٍ التحميل…'));
    if (window.JawnaSheet) window.JawnaSheet.present(ch, bd); else { bd.hidden = false; ch.hidden = false; }
    ch.scrollTop = 0;
    loadIndex().then(build, build).then(function () { ch.tabIndex = -1; ch.focus({ preventScroll: true });   });
  }
  function close() {
    if (!ch || ch.hidden) return;
    if (window.JawnaSheet) window.JawnaSheet.dismiss(ch, bd); else { ch.hidden = true; bd.hidden = true; }
    if (returnFocus && returnFocus.focus && document.contains(returnFocus)) returnFocus.focus();
  }
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && ch && !ch.hidden) { e.stopPropagation(); e.preventDefault(); close(); }
  }, true);

  window.JawnaTafsirChooser = {
    open: function () { open(); },
    close: close,
    selected: function () { return selected.slice(); },
    mukhtasarEnabled: baseEnabled
  };
  if (under && selected.length) renderUnder();
})();
