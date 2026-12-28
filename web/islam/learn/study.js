

(function (root) {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var sheet = $('sheet'); if (!sheet || root.FawzStudy) return; root.FawzStudy = true;
  var M = root.FawzMeaning, SAY = root.FawzSay;
  function lang() { return M ? M.lang() : 'ar'; }
  function L(a, e) { return lang() === 'en' ? e : a; }
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  var digits = '٠١٢٣٤٥٦٧٨٩'; function ar(n) { return lang() === 'en' ? String(n) : String(n).replace(/\d/g, function (d) { return digits[d]; }); }
  function read(k, fb) { try { var v = localStorage.getItem('jawna.quran.' + k); return v == null ? fb : JSON.parse(v); } catch (_) { return fb; } }
  function write(k, v) { try { localStorage.setItem('jawna.quran.' + k, JSON.stringify(v)); } catch (_) {} }
  function pad(n) { return ('00' + n).slice(-3); }
  function svg(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true" class="st-ic">' + d + '</svg>'; }
  var IC = { chev: '<path d="m15 6-6 6 6 6"/>', play: '<path d="M8 5.6v12.8a1 1 0 0 0 1.5.9l10-6.4a1 1 0 0 0 0-1.7l-10-6.4A1 1 0 0 0 8 5.6z" fill="currentColor" stroke="none"/>', pause: '<rect x="6.5" y="5" width="3.8" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.7" y="5" width="3.8" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
    ext: '<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>', plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', speaker: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>' };

  var style = el('style');
  style.textContent =
    '.st-ic{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}' +
    '.st-sec{margin-top:14px;padding-top:12px;border-top:1px dashed var(--line,#ccc)}' +
    '.st-head{display:flex;align-items:center;gap:8px;width:100%;padding:0;margin:0 0 6px;border:0;background:none;color:inherit;font:inherit;cursor:pointer;text-align:start;min-height:32px}' +
    '.st-head b{font-size:15px}.st-head .st-ic{width:16px;height:16px;margin-inline-start:auto;color:var(--muted);transition:transform .2s;transform:rotate(90deg)}.st-sec.shut .st-head .st-ic{transform:rotate(-90deg)}.st-sec.shut .st-body{display:none}' +
    '.st-tag{font-size:11px;font-weight:700;line-height:1;padding:4px 7px;border-radius:999px;background:var(--chip,#eee);color:var(--muted)}' +
    '.st-words{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px;direction:rtl}' +
    '.st-w{font-family:var(--j-font-quran,inherit);font-size:clamp(20px,calc(var(--qsize,28px) * .55),30px);line-height:1.7;padding:2px 10px;border-radius:10px;border:0;background:var(--s-cell,var(--card,#fff));color:inherit;cursor:pointer}' +
    '.st-w[aria-pressed=true]{background:color-mix(in srgb,var(--accent) 16%,var(--s-cell,#fff));color:var(--tint-ink,var(--accent))}' +
    '.st-card{padding:10px 12px;border-radius:12px;background:var(--s-cell,var(--card,#fff));display:grid;gap:6px;margin-bottom:8px}' +
    '.st-mean{margin:0;font-size:16px;line-height:1.8}.st-gloss{margin:0;font-size:14px;color:var(--muted);text-align:left}' +
    '.st-tags{display:flex;flex-wrap:wrap;gap:6px}.st-t{font-size:12px;line-height:1;padding:6px 8px;border-radius:999px;background:var(--s-fill,rgba(118,118,128,.12));color:var(--s-ink2,var(--muted))}' +
    '.st-row{display:flex;flex-wrap:wrap;gap:8px}.st-btn{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 12px;border:0;border-radius:999px;background:var(--s-fill,rgba(118,118,128,.12));color:var(--tint-ink,var(--accent));font:inherit;font-size:13.5px;font-weight:600;cursor:pointer;text-decoration:none}.st-btn:active{opacity:.6}' +
    '.st-h4{margin:12px 0 4px;font-size:13px;font-weight:600;color:var(--s-ink2,var(--muted))}' +
    '.st-g{margin:0 0 6px;font-size:15.5px;line-height:1.85}.st-g b{font-family:var(--j-font-quran,inherit);font-weight:400;font-size:1.15em}' +
    '.st-nuzul{white-space:pre-line;font-size:15px;line-height:1.85;max-height:12em;overflow:hidden;-webkit-mask-image:linear-gradient(#000 70%,transparent);mask-image:linear-gradient(#000 70%,transparent)}.st-nuzul.open{max-height:none;-webkit-mask-image:none;mask-image:none}' +
    '.st-note{margin:2px 0 6px;font-size:12.5px;color:var(--muted);line-height:1.6}.st-credit{margin:10px 0 0;font-size:11.5px;color:var(--muted);line-height:1.6}.st-credit a{color:var(--accent)}' +
    '.st-say{display:inline-flex;align-items:center;gap:6px;min-height:32px;margin-top:8px;padding:0 12px 0 10px;border:0;border-radius:999px;background:var(--s-fill,rgba(118,118,128,.12));color:var(--tint-ink,var(--accent));font:inherit;font-size:13px;font-weight:700;cursor:pointer}' +
    '.st-say .st-ic{width:15px;height:15px}.st-say[aria-pressed=true]{background:color-mix(in srgb,var(--accent) 16%,var(--s-cell,#fff))}.st-say small{font-weight:500;color:var(--muted)}' +
    '.st-more{border:0;background:none;padding:6px 0;color:var(--accent);font:inherit;font-size:14px;font-weight:700;cursor:pointer}';
  document.head.appendChild(style);

  function current() { var s = Number(sheet.getAttribute('data-surah')), a = Number(sheet.getAttribute('data-ayah')); return s >= 1 && s <= 114 && a >= 1 ? [s, a] : null; }
  var wordsFiles = {};
  function words(s) { if (!wordsFiles[s]) wordsFiles[s] = fetch('/islam/words/data/' + pad(s) + '.json?v=2'  ).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(function (e) { delete wordsFiles[s]; throw e; }); return wordsFiles[s]; }
  function audioNums(row) { var prev = 0; return row.map(function (w) { var n = typeof w === 'string' ? prev + 1 : w[1]; if (n) prev = n; return n; }); }
  var clip = null;
  function playWord(s, a, n) { if (!n) return; try { if (!clip) clip = new Audio(); clip.src = '/quran/wbw/' + pad(s) + '_' + pad(a) + '_' + pad(n) + '.mp3'; clip.play().catch(function () {}); } catch (_) {} }

   
  var sec = el('section', 'st-sec' + (read('studyOpen', false) ? '' : ' shut'));
  var head = el('button', 'st-head'); head.type = 'button';
  head.innerHTML = '<b></b><span class="st-tag"></span>' + svg(IC.chev);
  head.querySelector('b').textContent = L('دراسة الآية', 'Study this ayah');
  head.querySelector('.st-tag').textContent = L('الكلمات والجذور', 'Words & roots');
  var body = el('div', 'st-body');
  sec.appendChild(head); sec.appendChild(body);
  head.setAttribute('aria-expanded', String(!sec.classList.contains('shut')));
  head.addEventListener('click', function () { var shut = sec.classList.toggle('shut'); head.setAttribute('aria-expanded', String(!shut)); write('studyOpen', !shut); if (!shut) render(true); });
  function place() { var anchor = sheet.querySelector('.tx-open'); if (anchor) { if (sec.nextSibling !== anchor) sheet.insertBefore(sec, anchor); } else if (sec.parentNode !== sheet) sheet.appendChild(sec); }

  var shown = '', token = 0;
  function render(force) {
    var at = sheet.hidden ? null : current(); if (!at) { shown = ''; return; }
    place();
    var key = at.join(':'); if (sec.classList.contains('shut')) { if (key !== shown) body.textContent = ''; shown = ''; return; }
    if (key === shown && !force) return; shown = key;
    var my = ++token; body.textContent = ''; body.appendChild(el('p', 'st-note', L('جارٍ التحميل…', 'Loading…')));
    Promise.all([M ? M.load(at[0]) : Promise.reject(), words(at[0])]).then(function (r) {
      if (my !== token) return; draw(at[0], at[1], r[0], r[1]);
    }, function () { if (my !== token) return; body.textContent = ''; body.appendChild(el('p', 'st-note', L('تعذّر التحميل. تحقّق من الاتصال.', 'Could not load. Check the connection.'))); shown = ''; });
  }
  function draw(s, a, d, wd) {
    body.textContent = '';
    var row = (wd.ayahs[a - 1] || []), nums = audioNums(row), en = lang() === 'en';
    var list = el('div', 'st-words'), card = el('div', 'st-card'); card.hidden = true;
    row.forEach(function (w, i) {
      var b = el('button', 'st-w', typeof w === 'string' ? w : w[0]); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        list.querySelectorAll('.st-w').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        showWord(card, s, a, i, b.textContent, nums[i], d);
      });
      list.appendChild(b);
    });
    body.appendChild(el('p', 'st-note', L('اضغط كلمة لترى معناها وجذرها.', 'Tap a word for its meaning and root.')));
    body.appendChild(list); body.appendChild(card);
    var g = d.m[a] || [];
    if (g.length && !en) {
      body.appendChild(el('h4', 'st-h4', L('غريب الآية', 'Rare words')));
      g.forEach(function (m) { var p = el('p', 'st-g'); var b = el('b', '', m[1]); p.appendChild(b); p.appendChild(document.createTextNode(': ' + M.shortText(m[2], 420))); body.appendChild(p); });
    }
    if (d.n[a] != null && d.p[d.n[a]] && !en) {
      body.appendChild(el('h4', 'st-h4', 'سبب النزول'));
      body.appendChild(el('p', 'st-note', 'من «أسباب النزول» للواحدي بأسانيده كما هي، وفي رواياته الصحيح والضعيف.'));
      var t = el('div', 'st-nuzul', d.p[d.n[a]]); body.appendChild(t);
      if (d.p[d.n[a]].length > 300) { var more = el('button', 'st-more', 'عرض المزيد'); more.type = 'button'; more.addEventListener('click', function () { var o = t.classList.toggle('open'); more.textContent = o ? 'عرض أقل' : 'عرض المزيد'; }); body.appendChild(more); }
    }
    var links = el('div', 'st-row'); links.style.marginTop = '10px';
    var ext = el('a', 'st-btn'); ext.href = 'https://tafsir.app/muyassar/' + s + '/' + a; ext.target = '_blank'; ext.rel = 'noopener';
    ext.innerHTML = svg(IC.ext); ext.appendChild(document.createTextNode(L('الإعراب وكتب أخرى في الباحث القرآني', 'I\'rab and more books (tafsir.app)')));
    links.appendChild(ext); body.appendChild(links);
    var cr = el('p', 'st-credit');
    cr.appendChild(document.createTextNode(L('الصرف والترجمة الحرفية: ', 'Morphology and word gloss: ')));
    var a1 = el('a', '', 'Quranic Arabic Corpus'); a1.href = 'https://corpus.quran.com'; a1.target = '_blank'; a1.rel = 'noopener'; cr.appendChild(a1);
    cr.appendChild(document.createTextNode(L(' (GPL). غريب القرآن وأسباب النزول من ', ' (GPL). Classical meanings and asbab al-nuzul via ')));
    var a2 = el('a', '', 'quranpedia.net'); a2.href = 'https://quranpedia.net'; a2.target = '_blank'; a2.rel = 'noopener'; cr.appendChild(a2);
    cr.appendChild(document.createTextNode('.'));
    body.appendChild(cr);
  }
  function showWord(card, s, a, i, text, num, d) {
    card.hidden = false; card.textContent = '';
    var inf = M.info(d, a, i), en = lang() === 'en';
    if (inf && inf.gharib.length && !en) card.appendChild(el('p', 'st-mean', M.shortText(inf.gharib[0].text, 300)));
    if (inf && inf.gloss) { var g = el('p', 'st-gloss', inf.gloss + (inf.tr ? '  ·  ' + inf.tr : '')); g.dir = 'ltr'; g.lang = 'en'; if (en) g.style.color = 'inherit'; card.appendChild(g); }
    var tags = el('div', 'st-tags');
    if (inf && inf.root) tags.appendChild(el('span', 'st-t', L('الجذر: ', 'Root: ') + M.rootSpaced(inf.root)));
    if (inf && inf.lemma) tags.appendChild(el('span', 'st-t', L('الأصل: ', 'Lemma: ') + inf.lemma));
    if (inf && inf.gram && !en) tags.appendChild(el('span', 'st-t', inf.gram));
    if (tags.childNodes.length) card.appendChild(tags);
    var row = el('div', 'st-row');
    if (num) { var p = el('button', 'st-btn'); p.type = 'button'; p.innerHTML = svg(IC.speaker); p.appendChild(document.createTextNode(L('استمع', 'Listen'))); p.addEventListener('click', function () { playWord(s, a, num); }); row.appendChild(p); }
    var mean = inf && inf.gharib.length ? M.shortText(inf.gharib[0].text, 260) : '', gloss = inf ? inf.gloss : '';
    if (mean || gloss) {
      var id = M.deck.wordId(s, a, i), add = el('button', 'st-btn'); add.type = 'button';
      var sync = function () { var on = M.deck.has(id); add.innerHTML = svg(on ? IC.check : IC.plus); add.appendChild(document.createTextNode(on ? L('في بطاقات المعاني', 'In meaning cards') : L('أضف إلى بطاقات المعاني', 'Add to meaning cards'))); };
      add.addEventListener('click', function () { if (M.deck.has(id)) M.deck.remove(id); else M.deck.add({ id: id, k: 'w', s: s, a: a, i: i, w: text, m: mean, g: gloss }); sync(); });
      sync(); row.appendChild(add);
    }
    if (row.childNodes.length) card.appendChild(row);
    if (!card.childNodes.length) card.appendChild(el('p', 'st-note', L('لا يوجد معنى مسجّل لهذه الكلمة.', 'No meaning recorded for this word.')));
  }
  new MutationObserver(function () { render(false); }).observe($('sheet-title'), { childList: true, characterData: true, subtree: true });
  new MutationObserver(function () { if (sheet.hidden) { shown = ''; if (SAY) SAY.stop(true); } render(false); }).observe(sheet, { attributes: true, attributeFilter: ['hidden', 'data-ayah', 'data-surah'] });

   
  var sayOK = { ar: null, en: null };
  if (SAY) { SAY.ready('ar').then(function (ok) { sayOK.ar = ok; scan(); }); SAY.ready('en').then(function (ok) { sayOK.en = ok; scan(); }); }
  var POS = 'sayPos', active = null;  
  function posGet(k) { var p = read(POS, {}); return p && p[k] || 0; }
  function posSet(k, i) { var p = read(POS, {}); if (!p || typeof p !== 'object') p = {}; if (i > 0) p[k] = i; else delete p[k]; var ks = Object.keys(p); if (ks.length > 60) delete p[ks[0]]; write(POS, p); }
  function label(btn, state, k) {
    var saved = posGet(k);
    btn.innerHTML = svg(state === 'play' ? IC.pause : IC.play);
    btn.appendChild(document.createTextNode(state === 'play' ? L('إيقاف مؤقت', 'Pause') : saved ? L('متابعة الاستماع', 'Resume') : L('استمع', 'Listen')));
    btn.setAttribute('aria-pressed', String(state === 'play'));
  }
  function sayButton(textEl, srcName, lg) {
    var at = current(); if (!at) return null;
    var k = at.join(':') + '|' + srcName, btn = el('button', 'st-say'); btn.type = 'button'; btn.setAttribute('data-st-say', k);
    label(btn, 'idle', k);
    btn.addEventListener('click', function () {
      if (active && active.btn === btn) {  
        var i = SAY.pause(); posSet(k, i); active = null; SAY.stop(true); label(btn, 'idle', k); return;
      }
      if (active) { posSet(active.key, SAY.index()); label(active.btn, 'idle', active.key); SAY.stop(true); }
      var text = textEl.textContent || ''; if (!text.trim()) return;
      active = { btn: btn, key: k }; label(btn, 'play', k);
      var from = posGet(k);
      SAY.speak(text, { lang: lg, rate: 0.95, from: from, onpart: function (i) { if (active && active.btn === btn) posSet(k, i); }, onend: function (ok) { if (active && active.btn === btn) { active = null; if (ok) posSet(k, 0); label(btn, 'idle', k); } } });
    });
    return btn;
  }
  function scan() {
    if (sheet.hidden || !SAY) return;
     
    sheet.querySelectorAll('.mh-sec').forEach(function (s) {
      if (s.querySelector('.st-say') || !sayOK.ar) return;
      var h = s.querySelector('h3'), t = h && h.nextElementSibling; if (!t || !t.textContent.trim()) return;
      if (h.textContent.indexOf('معاني') >= 0) return;  
      var b = sayButton(t, h.textContent.trim(), 'ar'); if (b) s.appendChild(b);
    });
    sheet.querySelectorAll('.tx-sec .tx-body').forEach(function (bd) {
      if (bd.querySelector('.st-say')) return;
      var t = bd.querySelector('.tx-text'); if (!t) return;
      var lg = t.lang === 'ar' ? 'ar' : t.lang === 'en' ? 'en' : null; if (!lg || !sayOK[lg]) return;
      var name = bd.parentNode.querySelector('.tx-head b'); var b = sayButton(t, name ? name.textContent : 'tx', lg); if (!b) return;
      var more = bd.querySelector('.tx-more'); bd.insertBefore(b, more ? more.nextSibling : null);
    });
  }
  var scanT = 0;
  new MutationObserver(function () { clearTimeout(scanT); scanT = setTimeout(scan, 60); }).observe(sheet, { childList: true, subtree: true });
   
  new MutationObserver(function () { if (active) { posSet(active.key, SAY.index()); active = null; SAY.stop(true); } }).observe($('sheet-title'), { childList: true, characterData: true, subtree: true });
  render(false);
})(window);
