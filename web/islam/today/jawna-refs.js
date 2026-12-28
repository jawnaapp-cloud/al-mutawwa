 
 
 
 
 
 
(function (root) {
  'use strict';
  var doc = root.document, Q = null, loading = null, MAX = 20;
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function quranUrl(s, a) { return '/islam/quran/#' + s + ':' + (a || 1); }
  function hadithUrl(n) { return '/islam/hadith/#' + n; }
  function data(j) { return j && (j.data || j); }
  function setQuran(j) { if (data(j) && data(j).surahs) Q = data(j); }
  function quran() {
    if (Q) return Promise.resolve(Q);
    if (!loading) loading = fetch('/quran/data/quran.json?v=7bc5e61b5199').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { setQuran(j); return Q; }, function (e) { loading = null; throw e; });
    return loading;
  }
  var css = false;
  function style() {
    if (css) return; css = true;
    var st = el('style');
    st.textContent = '.jr-ref{margin:2px 4px 12px;text-align:center;color:var(--j-label-2);font-size:var(--j-fs-footnote);font-weight:600}' +
      '.jr-text{margin:0;font-family:var(--j-font-quran);font-size:1.6rem;line-height:2.15;text-align:center;color:var(--j-label)}' +
      '.jr-text .jr-n{font-family:var(--j-font);font-size:.62em;color:var(--j-gold);margin:0 .2em;white-space:nowrap}' +
      '.jr-card{max-height:46vh;overflow:auto;overscroll-behavior:contain}' +
      '.jr-acts{display:grid;gap:10px;margin-top:16px}.jr-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
      '.jr-mean{margin:12px 4px 0;font-size:var(--j-fs-body);line-height:1.55;color:var(--j-label);text-align:start}.jr-mean:empty{display:none}' +  
      '.jr-more{margin:8px 0 0;text-align:center;color:var(--j-label-2);font-size:var(--j-fs-footnote)}' +
      '.jr-link{cursor:pointer;-webkit-tap-highlight-color:transparent;text-decoration:underline;text-decoration-style:dotted;text-decoration-thickness:1px;text-underline-offset:.35em}' +
      '.jr-link:focus-visible{outline:2px solid var(--j-tint);outline-offset:2px;border-radius:4px}' +
      '.jr-link:not(li){position:relative}.jr-link:not(li)::after{content:"";position:absolute;inset:-11px -6px}';  
    doc.head.appendChild(st);
  }
  

  function uiLang() { try { return (root.JawnaSettings && root.JawnaSettings.lang && root.JawnaSettings.lang()) || 'ar'; } catch (_) { return 'ar'; } }
  function enSahih(s, a, to) {
    return fetch('/quran/data/tx/en-sahih/' + ('00' + s).slice(-3) + '.json?v=2026-10-08').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      var out = []; for (var n = a; n <= to; n++) { var x = Array.isArray(j) ? j[n - 1] : null; if (typeof x !== 'string' || !x.trim()) throw 0; if (!/^@\d+$/.test(x.trim())) out.push(x.trim()); }
      return { text: out.join(' '), en: 1 };
    });
  }
  function meaning(L, s, a, to) {
    var fc = root.FawzCards && root.FawzCards.ayahTranslation;
    var own = L !== 'en' && fc ? Promise.resolve().then(function () { return fc(L, s, a, to); }).catch(function () { return null; }) : Promise.resolve(null);
    return own.then(function (r) { return r && r.text ? r : enSahih(s, a, to); });
  }
  function icon(n) { return root.JawnaUI ? root.JawnaUI.icon(n) : ''; }

  function ayah(s, a, to) {
    s = +s; a = +a || 1; to = Math.max(a, +to || a);
    if (!root.JawnaUI) { root.location.href = quranUrl(s, a); return; }
    style();
    var box = el('div');
    var ref = el('p', 'jr-ref', ' '), card = el('div', 'j-card jr-card'), text = el('p', 'jr-text');
    text.innerHTML = '<span class="j-skel j-skel--text" style="height:1.3em"></span><span class="j-skel j-skel--text" style="height:1.3em;width:70%;margin-inline:auto"></span>';
    text.lang = 'ar'; text.dir = 'rtl';
    var L = uiLang(), mean = L !== 'ar' ? el('p', 'jr-mean') : null;
    if (mean) mean.setAttribute('data-no-i18n', '');
    card.appendChild(text); if (mean) card.appendChild(mean); box.appendChild(ref); box.appendChild(card);
    var acts = el('div', 'jr-acts'), open = el('a', 'j-btn j-btn--primary j-btn--block');
    open.href = quranUrl(s, a); open.innerHTML = icon('quran') + '<span>فتح في المصحف</span>';
    var row = el('div', 'jr-row'), words = el('a', 'j-btn j-btn--gray j-btn--md'), copy = el('button', 'j-btn j-btn--gray j-btn--md');
    words.href = '/islam/quran/?words=1#' + s + ':' + a;   words.innerHTML = icon('waveform') + '<span>كلمة كلمة</span>';
    copy.type = 'button'; copy.innerHTML = icon('copy') + '<span>نسخ</span>'; copy.disabled = true;
    row.appendChild(words); row.appendChild(copy); acts.appendChild(open); acts.appendChild(row); box.appendChild(acts);
    var sh = root.JawnaUI.sheet({ title: 'الآية', body: box, detents: ['fit'] });
    var plain = '';
    quran().then(function (q) {
      var su = q.surahs[s - 1]; if (!su) throw new Error('surah');
      var last = Math.min(to, su.verses.length, a + MAX - 1);
      ref.textContent = 'سورة ' + su.name + '، ' + (last > a ? 'الآيات ' + ar(a) + '–' + ar(last) : 'الآية ' + ar(a));
      sh.el.querySelector('.j-sheet__title').textContent = last > a ? 'الآيات' : 'الآية';
      text.textContent = '';
      for (var i = a; i <= last; i++) {
        var v = su.verses[i - 1]; if (!v) break;
        text.appendChild(doc.createTextNode(v[0] + ' '));
        text.appendChild(el('span', 'jr-n', '﴿' + ar(i) + '﴾'));
        if (i < last) text.appendChild(doc.createTextNode(' '));
        plain += v[0] + ' ﴿' + ar(i) + '﴾ ';
      }
      if (to > last) box.insertBefore(el('p', 'jr-more', 'وتكملة المقطع في المصحف.'), acts);
      plain = plain.trim() + '\n[' + ref.textContent + ']';
      copy.disabled = false;
      if (mean) meaning(L, s, a, last).then(function (r) { if (r && r.text) { mean.textContent = r.text; mean.lang = r.en ? 'en' : L; mean.dir = 'auto'; } }).catch(function () {});
    }).catch(function () {
      ref.textContent = '';
      text.innerHTML = '';
      var p = el('p', 'jr-more', 'تعذّر تحميل نص الآية. افتحها في المصحف.'); text.appendChild(p);
    });
    copy.addEventListener('click', function () {
      if (!plain) return;
      var ok = function () { root.JawnaUI.toast('تم النسخ'); }, bad = function () { root.JawnaUI.toast('تعذّر النسخ', { icon: 'warning' }); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(plain).then(ok, bad); else bad();
    });
    return sh;
  }
  function bind(node, s, a, to) {
    if (!node || !s) return node;
    style();
    node.classList.add('jr-link');
    if (!/^(BUTTON|A)$/.test(node.tagName)) { node.setAttribute('role', 'button'); node.tabIndex = 0; }
    node.setAttribute('aria-haspopup', 'dialog');
    node._jr = [s, a, to];
    if (!node._jrBound) {
      node._jrBound = true;
      node.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); ayah(node._jr[0], node._jr[1], node._jr[2]); });
      node.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ayah(node._jr[0], node._jr[1], node._jr[2]); } });
    }
    return node;
  }
  root.JawnaRefs = { ayah: ayah, bind: bind, setQuran: setQuran, quran: quran, quranUrl: quranUrl, hadithUrl: hadithUrl };
})(window);
