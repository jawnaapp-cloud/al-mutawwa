

(function (root) {
  'use strict';
  if (root.FawzHadithLib) return;
  var doc = document, $ = function (id) { return doc.getElementById(id); };
  function en() { try { return !!(root.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en'); } catch (_) { return false; } }
  function L(a, e) { return en() ? e : a; }
  var D = '٠١٢٣٤٥٦٧٨٩'; function ar(n) { return en() ? String(n) : String(n).replace(/\d/g, function (d) { return D[d]; }); }
  function el(t, c, x) { var n = doc.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function icon(n, c) { return '<svg class="ji' + (c ? ' ' + c : '') + '" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-' + n + '"/></svg>'; }
  function rj(k, fb) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch (_) { return fb; } }
  function wj(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } }
  function toast(t, ic) { if (root.JawnaUI) JawnaUI.toast(t, { icon: ic || 'check-circle' }); }
  function open(url) { var a = el('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; doc.body.appendChild(a); a.click(); a.remove(); }
  function parts(n) { if (en()) return n + '\u00a0parts'; return n === 1 ? 'جزء واحد' : n === 2 ? 'جزءان' : ar(n) + (n <= 10 ? '\u00a0أجزاء' : '\u00a0جزءًا');   }
  function clock(s) { s = Math.max(0, Math.round(s || 0)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + ('0' + m).slice(-2) : m) + ':' + ('0' + x).slice(-2); }
   
  function subParts(box, a) { a.forEach(function (x, i) { if (i) box.appendChild(doc.createTextNode(' · ')); var sp = el('span', null, x && x.ar != null ? x.ar : x && x.t != null ? x.t : x); if (x && x.ar != null) { sp.lang = 'ar'; sp.dir = 'rtl'; sp.setAttribute('data-no-i18n', ''); } if (x && x.t != null) sp.setAttribute('data-no-i18n', ''); box.appendChild(sp); }); }
  function PL(n, base) { try { return root.JawnaSettings && JawnaSettings.plural ? JawnaSettings.plural(n, base) : null; } catch (_) { return null; } }
  function LT(a, e, v) { var s = L(a, e); for (var k in v) s = s.split('{' + k + '}').join(v[k]); return s; }
  function died(y) { return LT('ت {n}هـ', 'd. {n} AH', { n: ar(y) }); }
  function list(rows, footer, header) {
    var s = el('section', 'j-section'); if (header) s.appendChild(el('h3', 'j-section-header', header));
    var ul = el('ul', 'j-list has-icons');
    rows.forEach(function (r) {
      if (!r) return; var li = el('li'), b = el('button', 'j-row'); b.type = 'button';
      b.innerHTML = '<span class="j-row__icon" style="--c:var(--j-c-' + (r.color || 'brown') + ')">' + icon(r.icon || 'doc') + '</span><span class="j-row__body"><span class="j-row__title"></span><span class="j-row__sub"></span></span>' + (r.value != null ? '<span class="j-row__value"></span>' : '') + icon(r.ext ? 'external' : 'chevron-right', 'j-row__chev');
      b.querySelector('.j-row__title').textContent = r.title; var sub = b.querySelector('.j-row__sub'); if (Array.isArray(r.sub)) subParts(sub, r.sub); else if (r.sub) sub.textContent = r.sub; else sub.remove();
      if (r.value != null) b.querySelector('.j-row__value').textContent = r.value;
      b.addEventListener('click', r.fn); li.appendChild(b); ul.appendChild(li);
    });
    s.appendChild(ul); if (footer) s.appendChild(el('p', 'j-section-footer', footer)); return s;
  }

   
  function keyWords(text) {
    var t = String(text || ''), q = /[«"“]([^»"”]{12,})[»"”]/.exec(t); if (q) t = q[1];
    t = t.replace(/[ً-ٰٟـ]/g, '').replace(/[^ء-ي\s]/g, ' ').replace(/\s+/g, ' ').trim();
    return t.split(' ').slice(0, 7).join(' ');
  }
  function related(n, text) {
    if (!root.JawnaUI) return;
    var q = keyWords(text), box = el('div');
    var pv = el('p', 'fl-note'); pv.style.margin = '0 4px 12px'; pv.textContent = L('البحث بألفاظ الحديث: «' + q + '»', 'Searching by the hadith\'s words: «' + q + '»'); box.appendChild(pv);
    var sh;
    box.appendChild(list([
      { icon: 'search', color: 'emerald', title: L('الدرر السنية', 'Dorar (Arabic)'), sub: L('الروايات وأحكام العلماء عليها', 'Narrations and scholars\' rulings'), ext: 1, fn: function () { open('https://dorar.net/hadith/search?q=' + encodeURIComponent(q)); } },
      { icon: 'globe', color: 'blue', title: 'Sunnah.com', sub: L('الكتب الستة وغيرها مع الترجمة', 'The six books and more, with translation'), ext: 1, fn: function () { open('https://sunnah.com/search?q=' + encodeURIComponent(q)); } },
      { icon: 'hadith', color: 'brown', title: L('في هذه المكتبة', 'In this library'), sub: L('أحاديث بألفاظ قريبة', 'Hadiths with similar words'), fn: function () {
        sh.close(); var s = $('search'); if (!s) return; var words = q.split(' ').slice(0, 3).join(' ');
        setTimeout(function () { s.value = words; s.dispatchEvent(new Event('input', { bubbles: true })); try { s.focus({ preventScroll: true }); } catch (_) {} scrollTo(0, 0); }, 80);
      } }
    ], L('نتائج هذه المواقع لا تعني حكمًا جديدًا على الحديث؛ احفظ لكل رواية مصدرها وحكم من حكم عليها.', 'These results are not a new ruling on the hadith; keep each narration with its source and who graded it.')));
    sh = JawnaUI.sheet({ title: L('روايات أخرى وأحكام العلماء', 'Other narrations and rulings'), body: box, detents: ['fit'] });
  }
  function row(n, text, then) {
    return { icon: 'search', label: L('روايات أخرى وأحكام العلماء', 'Other narrations and rulings'), fn: then(function () { related(n, text); }) };
  }

   
  var shelf = null, shelfP = null;
  function loadShelf() { if (!shelfP) shelfP = fetch('/islam/learn/data/shelf.json?v=cf87fbcbbcd0').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) { shelf = j; return j; }, function (e) { shelfP = null; throw e; }); return shelfP; }
  function st() { var s = rj('jawna.hadith.shelf', null); if (!s || typeof s !== 'object') s = {}; s.pos = s.pos || {}; s.notes = s.notes || {}; s.rate = [0.75, 1, 1.25, 1.5].indexOf(s.rate) >= 0 ? s.rate : 1; return s; }
  var audio = null, now = null, saveT = 0;  
  function partUrl(b, p) { return 'https://archive.org/download/' + encodeURIComponent(b.ia) + '/' + encodeURIComponent(b.parts[p][0]); }
  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio(); audio.preload = 'metadata';
    audio.addEventListener('timeupdate', function () { if (!now) return; var t = Date.now(); if (t - saveT > 4000) { saveT = t; savePos(); } paintPlayer(); });
    audio.addEventListener('pause', function () { savePos(); paintPlayer(); });
    audio.addEventListener('play', paintPlayer);
    audio.addEventListener('ended', function () { if (!now) return; var b = now.book; if (now.part + 1 < b.parts.length) { playPart(b, now.part + 1, 0); } else { savePos(true); paintPlayer(); } });
    audio.addEventListener('error', function () { if (now) toast(L('تعذر تشغيل التسجيل. تحقق من الاتصال.', 'Could not play. Check the connection.'), 'wifi-off'); paintPlayer(); });
    return audio;
  }
  function savePos(done) { if (!now || !audio) return; var s = st(); s.pos[now.book.id] = done ? { part: 0, t: 0, done: 1 } : { part: now.part, t: Math.floor(audio.currentTime || 0), at: Date.now() }; wj('jawna.hadith.shelf', s); }
  function playPart(b, p, t) {
    var a = ensureAudio(); now = { book: b, part: p };
    a.src = partUrl(b, p); a.playbackRate = st().rate; a.defaultPlaybackRate = st().rate;
    var seek = function () { try { if (t) a.currentTime = t; } catch (_) {} a.removeEventListener('loadedmetadata', seek); };
    a.addEventListener('loadedmetadata', seek);
    a.play().catch(function () {});
    if ('mediaSession' in navigator) try { navigator.mediaSession.metadata = new MediaMetadata({ title: b.parts[p][1], artist: en() ? b.byEn : b.by, album: en() ? b.en : b.t, artwork: window.FawzReciterArt ? window.FawzReciterArt('') : []   }); } catch (_) {}
    paintPlayer(); drawParts();
  }
  var ui = null;  
  function paintPlayer() {
    if (!ui || !ui.player || !now || now.book !== ui.book) return;
    var P = ui.player, a = audio, d = a && isFinite(a.duration) ? a.duration : ui.book.parts[now.part][2];
    P.title.textContent = ui.book.parts[now.part][1];
    P.bar.style.setProperty('--p', d ? Math.min(1, (a.currentTime || 0) / d).toFixed(3) : 0);
    P.cur.textContent = clock(a && a.currentTime); P.dur.textContent = clock(d);
    var playing = a && !a.paused;
    P.play.innerHTML = icon(playing ? 'pause' : 'play'); P.play.setAttribute('aria-label', playing ? L('إيقاف مؤقت', 'Pause') : L('تشغيل', 'Play'));
    P.rate.textContent = String(st().rate).replace('.', en() ? '.' : '٫') + '×';
  }
  function drawParts() {
    if (!ui || !ui.partsBox) return;
    var b = ui.book, s = st(), box = ui.partsBox; box.textContent = '';
    box.appendChild(list(b.parts.map(function (p, i) {
      var on = now && now.book === b && now.part === i, saved = s.pos[b.id] && s.pos[b.id].part === i && s.pos[b.id].t;
      return { icon: on ? 'speaker' : 'play', color: on ? 'emerald' : 'gray', title: p[1], value: saved && !on ? L('توقفت عند ', 'Stopped at ') + clock(saved) : clock(p[2]), fn: function () { var ss = st().pos[b.id]; playPart(b, i, ss && ss.part === i ? ss.t : 0); } };
    }), '', L('الأجزاء', 'Parts')));
    drawNotes();
  }
  function drawNotes() {
    if (!ui || !ui.notesBox) return;
    var b = ui.book, notes = (st().notes[b.id] || []).slice().sort(function (x, y) { return x.part - y.part || x.t - y.t; }), box = ui.notesBox; box.textContent = '';
    if (!notes.length) return;
    var s = el('section', 'j-section'); s.appendChild(el('h3', 'j-section-header', L('ملاحظاتي', 'My notes')));
    var ul = el('ul', 'j-list');
    notes.forEach(function (n) {
      var li = el('li'), r = el('button', 'j-row'); r.type = 'button';
      var body = el('span', 'j-row__body lb-note'); var tm = el('b', '', clock(n.t)); body.appendChild(tm); var tx = el('span', '', (b.parts.length > 1 ? b.parts[n.part][1] + ' · ' : '') + n.text); body.appendChild(tx);
      r.appendChild(body); r.addEventListener('click', function () { playPart(b, n.part, n.t); });
      r.addEventListener('contextmenu', function (e) { e.preventDefault(); delNote(n); });
      var del = el('button', 'j-icon-btn'); del.type = 'button'; del.setAttribute('aria-label', L('حذف الملاحظة', 'Delete note')); del.innerHTML = icon('trash'); del.addEventListener('click', function (e) { e.stopPropagation(); delNote(n); });
      r.appendChild(del); li.appendChild(r); ul.appendChild(li);
    });
    s.appendChild(ul); box.appendChild(s);
  }
  function delNote(n) {   if (root.JawnaUI && JawnaUI.confirm && !delNote.ok) { JawnaUI.confirm({ title: L('حذف الملاحظة؟', 'Delete this note?'), text: n.text, ok: L('حذف', 'Delete'), cancel: L('إلغاء', 'Cancel'), destructive: true }).then(function (ok) { if (ok) { delNote.ok = 1; try { delNote(n); } finally { delNote.ok = 0; } } }); return; } var s = st(), b = ui.book; s.notes[b.id] = (s.notes[b.id] || []).filter(function (x) { return !(x.part === n.part && x.t === n.t && x.text === n.text); }); if (!wj('jawna.hadith.shelf', s)) return toast(L('لم يُحفظ التغيير', 'The change was not saved.'), 'info'); drawNotes(); }
  function addNote() {
    if (!now || !audio || !root.JawnaUI) { toast(L('شغّل جزءًا أولًا', 'Play a part first'), 'info'); return; }
    var t = Math.floor(audio.currentTime || 0), part = now.part, b = now.book;
    var box = el('div'); box.innerHTML = '<div class="j-list" style="padding:10px 14px"><textarea rows="3" maxlength="200" style="width:100%;border:0;background:transparent;font:inherit;color:inherit;resize:vertical"></textarea></div>';
    var ta = box.querySelector('textarea'); ta.placeholder = L('فائدة أو سؤال عند ', 'A note at ') + clock(t);
    var save = el('button', 'j-btn j-btn--primary j-btn--block', L('حفظ', 'Save')); save.type = 'button'; save.style.marginTop = '12px'; box.appendChild(save);
    var sh = JawnaUI.sheet({ title: L('ملاحظة عند ', 'Note at ') + clock(t), body: box, detents: ['fit'] });
    setTimeout(function () { try { ta.focus(); } catch (_) {} }, 300);
    save.addEventListener('click', function () { var x = ta.value.trim(); if (!x) { sh.close(); return; } var s = st(); (s.notes[b.id] = s.notes[b.id] || []).push({ part: part, t: t, text: x.slice(0, 200), at: Date.now() }); if (!wj('jawna.hadith.shelf', s)) return toast(L('لم يُحفظ التغيير', 'The change was not saved.'), 'info'); sh.close(); drawNotes(); toast(L('حُفظت الملاحظة', 'Note saved')); });
  }
  function bookView(box, b, back) {
    box.textContent = '';
    var bk = el('button', 'j-btn j-btn--ghost j-btn--sm'); bk.type = 'button'; bk.innerHTML = icon('chevron-left', 'ji-dir') + L('الكتب الصوتية', 'Audiobooks'); bk.style.justifySelf = 'start'; bk.addEventListener('click', back); box.appendChild(bk);
    var card = el('div', 'j-card lb-player'); card.appendChild(el('p', 'lb-player__t', en() ? b.en : b.t)); card.appendChild(el('p', 'fl-note', en() ? b.byEn : b.by));
    var title = el('p', 'fl-note', ''); title.style.fontWeight = '600'; title.style.color = 'var(--j-label)'; card.appendChild(title);
    var bar = el('div', 'j-progress'); bar.appendChild(el('i')); card.appendChild(bar);
    var tm = el('div', 'lb-time'), cur = el('span', '', '0:00'), dur = el('span', '', '0:00'); tm.appendChild(cur); tm.appendChild(dur); card.appendChild(tm);
    var ctl = el('div', 'lb-ctl'); ctl.setAttribute('dir', 'ltr');
    var rate = el('button', 'j-btn j-btn--gray j-btn--sm'); rate.type = 'button'; rate.setAttribute('aria-label', L('السرعة', 'Speed'));
    var b15 = el('button', 'j-icon-btn'); b15.type = 'button'; b15.setAttribute('aria-label', L('رجوع ١٥ ثانية', 'Back 15 seconds')); b15.innerHTML = '<b style="font-size:13px">-15</b>';
    var play = el('button', 'lb-play'); play.type = 'button';
    var f30 = el('button', 'j-icon-btn'); f30.type = 'button'; f30.setAttribute('aria-label', L('تقديم ٣٠ ثانية', 'Forward 30 seconds')); f30.innerHTML = '<b style="font-size:13px">+30</b>';
    var note = el('button', 'j-icon-btn'); note.type = 'button'; note.setAttribute('aria-label', L('ملاحظة عند هذا الوقت', 'Note at this time')); note.innerHTML = icon('pencil');
    [rate, b15, play, f30, note].forEach(function (x) { ctl.appendChild(x); }); card.appendChild(ctl);
    box.appendChild(card);
    ui = { box: box, book: b, player: { title: title, bar: bar, cur: cur, dur: dur, play: play, rate: rate }, partsBox: el('div'), notesBox: el('div') };
    box.appendChild(ui.notesBox); box.appendChild(ui.partsBox);
    var s = st(), p0 = s.pos[b.id] && !s.pos[b.id].done ? s.pos[b.id] : { part: 0, t: 0 };
    if (!now || now.book.id !== b.id) { title.textContent = b.parts[p0.part][1] + (p0.t ? ' · ' + L('توقفت عند ', 'stopped at ') + clock(p0.t) : ''); dur.textContent = clock(b.parts[p0.part][2]); play.innerHTML = icon('play'); rate.textContent = String(s.rate).replace('.', en() ? '.' : '٫') + '×'; }
    play.addEventListener('click', function () { if (now && now.book.id === b.id && audio) { if (audio.paused) audio.play().catch(function () {}); else audio.pause(); } else { var q = st().pos[b.id]; q = q && !q.done ? q : { part: 0, t: 0 }; playPart(b, q.part, q.t); } });
    b15.addEventListener('click', function () { if (audio && now && now.book.id === b.id) audio.currentTime = Math.max(0, audio.currentTime - 15); });
    f30.addEventListener('click', function () { if (audio && now && now.book.id === b.id) audio.currentTime = Math.min(audio.duration || 1e9, audio.currentTime + 30); });
    rate.addEventListener('click', function () { var s2 = st(), R = [0.75, 1, 1.25, 1.5]; s2.rate = R[(R.indexOf(s2.rate) + 1) % R.length]; wj('jawna.hadith.shelf', s2); if (audio) { audio.playbackRate = s2.rate; audio.defaultPlaybackRate = s2.rate; } rate.textContent = String(s2.rate).replace('.', en() ? '.' : '٫') + '×'; });
    note.addEventListener('click', addNote);
    drawParts(); paintPlayer();
  }
  function audioView(box) {
    ui = null; box.textContent = '';
    loadShelf().then(function (j) {
      var s = st(), books = j.books.slice().sort(function (x, y) { return (en() ? (x.lang === 'en' ? -1 : 1) - (y.lang === 'en' ? -1 : 1) : 0); });
      box.appendChild(list(books.map(function (b) {
        var p = s.pos[b.id], total = b.parts.reduce(function (n, x) { return n + x[2]; }, 0);
        return { icon: 'headphones', color: b.lang === 'en' ? 'blue' : 'brown', title: en() ? b.en : b.t, sub: (function () { var np = b.parts.length, hh = Math.round(total / 3600), mm = Math.max(1, Math.round(total / 60)), pp = PL(np, '{n} جزء صوتي'), tp = total >= 3600 ? PL(hh, 'نحو {n} ساعة') : PL(mm, '{n} دقيقة');  
          return [en() ? b.byEn : { ar: b.by }, pp ? { t: pp } : parts(np), tp ? { t: tp } : total >= 3600 ? ar(hh) + L('\u00a0س', '\u00a0h') : ar(mm) + L('\u00a0د', '\u00a0min')]; })(), value: p && !p.done && (p.part || p.t) ? L('متابعة', 'Resume') : null, fn: function () { bookView(box, b, function () { audioView(box); }); } };
      }), L('تسجيلات LibriVox بأصوات متطوعين، في الملك العام. تُشغّل من archive.org ويُحفظ موضعك.', 'LibriVox volunteer recordings, public domain. Played from archive.org; your place is saved.')));
    }, function () { box.appendChild(el('p', 'fl-note', L('تعذر تحميل القائمة. تحقق من الاتصال.', 'Could not load the list. Check the connection.'))); });
  }
   
  var BOOKS = [  
    ['صحيح البخاري', 'Sahih al-Bukhari', 'البخاري', 'al-Bukhari', 256], ['صحيح مسلم', 'Sahih Muslim', 'مسلم', 'Muslim', 261],
    ['عمدة الأحكام', 'Umdat al-Ahkam', 'عبد الغني المقدسي', 'Abd al-Ghani al-Maqdisi', 600], ['بلوغ المرام', 'Bulugh al-Maram', 'ابن حجر', 'Ibn Hajar', 852],
    ['تفسير ابن كثير', 'Tafsir Ibn Kathir', 'ابن كثير', 'Ibn Kathir', 774], ['تفسير السعدي', 'Tafsir al-Sa\'di', 'السعدي', 'al-Sa\'di', 1376], ['زاد المعاد', 'Zad al-Ma\'ad', 'ابن القيم', 'Ibn al-Qayyim', 751], ['الأذكار', 'Al-Adhkar', 'النووي', 'al-Nawawi', 676]
  ];
  function booksView(box) {
    ui = null; box.textContent = '';
    var srch = el('div', 'j-search'); srch.innerHTML = icon('search') + '<input type="search" enterkeyhint="search" autocomplete="off">';
    var inp = srch.querySelector('input'); inp.placeholder = L('ابحث عن كتاب في المكتبة الشاملة', 'Search a book in al-Maktaba al-Shamila'); inp.setAttribute('aria-label', inp.placeholder);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && inp.value.trim()) open('https://shamela.ws/search?q=' + encodeURIComponent(inp.value.trim())); });
    srch.style.marginBottom = '12px'; box.appendChild(srch);
    box.appendChild(list([{ icon: 'quran', color: 'green', title: L('١٠١ كتاب نافع', '101 helpful books'), sub: L('الداء والدواء، رياض الصالحين، الأذكار، قصص الأنبياء وغيرها، كاملة داخل المطوع', 'Al-Da\u2019 wal-Dawa\u2019, Riyad al-Salihin, al-Adhkar, Stories of the Prophets and more, in full inside Al Mutawwa'), fn: function () { location.href = '/islam/books/'; } }], null, L('داخل التطبيق', 'In the app')));  
    box.appendChild(list(BOOKS.map(function (b) { return { icon: 'doc', color: 'brown', title: en() ? b[1] : b[0], sub: en() ? b[3] + ' (' + died(b[4]) + ')' : [{ ar: b[2] }, died(b[4])], ext: 1, fn: function () { open('https://shamela.ws/search?q=' + encodeURIComponent(b[0])); } }; }), L('تُفتح في المكتبة الشاملة.', 'Opens in al-Maktaba al-Shamila.'), L('كتب موثوقة', 'Trusted books')));
    box.appendChild(list([
      { icon: 'doc', color: 'teal', title: L('تراث', 'Turath'), sub: L('قراءة الكتب بصفحاتها وحواشيها', 'Read books with pages and footnotes'), ext: 1, fn: function () { open('https://app.turath.io/'); } },
      { icon: 'search', color: 'indigo', title: L('الباحث في الكتب', 'Bahith'), sub: L('ابحث عن كتاب وروابط تحميله', 'Find a book and its download links'), ext: 1, fn: function () { open('https://bahith.app/'); } },
      { icon: 'globe', color: 'gray', title: L('كنوز', 'Kunuz'), sub: L('دليل المشاريع العلمية الرقمية', 'A guide to digital Islamic projects'), ext: 1, fn: function () { open('https://kunuz.net/'); } }
    ], L('مواقع خارجية؛ لكل موقع شروطه.', 'External sites, each with its own terms.'), L('أدوات البحث', 'Research tools')));
  }
  function openLibrary() {
    if (!root.JawnaUI) return;
    var box = el('div', 'fl-view'), seg = el('div', 'j-seg j-seg--lg'), body = el('div');
    seg.innerHTML = '<button type="button" value="a" aria-checked="true"></button><button type="button" value="b" aria-checked="false"></button>';
    seg.children[0].textContent = L('استماع', 'Listen'); seg.children[1].textContent = L('كتب', 'Books');
    box.appendChild(seg); box.appendChild(body);
    var sh = JawnaUI.sheet({ title: L('المكتبة', 'Library'), body: box, detents: ['large'], onClose: function () { ui = null; } });
    JawnaUI.wire(box);
    seg.addEventListener('change', function (e) { if (e.detail.value === 'b') booksView(body); else audioView(body); });
    if (now) bookView(body, now.book, function () { audioView(body); }); else audioView(body);
    return sh;
  }
  function mountButton() {
    var trail = doc.querySelector('.j-nav__trail'), toc = $('btn-toc'); if (!trail || $('fl-lib')) return;
    var b = el('button', 'j-icon-btn'); b.type = 'button'; b.id = 'fl-lib'; b.setAttribute('aria-label', L('المكتبة: كتب وتسجيلات', 'Library: books and audio')); b.title = b.getAttribute('aria-label');
    b.innerHTML = '<svg class="ji" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round"><path d="M4.5 4h3v16h-3zM9.5 4h3v16h-3z"/><path d="m14.6 5.2 2.9-.8 3.9 15-2.9.8z"/></svg>';
    b.addEventListener('click', openLibrary);
    trail.insertBefore(b, toc || trail.firstChild);
  }
  root.FawzHadithLib = { row: row, related: related, open: openLibrary };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', mountButton); else mountButton();
})(window);
