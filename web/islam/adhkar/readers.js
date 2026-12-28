 
(function (w) {
  'use strict';
  var d = w.document, KEY = 'jawna.adhkar.voice', voices = w.FawzAdhkarMedia || [], selected = '', sheet;
  if (!voices.length) return;
  function voice(id) { return voices.filter(function (v) { return v.id === id; })[0] || null; }
  function read() { try { var v = voice(localStorage.getItem(KEY)); selected = v ? v.id : ''; } catch (_) { selected = ''; } }
  function L(a, b) { return /^en/i.test(d.documentElement.lang) ? b : a; }
  function node(tag, cls, text) { var e = d.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function name(v) { return v ? L(v.ar, v.en) : L('اختر القارئ', 'Choose a reader'); }
  function clip(key) {
    var m = /^c0([me]?):(\d+)$/.exec(key || '');
    var v = voice(selected), src = v && ((v.clips || {})[key] || m && (v.clips || {})['c0' + (m[1] || 'm') + ':' + m[2]]) || '';
     
     
    return src;
  }
  function notify() { d.dispatchEvent(new CustomEvent('adhkarvoicechange')); }
  function select(id) {
    if (!voice(id)) return;
    selected = id;
    try { localStorage.setItem(KEY, selected); } catch (_) {}
    labels(); notify();
  }
  function labels() {
    d.querySelectorAll('[data-adhkar-reader]').forEach(function (b) {
      b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', String(!!sheet && sheet.opener === b));
      var label = b.querySelector('[data-reader-label]'), value = b.querySelector('[data-reader-value]');
      if (label) label.textContent = L('القارئ', 'Reader');
      if (value) value.textContent = name(voice(selected));
      b.setAttribute('aria-label', L('القارئ: ', 'Reader: ') + name(voice(selected)));
    });
  }
  function close() {
    if (!sheet) return;
    var s = sheet; sheet = null; s.dialog.close(); s.dialog.remove();
    d.documentElement.style.overflow = s.overflow;
    labels(); if (s.opener && s.opener.isConnected) s.opener.focus({preventScroll:true});
  }
  function draw() {
    if (!sheet) return;
    var q = sheet.search.value.toLowerCase().trim(), list = sheet.list; list.textContent = '';
    voices.forEach(function (v) {
      if (q && (v.ar + ' ' + v.en + ' ' + v.creditAr + ' ' + v.creditEn).toLowerCase().indexOf(q) < 0) return;
      var row = node('div', 'rp-r'), b = node('button', 'rp-pick'), tick = node('i', 'rp-ok', selected === v.id ? '✓' : ''), text = node('span');
      b.type = 'button'; b.dataset.voice = v.id; tick.setAttribute('aria-hidden', 'true');
      if (selected === v.id) b.setAttribute('aria-current', 'true');
      text.appendChild(node('b', '', name(v))); text.appendChild(node('small', '', L(v.creditAr, v.creditEn)));
      b.appendChild(tick); b.appendChild(text); row.appendChild(b); list.appendChild(row);
      b.addEventListener('click', function () { var done = sheet.done; select(v.id); close(); if (done) setTimeout(done, 80); });
    });
    if (!list.children.length) list.appendChild(node('p', 'rp-empty', L('لا يوجد قارئ بهذا الاسم', 'No reader found')));
  }
  function open(opener, done) {
    if (sheet) return;
    var dialog = node('dialog', 'ad-reader-picker rp'); dialog.setAttribute('data-no-i18n', '');
    dialog.setAttribute('aria-labelledby', 'ad-reader-title');
    var head = node('div', 'rp-head'), title = node('b', '', L('القارئ', 'Reader')), x = node('button', 'rp-x', '✕');
    title.id = 'ad-reader-title'; x.type = 'button'; x.setAttribute('aria-label', L('إغلاق', 'Close'));
    head.appendChild(node('span')); head.appendChild(title); head.appendChild(x); dialog.appendChild(head);
    var search = node('input', 'rp-q'); search.type = 'search'; search.placeholder = L('ابحث عن قارئ', 'Search readers'); search.setAttribute('aria-label', search.placeholder);
    dialog.appendChild(search);
    dialog.appendChild(node('p', 'rp-note', L('الأذكار بترتيب التسجيل. الباقي بعده.', 'Adhkar follow the recording. The rest come after.')));
    var wrap = node('div', 'rp-list'), list = node('div', 'rp-g'); wrap.appendChild(list); dialog.appendChild(wrap);
    var credit = node('a', 'rp-credit', L('المصادر', 'Sources')); credit.href = '/islam/quran-media/credits.html#adhkar-audio'; dialog.appendChild(credit);
    sheet = {dialog:dialog, search:search, list:list, opener:opener, done:done, overflow:d.documentElement.style.overflow};
    d.body.appendChild(dialog); d.documentElement.style.overflow = 'hidden'; draw(); labels(); dialog.showModal(); x.focus();
    x.addEventListener('click', close); search.addEventListener('input', draw);
    dialog.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) { var r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close(); } });
     
    ['pointerdown','pointerup','click','keydown'].forEach(function (ev) { dialog.addEventListener(ev, function (e) { e.stopPropagation(); }); });
  }
  w.JawnaAdhkarReaders = {current:function () { return selected; }, name:function () { return name(voice(selected)); }, clip:clip, open:open,
    data:function () { return voice(selected); },
    choose:function (done, opener) { if (selected) done(); else open(opener || d.activeElement, done); }};
  read();
  d.addEventListener('click', function (e) { var b = e.target.closest('[data-adhkar-reader]'); if (b) { e.stopPropagation(); open(b); } });
  w.addEventListener('storage', function (e) { if (!e.key || e.key === KEY) { read(); labels(); notify(); } });
  if (w.JawnaSettings && w.JawnaSettings.on) w.JawnaSettings.on('ui', function () { close(); labels(); });
  labels();
})(window);
