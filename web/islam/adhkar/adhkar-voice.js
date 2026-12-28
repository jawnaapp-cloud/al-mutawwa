

(function (root) {
  'use strict';

   
   
  function cleanText(t) {
    return String(t || '').replace(/\(\(|\)\)/g, ' ').replace(/\[[^\]]*\]/g, ' ').replace(/\([^()]*\)/g, ' ').replace(/[﴿﴾«»()۝0-9٠-٩]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  

  function Counter(F, text) {
    this.F = F; this.exp = F.normalize(cleanText(text)); var n = this.n = this.exp.length;
    this.need = Math.ceil(n * 0.85);        
    this.look = n <= 4 ? 1 : Math.min(6, 2 + Math.floor(n / 10));          
    this.tol = Math.floor(n * 0.15);                                
    this.Td = -1; this.cT = -1; this.hist = []; this.i = 0; this.hit = 0; this.lastHit = -1;
  }
  Counter.prototype.skipTo = function (t) { this.Td = Math.max(this.Td, t); this.cT = Math.max(this.cT, t); this.hist = []; this.i = 0; this.hit = 0; this.lastHit = -1; };
  Counter.prototype.shift = function (s) { this.Td -= s; this.cT -= s; if (this.lastHit >= 0) this.lastHit -= s; this.hist.forEach(function (w) { w.t0 -= s; w.t1 -= s; }); };
  Counter.prototype.ok = function (h, j, two) {
    var e = two ? (this.exp[j + 1] != null ? this.exp[j] + this.exp[j + 1] : null) : this.exp[j];
    if (e == null) return 0;
    if (e.length <= 2 || h.length <= 2) return h === e ? 1 : 0;            
    var s = this.F.sim(h, e);
    return s >= 0.6 ? s : 0;
  };
   
  Counter.prototype.align = function (seq) {
    var n = this.n, F = this.F, i = 0, hit = 0, lastT = -1, pend = [], self = this, matched = [];
    var strong = function (a, b) { return b != null && (a.length > 2 || b.length > 2) && (a.length > 2 && b.length > 2 ? F.sim(a, b) >= 0.7 : a === b); };
    for (var k = 0; k < seq.length; k++) {
      var w = seq[k], h = w.w; if (!h) continue;
      var lo = i, hi = Math.min(n - 1, i + (i === 0 ? 1 : this.look)), best = -1, bs = 0, adv = 1;
      for (var j = lo; j <= hi; j++) {
        var s1 = this.ok(h, j, false) - 0.04 * (j - lo), s2 = this.ok(h, j, true) - 0.04 * (j - lo);
        if (s1 > bs) { bs = s1; best = j; adv = 1; }
        if (s2 > bs + 0.05) { bs = s2; best = j; adv = 2; }
      }
      if (best >= 0) {
        for(var z=0;z<adv;z++)matched.push(best+z);
        hit += adv; i = best + adv; lastT = w.t1; pend = [];
        if (i >= n) { if (hit >= this.need) return { done: 1, endT: w.t1 }; i = 0; hit = 0; }
        continue;
      }
      pend.push(h); if (pend.length > 2) pend.shift();
      if (pend.length < 2) continue;
       
      if (i > 0 && n >= 2 && strong(pend[0], this.exp[0]) && strong(pend[1], this.exp[1])) {
        if (i >= n - this.tol && hit >= this.need) return { done: 1, endT: lastT };
        matched = [0,1]; i = 2; hit = 2; lastT = w.t1; pend = [];
        if (i >= n) return { done: 1, endT: w.t1 };
        continue;
      }
       
      for (var a = i; a <= Math.min(n - 2, i + 12); a++) {
        if (strong(pend[0], this.exp[a]) && strong(pend[1], this.exp[a + 1]) && (i > 0 || a <= 2)) {
          matched.push(a,a+1); hit += 2; i = a + 2; lastT = w.t1; pend = [];
          if (i >= n) { if (hit >= self.need) return { done: 1, endT: w.t1 }; i = 0; hit = 0; }
          break;
        }
      }
    }
    return { i: i, hit: hit, lastT: lastT, matched:matched };
  };
  Counter.prototype.feed = function (words, now, from) {
    var done = 0, EDGE = 0.12, COMMIT = 1.2, k, w, self = this;
     
    words=words.map(function(x){var n=self.F.normalize(x.w).join('');return {w:n,t0:x.t0,t1:x.t1};});
    if (from == null) from = now - 4;
    for (k = 0; k < words.length; k++) { w = words[k]; if (w.t0 > this.cT + 1e-3 && (from <= 0 || w.t0 > from + 0.05) && w.t1 < now - COMMIT) { this.hist.push({ w: w.w, t0: w.t0, t1: w.t1 }); this.cT = w.t1; } }
    var tent = words.filter(function (x) { return x.t0 > self.cT + 1e-3 && x.t1 <= now - EDGE; });
    for (var guard = 0; guard < 50; guard++) {
      var Td = this.Td, seq = this.hist.concat(tent).filter(function (x) { return x.t0 > Td + 1e-3; });
      var r = this.align(seq);
      if (r.done) { done++; this.Td = r.endT; continue; }
      if (r.i > 0 && r.i >= this.n - this.tol && r.hit >= this.need && now - r.lastT > 1.3) { done++; this.Td = r.lastT; continue; }    
      if (r.i > 0 && now - r.lastT > 12) { this.Td = r.lastT; r = { i: 0, hit: 0, lastT: -1 }; }                                    
      this.i = r.i; this.hit = r.hit; this.lastHit = r.lastT; this.matched=r.matched||[];
      break;
    }
    var T = this.Td; this.hist = this.hist.filter(function (x) { return x.t0 > T; });
    return done;
  };
  Counter.prototype.progress = function () { return this.n ? this.hit / this.n : 0; };

  var core = { Counter: Counter, cleanText: cleanText };
  if (typeof module !== 'undefined' && module.exports) { module.exports = core; return; }
  root.JawnaDhikrVoice = core;
  if (typeof document === 'undefined' || root.__fawzAdhkar5) return;
  root.__fawzAdhkar5 = 1;

   
  var UI = root.JawnaUI, d = document, de = d.documentElement;
  function $(id) { return d.getElementById(id); }
  function el(tag, cls, text) { var e = d.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function en() { return /^en/i.test(de.lang || ''); }
  function L(a, b) { return en() ? b : a; }
  var DIG = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return en() ? String(n) : String(n).replace(/\d/g, function (x) { return DIG[x]; }); }
  function ic(name, cls) { return UI && UI.icon ? UI.icon(name, cls) : ''; }
  function toast(t, icon) { try { if (UI && UI.toast) UI.toast(t, icon ? { icon: icon } : undefined); } catch (_) {} }
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (_) {} }

  var css = ".zv-bar{position:fixed;left:12px;right:12px;top:var(--zv-t,70px);z-index:70;display:flex;align-items:center;gap:6px;max-width:520px;margin:0 auto;padding:6px;border-radius:var(--j-r-pill,999px);background:var(--j-material-thick,rgba(249,249,249,.92));-webkit-backdrop-filter:var(--j-material-filter);backdrop-filter:var(--j-material-filter);box-shadow:var(--j-shadow-3);color:var(--j-label,#000)}.zv-bar[hidden]{display:none}.zv-bar .j-icon-btn{width:40px;height:40px}.zv-bar__t{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;padding-inline:4px;font-size:var(--j-fs-footnote,13px);line-height:1.25}.zv-bar__t b{font-weight:700;overflow-wrap:anywhere}.zv-bar__t small{color:var(--j-label-2,#666);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}.zv-bar__p{height:3px;margin-top:3px;border-radius:2px;background:var(--j-fill,rgba(120,120,128,.2));overflow:hidden}.zv-bar__p i{display:block;height:100%;width:0;background:var(--j-tint);transition:width .2s}.zv-dot{flex:none;width:40px;height:40px;display:grid;place-items:center;border-radius:50%;background:var(--j-tint-soft);color:var(--j-tint)}.zv-dot .ji{transform:scale(var(--zv-l,1));transition:transform .12s}.zv-bar.is-load .zv-dot{animation:zv-pulse 1.2s ease-in-out infinite}@keyframes zv-pulse{50%{opacity:.45}}#ad-mic[aria-pressed=\"true\"],#ad-play[aria-pressed=\"true\"]{background:var(--j-tint);color:var(--j-on-tint)}.z.zv-cur{box-shadow:0 0 0 2px var(--j-tint)}.z-act.z-play[aria-pressed=\"true\"]{color:var(--j-tint)}";
  css += ".zv-spoken{background:var(--j-tint-soft,#cde8ce);color:var(--j-tint,#075d38);border-radius:4px}.zv-debug{display:block;font:11px ui-monospace;white-space:normal;overflow-wrap:anywhere;direction:ltr}";
  var st = el('style'); st.id = 'fawz-adhkar5-css'; st.textContent = css; d.head.appendChild(st);

   
  function view() { if ($('v-tasbih') && !$('v-tasbih').hidden) return 'tasbih'; if ($('v-cat') && !$('v-cat').hidden && d.querySelector('#cat-body .z .tap')) return 'cards'; return ''; }
  function akpOn() { return de.classList.contains('akp-on') && !!d.querySelector('#cat-body .akp'); }
  function cards() { return Array.prototype.slice.call(d.querySelectorAll('#cat-body .z')).filter(function (c) { return c.querySelector('.tap'); }); }
  function isDone(c) { return c.classList.contains('done'); }
  function viewCard() {
    if (akpOn()) { var pg = d.querySelector('#cat-body .akp-pg[aria-hidden="false"]'); return pg && pg.querySelector('.z'); }
    var best = null, area = 0, top = 70, bot = innerHeight - 70;
    cards().forEach(function (c) { var r = c.getBoundingClientRect(), h = Math.min(bot, r.bottom) - Math.max(top, r.top); if (h > area) { area = h; best = c; } });
    return best;
  }
  function showCard(c) {
    if (!c || !c.isConnected) return;
    if (akpOn()) {
      var track = d.querySelector('#cat-body .akp'), pg = c.closest('.akp-pg'), pages = Array.prototype.slice.call(track.querySelectorAll('.akp-pg')), i = pages.indexOf(pg);
      if (i < 0 || pg.getAttribute('aria-hidden') === 'false') return;
      var dir = getComputedStyle(track).direction === 'rtl' ? -1 : 1;
      track.scrollTo({ left: dir * i * track.clientWidth, behavior: matchMedia("(width < 0px)").matches ? 'auto' : 'smooth' });
      return;
    }
    var r = c.getBoundingClientRect(); if (r.top > 60 && r.bottom < innerHeight - 60) return;
    c.scrollIntoView({ block: 'center', behavior: matchMedia("(width < 0px)").matches ? 'auto' : 'smooth' });
  }
  function cardNo(c) { var l = cards(); return ar(l.indexOf(c) + 1) + ' / ' + ar(l.length); }
  function leftOf(c) { var n = c.querySelector('.tap .n'); return n ? n.textContent : ''; }

   
  var AUD_BASE = '/islam/adhkar/audio/';
  var SPLIT = { 2: 1, 3: 1, 5: 1, 6: 1, 14: 1, 15: 1 };    
  function audioFor(c) {
    var key = c && c.getAttribute('data-k') || '', reader = root.JawnaAdhkarReaders, chosen = reader && reader.clip(key);
    if (chosen) return chosen;
    if (reader && reader.current() && reader.current() !== 'default') return '';
    var m = /^c0([me]?):(\d+)$/.exec(key); if (!m) return '';
    var zi = +m[2], w = m[1]; if (zi > 23) return '';
    if (!SPLIT[zi]) return AUD_BASE + 'h' + (75 + zi) + '.mp3?v=1';
    if (w === 'e') return zi === 3 ? AUD_BASE + 'h78e.mp3?v=1' : '';
    return AUD_BASE + 'h' + (75 + zi) + 'm.mp3?v=1';
  }
  var P = { au: null, card: null, all: false, playing: false, tries: 0 };
  function au() {
    if (P.au) return P.au;
    var a = P.au = new Audio(); a.preload = 'auto'; a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny');
    a.addEventListener('ended', onEnded);
    a.addEventListener('playing', function () { P.playing = true; P.tries = 0; paint(); });
    a.addEventListener('pause', function () { if (!a.ended) { P.playing = false; paint(); } });
    a.addEventListener('error', function () {
      if (!P.card) return;
      if (P.tries++ < 2) { setTimeout(function () { if (P.card) { a.load(); a.play().catch(function () {}); } }, 800); return; }
      toast(L('تعذّر تشغيل الصوت. تحقق من الاتصال.', 'Could not play the audio. Check the connection.'), 'warning'); stopPlay();
    });
    return a;
  }
  function playCard(c, all) {
    var reader = root.JawnaAdhkarReaders;
    if (reader && !reader.current()) {
      var key = c.getAttribute('data-k');
      reader.choose(function () { var fresh = cards().filter(function (x) { return x.getAttribute('data-k') === key; })[0]; if (fresh) playCard(fresh, all); }, bPlay);
      return true;
    }
    var src = audioFor(c); if (!src) return false;
    stopMic();
    var a = au();
    if(root.FawzAudioFocus)root.FawzAudioFocus.acquire(a,stopPlay);
    if (P.card && P.card !== c) P.card.classList.remove('zv-cur');
    P.card = c; P.all = !!all; P.tries = 0; c.classList.add('zv-cur');
    if (a.getAttribute('src') !== src) a.src = src; else a.currentTime = 0;
    var pr = a.play(); if (pr && pr.catch) pr.catch(function (e) { if (e && e.name === 'NotAllowedError') { P.playing = false; paint(); } });
    if (all) showCard(c);
    meta(c); keepAwake(true); paint(); return true;
  }
  function onEnded() {
    var c = P.card; P.playing = false;
    if (!c || !c.isConnected) { stopPlay(); return; }
    if (!P.all) { stopPlay(); return; }
    if (!isDone(c)) { var t = c.querySelector('.tap'); if (t) t.click(); }    
    if (!isDone(c)) { playCard(c, true); return; }
    var nx = nextAudio(c);
    if (!nx) { stopPlay(); toast(L('انتهى التشغيل', 'Finished playing'), 'check'); return; }
    setTimeout(function () { if (P.card === c && P.all) playCard(nx, true); }, 700);    
  }
  function nextAudio(c) {
    var list = cards(), i = list.indexOf(c);
    for (var k = i + 1; k < list.length; k++) if (!isDone(list[k]) && audioFor(list[k])) return list[k];
    return null;
  }
  function stopPlay() {
    if (P.au) { try { P.au.pause(); } catch (_) {} }
    if (P.card) P.card.classList.remove('zv-cur');
    P.card = null; P.all = false; P.playing = false;
    if (!M.on) keepAwake(false);
    paint();
  }
  function togglePause() { var a = P.au; if (!a || !P.card) return; if (a.paused) a.play().catch(function () {}); else a.pause(); }
  function skipNext() { var c = P.card; if (!c) return; var nx = nextAudio(c); if (nx) playCard(nx, true); else stopPlay(); }
  function playAll() {
    var reader = root.JawnaAdhkarReaders;
    if (reader && !reader.current()) { reader.choose(playAll, bPlay); return; }
    if (P.card && P.all) { stopPlay(); return; }
    var c = viewCard(), ok = function (x) { return !!audioFor(x); };
    var start = c && !isDone(c) && ok(c) ? c : (function () { var l = cards(), i = Math.max(0, l.indexOf(c)); for (var k = 0; k < l.length; k++) { var x = l[(i + k) % l.length]; if (!isDone(x) && ok(x)) return x; } return null; })();
    if (!start) { toast(cards().some(ok) ? L('أتممت هذه الأذكار اليوم', 'All done for today') : L('لا يوجد صوت لهذه القائمة', 'No audio for this list'), 'check'); return; }
    playCard(start, true);
  }
  function meta(c) {
    try {
      if (!('mediaSession' in navigator) || !root.MediaMetadata) return;
      var t = (c.querySelector('.zx') || {}).textContent || '';
      navigator.mediaSession.metadata = new MediaMetadata({ title: t.replace(/\s+/g, ' ').slice(0, 60), artist: ($('nav-title') || {}).textContent || '', album: (function () { try { var J = root.JawnaSettings, l = J && J.lang && J.lang(); return !l || l === 'ar' ? 'المطوع' : 'Al Mutawwa'; } catch (e) { return 'المطوع'; } })(), artwork: root.FawzReciterArt ? root.FawzReciterArt('') : []   });  
      navigator.mediaSession.setActionHandler('pause', function () { P.au && P.au.pause(); });
      navigator.mediaSession.setActionHandler('play', function () { P.au && P.au.play().catch(function () {}); });
      navigator.mediaSession.setActionHandler('nexttrack', skipNext);
    } catch (_) {}
  }

   
  function listenSheet() {
    var body=el('div'); body.setAttribute('data-no-i18n',''); var sh;
    function row(title,fn){var b=el('button','j-row');b.type='button';b.textContent=title;b.addEventListener('click',function(){sh.close();fn();});body.appendChild(b);}
    row(P.playing?L('إيقاف مؤقت','Pause'):L('تشغيل الأذكار','Play adhkar'),function(){if(P.card)togglePause();else playAll();});
    if(P.card)row(L('إيقاف','Stop'),stopPlay);
    row(L('القارئ: ','Reciter: ')+(root.JawnaAdhkarReaders?root.JawnaAdhkarReaders.name():''),function(){setTimeout(function(){if(root.JawnaAdhkarReaders)root.JawnaAdhkarReaders.open(bPlay);},root.FawzQuick&&FawzQuick.on()?0:450);});
    sh=UI.sheet({title:L('الاستماع','Listen'),body:body,detents:['fit']});
  }

   
  var M = { on: false, loading: false, ctx: null, stream: null, node: null, src: null, sink: null, rs: null, fr: null, ctr: null, card: null, phrase: '', timer: null, busy: false, sent: 0, epoch: 0, level: 0, heardAt: 0, count: 0 };
  var ENGINE = null;
  function loadScript(src) { return new Promise(function (res, rej) { var s = d.createElement('script'); s.src = src; s.async = true; s.onload = res; s.onerror = rej; d.head.appendChild(s); }); }
  function engine() {
    if (ENGINE) return ENGINE;
    ENGINE = (root.JawnaTasmeeStream ? Promise.resolve() : fetch('/islam/tasmee/', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; }).then(function (html) {
      function url(name) { var m = new RegExp('/islam/tasmee/' + name + '\\?v=[0-9a-f]+').exec(html); return m ? m[0] : '/islam/tasmee/' + name; }
      return (root.JawnaTasmeeFast ? Promise.resolve() : loadScript(url('tasmee-fast.js'))).then(function () { return root.JawnaTasmeeStream ? null : loadScript(url('tasmee-stream.js')); });
    })).then(function () { return root.JawnaTasmeeStream && root.JawnaTasmeeFast ? root.JawnaTasmeeStream.init() : false; })
      .then(function (ok) { if (!ok) ENGINE = null; return !!ok; }, function () { ENGINE = null; return false; });
    return ENGINE;
  }
  function plugin() {
    var C = root.Capacitor;
    try { if (!C || !C.isNativePlatform || !C.isNativePlatform() || !C.isPluginAvailable || !C.isPluginAvailable('FawzCtc')) return null; var Ps = C.Plugins || {}; return Ps.FawzCtc || (typeof C.registerPlugin === 'function' ? C.registerPlugin('FawzCtc') : null); } catch (_) { return null; }
  }
  function b64(f32) { var u = new Uint8Array(f32.buffer, f32.byteOffset, f32.byteLength), s = '', CH = 0x8000; for (var i = 0; i < u.length; i += CH) s += String.fromCharCode.apply(null, u.subarray(i, i + CH)); return btoa(s); }
  function Resampler(inRate) { this.ratio = inRate / 16000; this.buf = new Float32Array(0); this.pos = 0; }
  Resampler.prototype.push = function (input) {
    var b = new Float32Array(this.buf.length + input.length); b.set(this.buf); b.set(input, this.buf.length);
    var r = this.ratio, n = Math.max(0, Math.floor((b.length - this.pos) / r)), out = new Float32Array(n), p = this.pos;
    for (var k = 0; k < n; k++) { var s0 = Math.floor(p), s1 = Math.max(s0 + 1, Math.floor(p + r)), sum = 0; for (var i = s0; i < s1; i++) sum += b[i]; out[k] = sum / (s1 - s0); p += r; }
    var drop = Math.floor(p); this.buf = b.slice(drop); this.pos = p - drop; return out;
  };
  var wake = null;
  function keepAwake(on) {
    try {
      if (on && !wake && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { if (!(M.on || P.card)) { l.release(); return; } wake = l; l.addEventListener('release', function () { wake = null; }); }, function () {});
      else if (!on && wake) { wake.release(); wake = null; }
    } catch (_) {}
  }
  d.addEventListener('visibilitychange', function () {
    if (d.visibilityState !== 'visible') return;
    if (M.on || P.card) keepAwake(true);
    if (M.on && M.ctx && M.ctx.state !== 'running') M.ctx.resume().catch(function () {});
  });

  function targetText() {
    if (view() === 'tasbih') { var p = $('t-phrase'); return p ? p.textContent : ''; }
    var c = M.card, x = c && c.querySelector('.zx'); if (!x) return '';
    var k = x.cloneNode(true); Array.prototype.forEach.call(k.querySelectorAll('.zm,.zn,.ayn'), function (n) { n.remove(); });
    return k.textContent;
  }
  var spokenWords=[];
  function clearWords(){
    d.querySelectorAll('[data-zv-word]').forEach(function(s){s.replaceWith(d.createTextNode(s.textContent));});
    if(M.card){var x=M.card.querySelector('.zx');if(x)x.normalize();}
    spokenWords=[];
  }
  function prepareWords(){
    var x=view()==='tasbih'?$('t-phrase'):M.card&&M.card.querySelector('.zx');
    if(!x)return;
    var walk=d.createTreeWalker(x,NodeFilter.SHOW_TEXT),nodes=[],n;
    while((n=walk.nextNode()))if(!n.parentElement.closest('.zm,.zn,.ayn'))nodes.push(n);
    nodes.forEach(function(n){var frag=d.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(function(w){
      if(!/\s/.test(w)&&root.JawnaTasmeeFast.normalize(cleanText(w)).length){var s=el('span');s.dataset.zvWord=spokenWords.length;s.textContent=w;spokenWords.push(s);frag.appendChild(s);}
      else frag.appendChild(d.createTextNode(w));
    });n.replaceWith(frag);});
  }
  function highlightWords(){var hit=M.ctr&&M.ctr.matched||[];spokenWords.forEach(function(s,i){s.classList.toggle('zv-spoken',hit.indexOf(i)>=0);});}
  function retarget() {
    var F = root.JawnaTasmeeFast; if (!F) return;
    var t = targetText();
    clearWords();
    M.phrase = t; M.ctr = t ? new Counter(F, t) : null;
    prepareWords();
    if (M.ctr && M.fr) M.ctr.skipTo(M.fr.nf / 100);    
    cards().forEach(function (c) { c.classList.toggle('zv-cur', c === M.card && view() === 'cards'); });
    paint();
  }
  function pickCard(after) {
    var cur = M.card && M.card.isConnected ? M.card : viewCard(); if (!cur) return null;
    if (!after && !isDone(cur)) return cur;
    var l = cards(), i = l.indexOf(cur);
    for (var k = 1; k <= l.length; k++) { var c = l[(i + k) % l.length]; if (!isDone(c)) return c; }
    return null;
  }
  function counted() {
    M.count++; buzz(8); if(UI&&UI.haptic)UI.haptic();
    if (view() === 'tasbih') { var pad = $('t-pad'); if (pad) pad.click(); setTimeout(function () { if (M.on && /✓/.test(($('t-phrase') || {}).textContent || '')) { stopMic(); toast(L('أتممت الأذكار', 'All adhkar done'), 'check'); } }, 900); return; }
    var c = M.card; if (!c || !c.isConnected) { M.card = pickCard(false); retarget(); return; }
    if (!isDone(c)) { var t = c.querySelector('.tap'); if (t) t.click(); }
    if (isDone(c)) {
      var nx = pickCard(true);
      if (!nx) { stopMic(); toast(L('أتممت هذه الأذكار', 'All done'), 'check'); return; }
      M.card = nx; retarget();
      setTimeout(function () { if (M.on && M.card === nx) showCard(nx); }, 750);
    } else paint();
  }
  function decode(from, to) {
    var F = root.JawnaTasmeeFast, S = root.JawnaTasmeeStream, Pn = S && S.backend() === 'native' ? plugin() : null;
    if (Pn) { var at = Math.min(M.sent, to), frames = M.fr.slice(at, to); return Pn.step({ frames: b64(frames), at: at, from: from }).then(function (r) { M.sent = to; return r.words || []; }); }
    return F.runWasm(M.fr.slice(from, to).slice(), to - from, from);
  }
  function step() {
    if (!M.on || M.busy || !M.fr) return;
    var to = M.fr.nf; if (to < 30) return;
    var from = Math.max(0, to - 400), ep = M.epoch; M.busy = true;
    decode(from, to).then(function (ws) {
      M.busy = false; if (!M.on || ep !== M.epoch || !M.ctr) return;
      M.error = '';
      var words = ws.map(function (x) { return { w: x.w, t0: x.f0 / 100, t1: x.f1 / 100 }; });
      if (words.length) M.heardAt = Date.now();
      var n = M.ctr.feed(words, to / 100, from / 100);
      for (var k = 0; k < n && M.on; k++) counted();
      highlightWords(); paint();
    }, function (e) { M.busy = false; M.error=String(e&&e.message||e); paint(); });
  }
  function push(pcm) {
    if (!M.on || !M.fr) return;
    if (M.fr.nf > 5000) {    
      var dd = M.fr.rebase(600), s = dd / 100; M.epoch++; M.sent = 0; M.busy = false;
      if (M.ctr) M.ctr.shift(s);
      var S = root.JawnaTasmeeStream, Pn = S && S.backend() === 'native' ? plugin() : null; if (Pn) try { Pn.reset(); } catch (_) {}
    }
    M.fr.push(pcm);
    var e = 0; for (var i = 0; i < pcm.length; i++) e += pcm[i] * pcm[i];
    M.level = Math.min(1, Math.sqrt(e / Math.max(1, pcm.length)) * 8);
  }
  function startMic() {
    if (M.on || M.loading) return;
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !AC) { toast(L('الميكروفون غير متاح هنا', 'The microphone is not available here'), 'warning'); return; }
    stopPlay();
    if (view() === 'cards') { M.card = pickCard(false); if (!M.card) { toast(L('أتممت هذه الأذكار اليوم', 'All done for today'), 'check'); return; } }
    M.loading = true; M.count = 0; paint();
    try { M.ctx = M.ctx || new AC(); if (M.ctx.state !== 'running') M.ctx.resume().catch(function () {}); } catch (_) {}    
    var gum = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
    Promise.all([gum, engine()]).then(function (r) {
      var stream = r[0], ok = r[1];
      if (!M.loading) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }    
      if (!ok) { stream.getTracks().forEach(function (t) { t.stop(); }); M.loading = false; paint(); toast(L('العدّ بالصوت غير متاح على هذا الجهاز', 'Voice counting is not available on this device'), 'warning'); return; }
      var ctx = M.ctx; M.stream = stream;
      M.rs = new Resampler(ctx.sampleRate); M.fr = new root.JawnaTasmeeFast.Frames(90); M.sent = 0; M.epoch++; M.busy = false;
      M.src = ctx.createMediaStreamSource(stream); M.sink = ctx.createGain(); M.sink.gain.value = 0; M.sink.connect(ctx.destination);
      var onBlock = function (f) { if (M.on) push(M.rs.push(f)); };
      var viaProcessor = function () { var sp = ctx.createScriptProcessor(4096, 1, 1); sp.onaudioprocess = function (e) { onBlock(new Float32Array(e.inputBuffer.getChannelData(0))); }; M.src.connect(sp); sp.connect(M.sink); M.node = sp; };
      var started = ctx.audioWorklet && root.AudioWorkletNode
        ? ctx.audioWorklet.addModule('/islam/tasmee/asr-worklet.js?v=419faa2d9a11').then(function () { var n = new AudioWorkletNode(ctx, 'jawna-capture', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1 }); n.port.onmessage = function (e) { onBlock(e.data); }; M.src.connect(n); n.connect(M.sink); M.node = n; }).catch(viaProcessor)
        : Promise.resolve(viaProcessor());
      return started.then(function () {
        if (!M.loading) { stopMic(); return; }
        M.loading = false; M.on = true; retarget(); keepAwake(true);
        if (ctx.state !== 'running') ctx.resume().catch(function () {});
        clearInterval(M.timer); M.timer = setInterval(step, 120);
        paint();
      });
    }).catch(function (e) {
      M.loading = false; stopMic();
      toast(e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? L('اسمح للتطبيق باستخدام الميكروفون من الإعدادات', 'Allow the microphone in Settings') : L('تعذّر تشغيل الميكروفون', 'Could not start the microphone'), 'warning');
    });
  }
  function stopMic() {
    var was = M.on || M.loading;
    M.on = false; M.loading = false; clearInterval(M.timer); M.timer = null; M.epoch++;
    try { if (M.node) { M.node.disconnect(); if (M.node.port) M.node.port.onmessage = null; else M.node.onaudioprocess = null; } } catch (_) {}
    try { if (M.src) M.src.disconnect(); if (M.sink) M.sink.disconnect(); } catch (_) {}
    if (M.stream) M.stream.getTracks().forEach(function (t) { try { t.stop(); } catch (_) {} });
    M.node = M.src = M.sink = M.stream = null; M.fr = null; M.ctr = null;
    try { var S = root.JawnaTasmeeStream, Pn = S && S.backend() === 'native' ? plugin() : null; if (Pn) Pn.reset(); } catch (_) {}
    if (M.card) M.card.classList.remove('zv-cur'); M.card = null; clearWords();
    if (!P.card) keepAwake(false);
    if (was) paint();
  }

   
  var bMic, bPlay, bar, barT, barS, barP, barDot, barA, barB, barX;
  function build() {
    var trail = d.querySelector('#nav .j-nav__trail'); if (!trail || $('ad-mic')) return;
    bPlay = el('button', 'j-icon-btn'); bPlay.id = 'ad-play'; bPlay.type = 'button'; bPlay.hidden = true; bPlay.innerHTML = ic('headphones');
    bPlay.setAttribute('aria-label', L('الاستماع', 'Listen')); bPlay.setAttribute('aria-haspopup','dialog'); bPlay.setAttribute('aria-pressed', 'false');
    bPlay.addEventListener('click', function () { if (UI && UI.haptic) UI.haptic(); listenSheet(); });
    bMic = el('button', 'j-icon-btn'); bMic.id = 'ad-mic'; bMic.type = 'button'; bMic.hidden = true; bMic.innerHTML = ic('mic');
    bMic.setAttribute('aria-label', L('العدّ بالصوت', 'Count by voice')); bMic.setAttribute('aria-pressed', 'false');
    bMic.addEventListener('click', function () { if (UI && UI.haptic) UI.haptic(); if (M.on || M.loading) stopMic(); else startMic(); });
    trail.insertBefore(bMic, trail.firstChild); trail.insertBefore(bPlay, trail.firstChild);
    bar = el('div', 'zv-bar'); bar.id = 'zv-bar'; bar.hidden = true; bar.setAttribute('role', 'status'); bar.setAttribute('aria-live', 'polite');
    barDot = el('span', 'zv-dot'); barDot.setAttribute('aria-hidden', 'true');
    var tx = el('span', 'zv-bar__t'); barT = el('b'); barS = el('small'); barP = el('span', 'zv-bar__p'); barP.appendChild(el('i')); tx.appendChild(barT); tx.appendChild(barS); tx.appendChild(barP);
    barA = el('button', 'j-icon-btn'); barA.type = 'button'; barA.addEventListener('click', function () { togglePause(); });
    barB = el('button', 'j-icon-btn'); barB.type = 'button'; barB.innerHTML = ic('chevron-left', 'ji-dir'); barB.setAttribute('aria-label', L('الذكر التالي', 'Next dhikr')); barB.addEventListener('click', skipNext);
    barX = el('button', 'j-icon-btn'); barX.type = 'button'; barX.innerHTML = ic('xmark'); barX.setAttribute('aria-label', L('إيقاف', 'Stop')); barX.addEventListener('click', function () { stopMic(); stopPlay(); });
    bar.appendChild(barDot); bar.appendChild(tx); bar.appendChild(barA); bar.appendChild(barB); bar.appendChild(barX);
    d.body.appendChild(bar);
     
    ['pointerdown', 'pointerup', 'click'].forEach(function (ev) { bar.addEventListener(ev, function (e) { e.stopPropagation(); }); });
  }
  var debug;
  function debugLine(){
    if(!bar)return;
    var on=false; try{on=root.localStorage.getItem('fawzVoiceDebug')==='1';}catch(_){}
    if(!on)return;
    if(!debug){debug=el('small','zv-debug');bar.querySelector('.zv-bar__t').appendChild(debug);}
    var stream=root.JawnaTasmeeStream,info=stream&&stream.stats?stream.stats():{};
    debug.textContent=(info.backend==='native'?'FawzCtc / on-device':info.backend==='wasm'?'CTC / WASM':'ASR preparing')+' · '+(info.model||'quran-asr-tiny')+' · mic '+Math.round((M.level||0)*100)+'% · '+(M.ctr?M.ctr.hit+'/'+M.ctr.n:'0')+(M.error||info.error?' · '+(M.error||info.error):'');
  }
  var lvlT = null;
  function paint() {
    if (!bMic) return;
    var v = view(), playing = !!P.card;
    bPlay.hidden = v !== 'cards' || !cards().some(function (c) { return !!audioFor(c); });
    bMic.hidden = !v;
    bMic.setAttribute('aria-pressed', String(M.on || M.loading)); bPlay.setAttribute('aria-pressed', String(playing && P.all));
    var show = M.on || M.loading || playing; bar.hidden = !show; bar.classList.toggle('is-load', M.loading);
    if (!show) return;
    var nv = $('nav'), nr = nv && nv.getBoundingClientRect();    
    var ti = v === 'tasbih' && $('t-items'), tr = ti && ti.getBoundingClientRect();
    bar.style.setProperty('--zv-t', Math.max(8, Math.round(tr && tr.height ? tr.bottom + 6 : nr ? nr.bottom + 6 : 70)) + 'px');
    if (M.on || M.loading) {
      barDot.innerHTML = ic('mic'); barA.hidden = true; barB.hidden = true;
      barT.textContent = M.loading ? L('جارٍ تجهيز العدّ بالصوت…', 'Getting voice counting ready…') : L('يستمع… اقرأ الذكر', 'Listening… say the dhikr');
      var p = M.ctr ? M.ctr.progress() : 0;
      barS.textContent = M.loading ? L('قد يستغرق التحميل الأول دقيقة', 'The first load can take a minute') : v === 'tasbih' ? (($('t-count') || {}).textContent || '') + ' ' + (($('t-of') || {}).textContent || '') : M.card ? L('الذكر ', 'Dhikr ') + cardNo(M.card) + ' · ' + L('المتبقي ', 'left ') + leftOf(M.card) : '';
      barP.firstChild.style.width = (p * 100).toFixed(0) + '%';
      if (M.error && M.on) barS.textContent = L('تعذّر التعرّف على الصوت. أوقفه ثم أعد المحاولة.', 'Voice counting hit a problem. Stop it and try again.');
      debugLine();
      if (!lvlT && M.on) lvlT = setInterval(function () { if (!M.on) { clearInterval(lvlT); lvlT = null; barDot.style.removeProperty('--zv-l'); return; } barDot.style.setProperty('--zv-l', (1 + M.level * 0.6).toFixed(2)); }, 120);
    } else {
      if(debug)debug.textContent='';
      barDot.innerHTML = ic('headphones'); barA.hidden = false; barB.hidden = !P.all;
      var want = P.playing ? 'pause' : 'play'; if (barA._i !== want) { barA._i = want; barA.innerHTML = ic(want); }
      barA.setAttribute('aria-label', P.playing ? L('إيقاف مؤقت', 'Pause') : L('تشغيل', 'Play'));
      barT.textContent = P.all ? L('تشغيل الأذكار', 'Playing the adhkar') : L('استماع', 'Listening');
      barS.textContent = P.card ? L('الذكر ', 'Dhikr ') + cardNo(P.card) + ' · ' + L('المتبقي ', 'left ') + leftOf(P.card) : '';
      var a = P.au; barP.firstChild.style.width = a && a.duration ? (a.currentTime / a.duration * 100).toFixed(0) + '%' : '0%';
    }
  }
  setInterval(function () { if (P.card && P.playing) paint(); }, 500);

   
  function sync() {
    build();
    var v = view();
    if (!v) { stopMic(); stopPlay(); }
    if (P.card && !P.card.isConnected) stopPlay();
    if (M.on && v === 'cards' && (!M.card || !M.card.isConnected)) { M.card = pickCard(false); if (!M.card) stopMic(); else retarget(); }
    if (M.on && v === 'tasbih' && (($('t-phrase') || {}).textContent || '') !== M.phrase) retarget();
    paint();
  }
  var mo = new MutationObserver(function () { clearTimeout(mo.t); mo.t = setTimeout(sync, 40); });
  function watch() {
    ['v-cat', 'v-tasbih', 'v-home'].forEach(function (id) { var n = $(id); if (n) mo.observe(n, { attributes: true, attributeFilter: ['hidden'] }); });
    if ($('cat-body')) mo.observe($('cat-body'), { childList: true, subtree: true });
    if ($('t-phrase')) mo.observe($('t-phrase'), { childList: true, characterData: true, subtree: true });
    sync();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', watch); else watch();
  addEventListener('pagehide', function () { stopMic(); });
  d.addEventListener('adhkarvoicechange', function () { stopPlay(); paint(); });
  root.JawnaDhikrVoice.audio = function () { return P.au; };    
  root.JawnaDhikrVoice.audioFor = audioFor;
  root.JawnaDhikrVoice.state = function () { return { mic: M.on, loading: M.loading, count: M.count, phrase: M.phrase, card: M.card && M.card.getAttribute('data-k'), play: P.card && P.card.getAttribute('data-k'), all: P.all, i: M.ctr && M.ctr.i, n: M.ctr && M.ctr.n }; };
})(typeof window !== 'undefined' ? window : this);
