

(function (root) {
  'use strict';
  var PFX = 'fs2', BASE = '/hadith/data/', CACHE = 'jawna-fzfind-' + PFX;
  var SRC = ['/islam/search/fzlex.js?v=6a63155da716', '/islam/search/fzengine.js?v=b540a023fa7d'];
  var codeP = null, eng = null;
  function script(u) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = u; s.async = false; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function code() { if (root.FzEngine) return Promise.resolve(); return codeP || (codeP = SRC.reduce(function (p, u) { return p.then(function () { return script(u); }); }, Promise.resolve()).catch(function (e) { codeP = null; throw e; })); }
  var cacheP = null;
  function store() { if (!cacheP) cacheP = (root.caches && root.isSecureContext ? caches.open(CACHE) : Promise.reject(0)).catch(function () { return null; }); return cacheP; }
  function load(name) {
    var url = BASE + PFX + name + '.json';
    return store().then(function (c) {
      return (c ? c.match(url) : Promise.resolve(null)).then(function (hit) {
        if (hit) return hit.json();
         
        return fetch(url, c ? { cache: 'no-store' } : undefined).then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          if (c) c.put(url, r.clone()).catch(function () {});
          return r.json();
        });
      });
    });
  }
  function engine() { return code().then(function () { if (!eng) eng = new root.FzEngine.Engine(load); return eng; }); }
   
   
   
  var QURL = BASE + 'fq1all.json', QCACHE = 'jawna-fzfind-fq1', QT = ['surah', 'ayah', 'qdua'], qeng = null, qP = null, qGet = null;
  function qbundle(net) {
    return store().then(function () { return root.caches && root.isSecureContext ? caches.open(QCACHE) : null; }).then(function (c) {
      return (c ? c.match(QURL) : Promise.resolve(null)).then(function (hit) {
        if (hit) return hit;
        if (!net) throw new Error('no offline Quran index');
        return fetch(QURL, c ? { cache: 'no-store' } : undefined).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return c ? c.put(QURL, r.clone()).then(function () { return r; }, function () { return r; }) : r; });
      });
    });
  }
  function qengine() {
    return qP || (qP = code().then(function () { return qbundle(false); }).then(function (r) { return r.json(); }).then(function (b) {
      var f = b.f; qeng = new root.FzEngine.Engine(function (n) { if (f[n]) return f[n]; if (/^t-/.test(n)) return {}; throw new Error('offline'); }); return qeng;
    }).catch(function (e) { qP = null; throw e; }));
  }
   
  function qkeep() {
    if (qGet || !navigator.onLine) return; var cn = navigator.connection; if (cn && cn.saveData) return;
    qGet = 1; setTimeout(function () { qbundle(true).catch(function () { qGet = null; }); }, 4000);
  }
  function lang() { try { return root.JawnaSettings && JawnaSettings.lang ? JawnaSettings.lang() : (document.documentElement.lang || 'ar'); } catch (_) { return 'ar'; } }
  function search(q, opt) {
    opt = opt || {}; if (!opt.lang) opt.lang = lang() === 'ar' ? 'ar' : 'en';
    return engine().then(function (e) { return e.search(q, opt); }).then(function (r) { qkeep(); return r; }, function (err) {
      if (opt.types && !opt.types.some(function (t) { return QT.indexOf(t) >= 0; })) throw err;
      var o = {}; for (var k in opt) o[k] = opt[k]; o.types = QT;
      return qengine().then(function (e) { return e.search(q, o); }).then(function (r) { r.offline = 'quran'; return r; }, function () { throw err; });
    });
  }
   
  function quick(q, opt) {
    opt = opt || {}; if (opt.types && !opt.types.some(function (t) { return QT.indexOf(t) >= 0; })) return Promise.reject(0);
    var o = {}; for (var k in opt) o[k] = opt[k]; o.types = QT; if (!o.lang) o.lang = lang() === 'ar' ? 'ar' : 'en';
    return qengine().then(function (e) { return e.search(q, o); }).then(function (r) { r.offline = 'quran'; return r; });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
   
  function mark(text, q) {
    text = String(text == null ? '' : text); if (!root.FzEngine || !q) return esc(text);
    var r = root.FzEngine.marks(text, q), out = '', at = 0;
    r.forEach(function (m) { out += esc(text.slice(at, m[0])) + '<mark>' + esc(text.slice(m[0], m[1])) + '</mark>'; at = m[1]; });
    return out + esc(text.slice(at));
  }
  function href(q) { return '/islam/search/?q=' + encodeURIComponent(String(q || '').trim()); }
   
  function allRow(q, cls) {
    q = String(q || '').trim(); if (!q) return '';
    css();
    return '<a class="fzf-all ' + (cls || '') + '" href="' + esc(href(q)) + '"><svg class="ji" aria-hidden="true"><use href="' + icons() + 'i-search"/></svg><span class="fzf-all__t"><span>\u0627\u0628\u062d\u062b \u0641\u064a \u0643\u0644 \u0627\u0644\u0645\u0637\u0648\u0639 \u0639\u0646</span> <bdi data-no-i18n>\u00ab' + esc(q) + '\u00bb</bdi></span><svg class="ji fzf-all__chev" aria-hidden="true"><use href="' + icons() + 'i-chevron-left"/></svg></a>';
  }
   
  function css() {
    if (document.getElementById('fzf-css')) return;
    var st = document.createElement('style'); st.id = 'fzf-css';
    st.textContent = '.fzf-all{display:flex;align-items:center;gap:12px;min-height:52px;margin:12px 0;padding:10px 16px;border-radius:var(--j-r-md,12px);background:var(--j-surface);box-shadow:var(--j-shadow-1);color:var(--j-tint);font-size:var(--j-fs-body,17px);font-weight:600;text-decoration:none;text-align:start}' +
      '.fzf-all .ji{flex:none;width:20px;height:20px}.fzf-all__t{flex:1;min-width:0;overflow-wrap:anywhere;line-height:1.4}.fzf-all__t bdi{color:var(--j-label)}' +
      '[dir=ltr] .fzf-all__chev,html:not([dir=rtl]) .fzf-all__chev{transform:scaleX(-1)}.fzf-all:active{opacity:.7}';
    document.head.appendChild(st);
  }
  function icons() { try { var u = document.querySelector('use[href*="/islam/ui/icons.svg?v="]'), h = u && u.getAttribute('href'); if (h) return h.split('#')[0] + '#'; } catch (_) {} return '/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#'; }
   
  function warm() { return engine().then(function (e) { return e.init(); }).catch(function () {}); }
  root.FzFind = { PFX: PFX, load: load, engine: engine, search: search, quick: quick, mark: mark, esc: esc, href: href, allRow: allRow, warm: warm, lang: lang };
})(window);
