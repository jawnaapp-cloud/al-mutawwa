

(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function get(k) { try { return localStorage.getItem('jawna.tasmee.' + k); } catch (_) { return null; } }
  function set(k, v) { try { localStorage.setItem('jawna.tasmee.' + k, v); } catch (_) {} }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function icon(n, c) { return window.JawnaUI ? JawnaUI.icon(n, c) : ''; }

   
  var SAMPLE = 'ٱلۡحَمۡدُ';
  var GUIDE = [
    ['w', 'مخفية', 'لم تقرأها بعد'],
    ['w cur', 'الكلمة التالية', 'ننتظر أن تقرأها'],
    ['w uns', 'لم تتضح', 'أعد الآية للتأكد'],
    ['w ok', 'تطابقت الحروف', ''],
    ['w bad', 'خطأ', 'قرأت كلمة أخرى، اضغطها لترى ما سُمع'],
    ['w miss', 'نقص', 'تجاوزتها دون أن تقرأها'],
    ['xm', (function () { try { return JawnaSettings.lang() === 'en' ? 'Extra' : 'زيادة'; } catch (_) { return 'زيادة'; } })(), 'قرأت كلمة ليست في الآية'],  
    ['w fix', 'صُحّحت', 'أخطأت ثم أعدتها صحيحة'],
    ['w ok hint', 'بنظرة', 'ظهرت لك بالضغط المطوّل']
  ];
  function guide() {
    if (!window.JawnaUI) return;
    var box = el('div', 'guide');
    box.appendChild(el('p', 'guide__lead', 'تبقى الآيات مخفية، وتظهر كل كلمة عندما تقرؤها. الألوان تخبرك بما حدث:'));
    var ul = el('ul', 'j-list guide__list');
    GUIDE.forEach(function (g) {
      var li = el('li'), row = el('div', 'j-row'), smp = el('span', 'guide__sample mushaf-ink');
      var w = el('span', g[0], g[0] === 'xm' ? '' : SAMPLE); smp.appendChild(w);
      var body = el('span', 'j-row__body'); body.appendChild(el('span', 'j-row__title', g[1])); body.appendChild(el('span', 'j-row__sub', g[2]));
      row.appendChild(smp); row.appendChild(body); li.appendChild(row); ul.appendChild(li);
    });
    box.appendChild(ul);
    var tips = el('ul', 'guide__tips');
    ['اضغط مطوّلًا على زر «نظرة» لترى الكلمة التالية.', 'فعّل «التوقف عند الخطأ» إن أردت أن تعيد كل خطأ في حينه.', 'ستجد المواضع التي تتكرر فيها أخطاؤك في «السجل».'].forEach(function (t) { tips.appendChild(el('li', '', t)); });
    box.appendChild(tips);
    var ok = el('button', 'j-btn j-btn--primary j-btn--block', 'فهمت'); ok.type = 'button';
    box.appendChild(ok);
    var sh = JawnaUI.sheet({ title: 'دليل الألوان', body: box, detents: ['large'] });
    ok.addEventListener('click', function () { sh.close(); });
    set('introSeen', '1'); $('intro-card').hidden = true;
  }
  if (!get('introSeen')) $('intro-card').hidden = false;
  $('intro-x').addEventListener('click', function () { set('introSeen', '1'); $('intro-card').hidden = true; });
  $('intro-more').addEventListener('click', guide);
  $('help').addEventListener('click', guide);

   
  var granted = false, bypass = false;
  try {
    if (navigator.permissions && navigator.permissions.query) navigator.permissions.query({ name: 'microphone' }).then(function (p) {
      granted = p.state === 'granted'; p.onchange = function () { granted = p.state === 'granted'; };
    }, function () {});
  } catch (_) {}
  function precise() { try { var s = JSON.parse(localStorage.getItem('jawna.tasmee.settings')); return !!(s && s.precise) && !$('row-precise').hidden; } catch (_) { return false; } }
  function explain(btn) {
    var box = el('div', 'mic-ex');
    var ic = el('span', 'mic-ex__icon'); ic.innerHTML = icon('mic'); box.appendChild(ic);
    box.appendChild(el('h3', 'mic-ex__title', 'اسمح بالوصول إلى الميكروفون'));
    box.appendChild(el('p', 'mic-ex__text', 'نستمع إلى تلاوتك لنتابعك كلمة بكلمة وننبّهك على الأخطاء.'));
    var ul = el('ul', 'j-list has-icons mic-ex__list');
    [['lock', 'green', 'لا يُحفظ صوتك', 'إلا إن فعّلت التسجيل، ويبقى على جهازك.'],
     precise() ? ['waveform', 'purple', 'التعرّف الدقيق', 'يُرسل المقطع للتحليل ثم يُحذف فورًا.'] : ['shield', 'blue', 'يعمل أثناء التسميع فقط', 'يتوقف الميكروفون عند الإيقاف أو الإنهاء.'],
     ['check-circle', 'orange', 'اختر «سماح»', 'سيطلب المتصفح الإذن بعد قليل.']].forEach(function (r) {
      var li = el('li'), row = el('div', 'j-row');
      row.innerHTML = '<span class="j-row__icon" style="--c:var(--j-c-' + r[1] + ')">' + icon(r[0]) + '</span><span class="j-row__body"><span class="j-row__title"></span><span class="j-row__sub"></span></span>';
      row.querySelector('.j-row__title').textContent = r[2]; row.querySelector('.j-row__sub').textContent = r[3];
      li.appendChild(row); ul.appendChild(li);
    });
    box.appendChild(ul);
    var go = el('button', 'j-btn j-btn--primary j-btn--block', 'متابعة'); go.type = 'button';
    var later = el('button', 'j-btn j-btn--ghost j-btn--block', 'ليس الآن'); later.type = 'button';
    box.appendChild(go); box.appendChild(later);
    var sh = JawnaUI.sheet({ title: '', body: box, detents: ['fit'] });
    go.addEventListener('click', function () {
      set('micOk', '1'); sh.close();
      bypass = true; try { btn.click(); } finally { bypass = false; }    
    });
    later.addEventListener('click', function () { sh.close(); });
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('#start, #resume');
    if (!btn || new URLSearchParams(location.search).get('go') === '1' || bypass || btn.disabled || granted || get('micOk') || !window.JawnaUI) return;
    e.preventDefault(); e.stopImmediatePropagation();
    explain(btn);
  }, true);
})();
