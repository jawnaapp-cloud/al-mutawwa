

(function (root) {
  'use strict';
  if (root.FawzMeaning) return;
  var BASE = '/islam/learn/data/meaning/', V = '?v=1', KEY = 'jawna.hifz.learn.cards';
  function lang() { try { return root.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en' ? 'en' : 'ar'; } catch (_) { return 'ar'; } }
  function L(a, e) { return lang() === 'en' ? e : a; }
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function pad(n) { return ('00' + n).slice(-3); }
  var files = {};
  function load(s) {
    s = Number(s); if (!(s >= 1 && s <= 114)) return Promise.reject(new Error('surah'));
    if (!files[s]) files[s] = fetch(BASE + pad(s) + '.json' + V).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) { files[s].data = j; return j; }, function (e) { delete files[s]; throw e; });
    return files[s];
  }
  function cached(s) { return files[s] && files[s].data || null; }
  function info(d, a, i) {
    if (!d) return null;
    var w = (d.w[a] || [])[i], g = (d.m[a] || []).filter(function (m) { return m[0] === i; });
    if (!w && !g.length) return null;
    return { gloss: w ? String(w[0]).replace(/[\s,;:.]+$/, '') : '', tr: w ? w[1] : '', root: w ? w[2] : '', lemma: w ? w[3] : '', gram: w ? w[4] : '', gharib: g.map(function (m) { return { head: m[1], text: m[2] }; }) };
  }
  function rootSpaced(r) { return r ? r.split('').join(' ') : ''; }
  function shortText(t, n) { t = String(t || ''); if (t.length <= n) return t; var cut = t.indexOf('.', 40); if (cut > 0 && cut < n) return t.slice(0, cut + 1); return t.slice(0, n).replace(/\s+\S*$/, '') + '…'; }

   
  function readDeck() { var d = null; try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) {} if (!d || typeof d !== 'object' || !d.cards || typeof d.cards !== 'object') return { v: 1, cards: {}, starter: 0 };
     
    if (Array.isArray(d.cards)) d.cards = Object.assign({}, d.cards);
    return d;
  }
  function writeDeck(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); return true; }
    catch (_) { if (root.JawnaUI) root.JawnaUI.toast(L('لم يُحفظ التغيير', 'The change was not saved.'), {icon:'info'}); return false; }
  }
  function today() { var C = root.JawnaHifzCore; if (C) return C.dayNum(); var d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
   
  function grade(c, q, day) {
    var C = root.JawnaHifzCore; if (C) return C.grade(c, q, day);
    c = (c || [2.5, 0, 0, 0, 0]).slice(); var e = c[0], i = c[1], n = c[2];
    if (q <= 0) { n = 0; i = 1; e = Math.max(1.3, e - 0.2); } else if (q === 1) { n += 1; i = n === 1 ? 1 : n === 2 ? 3 : Math.max(i + 1, Math.round(i * 1.2)); e = Math.max(1.3, e - 0.15); }
    else { n += 1; i = n === 1 ? 2 : n === 2 ? 6 : Math.max(i + 1, Math.round(i * e)); e = Math.min(3, e + 0.1); }
    i = Math.min(i, 365); return [Math.round(e * 100) / 100, i, n, day + i, day];
  }
  function wordId(s, a, i) { return 'w' + s + '.' + a + '.' + i; }
  var deck = {
    all: function () { return readDeck(); },
    save: writeDeck,
    has: function (id) { return !!readDeck().cards[id]; },
    add: function (card) { var d = readDeck(); if (!d.cards[card.id]) { card.c = null; card.t0 = Date.now(); d.cards[card.id] = card; if (!writeDeck(d)) return null; } return d; },
    remove: function (id) { var d = readDeck(); delete d.cards[id]; return writeDeck(d) ? d : null; },
    grade: function (id, q) { var d = readDeck(), c = d.cards[id]; if (!c) return; c.c = grade(c.c, q, today()); return writeDeck(d) ? c : null; },
    due: function () { var d = readDeck(), t = today(); return Object.keys(d.cards).map(function (k) { return d.cards[k]; }).filter(function (c) { return c.c && c.c[3] <= t; }).sort(function (x, y) { return x.c[3] - y.c[3]; }); },
    fresh: function () { var d = readDeck(); return Object.keys(d.cards).map(function (k) { return d.cards[k]; }).filter(function (c) { return !c.c; }).sort(function (x, y) { return (x.t0 || 0) - (y.t0 || 0); }); },
    today: today, wordId: wordId
  };

   
  var style = null;
  function css() {
    if (style) return; style = el('style');
    style.textContent = '.fm-box{margin:0 0 12px;padding:12px 14px;border-radius:var(--j-r-md,12px);background:var(--j-surface,#fff);display:grid;gap:6px}' +
      '.fm-mean{margin:0;font-size:var(--j-fs-body,17px);line-height:1.7;color:var(--j-label,#000)}.fm-gloss{margin:0;font-size:15px;color:var(--j-label,#000)}' +
      '.fm-gloss[dir=ltr]{text-align:left}.fm-tags{display:flex;flex-wrap:wrap;gap:6px}.fm-tag{font-size:12px;line-height:1;padding:6px 8px;border-radius:999px;background:var(--j-fill-3,rgba(118,118,128,.12));color:var(--j-label-2,#6c6c70)}' +
      '.fm-src{margin:0;font-size:11.5px;color:var(--j-label-2,#6c6c70)}.fm-src a{color:var(--j-tint,#0e7d57)}.fm-wait{min-height:58px}';
    document.head.appendChild(style);
  }
  function fill(box, inf) {
    box.textContent = ''; box.classList.remove('fm-wait');
    if (!inf) { box.appendChild(el('p', 'fm-src', L('لا يوجد معنى مسجّل لهذه الكلمة.', 'No meaning recorded for this word.'))); return; }
    var en = lang() === 'en', ar0 = true; try { ar0 = !root.JawnaSettings || !JawnaSettings.lang || JawnaSettings.lang() === 'ar'; } catch (_) {}  
    function tag(lb, v) { var t = el('span', 'fm-tag'); t.appendChild(document.createTextNode(lb)); var b = el('span', '', v); b.setAttribute('data-no-i18n', ''); b.lang = 'ar'; b.dir = 'rtl'; t.appendChild(b); return t; }
    if (ar0 && inf.gharib.length) box.appendChild(el('p', 'fm-mean', shortText(inf.gharib[0].text, 260)));
    if (inf.gloss) { var g = el('p', 'fm-gloss', inf.gloss + (inf.tr ? '  ·  ' + inf.tr : '')); g.dir = 'ltr'; g.lang = 'en'; if (ar0 && inf.gharib.length) g.style.color = 'var(--j-label-2,#6c6c70)'; box.appendChild(g); }
    var tags = el('div', 'fm-tags');
    if (inf.root) tags.appendChild(tag(L('الجذر: ', 'Root: '), rootSpaced(inf.root)));
    if (inf.lemma) tags.appendChild(tag(L('الأصل: ', 'Lemma: '), inf.lemma));
    if (inf.gram && ar0) tags.appendChild(el('span', 'fm-tag', inf.gram));
    if (tags.childNodes.length) box.appendChild(tags);
    var src = el('p', 'fm-src');
    src.appendChild(document.createTextNode((inf.gharib.length && ar0 ? L('المعنى: التبيان في تفسير غريب القرآن (ابن الهائم). ', '') : '') + L('الصرف والترجمة الحرفية: ', 'Gloss & morphology: ')));
    var a = el('a', '', 'Quranic Arabic Corpus'); a.href = 'https://corpus.quran.com'; a.target = '_blank'; a.rel = 'noopener'; src.appendChild(a);
    box.appendChild(src);
  }
  function decorate(sheetBox, s, a, i, text, row) {
    css();
    var box = el('div', 'fm-box'), d = cached(s);
    var head = sheetBox.querySelector('.w-word'); if (head && head.nextSibling) sheetBox.insertBefore(box, head.nextSibling); else sheetBox.appendChild(box);
    function done(data) {
      var inf = info(data, a, i); fill(box, inf);
      var meaningAr = inf && inf.gharib.length ? shortText(inf.gharib[0].text, 260) : '', gloss = inf ? inf.gloss : '';
      if (row && (meaningAr || gloss)) {
        var id = wordId(s, a, i), on = deck.has(id);
        row(on ? L('في بطاقات المعاني', 'In meaning cards') : L('أضف إلى بطاقات المعاني', 'Add to meaning cards'), on ? 'check-circle' : 'plus', function () {
          if (deck.has(id)) { if (!deck.remove(id)) return; toast(L('أُزيلت من البطاقات', 'Removed from cards')); }
          else { if (!deck.add({ id: id, k: 'w', s: s, a: a, i: i, w: text, m: meaningAr, g: gloss })) return; toast(L('أُضيفت إلى بطاقات المعاني في «اليوم»', 'Added to meaning cards in Today')); }
        });
      }
    }
    if (d) done(d); else { box.classList.add('fm-wait'); load(s).then(done, function () { box.classList.remove('fm-wait'); box.textContent = ''; box.appendChild(el('p', 'fm-src', L('تعذّر تحميل المعنى. تحقّق من الاتصال.', 'Could not load the meaning. Check the connection.'))); }); }
  }
  function toast(t) { if (root.JawnaUI) root.JawnaUI.toast(t, { icon: 'check-circle' }); }
  root.FawzMeaning = { load: load, cached: cached, info: info, decorate: decorate, deck: deck, shortText: shortText, rootSpaced: rootSpaced, lang: lang, L: L };
})(window);
