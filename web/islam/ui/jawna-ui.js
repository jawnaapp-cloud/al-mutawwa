 
(function(w){
  if(w.FawzAudioFocus)return;
  var owner=null,stop=null;
  var focus=w.FawzAudioFocus={
    acquire:function(next,cleanup){if(owner===next)return;var old=stop;owner=null;stop=null;if(old)old();owner=next;stop=cleanup;},
    release:function(current){if(owner===current){owner=null;stop=null;}},
    stop:function(){var f=stop;owner=null;stop=null;if(f)f();document.querySelectorAll('audio,video').forEach(function(a){a.pause();});}
  };
  var play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){var a=this;focus.acquire(a,function(){a.pause();});return play.apply(a,arguments);};
  w.addEventListener('pagehide',focus.stop);
})(window);
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
(function (root) {
  'use strict';
  var doc = root.document;
  var SPRITE = (function () {  
    try { var u = doc.querySelector('link[rel=preload][href*="/islam/ui/icons.svg?v="]'), h = u && u.getAttribute('href'); if (!h) { u = doc.querySelector('use[href*="/islam/ui/icons.svg?v="]'); h = u && u.getAttribute('href'); } if (h) return h.split('#')[0]; } catch (e) {}
    return '/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21';
  })();
  function reduced() { return !!(root.FawzQuick && root.FawzQuick.on()); }
   
  var LOCAL = false;
  (function () {
    try {
      if (doc.getElementById('jawna-sprite')) { LOCAL = true; return; }
      if (!root.fetch || !root.DOMParser) return;
      root.fetch(SPRITE).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
        if (!t || t.indexOf('<symbol') < 0 || doc.getElementById('jawna-sprite')) { if (doc.getElementById('jawna-sprite')) LOCAL = true; return; }
        var src = new root.DOMParser().parseFromString(t, 'image/svg+xml').documentElement;
        if (!src || src.nodeName.toLowerCase() !== 'svg') return;
        var NS = 'http://www.w3.org/2000/svg', box = doc.createElementNS(NS, 'svg');
        box.id = 'jawna-sprite'; box.setAttribute('aria-hidden', 'true'); box.setAttribute('focusable', 'false');
        box.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none');
        Array.prototype.forEach.call(src.querySelectorAll('symbol[id]'), function (sy) { var n = doc.importNode(sy, true); n.id = 'jsp-' + sy.id; box.appendChild(n); });
        if (!box.firstChild) return;
        (doc.body || doc.documentElement).appendChild(box); LOCAL = true;
      }).catch(function () {});
    } catch (e) {}
  })();

  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function icon(name, cls) { return '<svg class="ji' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="' + (LOCAL ? '#jsp-i-' : SPRITE + '#i-') + name + '"/></svg>'; }
  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function haptic() { try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {} }

   
  doc.addEventListener('touchstart', function () {}, { passive: true });

   
  function wireNav(scope) {
    var nav = (scope || doc).querySelector('.j-nav');
    if (!nav || nav._wired) return; nav._wired = true;
     
    if (doc.readyState !== 'complete' && root.requestAnimationFrame && !doc.hidden) root.requestAnimationFrame(function () { navStart(nav); }); else navStart(nav);
  }
  function navStart(nav) {
    var big = doc.querySelector('.j-largetitle-wrap');
    if (!big || big.offsetHeight < 3) {   nav.classList.add('no-large');   var tk = false, und = function () { tk = false; nav.classList.toggle('is-under', (root.scrollY || 0) > 1); }; root.addEventListener('scroll', function () { if (!tk) { tk = true; root.requestAnimationFrame(und); } }, { passive: true }); und(); return; }
    var title = big.querySelector('.j-largetitle');
    var ticking = false;
    function update() {
      ticking = false;
      var navH = nav.getBoundingClientRect().height;
      var r = big.getBoundingClientRect();
      var tr = title ? title.getBoundingClientRect() : r;
      nav.classList.toggle('is-condensed', tr.bottom - 4 < navH);
      nav.classList.toggle('is-under', tr.top < navH - 1);  
       
      var y = root.scrollY || 0;
      if (title && !reduced()) title.style.transform = y < 0 ? 'scale(' + Math.min(1.12, 1 + (-y) / 600) + ')' : '';
    }
    root.addEventListener('scroll', function () { if (!ticking) { ticking = true; root.requestAnimationFrame(update); } }, { passive: true });
    update();
  }

   
  function wireTabbar(scope) {
    var bar = (scope || doc).querySelector('.j-tabbar'); if (!bar) return;
    var path = location.pathname;
    var links = bar.querySelectorAll('a[href]'), best = null, bestLen = 0;
    Array.prototype.forEach.call(links, function (a) {
      var m = a.getAttribute('data-match') || a.getAttribute('href');
      m.split(' ').forEach(function (p) { if (path.indexOf(p) === 0 && p.length > bestLen) { best = a; bestLen = p.length; } });
    });
    if (best && !bar.querySelector('[aria-current="page"]')) best.setAttribute('aria-current', 'page');
  }

   
  function wireSeg(seg) {
    if (seg._wired) return; seg._wired = true;
    seg.setAttribute('role', 'radiogroup');
    var btns = Array.prototype.slice.call(seg.querySelectorAll(':scope > button'));
    seg.style.setProperty('--n', btns.length);
    function sync() {
      var i = btns.findIndex(function (b) { return b.getAttribute('aria-checked') === 'true'; });
      if (i < 0) { i = 0; btns[0] && btns[0].setAttribute('aria-checked', 'true'); }
      seg.style.setProperty('--i', i);
      btns.forEach(function (b, k) { b.tabIndex = k === i ? 0 : -1; });
    }
    function choose(b, focus) {
      if (b.getAttribute('aria-checked') === 'true') return;
      btns.forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); });
      sync(); haptic(); if (focus) b.focus();
      seg.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { value: b.value || b.getAttribute('data-value'), index: btns.indexOf(b) } }));
    }
    btns.forEach(function (b) {
      b.type = 'button'; b.setAttribute('role', 'radio');
      if (!b.hasAttribute('aria-checked')) b.setAttribute('aria-checked', 'false');
      b.addEventListener('click', function () { choose(b); });
      b.addEventListener('keydown', function (e) {
        var rtl = getComputedStyle(seg).direction === 'rtl', k = e.key, i = btns.indexOf(b), n = null;
        if (k === 'ArrowRight') n = rtl ? i - 1 : i + 1; else if (k === 'ArrowLeft') n = rtl ? i + 1 : i - 1;
        if (n == null) return; e.preventDefault(); n = (n + btns.length) % btns.length; choose(btns[n], true);
      });
    });
    seg.jSet = function (value) { var b = btns.find(function (x) { return (x.value || x.getAttribute('data-value')) === String(value); }); if (b) { btns.forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); }); sync(); } };
    sync();
  }

   
  function wireStepper(st) {
    if (st._wired) return; st._wired = true;
    var out = st.querySelector('output'), min = +(st.dataset.min || -Infinity), max = +(st.dataset.max || Infinity), step = +(st.dataset.step || 1);
    var fmt = st.dataset.format === 'signed' ? function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + ar(Math.abs(v)); } : function (v) { return ar(v); };
    function val() { return +(st.dataset.value || 0); }
    function render() { var v = val(); out.textContent = fmt(v); st.querySelectorAll('button').forEach(function (b) { var d = +b.dataset.step; b.disabled = d < 0 ? v <= min : v >= max; }); }
    st.jSet = function (v) { st.dataset.value = v; render(); };
    st.querySelectorAll('button').forEach(function (b) {
      b.type = 'button';
      if (!b.innerHTML.trim()) b.innerHTML = icon(+b.dataset.step < 0 ? 'minus' : 'plus');
      if (!b.hasAttribute('aria-label')) b.setAttribute('aria-label', +b.dataset.step < 0 ? 'إنقاص' : 'زيادة');
      var timer = null;
      function bump() { var v = Math.max(min, Math.min(max, val() + (+b.dataset.step) * step)); if (v === val()) return; st.dataset.value = v; render(); haptic(); st.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { value: v } })); }
      b.addEventListener('click', bump);
       
      b.addEventListener('pointerdown', function () { clearTimeout(timer); timer = setTimeout(function rep() { bump(); timer = setTimeout(rep, 110); }, 450); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, function () { clearTimeout(timer); }); });
    });
    out.setAttribute('aria-live', 'polite');
    render();
  }

   
  function wireSearch(s) {
    if (s._wired) return; s._wired = true;
    var input = s.querySelector('input'), clear = s.querySelector('.j-search__clear');
    if (!input || !clear) return;
    function sync() { clear.hidden = !input.value; }
    input.addEventListener('input', sync);
    clear.addEventListener('click', function () { input.value = ''; sync(); input.dispatchEvent(new Event('input', { bubbles: true })); input.focus(); });
    sync();
  }

   
  var toastEl = null, toastTimer = null;
  function toast(text, opts) {
    opts = opts || {};
    if (!toastEl) { toastEl = el('div', 'j-toast'); toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite'); doc.body.appendChild(toastEl); }
    toastEl.innerHTML = (opts.icon === false ? '' : icon(opts.icon || 'check-circle')) + '<span></span>';
    toastEl.lastChild.textContent = text;
     
    var act = opts.action; toastEl.style.pointerEvents = act ? 'auto' : '';
    if (act && act.label) { var ab = el('button', 'j-toast__act'); ab.type = 'button'; ab.textContent = act.label; ab.style.cssText = 'margin-inline-start:6px;padding:6px 12px;min-height:32px;border:0;border-radius:999px;background:color-mix(in srgb,var(--j-tint) 16%,transparent);color:var(--j-tint);font:inherit;font-weight:700;cursor:pointer;white-space:nowrap;flex:none';
      ab.addEventListener('click', function () { clearTimeout(toastTimer); toastEl.classList.remove('is-on'); toastEl.style.pointerEvents = ''; ab.disabled = true; try { act.fn(); } catch (e) {} });
      toastEl.appendChild(ab); }
    root.requestAnimationFrame(function () { toastEl.classList.add('is-on'); });
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); toastEl.style.pointerEvents = ''; }, opts.ms || (act ? 5000 : 1900));
  }

   
 
  var openSheets = [], sheetOverflow = null;
  function topSheet() { return openSheets[openSheets.length - 1]; }
  function sheetUsable(n) {
    if (!n || !n.isConnected || !n.focus || n.closest('[hidden],[inert]') || n.matches(':disabled')) return false;
    var css = root.getComputedStyle(n);
    return !!n.getClientRects().length && css.visibility !== 'hidden' && css.visibility !== 'collapse';
  }
  function sheetStops(s) {
    return Array.prototype.slice.call(s.querySelectorAll('a[href],area[href],button,input,select,textarea,iframe,object,embed,[contenteditable],[tabindex]')).filter(function (n) {
      if ((n.tabIndex < 0 && !(n.isContentEditable && !n.hasAttribute('tabindex'))) || !sheetUsable(n)) return false;
      if (n.type === 'radio' && n.name) {
        var group = Array.prototype.filter.call(s.querySelectorAll('input[type="radio"]'), function (r) { return r.name === n.name && r.form === n.form && sheetUsable(r); });
        return n === (group.filter(function (r) { return r.checked; })[0] || group[0]);
      }
      return true;
    }).sort(function (a, b) { return (a.tabIndex > 0 ? a.tabIndex : Infinity) - (b.tabIndex > 0 ? b.tabIndex : Infinity); });
  }
  function sheetFocus(n) { if (!sheetUsable(n)) return false; try { n.focus({ preventScroll: true }); } catch (_) {} return doc.activeElement === n; }
  

  function firstStop(s) {
    if (s.querySelector('[tabindex]:not([tabindex="0"]):not([tabindex^="-"])')) return sheetStops(s)[0];
    var all = s.querySelectorAll('a[href],area[href],button,input,select,textarea,iframe,object,embed,[contenteditable],[tabindex]');
    for (var i = 0; i < all.length; i++) {
      var n = all[i];
      if ((n.tabIndex < 0 && !(n.isContentEditable && !n.hasAttribute('tabindex'))) || !sheetUsable(n)) continue;
      if (n.type === 'radio' && n.name) { var st = sheetStops(s); return st[0]; }
      return n;
    }
  }
  function focusSheet(sh) { if (sh && !(sh.el.contains(sh.lastFocus) && sheetFocus(sh.lastFocus))) sheetFocus(firstStop(sh.el) || sh.el); }
  function outsideNativeDialog(n, sh) { var d = n && n.closest && n.closest('dialog[open]'); return !!(d && !sh.el.contains(d)); }
  function restoreSheetFocus(n) {
    if (sheetFocus(n)) return;
    var b = doc.body, old = b.getAttribute('tabindex'); b.setAttribute('tabindex', '-1'); sheetFocus(b);
    if (old === null) b.removeAttribute('tabindex'); else b.setAttribute('tabindex', old);
  }
  doc.addEventListener('keydown', function (e) {
    var sh = topSheet(); if (!sh || e.defaultPrevented || outsideNativeDialog(e.target, sh)) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); sh.api.close(); }
    else if (e.key === 'Tab') {
      var stops = sheetStops(sh.el), i = stops.indexOf(doc.activeElement), next = e.shiftKey ? (i <= 0 ? stops.length - 1 : i - 1) : (i < 0 || i === stops.length - 1 ? 0 : i + 1);
      e.preventDefault(); sheetFocus(stops[next] || sh.el);
    }
  });
  doc.addEventListener('focusin', function (e) {
    var sh = topSheet(); if (!sh || outsideNativeDialog(e.target, sh)) return;
    if (sh.el.contains(e.target)) sh.lastFocus = e.target;
    else focusSheet(sh);
  });
  function sheet(opts) {
    opts = opts || {};
    var detents = opts.detents || ['medium', 'large'];
    var scrim = el('div', 'j-scrim'), s = el('section', 'j-sheet');
    s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true');
    var titleId = 'jsheet-' + Math.random().toString(36).slice(2, 8);
    s.innerHTML = '<div class="j-sheet__grab" aria-hidden="true"></div>' +
      '<header class="j-sheet__head"><span></span><h2 class="j-sheet__title" id="' + titleId + '"></h2>' +
      (opts.done ? '<button class="j-btn j-btn--ghost j-sheet__done" type="button" style="justify-self:end;font-weight:700"></button>' : '<button class="j-icon-btn j-icon-btn--filled j-sheet__x" type="button" aria-label="إغلاق">' + icon('xmark') + '</button>') +
      '</header><div class="j-sheet__body"></div>';
    s.setAttribute('aria-labelledby', titleId);
    s.querySelector('.j-sheet__title').textContent = opts.title || '';
    if (opts.done) s.querySelector('.j-sheet__done').textContent = opts.done;
    var body = s.querySelector('.j-sheet__body');
    if (typeof opts.body === 'string') body.innerHTML = opts.body; else if (opts.body) body.appendChild(opts.body);
    var vh = function () { return root.innerHeight; };
    var heights = { medium: function () { return Math.round(vh() * 0.52); }, large: function () { return vh() - 10; }, fit: null };
    var di = 0;
    function setDetent(i) { di = Math.max(0, Math.min(detents.length - 1, i)); var d = detents[di]; if (d === 'fit') s.style.removeProperty('--sheet-h'), s.style.height = 'auto'; else { s.style.height = ''; s.style.setProperty('--sheet-h', heights[d]() + 'px'); } }
    setDetent(0);
    doc.body.appendChild(scrim); doc.body.appendChild(s);
    var prevFocus = doc.activeElement;
    if (!openSheets.length) { sheetOverflow = { value: doc.documentElement.style.getPropertyValue('overflow'), priority: doc.documentElement.style.getPropertyPriority('overflow') }; doc.documentElement.style.setProperty('overflow', 'hidden', sheetOverflow.priority); }
    root.requestAnimationFrame(function () { root.requestAnimationFrame(function () { if (!closed) { scrim.classList.add('is-on'); s.classList.add('is-on'); } }); });
    var closed = false, focusTimer = null, focusWatch = null, record;
    var hDepth = 0, hPopped = false, onPop = null;  
    function close(result) {
      if (closed) return; closed = true;
      if (onPop) { root.removeEventListener('popstate', onPop); try { if (!hPopped && history.state && history.state.jsheet === hDepth) history.back(); } catch (_) {} }
      scrim.classList.remove('is-on'); s.classList.remove('is-on'); s.style.transform = '';
      clearTimeout(focusTimer); if (focusWatch) focusWatch.disconnect();
      var wasTop = topSheet() === record, at = openSheets.indexOf(record);
      if (at >= 0) openSheets.splice(at, 1);
      openSheets.forEach(function (other) { if (s.contains(other.previous)) other.previous = record.previous; });
      var next = topSheet();
      if (!next && sheetOverflow) { if (sheetOverflow.value) doc.documentElement.style.setProperty('overflow', sheetOverflow.value, sheetOverflow.priority); else doc.documentElement.style.removeProperty('overflow'); sheetOverflow = null; }
      if (next) next.el.setAttribute('aria-modal', 'true');
      if (wasTop && !outsideNativeDialog(doc.activeElement, record)) { if (next) { if (!next.el.contains(record.previous) || !sheetFocus(record.previous)) focusSheet(next); } else restoreSheetFocus(record.previous); }
      s.setAttribute('inert', ''); s.removeAttribute('aria-modal');
      setTimeout(function () { scrim.remove(); s.remove(); }, reduced() ? 0 : 420);

      if (opts.onClose) opts.onClose(result);
    }
    scrim.addEventListener('click', function () { close(); });
    var x = s.querySelector('.j-sheet__x, .j-sheet__done'); x.addEventListener('click', function () { close(); });
     
    var startY = 0, startH = 0, dragging = false, lastY = 0, lastT = 0, vel = 0;
    function down(e) { if (e.target.closest('button')) return; dragging = true; startY = lastY = e.clientY; lastT = e.timeStamp; startH = s.getBoundingClientRect().height; s.classList.add('is-dragging'); try { e.target.setPointerCapture(e.pointerId); } catch (_) {} }
    function move(e) {
      if (!dragging) return; var dy = e.clientY - startY;
      vel = (e.clientY - lastY) / Math.max(1, e.timeStamp - lastT); lastY = e.clientY; lastT = e.timeStamp;
      if (dy > 0) s.style.transform = 'translateY(' + dy + 'px)';
      else { s.style.transform = ''; s.style.setProperty('--sheet-h', Math.min(vh() - 10, startH - dy * (di === detents.length - 1 ? 0.25 : 1)) + 'px'); }
    }
    function up(e) {
      if (!dragging) return; dragging = false; s.classList.remove('is-dragging');
      var dy = e.clientY - startY; s.style.transform = '';
      if (dy > 120 || vel > 0.6) { if (di > 0 && dy < 260 && vel < 1.2) setDetent(di - 1); else close(); }
      else if (dy < -60 || vel < -0.6) setDetent(di + 1);
      else setDetent(di);
    }
    [s.querySelector('.j-sheet__grab'), s.querySelector('.j-sheet__head')].forEach(function (h) { h.addEventListener('pointerdown', down); h.addEventListener('pointermove', move); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up); });
    var api = { el: s, body: body, close: close, setDetent: setDetent };
    var under = topSheet(); if (under) under.el.removeAttribute('aria-modal');
    record = { api: api, el: s, previous: prevFocus, lastFocus: null };
    openSheets.push(record);
     
    if (!opts.noHistory) try { hDepth = ((history.state && history.state.jsheet) || 0) + 1; history.pushState({ jsheet: hDepth }, ''); onPop = function () { var cur = (history.state && history.state.jsheet) || 0; if (cur < hDepth && !closed) { hPopped = true; close(); } }; root.addEventListener('popstate', onPop); } catch (_) { onPop = null; }
    if (root.MutationObserver) { focusWatch = new root.MutationObserver(function () { if (!closed && topSheet() === record && record.lastFocus && !outsideNativeDialog(doc.activeElement, record) && (!s.contains(doc.activeElement) || !sheetUsable(doc.activeElement))) focusSheet(record); }); focusWatch.observe(s, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'disabled', 'inert', 'tabindex', 'class', 'style'] }); }
    s.setAttribute('tabindex', '-1');
    focusTimer = setTimeout(function () {
      if (closed || topSheet() !== record || outsideNativeDialog(doc.activeElement, record)) return;
      if (!s.contains(doc.activeElement) || doc.activeElement === s) { var f = body.querySelector('[autofocus]'); if (!sheetFocus(f)) sheetFocus(s); }
    }, 60);
    return api;
  }


   
  function pick(opts) {
    return new Promise(function (resolve) {
      var ul = el('ul', 'j-list'); ul.setAttribute('role', 'listbox');
      var chosen;
      (opts.options || []).forEach(function (o) {
        var li = el('li'), b = el('button', 'j-row');
        b.type = 'button'; b.setAttribute('role', 'option'); b.setAttribute('aria-selected', String(String(o.value) === String(opts.value)));
        b.innerHTML = '<span class="j-row__body"><span class="j-row__title"></span>' + (o.sub ? '<span class="j-row__sub"></span>' : '') + '</span>' + icon('check', 'j-row__check');
        b.querySelector('.j-row__title').textContent = o.label;
        if (o.sub) b.querySelector('.j-row__sub').textContent = o.sub;
        b.addEventListener('click', function () {
          ul.querySelectorAll('[aria-selected]').forEach(function (x) { x.setAttribute('aria-selected', 'false'); });
          b.setAttribute('aria-selected', 'true'); chosen = o.value; haptic();
          setTimeout(function () { sh.close(o.value); }, reduced() ? 0 : 160);
        });
        li.appendChild(b); ul.appendChild(li);
      });
      var wrap = el('div'); wrap.appendChild(ul);
      if (opts.footer) { var f = el('p', 'j-section-footer'); f.textContent = opts.footer; wrap.appendChild(f); }
      var sh = sheet({ title: opts.title, body: wrap, detents: opts.detents || ['medium', 'large'], onClose: function () { resolve(chosen); } });
    });
  }

  function confirmSheet(opts) {
    return new Promise(function (resolve) {
      var box = el('div', 'j-stack');
      if (opts.text) { var p = el('p', 'j-subhead j-secondary'); p.style.margin = '4px 4px 8px'; p.style.textAlign = 'center'; p.textContent = opts.text; box.appendChild(p); }
      var ok = el('button', 'j-btn j-btn--block ' + (opts.destructive ? 'j-btn--destructive' : 'j-btn--primary')); ok.type = 'button'; ok.textContent = opts.ok || 'متابعة';
      var no = el('button', 'j-btn j-btn--block j-btn--gray'); no.type = 'button'; no.textContent = opts.cancel || 'إلغاء';
      box.appendChild(ok); box.appendChild(no);
      var result = false;
      var sh = sheet({ title: opts.title, body: box, detents: ['fit'], onClose: function () { resolve(result); } });
      ok.addEventListener('click', function () { result = true; sh.close(); });
      no.addEventListener('click', function () { sh.close(); });
    });
  }

  function wire(scope) {
    scope = scope || doc;
    wireNav(scope); wireTabbar(scope);
    scope.querySelectorAll('.j-seg').forEach(wireSeg);
    scope.querySelectorAll('.j-stepper').forEach(wireStepper);
    scope.querySelectorAll('.j-search').forEach(wireSearch);
  }

   
  function infoTap(e) {
    var b = e.target && e.target.closest && e.target.closest('[data-j-info]'); if (!b) return;
    if (e.type === 'keydown') { if (e.key !== 'Enter' && e.key !== ' ') return; }
    e.preventDefault(); e.stopPropagation();
    var S = root.JawnaSettings, lg = 'ar'; try { lg = (S && S.lang && S.lang()) || 'ar'; } catch (_) {}
    var arT = b.getAttribute('data-j-info') || '', enT = b.getAttribute('data-j-info-en') || '', trT = '';
    if (lg !== 'ar' && lg !== 'en' && arT && S && S.t) { try { trT = S.t(arT); } catch (_) {} }
    var t = lg === 'ar' ? arT : lg === 'en' ? (enT || arT) : (trT && trT !== arT ? trT : (enT || arT));  
    toast(t, { icon: 'info', ms: Math.min(9000, 3500 + t.length * 45) });
  }
  doc.addEventListener('click', infoTap, true); doc.addEventListener('keydown', infoTap, true);
  root.JawnaUI = { icon: icon, toast: toast, sheet: sheet, pick: pick, confirm: confirmSheet, haptic: haptic, ar: ar, wire: wire, el: el };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { wire(); }); else wire();
})(window);

 
(function () {
  'use strict';
  var warmed = Object.create(null), images = [], pending = [];
  function warmImage(url) {
    if (warmed[url]) return warmed[url];
    var im = new Image(); im.decoding = 'sync'; try { im.fetchPriority = 'low'; } catch (_) {} im.src = url; images.push(im);
    return (warmed[url] = (im.decode ? im.decode().catch(function () {}) : Promise.resolve()));
  }
   
  var ADHKAR_ART = window.FawzAdhkarArt = {adhan:'/islam/adhkar/img/adhan.webp?v=127a5a08f7f7',after:'/islam/adhkar/img/after.webp?v=9e20dbd05ac9',clothes:'/islam/adhkar/img/clothes.webp?v=d47890ab6071',death:'/islam/adhkar/img/death.webp?v=9329b7b0e1ec',evening:'/islam/adhkar/img/evening.webp?v=eda8a6aa8524',exams:'/islam/adhkar/img/exams.webp?v=d961d0019fb7',family:'/islam/adhkar/img/family.webp?v=cfa13c35eb48',food:'/islam/adhkar/img/food.webp?v=a499895021bf',hajj:'/islam/adhkar/img/hajj.webp?v=bf41a82dd2ea',hamd:'/islam/adhkar/img/hamd.webp?v=26580de0e909',hardship:'/islam/adhkar/img/hardship.webp?v=a4493625098e',home:'/islam/adhkar/img/home.webp?v=00a09b266ef8',iman:'/islam/adhkar/img/iman.webp?v=be0a129ccbe6',istighfar:'/islam/adhkar/img/istighfar.webp?v=bf9bb0d2fab4',istikhara:'/islam/adhkar/img/istikhara.webp?v=6ed27b31a39d',majlis:'/islam/adhkar/img/majlis.webp?v=c12b4110902e',money:'/islam/adhkar/img/money.webp?v=691861b4ea94',morning:'/islam/adhkar/img/morning.webp?v=325d18f78840',names:'/islam/adhkar/img/names.webp?v=8fdc5fa15c29',nature:'/islam/adhkar/img/nature.webp?v=0fb86c0a1d36',nightmare:'/islam/adhkar/img/nightmare.webp?v=002bd0fcd0da',prayer:'/islam/adhkar/img/prayer.webp?v=c44f0bd7fbf1',quran:'/islam/adhkar/img/quran.webp?v=44c4439c3d79',ramadan:'/islam/adhkar/img/ramadan.webp?v=493591791192',ruqya:'/islam/adhkar/img/ruqya.webp?v=4a28febfb5c7',salawat:'/islam/adhkar/img/salawat.webp?v=701f0fbae653',sleep:'/islam/adhkar/img/sleep.webp?v=f4e1ca8a7d97',social:'/islam/adhkar/img/social.webp?v=9478fbc3703d',sunnah:'/islam/adhkar/img/sunnah.webp?v=51613a85d922',tahajjud:'/islam/adhkar/img/tahajjud.webp?v=0031e73b031e',tasbih:'/islam/adhkar/img/tasbih.webp?v=f208b5b11387',travel:'/islam/adhkar/img/travel.webp?v=dfb18c250ace',ummah:'/islam/adhkar/img/ummah.webp?v=250c58ca58e0',wake:'/islam/adhkar/img/wake.webp?v=11ced6f3c3a5',wird:'/islam/adhkar/img/wird.webp?v=31942737e8bd',wudu:'/islam/adhkar/img/wudu.webp?v=a0764e90971c'};
  function warm(url, idle) {
    var u; try { u = new URL(url, location.href); } catch (_) { return Promise.resolve(); }
    if (u.origin !== location.origin || !/^\/islam\/(prayer|alarm|quran|adhkar|hadith)\/$/.test(u.pathname)) return Promise.resolve();
    var key = u.pathname;
     
    var jobs = [];
    if (!warmed[key]) try { jobs.push(fetch(key, { credentials: 'same-origin', priority: 'low' }).then(function (r) { return r.ok ? r.arrayBuffer() : null; }).catch(function () {})); } catch (_) {}
     
    var cell = false; try { cell = navigator.connection && navigator.connection.type === 'cellular'; } catch (_) {}
     
    try { if (idle && !navigator.connection && matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600) cell = true; } catch (_) {}
    if (key === '/islam/adhkar/' && !cell) ['morning','evening','sleep','wake','prayer','after','tahajjud','adhan','istighfar','salawat'].forEach(function (id) { jobs.push(warmImage(ADHKAR_ART[id] || '/islam/adhkar/img/' + id + '.webp?v=1')); });
    if (warmed[key]) jobs.push(warmed[key]);
    return (warmed[key] = Promise.all(jobs));
  }
  function start() {
    if (window.parent !== window) return;  
    if (document.documentElement.hasAttribute('data-saver') || (window.FawzQuick && FawzQuick.on())) return;
    if (navigator.connection && (navigator.connection.saveData || /(^|-)2g$/.test(navigator.connection.effectiveType || ''))) return;
    var paths = ['/islam/adhkar/', '/islam/prayer/', '/islam/hadith/'];
    var links = document.querySelectorAll('.j-tabbar a[href],.app-tabs a[href],.p-switch a[href]');
    Array.prototype.forEach.call(links, function (a) {
      a.addEventListener('pointerdown', function () { warm(a.href); }, { passive: true });
      a.addEventListener('focus', function () { warm(a.href); });
      var u = new URL(a.href, location.href); if (paths.indexOf(u.pathname) < 0) paths.push(u.pathname);
    });
     
    paths = paths.filter(function (p) { return p !== location.pathname; });
    function next() { if (document.hidden || !paths.length) return; warm(paths.shift(), true).finally(function () { pending.push(setTimeout(next, 350)); }); }
     
    function quiet() {
      var P = window.performance, n = -1, still = 0, t0 = Date.now();
      (function poll() {
        var c = P && P.getEntriesByType ? P.getEntriesByType('resource').length : 0;
        if (c === n) still += 400; else { still = 0; n = c; }
        if (still >= 1200 || Date.now() - t0 > 15000) next(); else pending.push(setTimeout(poll, 400));
      })();
    }
    if (document.readyState === 'complete') quiet(); else addEventListener('load', quiet, { once: true });
  }
  addEventListener('pagehide', function () { pending.forEach(clearTimeout); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

 

 
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('.j-tabbar a[href],.app-tabs a[href]'); if (!a || a.getAttribute('aria-current') === 'page') return;
  try { if (localStorage.getItem('jawna.tabs.seen') === '0') { localStorage.setItem('jawna.tabs.seen', '1'); localStorage.removeItem('jawna.tabs.qopens'); } } catch (x) {}
}, true);

 
(function () {
  function detect() {
    var c = window.Capacitor;
    if (!c || !c.getPlatform || c.getPlatform() !== 'android') return;
    var p = c.Plugins && c.Plugins.JawnaAlarm;
    if (!p && c.registerPlugin) p = c.registerPlugin('JawnaAlarm');
    if (p && p.isTv) Promise.resolve(p.isTv()).then(function (r) {
      if (r && r.isTv) document.documentElement.classList.add('tv');
    }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', detect, { once: true }); else detect();
})();

 
(function(){if(window.parent!==window||window.FawzSupport)return;var s=document.createElement('script');s.src='/islam/contact/client.js?v=486f53eac3fc';s.defer=true;document.head.appendChild(s);})();
