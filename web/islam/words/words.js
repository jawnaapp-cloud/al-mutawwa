 
 
 
 
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var digits = '٠١٢٣٤٥٦٧٨٩';
  function toArabic(n) { return String(n).replace(/\d/g, function (d) { return digits[d]; }); }
  function pad(n) { return ('00' + n).slice(-3); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function load(key, fallback) { try { var v = localStorage.getItem('jawna.words.' + key); return v == null ? fallback : v; } catch (_) { return fallback; } }
  function save(key, value) { try { localStorage.setItem('jawna.words.' + key, String(value)); } catch (_) {} }

  var SIZES = [20, 22, 24, 26, 28, 30, 32, 36, 40, 44], DEFAULT_SIZE = 28;
  var RATES = [0.75, 1, 1.25], REPS = [1, 2, 3];
  var settings = {
    size: SIZES.indexOf(Number(load('size', DEFAULT_SIZE))) >= 0 ? Number(load('size', DEFAULT_SIZE)) : DEFAULT_SIZE,
    rate: RATES.indexOf(Number(load('rate', 1))) >= 0 ? Number(load('rate', 1)) : 1,
    rep: REPS.indexOf(Number(load('rep', 1))) >= 0 ? Number(load('rep', 1)) : 1,
    cont: load('cont', '1') === '1'
  };

  var index = null;       
  var surah = 0;          
  var nums = [];          
  var words = [];         
  var ayahEls = [];
  var loadToken = 0;

   
  var audio = new Audio();
  audio.preload = 'auto';
  var blobs = new Map(), loading = new Map();
  var mode = null;        
  var seq = null;         
  var timer = 0, playToken = 0, current = null;

  function clipUrl(s, a, n) { return '/quran/wbw/' + pad(s) + '_' + pad(a) + '_' + pad(n) + '.mp3'; }
  function warm(u) {
    if (blobs.has(u) || loading.has(u) || !window.fetch) return;
    loading.set(u, fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(function (b) {
      blobs.set(u, URL.createObjectURL(b));
      while (blobs.size > 80) {
        var oldest = blobs.keys().next().value, obj = blobs.get(oldest);
        blobs.delete(oldest);
        if (audio.src !== obj) URL.revokeObjectURL(obj);
      }
    }).catch(function () {}).then(function () { loading.delete(u); }));
  }
  function playUrl(u) {
    var my = ++playToken;
    audio.src = blobs.get(u) || u;
    audio.defaultPlaybackRate = settings.rate; audio.playbackRate = settings.rate;
    var p = audio.play();
    if (p && p.catch) p.catch(function (err) { if (my === playToken && err && err.name !== 'AbortError') fail(); });
  }
  audio.addEventListener('ended', onEnded);
  audio.addEventListener('error', function () { if (mode && audio.getAttribute('src')) fail(); });

  function setOn(span) {
    if (current && current !== span) current.classList.remove('on');
    current = span;
    if (span) span.classList.add('on');
  }
  function clearMarks() {
    setOn(null);
    var done = document.querySelectorAll('.w.done');
    for (var k = 0; k < done.length; k++) done[k].classList.remove('done');
    var act = document.querySelector('.ayah.active');
    if (act) act.classList.remove('active', 'running');
  }
  function stopAll() {
    clearTimeout(timer); playToken++;
    try { audio.pause(); } catch (_) {}
    mode = null; seq = null; clearMarks(); $('player').hidden = true;
    try { navigator.mediaSession.playbackState = 'none'; } catch (_) {}
  }
  function toast(msg, icon) { if (window.JawnaUI) JawnaUI.toast(msg, { icon: icon || 'info', ms: 2600 }); }
  function fail() { stopAll(); toast('تعذر تشغيل الصوت. تحقق من الاتصال.', 'wifi-off'); }
  function hideHint() { var h = $('hint'); if (!h) return; h.remove(); save('hint', '1'); }

   
  function playWord(a, i) {
    var n = nums[a - 1][i];
    if (!n) { toast('لا يتوفر صوت لهذه الكلمة'); return; }
    stopAll(); hideHint();
    mode = 'word';
    setOn(words[a - 1][i]);
    playUrl(clipUrl(surah, a, n));
    var next = nextPlayable(a, i + 1); if (next >= 0) warm(clipUrl(surah, a, nums[a - 1][next]));
  }

  function nextPlayable(a, from) { var row = nums[a - 1]; for (var i = from; i < row.length; i++) if (row[i]) return i; return -1; }

   
  var startAt = 0;        
  function startAyah(a, continuing) {
    if (continuing) { clearTimeout(timer); clearMarks(); } else { stopAll(); hideHint(); }
    mode = 'seq'; seq = { a: a, i: Math.max(0, startAt | 0), left: settings.rep, paused: false, gap: false };
    startAt = 0; rememberPos(a, true);
    ayahEls[a - 1].classList.add('active', 'running');
    $('player').hidden = false;
    updatePlayer();
    keepVisible(ayahEls[a - 1], true);
    playCurrent();
  }
  function playCurrent() {
    var a = seq.a, i = nextPlayable(a, seq.i);
    if (i < 0) { ayahDone(); return; }
    if (current && current !== words[a - 1][i]) current.classList.add('done');
    seq.i = i; seq.gap = false;
    var span = words[a - 1][i];
    setOn(span); span.classList.remove('done');
    keepVisible(span, false);
    updatePlayer();
    playUrl(clipUrl(surah, a, nums[a - 1][i]));
     
    var j = i, count = 0;
    while (count < 3) {
      j = nextPlayable(a, j + 1);
      if (j < 0) break;
      warm(clipUrl(surah, a, nums[a - 1][j])); count++;
    }
    if (count < 3 && settings.cont && a < nums.length) {
      var k = nextPlayable(a + 1, 0);
      if (k >= 0) warm(clipUrl(surah, a + 1, nums[a][k]));
    }
  }
  function onEnded() {
    if (mode === 'word') { var w = current; mode = null; setTimeout(function () { if (!mode && current === w) setOn(null); }, 450); return; }
    if (mode !== 'seq' || !seq) return;
    if (seq.left > 1) {
      seq.left--; seq.gap = true;
      timer = setTimeout(function () { if (seq && !seq.paused) { seq.gap = false; updatePlayer(); audio.currentTime = 0; audio.play().catch(function () {}); } }, 380 / settings.rate);
      updatePlayer();
      return;
    }
    seq.i++; seq.left = settings.rep;
    if (settings.rep > 1) { seq.gap = true; timer = setTimeout(function () { if (seq && !seq.paused) playCurrent(); }, 520 / settings.rate); }
    else playCurrent();
  }
  function ayahDone() {
    var a = seq.a;
    try { if (window.JawnaStreak) JawnaStreak.mark('quran'); } catch (_) {}
    if (settings.cont && a < nums.length) {
      seq.gap = true;
      timer = setTimeout(function () { if (seq && !seq.paused) startAyah(a + 1, true); }, 650);
      return;
    }
    stopAll();
  }
  function pauseSeq() {
    if (!seq || seq.paused) return;
    seq.paused = true; clearTimeout(timer);
    try { audio.pause(); } catch (_) {}
    ayahEls[seq.a - 1].classList.remove('running');
    updatePlayer();
    if (window.FawzKeepAwake) FawzKeepAwake.hold(audio);  
  }
  function resumeSeq() {
    if (!seq || !seq.paused) return;
    seq.paused = false;
    ayahEls[seq.a - 1].classList.add('running');
    if (seq.gap || audio.ended) { seq.left = settings.rep; playCurrent(); }
    else { audio.playbackRate = settings.rate; audio.play().catch(function () { playCurrent(); }); }
    updatePlayer();
  }

  function updatePlayer() {
    if (!seq) return;
    var name = index[surah - 1][0];
    var row = nums[seq.a - 1], total = 0, pos = 0;
    for (var k = 0; k < row.length; k++) if (row[k]) { total++; if (k <= seq.i) pos = total; }
    $('pl-title').textContent = 'سورة ' + name + '، الآية ' + toArabic(seq.a);
    $('pl-sub').textContent = 'الكلمة ' + toArabic(Math.max(pos, 1)) + ' من ' + toArabic(total) + (settings.rep > 1 ? '، تكرار ' + toArabic(settings.rep - seq.left + 1) + '/' + toArabic(settings.rep) : '');
    var t = $('pl-toggle');
    t.classList.toggle('is-playing', !seq.paused);
    t.setAttribute('aria-label', seq.paused ? 'متابعة' : 'إيقاف مؤقت');
    try {
      navigator.mediaSession.metadata = new MediaMetadata(window.FawzReciterArt && FawzReciterArt.en && FawzReciterArt.en() ? { title: FawzReciterArt.ayah(surah, seq.a), artist: 'Word by word', album: 'Al Mutawwa', artwork: FawzReciterArt('') }   : { title: 'سورة ' + name + ' - الآية ' + toArabic(seq.a), artist: 'كلمة كلمة', album: ((window.JawnaSettings && JawnaSettings.APP_NAME) || 'المطوع'), artwork: window.FawzReciterArt ? window.FawzReciterArt('') : []   }  );
      navigator.mediaSession.playbackState = seq.paused ? 'paused' : 'playing';
    } catch (_) {}
  }
  try {
    navigator.mediaSession.setActionHandler('play', resumeSeq);
    navigator.mediaSession.setActionHandler('pause', pauseSeq);
    navigator.mediaSession.setActionHandler('stop', stopAll);
  } catch (_) {}

   
  function keepVisible(node, ayahStart) {
    var r = node.getBoundingClientRect(), top = 100, bottom = window.innerHeight - 170;
    if (r.top >= top && r.bottom <= bottom) return;
    node.scrollIntoView({ block: ayahStart ? 'start' : 'center', behavior: 'smooth' });
  }

   
  var setNode = null;
  function sq(id) { return setNode ? setNode.querySelector('#' + id) : null; }
  function applySize() {
    document.documentElement.style.setProperty('--qsize', 'calc(28px * var(--fz,1) * var(--fawz-legacy,1))');

  }
  function rateLabel(r) { return String(r) + '×'; }
  function applyAudioSettings() {
    var r = sq('rate-seg'), p = sq('rep-seg'), c = sq('cont-sw');
    if (r && r.jSet) r.jSet(String(settings.rate));
    if (p && p.jSet) p.jSet(String(settings.rep));
    if (c) c.checked = settings.cont;
    $('pl-rate').textContent = rateLabel(settings.rate);
    $('pl-rep-n').textContent = toArabic(settings.rep);
    $('pl-rep').setAttribute('aria-label', 'تكرار كل كلمة: ' + toArabic(settings.rep));
    audio.defaultPlaybackRate = settings.rate; audio.playbackRate = settings.rate;
    if (seq) { if (seq.left > settings.rep) seq.left = settings.rep; updatePlayer(); }
  }
  function setRate(r) { settings.rate = r; save('rate', r); applyAudioSettings(); }
  function setRep(n) { settings.rep = n; save('rep', n); applyAudioSettings(); }
  function buildSettings() {
    setNode = el('div'); setNode.appendChild($('tpl-settings').content.cloneNode(true));
     
    var mark = function (id, v) { var b = setNode.querySelectorAll('#' + id + ' > button'); for (var k = 0; k < b.length; k++) b[k].setAttribute('aria-checked', String(b[k].value === v)); };
    mark('rate-seg', String(settings.rate)); mark('rep-seg', String(settings.rep));
    sq('rate-seg').addEventListener('change', function (e) { setRate(Number(e.detail.value)); });
    sq('rep-seg').addEventListener('change', function (e) { setRep(Number(e.detail.value)); });
    sq('cont-sw').addEventListener('change', function () { settings.cont = this.checked; save('cont', settings.cont ? '1' : '0'); applyAudioSettings(); });
  }
  function openSettings() {
    if (!window.JawnaUI) return;
    if (!setNode) buildSettings();
    JawnaUI.sheet({ title: 'العرض والتلاوة', body: setNode, detents: ['large'], done: 'تم' });
    JawnaUI.wire(setNode); applySize(); applyAudioSettings();
  }

   
  var idxNode = null, idxSheet = null;
  function plain(s) { return s.replace(/[ً-ٰٟۖ-ۭـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/^سوره\s*/, '').trim(); }
  function metaText(i) { var s = index[i], n = s[1];   return (n === 1 ? 'آية واحدة' : n === 2 ? 'آيتان' : n <= 10 ? toArabic(n) + ' آيات' : toArabic(n) + ' آية') + '، ' + (s[2] === 'd' ? 'مدنية' : 'مكية'); }
  function buildIndex() {
    idxNode = el('div');
    idxNode.innerHTML = '<div class="w-surahs-search"><div class="j-search"><svg class="ji" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-search"/></svg>' +
      '<input type="search" id="surah-q" placeholder="ابحث باسم السورة أو رقمها" aria-label="ابحث عن سورة" autocomplete="off" enterkeyhint="search">' +
      '<button class="j-search__clear" type="button" aria-label="مسح" hidden><svg class="ji" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-xmark"/></svg></button></div></div>';
    var list = el('ul', 'j-list w-index'), frag = document.createDocumentFragment();
    index.forEach(function (s, i) {
      var li = el('li'), b = el('button', 'j-row sura'); b.type = 'button'; b.setAttribute('data-s', i + 1);
      b.appendChild(el('span', 'no', toArabic(i + 1)));
      var t = el('span', 'j-row__body'); t.appendChild(el('span', 'j-row__title', 'سورة ' + s[0])); t.appendChild(el('span', 'j-row__sub', metaText(i))); b.appendChild(t);
      li.appendChild(b); li.setAttribute('data-key', plain(s[0]) + ' ' + (i + 1)); frag.appendChild(li);
    });
    list.appendChild(frag); idxNode.appendChild(list);
    var none = el('p', 'w-none', 'لا توجد سورة بهذا الاسم'); none.hidden = true; idxNode.appendChild(none);
    var q = idxNode.querySelector('#surah-q');
    q.addEventListener('input', filterIndex);
    q.addEventListener('keydown', function (e) { if (e.key !== 'Enter') return; var first = list.querySelector('li:not([hidden]) .sura'); if (first) first.click(); });
    list.addEventListener('click', function (e) {
      var b = e.target.closest('.sura'); if (!b) return;
      var n = Number(b.getAttribute('data-s'));
      if (idxSheet) idxSheet.close();
      if (n !== surah) openSurah(n);
    });
  }
  function filterIndex() {
    var q = plain(idxNode.querySelector('#surah-q').value.replace(/[٠-٩]/g, function (d) { return digits.indexOf(d); }));
    var list = idxNode.querySelector('.w-index'), items = list.children, shown = 0;
    for (var k = 0; k < items.length; k++) {
      var key = items[k].getAttribute('data-key'), ok = !q || key.indexOf(q) >= 0 || (/^\d+$/.test(q) && key.split(' ').pop() === q);
      items[k].hidden = !ok; if (ok) shown++;
    }
    idxNode.querySelector('.w-none').hidden = shown > 0;
    list.hidden = shown === 0;
  }
  function openSurahs() {
    if (!index || !window.JawnaUI) return;
    if (!idxNode) buildIndex();
    var q = idxNode.querySelector('#surah-q'); q.value = ''; filterIndex();
    var cur = idxNode.querySelector('.current'); if (cur) cur.classList.remove('current');
    var b = idxNode.querySelector('[data-s="' + surah + '"]'); if (b) b.classList.add('current');
    idxSheet = JawnaUI.sheet({ title: 'السور', body: idxNode, detents: ['large'], onClose: function () { idxSheet = null; } });
    JawnaUI.wire(idxNode);
    if (b) setTimeout(function () { b.scrollIntoView({ block: 'center' }); }, 30);
  }

   
   
  var posTimer = 0;
  function rememberPos(a, now) {
    clearTimeout(posTimer);
    var s = surah, fn = function () { save('pos', s + ':' + a); };
    if (now) fn(); else posTimer = setTimeout(fn, 900);
  }
  function savedPos() { var m = /^(\d{1,3}):(\d{1,3})$/.exec(load('pos', '')); return m ? { s: +m[1], a: +m[2] } : null; }
  var readObserver = null;
  function watchReading() {
    if (readObserver) readObserver.disconnect();
    if (!('IntersectionObserver' in window)) return;
    readObserver = new IntersectionObserver(function (entries) {
      if (mode === 'seq') return;                     
      var best = null;
      entries.forEach(function (en) { if (en.isIntersecting && (!best || en.boundingClientRect.top < best.boundingClientRect.top)) best = en; });
      if (best && window.scrollY > 160) rememberPos(Number(best.target.getAttribute('data-a')));
    }, { rootMargin: '-35% 0px -55% 0px' });
    ayahEls.forEach(function (li) { readObserver.observe(li); });
  }
  function showResume(n) {
    var p = savedPos(), box = $('resume'), txt = $('resume-text');
    if (!p || p.s !== n || p.a < 2 || p.a > nums.length) { box.hidden = true; return; }
    txt.textContent = 'آخر موضع وصلت إليه';
    txt.appendChild(el('small', '', 'سورة ' + index[n - 1][0] + '، الآية ' + toArabic(p.a)));
    box._a = p.a; box.hidden = false;
  }
  function goAyah(a) {
    var li = ayahEls[a - 1]; if (!li) return;
    li.scrollIntoView({ block: 'start', behavior: 'smooth' });
    li.classList.add('flash'); setTimeout(function () { li.classList.remove('flash'); }, 1600);
  }
  $('resume-go').addEventListener('click', function () { var a = $('resume')._a; $('resume').hidden = true; goAyah(a); });
  $('resume-x').addEventListener('click', function () { $('resume').hidden = true; });

   
  function wordSheet(a, i) {
    if (!window.JawnaUI) return;
    var span = words[a - 1] && words[a - 1][i]; if (!span) return;
    span.classList.add('held');
    var box = el('div'), head = el('div', 'w-word');
    head.appendChild(el('p', 'w-word__text', span.textContent));
    head.appendChild(el('p', 'w-word__where', 'سورة ' + index[surah - 1][0] + '، الآية ' + toArabic(a) + '، الكلمة ' + toArabic(i + 1)));
    box.appendChild(head);
    var ul = el('ul', 'j-list has-icons'), sh;
    function row(icon, color, title, fn, disabled) {
      var li = el('li'), b = el('button', 'j-row' + (disabled ? ' is-disabled' : '')); b.type = 'button';
      b.innerHTML = '<span class="j-row__icon" style="--c:var(--j-c-' + color + ')">' + JawnaUI.icon(icon) + '</span><span class="j-row__body"><span class="j-row__title"></span></span>';
      b.querySelector('.j-row__title').textContent = title;
      b.addEventListener('click', function () { sh.close(); fn(); });
      li.appendChild(b); ul.appendChild(li);
    }
    var has = !!nums[a - 1][i];
    row('speaker', 'purple', 'استمع إلى الكلمة', function () { playWord(a, i); }, !has);
    row('refresh', 'indigo', 'كرّر الكلمة ٣ مرات', function () { repeatWord(a, i, 3); }, !has);
    row('play', 'emerald', 'شغّل الآية من هذه الكلمة', function () { startAt = i; startAyah(a); }, !has);
    row('copy', 'gray', 'نسخ الكلمة', function () {
      var t = span.textContent;
      (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('تم النسخ', 'check-circle'); }, function () { toast('تعذر النسخ', 'warning'); });
    });
    row('quran', 'green', 'افتح الآية في المصحف', function () { location.href = '/islam/quran/#' + surah + ':' + a; });
    if (window.FawzMeaning) FawzMeaning.decorate(box, surah, a, i, span.textContent, function (t, ic, fn) { row(ic, 'orange', t, fn); });  
    box.appendChild(ul);
    sh = JawnaUI.sheet({ title: '', body: box, detents: ['fit'], onClose: function () { span.classList.remove('held'); } });
    JawnaUI.haptic();
  }
   
  function repeatWord(a, i, n) {
    var keepRep = settings.rep, keepCont = settings.cont, stopAfter = nextPlayable(a, i + 1);
    settings.rep = n; settings.cont = false;
    startAt = i; startAyah(a);
    var my = seq;
    var watch = setInterval(function () {
      var moved = !seq || seq !== my || (stopAfter >= 0 && seq.i >= stopAfter);
      if (!moved) return;
      clearInterval(watch);
      if (seq === my) stopAll();
      settings.rep = keepRep; settings.cont = keepCont; applyAudioSettings();
    }, 60);
  }

   
  function render(n, data) {
    var list = $('list'); list.textContent = '';
    nums = []; words = []; ayahEls = [];
    var frag = document.createDocumentFragment();
    data.ayahs.forEach(function (row, idx) {
      var a = idx + 1, li = el('li', 'ayah'); li.id = 'a-' + a; li.setAttribute('data-a', a);
      var bar = el('div', 'ayah-bar');
      bar.appendChild(el('span', 'ayah-no', 'الآية ' + toArabic(a)));
      var play = el('button', 'play'); play.type = 'button'; play.setAttribute('aria-label', 'تشغيل الآية ' + toArabic(a) + ' كلمة كلمة');
      play.innerHTML = '<svg class="ji i-play" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-play"/></svg><svg class="ji i-pause" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-pause"/></svg>';
      bar.appendChild(play); li.appendChild(bar);
      var p = el('p', 'verse'), rowNums = [], rowEls = [], prev = 0;
      row.forEach(function (w, i) {
        var text = typeof w === 'string' ? w : w[0];
        var num = typeof w === 'string' ? prev + 1 : w[1];
        if (num) prev = num;
        var s = el('span', num ? 'w' : 'w mute', text); s.setAttribute('data-i', i);
        p.appendChild(s); p.appendChild(document.createTextNode(' '));
        rowNums.push(num); rowEls.push(s);
      });
      p.appendChild(el('span', 'mark', toArabic(a)));
      li.appendChild(p); frag.appendChild(li);
      nums.push(rowNums); words.push(rowEls); ayahEls.push(li);
    });
    list.appendChild(frag);
    $('bismillah').hidden = !index[n - 1][3];
    $('prev').disabled = n <= 1; $('next').disabled = n >= 114;
    $('prev-name').textContent = n > 1 ? index[n - 2][0] : '';
    $('next-name').textContent = n < 114 ? index[n][0] : '';
    watchReading();
  }
  function openSurah(n, keepScroll, goTo) {
    if (!index) return;  
    n = Math.max(1, Math.min(114, n | 0 || 1));
    stopAll();
    surah = n; save('surah', n);
    $('surah-name').textContent = 'سورة ' + index[n - 1][0];
    $('surah-meta').textContent = metaText(n - 1);
    document.title = index[n - 1][0] + ' · كلمة كلمة · المطوع';
    $('error').hidden = true; $('reader').classList.add('loading');
    var my = ++loadToken;
    if (window.FawzMeaning) FawzMeaning.load(n).catch(function () {});  
    fetch('/islam/words/data/' + pad(n) + '.json?v=2'  ).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (data) {
      if (my !== loadToken) return;
      render(n, data);
      $('verses').hidden = false;
      $('reader').classList.remove('loading');
      if (goTo) { $('resume').hidden = true; setTimeout(function () { goAyah(goTo); }, 60); }
      else { showResume(n); if (!keepScroll) window.scrollTo(0, 0); }
    }).catch(function () {
      if (my !== loadToken) return;
      $('list').textContent = ''; $('verses').hidden = true;
      $('error').hidden = false; $('reader').classList.remove('loading');
    });
  }

   
  var press = null;    
  $('list').addEventListener('pointerdown', function (e) {
    var w = e.target.closest('.w'); if (!w || e.button > 0) return;
    var li = w.closest('.ayah');
    var p = press = { x: e.clientX, y: e.clientY, fired: false };
    p.t = setTimeout(function () { p.fired = true; wordSheet(Number(li.getAttribute('data-a')), Number(w.getAttribute('data-i'))); }, 480);
  });
  ['pointerup', 'pointercancel'].forEach(function (ev) { $('list').addEventListener(ev, function () { if (press) clearTimeout(press.t); }); });
  $('list').addEventListener('pointermove', function (e) { if (press && (Math.abs(e.clientX - press.x) > 8 || Math.abs(e.clientY - press.y) > 8)) clearTimeout(press.t); });
  $('list').addEventListener('contextmenu', function (e) { if (e.target.closest('.w')) e.preventDefault(); });
  $('list').addEventListener('click', function (e) {
    if (press && press.fired) { press = null; return; }
    var li = e.target.closest('.ayah'); if (!li) return;
    var a = Number(li.getAttribute('data-a'));
    if (e.target.closest('.play')) {
      if (seq && seq.a === a) { if (seq.paused) resumeSeq(); else pauseSeq(); }
      else startAyah(a);
      return;
    }
    var w = e.target.closest('.w');
    if (w) playWord(a, Number(w.getAttribute('data-i')));
  });
  $('pl-toggle').addEventListener('click', function () { if (!seq) return; if (seq.paused) resumeSeq(); else pauseSeq(); });
  $('pl-stop').addEventListener('click', stopAll);
  $('pl-rate').addEventListener('click', function () { setRate(RATES[(RATES.indexOf(settings.rate) + 1) % RATES.length]); });
  $('pl-rep').addEventListener('click', function () { setRep(REPS[(REPS.indexOf(settings.rep) + 1) % REPS.length]); });

  $('surah-open').addEventListener('click', openSurahs);
  $('prev').addEventListener('click', function () { if (surah > 1) openSurah(surah - 1); });
  $('next').addEventListener('click', function () { if (surah < 114) openSurah(surah + 1); });
  $('settings-open').addEventListener('click', openSettings);
  $('hint-x').addEventListener('click', hideHint);
  $('retry').addEventListener('click', function () { if (index) openSurah(surah || 1); else start(); });

   
  if (load('hint', '') === '1') { var h = $('hint'); if (h) h.remove(); }
  applySize(); applyAudioSettings();
  function start() {
    $('error').hidden = true; $('verses').hidden = false;
    fetch('/islam/words/data/index.json?v=5aaf1f240453').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (json) {
      index = json;
      var m = /^#(\d{1,3})(?::(\d{1,3}))?$/.exec(location.hash);
      if (m) openSurah(Number(m[1]), false, m[2] ? Number(m[2]) : 0);
      else openSurah(Number(load('surah', 1)));
    }).catch(function () {
      $('error').hidden = false; $('surah-name').textContent = 'كلمة كلمة'; $('surah-meta').textContent = '';
      $('verses').hidden = true;
    });
  }
  start();
})();
 
