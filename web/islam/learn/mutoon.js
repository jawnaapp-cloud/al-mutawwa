

(function (root) {
  'use strict';
  var doc = document, $ = function (id) { return doc.getElementById(id); };
  function en() { try { return !!(root.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en'); } catch (_) { return false; } }
  function L(a, e) { return en() ? e : a; }
  var D = '٠١٢٣٤٥٦٧٨٩'; function ar(n) { return en() ? String(n) : String(n).replace(/\d/g, function (d) { return D[d]; }); }
  function el(t, c, x) { var n = doc.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function rj(k, fb) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch (_) { return fb; } }
  function wj(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }
  function icon(n) { return '<svg class="ji" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-' + n + '"/></svg>'; }
  function toast(t, ic) { if (root.JawnaUI) JawnaUI.toast(t, { icon: ic || 'check-circle' }); }

   
  var hash = location.hash.slice(1), m = /^rep=(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,2})\.(\d)\.(-?\d)\.([\d.]{1,4})\.(\d{1,4})$/.exec(hash);
  if (m) {
    var s = +m[1], f = +m[2], t = +m[3];
    if (s >= 1 && s <= 114 && f >= 1 && t >= f) {
      var cur = rj('jawna.hifz.player', {}) || {};
      cur.s = s; cur.f = f; cur.t = t; cur.each = +m[4]; cur.rounds = +m[5]; cur.gap = +m[6]; cur.rate = +m[7]; cur.reciter = m[8];
      wj('jawna.hifz.player', cur); wj('jawna.hifz.tab', 'player');
      try { history.replaceState(null, '', location.pathname + location.search); } catch (_) {}
    }
  }
  var wantMutoon = /^mutoon(=|$)/.test(hash), wantText = (/^mutoon=(tuhfa|jazariyya)/.exec(hash) || [])[1];
  if (wantMutoon) { wj('jawna.hifz.tab', 'player'); try { history.replaceState(null, '', location.pathname + location.search); } catch (_) {} }

  function start() {
    var view = $('v-player'); if (!view) return;
     
    var top = view.querySelector('.stage-top'), hide = $('pl-hide');
    if (top && hide && !$('fl-share')) {
      var sh = el('button', 'j-icon-btn stage-hide'); sh.type = 'button'; sh.id = 'fl-share'; sh.setAttribute('aria-label', L('مشاركة إعدادات التكرار', 'Share these repeat settings')); sh.innerHTML = icon('share');
      sh.addEventListener('click', function () {
        var p = rj('jawna.hifz.player', {}) || {};
        var url = 'https://jawna.app/islam/hifz/#rep='   + [p.s || 1, p.f || 1, p.t || 1, p.each || 3, p.rounds == null ? 1 : p.rounds, p.gap || 0, p.rate || 1, p.reciter || '7'].join('.');
        var text = L('تكرار للحفظ في المطوع: ', 'A memorisation repeat in Al Mutawwa: ') + url;
        function failed(e) { if (!e || e.name !== 'AbortError') toast(L('تعذّرت المشاركة', 'Could not share'), 'warning'); }
        try {
          if (navigator.share) navigator.share({ text: text }).catch(failed);
          else navigator.clipboard.writeText(url).then(function () { toast(L('نُسخ الرابط', 'Link copied')); }, failed);
        } catch (e) { failed(e); }
      });
      top.insertBefore(sh, hide);
    }
     
    var seg = el('div', 'j-seg fl-mode'); seg.style.margin = '0 0 12px';
    seg.innerHTML = '<button type="button" value="q" aria-checked="true"></button><button type="button" value="m" aria-checked="false"></button>';
    seg.children[0].textContent = L('القرآن', 'Quran'); seg.children[1].textContent = L('المتون', 'Mutoon');
    view.insertBefore(seg, view.firstChild);
    var wrap = el('div', 'mt-wrap'); wrap.hidden = true; view.appendChild(wrap);
    if (root.JawnaUI) JawnaUI.wire(seg);
    var S = rj('jawna.hifz.learn.mutoon', null); if (!S || typeof S !== 'object') S = {};
    S.text = wantText || S.text || 'tuhfa'; S.each = [1, 3, 5, 10].indexOf(S.each) >= 0 ? S.each : 3; S.gap = [0, 3, 5, -1].indexOf(S.gap) >= 0 ? S.gap : 3; S.known = S.known || {}; S.pos = S.pos || {};
    function save() { wj('jawna.hifz.learn.mutoon', S); }
    function setMode(mode) {
      Array.prototype.forEach.call(view.children, function (c) { if (c !== seg && c !== wrap) c.hidden = mode === 'm' ? true : c.getAttribute('data-fl-was-hidden') === '1'; });
      wrap.hidden = mode !== 'm';
      if (mode === 'm') { var pp = $('pl-play'), qs = $('stage'); if (pp && qs && qs.classList.contains('is-playing')) pp.click(); build(); } else stopAll();
      S.mode = mode; save();
    }
    Array.prototype.forEach.call(view.children, function (c) { if (c !== seg && c !== wrap) c.setAttribute('data-fl-was-hidden', c.hidden ? '1' : '0'); });
     
    new MutationObserver(function (ms) { if (S.mode === 'm') return; ms.forEach(function (x) { if (x.target !== seg && x.target !== wrap && x.target.parentNode === view) x.target.setAttribute('data-fl-was-hidden', x.target.hidden ? '1' : '0'); }); }).observe(view, { attributes: true, subtree: true, attributeFilter: ['hidden'] });
    seg.addEventListener('change', function (e) { setMode(e.detail.value); });
    seg.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setTimeout(function () { setMode(b.value); }, 0); });

    var data = null, canSay = false, playing = false, timer = 0, rep = 0;
    if (root.FawzSay) FawzSay.ready('ar').then(function (ok) { canSay = ok; if (!wrap.hidden) build(); });
    function lines() { var t = data.texts.filter(function (x) { return x.id === S.text; })[0], out = []; t.sections.forEach(function (sec, si) { sec.lines.forEach(function (l) { out.push({ a: l[0], b: l[1], sec: si }); }); }); return { t: t, list: out }; }
    function stopAll() { playing = false; clearTimeout(timer); if (root.FawzSay) FawzSay.stop(true); }
    function build() {
      if (!data) { wrap.textContent = ''; wrap.appendChild(el('p', 'fl-note', L('جارٍ التحميل…', 'Loading…'))); fetch('/islam/learn/data/mutoon.json?v=3be9e90d5734').then(function (r) {
        if (!r.ok) throw Error('HTTP ' + r.status);
        return r.json();
      }).then(function (j) {
        if (!j || !Array.isArray(j.texts) || !j.texts.length) throw Error('texts');
        data = j; build();
      }).catch(function () { data = null; wrap.textContent = ''; wrap.appendChild(el('p', 'fl-note', L('تعذر التحميل. تحقق من الاتصال.', 'Could not load. Check the connection.'))); }); return; }
      stopAll(); wrap.textContent = '';
      var X = lines(), list = X.list, known = S.known[S.text] || (S.known[S.text] = []), pos = Math.min(S.pos[S.text] || 0, list.length - 1);
      var tseg = el('div', 'j-seg'); data.texts.forEach(function (t) { var b = el('button', '', en() ? t.en : t.title); b.type = 'button'; b.value = t.id; b.setAttribute('aria-checked', String(t.id === S.text)); tseg.appendChild(b); });
      tseg.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && b.value !== S.text) { S.text = b.value; save(); build(); } });
      wrap.appendChild(tseg);
       
      var stage = el('div', 'stage'); var st = el('div', 'stage-top'); var ref = el('span', 'stage-ref'); st.appendChild(ref);
      var hb = el('button', 'j-icon-btn stage-hide'); hb.type = 'button'; hb.setAttribute('aria-pressed', String(!!S.hide)); hb.setAttribute('aria-label', L('إخفاء النص', 'Hide the text')); hb.innerHTML = icon('eye-slash'); st.appendChild(hb); stage.appendChild(st);
      var txt = el('p', 'stage-text'); txt.style.fontFamily = 'inherit'; txt.style.fontSize = '1.25rem'; txt.style.lineHeight = '2'; stage.appendChild(txt);
      var gapEl = el('div', 'gap'); gapEl.hidden = true; gapEl.innerHTML = '<span></span><i><b></b></i>'; gapEl.querySelector('span').textContent = L('دورك: ردّد البيت', 'Your turn: repeat the line'); stage.appendChild(gapEl);
      var counters = el('div', 'counters'); var cRep = el('span', 'pillc'), cLine = el('span', 'pillc'); counters.appendChild(cRep); counters.appendChild(cLine); stage.appendChild(counters);
      var ctl = el('div', 'controls'); ctl.setAttribute('dir', 'ltr');
      var prev = el('button', 'ctl'); prev.type = 'button'; prev.setAttribute('aria-label', L('البيت السابق', 'Previous line')); prev.innerHTML = '<svg class="ji"><use href="#i-prev"/></svg>';
      var play = el('button', 'play'); play.type = 'button'; play.innerHTML = '<svg class="ji i-play"><use href="#i-play"/></svg><svg class="ji i-pause"><use href="#i-pause"/></svg>';
      var next = el('button', 'ctl'); next.type = 'button'; next.setAttribute('aria-label', L('البيت التالي', 'Next line')); next.innerHTML = '<svg class="ji"><use href="#i-next"/></svg>';
      ctl.appendChild(prev); ctl.appendChild(play); ctl.appendChild(next); stage.appendChild(ctl);
      var status = el('p', 'status'); stage.appendChild(status);
      wrap.appendChild(stage);
      var knowBtn = el('button', 'j-btn j-btn--gray j-btn--md'); knowBtn.type = 'button'; wrap.appendChild(knowBtn);
       
      function segRow(title, opts, val, onPick) {
        var li = el('li'), r = el('div', 'j-row j-row--stack'), body = el('span', 'j-row__body'); body.appendChild(el('span', 'j-row__title', title));
        var sg = el('div', 'h-seg'); sg.setAttribute('role', 'radiogroup'); opts.forEach(function (o) { var b = el('button', '', o[1]); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(o[0] === val)); b.addEventListener('click', function () { sg.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); }); onPick(o[0]); }); sg.appendChild(b); });
        body.appendChild(sg); r.appendChild(body); li.appendChild(r); return li;
      }
      var setSec = el('section', 'j-section'); setSec.appendChild(el('h3', 'j-section-header', L('التكرار', 'Repeat'))); var ul = el('ul', 'j-list');
      ul.appendChild(segRow(L('تكرار كل بيت', 'Repeat each line'), [[1, ar(1)], [3, ar(3)], [5, ar(5)], [10, ar(10)]], S.each, function (v) { S.each = v; save(); }));
      ul.appendChild(segRow(L('مهلة الترديد بعده', 'Pause to repeat after it'), [[0, L('بلا', 'None')], [3, ar(3) + L(' ث', ' s')], [5, ar(5) + L(' ث', ' s')], [-1, L('بقدر البيت', 'Line length')]], S.gap, function (v) { S.gap = v; save(); }));
      setSec.appendChild(ul); setSec.hidden = !canSay; wrap.appendChild(setSec);
       
      var lsec = el('section', 'j-section'), ol = el('ol', 'mt-lines' + (S.hide ? ' mt-blur' : '')); var lastSec = -1;
      list.forEach(function (ln, i) {
        if (ln.sec !== lastSec) { lastSec = ln.sec; var h = el('li', 'mt-sec', X.t.sections[ln.sec].t); ol.appendChild(h); }
        var li = el('li', 'mt-line' + (known.indexOf(i) >= 0 ? ' known' : '')); li.setAttribute('data-i', i);
        li.appendChild(el('span', 'mt-line__n', ar(i + 1)));
        var tt = el('span', 'mt-line__t'); tt.appendChild(el('span', '', ln.a)); tt.appendChild(el('span', '', ln.b)); li.appendChild(tt);
        li.addEventListener('click', function () { if (S.hide && pos === i && !li.classList.contains('peek')) { li.classList.add('peek'); return; } go(i, false); });
        ol.appendChild(li);
      });
      lsec.appendChild(ol); wrap.appendChild(lsec);
      var cr = el('p', 'fl-note'); cr.appendChild(doc.createTextNode(L('النص من ', 'Text from '))); var a = el('a', '', L('ويكي مصدر', 'Arabic Wikisource')); a.href = X.t.source; a.target = '_blank'; a.rel = 'noopener'; cr.appendChild(a);
      cr.appendChild(doc.createTextNode(L(' (CC BY-SA 4.0) مع تصويب الإملاء. ', ' (CC BY-SA 4.0), spelling corrected. ') + (canSay ? L('القراءة بصوت الجهاز.', 'Read aloud by the device voice.') : L('لا يوجد صوت عربي على هذا الجهاز: اضغط البيت لكشفه.', 'No Arabic voice on this device: tap a line to reveal it.'))));
      wrap.appendChild(cr);

      function paint() {
        var ln = list[pos];
        ref.textContent = X.t.sections[ln.sec].t;
        txt.textContent = ''; txt.appendChild(el('span', '', ln.a)); txt.appendChild(el('br')); txt.appendChild(el('span', '', ln.b));
        txt.style.filter = S.hide && !playing ? 'blur(7px)' : ''; txt.onclick = function () { txt.style.filter = ''; };
        cRep.textContent = L('التكرار ', 'Repeat ') + ar(Math.min(rep + 1, S.each)) + '/' + ar(S.each);
        cLine.textContent = L('البيت ', 'Line ') + ar(pos + 1) + '/' + ar(list.length);
        var k = known.indexOf(pos) >= 0; knowBtn.innerHTML = icon(k ? 'check-circle-fill' : 'check-circle'); knowBtn.appendChild(doc.createTextNode(k ? L('حفظت هذا البيت', 'I know this line') : L('علّمه محفوظًا', 'Mark as memorised')));
        ol.querySelectorAll('.mt-line').forEach(function (li) { var on = +li.getAttribute('data-i') === pos; li.classList.toggle('on', on); li.classList.remove('peek'); li.classList.toggle('known', known.indexOf(+li.getAttribute('data-i')) >= 0); });
        stage.classList.toggle('is-playing', playing); play.setAttribute('aria-label', playing ? L('إيقاف مؤقت', 'Pause') : L('تشغيل', 'Play'));
        play.classList.toggle('is-playing', playing); play.hidden = !canSay;
        S.pos[S.text] = pos; save();
      }
      function go(i, keepPlaying) { pos = Math.max(0, Math.min(list.length - 1, i)); rep = 0; if (!keepPlaying) stopAll(); paint(); if (keepPlaying && playing) step(); var cur = ol.querySelector('.mt-line.on'); if (cur && !keepPlaying) cur.scrollIntoView({ block: 'nearest' }); }
      function step() {
        if (!playing) return;
        var ln = list[pos], t0 = Date.now(); gapEl.hidden = true; status.textContent = '';
        FawzSay.speak([ln.a, ln.b], { lang: 'ar', rate: 0.85, gap: 250, onend: function (ok) {
          if (!playing) return; if (!ok) { playing = false; status.textContent = L('تعذر تشغيل الصوت.', 'Could not play the voice.'); paint(); return; }
          var gapMs = S.gap === -1 ? Date.now() - t0 : S.gap * 1000;
          function after() { gapEl.hidden = true; rep++; if (rep >= S.each) { rep = 0; if (pos >= list.length - 1) { playing = false; paint(); status.textContent = L('انتهى التكرار. بارك الله فيك', 'Repeat finished. Well done'); return; } pos++; } paint(); step(); }
          if (gapMs > 0) { gapEl.hidden = false; var bar = gapEl.querySelector('b'), g0 = Date.now(); bar.style.width = '0'; (function tick() { if (!playing) return; var p = Math.min(1, (Date.now() - g0) / gapMs); bar.style.width = (p * 100) + '%'; if (p >= 1) after(); else timer = setTimeout(tick, 80); })(); }
          else after();
        } });
      }
      play.addEventListener('click', function () { if (playing) { stopAll(); paint(); return; } playing = true; paint(); step(); });
      prev.addEventListener('click', function () { go(pos - 1, playing); });
      next.addEventListener('click', function () { go(pos + 1, playing); });
      hb.addEventListener('click', function () { S.hide = !S.hide; save(); hb.setAttribute('aria-pressed', String(S.hide)); ol.classList.toggle('mt-blur', S.hide); paint(); });
      knowBtn.addEventListener('click', function () { var k = known.indexOf(pos); if (k >= 0) known.splice(k, 1); else known.push(pos); save(); paint(); });
      paint();
    }
    if (wantMutoon || S.mode === 'm') { seg.jSet ? seg.jSet('m') : null; seg.children[0].setAttribute('aria-checked', 'false'); seg.children[1].setAttribute('aria-checked', 'true'); setMode('m'); }
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
})(window);
