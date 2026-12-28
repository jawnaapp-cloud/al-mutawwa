 
(function () {
  'use strict';

  var ART = window.JawnaInspireArt;
  var KEY_FAV = 'jawna.inspire.favs';
  var KEY_FILTER = 'jawna.inspire.filter';
  var DATA_URL = '/islam/inspire/data/items.json?v=208053efe033';
  var FONT_UI = '"Noto Naskh Arabic","Geeza Pro","Segoe UI",Tahoma,sans-serif';
  var FONT_Q = '"Jawna Hafs","KFGQPC Uthmanic Script HAFS","Amiri Quran","Amiri",serif';
  var MARKS = /^[ؐ-ًؚ-ٰٟۖ-ۭ۞]+$/;
  var KICKER = { ayah: 'آية كريمة', hadith: 'حديث شريف', dua: 'دعاء', name: 'من أسماء الله الحسنى' };

  var feed = document.getElementById('feed');
   
  document.addEventListener('keydown', function (e) {
    if (!feed || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || /^(BUTTON|A)$/.test(e.target.tagName) && e.key === ' ' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || document.querySelector('.j-sheet.is-on')) return;
    var d = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!d) return;
    e.preventDefault(); feed.scrollBy({ top: d * feed.clientHeight, behavior: 'smooth' });
  });
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chips button'));

  var state = { items: [], byId: {}, filter: 'all', favs: [], entries: [], daily: null };
  var blobCache = new Map();

   
  function readJSON(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value)); return true; } catch (e) { return false; }
  }
  state.favs = readJSON(KEY_FAV, []);
  if (!Array.isArray(state.favs)) state.favs = [];
  try { state.filter = localStorage.getItem(KEY_FILTER) || 'all'; } catch (e) { state.filter = 'all'; }
  if (!chips.some(function (c) { return c.dataset.filter === state.filter; })) state.filter = 'all';

   
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  var SVGNS = 'http://www.w3.org/2000/svg';
  var SPRITE = '/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21';
  function icon(name, cls) {
    var s = document.createElementNS(SVGNS, 'svg'), u = document.createElementNS(SVGNS, 'use');
    s.setAttribute('class', 'ji' + (cls ? ' ' + cls : '')); s.setAttribute('aria-hidden', 'true');
    u.setAttribute('href', SPRITE + '#i-' + name); s.appendChild(u);
    return s;
  }
   
  function refText(t) { return String(t || '').replace(/\s*·\s*/g, '، '); }
  function ornament() {
    var s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('viewBox', '-10 -10 20 20'); s.setAttribute('class', 'orn'); s.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS(SVGNS, 'path'), d = '';
    for (var k = 0; k < 16; k++) {
      var a = k * Math.PI / 8 - Math.PI / 2, r = k % 2 ? 4.6 : 9.5;
      d += (k ? 'L' : 'M') + (Math.cos(a) * r).toFixed(2) + ' ' + (Math.sin(a) * r).toFixed(2);
    }
    p.setAttribute('d', d + 'Z'); p.setAttribute('fill', 'currentColor'); s.appendChild(p);
    return s;
  }
  function plainLen(t) { return t.replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ\s]/g, '').length; }
  function dateKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function shuffled(list, seed) {
    var r = ART.rng(seed), a = list.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function toast(msg, ic) { if (window.JawnaUI) JawnaUI.toast(msg, { icon: ic || 'check-circle', ms: 2200 }); }
  function isFav(id) { return state.favs.indexOf(id) >= 0; }

   
  function entryFor(item, daily) {
    var seed = ART.hash(item.id + (daily ? '#daily' : ''));
    var p = ART.plan(seed, daily ? { motif: 'mihrab' } : null);
    return { item: item, daily: !!daily, plan: p, key: item.id + (daily ? '#d' : '') };
  }
  function kicker(e) {
    if (e.daily) return 'آية اليوم';
    if (e.item.type === 'dua' && e.item.quran) return 'دعاء من القرآن';
    return KICKER[e.item.type] || '';
  }
  function buildList() {
    var f = state.filter, day = dateKey(), items = state.items;
    var seed = ART.hash('feed:' + day + ':' + f);
    if (f === 'fav') {
      return state.favs.map(function (id) { return state.byId[id]; }).filter(Boolean).map(function (it) { return entryFor(it); });
    }
    var pool = f === 'all' ? items : items.filter(function (it) { return it.type === f; });
    var out = [];
    if ((f === 'all' || f === 'ayah') && state.daily) {
      out.push(entryFor(state.daily, true));
      pool = pool.filter(function (it) { return it !== state.daily; });
    }
    return out.concat(shuffled(pool, seed).map(function (it) { return entryFor(it); }));
  }

   
  var paintObs = null, focusObs = null;
  function setupObservers() {
    if (!('IntersectionObserver' in window)) return;
    paintObs = new IntersectionObserver(function (list) {
      list.forEach(function (en) {
        var s = en.target;
        if (en.isIntersecting) paint(s); else unpaint(s);
      });
    }, { root: feed, rootMargin: '120% 0px' });
    focusObs = new IntersectionObserver(function (list) {
      list.forEach(function (en) {
        var s = en.target;
        s.classList.toggle('on', en.isIntersecting);
        if (en.isIntersecting) {
          for (var j = +s.dataset.i + 1; j <= +s.dataset.i + 3; j++) { var ej = state.entries[j]; if (ej && ej.plan && ej.plan.photo && ART.photos) void ART.photos[ej.plan.photo]; }  
          clearTimeout(s._pre);
          s._pre = setTimeout(function () { if (s.classList.contains('on')) prerender(state.entries[+s.dataset.i]); }, 700);
        }
      });
    }, { root: feed, threshold: 0.6 });
  }

   
  var renderEpoch = 0, renderTask = 0, renderNext = 0, renderJump = -1;
  function cancelRender() {
    renderEpoch++;
    clearTimeout(renderTask); renderTask = 0;
    feed.querySelectorAll('.slide').forEach(function (s) { clearTimeout(s._pre); });
  }
  function appendBatch(epoch) {
    if (epoch !== renderEpoch) return;
    renderTask = 0;
    var first = renderNext === 0, end = Math.min(renderNext + 3, state.entries.length);
    var frag = document.createDocumentFragment(), added = [];
    for (; renderNext < end; renderNext++) {
      var s = slide(state.entries[renderNext], renderNext); added.push(s); frag.appendChild(s);
    }
    feed.appendChild(frag);
    added.forEach(function (s) {
      if (paintObs) { paintObs.observe(s); focusObs.observe(s); }
      else { if (+s.dataset.i < 3) paint(s); s.classList.add('on'); }
    });
    if (first && paintObs && added.length) { paint(added[0]); added[0].classList.add('on'); }
     
    if (renderJump >= 0 && renderJump < renderNext) {
      var target = feed.querySelector('.slide[data-i="' + renderJump + '"]');
      if (target) { feed.scrollTop = target.offsetTop; paint(target); target.classList.add('on'); }
      renderJump = -1;
    }
    if (renderNext < state.entries.length) renderTask = setTimeout(function () { appendBatch(epoch); }, 0);
  }
  function render(at) {
    cancelRender();
    chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.filter === state.filter)); });
    var active = chips.filter(function (c) { return c.dataset.filter === state.filter; })[0];
    if (active && active.scrollIntoView) active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (paintObs) { paintObs.disconnect(); focusObs.disconnect(); }
    feed.textContent = '';
    feed.scrollTop = 0;
    state.entries = buildList();
    renderNext = 0;
    renderJump = typeof at === 'number' && isFinite(at) && at >= 0 ? Math.min(Math.floor(at), state.entries.length - 1) : -1;
    if (!state.entries.length) {
      var em = el('div', 'j-empty'), ic = el('span', 'j-empty__icon is-pink');
      ic.appendChild(icon('heart')); em.appendChild(ic);
      em.appendChild(el('p', 'j-empty__title', 'ألبومك فارغ'));
      em.appendChild(el('p', 'j-empty__text', 'اضغط على القلب أسفل أي بطاقة لتحفظها هنا وتعود إليها متى شئت.'));
      var go = el('button', 'j-btn j-btn--secondary j-btn--md', 'تصفّح البطاقات'); go.type = 'button';
      go.addEventListener('click', function () { setFilter('all'); });
      em.appendChild(go);
      var wrap = el('section', 'slide'); wrap.appendChild(em); feed.appendChild(wrap);
      return;
    }
    appendBatch(renderEpoch);
  }

  function slide(e, i) {
    var it = e.item, pal = e.plan.pal;
    var s = el('section', 'slide'); s.dataset.i = i;
    var card = el('article', 'card');
    card.setAttribute('aria-label', kicker(e));
    card.style.setProperty('--pbg', pal.bg[1]);
    card.style.setProperty('--pp', pal.panel);
    card.style.setProperty('--pi', pal.ink);
    card.style.setProperty('--ps', pal.sub);
    card.style.setProperty('--pb', pal.dark ? 'rgba(255,255,255,.14)' : 'rgba(0,0,0,.08)');
    var cv = document.createElement('canvas'); cv.width = 0; cv.height = 0; cv.setAttribute('aria-hidden', 'true');
    card.appendChild(cv);

    var panel = el('div', 'panel');
    panel.appendChild(el('span', 'kicker', kicker(e)));
    if (it.type === 'name') {
      panel.appendChild(el('p', 'txt name', it.text));
      panel.appendChild(ornament());
      if (!(it.en && it.en.meaning)) panel.appendChild(el('p', 'meaning', it.meaning));  
      if (it.en) { var en1 = el('p', 'en-mean', it.en.name || it.en.text); en1.dir = 'ltr'; en1.setAttribute('data-no-i18n', ''); panel.appendChild(en1); if (it.en.meaning) { var en2 = el('p', 'en-mean en-mean--sub', it.en.meaning); en2.dir = 'ltr'; en2.setAttribute('data-no-i18n', ''); panel.appendChild(en2); } }
       
      if (it.s && it.qref) {
        var nr = el('p', 'ref', refText(it.qref)); panel.appendChild(nr);  
        if (window.JawnaRefs) { JawnaRefs.bind(nr, it.s, it.a); nr.setAttribute('aria-label', refText(it.qref) + '، اعرض الآية'); }
      }
    } else {
      var t = el('p', 'txt' + (it.quran ? ' q' : ''), it.quran ? '﴿' + it.text + '﴾' : it.text);
      if (it.quran) t.lang = 'ar';
       
      if (it.quran) { t.textContent = ''; t.appendChild(el('span', 'qbr', '\uFD3F')); t.appendChild(document.createTextNode(it.text)); t.appendChild(el('span', 'qbr', '\uFD3E')); }
      panel.appendChild(t);
      if (it.en && it.en.text) { var en0 = el('p', 'en-mean', it.en.text); en0.dir = 'ltr'; en0.setAttribute('data-no-i18n', ''); panel.appendChild(en0); }
      if (en0 && it.quran && it.s && !it.partial) ownAyah(it, en0);  
      panel.appendChild(ornament());
      var rf = el('p', 'ref', refText(it.ref));
      panel.appendChild(rf);
       
      if (it.s && window.JawnaRefs) { JawnaRefs.bind(rf, it.s, it.a, it.to); rf.setAttribute('aria-label', refText(it.ref) + '، اعرض الآية'); }
      else if (it.hn) {
        var hl = el('a', 'src-link'); hl.href = '/islam/hadith/#' + it.hn;
        hl.appendChild(el('span', '', 'عرض في الأحاديث')); hl.appendChild(icon('chevron-left', 'ji-xs'));
        panel.appendChild(hl);
      }
    }
    card.appendChild(panel);

    var acts = el('div', 'acts');
    var fav = el('button', 'act'); fav.type = 'button'; fav.dataset.act = 'fav';
    fav.setAttribute('aria-label', 'إضافة إلى المفضلة'); fav.setAttribute('aria-pressed', String(isFav(it.id)));
    fav.appendChild(icon('heart'));
    var save = el('button', 'act'); save.type = 'button'; save.dataset.act = 'save'; save.setAttribute('aria-label', 'حفظ كصورة أو خلفية');
    save.appendChild(icon('download'));
    var share = el('button', 'act'); share.type = 'button'; share.dataset.act = 'share'; share.setAttribute('aria-label', 'مشاركة');
    share.appendChild(icon('share'));
    acts.appendChild(share); acts.appendChild(save); acts.appendChild(fav);
    card.appendChild(acts);
    s.appendChild(card);
    return s;
  }

  function paint(s) {
    var e = state.entries[+s.dataset.i];
    if (!e) return;
    var card = s.firstChild, cv = card.querySelector('canvas');
    var w = card.clientWidth, h = card.clientHeight;
    if (!w || !h) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var cw = Math.round(w * dpr), ch = Math.round(h * dpr);
    var ph = e.plan && e.plan.photo && ART.photos && ART.photos[e.plan.photo], ready = !!(ph && ph.complete && ph.naturalWidth);
    

    var hold = !!(ph && !ready && !ph._bad && !ph.complete && !s._slow);
    var key = hold ? 'wait' : cw + 'x' + ch + (ready ? 'p' : '');
    if (s._painted === key) return;
    if (!hold) {
      cv.width = cw; cv.height = ch;
      try { ART.draw(cv.getContext('2d'), cw, ch, e.plan); } catch (err) {   }
    }
    s._painted = key;
     
    if (ph && !ready && !s._waitPh) {
      s._waitPh = true;
      var again = function () { s._waitPh = false; if (s._painted) paint(s); };
      ph.addEventListener('load', again, { once: true });
      ph.addEventListener('error', function () { ph._bad = true; again(); }, { once: true });
      if (!s._slowT) s._slowT = setTimeout(function () { s._slow = true; if (s._painted && !(ph.complete && ph.naturalWidth)) paint(s); }, 2500);
    }
    layoutPanel(s, e, w, h);
  }
  function unpaint(s) {
    if (!s._painted) return;
    var cv = s.querySelector('canvas');
    if (cv) { cv.width = 0; cv.height = 0; }
    s._painted = '';
  }

  function baseSize(e, screen) {
    var it = e.item, L = plainLen(it.text);
    if (it.quran) return screen ? (L < 30 ? 31 : L < 60 ? 28 : L < 110 ? 25 : L < 170 ? 23 : 21) : (L < 30 ? 74 : L < 60 ? 66 : L < 110 ? 58 : L < 170 ? 52 : 48);
    return screen ? (L < 30 ? 26 : L < 60 ? 23 : L < 110 ? 21 : 19) : (L < 30 ? 64 : L < 60 ? 56 : L < 110 ? 50 : 46);
  }

  function layoutPanel(s, e, w, h) {
    var panel = s.querySelector('.panel'), txt = panel.querySelector('.txt');
    var z = ART.textZone(e.plan, w, h);
    var foot = window.matchMedia && matchMedia('(orientation:landscape) and (max-height:500px)').matches ? 10 : 86;  
    var top = Math.max(16, h * (z.cy - z.max / 2)), bottom = Math.min(h * (z.cy + z.max / 2), h - foot - 2);
    var room = Math.max(120, bottom - top);
    panel.style.transform = 'none'; panel.style.maxHeight = 'none';
    var isName = e.item.type === 'name', floor = isName ? 30 : 17;
    var fit = function (minFs) {
      var fs = isName ? 46 : baseSize(e, true);
      txt.style.setProperty('--fs', fs + 'px');
      while (panel.offsetHeight > room && fs > minFs) { fs -= 1; txt.style.setProperty('--fs', fs + 'px'); }
    };
    fit(floor);
    if (panel.offsetHeight > room) {  
      top = foot === 86 ? 14 : 10; bottom = h - foot; room = bottom - top;
      fit(isName ? 26 : 15);
    }
    var ph = Math.min(panel.offsetHeight, room);
    var y = Math.min(Math.max(h * z.cy - ph / 2, top), bottom - ph);
    panel.style.top = Math.max(8, y) + 'px';
    panel.style.maxHeight = room + 'px';
  }

   
  var fontsReady = {};
  function loadFont(spec, sample) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var k = spec;
    if (!fontsReady[k]) {
      fontsReady[k] = Promise.race([
        document.fonts.load(spec, sample).catch(function () {}),
        new Promise(function (r) { setTimeout(r, 3000); })
      ]);
    }
    return fontsReady[k];
  }

  function tokens(text) {
    var out = [];
    text.split(/\s+/).forEach(function (w) {
      if (!w) return;
      if (out.length && MARKS.test(w)) out[out.length - 1] += ' ' + w; else out.push(w);
    });
    return out;
  }
  function wrap(ctx, words, maxW) {
    var lines = [], line = '';
    words.forEach(function (w) {
      var t = line ? line + ' ' + w : w;
      if (line && ctx.measureText(t).width > maxW) { lines.push(line); line = w; } else line = t;
    });
    if (line) lines.push(line);
    return lines;
  }
  function balanced(ctx, words, maxW) {
    var best = wrap(ctx, words, maxW), n = best.length;
    if (n < 2) return best;
    for (var f = 0.96; f > 0.55; f -= 0.04) {
      var l = wrap(ctx, words, maxW * f);
      if (l.length !== n) break;
      best = l;
    }
    return best;
  }

  function drawText(ctx, W, H, e, opts) {
    opts = opts || {};
    var it = e.item, p = e.plan, pal = p.pal;
    var z = ART.textZone(p, W, H);
    var top = Math.max(opts.minTop || 70, H * (z.cy - z.max / 2)), bottom = Math.min(H * (z.cy + z.max / 2), H - (opts.bottomPad || 110));
    var room = bottom - top, panelW = W * 0.84, padX = 64, padY = 58, inner = panelW - padX * 2;
    var isName = it.type === 'name';
    var mainFont = function (fs) { return isName ? '800 ' + fs + 'px ' + FONT_UI : it.quran ? fs + 'px ' + FONT_Q : '600 ' + fs + 'px ' + FONT_UI; };
    var lh = it.quran ? 1.95 : 1.75;
    var mainText = it.quran ? '﴿' + it.text + '﴾' : it.text;
     
    var S6 = window.JawnaSettings, lg6 = S6 && S6.lang && S6.lang(), en6 = lg6 === 'en', lat6 = !!lg6 && lg6 !== 'ar', T6 = function (x) { return lat6 && S6.t ? S6.t(x) : x; };  
    var enText = lat6 && it.en && !isName ? ((it.own && it.own.t) || it.en.text || '') : '', enDir = it.own && it.own.dir === 'rtl' && !en6 ? 'rtl' : 'ltr', enFs = 30, enLh = 1.55, enLines = [];
    var subText = isName ? (lat6 && it.en ? (it.en.meaning || it.en.name || it.meaning) : it.meaning) : T6(refText(it.ref));
    var subFs = isName ? 40 : 32, subLh = 1.7;
    var fs = isName ? 132 : baseSize(e, false), lines, subLines, blockH;
    ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (;;) {
      ctx.font = mainFont(fs);
      lines = balanced(ctx, tokens(mainText), inner);
      ctx.font = (isName ? '500 ' : '700 ') + subFs + 'px ' + FONT_UI;
      subLines = balanced(ctx, tokens(subText), inner);
      if (enText) { ctx.font = '500 ' + enFs + 'px ' + FONT_UI; enLines = balanced(ctx, tokens(enText), inner); }
      blockH = 30 + 34 + lines.length * fs * lh + 26 + 24 + 26 + subLines.length * subFs * subLh + (enLines.length ? enLines.length * enFs * enLh + 18 : 0);
      if (blockH + padY * 2 <= room || fs <= 30) break;
      fs -= 2;
    }
    var ph = blockH + padY * 2;
    var y0 = Math.min(Math.max(H * z.cy - ph / 2, top), Math.max(top, bottom - ph));
    var x0 = (W - panelW) / 2;
    ctx.save();
    ctx.fillStyle = pal.panel;
    ctx.beginPath(); ART.roundRect(ctx, x0, y0, panelW, ph, 44); ctx.fill();
    ctx.strokeStyle = pal.dark ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.06)'; ctx.lineWidth = 2; ctx.stroke();
    var cx = W / 2, y = y0 + padY;
     
    ctx.font = '800 30px ' + FONT_UI; ctx.fillStyle = pal.sub;
    var k = T6(kicker(e)), kw = ctx.measureText(k).width;
    ctx.fillText(k, cx, y + 15);
    ctx.globalAlpha = 0.6; ctx.fillRect(cx + kw / 2 + 16, y + 15, 40, 2); ctx.fillRect(cx - kw / 2 - 56, y + 15, 40, 2); ctx.globalAlpha = 1;
    y += 30 + 34;
     
    ctx.font = mainFont(fs); ctx.fillStyle = pal.ink;
    lines.forEach(function (l, i) { ctx.fillText(l, cx, y + (i + 0.5) * fs * lh); });
    y += lines.length * fs * lh + 26;
    if (enLines.length) { ctx.save(); ctx.direction = enDir; ctx.font = '500 ' + enFs + 'px ' + FONT_UI; ctx.fillStyle = pal.ink; ctx.globalAlpha = 0.85; enLines.forEach(function (l, i) { ctx.fillText(l, cx, y - 8 + (i + 0.5) * enFs * enLh); }); ctx.restore(); y += enLines.length * enFs * enLh + 18; }
     
    ctx.fillStyle = pal.sub; ctx.beginPath();
    ART.starPath(ctx, { x: cx, y: y + 12, n: 8, R: 13, rot: 0 }, Math.PI * 0.3); ctx.fill();
    y += 24 + 26;
     
    ctx.font = (isName ? '500 ' : '700 ') + subFs + 'px ' + FONT_UI;
    ctx.fillStyle = isName ? pal.ink : pal.sub;
    if (lat6 && !/[\u0600-\u06FF]/.test(subText)) ctx.direction = 'ltr';
    subLines.forEach(function (l, i) { ctx.fillText(l, cx, y + (i + 0.5) * subFs * subLh); });
     
    ctx.direction = 'ltr'; ctx.font = '600 26px ' + FONT_UI; ctx.fillStyle = pal.ink; ctx.globalAlpha = 0.62;
    ctx.fillText('jawna.app', cx, H - (opts.footer || 52));
    ctx.restore();
  }

   
  var SIZES = { post: [1080, 1350], wall: [1179, 2556] };
  function renderExport(e, kind) {
    var sz = SIZES[kind] || SIZES.post, W = sz[0], H = sz[1];
    var opts = kind === 'wall' ? { minTop: Math.round(H * 0.34), bottomPad: 300, footer: 210 } : null;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    var waits = [loadFont('700 32px ' + FONT_UI, 'آية')];
    if (e.item.quran) waits.push(loadFont('48px "Jawna Hafs"', e.item.text));
    return Promise.all(waits).then(function () {
      ART.draw(ctx, W, H, e.plan);
      drawText(ctx, W, H, e, opts);
      return new Promise(function (res, rej) {
        c.toBlob(function (b) { c.width = 0; c.height = 0; if (b) res(b); else rej(new Error('toBlob failed')); }, 'image/png');
      });
    });
  }
  function getBlob(e, kind) {
    var k = e.key + '|' + (kind || 'post');
    var hit = blobCache.get(k);
    if (hit) return hit;
    var pr = renderExport(e, kind);
    blobCache.set(k, pr);
    pr.catch(function () { blobCache.delete(k); });
    if (blobCache.size > 4) blobCache.delete(blobCache.keys().next().value);
    return pr;
  }
  function prerender(e) { if (e) getBlob(e).then(function (b) { e.blob = b; }, function () {}); }
  function fileName(e, kind) { return 'jawna-' + e.item.id + (kind === 'wall' ? '-wallpaper' : '') + '.png'; }

  function download(blob, name) {
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 8000);
  }
  function fileError(err) {
    if (!err || err.name !== 'AbortError') toast(window.JawnaSettings && JawnaSettings.lang() === 'en' ? 'Could not save the image' : 'تعذّر حفظ الصورة', 'warning');
  }
  function busy(btn, on) { btn.setAttribute('aria-busy', String(on)); btn.disabled = on; }

  function saveAs(e, btn, kind) {
    busy(btn, true);
    getBlob(e, kind).then(function (b) {
       
      var file = null;
      try { file = new File([b], fileName(e, kind), { type: 'image/png' }); } catch (err) { file = null; }
      if (kind === 'wall' && file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] })) {
        return navigator.share({ files: [file] }).then(function () { toast('احفظ الصورة ثم اجعلها خلفية'); }, function (err) {
          if (err && err.name === 'AbortError') return;
          download(b, fileName(e, kind));
        });
      }
      download(b, fileName(e, kind));
    }).catch(fileError).finally(function () { busy(btn, false); });
  }
  function onSave(e, btn) {
    if (!window.JawnaUI) { saveAs(e, btn, 'post'); return; }
    var box = el('div'), ul = el('ul', 'j-list has-icons'), sh;
    [['post', 'image', 'blue', 'صورة للمشاركة', 'مقاس ٤:٥ يناسب الرسائل ووسائل التواصل'],
     ['wall', 'sparkles', 'gold', 'خلفية للهاتف', 'بمقاس الشاشة، والنص تحت الساعة']].forEach(function (o) {
      var li = el('li'), b = el('button', 'j-row'); b.type = 'button';
      b.innerHTML = '<span class="j-row__icon" style="--c:var(--j-c-' + o[2] + ')">' + JawnaUI.icon(o[1]) + '</span><span class="j-row__body"><span class="j-row__title"></span><span class="j-row__sub"></span></span>' + JawnaUI.icon('download', 'ji-sm j-row__chev');
      b.querySelector('.j-row__title').textContent = o[3]; b.querySelector('.j-row__sub').textContent = o[4];
      b.addEventListener('click', function () { sh.close(); saveAs(e, btn, o[0]); });
      li.appendChild(b); ul.appendChild(li);
    });
    box.appendChild(ul);
    box.appendChild(el('p', 'j-section-footer', 'لتعيين الخلفية: افتح الصورة في تطبيق الصور ثم اختر «استخدام كخلفية».'));
    sh = JawnaUI.sheet({ title: 'حفظ البطاقة', body: box, detents: ['fit'] });
  }
  function shareBlob(e, blob) {
    var file = null;
    try { file = new File([blob], fileName(e), { type: 'image/png' }); } catch (err) { file = null; }
    if (file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] })) {
      var JS70 = window.JawnaSettings, an70 = (JS70 && JS70.APP_NAME) || 'المطوع', t70 = 'إلهام · ' + an70; try { if (JS70 && JS70.lang && JS70.lang() !== 'ar' && JS70.t) t70 = JS70.t('إلهام') + ' · ' + JS70.t(an70); } catch (x) {}  
      return navigator.share({ files: [file], title: t70 }  ).catch(function (err) {
        if (err && err.name === 'NotAllowedError') toast('الصورة جاهزة، اضغط مشاركة مرة أخرى');
        else if (!err || err.name !== 'AbortError') { download(blob, fileName(e)); }
      });
    }
    download(blob, fileName(e));
    return Promise.resolve();
  }
  function onShare(e, btn) {
    if (e.blob) { try { shareBlob(e, e.blob).catch(fileError); } catch (err) { fileError(err); } return; }  
    busy(btn, true);
    getBlob(e).then(function (b) { e.blob = b; return shareBlob(e, b); }).catch(fileError).finally(function () { busy(btn, false); });
  }
  function onFav(e, btn) {
    var id = e.item.id, i = state.favs.indexOf(id);
    if (i >= 0) state.favs.splice(i, 1); else state.favs.unshift(id);
    if (!write(KEY_FAV, state.favs)) {
      if (i >= 0) state.favs.splice(i, 0, id); else state.favs.shift();
      return toast(window.JawnaSettings && JawnaSettings.lang() === 'en' ? 'The change was not saved.' : 'لم يُحفظ التغيير', 'warning');
    }
    var on = i < 0;
    feed.querySelectorAll('.slide').forEach(function (s) {
      var en = state.entries[+s.dataset.i];
      if (en && en.item.id === id) s.querySelector('[data-act="fav"]').setAttribute('aria-pressed', String(on));
    });
    if (on) { btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); if (window.JawnaUI) JawnaUI.haptic(); }
    updateCount();
    toast(on ? 'أضيفت إلى ألبوم المفضلة' : 'أزيلت من المفضلة', on ? 'heart' : 'check-circle');
  }
  function updateCount() {
    var n = document.getElementById('fav-count'), c = state.favs.length;
    n.hidden = !c; n.textContent = c > 99 ? '99+' : (window.JawnaUI ? JawnaUI.ar(c) : String(c));
  }

   
  function thumb(e, btn) {
    var cv = document.createElement('canvas'), w = 360, h = 450;
    cv.width = w; cv.height = h; cv.setAttribute('aria-hidden', 'true');
    var ctx = cv.getContext('2d'), k = w / 1080;
    var waits = [loadFont('700 32px ' + FONT_UI, 'آية')];
    if (e.item.quran) waits.push(loadFont('48px "Jawna Hafs"', e.item.text));
    Promise.all(waits).then(function () {
      try { ctx.save(); ctx.scale(k, k); ART.draw(ctx, 1080, 1350, e.plan); drawText(ctx, 1080, 1350, e); ctx.restore(); } catch (err) {}
      var sk = btn.querySelector('.j-skel'); if (sk) sk.remove();
      btn.appendChild(cv);
    });
  }
  function openAlbum() {
    if (!window.JawnaUI) { setFilter('fav'); return; }
    var box = el('div');
    var favs = state.favs.map(function (id) { return state.byId[id]; }).filter(Boolean);
    if (!favs.length) {
      var em = el('div', 'j-empty'), ic = el('span', 'j-empty__icon is-pink');
      ic.appendChild(icon('heart')); em.appendChild(ic);
      em.appendChild(el('p', 'j-empty__title', 'ألبومك فارغ'));
      em.appendChild(el('p', 'j-empty__text', 'اضغط على القلب أسفل أي بطاقة لتحفظها هنا.'));
      box.appendChild(em);
      JawnaUI.sheet({ title: 'ألبوم المفضلة', body: box, detents: ['fit'] });
      return;
    }
    var grid = el('div', 'i-album-grid'), sh;
    favs.forEach(function (it, i) {
      var b = el('button', 'i-thumb'); b.type = 'button';
      b.setAttribute('aria-label', (KICKER[it.type] || '') + ': ' + it.text.slice(0, 40));
      b.appendChild(el('span', 'j-skel'));
      b.addEventListener('click', function () { sh.close(); setFilter('fav', i); });
      grid.appendChild(b);
      setTimeout(function () { thumb(entryFor(it), b); }, 40 + i * 30);
    });
    box.appendChild(grid);
    var n = window.JawnaUI ? JawnaUI.ar(favs.length) : favs.length;
    var arUI = !(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() !== 'ar'), fc = favs.length;  
    var pl83 = null; try { pl83 = !arUI && JawnaSettings.plural && JawnaSettings.plural(fc, '{n} بطاقة محفوظة على هذا الجهاز'); } catch (x) {}  
    box.appendChild(el('p', 'i-album-note', pl83 ? pl83 : fc === 1 ? 'بطاقة واحدة محفوظة على هذا الجهاز' : arUI && fc === 2 ? 'بطاقتان محفوظتان على هذا الجهاز' : arUI && fc % 100 > 10 ? n + ' بطاقة محفوظة على هذا الجهاز' : n + ' بطاقات محفوظة على هذا الجهاز'));
    sh = JawnaUI.sheet({ title: 'ألبوم المفضلة', body: box, detents: ['large'] });
  }
  function setFilter(f, at) {
    state.filter = f; write(KEY_FILTER, f); render(at);
  }

  feed.addEventListener('click', function (ev) {
    var btn = ev.target.closest && ev.target.closest('.act');
    if (!btn) return;
    var s = btn.closest('.slide'), e = state.entries[+s.dataset.i];
    if (!e) return;
    if (btn.dataset.act === 'fav') onFav(e, btn);
    else if (btn.dataset.act === 'save') onSave(e, btn);
    else if (btn.dataset.act === 'share') onShare(e, btn);
  });
  var chipT = 0, chipWant = '';
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      if ((chipWant || state.filter) === c.dataset.filter && c.dataset.filter !== 'fav') { feed.scrollTo({ top: 0, behavior: 'smooth' }); return; }
       
      chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
      clearTimeout(chipT); var f = chipWant = c.dataset.filter, go = function () { chipWant = ''; setFilter(f); };
      if (window.requestAnimationFrame && !document.hidden) requestAnimationFrame(function () { clearTimeout(chipT); chipT = setTimeout(go, 0); }); else go();
    });
  });
  var resizeT = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(function () {
      feed.querySelectorAll('.slide').forEach(function (s) { if (s._painted) { s._painted = ''; paint(s); } });
    }, 200);
  });

   
  function ownAyah(it, node) {
    var S = window.JawnaSettings, L = S && S.lang && S.lang(), tr = window.JawnaTr;
    if (!L || L === 'ar' || L === 'en' || !tr) return;
    tr.entry(L).then(function (e) {
      if (!e || !tr.quranEdition(e)) return;
      return tr.quran(e, it.s).then(function (rows) {
        var out = [];
        for (var n = it.a; n <= (it.to || it.a); n++) { var r = rows && rows[n - 1], x = Array.isArray(r) ? r[0] : r; if (tr.flagged(e, 'q:' + it.s + ':' + n) || !tr.usable(e, x)) return; out.push(String(x).replace(/\s*\[\d{1,4}\]/g, '').replace(/([^\s\d(])\d{1,4}\)(?=\s|$)/g, '$1').trim()); }  
        if (!out.length) return;
        node.textContent = out.join(' '); it.own = { t: node.textContent, dir: e.dir === 'rtl' ? 'rtl' : 'ltr' }; node.lang = L; node.dir = e.dir === 'rtl' ? 'rtl' : 'ltr';
      });
    }).catch(function () {});
  }
   
  function load() {
    cancelRender();  
    feed.innerHTML = '<section class="slide" aria-hidden="true"><div class="card card--skel"><span class="j-skel"></span></div></section>';
     
    var wantEn = window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() !== 'ar';  
    Promise.all([
      fetch(DATA_URL).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }),  
      wantEn ? fetch('/islam/inspire/data/items-en.json?v=b0966ef360c4').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }) : null
    ]).then(function (both) {
      var d = both[0], en = both[1] && both[1].items;
      if (en) (d.items || []).forEach(function (it) { if (en[it.id]) it.en = en[it.id]; });
      state.items = d.items || [];
      state.byId = {};
      state.items.forEach(function (it) { state.byId[it.id] = it; });
      state.favs = state.favs.filter(function (id) { return state.byId[id]; });
      updateCount();
      var ayat = state.items.filter(function (it) { return it.type === 'ayah'; });
      state.daily = ayat.length ? ayat[ART.hash('daily:' + dateKey()) % ayat.length] : null;
      setupObservers();
      var start = function () { render(); };
      if (document.fonts && document.fonts.load) loadFont('28px "Jawna Hafs"', 'بِسْمِ ٱللَّهِ').then(start); else start();
    }).catch(function () {
      feed.textContent = '';
      var em = el('div', 'j-empty j-empty--error'), ic = el('span', 'j-empty__icon');
      ic.appendChild(icon('wifi-off')); em.appendChild(ic);
      em.appendChild(el('p', 'j-empty__title', 'تعذّر تحميل البطاقات'));
      em.appendChild(el('p', 'j-empty__text', 'تحقّق من الاتصال بالإنترنت ثم أعد المحاولة.'));
      var b = el('button', 'j-btn j-btn--primary j-btn--md', 'إعادة المحاولة'); b.type = 'button';
      b.addEventListener('click', load);
      em.appendChild(b);
      var s = el('section', 'slide'); s.appendChild(em); feed.appendChild(s);
    });
  }
  document.getElementById('album-open').addEventListener('click', openAlbum);
  load();
   
  window.JawnaInspire = {
    exportCard: function (i, kind) { return state.entries[i] ? renderExport(state.entries[i], kind) : Promise.reject(new Error('no card')); },
    paint: function (i) { var s = feed.querySelectorAll('.slide')[i]; if (s) paint(s); return s; },
    exportItem: function (id, opts) { var it = state.byId[id]; if (!it) return Promise.reject(new Error('no item')); var e = entryFor(it); if (opts) e.plan = ART.plan(e.plan.seed, opts); return renderExport(e); }
  };
})();
 
 
(function () { try { if (!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en')) return; var m = { ayah: 'Ayahs', hadith: 'Hadith' }; Array.prototype.forEach.call(document.querySelectorAll('.j-chip[data-filter]'), function (b) { var k = b.getAttribute('data-filter'); if (m[k] && !b.querySelector('svg')) b.textContent = m[k]; }); } catch (e) {} })();
 
(function () { try { var S = window.JawnaSettings, L = S && S.lang && S.lang(); if (!L || L === 'ar' || L === 'en') return;
  var CAT83 = { ayah: 'الآيات', hadith: 'الأحاديث' };  
  var cat83 = function () { Array.prototype.forEach.call(document.querySelectorAll('.j-chip[data-filter]'), function (b) { var k = CAT83[b.getAttribute('data-filter')]; if (!k || b.getAttribute('data-cat83') === L) return; var ok = !S.i18nOk || S.i18nOk(), v = ok && S.t ? S.t(k) : k; if (ok && (!v || v === k)) return; b.textContent = v; if (ok) b.setAttribute('data-cat83', L); }); };
  var up = function () { cat83(); Array.prototype.forEach.call(document.querySelectorAll('.j-chip[data-filter]'), function (b) { var w = document.createTreeWalker(b, 4), n; while ((n = w.nextNode())) { var t = n.nodeValue, i = t.search(/\S/); if (i < 0) continue; var c = t.charAt(i), u = c.toLocaleUpperCase(L); if (u !== c) n.nodeValue = t.slice(0, i) + u + t.slice(i + 1); break; } }); };
  up(); [300, 1600, 3500].forEach(function (ms) { setTimeout(up, ms); }); window.addEventListener('jawna:i18n-ready', function () { setTimeout(up, 300); });
} catch (e) {} })();
