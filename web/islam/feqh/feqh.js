 
(function () {
  'use strict';
  var D = '/islam/feqh/data/', IDX_URL = '/islam/feqh/data/index.json?v=ad11ec1bbb96';
  var ICON = (function () { try { var u = document.querySelector('use[href*="/islam/ui/icons.svg?v="],link[href*="/islam/ui/icons.svg?v="]'), h = u && u.getAttribute('href'); if (h) return h.split('#')[0] + '#'; } catch (_) {} return '/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#'; })();  
  var app = document.getElementById('fq-app'), h1 = document.getElementById('fq-h1'), navt = document.getElementById('fq-navt');
  var IDX = null, BOOKS = {}, LAST = 'fawz.feqh.last', QK = 'fawz.feqh.q', routed = null;
   
  var SK = 'fawz.feqh.saved', NK = 'fawz.feqh.notes', RK = 'fawz.feqh.read', FK = 'fawz.feqh.fs';
  function ld(k, d) { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (_) { return d; } }
  function sv(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } }
  var SAVED = ld(SK, {}), NOTES = ld(NK, {}), READ = ld(RK, {});
  function ico(n) { return '<svg class="ji" aria-hidden="true"><use href="' + ICON + n + '"/></svg>'; }
  function toast(t) { var el = document.createElement('div'); el.className = 'fq-toast'; el.textContent = t; document.body.appendChild(el); setTimeout(function () { el.classList.add('on'); }, 10); setTimeout(function () { el.remove(); }, 1800); }
  var FS = [1, 1.12, 1.25, 0.9], fsI = 0; try { fsI = +(localStorage.getItem(FK) || 0) || 0; } catch (_) {}
  function applyFs() { app.style.setProperty('--fq-scale', FS[fsI] || 1); }
  applyFs();
  var trail = document.querySelector('.j-nav__trail');
  if (trail) { var fb = document.createElement('button'); fb.type = 'button'; fb.className = 'j-icon-btn fq-fs'; fb.setAttribute('aria-label', L('حجم الخط', 'Text size')); fb.innerHTML = ico('i-textformat');
    fb.addEventListener('click', function () { fsI = (fsI + 1) % FS.length; try { localStorage.setItem(FK, fsI); } catch (_) {} applyFs(); toast(L('حجم الخط ', 'Text size ') + num(Math.round(FS[fsI] * 100)) + L('٪', '%')); }); trail.appendChild(fb); }
   
  app.setAttribute('dir', 'rtl'); app.setAttribute('lang', 'ar'); h1.setAttribute('dir', 'auto'); if (navt) navt.setAttribute('dir', 'auto');
   
  function clean(t) { return String(t == null ? '' : t).replace(/^[\u064B-\u0652\s:\u060C]+/, ''); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(n) { try { return Number(n).toLocaleString(en() ? 'en-US' : 'ar-EG'); } catch (_) { return String(n); } }
  function bookName(t) { return String(t).replace(/^\s*كِ?تا?ا?بُ?\s*/, '').replace(/^كتاب\s*/, '').trim() || t; }
  function getJSON(u, nc) { return fetch(u, nc ? { cache: 'no-cache' } : undefined).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function book(i) { return BOOKS[i] ? Promise.resolve(BOOKS[i]) : getJSON(D + 'b' + i + '.json?v=' + (IDX.books.filter(function (b) { return b.i === i; })[0] || {}).v).then(function (b) { BOOKS[i] = b; return b; }); }
   
  function en() { try { return window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() !== 'ar'; } catch (_) {} return document.documentElement.lang !== 'ar'; }
  function L(a, e) { return en() ? e : a; }
   
  var D_EN = en() ? ' dir="ltr" lang="en"' : '';
  

  var NAMES_EN = {};
  function enBook(bk) { var m = en() && bk && NAMES_EN[bk.t]; return m && m[0] || ''; }
  function enCh(bk, ci) { var m = en() && bk && NAMES_EN[bk.t]; return m && m[1].length === (bk.ch || []).length && m[1][ci] || ''; }
  function bkOf(i) { return IDX.books.filter(function (b) { return b.i === i; })[0]; }
   
  function rowName(e, a) { return e ? '<span class="j-row__title">' + esc(e) + '</span><span class="j-row__sub"><bdi dir="rtl" lang="ar">' + esc(a) + '</bdi></span>' : '<span class="j-row__title">' + esc(a) + '</span>'; }
   
  function appDir(menu) { var l = menu && en(); app.setAttribute('dir', l ? 'ltr' : 'rtl'); app.setAttribute('lang', l ? 'en' : 'ar'); }
  (function () { var f = document.querySelector('.fq-src'); if (f && en()) { f.setAttribute('dir', 'ltr'); f.setAttribute('lang', 'en'); f.innerHTML = 'Everything here is from the <a href="https://dorar.net/feqhia" target="_blank" rel="noopener">Fiqh Encyclopedia – Dorar.net</a>. We only arranged it and made the wording simpler; every page links to its source.'; } })();
  function setTitle(t) { t = clean(t); h1.textContent = t; if (navt) navt.textContent = t; try { document.title = t + L(' · المطوع', ' · Al Mutawwa'); } catch (_) {} }
  function parse() { var o = {}; location.hash.replace(/^#/, '').split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) o[p[0]] = decodeURIComponent(p[1] || ''); }); return o; }
   
  function go(h) { if (location.hash !== h) { history.pushState({ fq: 1, prev: location.hash }, '', h || location.pathname + location.search); } route(); }
  function up(h) { if (history.state && history.state.prev === h) history.back(); else { history.replaceState(history.state, '', h || location.pathname + location.search); route(); } }
  function chev() { return '<svg class="j-row__chev ji" aria-hidden="true"><use href="' + ICON + 'i-chevron-right"/></svg>'; }
   
  function norm(s) { return String(s).replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').toLowerCase(); }

  function home() {
    setTitle(L('تعلّم الفقه', 'Learn Fiqh')); appDir(1); stopWatch();
    var last = null; try { last = JSON.parse(localStorage.getItem(LAST) || 'null'); } catch (_) {}
    var h = '<div class="fq-wrap"><p class="fq-sub"' + D_EN + '>' + L('أسئلة قصيرة وأجوبة سهلة عن أحكام دينك. ' + num(IDX.total) + ' سؤال.', 'Short questions and easy answers about the rulings of your religion. ' + num(IDX.total) + ' questions.') + '</p>';
    if (en()) h += '<p class="fq-sub" lang="en"><b>Answers are in Arabic.</b> The questions and answers are the Arabic text of the Fiqh Encyclopedia (Dorar.net); they are not translated. Chapter names are shown in English with the Arabic under them.</p>';
    h += '<label class="fq-search"><svg class="ji" aria-hidden="true"><use href="' + ICON + 'i-search"/></svg><input id="fq-q" type="text" enterkeyhint="search" placeholder="' + L('ابحث: الوضوء، قصر الصلاة، زكاة الذهب…', 'Search, e.g. wudu or الصلاة') + '"' + (en() ? ' dir="auto"' : '') + ' autocomplete="off"><button type="button" id="fq-x" hidden aria-label="' + L('مسح', 'Clear') + '">×</button></label>';
    h += '<div id="fq-results"></div><div id="fq-main">';
    if (last && IDX.books.some(function (b) { return b.i === last.b; })) {
      h += '<div class="fq-list"><a class="j-row" href="#b=' + last.b + '&c=' + last.c + (last.p ? '&p=' + last.p : '') + '"><span class="j-row__icon j-row__icon--soft" style="--c:var(--j-tint)"><svg class="ji" aria-hidden="true"><use href="' + ICON + 'i-bookmark-fill"/></svg></span><span class="j-row__body"><span class="j-row__title"' + D_EN + '>' + L('أكمل من حيث توقفت', 'Continue where you left off') + '</span><span class="j-row__sub">' + esc(clean(last.t)) + '</span></span>' + chev() + '</a></div>';
    }
    var ns = Object.keys(SAVED).length, nn = Object.keys(NOTES).length;
    if (ns || nn) h += '<div class="fq-list"><a class="j-row" href="#saved=1"><span class="j-row__icon j-row__icon--soft" style="--c:var(--j-tint)">' + ico('i-bookmark') + '</span><span class="j-row__body"><span class="j-row__title"' + D_EN + '>' + L('المحفوظات والملاحظات', 'Saved & notes') + '</span><span class="j-row__sub"' + D_EN + '>' + num(ns) + L(' محفوظ · ', ' saved · ') + num(nn) + L(' ملاحظة', nn === 1 ? ' note' : ' notes') + '</span></span>' + chev() + '</a></div>';
    h += '<div class="fq-list">';
    IDX.books.forEach(function (b) {
      var rd = 0, tot = (b.ch || []).length; (b.ch || []).forEach(function (c, ci) { if (READ[b.i + '.' + ci]) rd++; });
      var prog = rd ? (rd >= tot ? '<span class="fq-done">' + ico('i-check-circle-fill') + '</span>' : '<span class="fq-prog">' + num(rd) + '/' + num(tot) + '</span>') : '';
      h += '<a class="j-row" href="#b=' + b.i + '"><span class="j-row__body">' + rowName(enBook(b), bookName(b.t)) + '</span>' + prog + '<span class="fq-n">' + num(b.n) + '</span>' + chev() + '</a>';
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
    window.FzFind.search(s, { types: ['feqh'], k: 50, lang: 'ar' }).then(function (r) {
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
      if (!out.length) { res.innerHTML = '<div class="fq-list"><div class="fq-empty"' + D_EN + '>' + L('لا توجد نتائج. جرّب كلمة أخرى.', 'No results. Try another word (search is in Arabic).') + '</div></div>' + fzTail(s); return; }
      res.innerHTML = '<div class="fq-list">' + out.slice(0, 60).map(function (r) {
        return '<button class="fq-res" type="button" data-h="#b=' + r.b + '&c=' + r.c + '&p=' + r.id + '"' + (en() ? ' dir="rtl" lang="ar"' : '') + '><b>' + esc(r.q) + '</b><span>' + esc(r.a) + '</span><small>' + esc(r.w) + '</small></button>';
      }).join('') + '</div>' + fzTail(s);
    }).catch(function () { if (my === fzSeq) res.innerHTML = '<div class="fq-empty"' + D_EN + '>' + L('تعذّر التحميل. تأكد من الاتصال.', 'Couldn\'t load. Check your connection.') + '</div>'; });
  }

  function bookView(i) {
    var bk = IDX.books.filter(function (b) { return b.i === i; })[0];
    if (!bk) return go('');
    setTitle(enBook(bk) || bookName(bk.t)); appDir(1); stopWatch();
    var h = '<div class="fq-wrap"><button class="fq-crumb" type="button" data-h=""' + D_EN + '>' + L('‹ كل الأبواب', '‹ All chapters') + '</button>' + (en() ? '<p class="fq-sub" lang="en">Answers are in Arabic (not translated).</p>' : '') + '<div class="fq-list">';
    bk.ch.forEach(function (c, ci) {
      h += '<a class="j-row" href="#b=' + i + '&c=' + ci + '"><span class="j-row__body">' + rowName(enCh(bk, ci), clean(c[0])) + '</span>' + (READ[i + '.' + ci] ? '<span class="fq-done">' + ico('i-check-circle-fill') + '</span>' : '') + '<span class="fq-n">' + num(c[1]) + '</span>' + chev() + '</a>';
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
        if (it.tip) h += '<p class="fq-tip">' + esc(it.tip) + '</p>';
        it.c.forEach(function (c) { h += '<div class="fq-card"><p class="fq-q">' + esc(c[0]) + '</p><p class="fq-a">' + esc(c[1]) + '</p></div>'; });
        h += noteHtml(it.id);
        h += '<div class="fq-more"><span class="fq-acts"><button type="button" class="fq-act' + (SAVED[it.id] ? ' on' : '') + '" data-save="' + it.id + '" aria-label="' + L('حفظ', 'Save') + '" aria-pressed="' + (SAVED[it.id] ? 'true' : 'false') + '">' + ico(SAVED[it.id] ? 'i-bookmark-fill' : 'i-bookmark') + '</button><button type="button" class="fq-act" data-note="' + it.id + '" aria-label="' + L('ملاحظة', 'Note') + '">' + ico('i-pencil') + '</button><button type="button" class="fq-act" data-share="' + it.id + '" aria-label="' + L('مشاركة', 'Share') + '">' + ico('i-share') + '</button></span>' + (it.ev && it.ev.length ? '<button type="button" data-ev="' + it.id + '" aria-expanded="false">' + L('الدليل', 'Evidence') + '</button>' : '') +
          '<a href="https://dorar.net/feqhia/' + it.id + '" target="_blank" rel="noopener">' + L('المصدر ↗', 'Source ↗') + '</a></div>';
        if (it.ev && it.ev.length) {
          h += '<div class="fq-ev" id="ev' + it.id + '" hidden>' + it.ev.map(function (e) {
            return e[0] === 'q' ? '<p><span class="fq-qr">﴿' + esc(e[1]) + '﴾</span> <small>' + esc(e[2]) + '</small></p>' : '<p>«' + esc(e[1]) + '» <small>' + L('حديث', 'Hadith') + '</small></p>';
          }).join('') + '</div>';
        }
        h += '</section>';
      });
      var bk = IDX.books.filter(function (x) { return x.i === i; })[0], nx = null;
      if (ci + 1 < b.ch.length) nx = { h: '#b=' + i + '&c=' + (ci + 1), t: b.ch[ci + 1].t, e: enCh(bkE, ci + 1) };
      else { var k = IDX.books.indexOf(bk); if (IDX.books[k + 1]) nx = { h: '#b=' + IDX.books[k + 1].i, t: bookName(IDX.books[k + 1].t), e: enBook(IDX.books[k + 1]) }; }
      if (nx) h += nx.e ? '<button class="fq-next" type="button" data-h="' + nx.h + '"' + D_EN + '>Next: ' + esc(nx.e) + '<span>›</span></button>' : '<button class="fq-next" type="button" data-h="' + nx.h + '">' + L('التالي: ', '<bdi>Next:</bdi> ') + esc(clean(nx.t)) + '<span>‹</span></button>';
      app.innerHTML = h + '</div>';
      var el = pid && document.getElementById('p' + pid);
      if (el) { el.classList.add('fq-hit'); el.scrollIntoView({ block: 'start' }); } else scrollTo(0, 0);
      CUR = { i: i, ci: ci, b: b, ch: ch };
      watchRead(i, ci, bookName(b.t) + ' · ' + ch.t);
    }).catch(function () { app.innerHTML = '<div class="fq-empty"' + D_EN + '>' + L('تعذّر التحميل. تأكد من الاتصال.', 'Couldn\'t load. Check your connection.') + '</div>'; });
  }

  var CUR = null, posT = 0, obs = null;
  function stopWatch() { if (obs) obs.disconnect(); obs = null; window.onscroll = null; }
  function noteHtml(id) { var n = NOTES[id]; return '<div class="fq-note" id="nt' + id + '"' + (n ? '' : ' hidden') + '>' + (n ? '<p class="fq-note__t">' + esc(n.t) + '</p>' : '') + '</div>'; }
  function findItem(id) { if (!CUR) return null; for (var k = 0; k < CUR.ch.items.length; k++) if (String(CUR.ch.items[k].id) === String(id)) return CUR.ch.items[k]; return null; }
  function itemText(it) { return it.c.map(function (c) { return c[0] + '\n' + c[1]; }).join('\n\n'); }
  function watchRead(i, ci, title) {
    stopWatch();
    var end = app.querySelector('.fq-next') || app.querySelector('.fq-item:last-of-type');
    if (end && 'IntersectionObserver' in window) {
      obs = new IntersectionObserver(function (es) { if (es[0].isIntersecting && !READ[i + '.' + ci]) { READ[i + '.' + ci] = 1; sv(RK, READ); } });
      obs.observe(end);
    }
    window.onscroll = function () { clearTimeout(posT); posT = setTimeout(function () {
      var its = app.querySelectorAll('.fq-item'), top = null;
      for (var k = 0; k < its.length; k++) { if (its[k].getBoundingClientRect().bottom > 100) { top = its[k].id.slice(1); break; } }
      if (top) sv(LAST, { b: i, c: ci, p: top, t: title });
    }, 400); };
  }
  function savedView() {
    setTitle(L('المحفوظات', 'Saved')); stopWatch(); appDir(0);
    var ids = {}; Object.keys(SAVED).forEach(function (k) { ids[k] = 1; }); Object.keys(NOTES).forEach(function (k) { ids[k] = 1; });
    var list = Object.keys(ids).map(function (k) { var s = SAVED[k] || NOTES[k] || {}; return { id: k, b: s.b, c: s.c, q: s.q || '', w: s.w || '', at: Math.max((SAVED[k] || {}).at || 0, (NOTES[k] || {}).at || 0), n: NOTES[k] && NOTES[k].t }; })
      .sort(function (a, b) { return b.at - a.at; });
    var h = '<div class="fq-wrap"><button class="fq-crumb" type="button" data-h=""' + D_EN + '>' + L('‹ كل الأبواب', '‹ All chapters') + '</button>';
    if (!list.length) h += '<div class="fq-list"><div class="fq-empty">' + ico('i-bookmark') + '<br><span' + D_EN + '>' + L('اضغط علامة الحفظ تحت أي سؤال ليظهر هنا.', 'Tap the bookmark under any question to keep it here.') + '</span></div></div>';
    else h += '<div class="fq-list">' + list.map(function (r) {
      return '<button class="fq-res" type="button" data-h="#b=' + r.b + '&c=' + r.c + '&p=' + r.id + '"><b>' + (SAVED[r.id] ? '<span class="fq-bm">' + ico('i-bookmark-fill') + '</span>' : '') + esc(r.q) + '</b>' + (r.n ? '<span class="fq-res__n">' + ico('i-pencil') + ' ' + esc(r.n) + '</span>' : '') + '<small>' + esc(r.w) + '</small></button>';
    }).join('') + '</div>';
    app.innerHTML = h + '</div>'; scrollTo(0, 0);
  }
  function meta(id) { var it = findItem(id); return it && CUR ? { b: CUR.i, c: CUR.ci, q: it.c[0] ? it.c[0][0] : it.t, w: bookName(CUR.b.t) + ' · ' + CUR.ch.t, at: Date.now() } : null; }
  function onSave(btn) {
    var id = btn.getAttribute('data-save');
    var next = Object.assign({}, SAVED), on = !SAVED[id];
    if (on) { var m = meta(id); if (!m) return; next[id] = m; } else delete next[id];
    if (!sv(SK, next)) return toast(L('لم يُحفظ التغيير', 'The change was not saved.'));
    SAVED = next;
    toast(on ? L('حُفظ ✓', 'Saved ✓') : L('أُزيل من المحفوظات', 'Removed from saved'));
    btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); btn.innerHTML = ico(on ? 'i-bookmark-fill' : 'i-bookmark');
  }
  function onNote(id) {
    var box = document.getElementById('nt' + id); if (!box) return;
    if (box.querySelector('textarea')) return box.querySelector('textarea').focus();
    var cur = NOTES[id] ? NOTES[id].t : '';
    box.hidden = false;
    box.innerHTML = '<textarea class="fq-note__in" rows="3" placeholder="' + L('اكتب ملاحظتك…', 'Write your note…') + '" dir="auto"></textarea><div class="fq-note__bar"><button type="button" class="fq-note__ok">' + L('حفظ', 'Save') + '</button>' + (cur ? '<button type="button" class="fq-note__del">' + L('حذف', 'Delete') + '</button>' : '') + '</div>';
    var ta = box.querySelector('textarea'); ta.value = cur; ta.focus();
    function done(t) {
      t = String(t || '').trim();
      var next = Object.assign({}, NOTES);
      if (t) next[id] = Object.assign({}, meta(id) || NOTES[id], {t:t, at:Date.now()}); else delete next[id];
      if (!sv(NK, next)) { toast(L('لم يُحفظ التغيير', 'The change was not saved.')); return false; }
      NOTES = next; box.outerHTML = noteHtml(id); return true;
    }
    box.querySelector('.fq-note__ok').addEventListener('click', function () { if (done(ta.value)) toast(L('حُفظت الملاحظة', 'Note saved')); });
    var del = box.querySelector('.fq-note__del'); if (del) del.addEventListener('click', function () { if (done('')) toast(L('حُذفت', 'Deleted')); });
  }
  function onShare(id) {
    var it = findItem(id); if (!it) return;
    var txt = itemText(it) + '\n\nhttps://jawna.app/islam/feqh/#b=' + CUR.i + '&c=' + CUR.ci + '&p=' + id;
    if (navigator.share) { navigator.share({ text: txt }).catch(function (e) { if (e.name !== 'AbortError') toast(L('تعذّرت المشاركة', 'Could not share')); }); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast(L('نُسخ', 'Copied')); }, function () { toast(L('تعذّر النسخ', 'Couldn\'t copy')); });
  }

  function route() {
    routed = location.hash; var o = parse();
    if (o.saved) return savedView();
    if (o.b != null && o.b !== '') { var i = +o.b; if (o.c != null && o.c !== '') chapView(i, +o.c, o.p); else bookView(i); }
    else home();
  }
  app.addEventListener('click', function (e) {
    var t = e.target.closest('[data-h]'), ah = e.target.closest('a[href^="#"]');
    if (ah && !t && !e.metaKey && !e.ctrlKey) { e.preventDefault(); go(ah.getAttribute('href')); return; }  
    if (t) { e.preventDefault(); var dh = t.getAttribute('data-h'); if (t.classList.contains('fq-crumb')) up(dh); else go(dh); return; }
    var a2 = e.target.closest('[data-save],[data-note],[data-share]');
    if (a2) { if (a2.hasAttribute('data-save')) onSave(a2); else if (a2.hasAttribute('data-note')) onNote(a2.getAttribute('data-note')); else onShare(a2.getAttribute('data-share')); return; }
    var ev = e.target.closest('[data-ev]');
    if (ev) { var box = document.getElementById('ev' + ev.getAttribute('data-ev')), open = box.hidden; box.hidden = !open; ev.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  });
   
  var back = document.querySelector('.j-nav .j-back');
  if (back) back.addEventListener('click', function (e) {
    var o = parse(); if (o.saved) { e.preventDefault(); up(''); return; } if (o.b == null || o.b === '') return;
    e.preventDefault(); up(o.c != null && o.c !== '' ? '#b=' + o.b : '');
  });
  function onNav() { if (location.hash !== routed) route(); }
  window.addEventListener('hashchange', onNav); window.addEventListener('popstate', onNav);
  getJSON(IDX_URL).then(function (x) { IDX = x; route(); })
    .catch(function () { app.innerHTML = '<div class="fq-empty"' + D_EN + '>' + L('تعذّر التحميل. تأكد من الاتصال.', 'Couldn\'t load. Check your connection.') + '</div>'; });
})();
