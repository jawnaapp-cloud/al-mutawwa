 
 
(function () {
  'use strict';
  var panel, blob, imageURL, lastFocus, job = 0;
  var st = null;  
  var GOLD = '#a17a46', INK = '#2a1f14', PAPER = '#faf3e6';
  function en() { return document.documentElement.lang === 'en' || !!(window.JawnaSettings && JawnaSettings.lang() === 'en'); }
  function label(ar, english) { return en() ? english : ar; }
  function element(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function plugin(name) {
    var c = window.Capacitor;
    if (!c || !c.isNativePlatform || !c.isNativePlatform() || !c.isPluginAvailable || !c.isPluginAvailable(name)) return null;
    return c.Plugins && c.Plugins[name] || (c.registerPlugin && c.registerPlugin(name));
  }
  function west() { try { return localStorage.getItem('jawna.quran.digits') === 'west'; } catch (_) { return false; } }
  function num(n) { return west() ? String(n) : String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
   
  var imgs = {};
  function art(name, color) {
    var key = name + color; if (imgs[key]) return imgs[key];
    var v = getComputedStyle(document.documentElement).getPropertyValue(name), m = /url\(\s*"(data:[^"]*)"\s*\)/.exec(v || '');
    if (!m) return (imgs[key] = Promise.resolve(null));
    var im = new Image(); im.src = m[1].replace(/black/g, encodeURIComponent(color));
    return (imgs[key] = (im.decode ? im.decode() : new Promise(function (r, j) { im.onload = r; im.onerror = j; })).then(function () { return im; }, function () { return null; }));
  }
  function markArt() {
    var s = 'star'; try { s = localStorage.getItem('jawna.quran.mstyle') || 'star'; } catch (_) {}
    return { rosette: '--m-rosette', circle: '--m-circle', octagon: '--m-oct' }[s] || '--star';
  }
   
  function tokens(segs) {
    var out = [];
    segs.forEach(function (sg) { sg.text.trim().split(/\s+/).filter(Boolean).forEach(function (w) { out.push({ w: w }); }); if (sg.num) out.push({ n: sg.num }); });
    return out;
  }
   
  function capped(p, ms) { return Promise.race([Promise.resolve(p).catch(function () {}), new Promise(function (r) { setTimeout(r, ms); })]); }
   
  var qcfJson = {}, qcfFont = {};
  function qcfWait(p, ms) { return Promise.race([p, new Promise(function (r, j) { setTimeout(function () { j(new Error('slow')); }, ms); })]); }
  function qcfPage(p) {
    if (!qcfJson[p]) qcfJson[p] = fetch('/islam/mushaf/p' + String(p).padStart(3, '0') + '.json' + (Number(p) === 589 ? '?v=2' : '')).then(function (r) { if (!r.ok) throw new Error('page'); return r.json(); });
    if (!qcfFont[p]) qcfFont[p] = new FontFace('qcfshare' + p, 'url(/islam/mushaf/fonts/p' + p + '.woff2)').load().then(function (f) { document.fonts.add(f); return f; });
    return Promise.all([qcfJson[p], qcfFont[p]]).then(function (r) { return r[0]; });
  }
  async function qcfTokens() {
    try {
      var q = api(); if (!st || st.fixed || !q || !q.page || !window.FontFace || !document.fonts) return null;
      var keys = [], seen = {}, i, x;
      for (i = st.a; i <= st.b; i++) { x = st.words[i]; if (!seen[x.a]) { seen[x.a] = 1; keys.push(x.a); } }
      var pages = {}; keys.forEach(function (a) { var p = q.page(st.s, a); if (p) { pages[p] = 1; if (p < 604) pages[p + 1] = 1; } });
      var list = Object.keys(pages).map(Number); if (!list.length) return null;
      var got = await qcfWait(Promise.all(list.map(function (p) { return qcfPage(p).then(function (j) { return [p, j]; }); })), 2500);
      var map = {};
      got.forEach(function (pj) { (pj[1].l || []).forEach(function (line) { (line.w || []).forEach(function (w) { var k = w[1]; if (!k) return; var m = map[k] || (map[k] = { w: [], e: null }); if (w[3]) { if (!m.e) m.e = { g: w[0], f: 'qcfshare' + pj[0] }; } else m.w.push({ g: w[0], f: 'qcfshare' + pj[0] }); }); }); });
      var count = {}; st.words.forEach(function (w) { count[w.a] = (count[w.a] || 0) + 1; });
      for (var c = 0; c < keys.length; c++) { var mk = map[st.s + ':' + keys[c]]; if (!mk || !mk.e || mk.w.length !== count[keys[c]]) return null; }
      var out = [], idx = {};
      st.words.forEach(function (w, n) { var k = idx[w.a] || 0; idx[w.a] = k + 1; if (n < st.a || n > st.b) return; var m = map[st.s + ':' + w.a]; out.push({ g: m.w[k].g, f: m.w[k].f }); if (w.end) out.push({ g: m.e.g, f: m.e.f, end: 1 }); });
      return out;
    } catch (_) { return null; }
  }
  async function render(segs, title, foot, gl) {
    if (typeof segs === 'string') segs = [{ text: segs, num: 0 }];
    var all = segs.map(function (s) { return s.text; }).join(' ');
    if (document.fonts) await capped(document.fonts.load('62px "Jawna Amiri Quran"', all), 1500);
    var canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    var W = 1200, pad = 118, words = all.length, font = words > 900 ? 50 : words > 500 ? 56 : 64, leading = Math.ceil(font * 2.1), M = Math.round(font * 1.06), sp = font * .3;
    ctx.font = font + 'px "Jawna Amiri Quran", serif';
    if (gl) { font = Math.round(font * 1.08); leading = Math.ceil(font * 2.05); sp = font * .22; }
    var toks = gl || tokens(segs), rows = [], row = [], rw = 0, max = W - pad * 2;
    toks.forEach(function (t) {
      var w; if (t.g) { ctx.font = font + 'px ' + t.f; w = ctx.measureText(t.g).width; } else w = t.n ? M : ctx.measureText(t.w).width; t.width = w;
      if (row.length && rw + sp + w > max && !(t.n && rw + sp + w <= max + M * .6)) { rows.push({ t: row, w: rw }); row = []; rw = 0; }
      rw += (row.length ? sp : 0) + w; row.push(t);
    });
    if (row.length) rows.push({ t: row, w: rw });
    var top = 268, height = Math.max(760, top + rows.length * leading + 190);
    if (height > 14000) throw new Error('IMAGE_TOO_LONG');
    canvas.width = W; canvas.height = height;
    var cap = await Promise.all([art('--sf7-cap-r', GOLD), art('--sf7-cap-l', GOLD), art(markArt(), GOLD), art('--star', GOLD), art('--sf7-tile', GOLD)]);
    var cs = getComputedStyle(document.documentElement), mode = (cs.getPropertyValue('--sf7-mode') || 'stretch').trim(), boxed = (cs.getPropertyValue('--sf7-box') || '1').trim() !== '0';
    var glyph = st && st.s && window.FawzQuran && FawzQuran.glyph ? FawzQuran.glyph(st.s) : '';
    if (glyph && document.fonts) { try { await capped(document.fonts.load('60px qcfnames', glyph), 1200); } catch (_) {} if (!document.fonts.check('60px qcfnames', glyph)) glyph = ''; }
     
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, height);
    var g = ctx.createRadialGradient(W / 2, height / 2, Math.min(W, height) * .3, W / 2, height / 2, Math.max(W, height) * .75);
    g.addColorStop(0, 'rgba(255,250,240,0)'); g.addColorStop(1, 'rgba(176,138,70,.13)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, height);
     
    if (false) {
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3.2; ctx.strokeRect(34, 34, W - 68, height - 68);
    ctx.lineWidth = 1.2; ctx.strokeRect(46, 46, W - 92, height - 92);
    ctx.globalAlpha = .55; ctx.strokeRect(52, 52, W - 104, height - 104); ctx.globalAlpha = 1;
    [[40, 40], [W - 40, 40], [40, height - 40], [W - 40, height - 40]].forEach(function (c) {
      ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(c[0], c[1], 22, 0, Math.PI * 2); ctx.fill();
      if (cap[3]) ctx.drawImage(cap[3], c[0] - 24, c[1] - 24, 48, 48);
    }); }
     
    var bx = 76, by = 82, bw = W - 152, bh = 120, ih = bh - 22, cw = ih * (parseFloat(cs.getPropertyValue('--sf7-capw')) || 1.4);  
    if (boxed) {
      ctx.fillStyle = 'rgba(161,122,70,.05)'; ctx.fillRect(bx, by, bw, bh);
      ctx.lineWidth = 2.4; ctx.strokeRect(bx, by, bw, bh); ctx.lineWidth = 1; ctx.globalAlpha = .75; ctx.strokeRect(bx + 6, by + 6, bw - 12, bh - 12); ctx.globalAlpha = 1;
    }
    var iy = by + 11;
    if (cap[0] && cap[1]) { ctx.drawImage(cap[1], bx + 11, iy, cw, ih); ctx.drawImage(cap[0], bx + bw - 11 - cw, iy, cw, ih); }
    var x0 = bx + 11 + cw - 1, x1 = bx + bw - 11 - cw + 1, tile = cap[4];
    if (tile && mode === 'stretch') ctx.drawImage(tile, x0, iy, x1 - x0, ih);
    else if (tile && mode === 'repeat') { var tw = ih * tile.naturalWidth / (tile.naturalHeight || 60), n = Math.max(1, Math.round((x1 - x0) / tw)); tw = (x1 - x0) / n; for (var q = 0; q < n; q++) ctx.drawImage(tile, x0 + q * tw, iy, tw + .5, ih); }
     
    if ((cs.getPropertyValue('--sf7-cart') || '').trim() === '1') {
      var cw7 = Math.min(x1 - x0 - 30, 560), ch7 = ih - 30, cx7 = W / 2 - cw7 / 2, cy7 = by + bh / 2 - ch7 / 2;
      var pill = function (x, y, w, h) { var r = h / 2; ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2); ctx.lineTo(x + r, y + h); ctx.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5); ctx.closePath(); };
      ctx.save(); ctx.fillStyle = PAPER; ctx.strokeStyle = GOLD; pill(cx7 - 8, cy7 - 8, cw7 + 16, ch7 + 16); ctx.fill(); ctx.globalAlpha = .7; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.globalAlpha = 1; ctx.lineWidth = 2.6; pill(cx7, cy7, cw7, ch7); ctx.stroke(); ctx.restore();
    }
    ctx.fillStyle = INK; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    if (glyph) {
      var gs = 84; ctx.direction = 'ltr'; ctx.font = gs + 'px qcfnames';
      while (ctx.measureText(glyph).width > x1 - x0 - 50 && gs > 40) { gs -= 4; ctx.font = gs + 'px qcfnames'; }
      ctx.fillText(glyph, W / 2, by + bh / 2 + 6); ctx.direction = 'rtl';
    } else {
      var ts = 50; ctx.direction = 'rtl'; ctx.font = ts + 'px "Jawna Amiri Quran", serif';
      while (ctx.measureText(title).width > x1 - x0 - 60 && ts > 26) { ts -= 2; ctx.font = ts + 'px "Jawna Amiri Quran", serif'; }
      ctx.fillText(title, W / 2, by + bh / 2 + 4);
    }
    ctx.direction = 'rtl';
     
    var y0 = top + (height - 190 - top - rows.length * leading) / 2 + leading / 2;
    ctx.font = font + 'px "Jawna Amiri Quran", serif'; ctx.direction = 'rtl'; ctx.textBaseline = 'middle';
    rows.forEach(function (r, i) {
      var x = W / 2 + r.w / 2, y = y0 + i * leading;
      r.t.forEach(function (t, k) {
        if (k) x -= sp;
        if (t.g) { ctx.font = font + 'px ' + t.f; ctx.fillStyle = t.end ? GOLD : INK; ctx.textAlign = 'right'; ctx.fillText(t.g, x, y); }
        else if (t.n) {
          var cx = x - M / 2, cy = y + font * .06;
          if (cap[2]) ctx.drawImage(cap[2], cx - M / 2, cy - M / 2, M, M);
          var s = num(t.n), fs = font * (s.length > 2 ? .3 : s.length > 1 ? .36 : .4);
          ctx.font = '700 ' + fs + 'px "Noto Naskh Arabic","Geeza Pro","Jawna Amiri Quran",serif'; ctx.fillStyle = INK; ctx.textAlign = 'center';
          ctx.fillText(s, cx, cy + fs * .06);
          ctx.font = font + 'px "Jawna Amiri Quran", serif';
        } else { ctx.fillStyle = INK; ctx.textAlign = 'right'; ctx.fillText(t.w, x, y); }
        x -= t.width;
      });
    });
    if (foot) {
      ctx.textAlign = 'center'; ctx.fillStyle = GOLD; ctx.font = '600 30px "Noto Naskh Arabic","Geeza Pro",serif';
      var fy = height - 104, fw = ctx.measureText(foot).width;
      ctx.fillText(foot, W / 2, fy);
      ctx.fillRect(W / 2 - fw / 2 - 88, fy, 60, 1.5); ctx.fillRect(W / 2 + fw / 2 + 28, fy, 60, 1.5);
      ctx.beginPath(); [W / 2 - fw / 2 - 20, W / 2 + fw / 2 + 20].forEach(function (dx) { ctx.moveTo(dx, fy - 6); ctx.lineTo(dx + 6, fy); ctx.lineTo(dx, fy + 6); ctx.lineTo(dx - 6, fy); ctx.closePath(); }); ctx.fill();
    }
    return { canvas: canvas, blob: await new Promise(function (resolve) { canvas.toBlob(resolve, 'image/png'); }), lines: rows.length };
  }
  function dismiss() {
    if (panel) panel.remove(); panel = null; st = null;
    if (imageURL) URL.revokeObjectURL(imageURL); imageURL = null; blob = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function status(text) { if (panel) panel.querySelector('.qm-status').textContent = text; }
  function save() {
    if (!blob) return; var a = document.createElement('a'); a.href = imageURL; a.download = 'quran-verse.png'; document.body.appendChild(a); a.click(); a.remove();
  }
  async function share() {
    if (!blob) return;
    function check(r) {
      if (r === false || r && (r.ok === false || r.success === false || r.error)) throw Error('share');
    }
    try {
      var p = plugin('FawzMedia');
      if (p) {
        var base64 = await new Promise(function (resolve, reject) { var r = new FileReader(); r.onerror = reject; r.onload = function () { resolve(String(r.result).split(',')[1]); }; r.readAsDataURL(blob); });
          var hs = function (m) { var h = (window.Capacitor && Capacitor.PluginHeaders || []).filter(function (x) { return x.name === 'FawzMedia'; })[0]; return !!(h && (h.methods || []).some(function (x) { return x.name === m; })); };
        if (hs('shareImage')) { check(await p.shareImage({ base64: base64, filename: 'quran-verse.png', title: label('آية', 'Verse') })); return; }
        var ns = plugin('Share');
        if (ns) { var saved = await p.saveImage({ base64: base64 }); if (!saved || !saved.uri) throw Error('image'); try { check(await ns.share({ title: label('آية', 'Verse'), files: [saved.uri], dialogTitle: label('مشاركة صورة الآية', 'Share verse image') })); } catch (e2) { if (/cancel/i.test(String(e2 && e2.message || e2))) return; throw e2; } return; }
      }
      var file = new File([blob], 'quran-verse.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file] });
      else save();
    } catch (e) { if (!(e && (e.name === 'AbortError' || /cancel/i.test(e.message || '')))) status(label('تعذّرت المشاركة', 'Could not share')); }
  }
   
  function api() { return window.FawzQuran || null; }
  function verseText(s, a) { var q = api(); return q ? q.verse(s, a) : ''; }
  function loadWords() {
    var w = [];
    for (var a = st.from; a <= st.to; a++) { var ws = verseText(st.s, a).trim().split(/\s+/).filter(Boolean); ws.forEach(function (t, i) { w.push({ t: t, a: a, end: i === ws.length - 1 }); }); }
    st.words = w; st.a = 0; st.b = w.length - 1;
  }
  function segments() {
    var out = [], cur = null;
    for (var i = st.a; i <= st.b; i++) {
      var x = st.words[i]; if (!cur || cur.a !== x.a) { cur = { a: x.a, text: '', num: 0 }; out.push(cur); }
      cur.text += (cur.text ? ' ' : '') + x.t; if (x.end) cur.num = x.a;
    }
    return out;
  }
  function footText() {
    var a = st.words[st.a].a, b = st.words[st.b].a, part = st.a > 0 || st.b < st.words.length - 1;
    var r = a === b ? label('الآية ', 'Ayah ') + num(a) : label('الآيات ', 'Ayahs ') + num(a) + ' – ' + num(b);
    return r + (part ? label(' · جزء من الآية', ' · part') : '');
  }
  async function draw() {
    var p = panel, my = ++job; if (!p) return;
    var preview = p.querySelector('.qm-preview'), btns = p.querySelectorAll('.qm-actions button');
    btns[0].disabled = btns[1].disabled = true; preview.classList.add('busy');
    try {
      var result = await render(segments(), label('سورة ', 'Surah ') + st.name, footText(), await qcfTokens());
      if (panel !== p || my !== job) return;
      if (!result.blob) throw new Error('NO_IMAGE');
      if (imageURL) URL.revokeObjectURL(imageURL);
      blob = result.blob; imageURL = URL.createObjectURL(blob);
      var image = preview.querySelector('img') || preview.appendChild(element('img')); image.alt = st.name; image.src = imageURL;
      btns[0].disabled = btns[1].disabled = false; status('');
      var nativeApp = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
      if (nativeApp && !plugin('FawzMedia') && !(navigator.canShare && navigator.canShare({ files: [new File([blob], 'quran-verse.png', { type: 'image/png' })] }))) {
        btns[0].disabled = true; status(label('حدّث التطبيق لمشاركة الصور. يمكنك مشاركة النص الآن.', 'Update the app to share images. You can share the text now.'));
      }
    } catch (_) { if (panel === p && my === job) status(label('تعذّر إنشاء الصورة. مشاركة النص متاحة.', 'Could not create the image. You can still share the text.')); }
    finally { if (panel === p && my === job) preview.classList.remove('busy'); }
  }
  var drawT = null;
  function redraw() { clearTimeout(drawT); drawT = setTimeout(draw, 120); }
  function renderTools() {
    var box = panel.querySelector('.qm-tools'), q = api(), n = q ? q.count(st.s) : st.to; box.textContent = '';
    var row = element('div', 'qm-range');
    function chip(text, on, fn) { var b = element('button', 'qm-chip', text); b.type = 'button'; b.disabled = !on; b.addEventListener('click', fn); row.appendChild(b); return b; }
    chip(label('+ السابقة', '+ Previous'), st.from > 1 && st.to - st.from < 19, function () { st.from--; loadWords(); renderTools(); redraw(); });
    chip(label('+ التالية', '+ Next'), st.to < n && st.to - st.from < 19, function () { st.to++; loadWords(); renderTools(); redraw(); });
    if (st.to > st.from) chip(label('آية واحدة', 'One ayah'), true, function () { st.from = st.to = st.base; loadWords(); renderTools(); redraw(); });
    var pick = chip(st.picking ? label('تم', 'Done') : label('كلمات', 'Words'), true, function () { st.picking = !st.picking; st.tap = null; renderTools(); });
    pick.classList.add('qm-pick'); pick.setAttribute('aria-pressed', String(!!st.picking));
    box.appendChild(row);
    if (!st.picking) return;
    var hint = element('p', 'qm-hint', label('اضغط أول كلمة ثم آخر كلمة', 'Tap the first word, then the last word')), words = element('div', 'qm-words'); words.dir = 'rtl';
    st.words.forEach(function (x, i) {
      var b = element('button', 'qm-w' + (i >= st.a && i <= st.b ? ' on' : '') + (st.tap === i ? ' tap' : ''), x.t); b.type = 'button';
      b.addEventListener('click', function () {
        if (st.tap == null) { st.tap = i; st.a = st.b = i; }
        else { st.a = Math.min(st.tap, i); st.b = Math.max(st.tap, i); st.tap = null; redraw(); }
        renderTools();
      });
      words.appendChild(b);
      if (x.end) { var m = element('span', 'qm-n', num(x.a)); words.appendChild(m); }
    });
    var all = element('button', 'qm-chip', label('كل الكلمات', 'All words')); all.type = 'button';
    all.addEventListener('click', function () { st.a = 0; st.b = st.words.length - 1; st.tap = null; renderTools(); redraw(); });
    box.append(hint, words, all);
  }
  async function open() {
    var q = api(), at = q && q.sheet && q.sheet();
    var verse = document.getElementById('sheet-verse'), title = document.getElementById('sheet-title');
    if (!verse || !verse.textContent.trim()) return;
    dismiss(); lastFocus = document.activeElement;
    if (at && q.verse(at[0], at[1])) st = { s: at[0], from: at[1], to: at[1], base: at[1], name: q.name(at[0]) };
    else {  
      var clone = verse.cloneNode(true); clone.querySelectorAll('.mark').forEach(function (n) { n.remove(); });
      var tt = (title && title.textContent || '').split(' - '), an = Number(((tt[1] || '').match(/[0-9٠-٩]+/) || ['0'])[0].replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); })) || 1;
      var ws = clone.textContent.trim().split(/\s+/);
      st = { s: 0, from: an, to: an, base: an, name: tt[0].replace(/^سورة\s+/, ''), fixed: true, words: ws.map(function (t, i) { return { t: t, a: an, end: i === ws.length - 1 }; }) };
      st.a = 0; st.b = ws.length - 1;
    }
    if (!st.fixed) loadWords();
    var p = panel = element('section', 'qm-overlay'); p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-label', label('صورة الآية', 'Verse image')); p.dir = en() ? 'ltr' : 'rtl';
    var box = element('div', 'qm-dialog'), header = element('header'), h = element('h2', '', label('صورة الآية', 'Verse image')), close = element('button', 'qm-close', '×');
    close.type = 'button'; close.setAttribute('aria-label', label('إغلاق', 'Close')); close.addEventListener('click', dismiss); header.append(h, close); box.appendChild(header);
    var preview = element('div', 'qm-preview'), tools = element('div', 'qm-tools'), actions = element('div', 'qm-actions');
    var shareButton = element('button', '', label('مشاركة الصورة', 'Share image')), saveButton = element('button', '', label('حفظ الصورة', 'Save image')), textButton = element('button', '', label('نص فقط', 'Text only'));
    shareButton.type = saveButton.type = textButton.type = 'button'; shareButton.disabled = saveButton.disabled = true;
    var nativeApp = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
    if (nativeApp) saveButton.hidden = true;  
    shareButton.addEventListener('click', share); saveButton.addEventListener('click', save);
    textButton.addEventListener('click', function () {
      var text = segments().map(function (s) { return s.text + (s.num ? ' ﴿' + num(s.num) + '﴾' : ''); }).join(' ') + '\n' + label('سورة ', 'Surah ') + st.name + ' · ' + footText();
      if (navigator.share) navigator.share({ text: text }).catch(function (e) { if (e.name !== 'AbortError') status(label('تعذّرت المشاركة', 'Could not share')); });
      else if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { status(label('نُسخ النص', 'Text copied')); }, function () { status(label('تعذّر نسخ النص', 'Could not copy text')); });
      else status(label('تعذّر نسخ النص', 'Could not copy text'));
    });
    actions.append(shareButton, saveButton, textButton); var msg = element('p', 'qm-status'); msg.setAttribute('role', 'status');
    box.append(preview, tools, actions, msg); p.appendChild(box); document.body.appendChild(p); close.focus();
    if (st.fixed) tools.hidden = true; else renderTools();
    p.addEventListener('click', function (e) { if (e.target === p) dismiss(); });
    p.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); dismiss(); }
      if (e.key === 'Tab') { var a = Array.from(p.querySelectorAll('button:not(:disabled)')), i = a.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); a[a.length - 1].focus(); } else if (!e.shiftKey && i === a.length - 1) { e.preventDefault(); a[0].focus(); } }
    });
    draw();
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('#sheet-share')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var q=api(), at=q && q.sheet(), cards=window.FawzCards;
    if (!cards || !at || !q.sourceVerse || !q.sourceVerse(at[0],at[1])) {open();return;}
    var surah=at[0], ayah=at[1], reference=q.name(surah)+' · '+surah+':'+ayah;
    var refEn=''; try{var nmT=window.JawnaSettings&&JawnaSettings.t?JawnaSettings.t(q.name(surah)):'';if(nmT&&!/[\u0600-\u06ff]/.test(nmT))refEn=nmT+' '+surah+':'+ayah;}catch(_){}  
    cards.open({kind:'ayah',text:q.sourceVerse(surah,ayah),reference:reference,referenceLang:'ar',referenceEn:refEn,
      advanced:open,advancedLabel:cards.rangeLabel(),
      translation:function(code){return cards.ayahTranslation(code,surah,ayah,ayah);}});
  }, true);
   
  window.FawzVerseImage = { render: render };
})();
