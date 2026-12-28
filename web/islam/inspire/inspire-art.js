 
(function (root) {
  'use strict';

  var TAU = Math.PI * 2;
  var PHOTO_IDS = [], PHOTOS = {};
  var PHV = {"i03":"81d541c6286c","i11":"f291e5f730c7","i19":"046f588bbf49","i17":"5e343a751c55","i02":"e305db62c9d5","i18":"737121df91bc","i13":"df72e8aa58e8","i14":"504e0df161d9","i12":"e429f270beb2","i15":"888851882603","i04":"c78b1cf319a2","i09":"c0865254ff18","i07":"0bc5a6b0cd74","i20":"5d1dbec5c5f3","i16":"362a91c4d167","i06":"e159b7127c98","i01":"9171787e7706","i05":"fd89eb105755","i10":"3c5ef2ae35a6","i08":"10c4a3556d3c"};
  for (var pi = 1; pi <= 20; pi++) PHOTO_IDS.push('i' + (pi < 10 ? '0' : '') + pi);
   
  if (typeof Image !== 'undefined') PHOTO_IDS.forEach(function (id) { var im = null; Object.defineProperty(PHOTOS, id, { enumerable: true, get: function () { if (!im) { im = new Image(); im.decoding = 'async'; im.src = '/islam/inspire/img/' + id + '.webp?v=' + (PHV[id] || '1');     } return im; } }); });

  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pick(r, list) { return list[Math.floor(r() * list.length) % list.length]; }

   
  var PALETTES = [
    { id: 'emerald', dark: true, bg: ['#0e4434', '#03201a'], glow: 'rgba(52,150,110,.45)', line: '#d9b56c', fill: 'rgba(217,181,108,.10)', ink: '#fbf6e8', sub: '#e6c88a', panel: 'rgba(2,24,18,.58)', sil: 'rgba(1,14,10,.82)', vig: 'rgba(0,0,0,.55)', win: '#f4d38c' },
    { id: 'navy', dark: true, bg: ['#172c57', '#060d22'], glow: 'rgba(80,110,190,.42)', line: '#e2c17a', fill: 'rgba(226,193,122,.09)', ink: '#f7f2e6', sub: '#e7cb8b', panel: 'rgba(4,9,26,.58)', sil: 'rgba(2,6,18,.86)', vig: 'rgba(0,0,10,.58)', win: '#f6d68e' },
    { id: 'onyx', dark: true, bg: ['#24211b', '#060606'], glow: 'rgba(150,120,60,.30)', line: '#cfa959', fill: 'rgba(207,169,89,.09)', ink: '#f8f3e7', sub: '#d9b56a', panel: 'rgba(6,6,5,.60)', sil: 'rgba(0,0,0,.85)', vig: 'rgba(0,0,0,.62)', win: '#efc977' },
    { id: 'plum', dark: true, bg: ['#45244a', '#170b1c'], glow: 'rgba(190,110,150,.35)', line: '#ebc08f', fill: 'rgba(235,192,143,.09)', ink: '#fbf1ea', sub: '#efc79a', panel: 'rgba(22,8,26,.58)', sil: 'rgba(14,4,16,.84)', vig: 'rgba(5,0,8,.58)', win: '#f6d39a' },
    { id: 'teal', dark: true, bg: ['#0f5058', '#04262b'], glow: 'rgba(90,200,180,.32)', line: '#a9e6d4', fill: 'rgba(169,230,212,.08)', ink: '#f2fbf8', sub: '#b7ecdc', panel: 'rgba(2,26,30,.58)', sil: 'rgba(1,16,19,.84)', vig: 'rgba(0,8,10,.55)', win: '#e9f7b9' },
    { id: 'sand', dark: false, bg: ['#f6ead5', '#e3c79c'], glow: 'rgba(255,250,235,.85)', line: '#b2603c', fill: 'rgba(178,96,60,.08)', ink: '#3a2316', sub: '#9c4e2d', panel: 'rgba(255,249,238,.74)', sil: 'rgba(122,62,34,.30)', vig: 'rgba(120,66,30,.18)', win: '#fff3d6' },
    { id: 'rose', dark: false, bg: ['#fbe7df', '#ebb9ae'], glow: 'rgba(255,246,236,.90)', line: '#b0565f', fill: 'rgba(176,86,95,.08)', ink: '#3e1c22', sub: '#a14c55', panel: 'rgba(255,246,242,.74)', sil: 'rgba(120,48,60,.26)', vig: 'rgba(130,56,66,.16)', win: '#fff1e2' },
    { id: 'mint', dark: false, bg: ['#ebf7f1', '#bfe3d1'], glow: 'rgba(255,255,255,.90)', line: '#2e8f62', fill: 'rgba(46,143,98,.08)', ink: '#12392a', sub: '#2a7d57', panel: 'rgba(255,255,255,.74)', sil: 'rgba(24,90,62,.24)', vig: 'rgba(20,90,60,.13)', win: '#ffffff' },
    { id: 'ivory', dark: false, bg: ['#fdf8ec', '#efe1c2'], glow: 'rgba(255,252,242,.9)', line: '#1d6a5a', fill: 'rgba(29,106,90,.07)', ink: '#1d2f2a', sub: '#a27a35', panel: 'rgba(255,252,245,.76)', sil: 'rgba(29,90,78,.22)', vig: 'rgba(110,85,35,.13)', win: '#fffaf0' }
  ];

  var MOTIFS = ['mihrab', 'skyline', 'lanterns', 'medallion', 'frame', 'crescent'];
  var PATTERNS = ['488', '4612', '666'];

   
  function plan(seed, opts) {
    opts = opts || {};
    var r = rng(seed);
    var pal = opts.palette ? PALETTES.filter(function (p) { return p.id === opts.palette; })[0] : pick(r, PALETTES);
    var motif = opts.motif || pick(r, MOTIFS);
    var pattern = pick(r, PATTERNS);
    var theta = { '488': pick(r, [67.5, 62, 72]), '4612': pick(r, [60, 66, 72]), '666': pick(r, [60, 68]) }[pattern];
    var size = { '488': 0.05 + r() * 0.025, '4612': 0.03 + r() * 0.014, '666': 0.075 + r() * 0.03 }[pattern];
     
    var photo = PHOTO_IDS[seed % PHOTO_IDS.length];
    if (opts.photo !== false) { var dark = PALETTES.filter(function (q) { return q.dark; }); pal = dark[seed % dark.length]; }
    return { seed: seed, pal: pal, motif: motif, pattern: pattern, theta: theta * Math.PI / 180, size: size, r2: r(), photo: opts.photo === false ? null : photo };
  }

   
  function tiling(kind, w, h, e) {
    var out = [], x, y, i, j;
    if (kind === '488') {
      var s = e * (1 + Math.SQRT2), R8 = e / (2 * Math.sin(Math.PI / 8)), R4 = e / Math.SQRT2;
      var ox = (w / 2) % s, oy = (h * 0.42) % s;
      for (y = oy - s; y < h + s; y += s) for (x = ox - s; x < w + s; x += s) {
        out.push({ x: x, y: y, n: 8, R: R8, rot: Math.PI / 8, main: true });
        out.push({ x: x + s / 2, y: y + s / 2, n: 4, R: R4, rot: 0 });
      }
    } else if (kind === '4612') {
      var D = e * (3 + Math.sqrt(3)), R12 = e / (2 * Math.sin(Math.PI / 12)), dy = D * Math.sqrt(3) / 2, dc = D / Math.sqrt(3);
      var rows = Math.ceil(h / dy) + 3, cols = Math.ceil(w / D) + 3;
      var ox2 = w / 2, oy2 = h * 0.42;
      var j0 = -Math.ceil(oy2 / dy) - 1, i0 = -Math.ceil(ox2 / D) - 1;
      for (j = j0; j < j0 + rows; j++) for (i = i0; i < i0 + cols; i++) {
        x = ox2 + i * D + ((j & 1) ? D / 2 : 0); y = oy2 + j * dy;
        out.push({ x: x, y: y, n: 12, R: R12, rot: Math.PI / 12, main: true });
        for (var k = 0; k < 3; k++) {
          var ph = k * Math.PI / 3;
          out.push({ x: x + Math.cos(ph) * D / 2, y: y + Math.sin(ph) * D / 2, n: 4, R: e / Math.SQRT2, rot: ph + Math.PI / 4 });
        }
        out.push({ x: x + Math.cos(Math.PI / 6) * dc, y: y + Math.sin(Math.PI / 6) * dc, n: 6, R: e, rot: 0 });
        out.push({ x: x, y: y + dc, n: 6, R: e, rot: 0 });
      }
    } else {
      var R = e, cw = 1.5 * R, ch = Math.sqrt(3) * R;
      var ox3 = (w / 2) % cw, oy3 = (h * 0.42) % ch;
      for (i = -2; ox3 + i * cw < w + 2 * R; i++) for (y = oy3 - 2 * ch; y < h + 2 * ch; y += ch) {
        out.push({ x: ox3 + i * cw, y: y + ((i & 1) ? ch / 2 : 0), n: 6, R: R, rot: 0, main: true });
      }
    }
    return out;
  }

   
  var tplCache = {};
  function template(n, R, rot, theta) {
    var key = n + '|' + R.toFixed(3) + '|' + rot.toFixed(4) + '|' + theta.toFixed(4);
    if (tplCache[key]) return tplCache[key];
    var V = [], M = [], pts = [], k;
    for (k = 0; k < n; k++) V.push([R * Math.cos(rot + k * TAU / n), R * Math.sin(rot + k * TAU / n)]);
    for (k = 0; k < n; k++) { var a = V[k], b = V[(k + 1) % n]; M.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); }
    for (k = 0; k < n; k++) {
      var m = M[k], v = V[(k + 1) % n];
      var ex = v[0] - m[0], ey = v[1] - m[1], el = Math.hypot(ex, ey); ex /= el; ey /= el;
      var nx = -m[0], ny = -m[1], nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
      var dx = ex * Math.cos(theta) + nx * Math.sin(theta), dy = ey * Math.cos(theta) + ny * Math.sin(theta);
      var ux = v[0] / R, uy = v[1] / R;
      var det = -dx * uy + ux * dy;
      var s = ((-m[0]) * (-uy) + ux * (-m[1])) / det;
      pts.push(m, [m[0] + s * dx, m[1] + s * dy]);
    }
    tplCache[key] = pts;
    return pts;
  }
  function starPath(ctx, p, theta) {
    var t = template(p.n, p.R, p.rot, theta);
    ctx.moveTo(p.x + t[0][0], p.y + t[0][1]);
    for (var i = 1; i < t.length; i++) ctx.lineTo(p.x + t[i][0], p.y + t[i][1]);
    ctx.closePath();
  }

   
  function archPath(ctx, x0, x1, ys, yb) {
    var W = x1 - x0, r = 0.62 * W, mid = (x0 + x1) / 2;
    var hA = Math.sqrt(r * r - (r - W / 2) * (r - W / 2));
    var cl = x0 + r, cr = x1 - r;
    ctx.moveTo(x0, yb); ctx.lineTo(x0, ys);
    ctx.arc(cl, ys, r, Math.PI, Math.atan2(-hA, mid - cl) + TAU, false);
    ctx.arc(cr, ys, r, Math.atan2(-hA, mid - cr), 0, false);
    ctx.lineTo(x1, yb);
    return hA;
  }
  function archHeight(W) { var r = 0.62 * W; return Math.sqrt(r * r - (r - W / 2) * (r - W / 2)); }

  function crescent(ctx, x, y, R, color, tilt) {
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.clip();
    ctx.beginPath(); ctx.rect(x - R - 2, y - R - 2, 2 * R + 4, 2 * R + 4);
    ctx.arc(x + Math.cos(tilt) * R * 0.42, y + Math.sin(tilt) * R * 0.42, R * 0.86, 0, TAU);
    ctx.fillStyle = color; ctx.fill('evenodd');
    ctx.restore();
  }
  function sparkle(ctx, x, y, s) {
    ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s);
    ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.closePath();
  }
  function stars(ctx, r, x0, y0, x1, y1, count, unit, color) {
    ctx.save(); ctx.fillStyle = color;
    for (var i = 0; i < count; i++) {
      var x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), big = r() < 0.18;
      ctx.globalAlpha = 0.35 + r() * 0.6;
      ctx.beginPath();
      if (big) sparkle(ctx, x, y, unit * (0.9 + r() * 0.9)); else ctx.arc(x, y, unit * (0.12 + r() * 0.22), 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function lantern(ctx, x, top, len, s, pal, glow) {
    var y = top + len;
    ctx.save();
    if (glow) {
      var g = ctx.createRadialGradient(x, y + s * 1.25, 0, x, y + s * 1.25, s * 2.6);
      g.addColorStop(0, pal.dark ? 'rgba(255,214,140,.38)' : 'rgba(255,236,200,.65)'); g.addColorStop(1, 'rgba(255,214,140,0)');
      ctx.fillStyle = g; ctx.fillRect(x - s * 3, y - s * 1.5, s * 6, s * 6);
    }
    ctx.strokeStyle = pal.line; ctx.fillStyle = pal.line; ctx.lineWidth = Math.max(1, s * 0.045);
    ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, y - s * 0.12); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(x, y, s * 0.12, 0, TAU); ctx.stroke();
     
    ctx.beginPath(); ctx.moveTo(x - s * 0.34, y + s * 0.42);
    ctx.quadraticCurveTo(x - s * 0.3, y + s * 0.08, x, y + s * 0.1);
    ctx.quadraticCurveTo(x + s * 0.3, y + s * 0.08, x + s * 0.34, y + s * 0.42); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - s * 0.44, y + s * 0.42, s * 0.88, s * 0.1);
     
    var bt = y + s * 0.52, bm = y + s * 1.3, bb = y + s * 2.0;
    var body = function () {
      ctx.beginPath(); ctx.moveTo(x - s * 0.36, bt); ctx.lineTo(x + s * 0.36, bt);
      ctx.lineTo(x + s * 0.5, bm); ctx.lineTo(x + s * 0.3, bb); ctx.lineTo(x - s * 0.3, bb); ctx.lineTo(x - s * 0.5, bm); ctx.closePath();
    };
    var wg = ctx.createLinearGradient(x, bt, x, bb);
    wg.addColorStop(0, pal.win); wg.addColorStop(1, pal.dark ? 'rgba(240,170,80,.9)' : 'rgba(255,214,160,.95)');
    body(); ctx.fillStyle = wg; ctx.globalAlpha = pal.dark ? 0.92 : 0.85; ctx.fill(); ctx.globalAlpha = 1;
    body(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, bt); ctx.lineTo(x, bb);
    ctx.moveTo(x - s * 0.18, bt); ctx.lineTo(x - s * 0.25, bm); ctx.lineTo(x - s * 0.15, bb);
    ctx.moveTo(x + s * 0.18, bt); ctx.lineTo(x + s * 0.25, bm); ctx.lineTo(x + s * 0.15, bb);
    ctx.moveTo(x - s * 0.5, bm); ctx.lineTo(x + s * 0.5, bm);
    ctx.stroke();
     
    ctx.fillStyle = pal.line;
    ctx.fillRect(x - s * 0.36, bb, s * 0.72, s * 0.1);
    ctx.beginPath(); ctx.moveTo(x - s * 0.26, bb + s * 0.1); ctx.lineTo(x + s * 0.26, bb + s * 0.1); ctx.lineTo(x, bb + s * 0.45); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(x, bb + s * 0.52, s * 0.06, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function skyline(ctx, w, h, pal, r) {
    var base = h, H = h * 0.2, cx = w / 2, u = w / 100;
    ctx.save(); ctx.fillStyle = pal.sil;
    ctx.beginPath();
    ctx.rect(0, base - H * 0.18, w, H * 0.18 + 1);
    function dome(x, W, drumH, domeH) {
      var y = base - H * 0.18 - drumH;
      ctx.rect(x - W / 2, y, W, drumH + 1);
      ctx.moveTo(x - W / 2 * 0.96, y);
      ctx.bezierCurveTo(x - W * 0.62, y - domeH * 0.55, x - W * 0.12, y - domeH * 0.7, x, y - domeH);
      ctx.bezierCurveTo(x + W * 0.12, y - domeH * 0.7, x + W * 0.62, y - domeH * 0.55, x + W / 2 * 0.96, y);
      ctx.closePath();
      ctx.rect(x - u * 0.25, y - domeH - u * 3.2, u * 0.5, u * 3.4);
      return y - domeH - u * 3.2;
    }
    function minaret(x, W, Hm) {
      var y = base - H * 0.18 - Hm;
      ctx.rect(x - W / 2, y, W, Hm + 1);
      ctx.rect(x - W * 0.85, y + Hm * 0.32, W * 1.7, u * 0.9);
      ctx.rect(x - W * 0.75, y + Hm * 0.06, W * 1.5, u * 0.8);
      ctx.moveTo(x - W * 0.55, y); ctx.lineTo(x, y - W * 2.6); ctx.lineTo(x + W * 0.55, y); ctx.closePath();
      ctx.rect(x - u * 0.15, y - W * 2.6 - u * 2, u * 0.3, u * 2.2);
    }
    var mw = w * (0.04 + r() * 0.012), mh = H * (1.35 + r() * 0.35), mx = w * (0.27 + r() * 0.06);
    minaret(cx - mx, mw, mh); minaret(cx + mx, mw, mh);
    var sw = w * (0.12 + r() * 0.04);
    dome(cx - w * 0.17, sw, H * 0.28, sw * 0.62); dome(cx + w * 0.17, sw, H * 0.28, sw * 0.62);
    var bw = w * (0.3 + r() * 0.06);
    var finTop = dome(cx, bw, H * 0.36, bw * (0.6 + r() * 0.1));
    ctx.fill();
     
    ctx.globalAlpha = 0.55; ctx.beginPath();
    for (var i = 0; i < 6; i++) {
      var hx = r() * w, hw = w * (0.05 + r() * 0.07), hh = H * (0.25 + r() * 0.3);
      ctx.rect(hx - hw / 2, base - H * 0.18 - hh, hw, hh);
    }
    ctx.fill(); ctx.globalAlpha = 1;
    crescent(ctx, cx, finTop - u * 1.2, u * 1.5, pal.line, -Math.PI / 4);
     
    ctx.fillStyle = pal.win; ctx.globalAlpha = pal.dark ? 0.75 : 0.9;
    var wy = base - H * 0.18 - H * 0.3, ww = u * 1.6, wh = H * 0.17;
    ctx.beginPath();
    for (var k = -2; k <= 2; k++) {
      var wx = cx + k * bw * 0.18;
      ctx.moveTo(wx - ww / 2, wy + wh); ctx.lineTo(wx - ww / 2, wy + ww / 2);
      ctx.arc(wx, wy + ww / 2, ww / 2, Math.PI, 0); ctx.lineTo(wx + ww / 2, wy + wh); ctx.closePath();
    }
    ctx.fill();
    ctx.restore();
  }

  function medallion(ctx, x, y, R, pal, theta, alpha) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = pal.line; ctx.fillStyle = pal.fill; ctx.lineJoin = 'round';
    var lw = Math.max(1, R * 0.012);
    ctx.lineWidth = lw;
    [1, 0.93, 0.6].forEach(function (k) { ctx.beginPath(); ctx.arc(x, y, R * k, 0, TAU); ctx.stroke(); });
    ctx.beginPath(); starPath(ctx, { x: x, y: y, n: 16, R: R * 0.9, rot: 0 }, theta + 0.08); ctx.fill(); ctx.stroke();
    ctx.beginPath(); starPath(ctx, { x: x, y: y, n: 8, R: R * 0.58, rot: Math.PI / 8 }, Math.PI * 0.37); ctx.stroke();
     
    ctx.beginPath();
    for (var k = 0; k < 16; k++) {
      var a = k * TAU / 16, a1 = a - 0.12, a2 = a + 0.12;
      ctx.moveTo(x + Math.cos(a) * R * 0.24, y + Math.sin(a) * R * 0.24);
      ctx.quadraticCurveTo(x + Math.cos(a1) * R * 0.42, y + Math.sin(a1) * R * 0.42, x + Math.cos(a) * R * 0.52, y + Math.sin(a) * R * 0.52);
      ctx.quadraticCurveTo(x + Math.cos(a2) * R * 0.42, y + Math.sin(a2) * R * 0.42, x + Math.cos(a) * R * 0.24, y + Math.sin(a) * R * 0.24);
    }
    ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, R * 0.2, 0, TAU); ctx.stroke();
    ctx.beginPath(); starPath(ctx, { x: x, y: y, n: 8, R: R * 0.16, rot: 0 }, Math.PI * 0.3); ctx.fillStyle = pal.line; ctx.globalAlpha = alpha * 0.8; ctx.fill();
     
    ctx.globalAlpha = alpha;
    for (var d = 0; d < 48; d++) { var b = d * TAU / 48; ctx.beginPath(); ctx.arc(x + Math.cos(b) * R * 0.965, y + Math.sin(b) * R * 0.965, lw * 1.1, 0, TAU); ctx.fill(); }
    ctx.restore();
  }

  function makeCanvasDefault(w, h) {
    var c = root.document.createElement('canvas'); c.width = w; c.height = h; return c;
  }

   
  function textZone(p, w, h) {
    if (p.motif === 'skyline') return { cy: 0.44, max: 0.5 };
    if (p.motif === 'lanterns') return { cy: 0.58, max: 0.5 };
    if (p.motif === 'medallion') { var mt = 0.2 + 0.32 * w / h + 0.015; return { cy: (mt + 0.95) / 2, max: 0.95 - mt }; }
    if (p.motif === 'mihrab') {
      var ys = (h * 0.07 + archHeight(w * 0.8)) / h;
      return { cy: Math.min(0.66, (ys + 0.94) / 2), max: 0.94 - ys };
    }
    return { cy: 0.5, max: 0.62 };
  }

  function drawPhoto(ctx, w, h, img) {
    var s = Math.max(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * s, ih = img.naturalHeight * s;
    ctx.save();
    ctx.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
    var g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(0,0,0,0.18)'); g.addColorStop(0.35, 'rgba(0,0,0,0.30)'); g.addColorStop(0.7, 'rgba(0,0,0,0.48)'); g.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
  function draw(ctx, w, h, p, makeCanvas) {
    var ph = p.photo && PHOTOS[p.photo];
    if (ph && ph.complete && ph.naturalWidth) { drawPhoto(ctx, w, h, ph); return; }
    makeCanvas = makeCanvas || makeCanvasDefault;
    var pal = p.pal, r = rng(p.seed ^ 0x9e3779b9), u = w / 100;
    ctx.save();
     
    var bg = ctx.createLinearGradient(0, 0, w * 0.25, h);
    bg.addColorStop(0, pal.bg[0]); bg.addColorStop(1, pal.bg[1]);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    var gy = p.motif === 'skyline' ? h * 0.62 : h * 0.32;
    var glow = ctx.createRadialGradient(w * 0.5, gy, 0, w * 0.5, gy, Math.max(w, h) * 0.62);
    glow.addColorStop(0, pal.glow); glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);

     
    var off = makeCanvas(w, h), o = off.getContext('2d');
    var polys = tiling(p.pattern, w, h, p.size * w);
    var lw = Math.max(1, w / 360);
    o.lineJoin = 'round'; o.lineCap = 'round';
    o.fillStyle = pal.line; o.globalAlpha = 0.16;
    o.beginPath(); polys.forEach(function (q) { if (q.main) starPath(o, q, p.theta); }); o.fill();
    o.globalAlpha = 1; o.strokeStyle = pal.line; o.lineWidth = lw * 3.2;
    o.beginPath(); polys.forEach(function (q) { starPath(o, q, p.theta); }); o.stroke();
    o.globalCompositeOperation = 'destination-out'; o.lineWidth = lw * 1.4; o.stroke();
     
    var zone = textZone(p, w, h);
    if (p.motif === 'mihrab') {
      o.fillStyle = '#000'; o.beginPath(); archPath(o, w * 0.1, w * 0.9, h * 0.07 + archHeight(w * 0.8), h * 1.2); o.fill();
    } else if (p.motif === 'frame') {
      var fb = w * 0.11; o.fillStyle = '#000'; o.beginPath(); roundRect(o, fb, fb, w - 2 * fb, h - 2 * fb, w * 0.05); o.fill();
    } else if (p.motif === 'skyline') {
      var sm = o.createLinearGradient(0, 0, 0, h * 0.7); sm.addColorStop(0, 'rgba(0,0,0,0)'); sm.addColorStop(1, 'rgba(0,0,0,1)');
      o.fillStyle = sm; o.fillRect(0, 0, w, h);
    } else {
      var cm = o.createRadialGradient(w / 2, h * zone.cy, 0, w / 2, h * zone.cy, Math.max(w, h) * 0.55);
      cm.addColorStop(0, 'rgba(0,0,0,.9)'); cm.addColorStop(0.55, 'rgba(0,0,0,.55)'); cm.addColorStop(1, 'rgba(0,0,0,0)');
      o.fillStyle = cm; o.fillRect(0, 0, w, h);
    }
    ctx.globalAlpha = pal.dark ? 0.5 : 0.42;
    ctx.drawImage(off, 0, 0, w, h);
    ctx.globalAlpha = 1;
    if (off.width) { off.width = 0; off.height = 0; }

     
    if (p.motif === 'mihrab') {
      var ys = h * 0.07 + archHeight(w * 0.8);
      var inner = ctx.createLinearGradient(0, h * 0.07, 0, h);
      inner.addColorStop(0, pal.dark ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.35)'); inner.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.beginPath(); archPath(ctx, w * 0.1, w * 0.9, ys, h * 1.2); ctx.fillStyle = inner; ctx.fill();
      ctx.strokeStyle = pal.line; ctx.lineWidth = lw * 1.6; ctx.globalAlpha = 0.9;
      ctx.beginPath(); archPath(ctx, w * 0.1, w * 0.9, ys, h * 1.2); ctx.stroke();
      ctx.lineWidth = lw * 0.8; ctx.globalAlpha = 0.6;
      ctx.beginPath(); archPath(ctx, w * 0.125, w * 0.875, ys, h * 1.2); ctx.stroke();
      ctx.globalAlpha = 1;
      var apex = ys - archHeight(w * 0.8);
      lantern(ctx, w / 2, apex + u * 1.4, h * 0.035, u * 5.2, pal, true);
    } else if (p.motif === 'skyline') {
      if (pal.dark) stars(ctx, r, 0, 0, w, h * 0.32, 46, u, pal.ink);
      crescent(ctx, w * (0.22 + r() * 0.56), h * 0.1, u * 6.5, pal.line, Math.PI * (0.15 + r() * 0.3));
      skyline(ctx, w, h, pal, r);
    } else if (p.motif === 'lanterns') {
      var n = r() < 0.5 ? 3 : 5;
      for (var i = 0; i < n; i++) {
        var lx = w * (i + 0.5) / n, mid = Math.abs(i - (n - 1) / 2);
        lantern(ctx, lx, 0, h * (0.17 - mid * 0.045) - u * 3, u * (n === 3 ? 7.6 : 5.6) * (1 - mid * 0.12), pal, true);
      }
      if (pal.dark) stars(ctx, r, 0, h * 0.02, w, h * 0.3, 24, u, pal.ink);
    } else if (p.motif === 'medallion') {
      medallion(ctx, w / 2, h * 0.2, w * 0.3, pal, p.theta, 0.85);
    } else if (p.motif === 'frame') {
      var f = w * 0.11;
      ctx.strokeStyle = pal.line; ctx.globalAlpha = 0.85; ctx.lineWidth = lw * 1.4;
      ctx.beginPath(); roundRect(ctx, f, f, w - 2 * f, h - 2 * f, w * 0.05); ctx.stroke();
      ctx.lineWidth = lw * 0.7; ctx.globalAlpha = 0.55;
      ctx.beginPath(); roundRect(ctx, f + u * 1.6, f + u * 1.6, w - 2 * f - u * 3.2, h - 2 * f - u * 3.2, w * 0.04); ctx.stroke();
      ctx.globalAlpha = 1; ctx.fillStyle = pal.line;
      [[w / 2, f], [w / 2, h - f]].forEach(function (c) {
        ctx.beginPath(); starPath(ctx, { x: c[0], y: c[1], n: 8, R: u * 3.2, rot: Math.PI / 8 }, Math.PI * 0.36); ctx.fill();
      });
    } else if (p.motif === 'crescent') {
      if (pal.dark) stars(ctx, r, 0, 0, w, h * 0.4, 40, u, pal.ink);
      var cxp = w * (0.68 + r() * 0.1), cyp = h * 0.15;
      var halo = ctx.createRadialGradient(cxp, cyp, 0, cxp, cyp, u * 26);
      halo.addColorStop(0, pal.dark ? 'rgba(255,230,170,.22)' : 'rgba(255,255,255,.7)'); halo.addColorStop(1, 'rgba(255,230,170,0)');
      ctx.fillStyle = halo; ctx.fillRect(0, 0, w, h * 0.45);
      crescent(ctx, cxp, cyp, u * 10, pal.line, Math.PI * 0.2);
      ctx.fillStyle = pal.line; ctx.beginPath(); sparkle(ctx, cxp - u * 15, cyp + u * 6, u * 2.2); ctx.fill();
    }

     
    var vg = ctx.createRadialGradient(w / 2, h * 0.48, Math.min(w, h) * 0.35, w / 2, h * 0.5, Math.hypot(w, h) * 0.62);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, pal.vig);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  root.JawnaInspireArt = { photos: PHOTOS, hash: hash, rng: rng, plan: plan, draw: draw, textZone: textZone, palettes: PALETTES, motifs: MOTIFS, roundRect: roundRect, starPath: starPath };
})(typeof window !== 'undefined' ? window : globalThis);
