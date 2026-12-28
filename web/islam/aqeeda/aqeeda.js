 
(function () {
  'use strict';
  var D = '/islam/aqeeda/data/', IDX_URL = '/islam/aqeeda/data/index.json?v=78fe7ad89b92';
  var ICON = (function () { try { var u = document.querySelector('use[href*="/islam/ui/icons.svg?v="],link[href*="/islam/ui/icons.svg?v="]'), h = u && u.getAttribute('href'); if (h) return h.split('#')[0] + '#'; } catch (_) {} return '/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#'; })();  
  var app = document.getElementById('fq-app'), h1 = document.getElementById('fq-h1'), navt = document.getElementById('fq-navt');
  var IDX = null, BOOKS = {}, LAST = 'fawz.aqeeda.last', QK = 'fawz.aqeeda.q', routed = null;
   
  app.setAttribute('dir', 'rtl'); app.setAttribute('lang', 'ar'); h1.setAttribute('dir', 'auto'); if (navt) navt.setAttribute('dir', 'auto');
   
  function clean(t) { return String(t == null ? '' : t).replace(/^[\u064B-\u0652\s:\u060C]+/, ''); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(n) { try { return Number(n).toLocaleString(en() ? 'en-US' : 'ar-EG'); } catch (_) { return String(n); } }
  function bookName(t) { return String(t).replace(/^\s*كِ?تا?ا?بُ?\s*/, '').replace(/^كتاب\s*/, '').trim() || t; }
  function getJSON(u, nc) { return fetch(u, nc ? { cache: 'no-cache' } : undefined).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function book(i) { return BOOKS[i] ? Promise.resolve(BOOKS[i]) : getJSON(D + 'b' + i + '.json?v=' + (IDX.books.filter(function (b) { return b.i === i; })[0] || {}).v).then(function (b) { BOOKS[i] = b; return b; }); }
   
  function en() { try { return window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() !== 'ar'; } catch (_) {} return document.documentElement.lang !== 'ar'; }
   
  function L(a, e) { if (!en()) return a; try { var S = window.JawnaSettings, lg = S.lang(); if (lg !== 'en' && S.i18nOk && S.i18nOk() && S.t) { var o = S.t(a); if (o && (o !== a || (S.known && S.known(a)))) return o; } } catch (_) {} return e; }
  function RT() { return document.documentElement.dir === 'rtl' && en(); }
  function uiLang() { try { return JawnaSettings.lang(); } catch (_) { return 'en'; } }
  var D_EN = en() ? ' dir="' + (RT() ? 'rtl' : 'ltr') + '" lang="' + esc(uiLang()) + '"' : '';
  

  var NAMES_EN = {};
  function enBook(bk) { var m = en() && bk && NAMES_EN[bk.t]; return m && m[0] || ''; }
  function enCh(bk, ci) { var m = en() && bk && NAMES_EN[bk.t]; return m && m[1].length === (bk.ch || []).length && m[1][ci] || ''; }
  function bkOf(i) { return IDX.books.filter(function (b) { return b.i === i; })[0]; }
   
  function rowName(e, a) { return e ? '<span class="j-row__title">' + esc(e) + '</span><span class="j-row__sub"><bdi dir="rtl" lang="ar">' + esc(a) + '</bdi></span>' : '<span class="j-row__title">' + esc(a) + '</span>'; }
   
  function appDir(menu) { var l = menu && en(); app.setAttribute('dir', l && !RT() ? 'ltr' : 'rtl'); app.setAttribute('lang', l ? 'en' : 'ar'); }
  function foot() { var f = document.querySelector('.fq-src'); if (f && en()) { f.setAttribute('dir', RT() ? 'rtl' : 'ltr'); f.setAttribute('lang', uiLang()); f.innerHTML = esc(L('كل ما هنا من {x}. رتّبناه وبسّطنا لغته فقط، ولكل صفحة رابط لأصلها.', 'Everything here is from the {x}. We only arranged it and made the wording simpler; every page links to its source.')).replace('{x}', '<a href="https://dorar.net/aqeeda" target="_blank" rel="noopener">' + (uiLang() === 'en' ? 'Aqeedah Encyclopedia – Dorar.net' : 'Dorar.net') + '</a>'); } }
  foot();
  function setTitle(t) { t = clean(t); h1.textContent = t; if (navt) navt.textContent = t; try { document.title = t + L(' · المطوع', ' · Al Mutawwa'); } catch (_) {} }
  function parse() { var o = {}; location.hash.replace(/^#/, '').split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) o[p[0]] = decodeURIComponent(p[1] || ''); }); return o; }
   
  function go(h) { if (location.hash !== h) { history.pushState({ fq: 1, prev: location.hash }, '', h || location.pathname + location.search); } route(); }
  function up(h) { if (history.state && history.state.prev === h) history.back(); else { history.replaceState(history.state, '', h || location.pathname + location.search); route(); } }
  function chev() { return '<svg class="j-row__chev ji" aria-hidden="true"><use href="' + ICON + 'i-chevron-right"/></svg>'; }
   
  function norm(s) { return String(s).replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').toLowerCase(); }

  function home() {
    setTitle(L('تعلّم العقيدة', 'Learn Aqeedah')); appDir(1);
    var last = null; try { last = JSON.parse(localStorage.getItem(LAST) || 'null'); } catch (_) {}
    var h = '<div class="fq-wrap"><p class="fq-sub"' + D_EN + '>' + L('', 'Short questions and easy answers about Islamic creed: faith in Allah, His angels, books, messengers, the Last Day and decree. {n} questions.').replace('{n}', num(IDX.total)) + '</p>';
    if (en()) h += '<p class="fq-sub"' + D_EN + '>' + (uiLang() === 'en' ? '<b>Answers are in Arabic.</b> The questions and answers are the Arabic text of the Aqeedah Encyclopedia (Dorar.net); they are not translated. Chapter names are shown in English with the Arabic under them.' : esc(L('الأجوبة بالعربية (غير مترجمة).', 'Answers are in Arabic (not translated).'))) + '</p>';
    h += '<label class="fq-search"><svg class="ji" aria-hidden="true"><use href="' + ICON + 'i-search"/></svg><input id="fq-q" type="text" enterkeyhint="search" placeholder="' + (uiLang() === 'en' || !en() ? L('ابحث: التوحيد، الملائكة، عذاب القبر، الشفاعة…', 'Search, e.g. angels or التوحيد') : L('بحث', 'Search') + ': التوحيد') + '"' + (en() ? ' dir="auto"' : '') + ' autocomplete="off"><button type="button" id="fq-x" hidden aria-label="' + L('مسح', 'Clear') + '">×</button></label>';
    h += '<div id="fq-results"></div><div id="fq-main">';
    if (last && IDX.books.some(function (b) { return b.i === last.b; })) {
      h += '<div class="fq-list"><a class="j-row" href="#b=' + last.b + '&c=' + last.c + '"><span class="j-row__icon j-row__icon--soft" style="--c:var(--j-tint)"><svg class="ji" aria-hidden="true"><use href="' + ICON + 'i-bookmark-fill"/></svg></span><span class="j-row__body"><span class="j-row__title"' + D_EN + '>' + L('تابع من حيث توقفت', 'Continue where you left off') + '</span><span class="j-row__sub">' + esc(clean(last.t)) + '</span></span>' + chev() + '</a></div>';
    }
    h += '<div class="fq-list">';
    IDX.books.forEach(function (b) {
      h += '<a class="j-row" href="#b=' + b.i + '"><span class="j-row__body">' + rowName(enBook(b), bookName(b.t)) + '</span><span class="fq-n">' + num(b.n) + '</span>' + chev() + '</a>';
    });
    h += '</div></div></div>';
    app.innerHTML = h;
    var q = document.getElementById('fq-q'), x = document.getElementById('fq-x'), t = 0;
    q.addEventListener('input', function () { x.hidden = !q.value; clearTimeout(t); t = setTimeout(function () { search(q.value); }, 220); });
    x.addEventListener('click', function () { q.value = ''; x.hidden = true; search(''); try { sessionStorage.removeItem(QK); } catch (_) {} q.focus(); });
     
    q.addEventListener('input', function () { try { sessionStorage.setItem(QK, q.value); } catch (_) {} });
    var sq = ''; try { sq = sessionStorage.getItem(QK) || ''; } catch (_) {}
    if (sq) { q.value = sq; x.hidden = false; search(sq); }
  }

  var allP = null;
  function loadAll() { return allP || (allP = Promise.all(IDX.books.map(function (b) { return book(b.i); }))); }
  

  var fzSeq = 0;
  function fzTail(s) { return window.FzFind ? window.FzFind.allRow(s) : ''; }
  function search(s) {
    var res = document.getElementById('fq-results'), main = document.getElementById('fq-main'), my = ++fzSeq;
    s = String(s || '').trim();
    if (s.length < 2 || !window.FzFind) return searchOld(s);
    main.hidden = true; if (!res.firstChild) res.innerHTML = '<div class="fq-empty">…</div>';
    window.FzFind.search(s, { types: ['aqeeda'], k: 50, lang: 'ar' }).then(function (r) {
      if (my !== fzSeq) return;
      if (!r.rows.length) return searchOld(s);
      var F = window.FzFind, tag = en() ? '<em class="fq-artag" dir="ltr" lang="en">Arabic text</em>' : '';
      res.innerHTML = '<div class="fq-list">' + r.rows.map(function (x) {
        var h = String(x.link || '').replace(/^[^#]*/, ''), w = String(x.src || '').split(' \u00b7 ').slice(2).join(' \u00b7 ').replace(' \u203a ', ' \u00b7 ');
        return '<button class="fq-res" type="button" data-h="' + esc(h) + '"' + (en() ? ' dir="rtl" lang="ar"' : '') + '><b>' + F.mark(x.title, s) + '</b><span>' + F.mark(x.sub, s) + '</span><small>' + tag + esc(w) + '</small></button>';
      }).join('') + '</div>' + fzTail(s);
    }, function () { if (my === fzSeq) searchOld(s); });
  }
  function searchOld(s) {
    var my = fzSeq;  
    var res = document.getElementById('fq-results'), main = document.getElementById('fq-main');
    var words = norm(s).split(/\s+/).filter(function (w) { return w.length > 1; });
    if (!words.length) { res.innerHTML = ''; main.hidden = false; return; }
    main.hidden = true; res.innerHTML = '<div class="fq-empty">…</div>';
    loadAll().then(function () {
      if (my !== fzSeq) return;
      var out = [];
      IDX.books.forEach(function (bk) {
        var b = BOOKS[bk.i];
        b.ch.forEach(function (ch, ci) {
          ch.items.forEach(function (it) {
            it.c.forEach(function (c) {
              var nq = ' ' + norm(c[0]).replace(/[؟?،,.:()«»]/g, ' ') + ' ', hay = nq + norm(c[1] + ' ' + it.t), sc = 0;
              for (var k = 0; k < words.length; k++) {
                if (hay.indexOf(words[k]) < 0) return;
                if (nq.indexOf(' ' + words[k] + ' ') >= 0 || nq.indexOf(' ال' + words[k] + ' ') >= 0 || nq.indexOf(' و' + words[k] + ' ') >= 0) sc += 4; else if (nq.indexOf(words[k]) >= 0) sc += 2; else sc += 1;
              }
              if (words.length > 1 && nq.indexOf(words.join(' ')) >= 0) sc += 10;
              out.push({ sc: sc, b: bk.i, c: ci, id: it.id, q: c[0], a: c[1], w: bookName(b.t) + ' · ' + ch.t });
            });
          });
        });
      });
      out.sort(function (a, b) { return b.sc - a.sc; });
      if (!out.length) { res.innerHTML = '<div class="fq-list"><div class="fq-empty"' + D_EN + '>' + (uiLang() === 'en' || !en() ? L('لا توجد نتائج. جرّب كلمة أخرى.', 'No results. Try another Arabic word.') : L('لا توجد نتائج', 'No results')) + '</div></div>' + fzTail(s); return; }
      res.innerHTML = '<div class="fq-list">' + out.slice(0, 60).map(function (r) {
        return '<button class="fq-res" type="button" data-h="#b=' + r.b + '&c=' + r.c + '&p=' + r.id + '"' + (en() ? ' dir="rtl" lang="ar"' : '') + '><b>' + esc(r.q) + '</b><span>' + esc(r.a) + '</span><small>' + esc(r.w) + '</small></button>';
      }).join('') + '</div>' + fzTail(s);
    }).catch(function () { if (my === fzSeq) res.innerHTML = '<div class="fq-empty"' + D_EN + '>' + (uiLang() === 'en' || !en() ? L('تعذّر التحميل. تأكد من الاتصال.', 'Couldn\'t load. Check your connection.') : L('تعذّر التحميل', 'Couldn\'t load')) + '</div>'; });
  }

  function bookView(i) {
    var bk = IDX.books.filter(function (b) { return b.i === i; })[0];
    if (!bk) return go('');
    setTitle(enBook(bk) || bookName(bk.t)); appDir(1);
    var h = '<div class="fq-wrap"><button class="fq-crumb" type="button" data-h=""' + D_EN + '>' + '‹ ' + L('كل الأبواب', 'All chapters') + '</button>' + (en() ? '<p class="fq-sub"' + D_EN + '>' + esc(L('الأجوبة بالعربية (غير مترجمة).', 'Answers are in Arabic (not translated).')) + '</p>' : '') + '<div class="fq-list">';
    bk.ch.forEach(function (c, ci) {
      h += '<a class="j-row" href="#b=' + i + '&c=' + ci + '"><span class="j-row__body">' + rowName(enCh(bk, ci), clean(c[0])) + '</span><span class="fq-n">' + num(c[1]) + '</span>' + chev() + '</a>';
    });
    app.innerHTML = h + '</div></div>';
    scrollTo(0, 0);
  }

  function chapView(i, ci, pid) {
    app.innerHTML = '<div class="fq-empty">…</div>';
    book(i).then(function (b) {
      var ch = b.ch[ci]; if (!ch) return go('#b=' + i);
      var bkE = bkOf(i); appDir(0); setTitle(enCh(bkE, ci) || ch.t);
      try { localStorage.setItem(LAST, JSON.stringify({ b: i, c: ci, t: bookName(b.t) + ' · ' + ch.t })); } catch (_) {}
      var h = '<div class="fq-wrap"><button class="fq-crumb" type="button" data-h="#b=' + i + '"' + (enBook(bkE) ? D_EN : '') + '>‹ ' + esc(enBook(bkE) || bookName(b.t)) + '</button>', lastH = null;
      ch.items.forEach(function (it) {
        if (it.h && it.h !== lastH) { h += '<h2 class="fq-grp">' + esc(clean(it.h)) + '</h2>'; }
        lastH = it.h;
        h += '<section class="fq-item" id="p' + it.id + '">';
        it.c.forEach(function (c) { h += '<div class="fq-card"><p class="fq-q">' + esc(c[0]) + '</p><p class="fq-a">' + esc(c[1]) + '</p></div>'; });
        h += '<div class="fq-more">' + (it.ev && it.ev.length ? '<button type="button" data-ev="' + it.id + '" aria-expanded="false"' + D_EN + '>' + L('الدليل', 'Evidence') + '</button>' : '') +
          '<a href="https://dorar.net/aqeeda/' + it.id + '" target="_blank" rel="noopener"' + D_EN + '>' + L('المصدر', 'Source') + ' ↗' + '</a></div>';
        if (it.ev && it.ev.length) {
          h += '<div class="fq-ev" id="ev' + it.id + '" hidden>' + it.ev.map(function (e) {
            return e[0] === 'q' ? '<p><span class="fq-qr">﴿' + esc(e[1]) + '﴾</span> <small>' + esc(e[2]) + '</small></p>' : '<p>«' + esc(e[1]) + '» <small' + D_EN + '>' + L('حديث', 'Hadith') + '</small></p>';
          }).join('') + '</div>';
        }
        h += '</section>';
      });
      var bk = IDX.books.filter(function (x) { return x.i === i; })[0], nx = null;
      if (ci + 1 < b.ch.length) nx = { h: '#b=' + i + '&c=' + (ci + 1), t: b.ch[ci + 1].t, e: enCh(bkE, ci + 1) };
      else { var k = IDX.books.indexOf(bk); if (IDX.books[k + 1]) nx = { h: '#b=' + IDX.books[k + 1].i, t: bookName(IDX.books[k + 1].t), e: enBook(IDX.books[k + 1]) }; }
      if (nx) h += nx.e ? '<button class="fq-next" type="button" data-h="' + nx.h + '"' + D_EN + '>' + esc(L('التالي', 'Next')) + ': ' + esc(nx.e) + '<span>›</span></button>' : '<button class="fq-next" type="button" data-h="' + nx.h + '">' + L('التالي: ', 'Next: ') + esc(clean(nx.t)) + '<span>‹</span></button>';
      app.innerHTML = h + '</div>';
      var el = pid && document.getElementById('p' + pid);
      if (el) { el.classList.add('fq-hit'); el.scrollIntoView({ block: 'start' }); } else scrollTo(0, 0);
    }).catch(function () { app.innerHTML = '<div class="fq-empty"' + D_EN + '>' + (uiLang() === 'en' || !en() ? L('تعذّر التحميل. تأكد من الاتصال.', 'Couldn\'t load. Check your connection.') : L('تعذّر التحميل', 'Couldn\'t load')) + '</div>'; });
  }

  function route() {
    routed = location.hash; var o = parse();
    if (o.b != null && o.b !== '') { var i = +o.b; if (o.c != null && o.c !== '') chapView(i, +o.c, o.p); else bookView(i); }
    else home();
  }
  app.addEventListener('click', function (e) {
    var t = e.target.closest('[data-h]'), ah = e.target.closest('a[href^="#"]');
    if (ah && !t && !e.metaKey && !e.ctrlKey) { e.preventDefault(); go(ah.getAttribute('href')); return; }  
    if (t) { e.preventDefault(); var dh = t.getAttribute('data-h'); if (t.classList.contains('fq-crumb')) up(dh); else go(dh); return; }
    var ev = e.target.closest('[data-ev]');
    if (ev) { var box = document.getElementById('ev' + ev.getAttribute('data-ev')), open = box.hidden; box.hidden = !open; ev.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  });
   
  var back = document.querySelector('.j-nav .j-back');
  if (back) back.addEventListener('click', function (e) {
    var o = parse(); if (o.b == null || o.b === '') return;
    e.preventDefault(); up(o.c != null && o.c !== '' ? '#b=' + o.b : '');
  });
  function onNav() { if (location.hash !== routed) route(); }
  window.addEventListener('hashchange', onNav); window.addEventListener('popstate', onNav);
   
  window.addEventListener('jawna:i18n-ready', function () { if (!en() || uiLang() === 'en') return; D_EN = ' dir="' + (RT() ? 'rtl' : 'ltr') + '" lang="' + esc(uiLang()) + '"'; foot(); var q = document.getElementById('fq-q'), y = window.scrollY; if (IDX && !(q && q.value)) { route(); scrollTo(0, y); } });
  getJSON(IDX_URL).then(function (x) { IDX = x; route(); })
    .catch(function () { app.innerHTML = '<div class="fq-empty"' + D_EN + '>' + (uiLang() === 'en' || !en() ? L('تعذّر التحميل. تأكد من الاتصال.', 'Couldn\'t load. Check your connection.') : L('تعذّر التحميل', 'Couldn\'t load')) + '</div>'; });
})();
