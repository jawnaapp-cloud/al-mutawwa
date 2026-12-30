 
 
 
 
 
 
 
 
 
 
 
 
(function () {
  'use strict';
   
  var QUL = { 1: 'ikhlas', 28: 'falaq', 29: 'nas' }, QV = {'h76-ikhlas.mp3': 'c104aebfa750', 'h76-falaq.mp3': '24e097c287ba', 'h76-nas.mp3': '006d7e611c47', 'nufais/h76m-ikhlas.mp3': '69bc11fbcb26', 'nufais/h76m-falaq.mp3': '070ebbaf5806', 'nufais/h76m-nas.mp3': 'f1a903c8d4da', 'nufais/h76e-ikhlas.mp3': '2414a34bfce8', 'nufais/h76e-falaq.mp3': 'a7d02b7e6b91', 'nufais/h76e-nas.mp3': 'ad9184dc0f33'};
  (window.FawzAdhkarMedia || []).forEach(function (v) {
    ['m', 'e'].forEach(function (w) {
      var clips = v.clips || (v.clips = {}), base = v.id === 'default' ? 'h76-' : v.id === 'nufais' ? 'nufais/h76' + w + '-' : '';
      if (base) Object.keys(QUL).forEach(function (zi) { var f = base + QUL[zi] + '.mp3'; clips['c0' + w + ':' + zi] = '/islam/adhkar/audio/' + f + '?v=' + QV[f]; });
    });
  });
  var KEY = 'jawna.adhkar.';
  var BASE = '/islam/adhkar/';
  var V = '?v=5-n99';  
  var $ = function (id) { return document.getElementById(id); };
  var UI = window.JawnaUI;
  var DIG = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/\d/g, function (d) { return DIG[d]; }); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function load(k, fb) { try { var v = localStorage.getItem(KEY + k); return v == null ? fb : JSON.parse(v); } catch (e) { return fb; } }
   
  var FZS = window.FawzSave || (window.FawzSave = (function () {
    var said = 0;
    function tell() {
      if (Date.now() - said < 10000) return; said = Date.now();
      var a = (document.documentElement.lang || 'ar').indexOf('ar') === 0;
      try { if (window.JawnaUI && window.JawnaUI.toast) window.JawnaUI.toast(a ? 'مساحة الجهاز ممتلئة، لم يُحفظ التغيير' : 'Phone storage is full. The change was not saved.', { icon: 'info' }); } catch (_) {}
    }
    return function (k, text, quiet) {
      var s; try { s = window.localStorage; if (!s) return false; } catch (e) { return false; }
      for (var attempt = 0; attempt < 2; attempt++) {
        try { s.setItem(k, text); return true; } catch (e) {}
      }
      if (!quiet) tell(); return false;
    };
  })());
  function save(k, v, quiet) { return FZS(KEY + k, JSON.stringify(v), quiet); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ji(name, cls) { return UI ? UI.icon(name, cls) : ''; }
  function svg(paths, cls) { return '<svg class="icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + paths + '</svg>'; }
  function buzz(p) {   if(window.FawzAdhkar2&&FawzAdhkar2.on())return FawzAdhkar2.buzz(p); try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
  function toast(t, icon) { if (UI) UI.toast(t, icon ? { icon: icon } : undefined); }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function daysAgo(n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function toInt(v) { var n = parseInt(String(v).replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 1776); })  .replace(/[٠-٩]/g, function (d) { return DIG.indexOf(d); }).replace(/[^\d]/g, ''), 10); return isFinite(n) ? n : 0; }
  function bare(s) { return String(s).replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي'); }
  function times(n) { return L(n === 1 ? 'مرة واحدة' : n === 2 ? 'مرتان' : ar(n) + (n <= 10 ? ' مرات' : ' مرة'), n === 1 ? 'Once' : n === 2 ? 'Twice' : n + ' times'); }  
  function countWord(n) { var na = false; try { na = !!(window.JawnaSettings && JawnaSettings.lang() !== 'ar'); } catch (x) {} return ar(n) + (n === 1 ? ' ذكر' : n === 2 && !na ? ' ذكران' : n <= 10 ? ' أذكار' : ' ذكرًا'); }  
  function dayWord(n, g) { return n === 1 ? 'يوم واحد' : n === 2 ? (g && window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'ar' ? 'يومين' : 'يومان')   : ar(n) + (n <= 10 ? ' أيام' : ' يومًا'); }
  function pretty(x) { return x.replace(/([:،])\(\(/g, '$1 ').replace(/\(\(\s*/g, '').replace(/\s*\)\)/g, '').replace(/^\(\s+([^()]*?)\s+\)(\.?)$/, '$1$2'); }      
  function short(x, n) { x = pretty(x).replace(/\s+/g, ' ').trim(); return x.length > n ? x.slice(0, n).replace(/\s\S*$/, '') + '…' : x; }
  function safeLink(v) { v = String(v || '').trim(); return /^\/(?!\/)[^\s"'<>]*$/.test(v) ? v : ''; }
  function surahName(s) { var M = window.JawnaQuranMeta; return (M && M.names && M.names[s - 1]) || (quran && quran.surahs[s - 1] && quran.surahs[s - 1].name) || ('سورة ' + ar(s)); }
  function artUrl(id) { var m = window.FawzAdhkarArt; return (m && m[id]) || BASE + 'img/' + id + '.webp?v=1'; }    

   
  var I = {
    chev: '<path d="m15 5-7 7 7 7"/>',
    tick: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16Z"/><path d="m13.5 6.5 4 4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12.5A1.5 1.5 0 0 0 8.5 21h7a1.5 1.5 0 0 0 1.5-1.5L18 7M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7"/>',
    beads: '<circle cx="12" cy="3.8" r="1.6"/><circle cx="16.6" cy="5.6" r="1.6"/><circle cx="18.6" cy="10" r="1.6"/><circle cx="7.4" cy="5.6" r="1.6"/><circle cx="5.4" cy="10" r="1.6"/><circle cx="16.4" cy="14.3" r="1.6"/><circle cx="7.6" cy="14.3" r="1.6"/><circle cx="12" cy="16.4" r="1.6"/><path d="M12 18v3.5M10.4 21.5h3.2"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M9 8h7M9 11.5h5"/>',
    text: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 12.5h8M8 16h5"/>',
    hisn: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8 7.5 9.5 4.3-1.5 7.5-4.9 7.5-9.5V6Z"/><path d="M9 12h6M9 15h4"/>'
  };
  var HEART = '<svg class="ji" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.2s-7.6-4.6-9.2-9.3C1.7 7.6 3.9 4.4 7.3 4.4c2 0 3.6 1.1 4.7 2.7 1.1-1.6 2.7-2.7 4.7-2.7 3.4 0 5.6 3.2 4.5 6.5-1.6 4.7-9.2 9.3-9.2 9.3Z"/></svg>';

  var data = null, col = null, SRC = {}, QMAP = {}, FADL = {}, META = {};
   
  var FADL_EN = {};
  var FADL_SHORT_EN = {};
  function notAr() { try { return !!(window.JawnaSettings && JawnaSettings.lang() !== 'ar'); } catch (x) { return false; } }
  function fadlEn(id) { return notAr() && FADL_EN[id] || ''; }
  var CATS = {}, OWNER = {}, QUICK = {};
  var quran = null, quranP = null, snips = null, snipsP = null;

   
   
   
  

  var PROG_GRACE = 3 * 3600e3;
  function progRecent() { return !!(prog && prog.t && Date.now() - prog.t < PROG_GRACE && Date.now() >= prog.t); }
  var prog = load('progress', null); if (!prog || typeof prog.c !== 'object' || (prog.day !== dayKey() && !progRecent())) prog = { day: dayKey(), c: {} };
  function freshDay() { if (prog.day !== dayKey()) { if (cur && cur.items && progRecent() && cur.items.some(function (it) { return prog.c[it.key]; })) return true; prog = { day: dayKey(), c: {} }; save('progress', prog); } return false; }
    window.addEventListener('jawna-xsync-change',function(){if(!window.JawnaXSync||!JawnaXSync.enabled())return;prog=load('progress',prog);TS=load('tasbih.v2',TS);W=load('wird.v1',W);if(data){freshDay();refreshDaily();if(cur&&cur.kind)try{drawCatBody();}catch(_){}try{tDraw();}catch(_){}}});
  function saveProg() { prog.t = Date.now(); save('progress', prog); wirdSnap(); }
  document.documentElement.style.setProperty('--zs','calc(1.222222222rem * var(--fawz-legacy,1))');
   
  var showDiacritics = load('tashkeel', false) === true;
  var AD_MARKS = /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u08d3-\u08ff]/g;
  var adDisplaySelector = '.zx:not(.zq-only),.ad-fav__t,.wi-body b,.t-phrase,.t-items button';
  var adDisplayFrame = 0;
  function adhkarDisplayText(text) {
    if (showDiacritics) return text;
     
    return String(text).normalize('NFC').replace(AD_MARKS, '');
  }
  function applyAdhkarDisplay() {
    adDisplayFrame = 0;
    document.documentElement.setAttribute('data-adhkar-tashkeel', showDiacritics ? 'on' : 'off');
    document.querySelectorAll(adDisplaySelector).forEach(function (box) {
      var walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), node;
      while ((node = walk.nextNode())) {
        if (node.parentElement.closest('.zq,.zq-only,.ayn,[data-adhkar-canonical]')) continue;
        var old = node.nodeValue;
        if (node._adLast !== old || node._adRaw == null) node._adRaw = old;
        var next = adhkarDisplayText(node._adRaw); node._adLast = next;
        if (old !== next) node.nodeValue = next;
      }
    });
  }
  function scheduleAdhkarDisplay() {
    if (!adDisplayFrame) adDisplayFrame = requestAnimationFrame(applyAdhkarDisplay);
  }
  function adhkarDisplayNode(node) {
    var n = node.nodeType === 1 ? node : node.parentElement;
    return !!(n && (n.closest(adDisplaySelector) || (n.querySelector && n.querySelector(adDisplaySelector))));
  }
  function watchAdhkarDisplay() {
    new MutationObserver(function (changes) {
      if (changes.some(function (m) {
        if (m.type === 'characterData') return adhkarDisplayNode(m.target);
        return Array.prototype.some.call(m.addedNodes, adhkarDisplayNode);
      })) scheduleAdhkarDisplay();
    }).observe(document.body, {childList:true,subtree:true,characterData:true});
    function readChoice() { var value = load('tashkeel', false) === true; if (value !== showDiacritics) { showDiacritics = value; scheduleAdhkarDisplay(); } }
    window.addEventListener('storage', function (e) { if (!e.key || e.key === KEY + 'tashkeel') readChoice(); });
    window.addEventListener('focus', readChoice);
    scheduleAdhkarDisplay();
  }
   
   
   
  var LATIN_WORDS = ('الذُّنوبَ>الذُّنُوبَ|السّمَاءِ>السَّمَاءِ|الْمُشرِكِينَ>الْمُشْرِكِينَ|شَاء>شَاءَ|أَسْتَغيثُ>أَسْتَغِيثُ|لأُوْلِي>لِأُلِي|الألْبَابِ>الأَلْبَابِ|الأبْرَارِ>الأَبْرَارِ|الأمْرَ>الأَمْرَ' +
    '|وَعَدتَّنَا>وَعَتَّنَا|لأُكَفِّرَنَّ>لَأُكَفِّرَنَّ|وَلأُدْخِلَنَّهُمْ>وَلَأُدْخِلَنَّهُمْ|أُوْلَئِكَ>أُلَائِكَ|شَريكَ>شَرِيكَ|اغْفرْ>اغْفِرْ|لي>لِي|ما>مَا|اغْسِلْني>اغْسِلْنِي|ذُنُوبي>ذُنُوبِي|وَأَتوبُ>وَأَتُوبُ' +
    '|مُسْتَقيمٍ>مُسْتَقِيمٍ|وَمحَمَّدٌ>وَمُحَمَّدٌ|سُبُّوُحٌ>سُبُّوحٌ|سُبوحٌ>سُبُّوحٌ|كَثيراً>كَثِيراً|أَحْسنُ>أَحْسَنُ|الْخَالِقينَ>الْخَالِقِينَ|عُقوبَتِكَ>عُقُوبَتِكَ|وَرَسولُهُ>وَرَسُولُهُ|أَعوذُ>أَعُوذُ|وَأَعوذُ>وَأَعُوذُ' +
    '|الغَفورُ>الْغَفُورُ|الرَّحيمُ>الرَّحِيمُ|الرَّحِّيمُ>الرَّحِيمُ|يولَدْ>يُولَدْ|يَكنْ>يَكُنْ|بِأَنَّي>بِأَنِّي|أَللَّهُ>اللَّهُ|كلِّ>كُلِّ|السّلامِ>السَّلَامِ|ثمَّ>ثُمَّ|بأْسَ>بَأْسَ|وَكَبيرِنَا>وَكَبِيرِنَا|أَسْاَلُ>أَسْأَلُ' +
    '|الْمُسْتَقدِمِينَ>الْمُسْتَقْدِمِينَ|وَالْمُسْتأْخِرِينَ>وَالْمُسْتَأْخِرِينَ|وَالْخَليفَةُ>وَالْخَلِيفَةُ|وإذا>وَإِذَا|وَنورَهُ>وَنُورَهُ|وَنورَهَا>وَنُورَهَا|الْعَزيزُ>الْعَزِيزُ|ويَقُومُ>وَيَقُومُ|نعْبُدُ>نَعْبُدُ|نَسْتَعينُكَ>نَسْتَعِينُكَ' +
    '|يَكْفرُكَ>يَكْفُرُكَ|ربَّ>رَبَّ|وَالْمَلاَئِكةُ>وَالْمَلَائِكَةُ|بكَلِمَاتِ>بِكَلِمَاتِ|فيهَا>فِيهَا|يَظُّنُّونَ>يَظُنُّونَ|وَعَلاَنِيَّتَهُ>وَعَلَانِيَتَهُ|للَّهِ>لِلَّهِ|أَهلَ>أَهْلَ|الْخَلقِ>الْخَلْقِ|الْحَمدُ>الْحَمْدُ|اهزِمْهُمْ>اهْزِمْهُمْ' +
    '|استَقَلَّتْ>اسْتَقَلَّتْ|تَوَكَّلتُ>تَوَكَّلْتُ|أَسْلَمتُ>أَسْلَمْتُ|أَكبَرُ>أَكْبَرُ|فارْحَمْهَا>فَارْحَمْهَا|دَاوُدَ>دَاوُودَ|السَّمَوَاتِ>السَّمَاوَاتِ|السَّمَواتِ>السَّمَاوَاتِ|هَذَا>هَاذَا|هَذا>هَاذَا|هَذِهِ>هَاذِهِ|ذَلِكَ>ذَالِكَ|وَبِذَلِكَ>وَبِذَالِكَ' +
    '|لَكِنِ>لَاكِنِ|رَحْمَنُ>رَحْمَانُ|لاِ>لَا|مائة>مِائَةَ|مائةَ>مِائَةَ|مرَّةٍ>مَرَّةٍ|مرَّةً>مَرَّةً|مرَّاتٍ>مَرَّاتٍ|مرَّات>مَرَّاتٍ|عشرَ>عَشْرَ|واحدةً>وَاحِدَةً|عندَ>عِنْدَ|إذا>إِذَا|أصبحَ>أَصْبَحَ|أمسى>أَمْسَى|ثلاثَ>ثَلَاثَ|ثلاث>ثَلَاثَ|ثلاثاً>ثَلَاثاً|أربعَ>أَرْبَعَ')
    .split('|').reduce(function (m, p) { p = p.split('>'); m[p[0].normalize('NFC')] = p[1]; return m; }, {});
   
  var LATIN_EVENING = ('' +
    'وَبِكَ أَصْبَحْنَا نَحْيَا نَمُوتُ وَإِلَيْكَ الْمَصِيرُ عَلَى فِطْرَةِ الْإِسْلَامِ أَمْسَيْتُ بِي').split(' ').reduce(function (m, w) { m[w.replace(/[\u064b-\u0652]/g, '')] = w; return m; }, {});
  function latinReading(source, doubts) {
    var MARK = /[\u064b-\u0652\u0670]/;
     
     
    if (!MARK.test(source)) {
      var dua = '';
      if (source === dua.replace(/[\u064b-\u0652]/g, '')) source = dua;
    }
    var letters = 'ءأإؤئبتثجحخدذرزسشصضطظعغفقكلمنهويةاٱىآ', silent = '\u06df';
    var sounds = 'ʾ ʾ ʾ ʾ ʾ b t th j ḥ kh d dh r z s sh ṣ ḍ ṭ ẓ ʿ gh f q k l m n h w y'.split(' ');
    var vowels = {'\u064e':'a','\u064f':'u','\u0650':'i','\u064b':'an','\u064c':'un','\u064d':'in','\u0670':'ā','\u06e5':'ū','\u06e6':'ī'};
     
    var input = source.replace(/^الحمد لله وحده ، والصلاة والسلام على من لا نبي بعده$/, 'الْحَمْدُ لِلَّهِ وَحْدَهُ، وَالصَّلَاةُ وَالسَّلَامُ عَلَى مَنْ لَا نَبِيَّ بَعْدَهُ')
      .replace(/بسم الله الرحمن الرحيم/g, 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ')
      .replace(/صلى الله عليه وسلم|- ﷺ -|ﷺ/g, 'صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ')
      .replace(/\[\s*وإذا أمسى قال[^\]]*\]?/g, function (note) {
        return note.replace(/[\u0621-\u0652]+/g, function (w) { return LATIN_EVENING[w.replace(/[\u064b-\u0652]/g, '')] || w; });
      });
    if (!MARK.test(input)) return '';
    var uncertain = false;
    var text = input.replace(/\u0627\u0653/g, 'ا').normalize('NFC')
      .replace(/\u0640([\u064b-\u0652\u0670]*)\u0654/g, 'ء$1').replace(/\u0640/g, '')
      .replace(/[\u0621-\u063a\u0641-\u065f\u0670\u0671\u06d6-\u06dc\u06df-\u06ed]+/g, function (word) {
        word = (LATIN_WORDS[word] || word).replace(/لاَ(\u0651?)/g, 'لَ$1ا').replace(/إل/g, 'إِل');
        var out = '', doubt = !MARK.test(word);
        var units = word.match(/[\u0621-\u063a\u0641-\u064a\u0671][\u064b-\u065f\u0670\u06d6-\u06dc\u06df-\u06ed]*/g) || [];
        if (!units.length) return '';
        units.forEach(function (unit, i) {
          var ch = unit[0], next = units[i+1] || '', prev = units[i-1] || '', v = '', c = sounds[letters.indexOf(ch)];
          var double = i > 0 && unit.includes('\u0651'), still = /[\u0652\u06e1]/.test(unit);  
          var tan = /\u064b/.test(prev), carrier = /^[اى].*\u064b/.test(next);
          for (var j = 1; j < unit.length; j++) v = vowels[unit[j]] || v;
          if (unit.includes(silent)) return;
          if (ch === 'آ') { out = !next || /^[ءأؤئ]/.test(next) ? out.replace(/a$/, '') + 'ā' : out + 'ʾā'; return; }
          if (ch === 'ة') c = v ? 't' : 'h';
          if (ch === 'ى' && (double || still || (v && /\u0650/.test(prev)))) c = 'y';
          else if (ch === 'ا' || ch === 'ٱ' || ch === 'ى') {
            if (!i) {
              var u = (/[\u0652\u06e1]/.test(next) || /^ن$/.test(next)) && /\u064f/.test(units[2] || '') && !/^(?:بْن|سْم)/.test(next + units[2]);
              out += v || (/^ل/.test(next) ? 'a' : u ? 'u' : 'i');
            } else if (ch === 'ى' && /i$/.test(out)) out = out.slice(0,-1) + 'ī';
            else if (v === 'an') out = out.replace(/a$/, '') + 'an';
            else if (tan || ch === 'ٱ' || /[iu]$/.test(out)) return;
            else if (i === 1 && /^[وفبك]/.test(prev) && (/[\u0651\u0652]/.test(next) || (/^[لن]/.test(next) && !/[\u064b-\u0650]/.test(next)))) return;
            else if (ch === 'ا' && prev[0] === 'و' && !next && !/\u064e/.test(prev)) return;
            else out = out.replace(/a$/, '') + 'ā';
            return;
          }
          if (ch === 'و' && v === 'ā' && !/\u064e/.test(unit)) { out = out.replace(/a$/, '') + 'ā'; return; }
          if (!v && !double && !carrier && ((ch === 'و' && /u$/.test(out)) || (ch === 'ي' && /i$/.test(out)))) {
            out = out.slice(0,-1) + (ch === 'و' ? 'ū' : 'ī'); return;
          }
          var article = ch === 'ل' && !v && (/^[اٱ]/.test(prev) || (i < 3 && /^ل.*\u0650/.test(prev)));
          if (article && next.includes('\u0651')) return;
          if (ch === 'ل' && /^ل/.test(prev) && /^ه/.test(next) && /^ه[^\u0621-\u064a]*(?:م[^\u0621-\u064a]*)?$/.test(units.slice(i+1).join('')) && (prev.includes('\u0650') || /^[اٱ]/.test(units[i-2] || ''))) {
            v = 'ā'; double = prev.includes('\u0650') || double;
          }
          if (ch === 'ل' && v === 'a' && /^ه/.test(next) && /^إ/.test(prev)) v = 'ā';
           
          if (!v && !still && !article && !carrier && !/^[اىآ]/.test(next) && next && ch !== 'ن' && !(/[وي]/.test(ch) && /a$/.test(out))) doubt = true;
          out += (double ? c + c : c) + v;
        });
        if (doubt) { uncertain = true; if (doubts) doubts.push(word); }
        return out;
      })
      .replace(/﴿([\d٠-٩۰-۹]+)﴾/g, function (_, n) { return '(' + n.replace(/\D/g, function (d) { return d.charCodeAt(0) & 15; }) + ')'; })
      .replace(/[﴿﴾]/g, ' ').replace(/،/g, ', ').replace(/؛/g, '; ').replace(/؟/g, '?').replace(/۝/g, ' · ')
      .replace(/([:)\].])(?=[[(\u02be\u02bfa-z\u0101-\u1eff])/g, '$1 ').replace(/\s+/g, ' ').replace(/ ([,;.])/g, '$1').replace(/([[(]) | (?=[\])])/g, '$1').trim();
    return uncertain ? '' : text;
  }
  var showLatin = load('latin', false) === true;
  function latinLine(p) {
    var old = p.parentNode.querySelector('.z-latin');
    if (old) old.remove();
    if (!showLatin || !p._dhikr || p.hasAttribute('data-q')) return;
    var it = p._dhikr, text = plainText(it);
    var latin = latinReading(it.kind === 'h' ? zCnt(text, it.n) : text);
    if (!latin) return;
    var line = el('p', 'z-mean z-latin', latin);
    line.dir = 'ltr'; line.lang = 'ar-Latn'; line.setAttribute('data-no-i18n', '');
    p.after(line);
  }
  function latinControl(box) {
    var row = el('label', 'ad-tool');
    row.appendChild(el('span', '', L('لاتيني', 'Latin script')));
    var sw = toggle(showLatin, function (on) {
      if (!save('latin', on)) { sw.checked = showLatin; return; }
      refreshLatin(on);
    });
    sw.id = 'ad-latin'; row.appendChild(sw);
    row.style.marginBottom = '8px'; box.prepend(row);
  }
  function refreshLatin(on) {
    showLatin = on;
    if ($('ad-latin')) $('ad-latin').checked = on;
    document.querySelectorAll('#cat-body .zx').forEach(latinLine);
    if (akpOn()) akpFitAll();
  }
  window.addEventListener('storage', function (e) {
    if (e.key === KEY + 'latin' || !e.key) refreshLatin(load('latin', false) === true);
  });
  function adhkarDiacriticsControl() {
    var row = el('label', 'ad-diacritics j-row'); row.setAttribute('data-no-i18n', '');
    var title = L('إظهار الحركات', 'Show diacritics');
    row.appendChild(el('span', 'j-row__body', title));
    var sw = toggle(showDiacritics, function (on) {
      showDiacritics = on; save('tashkeel', on); sw.setAttribute('aria-checked', String(on));
      applyAdhkarDisplay(); if (akpOn()) akpFitAll();  
      window.dispatchEvent(new CustomEvent('jawna-adhkar-display', {detail:{showDiacritics:on}}));
    });
    sw.id = 'adhkar-tashkeel'; sw.setAttribute('aria-label', title); sw.setAttribute('aria-checked', String(showDiacritics));
    row.appendChild(sw); return row;
  }

  var fav = load('fav', []); if (!Array.isArray(fav)) fav = [];
  function isFav(id) { return fav.indexOf(id) >= 0; }
  function toggleFav(id) { var i = fav.indexOf(id), next = fav.slice(); if (i >= 0) next.splice(i, 1); else next.unshift(id); if (!save('fav', next)) return null; fav = next; return i < 0; }

   
  function setFor(ci, w) {
    var ch = data.chapters[ci], items = [];
    ch.z.forEach(function (z, zi) { if (z && !z.noteOnly && (!w || !z.w || z.w === w)) items.push(zi); });
    return { ci: ci, w: w || '', pre: 'c' + ci + (w || ''), items: zSort(ci, items, w || '') };  
  }
   
  function zLive(ci) { var ch = data.chapters[ci], a = []; if (ch) ch.z.forEach(function (z, zi) { if (z && !z.noteOnly) a.push(zi); }); return zSort(ci, a, ''); }  
  function doneCount(s) { var ch = data.chapters[s.ci]; return s.items.filter(function (zi) { return (prog.c[s.pre + ':' + zi] || 0) >= ch.z[zi].n; }).length; }
  function setTitle(ci, w) { var c = w === 'm' ? CATS.morning : w === 'e' ? CATS.evening : null; return c ? c.t : data.chapters[ci].t; }
   
  var ZORDER = {
    '0m': [0,1,28,29,2,3,4,5,6,7,8,9,10,11,12,13,14,15,30,31,19,20,21,16,24,25,26,18,23],
    '0e': [0,1,28,29,2,3,4,5,6,7,8,9,10,11,12,13,14,15,22,30,31,21,16,24,25,26,18,23],
    0: [27,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,28,29,30,31],
    1: [0,1,2,3,4,5,6,13,14,15,8,9,10,12],
    2: [0,2,3,1],
    26: [0,1,2,8,9,10,11,4,5,6,7]
  };
   
  var ZPIN = { 106: 'all', 12: 'all', 25: [0], 26: [0] }, ZLAST = { 1: [12] }, ZMUL = { '1:7': 100, '1:13': 100, '26:8': 100 };
  var ZCHAIN = { 1: [[13,14,15]], 26: [[8,9,10,11]] };  
  function zCost(ci, zi, w, n) {
    try { var x = zNotes(hisnPeriodText({ ci: ci, zi: zi, w: w || '' }), data.chapters[ci].z[zi].n, w || '').x.replace(/\[\s*وإذا أمسى[^\]]*\]/g, '');
      return zNorm(x).split(' ').filter(Boolean).length * n; } catch (e) { return 0; }
  }
  function zSort(ci, zs, w) {
    var fixed = ZORDER[String(ci) + (w || '')] || ZORDER[ci];
    if (fixed) return fixed.filter(function (zi) { return zs.indexOf(zi) >= 0; });
    if (!data || ZPIN[ci] === 'all') return zs;
    var pin = ZPIN[ci] || [], last = ZLAST[ci] || [], ch = data.chapters[ci];
    var head = zs.filter(function (zi) { return pin.indexOf(zi) >= 0; }), tail = zs.filter(function (zi) { return last.indexOf(zi) >= 0; });
    var mid = zs.filter(function (zi) { return pin.indexOf(zi) < 0 && last.indexOf(zi) < 0; }).map(function (zi, i) { var n = ZMUL[ci + ':' + zi] || ch.z[zi].n; return { zi: zi, i: i, big: n >= 100 ? 1 : 0, c: zCost(ci, zi, w, n) }; });
    mid.sort(function (a, b) { return a.big - b.big || a.c - b.c || a.i - b.i; });
    var r = head.concat(mid.map(function (o) { return o.zi; }), tail);
    (ZCHAIN[ci] || []).forEach(function (chn) {  
      var at = -1; r.forEach(function (x, k) { if (at < 0 && chn.indexOf(x) >= 0) at = k; });
      if (at < 0) return;
      var keep = chn.filter(function (x) { return r.indexOf(x) >= 0; });
      var before = r.slice(0, at).filter(function (x) { return chn.indexOf(x) < 0; });
      r = before.concat(keep, r.slice(at).filter(function (x) { return chn.indexOf(x) < 0; }));
    });
    return r;
  }
   
  var ZN_CNT = { 'مره واحده': 1, 'مره': 1, 'مرتين': 2, 'مرتان': 2, 'ثلاث مرات': 3, 'ثلاثا': 3, 'اربع مرات': 4, 'خمس مرات': 5, 'سبع مرات': 7, 'عشر مرات': 10, 'مائه مره': 100, 'مئه مره': 100 };
  function zNorm(s) { return String(s).replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[.,،؛:!«»\-–]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function zNoteKind(c, n, w) {
    var b = zNorm(c), m = /^(?:يفعل ذلك )?(مره واحده|مرتين|مرتان|ثلاث مرات|ثلاثا|اربع مرات|خمس مرات|سبع مرات|عشر مرات|مائه مره|مئه مره|مره)(?: (.+))?$/.exec(b), cnt = null, rest = '';
    if (m) { cnt = ZN_CNT[m[1]]; rest = m[2] || ''; } else if (/^(اذا اصبح|اذا امسي|في اليوم|(بعد|عند|عقب) .+)$/.test(b)) rest = b; else return null;
    return { keep: (cnt != null && cnt !== n) || (!!rest && !(w === 'm' && rest === 'اذا اصبح') && !(w === 'e' && rest === 'اذا امسي')) };
  }
  function zNotes(x, n, w) {
    x = String(x || ''); var out = { x: x, notes: [] };
    var i = x.lastIndexOf('))'), j = x.lastIndexOf('﴾'), cut = Math.max(i >= 0 ? i + 2 : -1, j >= 0 ? j + 1 : -1);
    if (cut < 0) return out;
    var tail = x.slice(cut); if (!tail.trim() || /\(\(|\[|\]|﴿|«/.test(tail)) return out;
    var re = /\(([^()]*)\)|([^()]+)/g, t, or = false, notes = [];
    while ((t = re.exec(tail))) {
      var c = t[1] != null ? t[1] : t[2], b = zNorm(c);
      if (!b) continue;
      if (t[1] == null && b === 'او') { or = true; continue; }
      var k = zNoteKind(c, n, w); if (!k) return out;
      if (k.keep) notes.push((or ? 'أو ' : '') + c.replace(/^[\s.،,]+|[\s.،,]+$/g, ''));
      or = false;
    }
    out.x = x.slice(0, cut) + '.'; out.notes = notes; return out;
  }
  function zEnNotes(s) { return String(s || '').replace(/\s*[([](?:(?:recite )?(?:once|twice|thrice|three|four|seven|ten|one hundred|a hundred)(?: times)?[^()[\]]{0,40}|in the morning|in the evening|he would do this three times\.?)[)\]]\.?\s*$/i, ''); }

   
   
  function hisnItem(ci, zi, w) { var z = data.chapters[ci].z[zi]; return { id: ci + ':' + zi, key: 'c' + ci + (w || '') + ':' + zi, n: z.n, kind: 'h', ci: ci, zi: zi, w: w || '' }; }
   
  var TXP = {};
  function txSurah(s) {
    var l = ''; try { l = JawnaSettings.lang(); } catch (e) {}
    var ed = { fr: 'fr-hamidullah', id: 'id-kemenag', bn: 'bn-khan' }[l] || 'en-sahih';
    var k = ed + s; if (!TXP[k]) TXP[k] = fetch('/quran/data/tx/' + ed + '/' + ('00' + s).slice(-3) + '.json?v=2026-10-08').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (a) { if (!Array.isArray(a)) throw 0; return { a: a, lang: ed.split('-')[0] }; });
    TXP[k].catch(function () { delete TXP[k]; });
    return TXP[k];
  }
  function txFill(node, q, nums) {
    txSurah(q.s).then(function (t) {
      var out = []; for (var n = q.a; n <= (q.b || q.a); n++) { var x = t.a[n - 1]; if (typeof x === 'string' && x.trim()) out.push((nums && (q.b || q.a) > q.a ? '(' + n + ') ' : '') + x.trim()); }
      if (!out.length) throw 0; node.lang = t.lang; node.dir = /^(ur|fa|ps|ku|sd|ug|pa)$/.test(t.lang) ? 'rtl' : 'ltr';   node.textContent = out.join(' '); node.hidden = false;
    }).catch(function () { node.remove(); });
  }
  function quranItem(q) { var id = 'q' + q.s + ':' + q.a + (q.b > q.a ? '-' + q.b : ''); return { id: id, key: id, n: 1, kind: 'q', q: q }; }
  function sunnahItem(h) { return { id: h.id || 'h' + h.n, key: h.id || 'h' + h.n, n: 1, kind: 's', h: h }; }
  function itemDone(it) { return (prog.c[it.key] || 0) >= it.n; }
  function itemById(id) {
    var m;
    var recorded = recordingItem(id); if (recorded) return recorded;
    if ((m = /^(\d+):(\d+)$/.exec(id)) && data.chapters[m[1]] && data.chapters[m[1]].z[m[2]] && !data.chapters[m[1]].z[m[2]].noteOnly) return hisnItem(+m[1], +m[2]);
    if ((m = /^q(\d+):(\d+)(?:-(\d+))?$/.exec(id))) {
      var all = col.quran.slice(); col.cats.forEach(function (c) { if (c.q) all = all.concat(c.q); });
      var q = all.filter(function (x) { return x.s === +m[1] && x.a === +m[2] && x.b === (m[3] ? +m[3] : +m[2]); })[0];
      if (q) return quranItem(q);
    }
    if ((m = /^h(\d+)(?:-[a-z]+)?$/.exec(id))) { var h = col.sunnah.h.filter(function (x) { return (x.id || 'h' + x.n) === id; })[0]; if (h) return sunnahItem(h); }
    return null;
  }
   
  function chapterGroup(ci, w, title) {
    var items = setFor(ci, w).items.map(function (zi) { return hisnItem(ci, zi, w); });
    if (ci === 1 && CATS.sleep && CATS.sleep.q) {
       
      var last = items.filter(function (it) { return it.zi === 12; });
      items = items.filter(function (it) { return it.zi !== 12; }).concat(CATS.sleep.q.map(quranItem), last);
    }
    return { t: title || setTitle(ci, w), ci: ci, w: w || '', items: items };
  }
  function catGroups(c) { return readerGroups(edits(c.id, catGroups0(c)), c.id === 'morning' ? 'm' : c.id === 'evening' ? 'e' : ''); }  
  function recordingItem(id) {
    var R = window.JawnaAdhkarReaders, v = R && R.data(), extra = v && (v.extras || []).filter(function (x) { return x.id === id; })[0];
    return extra ? {id:extra.id,key:extra.id,n:extra.n,kind:'v',h:{t:L('من التسجيل', 'From the recording'),x:extra.x},recording:extra,voice:v} : null;
  }
  function readerGroups(groups, w) {
    var R = window.JawnaAdhkarReaders, v = R && R.data(), order = w && v && v.order && v.order[w];
    if (!order) return groups;
    var original = flat(groups), used = {}, arranged = [];
    order.forEach(function (id) {
      var it = typeof id === 'number' ? original.filter(function (x) { return x.kind === 'h' && x.ci === 0 && x.zi === id; })[0] : recordingItem(id);
      if (it && !used[it.key]) { used[it.key] = true; arranged.push(it); }
    });
     
    original.forEach(function (it) { if (!used[it.key]) arranged.push(it); });
    return [{t:groups[0] && groups[0].t || '',ci:0,w:w,items:arranged}];
  }
  function catGroups0(c) {
    var g = [];
    if (c.set) g.push({ t: c.t, ci: c.set[0], w: c.set[1], items: setFor(c.set[0], c.set[1]).items.map(function (zi) { return hisnItem(c.set[0], zi, c.set[1]); }) });
    else if (c.id === 'evening') g.push({ t: c.t, ci: 0, w: 'e', items: setFor(0, 'e').items.map(function (zi) { return hisnItem(0, zi, 'e'); }) });
    else (c.c || []).forEach(function (ci) { var group = chapterGroup(ci, ''); if (group.items.length) g.push(group); });
    if (c.kind === 'quran') g.push({ t: c.t, items: col.quran.map(quranItem) });
    if (c.kind === 'sunnah') {
      g.push({ t: 'أدعية من السنة', items: col.sunnah.h.map(sunnahItem) });
      g.push({ t: 'من حصن المسلم', items: col.sunnah.z.map(function (id) { return itemById(id); }).filter(Boolean) });
    }
    if (c.q && c.id !== 'sleep') g[c.qf ? 'unshift' : 'push']({ t: 'من القرآن الكريم', keep: !!c.qf, items: c.q.map(quranItem) });
    if (c.z) g.push({ t: 'من السنة', items: c.z.map(function (id) { return itemById(id); }).filter(Boolean) });
    if(c.exclude)g.forEach(function(gp){gp.items=gp.items.filter(function(it){return c.exclude.indexOf(it.id)<0;});});
    return g.filter(function (x) { return x.items.length; });
  }
  function flat(groups) { var a = []; groups.forEach(function (g) { a = a.concat(g.items); }); return a; }
   
   
   
  var LS = load('lists.v1', null); if (!LS || typeof LS !== 'object' || typeof LS.cats !== 'object') LS = { preset: 'hisn', cats: {} };
  var PRESETS = [
     
    { id: 'hisn', t: 'الأذكار المشهورة', en: 'Standard', s: 'أذكار حصن المسلم، والفضل والإرشادات في ملاحظات الأبواب', sen: 'Hisn recitations, with virtues and guidance in chapter notes' },
    { id: 'v2', t: 'الإصدار 2', en: 'Version 2', s: 'القائمة السابقة: الأذكار التي حديثها في مكتبة التطبيق فقط', sen: 'The earlier list: only adhkar whose hadith is in the app library' },
    { id: 'jami', t: 'الجامع', en: 'Al-Jami (complete)', s: 'الأذكار المشهورة مع أدعية من القرآن الكريم والسنة', sen: 'Standard plus duas from the Quran and Sunnah' }
  ];
   
  var FULL = null, BASEZ = null, ENB = null;
  function applyStd() {
    if (!FULL || !FULL.z || !data) return;
    var std = (LS.preset || 'hisn') !== 'v2', ks = Object.keys(FULL.z);
    if (!BASEZ) { BASEZ = {}; ks.forEach(function (k) { var p = k.split(':'), ch = data.chapters[p[0]]; BASEZ[k] = ch && +p[1] < ch.z.length ? ch.z[p[1]] : undefined; }); }
    if (EN && !ENB) { ENB = {}; ks.forEach(function (k) { ENB[k] = EN[k]; }); }
    ks.forEach(function (k) {
      var p = k.split(':'), ch = data.chapters[p[0]]; if (!ch || BASEZ[k] === undefined) return;
      ch.z[p[1]] = std ? FULL.z[k] : BASEZ[k];
      if (EN) { var e = std ? FULL.z[k].en : ENB[k]; if (e) EN[k] = e; else delete EN[k]; }
    });
     
    if (FULL.cats) Object.keys(FULL.cats).forEach(function (id) { var c = CATS[id]; if (!c) return; if (!c.c0) c.c0 = c.c; c.c = std ? FULL.cats[id] : c.c0; FULL.cats[id].forEach(function (ci) { if (OWNER[ci] == null) OWNER[ci] = id; }); });
  }
  function hasFull(groups) {  
    if (!FULL || !FULL.z) return false;
    if (cur && cur.kind === 'cat' && FULL.cats && FULL.cats[cur.cat.id]) return true;
    return groups.some(function (g) { return g.ci != null && Object.keys(FULL.z).some(function (k) { return +k.split(':')[0] === g.ci; }); });
  }
  function L(a, e) { try { return window.JawnaSettings && JawnaSettings.lang() === 'en' ? e : a; } catch (x) { return a; } }
  function LN(a, e) { try { return window.JawnaSettings && JawnaSettings.lang() !== 'ar' ? e : a; } catch (x) { return a; } }  
  function lsSave() { return save('lists.v1', LS); }
  function userItem(u) { return { id: u.id, key: u.id, n: u.n || 1, kind: 'u', h: { t: L('من أذكاري', 'My own'), x: u.x } }; }
  function listKeyOf() { if (!cur) return null; if (cur.kind === 'cat') return cur.cat.id; if (cur.kind === 'chapter') return cur.set.w ? (cur.set.w === 'm' ? 'morning' : 'evening') : 'c' + cur.set.ci; return null; }
   
  function editsBase(key, g) {
    var e = LS.cats[key] || {};
    if ((LS.preset || 'hisn') !== 'jami' && g.some(function (x) { return x.ci != null; })) g = g.filter(function (x) { return x.ci != null || x.keep; });
    g = g.slice();
    if (e.add && e.add.length) g.push({ t: L('أذكاري', 'My adhkar'), items: e.add.map(userItem) });
    return g;
  }
  function edits(key, g) {
    var hide = (LS.cats[key] && LS.cats[key].hide) || [];
    return editsBase(key, g).map(function (x) { return { t: x.t, ci: x.ci, w: x.w, items: x.items.filter(function (it) { return hide.indexOf(it.id) < 0; }) }; })
      .filter(function (x) { return x.items.length; });
  }
  function rawGroups() {
     
    if (cur.kind === 'cat') return catGroups0(cur.cat);
    var s = cur.set; return [chapterGroup(s.ci, s.w)];
  }
  function reopen() { var y = scrollY; if (cur.kind === 'cat') openCat(cur.cat.id); else openChapter(cur.set.ci, cur.set.w); scrollTo(0, y); }
  function editList() {
    var key = listKeyOf(); if (!key) return;
    var e = LS.cats[key] || (LS.cats[key] = { hide: [], add: [] }); e.hide = e.hide || []; e.add = e.add || [];
    var body = el('div');
    function draw() {
      body.textContent = '';
       
      body.appendChild(el('h3', 'fl', L('المجموعة (لكل القوائم)', 'Set (all lists)')));
       
      var rg0 = rawGroups(), same = !(rg0.some(function (x) { return x.ci != null; }) && rg0.some(function (x) { return x.ci == null; })) && !hasFull(rg0);  
      if (same) { var nt = el('p', 'j-section-footer', L('القائمتان متطابقتان هنا', 'Both sets give the same list here')); nt.style.margin = '0 0 18px'; body.appendChild(nt); }
      var pu = el('ul', 'j-list'); if (!same) PRESETS.forEach(function (p) {
        var li = el('li'), b = el('button', 'j-row'); b.type = 'button';
        var on = (LS.preset || 'hisn') === p.id;
        b.innerHTML = '<span class="j-row__body"><span class="j-row__title"></span><span class="j-row__sub"></span></span>' + (on ? '<span style="color:var(--j-tint)">' + ji('check') + '</span>' : '');
        b.querySelector('.j-row__title').textContent = L(p.t, p.en) + (p.id === 'hisn' ? L(' · الافتراضي', ' · default') : '');
        b.querySelector('.j-row__sub').textContent = L(p.s, p.sen);
        b.setAttribute('aria-pressed', String(on));
        b.addEventListener('click', function () { LS.preset = p.id; applyStd(); lsSave(); buzz(8); draw(); });  
        li.appendChild(b); pu.appendChild(li);
      });
      if (!same) body.appendChild(pu);
        if (shakeOk()) {
        body.appendChild(el('h3', 'fl', L('الحركة', 'Motion')));
        var shu = el('ul', 'j-list'), shl = el('li'), shr = el('label', 'j-row'), sht = el('span', 'j-row__body');
        sht.appendChild(el('span', 'j-row__title', L('هزّ الجوال للذكر التالي', 'Shake for the next dhikr')));
        sht.appendChild(el('span', 'j-row__sub', L('لكل القوائم', 'All lists')));
        shr.appendChild(sht); shr.appendChild(toggle(!!LS.shake, function (on) { LS.shake = on; lsSave(); shakeArm(); buzz(8); }));
        shl.appendChild(shr); shu.appendChild(shl); body.appendChild(shu);
      }
       
      var groups = editsBase(key, rawGroups()), all = flat(groups);
      body.appendChild(el('h3', 'fl', L('الأذكار في هذه القائمة', 'Adhkar in this list') + ' · ' + ar(all.filter(function (it) { return e.hide.indexOf(it.id) < 0; }).length) + '/' + ar(all.length)));
      var ul = el('ul', 'j-list');
      all.forEach(function (it) {
        var li = el('li'), row = el('div', 'j-row');
        row.innerHTML = '<span class="j-row__body"><span class="j-row__title" style="font-size:15px;line-height:1.5"></span><span class="j-row__sub"></span></span>';
        row.querySelector('.j-row__title').textContent = short(plainText(it).replace(/\[[^\]]*\]/g, ''), 90);
        row.querySelector('.j-row__sub').textContent = times(it.n) + (it.kind === 'u' ? ' · ' + L('من أذكاري', 'my own') : '');
        if (it.kind === 'u') {
          var del = el('button', 'j-icon-btn'); del.type = 'button'; del.style.color = 'var(--j-c-red)'; del.innerHTML = ji('trash'); del.setAttribute('aria-label', L('حذف', 'Delete'));
          del.addEventListener('click', function () {   confirmSheet(L('حذف الذكر', 'Delete this dhikr?'), short(plainText(it).replace(/\[[^\]]*\]/g, ''), 90), L('حذف', 'Delete'), function () { e.add = e.add.filter(function (u) { return u.id !== it.id; }); delete prog.c[it.key]; saveProg(); lsSave(); buzz(10); draw(); }); });
          row.appendChild(del);
        } else {
          row.appendChild(toggle(e.hide.indexOf(it.id) < 0, function (on) {
            e.hide = e.hide.filter(function (x) { return x !== it.id; }); if (!on) e.hide.push(it.id); lsSave(); draw();
          }));
        }
        li.appendChild(row); ul.appendChild(li);
      });
      Array.prototype.forEach.call(ul.children, function (li, i) { var sw = li.querySelector('input[type=checkbox]'); if (sw && all[i]) sw.setAttribute('aria-label', short(plainText(all[i]).replace(/\[[^\]]*\]/g, ''), 40)); });
      body.appendChild(ul);
       
      body.appendChild(el('h3', 'fl', L('إضافة ذكر', 'Add a dhikr')));
      var tx = input('', L('اكتب الذكر أو الدعاء…', 'Type the dhikr or dua…'), true); tx.rows = 3; tx.setAttribute('aria-label', L('نص الذكر', 'Dhikr text'));
      body.appendChild(tx);
      body.appendChild(el('label', 'fl', L('عدد المرات', 'Times')));
      var st = stepper(1, 1, 1000); body.appendChild(st);
      var addB = el('button', 'j-btn j-btn--block', L('إضافة إلى القائمة', 'Add to list')); addB.type = 'button'; addB.style.marginTop = '10px';
      addB.addEventListener('click', function () {
        var x = String(tx.value || '').replace(/\s+/g, ' ').trim().slice(0, 1500);
        if (!x) { tx.focus(); return; }
        e.add.push({ id: 'u' + uid(), x: x, n: st.get() }); if (!lsSave()) { e.add.pop(); return; } buzz(12); toast(L('أُضيف', 'Added'), 'check'); draw();
      });
      body.appendChild(addB);
       
      var rs = el('button', 'j-btn j-btn--ghost j-btn--block', L('استعادة هذه القائمة', 'Restore this list')); rs.type = 'button'; rs.style.marginTop = '14px';
      rs.disabled = !e.hide.length && !e.add.length;
      rs.addEventListener('click', function () { confirmSheet(L('استعادة القائمة؟', 'Restore list?'), L('تعود كل الأذكار المخفية وتُحذف الأذكار التي أضفتها لهذه القائمة.', 'Hidden adhkar come back and your added ones are removed from this list.'), L('استعادة', 'Restore'), function () { e.hide = []; e.add = []; lsSave(); draw(); }); });
      body.appendChild(rs);
    }
    draw();
    openSheet({ title: L('تعديل القائمة', 'Edit list'), body: body, detents: ['large'], onClose: function () { if (!e.hide.length && !e.add.length) delete LS.cats[key]; lsSave(); reopen(); } });
  }
  function catStats(c) { if (c.kind === 'names') return null; var a = flat(catGroups(c)); return { d: a.filter(itemDone).length, n: a.length }; }

   
   
   
  var TEN = { 'سبحان الله': 'SubhanAllah · Glory be to Allah', 'الحمد لله': 'Alhamdulillah · All praise is for Allah', 'الله اكبر': 'Allahu akbar · Allah is the Greatest', 'لا اله الا الله': 'La ilaha illallah · There is no god but Allah', 'استغفر الله': 'Astaghfirullah · I ask Allah to forgive me', 'سبحان الله وبحمده': 'SubhanAllahi wa bihamdih · Glory and praise be to Allah', 'سبحان الله العظيم': 'SubhanAllahil-Azim · Glory be to Allah the Almighty', 'سبحان الله وبحمده سبحان الله العظيم': '', 'لا حول ولا قوة الا بالله': 'La hawla wa la quwwata illa billah · No power and no strength except with Allah', 'استغفر الله واتوب اليه': 'Astaghfirullaha wa atubu ilayh · I ask Allah to forgive me and turn to Him', 'اللهم صل على محمد': 'Allahumma salli ala Muhammad · O Allah, send blessings on Muhammad', 'اللهم صل وسلم على نبينا محمد': 'Allahumma salli wa sallim ala nabiyyina Muhammad · O Allah, send blessings and peace on our Prophet Muhammad', 'حسبي الله ونعم الوكيل': 'Hasbiyallahu wa nimal-wakil · Allah is enough for me, the best to rely on' };  
  function tTrOf(t) { return LN('', (TEN[  String(t || '').replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[إأآ]/g, 'ا').trim()] || '').split(' · ')[0]); }  
  var DEFAULT_T = [['سبحان الله', 33], ['الحمد لله', 33], ['الله أكبر', 34]  , ['لا إله إلا الله', 100], ['أستغفر الله', 100]];
  function seedT() { return DEFAULT_T.map(function (x, i) { return { id: 'p' + i, t: x[0], target: x[1], note: '' }; }); }
  var TS = load('tasbih.v2', null);
  if (!TS || TS.v !== 2 || !Array.isArray(TS.items)) {
    TS = { v: 2, items: seedT(), sel: 'p0', cont: true, vib33: true, cur: {}, days: {}, all: {} };
    var oldT = load('tasbih', null);
    if (oldT && oldT.p) { var m0 = TS.items.filter(function (x) { return x.t === oldT.p; })[0]; if (m0) TS.sel = m0.id; }
  }
  if (!Array.isArray(TS.imports)) TS.imports = [];
  ['cur', 'days', 'all'].forEach(function (k) { if (!TS[k] || typeof TS[k] !== 'object') TS[k] = {}; });
  if (typeof TS.extras !== 'boolean') TS.extras = false; TS.goal = Math.max(0, toInt(TS.goal) || 0);     if (typeof TS.auto !== 'boolean') TS.auto = true;  
  TS.items = TS.items.filter(function (x) { return x && x.id && x.t; });
  TS.items.forEach(function (x) { x.target = Math.max(1, toInt(x.target) || 33); x.note = x.note || ''; x.noLimit = x.noLimit === true; });
  function tSave() {
    var ks = Object.keys(TS.days);
    if (ks.length > 120) ks.sort(function (a, b) { return new Date(a) - new Date(b); }).slice(0, ks.length - 120).forEach(function (k) { delete TS.days[k]; });
    save('tasbih.v2', TS);
  }
   
  window.JawnaTasbihMerge = function (apply) { try { apply(TS); tSave(); } catch (e) { return; } try { wirdSnap(); } catch (e) {} try { tDraw(); } catch (e) {} };
  function tItem(id) { return TS.items.filter(function (x) { return x.id === id; })[0]; }
  function tSel() { var it = tItem(TS.sel) || TS.items[0]; if (it) TS.sel = it.id; return it; }
  function tToday(id) { var d = TS.days[dayKey()]; return (d && d[id]) || 0; }
  function tDayTotal() { var d = TS.days[dayKey()] || {}; return Object.keys(d).reduce(function (a, k) { return a + d[k]; }, 0); }
  

  var tSess = 0, tSessAt = 0; try { var tSv = JSON.parse(sessionStorage.getItem('jawna.tasbih.session') || 'null'); if (tSv) { tSess = Math.max(0, +tSv.n || 0); tSessAt = +tSv.at || 0; } } catch (e) {}
  function tSessNow() { if (Date.now() - tSessAt >= 3600000) tSess = 0; return tSess; }  
  function tSessAdd(n) { tSess = Math.max(0, tSessNow() + n); tSessAt = Date.now(); try { sessionStorage.setItem('jawna.tasbih.session', JSON.stringify({ n: tSess, at: tSessAt })); } catch (e) {} }
  function tAllTotal() { return Object.keys(TS.all || {}).reduce(function (a, k) { return a + (+TS.all[k] || 0); }, 0); }
  function tAdd(id, n, day) { var k = day || dayKey(); if(window.JawnaXSyncTap)JawnaXSyncTap('tasbih',[id,n,k]);   var d = TS.days[k] || (TS.days[k] = {}); d[id] = Math.max(0, (d[id] || 0) + n); TS.all[id] = Math.max(0, (TS.all[id] || 0) + n); }

   
   
   
  var W = load('wird.v1', null);
  if (!W || W.v !== 1 || !Array.isArray(W.items)) W = { v: 1, items: [], days: {} };
  if (!W.days || typeof W.days !== 'object') W.days = {};
  function wSave() {
    var ks = Object.keys(W.days);
    if (ks.length > 400) ks.sort(function (a, b) { return new Date(a) - new Date(b); }).slice(0, ks.length - 400).forEach(function (k) { delete W.days[k]; });
    save('wird.v1', W);
  }
  function wDay() { var k = dayKey(); var d = W.days[k]; if (!d || typeof d.p !== 'object') d = W.days[k] = { p: {}, pct: 0, full: false, n: 0 }; return d; }
  function validItem(it) {
    if (!it || !it.id) return false;
    if (it.type === 'chapter') return !!data.chapters[it.ci] && zLive(it.ci).length > 0;
    if (it.type === 'dhikr') return !!(data.chapters[it.ci] && data.chapters[it.ci].z[it.zi] && !data.chapters[it.ci].z[it.zi].noteOnly);
    return it.type === 'tasbih' || it.type === 'quran' || it.type === 'text';
  }
  function wProg(it) {
    var p = wDay().p, r;
    if (it.type === 'chapter') { var items = chapterGroup(it.ci, it.w).items; r = { d: items.filter(itemDone).length, n: items.length, kind: 'open' }; }
    else if (it.type === 'dhikr') { var z = data.chapters[it.ci].z[it.zi]; r = { d: Math.min(prog.c['c' + it.ci + ':' + it.zi] || 0, z.n), n: z.n }; r.kind = z.n > 1 ? 'count' : 'check'; }
    else if (it.type === 'tasbih') { var n = Math.max(1, it.target || 33); r = { d: Math.min(tToday(it.tid), n), n: n, kind: 'count' }; }
    else if (it.type === 'quran') r = { d: p[it.id] ? 1 : 0, n: 1, kind: 'check' };
    else { var tn = Math.max(1, it.target || 1); r = { d: Math.min(p[it.id] || 0, tn), n: tn, kind: tn > 1 ? 'count' : 'check' }; }
    r.done = r.d >= r.n;
    return r;
  }
  function wirdSnap() {
    if (!data || !W.items.length) return;
    var items = W.items.filter(validItem), sum = 0, all = true;
    items.forEach(function (it) { var r = wProg(it); sum += r.d / r.n; if (!r.done) all = false; });
    var day = wDay();
    day.n = items.length; day.pct = items.length ? Math.round(sum / items.length * 1000) / 1000 : 0; day.full = items.length > 0 && all;
    wSave();
  }
  function streak() {
    var i = W.days[dayKey()] && W.days[dayKey()].full ? 0 : 1, s = 0, rec;
    while ((rec = W.days[dayKey(daysAgo(i))]) && rec.full) { s++; i++; }
    return s;
  }
  function hasItem(fn) { return W.items.some(fn); }
  function addWird(it, quiet) { it.id = uid(); W.items.push(it); wSave(); wirdSnap(); if (!quiet) toast('أُضيف إلى وردي'); }
  function removeWird(fn) { W.items = W.items.filter(function (x) { return !fn(x); }); wSave(); wirdSnap(); toast('أُزيل من وردي', 'trash'); }

   
   
   
  var sheetApi = null, sheetClose = null;
  function openSheet(o) {
    var wrap = el('div', 'ad-sheet');
    if (o.body) wrap.appendChild(o.body);
    if (o.onOk) {
      var ok = el('button', 'j-btn j-btn--primary j-btn--block ad-sheet__ok', o.ok || 'حفظ'); ok.type = 'button';
      ok.addEventListener('click', function () { if (o.onOk() !== false) closeSheet(); });
      wrap.appendChild(ok);
    }
    sheetClose = o.onClose || null;
    if (sheetApi) {
      sheetApi.el.querySelector('.j-sheet__title').textContent = o.title || '';
      sheetApi.body.textContent = ''; sheetApi.body.appendChild(wrap); sheetApi.body.scrollTop = 0;
    } else {
      sheetApi = UI.sheet({ title: o.title || '', body: wrap, detents: o.detents || ['large'], onClose: function () { var f = sheetClose; sheetApi = null; sheetClose = null; if (f) f(); } });
    }
    if (UI.wire) UI.wire(sheetApi.body);
    if (o.focus) setTimeout(function () { try { o.focus.focus(); } catch (e) {} }, window.FawzQuick ? FawzQuick.delay(320) : 320);
    return sheetApi;
  }
  function closeSheet() { if (sheetApi) sheetApi.close(); }
  function confirmSheet(title, msg, yes, onYes, after) {
    UI.confirm({ title: title, text: msg, ok: yes, destructive: true }).then(function (okd) { if (okd) onYes(); if (after) after(okd); });
  }
  function stepper(value, min, max) {
    var box = el('div', 'stepper');
    var minus = el('button'); minus.type = 'button'; minus.innerHTML = svg(I.minus); minus.setAttribute('aria-label', 'إنقاص');
    var plus = el('button'); plus.type = 'button'; plus.innerHTML = svg(I.plus); plus.setAttribute('aria-label', 'زيادة');
    var inp = el('input', 'tx'); inp.inputMode = 'numeric'; inp.value = String(value); inp.setAttribute('aria-label', 'العدد');
    function get() { return Math.min(max, Math.max(min, toInt(inp.value) || min)); }
    function step(d) { var v = get(), s = v >= 1000 ? 100 : v >= 100 ? 10 : 1; inp.value = String(Math.min(max, Math.max(min, v + d * s))); box.onchange && box.onchange(); }
    minus.addEventListener('click', function () { step(-1); });
    plus.addEventListener('click', function () { step(1); });
    inp.addEventListener('input', function () { box.onchange && box.onchange(); });
    inp.addEventListener('blur', function () { inp.value = String(get()); });
    box.appendChild(plus); box.appendChild(inp); box.appendChild(minus);
    box.get = get; box.set = function (v) { inp.value = String(v); };
    return box;
  }
  function field(label, node) { var f = document.createDocumentFragment(); f.appendChild(el('label', 'fl', label)); f.appendChild(node); return f; }
  function input(value, ph, multi) { var i = el(multi ? 'textarea' : 'input', 'tx'); i.value = value || ''; if (ph) i.placeholder = ph; if (!multi) i.type = 'text'; return i; }
  function toggle(on, fn) {
    var b = el('input', 'j-switch'); b.type = 'checkbox'; b.setAttribute('role', 'switch'); b.checked = !!on;
    b.addEventListener('change', function () { fn(b.checked); });
    return b;
  }
  function copyText(text) {
    var p = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text) : Promise.reject();
    return p.then(function () { toast('تم النسخ', 'copy'); }, function () { toast('تعذر النسخ', 'warning'); });
  }
  function shareText(text, title) {
    if (navigator.share) { navigator.share({ title: title || (function () { try { var J = window.JawnaSettings; return J && J.lang() === 'en' ? 'Dhikr' : J && J.lang() !== 'ar' && J.t ? J.t('ذكر') : 'ذكر'; } catch (x) { return 'ذكر'; } })()  , text: text }).catch(function (err) { if (!err || err.name !== 'AbortError') toast(L('تعذّرت المشاركة', 'Could not share'), 'warning'); }); return; }
    copyText(text);
  }

   
   
   
  function getQuran() {
    if (quran) return Promise.resolve(quran);
    if (!quranP) quranP = fetch('/quran/data/quran.json?v=7bc5e61b5199').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (q) { quran = q; return q; }).catch(function (e) { quranP = null; throw e; });
    return quranP;
  }
  function getSnips() {
    if (snips) return Promise.resolve(snips);
    if (!snipsP) snipsP = fetch(BASE + 'data/hadith-snippets.json?v=b65d02894fa8').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (s) { snips = s; return s; }).catch(function (e) { snipsP = null; throw e; });
    return snipsP;
  }
   
  function quranHtml(q) {
    var out = [];
    for (var a = q.a; a <= q.b; a++) {
      var v = quran.surahs[q.s - 1].verses[a - 1][0].split(' ');
      if (a === q.a && q.w) v = v.slice(q.w);
      out.push(esc(v.join(' ')) + ' <span class="ayn">﴿' + ar(a) + '﴾</span>');
    }
    return out.join(' ');
  }
  function quranPlain(q) {
    var out = [];
    for (var a = q.a; a <= q.b; a++) { var v = quran.surahs[q.s - 1].verses[a - 1][0].split(' '); if (a === q.a && q.w) v = v.slice(q.w); out.push(v.join(' ') + ' ﴿' + ar(a) + '﴾'); }
    return out.join(' ');
  }
  function refLabel(s, a, b) { return 'سورة ' + surahName(s) + ' · ' + ar(a) + (b && b > a ? '–' + ar(b) : ''); }
   
  function qRanges(list) {
    var by = {}; (list || []).forEach(function (k) { var p = k.split(':'); var s = +p[0], a = +p[1]; var r = by[s] || (by[s] = { s: s, a: a, b: a }); r.a = Math.min(r.a, a); r.b = Math.max(r.b, a); });
    return Object.keys(by).map(function (k) { return by[k]; });
  }

   
   
   
  var tab = load('tab', 'd'); if (tab !== 'd' && tab !== 'a') tab = 'd';
   
  var ART = {}, RISEN = {};
  function artImg(id, i) {
    var im = ART[id];
    if (!im) { im = el('img'); im.alt = ''; im.width = 200; im.height = 140; im.decoding = 'sync'; if (i > 9) im.loading = 'lazy'; im.src = artUrl(id); ART[id] = im; }
    if (im.id === 'banner-art') im.removeAttribute('id');
    return im;
  }
  function bannerArt(id) {
    var slot = $('banner-art'), im = ART[id];
    if (!im) { im = el('img'); im.alt = ''; im.width = 200; im.height = 140; im.decoding = 'async'; im.src = artUrl(id); ART[id] = im; }
    im.removeAttribute('loading');
    if (slot === im) return;
    if (slot) { slot.removeAttribute('id'); slot.parentNode.replaceChild(im, slot); } else { var b = $('banner'); b.insertBefore(im, b.firstChild); }
    im.id = 'banner-art';
  }

  function catCard(c, i, hideProgress) {
    var hero = c.hero || c.id === 'wake';   var a = el('a', 'cat h-' + c.hue + (hero ? ' is-hero' : '') + (RISEN[tab] ? '' : ' j-rise'));   a.href = '#cat-' + c.id; a.style.setProperty('--d', Math.min(i, 8));
    var img = artImg(c.id, i);  
    a.appendChild(img);
    var st = catStats(c); if (st && hideProgress) st.d = 0;
    if (hero) {
      var tx = el('span', 'cat__txt');
      tx.appendChild(el('b', '', c.t));
      var sub = c.kind === 'names' ? ''   : c.kind === 'quran' ? ar(col.quran.length) + ' دعاءً من القرآن' : c.kind === 'sunnah' ? ar(col.sunnah.h.length + col.sunnah.z.length) + ' دعاءً صحيحًا' : st ? (st.d ? ar(st.d) + ' من ' + ar(st.n) : countWord(st.n)) : '';
      tx.appendChild(el('small', '', sub));
      if (st && st.d && !c.kind) { var bar = el('span', 'cat__bar'); var fi = el('i'); fi.style.width = Math.round(st.d / st.n * 100) + '%'; bar.appendChild(fi); tx.appendChild(bar); }
      a.appendChild(tx);
    } else a.appendChild(el('b', '', c.t));
    if (st && st.n && st.d === st.n) { var ok = el('span', 'cat__ok'); ok.innerHTML = ji('check', 'ji-sm'); ok.setAttribute('aria-label', 'أُتمّت اليوم'); a.appendChild(ok); a.setAttribute('aria-label', c.t + '، أُتمّت اليوم'); }
    else if (st && st.d) a.setAttribute('aria-label', c.t + '، ' + ar(st.d) + ' من ' + ar(st.n));
    return a;
  }
   
   
  var dailyStale = false, openedOffline = !navigator.onLine;
  function canResumeDaily() {
    if (dailyStale) return false;
    try {
      var member = localStorage.getItem('fawz.sync.activeMember');
      if (localStorage.getItem('fawz.sync.restoreMember')) return false;
      var account = JSON.parse(localStorage.getItem('fawz.acct.v1') || '{}');
      if (!member) return !account.in && localStorage.getItem('jawna.lab.xsync') !== '1';
      var signed = window.JawnaXSync && JawnaXSync.status().signedIn;
      return account.in !== false && (signed === true || (signed == null && openedOffline && !navigator.onLine && account.in === true));
    } catch (_) { return false; }
  }
   
   
  function dailyPosition(items, id) {
    var last = prog[id], first = -1, partial = -1, started = false;
    for (var i = 0; i < items.length; i++) {
      var it = items[i], count = prog.c[it.key] || 0;
      if (count > 0) started = true;
      if (itemDone(it)) continue;
      if (first < 0) first = i;
      if (count > 0) {
        if (it.key === last) return i;
        if (partial < 0) partial = i;
      }
    }
    return partial >= 0 ? partial : (started ? first : -1);
  }
   
   
  var periodTap;
  function repeatPeriodTap(e) {
    return periodTap && performance.now() - periodTap.at < 350 &&
      Math.hypot(e.clientX - periodTap.x, e.clientY - periodTap.y) < 40;
  }
  $('v-cat').addEventListener('pointerup', function (e) {
    if (repeatPeriodTap(e)) e.stopPropagation();  
  });
  $('v-cat').addEventListener('click', function (e) {
    if (e.detail && repeatPeriodTap(e)) { e.preventDefault(); e.stopPropagation(); }
  }, true);
   
   
  function alignDaily(target) {
    var view = $('v-cat'), observer, events = ['pointerdown', 'touchmove', 'wheel', 'keydown', 'hashchange'];
    function stop(e) {
      if (e && e.type === 'pointerdown' && repeatPeriodTap(e)) return;
      if (observer) observer.disconnect();
      events.forEach(function (name) { window.removeEventListener(name, stop, true); });
    }
    function align() {
      if (!target.isConnected || view.hidden) return stop();
      var top = target.getBoundingClientRect().top, inset = nav.offsetHeight + 8;
      if (Math.abs(top - inset) > 1) scrollBy(0, top - inset);
    }
    if (!window.ResizeObserver) return requestAnimationFrame(align);
    observer = new ResizeObserver(align);
    observer.observe(view);
    events.forEach(function (name) { window.addEventListener(name, stop, { capture: true, passive: true }); });
  }
  function dailyCard(c, i) {
    if (!prog.c || !Object.keys(prog.c).length) return null;
    var ids = ['morning', 'evening'];
    var sets = ids.map(function (id) { return flat(catGroups(CATS[id])); });
    var at = sets.map(function (items, k) { return dailyPosition(items, ids[k]); });
    if (at[0] < 0 && at[1] < 0) return null;
    var links = el('div', 'ad-periods');
    ids.forEach(function (id, k) {
      var items = sets[k], pos = at[k];
      var a = el('a', 'ad-period'), title = el('span', 'ad-period-title'), sub = el('span', 'ad-period-sub');
      a.href = '#cat-' + id;
      if (id === c.id) a.classList.add('ad-period-now');
      title.innerHTML = ji(id === 'morning' ? 'sun' : 'moon', 'ji-sm');
      title.appendChild(el('span', '', CATS[id].t));
      if (pos >= 0) {
        a.classList.add('ad-resume');
        sub.appendChild(el('span', '', L('متابعة', 'Continue')));
        var page = el('bdi', '', ar(pos + 1) + ' / ' + ar(items.length)); page.dir = 'ltr';
        sub.appendChild(page);
      } else if (items.length && items.every(itemDone)) {
        sub.innerHTML = ji('check', 'ji-sm'); sub.appendChild(el('span', '', L('تم', 'Done')));
      } else if (items.length) sub.textContent = countWord(items.length);
      a.appendChild(title); a.appendChild(sub); links.appendChild(a);
    });
    var tile = el('div', 'cat is-hero ad-me ad-in-progress h-' + c.hue);
    tile.addEventListener('click', function (e) {
      if (e.detail) periodTap = { x: e.clientX, y: e.clientY, at: performance.now() };
    });
    tile.appendChild(artImg(c.id, i)); tile.appendChild(links);
    return tile;
  }
  function dailyTile(i, state) {
    dailyState = state;
    var current = CATS[meNow()], daily = state && prog.day === dayKey() && dailyCard(current, i);
    if (daily) return daily;
    var mc = Object.assign({}, current, { t: L('أذكار الصباح والمساء', 'Morning & evening adhkar') });
    var a = catCard(mc, i, !state);
    a.classList.add('ad-me'); return a;
  }
  function drawCats() {
    var box = $('cats'); box.textContent = '';
    var meDone = false;  
    col.cats.filter(function (c) { return c.tab === tab; }).forEach(function (c, i) {
      if (c.id === 'morning' || c.id === 'evening') {
        if (meDone || !CATS.morning || !CATS.evening) { if (!CATS.morning || !CATS.evening) box.appendChild(catCard(c, i)); return; }
        meDone = true; box.appendChild(dailyTile(i, dailySnapshot())); return;
      }
      box.appendChild(catCard(c, i));
    });
    RISEN[tab] = true;  
  }
  function meNow() { var h = new Date().getHours(); return h >= 3 && h < 15 ? 'morning' : 'evening'; }  
  function meSeg(id) {
    var s = $('me-seg'); if (!s) return;
    s.hidden = !id; if (!id) return;
    if (s.jSet) s.jSet(id); else s.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-checked', b.value === id ? 'true' : 'false'); });
  }
  function drawHome() {
    freshDay(); wirdSnap();
    var items = W.items.filter(validItem), done = items.filter(function (it) { return wProg(it).done; }).length;
    $('qt-wird').textContent = items.length ? (done === items.length ? 'أتممت ورد اليوم' : ar(done) + ' من ' + ar(items.length)) : 'ابدأ وردك';
    var tot = tDayTotal(); $('qt-tasbih').textContent = tot ? 'اليوم ' + ar(tot) : 'عدّاد التسبيح';
    var m = catStats(CATS.morning), e = catStats(CATS.evening), h = new Date().getHours();
    var cur = h >= 3 && h < 15 ? ['أذكار الصباح', m] : ['أذكار المساء', e];
    $('home-sub').textContent = cur[1].d === cur[1].n ? 'أتممت ' + cur[0] + ' اليوم، تقبّل الله' : cur[0] + ': ' + (cur[1].d ? ar(cur[1].d) + ' من ' + ar(cur[1].n) : 'لم تبدأ بعد');
    drawFavRow();
    var seg = $('tabs'); if (seg.jSet) seg.jSet(tab);
    drawCats();
  }
  function drawFavRow() {
    var row = $('fav-row'); row.textContent = '';
    var items = fav.map(itemById).filter(Boolean);
    $('favs').hidden = !items.length && !archivedFavouriteNotes().length;
    if(archivedFavouriteNotes().length){var saved=el('a','ad-fav h-pink',L('الفضل والإرشادات المحفوظة', 'Saved virtues and guidance'));saved.href='#fav';row.appendChild(saved);}
    items.slice(0, 12).forEach(function (it) {
      var a = el('a', 'ad-fav'); a.href = '#fav';
      var c = CATS[it.kind === 'h' ? OWNER[it.ci] : it.kind === 'q' ? 'quran' : 'sunnah'] || CATS.hamd;
      a.classList.add('h-' + c.hue);
      a.appendChild(el('span', 'ad-fav__t', itemTitle(it)));
      a.appendChild(el('small', '', it.kind === 'h' ? data.chapters[it.ci].t : c.t));
      row.appendChild(a);
    });
  }
  function itemTitle(it) {
    if (it.kind === 'h') return short(data.chapters[it.ci].z[it.zi].x.replace(/\[[^\]]*\]/g, ''), 70);
    if (it.kind === 'q') return it.q.t;
    return it.h.t;
  }

   
  var qTimer;
  function searchHits(raw, limit) {
    var q = bare(raw), hits = [];
    data.chapters.forEach(function (ch, ci) {
      var zs = zLive(ci); if (!zs.length || !OWNER[ci]) return;
      if (bare(ch.t).indexOf(q) >= 0) { hits.push({ ci: ci, sub: countWord(zs.length), rank: 1 }); return; }
      for (var j = 0; j < zs.length; j++) {
        var bx = bare(ch.z[zs[j]].x), at = bx.indexOf(q);
        if (at >= 0) { hits.push({ ci: ci, sub: '…' + pretty(bx.slice(Math.max(0, at - 24), at + 70)) + '…', rank: 2 }); return; }
      }
    });
    hits.sort(function (a, b) { return a.rank - b.rank; });
    return limit ? hits.slice(0, limit) : hits;
  }
  function searchHitsEn(lq, trm) {
    var hits = [], re = new RegExp('\\b' + lq.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    data.chapters.forEach(function (ch, ci) {
      var zs = zLive(ci); if (!zs.length || !OWNER[ci]) return;
      if (trm(ch.t)) { hits.push({ ci: ci, sub: countWord(zs.length), rank: 1 }); return; }
      for (var j = 0; j < zs.length; j++) {
        var m = EN && EN[ci + ':' + zs[j]], at = m ? m.search(re) : -1;
        if (at >= 0) { var st = Math.max(0, at - 30), sp = st ? m.indexOf(' ', st) : -1; if (sp >= 0 && sp < at) st = sp + 1; var en = m.length > at + 80 ? m.lastIndexOf(' ', at + 80) : m.length; if (en <= at) en = at + 80; hits.push({ ci: ci, sub: (st ? '…' : '') + m.slice(st, en).trim() + (en < m.length ? '…' : ''), rank: 2 }); return; }
      }
    });
    hits.sort(function (a, b) { return a.rank - b.rank; });
    return hits;
  }
  function resRow(list, opts) {
    var li = el('li'), a = el('a', 'j-row'); a.href = opts.href;
    if (opts.art) { var t = el('span', 'ad-thumb h-' + opts.hue); var im = el('img'); im.src = artUrl(opts.art); im.alt = ''; t.appendChild(im); a.appendChild(t); }
    var b = el('span', 'j-row__body'); b.appendChild(el('span', 'j-row__title', opts.t)); if (opts.sub) b.appendChild(el('span', 'j-row__sub ad-clamp', opts.sub)); a.appendChild(b);
    a.insertAdjacentHTML('beforeend', ji('chevron-right', 'j-row__chev'));
    li.appendChild(a); list.appendChild(li);
  }
  var SYN73 = { angry: 'anger', sad: 'grief', sadness: 'grief', grieving: 'grief', worried: 'worry', worrying: 'worry', anxious: 'worry', anxiety: 'worry', depressed: 'grief', depression: 'grief', sick: 'ill', sickness: 'ill', scared: 'fear', afraid: 'fear', frightened: 'fear', stress: 'distress', stressed: 'distress', sleeping: 'sleep', asleep: 'sleep', waking: 'wak', woke: 'wak', travelling: 'travel', traveling: 'travel', eating: 'eat', ate: 'eat', drinking: 'drink', praying: 'pray', fasting: 'fast', raining: 'rain', dying: 'death', died: 'death', dead: 'death' };
  function enStem73(w) { w = String(w).toLowerCase().trim(); if (SYN73[w]) return SYN73[w]; if (w.length < 5) return w; return w.replace(/(ing|ness|ed|es|s)$/, '').replace(/([^aeiou])\1$/, '$1'); }
  

  var fzSeq = 0;
  function fzAllRow(box, raw) { if (window.FzFind) box.insertAdjacentHTML('beforeend', window.FzFind.allRow(raw)); }
  function fzBest(raw) {
    var my = ++fzSeq, box = $('results'), F = window.FzFind; if (!F) return;
    F.search(raw, { types: ['dcat', 'dch', 'qdua', 'name'], k: 8 }).then(function (r) {
      if (my !== fzSeq || $('q').value.trim() !== raw || box.hidden) return;
      var seen = {}, rows = [];
      r.rows.forEach(function (x) {
        var h = x.type === 'qdua' ? 'cat-quran' : x.type === 'name' ? 'cat-names' : String(x.link || '').split('#')[1] || '', m, c = null, t = '', sub = x.sub || '';
        if (x.type === 'dcat' && (m = /^cat-([\w-]+)$/.exec(h)) && CATS[m[1]]) { c = CATS[m[1]]; t = c.t; sub = ''; }
        else if (x.type === 'dch' && (m = /^c(\d+)$/.exec(h)) && data.chapters[+m[1]] && OWNER[+m[1]] && CATS[OWNER[+m[1]]]) { c = CATS[OWNER[+m[1]]]; t = data.chapters[+m[1]].t; }
        else if (x.type === 'qdua') { c = CATS.quran; t = x.title; }
        else if (x.type === 'name') { c = CATS.names; t = x.title; }
        if (!c || !t || seen[h + '|' + t]) return; seen[h + '|' + t] = 1;
        rows.push({ href: '#' + h, t: t, sub: sub.length > 110 ? sub.slice(0, 108) + '\u2026' : sub, art: c.id, hue: c.hue });
      });
      if (!rows.length) return;
      var emp = box.querySelector('.j-empty'); if (emp) emp.parentNode.removeChild(emp);
      var s = el('section', 'j-section ad-fzbest'); s.appendChild(el('h2', 'j-section-header', '\u0623\u0641\u0636\u0644 \u0627\u0644\u0646\u062a\u0627\u0626\u062c'));
      var ul = el('ul', 'j-list has-icons'); rows.slice(0, 6).forEach(function (o) { resRow(ul, o); }); s.appendChild(ul);
      box.insertBefore(s, box.firstChild);
    }, function () {});
  }
  function search() {
    var raw = $('q').value.trim(), box = $('results');
    if (raw.length < 2) { fzSeq++; box.hidden = true; $('browse').hidden = false; return; }
    fzBest(raw);
    var q = bare(raw), lq = notAr() && /[a-z]/i.test(raw) ? raw.toLowerCase() : '';  
    function trm(t) { if (!lq) return false; try { var o = window.JawnaSettings && JawnaSettings.t ? JawnaSettings.t(t) : ''; return !!o && o !== t && String(o).toLowerCase().indexOf(lq) >= 0; } catch (x) { return false; } }
    for (var pass73 = 0; pass73 < 2; pass73++) {  
    var cats = col.cats.filter(function (c) { return bare(c.t).indexOf(q) >= 0 || trm(c.t); });
    var duas = col.quran.filter(function (d) { return bare(d.t).indexOf(q) >= 0 || trm(d.t); });
    var names = col.names.map(function (n, i) { return [n, i]; }).filter(function (x) { return bare(x[0][0]).indexOf(q) >= 0 || bare(x[0][1]).indexOf(q) >= 0 || (lq && x[0].slice(2).join(' ').toLowerCase().indexOf(lq) >= 0); });
    var hits = lq ? searchHitsEn(lq, trm) : searchHits(raw);
    box.textContent = ''; box.hidden = false; $('browse').hidden = true;
    var total = cats.length + duas.length + names.length + hits.length;
    if (total || !lq || pass73) break; var st73 = enStem73(lq); if (!st73 || st73 === lq) break; lq = st73; }
    if (!total) {
      box.innerHTML = '<div class="j-empty"><span class="j-empty__icon">' + ji('search') + '</span><p class="j-empty__title">لا توجد نتائج</p><p class="j-empty__text"></p></div>';
      box.querySelector('.j-empty__text').textContent = L('لم نجد «' + raw + '». جرّب كلمة أخرى مثل: السفر، النوم، المطر.', 'No results for “' + raw + '”. Try another word, like travel, sleep or rain.');  
      fzAllRow(box, raw);
      return;
    }
    function section(title, fill) { var s = el('section', 'j-section'); s.appendChild(el('h2', 'j-section-header', title)); var ul = el('ul', 'j-list has-icons'); fill(ul); s.appendChild(ul); box.appendChild(s); }
    if (cats.length) section('الأقسام', function (ul) { cats.forEach(function (c) { resRow(ul, { href: '#cat-' + c.id, t: c.t, art: c.id, hue: c.hue }); }); });
    if (hits.length) section('الأبواب والأذكار · ' + ar(hits.length), function (ul) { hits.slice(0, 60).forEach(function (h) { var c = CATS[OWNER[h.ci]]; resRow(ul, { href: '#c' + h.ci, t: data.chapters[h.ci].t, sub: h.sub, art: c.id, hue: c.hue }); }); });
    if (duas.length) section('أدعية قرآنية', function (ul) { duas.forEach(function (d) { resRow(ul, { href: '#cat-quran', t: d.t, sub: refLabel(d.s, d.a, d.b), art: 'quran', hue: CATS.quran.hue }); }); });
    if (names.length) section('أسماء الله الحسنى', function (ul) { names.slice(0, 20).forEach(function (x) { resRow(ul, { href: '#cat-names', t: x[0][0], sub: x[0][1], art: 'names', hue: CATS.names.hue }); }); });
    fzAllRow(box, raw);
  }

   
   
   
  var cur = null;  
  function banner(cat, title, eyebrow) {
    var b = $('banner'); b.className = 'ad-banner h-' + cat.hue;
    bannerArt(cat.id);  
    $('banner-title').textContent = title;
    $('banner-eyebrow').textContent = eyebrow || '';
    $('banner-eyebrow').hidden = !eyebrow;
  }
  function openCat(id) {
    var c = CATS[id]; if (!c) return false;
    if (c.kind === 'names') return openNames(c);
    var groups = catGroups(c), items = flat(groups);
    var single = groups.length === 1 && groups[0].ci != null;
    var many = false;  
    cur = { kind: 'cat', cat: c, groups: groups, items: items, set: single ? setFor(groups[0].ci, groups[0].w) : null, mode: many ? 'rows' : 'cards' };
    banner(c, c.t, many ? ar(groups.length) + ' أبواب · ' + countWord(items.length) : c.kind === 'quran' ? 'من القرآن الكريم' : c.kind === 'sunnah' ? 'أدعية من السنة' : countWord(items.length));
    drawCatBody();
    return true;
  }
  function openChapter(ci, w) {
    var c = CATS[w === 'm' ? 'morning' : w === 'e' ? 'evening' : OWNER[ci]];
    var s = setFor(ci, w), g = chapterGroup(ci, w);
    var eg = readerGroups(edits(w ? (w === 'm' ? 'morning' : 'evening') : 'c' + ci, [g]), ci === 0 ? w : '');  
    cur = { kind: 'chapter', cat: c, groups: eg, items: flat(eg), set: s, mode: 'cards' };
    banner(c, g.t, w ? '' : c.t);
    drawCatBody();
  }
  function openFav() {
    var items = fav.map(itemById).filter(Boolean);
    cur = { kind: 'fav', cat: { id: 'hamd', hue: 'pink', t: 'المفضلة' }, groups: [{ t: 'المفضلة', items: items }], items: items, mode: 'cards' };
    banner(cur.cat, 'المفضلة', countWord(items.length));
    bannerArt('istighfar');  
    drawCatBody();
  }
  function drawCatBody() {
    freshDay();
    var box = $('cat-body'); box.textContent = '';
    $('cat-tools').hidden = false;
    $('to-wird').hidden = !cur.set;
    $('edit-list').hidden = !(cur.kind === 'cat' || cur.kind === 'chapter') || cur.mode === 'rows';  
     
    $('cat-hint').hidden = true; $('cat-hint').querySelector('span').textContent = '';
    if (cur.mode === 'rows') {
      var sec = el('section', 'j-section'); sec.appendChild(el('h2', 'j-section-header', 'الأبواب'));
      var ul = el('ul', 'j-list');
      cur.groups.forEach(function (g) {
        var d = g.items.filter(itemDone).length, n = g.items.length;
        var li = el('li'), a = el('a', 'j-row'); a.href = '#c' + g.ci;
        var b = el('span', 'j-row__body'); b.appendChild(el('span', 'j-row__title', g.t)); b.appendChild(el('span', 'j-row__sub', d ? ar(d) + ' من ' + ar(n) : countWord(n))); a.appendChild(b);
        if (d === n) a.insertAdjacentHTML('beforeend', '<span class="ad-tick" aria-label="تم">' + ji('check', 'ji-sm') + '</span>');
        else if (d) a.insertAdjacentHTML('beforeend', '<svg class="j-ring ad-minring" viewBox="0 0 36 36" style="--p:' + (d / n).toFixed(2) + '" aria-hidden="true"><circle class="j-ring__track" cx="18" cy="18" r="15.5"/><circle class="j-ring__bar" cx="18" cy="18" r="15.5" pathLength="100"/></svg>');
        a.insertAdjacentHTML('beforeend', ji('chevron-right', 'j-row__chev'));
        li.appendChild(a); ul.appendChild(li);
      });
      sec.appendChild(ul); box.appendChild(sec);
    } else {
      var idx = 0, total = cur.items.length;
      if (!total && cur.kind !== 'fav') box.innerHTML = '<div class="j-empty"><p class="j-empty__title">' + L('القائمة فارغة', 'This list is empty') + '</p><p class="j-empty__text">' + L('اضغط «تعديل» لإظهار الأذكار أو إضافة ذكر.', 'Tap Edit to show adhkar or add one.') + '</p></div>';
      else if (!total && !archivedFavouriteNotes().length) box.innerHTML = '<div class="j-empty"><span class="j-empty__icon">' + HEART + '</span><p class="j-empty__title">لا مفضلة بعد</p><p class="j-empty__text">اضغط على القلب في أي ذكر أو دعاء ليظهر هنا.</p></div>';
      cur.groups.forEach(function (g) {
        if (!g.items.length) return;
        if (cur.groups.length > 1) box.appendChild(el('h2', 'ad-group', g.t));
        g.items.forEach(function (it) { box.appendChild(card(it, ++idx, total)); });
      });
      if (cur.items.some(function (it) { return it.kind === 'q'; })) ensureQuranText();
    }
    var empty = !cur.items.length;
    $('share-all').hidden = empty || cur.mode === 'rows';
    $('reset').hidden = empty;
    $('cat-foot').hidden = empty;
    auditCategoryPanel(box);
    akpBuild(box);  
    if (box.querySelector('.zx')) latinControl(box);
    paintToWird();
    progress(false);
  }
  function ensureQuranText() {
    getQuran().then(function () {
      document.querySelectorAll('[data-q]').forEach(function (p) { var q = p._q; if (q) { p.innerHTML = quranHtml(q); p.removeAttribute('data-q'); p.classList.remove('is-loading'); latinLine(p); } });
      if (akpOn()) akpFitAll();  
    }).catch(function () {
      document.querySelectorAll('[data-q]').forEach(function (p) { p.textContent = 'تعذر تحميل نص الآية. افتح المصحف من المصدر.'; p.classList.remove('is-loading'); });
    });
  }
  function paintToWird() {
    if (!cur || !cur.set) return;
    var s = cur.set, on = hasItem(function (x) { return x.type === 'chapter' && x.ci === s.ci && (x.w || '') === s.w; });
    $('to-wird').setAttribute('aria-pressed', String(on));
    $('to-wird').querySelector('span').textContent = on ? 'في وردي' : 'إلى وردي';
  }
  $('to-wird').addEventListener('click', function () {
    if (!cur || !cur.set) return;
    var s = cur.set, fn = function (x) { return x.type === 'chapter' && x.ci === s.ci && (x.w || '') === s.w; };
    if (hasItem(fn)) removeWird(fn); else addWird({ type: 'chapter', ci: s.ci, w: s.w });
    paintToWird();
  });

   
   
   
  var EVENING_WORDING = {};
  function hisnPeriodText(it) {
    var x = data.chapters[it.ci].z[it.zi].x, e = it.w === 'e' && EVENING_WORDING[it.ci + ':' + it.zi];
    if (e) x = e.x;
    return it.w === 'm' || it.w === 'e' ? x.replace(/\[\s*وإذا أمسى[^\]]*\]/g, '').trim() : x;
  }
  function hisnPeriodMeaning(it, text) {
    var e = it.w === 'e' && EVENING_WORDING[it.ci + ':' + it.zi];
    if (e) return e.en;
    if (it.w === 'm') return text.replace(/\s*\[In the evening say:[^\]]*\]/g, '').replace(/\s*\[For the evening, the supplication is read as follows:\]\s*\([\s\S]*$/, '').replace(/\(Note: for the evening,[\s\S]*?\.\)/gi, '').trim();
    return text;
  }
   
  var AYAH_START = [['قل هو الله احد', 1, 4], ['قل اعوذ برب الفلق', 1, 5], ['قل اعوذ برب الناس', 1, 6], ['امن الرسول', 285, 2], ['ان في خلق السموات', 190, 11], ['سبحان الذي سخر', 13, 2], ['الله لا اله الا هو الحي القيوم', 255, 1]];
  function ayD(n) { return '<span class="zan' + (n > 99 ? ' n3' : '') + '" translate="no" data-no-i18n data-keep-digits>' + String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }) + '</span>'; }  
  function ayahNums(t) {
    var k = t.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/\s+/g, ' ').trim(), n = (t.match(/۝/g) || []).length;
    for (var i = 0; i < AYAH_START.length; i++) {
      var r = AYAH_START[i]; if (k.indexOf(r[0]) !== 0 || n !== r[2] - 1) continue;
      var a = r[1];
      return t.replace(/(\S+)\s*۝/g, function (_, w) { return '<span class="zaw">' + w + ' ' + ayD(a++) + '</span>'; }).replace(/(\S+)\s*$/, function (_, w) { return '<span class="zaw">' + w + ' ' + ayD(a) + '</span>'; });  
    }
    return t;
  }
  function hisnHtml(x, w) {
    if (w === 'm') x = x.replace(/\[\s*وإذا أمسى[^\]]*\]/g, '');
    var h = esc(pretty(x)).trim();
    h = h.replace(/﴾\s*\.(?!\.)/g, '﴾');  
    h = h.replace(/﴿([^﴾]*)﴾/g, function (_, t) { return '<span class="zq">﴿' + ayahNums(t) + '﴾</span>'; });  
    h = h.replace(/\[\s*([^\]]+?)\s*\]/g, function (_, t) { return '<span class="zn' + (w === 'e' && /^وإذا أمسى/.test(t) ? ' is-eve' : '') + '">' + t + '</span>'; });
    h = h.replace(/\(([^()]{2,60})\)/g, '<span class="zm">($1)</span>');
    return h;
  }
  function plainText(it) {
    if (it.kind === 'h') return pretty(zNotes(hisnPeriodText(it), it.n, it.w).x);  
    if (it.kind === 'q') return quran ? quranPlain(it.q) : it.q.t;
    return it.h.x;
  }
  function appN() { return ((window.JawnaSettings && JawnaSettings.APP_NAME) || 'المطوع'); }
   
  function gShort(g) { return String(g || '').split(/\s+[—–-]\s+/)[0]; }
  function shareLine(it) {
    if (it.kind === 'v') return recordingLabel(it) + '\n' + it.recording.url;
    if (it.kind === 'h') { var zz = data.chapters[it.ci].z[it.zi]; if(zz&&zz.audit)return zz.audit.source+' · '+gShort(zz.audit.grade); return (zz && zz.nh ? appN() : 'حصن المسلم') + ' · ' + data.chapters[it.ci].t; }  
    if (it.kind === 'q') return refLabel(it.q.s, it.q.a, it.q.b);
    var a=auditOf(it); if(a)return a.source+' · '+gShort(a.grade);
    var m = META[it.h.n]; return (m && m[1] ? m[1] + ' · ' : '') + appN();
  }
  function sourceChips(it, foot) {
    function chip(label, cls, fn, aria) {
      var b = el(fn ? 'button' : 'span', 'ad-src' + (cls ? ' ' + cls : ''));
      if (fn) { b.type = 'button'; b.addEventListener('click', fn); }
      b.innerHTML = (cls === 'is-q' ? ji('quran', 'ji-xs') : cls === 'is-h' ? ji('hadith', 'ji-xs') : ji('book-open-check', 'ji-xs')) + '<span></span>' + (fn ? ji('chevron-right', 'ji-xs ad-src__chev') : '');
      b.querySelector('span').textContent = label;
      if (aria) b.setAttribute('aria-label', aria);
      foot.appendChild(b);
    }
    if (it.kind === 'u') return;  
    if (it.kind === 'v') { chip(L('المصدر', 'Source'), '', function () { zSrcSheet(it); }); return; }
    if (it.kind === 'q') { chip(refLabel(it.q.s, it.q.a, it.q.b), 'is-q', function () { quranSheet(it.q.s, it.q.a, it.q.b); }, L('المصدر: ', 'Source: ') + refLabel(it.q.s, it.q.a, it.q.b) + L('، عرض الآية', '. Open the ayah')  ); return; }
    if (it.kind === 's') { var ms = META[it.h.n]; chip(gradeName(ms ? ms[0] : it.h.g), 'is-h', function () { hadithSheet([it.h.n]); }, L('المصدر، عرض الحديث', 'Source. Open the hadith')); return; }
    if(auditOf(it)) { chip(gShort(auditOf(it).grade), '', function(){zSrcSheet(it);}); return; }
    var id = it.id, qs = qRanges(QMAP[id]), hs = SRC[id];
    var zb = it.kind === 'h' && data.chapters[it.ci] && data.chapters[it.ci].z[it.zi]; if (zb && zb.b) hs = null;  
    qs.slice(0, 2).forEach(function (r) { chip(refLabel(r.s, r.a, r.b), 'is-q', function () { quranSheet(r.s, r.a, r.b); }, L('الآيات: ', 'Ayahs: ') + refLabel(r.s, r.a, r.b)); });
    if (qs.length > 2) foot.appendChild(el('span', 'ad-src is-more', '+' + ar(qs.length - 2)));
    if (hs && hs.length) { var m = META[hs[0]]; chip(gradeName(m ? m[0] : -1), 'is-h', function () { hadithSheet(hs); }, L('المصدر، عرض الحديث في التطبيق', 'Source. Open the hadith')); }
    if (zb && zb.b) { var bl = L('حصن المسلم', 'Hisn al-Muslim') + ' · ' + ar(zb.b) + (zb.s ? ' · ' + zb.s : ''); chip(bl, '', null, L('المصدر: ', 'Source: ') + bl); }  
  }
  var GRADES = ['متفق عليه', 'صحيح', 'حسن'];
   
  var ZCNT = { 'مرة': 1, 'مرة واحدة': 1, 'مرتين': 2, 'ثلاث مرات': 3, 'ثلاثا': 3, 'أربع مرات': 4, 'خمس مرات': 5, 'سبع مرات': 7, 'عشر مرات': 10, 'مائة مرة': 100, 'مئة مرة': 100, '100 مرة': 100 };
  function zCnt(x, n) {
    return String(x || '').replace(/\s*\(([^()]{2,48})\)(?!\s*،?\s*[أا][\u064B-\u0652]*و[\u064B-\u0652]*\s*\()/g, function (m, t) {
      var k = t.replace(/[\u064B-\u0652\u0640]/g, '').replace(/\s+/g, ' ').trim(), mm = k.match(/^(مرة واحدة|مرة|مرتين|ثلاث مرات|ثلاثا|أربع مرات|خمس مرات|سبع مرات|عشر مرات|مائة مرة|مئة مرة|100 مرة)( .+)?$/);
      if (!mm || ZCNT[mm[1]] !== n) return m;
      return mm[2] ? ' (' + t.trim().split(/\s+/).slice(mm[1].split(' ').length).join(' ') + ')' : '';
    });
  }
  var ZCNTEN = { once: 1, twice: 2, thrice: 3, three: 3, four: 4, five: 5, seven: 7, ten: 10, '3': 3, '4': 4, '7': 7, '10': 10, '100': 100, 'one hundred': 100, 'a hundred': 100 };
  function zCntEn(x, n) {
    return String(x || '').replace(/\s*\((?:recite\s+)?(once|twice|thrice|three|four|five|seven|ten|one hundred|a hundred|\d+)(?:\s+times)?(?:\s+in arabic)?([^()]*?)\.?\)/gi, function (m, w, rest) {
      if (ZCNTEN[w.toLowerCase()] !== n || /^\s*[,;]/.test(rest)) return m;
      rest = rest.trim(); return rest ? ' (' + rest + ')' : '';
    });
  }
  function zChip(icon, label, cls, fn) {
    var b = el('button', 'ad-src z-chip ' + cls); b.type = 'button'; b.setAttribute('data-no-i18n', '');
    b.innerHTML = ji(icon, 'ji-xs') + '<span></span>'; b.lastChild.textContent = label;
    b.addEventListener('click', function (e) { e.stopPropagation(); if (UI && UI.haptic) UI.haptic(); fn(); }); return b;
  }
  function sourceHadithRows(hs) {
    return (hs || []).slice(0, 3).map(function (n) {
      var m = META[n]; return { icon: 'hadith', c: '--j-c-blue', t: m && m[2] || gradeName(m ? m[0] : -1), s: m && m[1] || (snips && snips.h[n] && snips.h[n][4]) || L('عرض الحديث', 'Open the hadith'), fn: function () { hadithSheet([n].concat(hs.filter(function (x) { return x !== n; }))); } };
    });
  }

   
  function auditOf(it) {
    if (it.kind === 'h') { var z = data.chapters[it.ci].z[it.zi]; return z && z.audit; }
    return it.kind === 's' ? it.h.audit : it.kind === 'v' ? it.recording.audit : null;
  }
  function auditRows(a) {
    if (!a) return [];
    var rows = [{icon:'book-open-check',c:'--j-c-blue',t:a.grade,s:a.source}];
     
    if (a.note && !INTERNAL_NOTE.test(a.note)) rows.push({icon:'info',c:'--j-gold',t:L('بيان', 'Note'),s:a.note});
    if (a.countNote && !INTERNAL_NOTE.test(a.countNote)) rows.push({icon:'info',c:'--j-gold',t:L('العدد', 'Count'),s:a.countNote});
    if (a.original) rows.push({icon:'book-open-check',c:'--j-c-blue',t:L('نص الرواية', 'Narration text'),s:a.original});
    return rows;
  }
  function auditLink(a, body) {
    (a && a.urls || []).forEach(function (url) {
      if (!/^https:\/\/(?:sunnah\.com|dorar\.net|quran\.com|hadeethenc\.com|www\.hisnmuslim\.com|www\.youtube\.com)\//.test(url)) return;
      var link = el('a', 'j-btn j-btn--gray j-btn--sm', L('المصدر: ', 'Source: ') + url.replace('https://',''));
      link.href=url; link.target='_blank'; link.rel='noopener noreferrer'; body.appendChild(link);
    });
  }
  var INTERNAL_NOTE = /السابق|مراجعة|يُراجع|يراجع|المصلي|نُقل|أُضيف|يُعرض في/;  
  function auditNote(z, title) {
    var box=el('section','audit-note j-card');
    box.appendChild(el('h3','',title)); box.appendChild(el('p','',pretty(z.x)));
    var a=z.audit;
    if (a) { box.appendChild(el('p','audit-meta',a.source+' · '+a.grade)); if(a.note && !INTERNAL_NOTE.test(a.note)) box.appendChild(el('p','audit-meta',a.note));   auditLink(a,box); }
    return box;
  }
  function archivedFavouriteNotes() {
    return fav.map(function(id){var m=/^(\d+):(\d+)$/.exec(id),z=m&&data.chapters[m[1]]&&data.chapters[m[1]].z[m[2]]; return z&&z.noteOnly?{z:z,id:id,title:data.chapters[m[1]].t}:null;}).filter(Boolean);
  }
  function auditCategoryPanel(box) {
    var panel=$('audit-panel'); if(panel)panel.remove();
    panel=el('div','audit-panel'); panel.id='audit-panel'; panel.setAttribute('data-no-i18n','');
    var notes=[];
    if(cur.kind==='fav') notes=archivedFavouriteNotes();
    else {
      var cis=cur.kind==='chapter'?[cur.set.ci]:(cur.cat.c||[]).concat(cur.cat.set?[cur.cat.set[0]]:[]);
      cis.forEach(function(ci){data.chapters[ci].z.forEach(function(z,zi){if(z&&z.noteOnly)notes.push({z:z,id:ci+':'+zi,title:data.chapters[ci].t});});});
    }
    if(cur.cat.auditIntro) panel.appendChild(el('p','audit-intro',L(cur.cat.auditIntro[0],cur.cat.auditIntro[1])));
    if(notes.length) {
      var b=el('button','j-btn j-btn--gray j-btn--sm',L('الفضل والإرشادات', 'Virtues and guidance')+' · '+L(ar(notes.length),String(notes.length)) );b.type='button';b.id='audit-notes-open';
      b.addEventListener('click',function(){var body=el('div');notes.forEach(function(n){var c=auditNote(n.z,n.title); if(cur.kind==='fav'){var rm=el('button','j-btn j-btn--gray j-btn--sm',L('إزالة من المفضلة', 'Remove from favorites'));rm.type='button';rm.addEventListener('click',function(){if(toggleFav(n.id)===null)return;closeSheet();openFav();});c.appendChild(rm);}body.appendChild(c);});openSheet({title:L('الفضل والإرشادات', 'Virtues and guidance'),body:body,detents:['large']});});
      panel.appendChild(b);
    }
    if(panel.children.length)box.parentNode.insertBefore(panel,box);
  }
  function zSrcRows(it) {
    var audit = auditOf(it);
    if (audit) { var reviewed=auditRows(audit), ids=it.kind==='h'?(SRC[it.id]||[]):it.kind==='s'?[it.h.n]:[]; ids.slice(0,2).forEach(function(id){reviewed.push({icon:'hadith',c:'--j-c-blue',t:L('الحديث في المكتبة', 'Hadith in the library'),s:L('اقرأ الحديث كاملًا', 'Read the full hadith'),fn:function(){hadithSheet([id]);}});}); return reviewed; }
    var rows = [];
    if (it.kind === 'v') return [{icon:'headphones',c:'--j-gold',t:recordingLabel(it),s:it.recording.stamp,fn:function () { window.open(it.recording.url, '_blank', 'noopener'); }}];
    if (it.kind === 'u') return rows;
    if (it.kind === 'q') {
      rows = sourceHadithRows(SRC[it.id]);
      var note = col.qSourceNotes && col.qSourceNotes[it.id];
      if (note) rows.push({ icon: 'info', c: '--j-gold', t: L('تنبيه', 'Note'), s: L(note[0], note[1]) });
      if (!rows.length) rows.push({ icon: 'info', c: '--j-gold', t: L('دعاء من القرآن', 'A Quranic supplication'), s: L('دعاء قرآني، دون نسبة وقت أو عدد أو فضل خاص لقراءته إلى النبي ﷺ.', 'A Quranic supplication; no special prophetic time, count or virtue for reciting it is claimed.') });
      rows.push({ icon: 'quran', c: '--j-gold', t: L('قراءة السورة', 'Read the surah'), s: refLabel(it.q.s, it.q.a, it.q.b), fn: function () { quranSheet(it.q.s, it.q.a, it.q.b); } }); return rows;
    }
    if (it.kind === 's') { var ms = META[it.h.n]; rows.push({ icon: 'hadith', c: '--j-c-blue', t: gradeName(ms ? ms[0] : it.h.g), s: ms && ms[1] || '', fn: function () { hadithSheet([it.h.n]); } }); return rows; }
    var zb = data.chapters[it.ci] && data.chapters[it.ci].z[it.zi], qs = qRanges(QMAP[it.id]), hs = zb && zb.b && !qs.length ? null : SRC[it.id];
    rows = sourceHadithRows(hs);
    if (!(zb && zb.nh)) rows.push({ icon: 'book-open-check', c: '--j-c-emerald', t: L('حصن المسلم', 'Hisn al-Muslim') + (zb && zb.opener ? ' · ' + data.chapters[it.ci].t : zb && zb.b ? ' · ' + ar(zb.b) : ''), s: zb && zb.opener ? zb.s : (zb && zb.s ? zb.s + ' · ' : '') + data.chapters[it.ci].t });
    var zn = zNotes(hisnPeriodText(it), it.n, it.w).notes; if (!zn.length && !it.w && zb && zb.w) zn.push(zb.w === 'm' ? L('صباحًا', 'In the morning') : L('مساءً', 'In the evening'));
    if (zn.length) rows.push({ icon: 'info', c: '--j-gold', t: L('تنبيه', 'Note'), s: zn.join(' · ') });
    qs.forEach(function (r) { rows.push({ icon: 'quran', c: '--j-gold', t: L('قراءة السورة', 'Read the surah'), s: refLabel(r.s, r.a, r.b), fn: function () { quranSheet(r.s, r.a, r.b); } }); });
    return rows;
  }
  function zSrcSheet(it) {
     
    var a0 = auditOf(it), ids0 = it.kind === 'h' ? (SRC[it.id] || []) : it.kind === 's' ? [it.h.n] : it.kind === 'q' ? (SRC[it.id] || []) : [];
    if (!ids0.length && a0 && a0.urls) a0.urls.forEach(function (u) { var m = /^\/islam\/hadith\/#(\d+)$/.exec(u); if (m && ids0.indexOf(+m[1]) < 0) ids0.push(+m[1]); });  
    if (ids0.length) { hadithSheet(ids0.slice()); return; }
    if (it.kind === 'q') { quranSheet(it.q.s, it.q.a, it.q.b); return; }
    if (it.kind === 'h' && a0) {
      var pb = el('div', 'ad-hsheet');
      var tx0 = a0.original || data.chapters[it.ci].z[it.zi].x; pb.appendChild(el('p', 'ad-hsheet__text', pretty(tx0)));
      if (a0.grade || a0.source) { var tk0 = el('p', 'ad-hsheet__tk'); if (a0.grade) tk0.appendChild(el('b', 'ad-hsheet__grade', a0.grade)); if (a0.source) { var sr0 = el('span', 'ad-hsheet__by', a0.source); sr0.dir = 'auto'; tk0.appendChild(sr0); } pb.appendChild(tk0); }  
      var r0 = el('div', 'ad-hsheet__btns'), cp0 = el('button', 'j-btn j-btn--gray'); cp0.type = 'button'; cp0.innerHTML = ji('copy'); cp0.setAttribute('aria-label', 'نسخ الحديث');
      cp0.addEventListener('click', function () { copyText(pretty(tx0) + '\n— ' + (a0.grade || '') + (a0.source ? '، ' + a0.source : '')); }); r0.appendChild(cp0);
      pb.appendChild(r0);
      openSheet({ title: L('الحديث', 'Hadith'), body: pb, detents: ['medium', 'large'] }); return;
    }
    var body = el('div'), ul = el('ul', 'j-list has-icons z-srclist');
    if (it.kind === 'v' && !auditOf(it)) {
      var link = el('a', 'j-row'), text = el('span', 'j-row__body'); link.href = it.recording.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
      text.appendChild(el('span', 'j-row__title', recordingLabel(it))); text.appendChild(el('span', 'j-row__sub', 'YouTube · ' + it.recording.stamp)); link.appendChild(text); body.appendChild(link);
      openSheet({title:L('المصدر', 'Source'),body:body,detents:['fit']}); return;
    }
    zSrcRows(it).forEach(function (o) {
      var li = el('li'), b = el(o.fn ? 'button' : 'div', 'j-row'); if (o.fn) b.type = 'button';
      b.innerHTML = '<span class="j-row__icon" style="--c:var(' + o.c + ')">' + ji(o.icon) + '</span><span class="j-row__body"><span class="j-row__title"></span>' + (o.s ? '<span class="j-row__sub"></span>' : '') + '</span>' + (o.fn ? ji('chevron-right', 'j-row__chev ji-dir') : '');
      b.querySelector('.j-row__title').textContent = o.t; if (o.s) b.querySelector('.j-row__sub').textContent = o.s;
      if (o.fn) b.addEventListener('click', function () { closeSheet(); setTimeout(o.fn, 60); });
      li.appendChild(b); ul.appendChild(li);
    });
    body.appendChild(ul); auditLink(auditOf(it),body); openSheet({ title: L('المصدر', 'Source'), body: body, detents: ['large'] });
  }
  function recordingLabel(it) { return L('من تسجيل ', 'From the recording of ') + L(it.voice.ar, it.voice.en); }
   
  function zExtShow(h, pane) {
    var m = h[5];
    pane.appendChild(el('p', 'ad-hsheet__text', h[0]));
    var row = el('div', 'ad-hsheet__btns');
    var cp = el('button', 'j-btn j-btn--gray'); cp.type = 'button'; cp.innerHTML = ji('copy'); cp.setAttribute('aria-label', 'نسخ الحديث');
    cp.addEventListener('click', function () { copyText(h[0] + '\n— ' + m.g + '\n' + m.u); }); row.appendChild(cp);
    pane.appendChild(row);
  }
  function zChips(it) {
    if (it.kind === 'u') return null;
    var box = el('span', 'z-chips'), fd = it.kind === 'h' && FADL[it.id] && FADL[it.id][1] && FADL[it.id]  ;
    if (fd) box.appendChild(zChip('sparkles', L('الفضل', 'Virtue'), 'is-fadl', function () { hadithSheet([fd[0]].concat((SRC[it.id] || []).filter(function (n) { return n !== fd[0]; })), { title: L('الفضل', 'Virtue'), en: fadlEn(it.id) }); }));
    if (zSrcRows(it).length) box.appendChild(zChip('book-open-check', L('المصدر', 'Source'), 'is-srcc', function () { zSrcSheet(it); }));
    return box.children.length ? box : null;
  }
  function gradeName(g) { return (snips && snips.grades[g]) || GRADES[g] || 'حديث'; }

  function card(it, idx, total) {
    var c = el('article', 'z j-card' + (it.kind === 'q' ? ' is-q' : '')); c.setAttribute('data-k', it.key);
    var head = el('div', 'z-head');
    head.appendChild(el('span', 'z-idx', ar(idx) + ' / ' + ar(total)));
    if (it.kind !== 'h') head.appendChild(el('span', 'z-title', it.kind === 'q' ? it.q.t : it.h.t));
    else if (cur && cur.kind === 'fav') head.appendChild(el('span', 'z-title', data.chapters[it.ci].t));
    var acts = el('span', 'z-acts');
    var fb = el('button', 'z-act z-fav'); fb.type = 'button'; fb.innerHTML = HEART;
    function paintFav() { var on = isFav(it.id); fb.setAttribute('aria-pressed', String(on)); fb.setAttribute('aria-label', on ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'); }
    paintFav();
    fb.addEventListener('click', function () { var on = toggleFav(it.id); if (on === null) return; paintFav(); fb.classList.remove('pop'); void fb.offsetWidth; fb.classList.add('pop'); if (UI) UI.haptic(); toast(on ? 'أُضيف إلى المفضلة' : 'أُزيل من المفضلة', on ? 'heart' : 'trash'); });
     
    var zText = function () { return plainText(it) + '\n— ' + shareLine(it); };
    var cb = el('button', 'z-act z-copy'); cb.type = 'button'; cb.innerHTML = ji('copy'); cb.setAttribute('aria-label', 'نسخ النص');
    cb.addEventListener('click', function () { if (UI) UI.haptic(); copyText(zText()); });
    var sb = el('button', 'z-act'); sb.type = 'button'; sb.innerHTML = ji('share'); sb.setAttribute('aria-label', 'مشاركة');
    sb.addEventListener('click', function () {
      if (!window.FawzCards || it.kind==='u') {shareText(zText());return;}
      var original=it.kind==='h'?hisnPeriodText(it):plainText(it);
      if (!original) {shareText(zText());return;}
      FawzCards.open({kind:'dhikr',text:original,reference:shareLine(it),referenceLang:'ar',textAction:function(){shareText(zText());}});
    });
    acts.appendChild(fb); acts.appendChild(cb); acts.appendChild(sb); head.appendChild(acts);
    if (cardMenu(it, true)) { var zp = head.firstChild; zp.classList.add('is-btn'); zp.setAttribute('role', 'button'); zp.tabIndex = 0; zp.setAttribute('aria-label', 'الذكر ' + idx + ' من ' + total + '، خيارات');
      zp.addEventListener('click', function () { cardMenu(it); }); zp.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cardMenu(it); } }); zLongPress(c, it); }
    var zc = zChips(it); if (zc) head.insertBefore(zc, head.firstChild);  
    c.appendChild(head);
    var p = el('p', 'zx');
    if (it.kind === 'h') p.innerHTML = hisnHtml(zCnt(zNotes(hisnPeriodText(it), it.n, it.w).x, it.n), it.w);    
    else if (it.kind === 'q') { p.classList.add('zq-only'); if (quran) p.innerHTML = quranHtml(it.q); else { p._q = it.q; p.setAttribute('data-q', ''); p.classList.add('is-loading'); p.innerHTML = '<span class="j-skel j-skel--text"></span><span class="j-skel j-skel--text" style="width:70%"></span>'; } }
    else p.textContent = it.h.x;
    c.appendChild(p);
    p._dhikr = it; latinLine(p);
    var mean = it.kind === 'v' ? L('', it.recording.en) : it.kind === 'h' && EN && EN[it.ci + ':' + it.zi];
    if (it.kind === 'q' && notAr()) { var mq = el('p', 'z-mean'); mq.dir = 'ltr'; mq.setAttribute('data-no-i18n', ''); mq.hidden = true; c.appendChild(mq); txFill(mq, it.q, true); }
    if (mean) { var mp = el('p', 'z-mean'); mp.setAttribute('dir', 'ltr'); mp.setAttribute('lang', 'en'); mp.setAttribute('data-no-i18n', ''); meanPut(mp, mp, it.kind === 'v' ? mean : zEnNotes(zCntEn(hisnPeriodMeaning(it, mean), it.n)));       c.appendChild(mp); }
    var fd = it.kind === 'h' && FADL[it.id] && FADL[it.id][1] && FADL[it.id]  ;
    if (fd) {
      var fv = el('button', 'z-fadl'); fv.type = 'button';
      fv.innerHTML = '<span class="z-fadl__k">' + ji('sparkles', 'ji-xs') + L('الفضل', 'Virtue') + '</span><span class="z-fadl__t"></span>';
      fv.querySelector('.z-fadl__t').textContent = (notAr() ? FADL_SHORT_EN[it.id] : fd[2]) || (fd[1] ? '«' + fd[1] + '»' : '');    
      fv.setAttribute('aria-label', fd[1] ? L('الفضل: ', 'Virtue: ') + fd[1] + L('. عرض الحديث', '. Open the hadith') : L('الفضل، عرض الحديث', 'Virtue. Open the hadith'));
      fv.addEventListener('click', function () { hadithSheet([fd[0]].concat((SRC[it.id] || []).filter(function (n) { return n !== fd[0]; })), { title: L('الفضل', 'Virtue'), en: fadlEn(it.id) }); });
      c.appendChild(fv);
    }
    var foot = el('div', 'z-foot');
    var tm = el('span', 'z-times'); tm.innerHTML = ji('refresh', 'ji-xs') + '<span></span>'; tm.lastChild.textContent = times(it.n); foot.appendChild(tm);
    sourceChips(it, foot);
    c.appendChild(foot);
    var tap = el('button', 'tap'); tap.type = 'button';
    c.appendChild(tap);
    function paint() {
      var d = Math.min(prog.c[it.key] || 0, it.n), left = it.n - d, done = left === 0;
      tap.style.setProperty('--p', (d / it.n).toFixed(3));  
      c.classList.toggle('done', done);
      if (done) { tap.innerHTML = '<span class="tap__ok">' + ji('check', 'ji-bold') + '</span><span class="l">تم · اضغط مطولًا للتراجع</span>'; tap.setAttribute('aria-label', 'تم'); return; }
      tap.innerHTML = '<span class="fill" style="width:' + (d / it.n * 100).toFixed(1) + '%"></span><span class="n">' + ar(left) + '</span><span class="l">' + (d ? 'متبقٍّ من ' + ar(it.n) : it.n > 1 ? 'اضغط للعدّ' : 'اضغط عند القراءة') + '</span>';
      tap.setAttribute('aria-label', d ? 'متبقٍّ ' + left + ' من ' + it.n + '، اضغط للعدّ' : 'اضغط للعدّ، ' + times(it.n));
    }
    paint();
    tap.addEventListener('click', function () {
      if (tap._held) { tap._held = false; return; }
      freshDay();
      var d = prog.c[it.key] || 0; if (d >= it.n) return;
      if(window.JawnaXSyncTap)JawnaXSyncTap('adhkar',[it.key,1,prog.day]);   prog.c[it.key] = d + 1;
       
      if (cur && cur.set && cur.set.ci === 0 && cur.set.w && d + 1 < it.n && prog[cur.cat.id] !== it.key && canResumeDaily()) prog[cur.cat.id] = it.key;
      saveProg(); paint();
      tap.classList.remove('bump'); void tap.offsetWidth; tap.classList.add('bump');
      if (prog.c[it.key] >= it.n) {
        buzz([18, 50, 18]);
        progress(true);
        if (akpFinished(c)) return;  
        var next = c.nextElementSibling; while (next && (next.classList.contains('done') || !next.classList.contains('z'))) next = next.nextElementSibling;
        if (next) setTimeout(function () { zAutoUntil = Date.now() + 1500;   next.scrollIntoView({ behavior: matchMedia("(width < 0px)").matches ? 'auto' : 'smooth', block: 'center' }); }, 420);
      } else buzz(8);
    });
     
    var hold;
    tap.addEventListener('pointerdown', function () { clearTimeout(hold); hold = setTimeout(function () { var d = prog.c[it.key] || 0; if (!d) return; tap._held = true; if(window.JawnaXSyncTap)JawnaXSyncTap('adhkar',[it.key,-1,dayKey()]);   prog.c[it.key] = d - 1; saveProg(); paint(); progress(false); buzz(20); toast('تراجعت مرة', 'arrow-uturn'); }, 650); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { tap.addEventListener(ev, function () { clearTimeout(hold); }); });
    c._paint = paint;
    return c;
  }
   
  function zTapArea() { return load('tapArea', 'screen') === 'counter' ? 'counter' : 'screen'; }
  function zTapAppearance() { document.documentElement.setAttribute('data-adhkar-tap', zTapArea()); document.documentElement.classList.toggle('ad-screen-count', zTapArea() === 'screen' && !$('v-cat').hidden && !!cur && cur.mode === 'cards'); }
  zTapAppearance();
  addEventListener('storage', function (e) { if (!e.key || e.key === KEY + 'tapArea') zTapAppearance(); });
  function zTapControl() {
    var wrap = el('div', 'akp-view'); wrap.setAttribute('data-no-i18n', '');
    var label = el('p', 'akp-view__t', L('العدّ بالنقر', 'Tap to count')); label.id = 'ad-tap-label'; wrap.appendChild(label);
    var seg = el('div', 'j-seg j-seg--lg'); seg.id = 'ad-tap-area'; seg.setAttribute('aria-labelledby', label.id);
    [['screen', L('كامل الشاشة', 'Whole screen')], ['counter', L('العداد فقط', 'Counter only')]].forEach(function (o) { var b = el('button', '', o[1]); b.value = o[0]; if (o[0] === zTapArea()) b.setAttribute('aria-checked', 'true'); seg.appendChild(b); });
    seg.addEventListener('change', function (e) { save('tapArea', e.detail.value === 'counter' ? 'counter' : 'screen'); zTapAppearance(); });
    wrap.appendChild(seg); return wrap;
  }
  function zScreenCounter(target) {
    if (zTapArea() !== 'screen' || $('v-cat').hidden || !cur || cur.mode !== 'cards' || document.querySelector('.j-sheet,[aria-modal="true"]')) return null;
    if (akpOn()) return akp.pages[akp.i] && akp.pages[akp.i].querySelector('.tap');
    var card = target.closest('.z');
    if (!card) { var area = 0; Array.prototype.forEach.call($('v-cat').querySelectorAll('.z'), function (n) { var r = n.getBoundingClientRect(), h = Math.min(innerHeight - 70, r.bottom) - Math.max(70, r.top); if (h > area) { area = h; card = n; } }); }
    return card && card.querySelector('.tap');
  }
  

  var zAutoUntil = 0, zScrollAt = 0;
  function zCountSurface(c, getTap) {
    var gesture = null, touchUpAt = 0;
    c.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary) { if (gesture) gesture.blocked = true; return; }
      gesture = { id: e.pointerId, x: e.clientX, y: e.clientY, at: Date.now(), blocked: e.button !== 0 || Date.now() - zScrollAt < 120 };
    }, { passive: true });
    c.addEventListener('pointermove', function (e) {
      if (gesture && e.pointerId === gesture.id && (Math.abs(e.clientX - gesture.x) > 10 || Math.abs(e.clientY - gesture.y) > 10)) gesture.blocked = true;
    }, { passive: true });
    c.addEventListener('pointercancel', function () { if (gesture) gesture.blocked = true; }, { passive: true });
    c.addEventListener('scroll', function () { if (Date.now() < zAutoUntil) return; zScrollAt = Date.now(); if (gesture) gesture.blocked = true; }, { passive: true, capture: true });
    function fire(e) {
      var target = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      if (e.defaultPrevented || !target || !target.isConnected   || target.closest('button,a,input,textarea,select,label,[role="button"],[contenteditable="true"],.j-sheet,.j-scrim,.zv-bar')) return;
      if (gesture && (gesture.blocked || Date.now() - gesture.at >= 500)) return;
      var selection = window.getSelection && window.getSelection();
      if (selection && !selection.isCollapsed && (c.contains(selection.anchorNode) || c.contains(selection.focusNode))) return;
      var tap = getTap(target); if (tap) tap.click();
    }
    c.addEventListener('pointerup', function (e) {
      if (!gesture || e.pointerId !== gesture.id || e.pointerType === 'mouse') return;
      touchUpAt = Date.now(); fire(e); gesture.blocked = true;
    }, { passive: true });
    c.addEventListener('click', function (e) {
      if (Date.now() - touchUpAt < 800) return;  
      fire(e);
    });
  }
   
   
  var lastReadingTap = null;
  document.body.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) lastReadingTap = null;
  }, { passive: true });
  document.body.addEventListener('touchend', function (e) {
    var prev = lastReadingTap, finger = e.changedTouches[0], now = Date.now();
    lastReadingTap = null;
    if (!finger || e.touches.length || e.changedTouches.length !== 1 || e.defaultPrevented ||
        e.target.closest('button,a,input,textarea,select,label,[role="button"],[contenteditable],.j-sheet,.j-scrim,.zv-bar') ||
        !e.target.closest('#v-cat,#v-tasbih,#v-wird')) return;
    if (prev && now - prev.at < 350 && Math.hypot(finger.clientX - prev.x, finger.clientY - prev.y) < 40 && e.cancelable) e.preventDefault();
    lastReadingTap = { at: now, x: finger.clientX, y: finger.clientY };
  }, { passive: false });
  zCountSurface(document.body, zScreenCounter);
  function cardMenu(it, probe) {
    var body = el('div');
    var ul = el('ul', 'j-list has-icons');
    function row(icon, title, fn, color) {
      var li = el('li'), b = el('button', 'j-row'); b.type = 'button';
      b.innerHTML = '<span class="j-row__icon" style="--c:var(' + (color || '--j-c-gray') + ')">' + ji(icon) + '</span><span class="j-row__body"><span class="j-row__title"></span></span>';
      b.querySelector('.j-row__title').textContent = title;
      b.addEventListener('click', function () { closeSheet(); setTimeout(fn, 60); });
      li.appendChild(b); ul.appendChild(li);
    }
    var text = function () { return plainText(it) + '\n— ' + shareLine(it); };
    void text;  
    if (it.kind === 'h') {
      var inW = hasItem(function (x) { return x.type === 'dhikr' && x.ci === it.ci && x.zi === it.zi; });
      row('checklist', inW ? 'إزالة من وردي' : 'إضافة إلى وردي', function () {
        if (inW) removeWird(function (x) { return x.type === 'dhikr' && x.ci === it.ci && x.zi === it.zi; }); else addWird({ type: 'dhikr', ci: it.ci, zi: it.zi });
      }, '--j-c-purple');
      if (cur && cur.kind !== 'chapter' && !(cur.set && cur.set.ci === it.ci)) row('book-open-check', 'فتح الباب: ' + data.chapters[it.ci].t, function () { go('c' + it.ci); }, '--j-c-emerald');
    }
    if (prog.c[it.key]) row('refresh', 'إعادة عدّ هذا الذكر', function () { if(window.JawnaXSyncTap)JawnaXSyncTap('adhkar',[it.key,-prog.c[it.key],dayKey()]);   delete prog.c[it.key]; saveProg(); var n = document.querySelector('[data-k="' + it.key + '"]'); if (n && n._paint) n._paint(); progress(false); }, '--j-c-orange');
    if (probe) return it.kind === 'h' || !!prog.c[it.key] || it.kind === 'q' || it.kind === 's';  
    if (!ul.children.length) { toast(L('لا خيارات أخرى لهذا الذكر', 'No other options for this dhikr')); return; }
    body.appendChild(ul);
    openSheet({ title: it.kind === 'q' ? it.q.t : it.kind === 's' ? it.h.t : 'الذكر', body: body, detents: ['fit'] });
  }
   
  function zLongPress(c, it) {
    var t = null, sx = 0, sy = 0, fired = false;
    function clear() { if (t) { clearTimeout(t); t = null; } }
    function ok(tg) { return !tg.closest('button,a,input,textarea,.tap,.zx,.z-mean,.z-fadl'); }
    c.addEventListener('touchstart', function (e) { clear(); fired = false; if (e.touches.length !== 1 || !ok(e.target)) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY;
      t = setTimeout(function () { t = null; fired = true; if (UI) UI.haptic(); cardMenu(it); }, 520); }, { passive: true });
    c.addEventListener('touchmove', function (e) { if (t && (Math.abs(e.touches[0].clientX - sx) > 10 || Math.abs(e.touches[0].clientY - sy) > 10)) clear(); }, { passive: true });
    c.addEventListener('touchend', function (e) { clear(); if (fired && e.cancelable) e.preventDefault(); });
    c.addEventListener('touchcancel', clear);
    c.addEventListener('contextmenu', function (e) { if (!ok(e.target)) return; e.preventDefault(); if (!fired) cardMenu(it); });
  }
  function progress(justFinished) {
    if (!cur) return;
    var n = cur.items.length, d = cur.items.filter(itemDone).length;
    $('banner-prog').hidden = !n;
    $('banner-count').textContent = d === n && n ? 'تم ' + ar(n) + ' من ' + ar(n) : ar(d) + ' من ' + ar(n);
    $('banner-fill').style.width = (n ? d / n * 100 : 0).toFixed(1) + '%';
    if (akpOn()) akpEnd();  
    var all = n > 0 && d === n && cur.mode === 'cards' && cur.kind !== 'fav'; $('all-done').hidden = !all;
    if (all && justFinished) {
      buzz([30, 60, 30, 60, 30]);
      markStreak();
      setTimeout(function () { $('all-done').scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 450);
    } else if (justFinished && cur.set) markStreak(true);
  }
   
   
  function markStreak(partial) {
    var S = window.JawnaStreak; if (!S || !cur) return;
    try {
      var w = cur.set ? cur.set.w : '';
      if (!partial && w === 'm') S.mark('adhkar-m');
      else if (!partial && w === 'e') S.mark('adhkar-e');
      else S.mark('adhkar', undefined, true);
    } catch (e) {}
  }
  $('edit-list').addEventListener('click', editList);  
  $('reset').addEventListener('click', function () {
    if (!cur) return;
    UI.confirm({ title: 'إعادة العدّ', text: 'يبدأ عدّ هذه الأذكار من الصفر لليوم.', ok: 'إعادة العدّ', destructive: true }).then(function (okd) {
      if (!okd) return;
      cur.items.forEach(function (it) { if(window.JawnaXSyncTap)JawnaXSyncTap('adhkar',[it.key,-(prog.c[it.key]||0),dayKey()]);   delete prog.c[it.key]; });
      saveProg(); drawCatBody(); scrollTo({ top: 0, behavior: 'smooth' }); toast('بدأ العدّ من جديد', 'refresh');
    });
  });
  $('share-all').addEventListener('click', function () {
    if (!cur) return;
    var title = $('banner-title').textContent;
    var text = title + '\n\n' + cur.items.map(function (it, i) { return ar(i + 1) + '. ' + plainText(it) + (it.n > 1 ? ' (' + times(it.n) + ')' : ''); }).join('\n\n') + '\n\n— ' + (cur.kind === 'cat' && cur.cat.kind === 'quran' ? 'القرآن الكريم' : 'حصن المسلم') + ' · ' + appN();
    shareText(text, title);
  });
   
  var akpView = load('view', 'pager') === 'list' ? 'list' : 'pager', akp = null;
  function akpWant() { return akpView === 'pager' && cur && cur.mode === 'cards' && cur.items.length > 0 && (cur.kind === 'cat' || cur.kind === 'chapter' || cur.kind === 'fav'); }
  function akpOn() { return !!(akp && akp.track.isConnected && document.documentElement.classList.contains('akp-on')); }
  function akpReduce() { return matchMedia("(width < 0px)").matches; }
  function akpOff() { document.documentElement.classList.remove('akp-on'); if (akp) { clearTimeout(akp.t); if (akp.ro) akp.ro.disconnect(); } akp = null; }
  function akpBuild(box) {
    akpOff();
    if (!akpWant() || !cur.items.length) return;
    document.documentElement.classList.add('akp-on');
    var top = el('div', 'akp-top');
    var prev = el('button', 'akp-nav akp-prev'); prev.type = 'button'; prev.innerHTML = ji('chevron-left', 'ji-dir'); prev.setAttribute('aria-label', L('الذكر السابق', 'Previous dhikr'));
    var next = el('button', 'akp-nav akp-next'); next.type = 'button'; next.innerHTML = ji('chevron-right', 'ji-dir'); next.setAttribute('aria-label', L('الذكر التالي', 'Next dhikr'));
    var mid = el('div', 'akp-mid'), pos = el('span', 'akp-pos'), bar = el('span', 'akp-bar'), fill = el('i'), dn = el('span', 'akp-dn');
    bar.appendChild(fill); mid.appendChild(pos); mid.appendChild(bar); mid.appendChild(dn);
    top.appendChild(prev); top.appendChild(mid); top.appendChild(next);
    var track = el('div', 'akp'); track.setAttribute('role', 'region'); track.setAttribute('aria-roledescription', 'carousel'); track.setAttribute('aria-label', $('banner-title').textContent || '');
    var g = '', pages = [];
    Array.prototype.slice.call(box.children).forEach(function (n) {
      if (n.classList.contains('ad-group')) { g = n.textContent; n.remove(); return; }
      if (!n.classList.contains('z')) return;
      var head = n.querySelector('.z-head'), tap = n.querySelector('.tap');
      if (g && head && !head.querySelector('.z-title')) head.insertBefore(el('span', 'z-title', g), head.querySelector('.z-acts'));
      var zi = head && head.querySelector('.z-idx'), za = head && head.querySelector('.z-acts'); if (zi && za) za.insertBefore(zi, za.firstChild);  
      var body = el('div', 'akp-body'); body.addEventListener('scroll', function () { akpEdge(body); }, { passive: true });
      Array.prototype.slice.call(n.children).forEach(function (k) { if (k !== head && k !== tap) body.appendChild(k); });
      n.insertBefore(body, tap);
      var pg = el('div', 'akp-pg'); pg.setAttribute('role', 'group'); pg.setAttribute('aria-roledescription', 'slide');
      pg.appendChild(n); track.appendChild(pg); pages.push(pg);
    });
    var end = el('div', 'akp-pg akp-end'); end.hidden = true;
    var ed = el('div', 'ad-done akp-done'); ed.innerHTML = $('all-done').innerHTML; end.appendChild(ed);
    var back = el('button', 'j-btn j-btn--gray j-btn--md akp-again'); back.type = 'button'; back.textContent = L('العودة إلى الأول', 'Back to the first');
     
    var doneB = el('button', 'j-btn j-btn--primary j-btn--md akp-fin'); doneB.type = 'button'; doneB.textContent = L('تم', 'Done'); doneB.addEventListener('click', function () { $('back').click(); });
    var acts = el('div', 'akp-endacts'); acts.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:16px'; back.style.marginTop = '0'; acts.appendChild(doneB); acts.appendChild(back); ed.appendChild(acts);
    back.addEventListener('click', function () { akpGo(0); });
    track.appendChild(end);
    box.textContent = ''; box.appendChild(top); box.appendChild(track);
    akp = { track: track, pages: pages, end: end, pos: pos, fill: fill, dn: dn, prev: prev, next: next, i: 0, t: 0, ro: null };
    prev.addEventListener('click', function () { akpGo(akp.i - 1); });
    next.addEventListener('click', function () { akpGo(akp.i + 1); });
    var tick = false;
    track.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; akpSync(); }); } }, { passive: true });
    if (window.ResizeObserver) { akp.ro = new ResizeObserver(function () {
       
      requestAnimationFrame(function () { if (akp && akp.track === track) akpLayout(); });
    }); akp.ro.observe(track); }
    var first = 0; for (var i = 0; i < cur.items.length; i++) if (!itemDone(cur.items[i])) { first = i; break; }
    if (cur.set && cur.set.ci === 0 && cur.set.w && canResumeDaily()) {
      var pos = dailyPosition(cur.items, cur.cat.id);
      if (pos >= 0) first = pos;
    }
    akp.want = first; akp.fk = 1; akpEnd(); requestAnimationFrame(akpLayout);
  }
  function akpLayout() {
    if (!akp || !akp.track.clientWidth) return;
    var h = akp.track.style.getPropertyValue('--akp-h'); akpSize(); if (h !== akp.track.style.getPropertyValue('--akp-h')) akp.fk++;
    if (akp.want != null) { akpGo(akp.want, true); akp.want = null; }
    akpSync();
  }
  function akpSize() {
    if (!akp) return;
    var tb = document.querySelector('.j-tabbar'), tbr = tb && tb.getBoundingClientRect(), tbh = tb && getComputedStyle(tb).display !== 'none' && tbr.width > tbr.height ? tbr.height : 0;  
    var r = akp.track.getBoundingClientRect(), top = r.top + scrollY;
     
    if (akpSize.safe == null) { var pr = el('div'); pr.style.cssText = 'position:fixed;visibility:hidden;height:env(safe-area-inset-bottom,0px)'; document.body.appendChild(pr); akpSize.safe = pr.getBoundingClientRect().height || 0; pr.remove(); }
    var rb = tbh || akpSize.safe; document.documentElement.style.setProperty('--akp-pb', rb + 'px');
    var h = Math.max(150, Math.round((window.visualViewport ? visualViewport.height : innerHeight) - top - rb - 10));  
    akp.track.style.setProperty('--akp-h', h + 'px');
  }
  function akpDir() { return getComputedStyle(akp.track).direction === 'rtl' ? -1 : 1; }
  function akpCount() { return akp.pages.length + (akp.end.hidden ? 0 : 1); }
  function akpGo(i, instant) {
    if (!akp) return;
    i = Math.max(0, Math.min(akpCount() - 1, i));
    var w = akp.track.clientWidth; if (!w) return;
    zAutoUntil = Date.now() + 1200;  
    akp.track.scrollTo({ left: akpDir() * i * w, behavior: instant || akpReduce() || Math.abs(i - akp.i) > 1 ? 'auto' : 'smooth' });
  }
  function akpSync() {
    if (!akp) return;
    var w = akp.track.clientWidth || 1, i = Math.round(Math.abs(akp.track.scrollLeft) / w), n = akp.pages.length;
    akp.i = i;
    var d = cur.items.filter(itemDone).length;
    akp.pos.textContent = i >= n ? L('تم', 'Done') : ar(i + 1) + ' / ' + ar(n);
    akp.dn.textContent = L('تم ', 'Done ') + ar(d);
    akp.fill.style.width = (n ? d / n * 100 : 0).toFixed(1) + '%';
    akp.prev.disabled = i <= 0; akp.next.disabled = i >= akpCount() - 1;
    for (var f = i - 1; f <= i + 1; f++) if (akp.pages[f] && akp.pages[f]._fk !== akp.fk) { akp.pages[f]._fk = akp.fk; akpFit(akp.pages[f]); }
    akp.pages.forEach(function (p, k) { var v = k === i; if (p._v !== v) { p._v = v; p.setAttribute('aria-hidden', String(!v)); if (v) p.removeAttribute('inert'); else p.setAttribute('inert', ''); } });
  }
  function akpEnd() { if (!akp) return; var all = cur.items.length > 0 && cur.items.every(itemDone) && cur.kind !== 'fav'; akp.end.hidden = !all; if (akp.want == null) akpSync();   }
   
  var AKP_K = [1.5, 1.32, 1.18, 1.08, 1];
  var AKP_KT = [2, 1.75].concat(AKP_K), akpTall = window.matchMedia && matchMedia('(orientation:portrait) and (min-width:768px) and (min-height:1000px)');  
  function akpFit(pg) {
    var z = pg.querySelector('.z'), body = pg.querySelector('.akp-body'); if (!z || !body || !body.clientHeight) return;
    var ks = akpTall && akpTall.matches ? AKP_KT : AKP_K;
    for (var j = 0; j < ks.length; j++) { z.style.setProperty('--akp-k', ks[j]); if (body.scrollHeight <= body.clientHeight + 8) break; }
    body.classList.toggle('is-long', j === ks.length); akpEdge(body);
  }
  function akpEdge(b) { var e = b.scrollTop + b.clientHeight >= b.scrollHeight - 4; if (b._e !== e) { b._e = e; b.classList.toggle('at-end', e); } }
  function akpFitAll() { if (!akp) return; akp.fk++; akpLayout(); }
  function akpFinished(c) {
    if (!akpOn()) return false;
    clearTimeout(akp.t);
    var pg = c.closest('.akp-pg'), at = akp.pages.indexOf(pg);
    akp.t = setTimeout(function () {
      if (!akpOn()) return;
      akpEnd();
      var to = -1, n = akp.pages.length;
      for (var k = at + 1; k < n; k++) if (!itemDone(cur.items[k])) { to = k; break; }
      if (to < 0) { if (!akp.end.hidden) to = n; else for (k = 0; k < at; k++) if (!itemDone(cur.items[k])) { to = k; break; } }
      if (to >= 0) akpGo(to);
    }, 600);
    return true;
  }
  function akpViewControl() {
    var wrap = el('div', 'akp-view');
    wrap.appendChild(el('p', 'akp-view__t', L('طريقة العرض', 'Layout')));
    var seg = el('div', 'j-seg j-seg--lg');
    [['pager', L('صفحات بالسحب', 'Swipe pages')], ['list', L('قائمة', 'List')]].forEach(function (o) { var b = el('button', '', o[1]); b.value = o[0]; if (o[0] === akpView) b.setAttribute('aria-checked', 'true'); seg.appendChild(b); });
    seg.addEventListener('change', function (e) { akpView = e.detail.value === 'list' ? 'list' : 'pager'; save('view', akpView); if (cur && !$('v-cat').hidden && cur.mode === 'cards') { drawCatBody(); scrollTo(0, 0); } });
    wrap.appendChild(seg); return wrap;
  }
  addEventListener('resize', function () { if (akpOn()) { var i = akp.i; akpFitAll(); akpGo(i, true); } });
  document.addEventListener('keydown', function (e) {
    if (!akpOn() || $('v-cat').hidden || e.target.closest && e.target.closest('input,textarea,[contenteditable]')) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    var fwd = (e.key === 'ArrowLeft') === (akpDir() < 0); e.preventDefault(); akpGo(akp.i + (fwd ? 1 : -1));
  });
   
  function akcMenu() {
    var body = el('div'), ul = el('ul', 'j-list has-icons');
    [['to-wird', 'checklist', '--j-c-purple'],   ['edit-list', 'pencil', '--j-c-orange'], ['reset', 'refresh', '--j-c-red']].forEach(function (o) {
      var src = $(o[0]); if (!src || src.hidden) return;
      var li = el('li'), b = el('button', 'j-row'); b.type = 'button';
      b.innerHTML = '<span class="j-row__icon" style="--c:var(' + o[2] + ')">' + ji(o[1]) + '</span><span class="j-row__body"><span class="j-row__title"></span></span>';
      b.querySelector('.j-row__title').textContent = src.querySelector('span').textContent;
      b.addEventListener('click', function () { closeSheet(); setTimeout(function () { src.click(); }, 60); });
      li.appendChild(b); ul.appendChild(li);
    });
    body.appendChild(ul); body.appendChild(adhkarDiacriticsControl()); body.appendChild(akpViewControl()); body.appendChild(zTapControl()); openSheet({ title: $('nav-title').textContent || '', body: body, detents: ['fit'] });
  }
  (function () { var s = $('act-tasbih'); if (!s || $('act-more')) return; var b = el('button', 'j-icon-btn'); b.id = 'act-more'; b.hidden = true; b.type = 'button'; b.innerHTML = ji('sliders'); b.setAttribute('aria-label', L('خيارات القائمة', 'List options')); b.addEventListener('click', akcMenu); s.parentNode.insertBefore(b, s); })();
   
  (function () {
    var t = $('act-tasbih'); if (!t || $('act-search')) return;
    function mk(id, icon, label, fn) { var b = el('button', 'j-icon-btn ad-homeic'); b.id = id; b.type = 'button'; b.innerHTML = ji(icon); b.setAttribute('aria-label', label); b.addEventListener('click', fn); t.parentNode.insertBefore(b, t); return b; }
    mk('act-search', 'search', L('بحث', 'Search'), function () { var on = document.documentElement.classList.toggle('ad-qopen'); var q = $('q'); if (on && q) q.focus(); else if (q && q.value) { q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); } });
    mk('act-hajj', 'kaaba', L('دليل الحج والعمرة', 'Hajj and Umrah guide'), function () { location.href = '/islam/hajj/'; });  
  })();
  $('act-tasbih').addEventListener('click', function () { go('tasbih'); });

   
  function openNames(c) {
    akpOff();  
    var oldPanel=$('audit-panel');if(oldPanel)oldPanel.remove();
    cur = { kind: 'names', cat: c, groups: [], items: [], mode: 'names' };
    banner(c, c.t, ar(col.names.length) + ' اسمًا');
    $('cat-tools').hidden = true; $('cat-hint').hidden = true; $('all-done').hidden = true; $('banner-prog').hidden = true; $('cat-foot').hidden = true;
    var box = $('cat-body'); box.textContent = '';
    var note = el('div', 'j-notice ad-note'); note.innerHTML = ji('info') + '<span></span>';
    note.lastChild.textContent = L('هذه القائمة المشهورة من أسماء الله الحسنى: ٩٩ اسمًا مع معانيها. ثبت فضل إحصاء تسعة وتسعين اسمًا، ولم يثبت تعيينها جميعًا في حديث صحيح، وأسماء الله أكثر من ذلك. لكل اسم مصدره، والأسماء المضافة من القائمة المشهورة موضّحة في صفحة المصدر.', 'The familiar traditional list: 99 names with their meanings. The virtue of knowing 99 names is authentic; a fixed enumeration of all 99 is not established by an authentic hadith. Allah’s names are not limited to this number. Each entry identifies its source.');
    var nh = el('button', 'ad-src is-h ad-note__src'); nh.type = 'button';
    nh.innerHTML = ji('hadith', 'ji-xs') + '<span></span>' + ji('chevron-right', 'ji-xs ad-src__chev');
    nh.querySelector('span').textContent = 'الحديث في المكتبة';
    nh.addEventListener('click', function () { hadithSheet([col.namesHadith || 10562]); });
    note.lastChild.appendChild(document.createTextNode(' ')); note.lastChild.appendChild(nh);
    box.appendChild(note);
    var grid = el('div', 'ad-names');
    col.names.forEach(function (n, i) {
      var b = el('button', 'ad-name'); b.type = 'button';
      b.innerHTML = '<span class="ad-name__i"></span><b class="ad-name__n"></b><small class="ad-name__m"></small>';
      b.querySelector('.ad-name__i').textContent = ar(i + 1);
      b.querySelector('.ad-name__n').textContent = n[0];
      b.querySelector('.ad-name__m').textContent = n[3] ? L(n[1], n[3]) : n[1];
      b.addEventListener('click', function () { nameSheet(i); });
      grid.appendChild(b);
    });
    box.appendChild(grid);
    return true;
  }
  function nameSheet(i) {
    var n = col.names[i], body = el('div', 'ad-namesheet');
    body.innerHTML = '<span class="ad-namesheet__i"></span><b class="ad-namesheet__n"></b><p class="ad-namesheet__m"></p>';
    body.querySelector('.ad-namesheet__i').textContent = ar(i + 1) + ' / ' + ar(col.names.length);
    body.querySelector('.ad-namesheet__n').textContent = n[0];
    body.querySelector('.ad-namesheet__m').textContent = n[3] ? L(n[1], n[3]) : n[1];
    var src = n[2] || '', sb = el('button', 'ad-src ad-namesheet__src'); sb.type = 'button';
    if (src === 'traditional99') {  
      sb.innerHTML = ji('info', 'ji-xs') + '<span></span>' + ji('chevron-right', 'ji-xs ad-src__chev');
      sb.querySelector('span').textContent = L('مصدر القائمة المشهورة', 'Source of the traditional list');
      sb.addEventListener('click', function () {
        var info = el('div', 'ad-namesheet');
        info.appendChild(el('p', '', L('ورد هذا الاسم في سرد الأسماء المشهور في رواية الترمذي ٣٥٠٧. سرد الأسماء لم يثبت في حديث صحيح؛ لذلك لا نعرضه على أنه تعيين ثابت عن النبي ﷺ. المعنى هنا شرح مختصر.', 'This name appears in the traditional enumeration recorded in Jami at-Tirmidhi 3507. The fixed enumeration is not established by an authentic hadith, so it is not presented as a confirmed prophetic list. Its meaning here is a short explanation.')));
        var link = el('a', 'ad-src', L('عرض مصدر القائمة', 'Read the list source')); link.href = 'https://sunnah.com/tirmidhi:3507'; link.target = '_blank'; link.rel = 'noopener noreferrer'; info.appendChild(link);
        openSheet({ title: L('مصدر القائمة المشهورة', 'Source of the traditional list'), body: info, detents: ['fit'] });
      });
    } else if (src.charAt(0) === 'h') {
      var hn = +src.slice(1), hm = META[hn];
      sb.className += ' is-h'; sb.innerHTML = ji('hadith', 'ji-xs') + '<span></span>' + ji('chevron-right', 'ji-xs ad-src__chev');
      sb.querySelector('span').textContent = 'ورد في الحديث' + (hm && hm[1] ? ' · ' + hm[1] : '');
      sb.addEventListener('click', function () { hadithSheet([hn]); });
    } else if (src) {
      var qa = src.split(':'), qs2 = +qa[0], qa2 = +qa[1];
      sb.className += ' is-q'; sb.innerHTML = ji('quran', 'ji-xs') + '<span></span>' + ji('chevron-right', 'ji-xs ad-src__chev');
      sb.querySelector('span').textContent = refLabel(qs2, qa2);
      sb.setAttribute('aria-label', 'الآية: ' + refLabel(qs2, qa2));
      sb.addEventListener('click', function () { quranSheet(qs2, qa2); });
    }
    if (src) body.appendChild(sb);
    var row = el('div', 'ad-namesheet__nav');
    [['chevron-left', 'السابق', i - 1], ['share', 'مشاركة', -2], ['chevron-right', 'التالي', i + 1]].forEach(function (x) {
      var b = el('button', 'j-btn j-btn--gray j-btn--md'); b.type = 'button'; b.innerHTML = ji(x[0], x[0] === 'share' ? '' : 'ji-dir');   b.setAttribute('aria-label', x[1]);
      if (x[2] === -2) b.addEventListener('click', function () { shareText(n[0] + ': ' + n[1] + '\n— أسماء الله الحسنى · ' + appN()); });
      else { b.disabled = x[2] < 0 || x[2] >= col.names.length; b.addEventListener('click', function () { nameSheet(x[2]); }); }
      row.appendChild(b);
    });
    body.appendChild(row);
    openSheet({ title: 'أسماء الله الحسنى', body: body, detents: ['fit'] });
  }

   
   
   
  function quranSheet(s, a, b) {
    b = b || a;
    var body = el('div', 'ad-qsheet');
    body.innerHTML = '<p class="ad-qsheet__ref"></p><div class="ad-qsheet__ayat"><span class="j-skel j-skel--text"></span><span class="j-skel j-skel--text"></span><span class="j-skel j-skel--text" style="width:60%"></span></div>';
    body.querySelector('.ad-qsheet__ref').textContent = refLabel(s, a, b);
    var open = el('a', 'j-btn j-btn--primary j-btn--block'); open.href = '/islam/quran/#' + s + ':' + a; open.innerHTML = ji('quran') + '<span>فتح في المصحف</span>';
    body.appendChild(open);
    openSheet({ title: 'من القرآن الكريم', body: body, detents: ['medium', 'large'] });
    getQuran().then(function () {
      var box = body.querySelector('.ad-qsheet__ayat'); box.textContent = '';
      var p = el('p', 'ad-qsheet__text'); var parts = [];
      for (var x = a; x <= b; x++) parts.push(esc(quran.surahs[s - 1].verses[x - 1][0]) + ' <span class="ayn">﴿' + ar(x) + '﴾</span>');
      p.innerHTML = parts.join(' '); box.appendChild(p);
      if (notAr()) { var mq = el('p', 'ad-qsheet__mean z-mean'); mq.dir = 'ltr'; mq.setAttribute('data-no-i18n', ''); mq.hidden = true; box.appendChild(mq); txFill(mq, { s: s, a: a, b: b }, true); }
      var tf = el('details', 'ad-tafsir'); var sm = el('summary', '', L('التفسير المختصر', 'Brief tafsir (Arabic)')); sm.setAttribute('data-no-i18n', ''); tf.appendChild(sm);
      for (var y = a; y <= b; y++) { var t = quran.surahs[s - 1].verses[y - 1][1]; if (t) { var tp = el('p', '', (b > a ? '(' + ar(y) + ') ' : '') + t); tf.appendChild(tp); } }
      if (quran.tafsir && quran.tafsir.name) tf.appendChild(el('small', '', quran.tafsir.name));
      box.appendChild(tf);
    }).catch(function () { body.querySelector('.ad-qsheet__ayat').innerHTML = '<p class="j-secondary">تعذر تحميل الآيات الآن. افتح المصحف لقراءتها.</p>'; });
  }
  function hadithSheet(nums, o) {
    o = o || {}; var body = el('div', 'ad-hsheet');
    body.innerHTML = '<span class="j-skel j-skel--title"></span><span class="j-skel j-skel--text"></span><span class="j-skel j-skel--text"></span><span class="j-skel j-skel--text" style="width:70%"></span>';
    openSheet({ title: o.title || L('الحديث', 'Hadith'), body: body, detents: ['medium', 'large'] });
    getSnips().then(function (S) {
      body.textContent = '';
      if (o.en) { var fe = el('p', 'ad-hsheet__fen'); fe.dir = 'ltr'; fe.lang = 'en'; fe.setAttribute('data-no-i18n', ''); fe.innerHTML = ji('sparkles', 'ji-xs') + '<span></span>'; meanPut(fe, fe.lastChild, o.en);   body.appendChild(fe); }  
      var list = nums.filter(function (n) { return S.h[n]; });
      if (!list.length) { body.appendChild(el('p', 'j-secondary', 'تعذر العثور على الحديث.')); return; }
      var pane = el('div');
      function show(n) {
        var h = S.h[n]; pane.textContent = '';
        if (h[5]) { zExtShow(h, pane); return; }  
        pane.appendChild(el('p', 'ad-hsheet__text', h[0]));
         
        var tk = el('p', 'ad-hsheet__tk'); tk.appendChild(el('b', 'ad-hsheet__grade', gradeName(h[1]))); if (h[4]) { var sr = el('span', 'ad-hsheet__by', h[4]); sr.dir = 'auto'; tk.appendChild(sr); } pane.appendChild(tk);
        var row = el('div', 'ad-hsheet__btns');
        if (/^\d+$/.test(String(n))) { var lib = el('a', 'j-btn j-btn--primary'); lib.href = '/islam/hadith/#' + n; lib.textContent = L('عرض في مكتبة الأحاديث', 'Open in the hadith library'); row.appendChild(lib); }
        var cp = el('button', 'j-btn j-btn--gray'); cp.type = 'button'; cp.innerHTML = ji('copy'); cp.setAttribute('aria-label', 'نسخ الحديث');
        cp.addEventListener('click', function () { copyText(h[0] + '\n— ' + (S.grades[h[1]] || '') + (h[4] ? '، ' + h[4] : '')); }); row.appendChild(cp);
        pane.appendChild(row);
      }
      if (list.length > 1) {
        var seg = el('div', 'j-seg ad-hsheet__seg');
        list.forEach(function (n, i) { var b = el('button', '', notAr() ? 'Narration ' + (i + 1) : 'رواية ' + ar(i + 1)); if (notAr()) b.setAttribute('data-no-i18n', '');   b.value = String(n); if (!i) b.setAttribute('aria-checked', 'true'); seg.appendChild(b); });
        seg.addEventListener('change', function (e) { var v = e.detail.value; show(/^\d+$/.test(v) ? +v : v); });  
        body.appendChild(seg); if (UI.wire) UI.wire(body);
      }
      body.appendChild(pane); show(list[0]);
    }).catch(function () { body.innerHTML = '<p class="j-secondary">تعذر تحميل الحديث الآن. تحقق من الاتصال.</p>'; });
  }

   
   
   
  var undoStack = [], flashUntil = 0, flashTimer, lastSel = null;
    var tPending = null, tDone = false, tResetLbl = false;
  function tAdvance() {
    var id = tPending; tPending = null; flashUntil = 0; if (!id) return;
    var i = -1; TS.items.forEach(function (x, k) { if (x.id === id) i = k; }); if (i < 0) return;
    if (i < TS.items.length - 1) { TS.sel = TS.items[i + 1].id; tSave(); } else { tDone = true; buzz([30, 50, 30, 50, 60]); }
  }
  function tRestart() {
    tDone = false; tPending = null; clearTimeout(flashTimer); flashUntil = 0;
    if (TS.items[0]) TS.sel = TS.items[0].id;
    TS.items.forEach(function (x) { var c = TS.cur[x.id]; if (c) c.c = 0; });
    undoStack = []; tSave(); tDraw(); buzz(10);
  }
  function tStop() { tDone = false; if (tPending) { clearTimeout(flashTimer); tPending = null; flashUntil = 0; } }
  function tCur(id) { var c = TS.cur[id]; if (!c || typeof c !== 'object') c = TS.cur[id] = { c: 0, r: 0 }; return c; }
  var tChipsKey = '', tBeadsKey = '';
  function tDraw() {
    var box = $('t-items'), it = tSel(); tLook();
    var key = TS.sel + '|' + TS.items.map(function (x) { return x.id + ':' + x.t; }).join('|');
    if (key !== tChipsKey) {
      tChipsKey = key; box.textContent = '';
      TS.items.forEach(function (x) {
        var b = el('button', '', tTrOf(x.t) || x.t);   b.type = 'button'; b.dataset.tid = x.id; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(it && x.id === it.id));
        b.addEventListener('click', function () { tSelect(x.id); });
        var held = false, timer, sx, sy;
        b.addEventListener('pointerdown', function (e) { held = false; sx = e.clientX; sy = e.clientY; timer = setTimeout(function () { held = true; tEdit(x); }, 650); });
        b.addEventListener('pointermove', function (e) { if (Math.abs(e.clientX-sx)>10 || Math.abs(e.clientY-sy)>10) clearTimeout(timer); });
        ['pointerup','pointercancel','pointerleave'].forEach(function (v) { b.addEventListener(v, function () { clearTimeout(timer); }); });
        b.addEventListener('click', function (e) { if (held) { e.preventDefault(); e.stopImmediatePropagation(); held = false; } }, true);
        box.appendChild(b);
      });
      var on = box.querySelector('[aria-checked="true"]'); if (on) on.scrollIntoView({block:'nearest',inline:'center',behavior:'auto'});
    }
    $('t-total').disabled = $('t-pad').disabled = !it;
    if (!it) { $('t-phrase').textContent = L('استعد الأذكار من الإعدادات', 'Restore adhkar in settings'); $('t-count').textContent = ar(0); $('t-today').textContent=$('t-all').textContent=ar(0); $('t-day').textContent=ar(tDayTotal()); $('t-undo').disabled=true; $('t-of').textContent=''; $('t-total').textContent=L('الإجمالي ', 'Total ')+ar(0); $('t-note').hidden=true; $('t-state').hidden=true; $('t-beads').hidden=true; $('t-arc').style.strokeDashoffset='628.32'; return; }
    var c = tCur(it.id), flashing = !it.noLimit && Date.now() < flashUntil;
    var shown = flashing ? it.target : c.c, stopped = !it.noLimit && !TS.cont && !TS.auto && c.c >= it.target;
    $('t-phrase').textContent = it.t;
     
    var tEn = !it.note && LN('', (function (v) { return L(v.split(' · ')[0], v); })(TEN[String(it.t || '').replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[إأآ]/g, 'ا').trim()] || ''));  
    $('t-note').textContent = it.note || tEn || ''; $('t-note').hidden = !(it.note || tEn); if (tEn) $('t-note').setAttribute('data-no-i18n', ''); else $('t-note').removeAttribute('data-no-i18n');
    $('t-count').textContent = ar(shown);
    $('t-count').dataset.digits = String(shown).length; $('t-count').style.fontSize=String(shown).length>9?'calc(230px / '+(String(shown).length*.6)+')':'';
    $('t-of').textContent = it.noLimit ? '∞' : L('من ', 'of ') + ar(it.target);
    var fraction = it.noLimit ? (c.c % 100) / 100 : Math.min(1, shown / it.target);
    var arc=$('t-arc'); if(fraction===0&&arc._fraction>0.75)arc.style.transition='none';else arc.style.removeProperty('transition');arc._fraction=fraction;arc.style.strokeDashoffset=String(628.32*(1-fraction));
    $('t-pad').classList.toggle('complete', flashing || stopped);
    $('t-state').textContent = it.noLimit ? '' : stopped ? L('اكتمل العدد · اضغط للبدء من جديد', 'Count done · tap to start again') : flashing ? L('اكتملت الدورة', 'Lap complete') : '';
    $('t-state').hidden = it.noLimit;
    var laps = it.noLimit ? Math.floor(c.c / 100) : c.r + (stopped ? 1 : 0);
    var bk = it.id + ':' + laps;
    if (bk !== tBeadsKey) { tBeadsKey = bk; var beads = $('t-beads'); beads.textContent = ''; beads.hidden = !laps;
      for (var k=0; k<Math.min(10,laps); k++) { var bead = el('i'); bead.setAttribute('aria-hidden','true'); beads.appendChild(bead); }
      if (laps>10) beads.appendChild(el('span','','+' + ar(laps-10)));
      beads.setAttribute('aria-label', L('الدورات المكتملة: ', 'Completed laps: ') + ar(laps));
    }
    tTotalPill();  
    $('t-today').textContent = ar(tToday(it.id)); $('t-all').textContent = ar(TS.all[it.id] || 0); $('t-day').textContent = ar(tDayTotal());
    $('t-undo').disabled = !undoStack.length;
    if (tDone && !it.noLimit) { $('t-phrase').textContent = L('أتممت الأذكار ✓', 'All adhkar done ✓'); $('t-count').textContent = ar(it.target); $('t-arc').style.strokeDashoffset = '0'; $('t-state').textContent = L('اضغط للبدء من جديد', 'Tap to start over'); }
  }
  function tTotalPill() {
    var p = $('t-total'), k = tSessNow() + '|' + tAllTotal() + '|' + L('a', 'e'); if (p._k === k) return; p._k = k; p.textContent = '';
    p.appendChild(el('span', 't-total__l', L('هذه الجلسة', 'This session'))); p.appendChild(el('b', 't-total__n', ar(tSess)));
    var dot = el('i', 't-total__dot', '·'); dot.setAttribute('aria-hidden', 'true'); p.appendChild(dot);
    p.appendChild(el('span', 't-total__l', L('الإجمالي', 'All time'))); p.appendChild(el('b', 't-total__n', ar(tAllTotal())));
  }
  function tSelect(id, direction) {
    tStop(); if (TS.sel === id) { tDraw(); return; }
    TS.sel = id; undoStack = []; tSave(); tDraw();
    if (direction && !(window.FawzQuick && FawzQuick.on())) {
      $('t-dial-content').animate([{transform:'translateX(' + direction*22 + 'px)',opacity:.3},{transform:'translateX(0)',opacity:1}],{duration:160,easing:'ease-out'});
    }
  }
  function tSwipe(dx) {
    var i = TS.items.indexOf(tSel()), rtl = document.documentElement.dir === 'rtl';
    var next = rtl ? dx<0 : dx>0, n = TS.items.length;
    if (n) tSelect(TS.items[(i+(next?1:-1)+n)%n].id, dx<0?1:-1);
    buzz(5);
  }
  function tPulse() {
    var d = document.querySelector('.t-dial');
    if (!(window.FawzQuick && FawzQuick.on())) d.animate([{transform:'scale(1)'},{transform:'scale(1.025)',offset:.45},{transform:'scale(1)'}],{duration:240});
  }
  function tCount() {
    if (tDone) { tRestart(); return; }
    if (tPending) { clearTimeout(flashTimer); tAdvance(); if (tDone) { tSave(); tDraw(); return; } }
    var it = tSel(); if (!it) return;
    var c = tCur(it.id);
    if (!it.noLimit && !TS.auto && !TS.cont && c.c >= it.target) { c.c = 0; c.r++; undoStack = []; tSave(); tDraw(); buzz(10); return; }
    undoStack.push({id:it.id,c:c.c,r:c.r,day:dayKey()}); if (undoStack.length>200) undoStack.shift();
    c.c++; tAdd(it.id,1); tSessAdd(1); clearTimeout(flashTimer); flashUntil=0;
    if (it.noLimit) { if (c.c%100===0) { buzz([40,60,40]); tPulse(); } else buzz(TS.vib33 && c.c%33===0?35:5); }
    else if (c.c>=it.target) {
      buzz([40,60,40]); tPulse();
      if (TS.auto || TS.cont) { c.r++; c.c=0;
        var quick = window.FawzQuick && FawzQuick.on();
        if (TS.auto) { tPending=it.id; if (quick) tAdvance(); else { flashUntil=Date.now()+320; flashTimer=setTimeout(function(){tAdvance();tDraw();},340); } }
        else if (!quick) { flashUntil=Date.now()+320; flashTimer=setTimeout(tDraw,340); }
      }
    } else buzz(TS.vib33 && c.c%33===0?35:5);
    tSave(); wirdSnap(); tDraw();
  }
  function tUndo() {
    var u=undoStack.pop(); if (!u) return;
    tStop(); TS.cur[u.id]={c:u.c,r:u.r}; tAdd(u.id,-1,u.day);   tSessAdd(-1); clearTimeout(flashTimer); flashUntil=0; TS.sel=u.id;
    tSave(); wirdSnap(); tDraw(); buzz(20);
  }
  function tReset(item) {
    var it=item||tSel(); if (!it) return;
    confirmSheet(L('تصفير العدّاد','Reset counter'), L('يبقى مجموع اليوم والإجمالي كما هما.','Today and all-time totals are kept.'), L('تصفير','Reset'),function(){
      tStop(); TS.cur[it.id]={c:0,r:0}; undoStack=[]; tSave(); tDraw();
    });
  }
  $('t-undo').addEventListener('click',tUndo);
  $('t-reset').addEventListener('click',function(){tReset();});
  $('t-manage').addEventListener('click',tManage);
  var newCounter = el('button', 'j-icon-btn j-icon-btn--tinted');
  newCounter.id = 't-new'; newCounter.type = 'button'; newCounter.innerHTML = svg(I.plus);
  newCounter.setAttribute('aria-label', L('ذكر جديد', 'New counter'));
  newCounter.addEventListener('click', function () { tEdit(null); });
  $('t-manage').before(newCounter);
  $('t-total').addEventListener('click',function(){
    var it=tSel(); if (!it) return; var b=el('div','t-summary'); b.setAttribute('data-no-i18n','');
    [[L('هذه الجلسة','This session'),tSessNow()],[L('هذا الذكر اليوم','This dhikr today'),tToday(it.id)],[L('الإجمالي','All-time total'),TS.all[it.id]||0],[L('كل التسبيح اليوم','All dhikr today'),tDayTotal()],[L('كل التسبيح منذ البداية','All dhikr, all time'),tAllTotal()]].forEach(function(x){var row=el('p');row.appendChild(el('span','',x[0]));row.appendChild(el('b','',L(ar(x[1]),Number(x[1]).toLocaleString('en-US'))));b.appendChild(row);});  
    var imported=TS.imports.filter(function(x){return x.id===it.id&&x.type==='past';}).reduce(function(n,x){return n+x.amount;},0);
    if(imported)b.appendChild(el('small','j-secondary',L('الأعداد السابقة المستوردة (قبل التصحيحات): ','Past count imports (before corrections): ')+L(ar(imported),String(imported))));
    openSheet({title:L(it.t,tTrOf(it.t)||it.t),body:b,detents:['fit']});
  });
  function tLook() {
    var on=!$('v-tasbih').hidden, ex=!!TS.extras;
    document.querySelector('#v-tasbih .t-stats').hidden=!ex; document.querySelector('#v-tasbih .t-foot').hidden=!ex; $('v-tasbih').classList.toggle('t-ex',ex);
    var u=on?load('tasbihPhoto',''):'',ph=$('t-photo');
    if(u&&!ph){ph=el('div','t-photo');ph.id='t-photo';ph.setAttribute('aria-hidden','true');document.body.insertBefore(ph,document.body.firstChild);}
    if(ph&&ph._u!==u){ph._u=u;ph.style.backgroundImage=u?'linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,.5)),url("'+u+'")':'';}
    document.documentElement.classList.toggle('t-photo-on',!!u); tGoal();
  }
  function tGoal() {
    var g=$('t-goal'),st=$('t-state');
    if(!g&&st){g=el('span','t-goal');g.id='t-goal';g.innerHTML='<span class="t-goal__t"></span><span class="t-goal__bar"><i></i></span>';st.parentNode.insertBefore(g,st.nextSibling);}
    if(!g)return; var goal=TS.goal||0; g.hidden=!goal; if(!goal)return;
    var day=tDayTotal(),done=day>=goal;g.classList.toggle('done',done);g.firstChild.textContent=L('اليوم ','Today ')+ar(day)+' / '+ar(goal)+(done?' ✓':'');g.lastChild.firstChild.style.width=Math.min(100,day/goal*100)+'%';
    if(done&&TS.goalDay!==dayKey()){TS.goalDay=dayKey();tSave();if(day===goal){buzz([30,60,30]);toast(L('أتممت هدف اليوم','Daily goal done'));}}
  }
   
  (function(){
    var pad=$('t-pad'),g=null,ignoreClickUntil=0,hold;
    function cancel(){clearTimeout(hold);g=null;}
    pad.addEventListener('pointerdown',function(e){
      if(!e.isPrimary||e.button!==0){if(g)g.blocked=true;clearTimeout(hold);return;}
      if(document.querySelector('.j-sheet,[aria-modal="true"],dialog[open]'))return;
      g={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,held:false,blocked:false};
      try{pad.setPointerCapture(e.pointerId);}catch(_){}
      hold=setTimeout(function(){if(!g||g.blocked)return;g.held=true;tUndo();},650);
    });
    pad.addEventListener('pointermove',function(e){if(!g||g.id!==e.pointerId)return;g.dx=e.clientX-g.x;g.dy=e.clientY-g.y;if(Math.max(Math.abs(g.dx),Math.abs(g.dy))>10)clearTimeout(hold);});
    pad.addEventListener('pointerup',function(e){
      if(!g||g.id!==e.pointerId)return;clearTimeout(hold);var p=g;g=null;ignoreClickUntil=Date.now()+800;
      if(p.held||p.blocked||(window.FawzTouchGuard&&FawzTouchGuard.blocked()))return;
      var x=Math.abs(p.dx),y=Math.abs(p.dy);
      if(x<10&&y<10)tCount();
      else if(y>=30&&y>=x*1.25)tCount();
      else if(x>=30&&x>=y*1.25)tSwipe(p.dx);
    });
    pad.addEventListener('pointercancel',function(){ignoreClickUntil=Date.now()+800;cancel();});
    pad.addEventListener('lostpointercapture',cancel);
    pad.addEventListener('click',function(e){if(e.isTrusted&&e.detail>0&&Date.now()<ignoreClickUntil){e.preventDefault();return;}tCount();});
    pad.addEventListener('contextmenu',function(e){e.preventDefault();});
    pad.addEventListener('touchmove',function(e){if(e.cancelable)e.preventDefault();},{passive:false});
    window.addEventListener('fawz-multitouch',function(){if(g)g.blocked=true;clearTimeout(hold);});
  })();
   
  zCountSurface(document.body, function () { return !$('v-tasbih').hidden && !document.querySelector('.j-sheet,[aria-modal="true"],dialog[open]') ? $('t-pad') : null; });
  function tPickPhoto(done) {
    var f = el('input'); f.type = 'file'; f.accept = 'image/*'; f.hidden = true; document.body.appendChild(f);  
    f.addEventListener('cancel', function () { f.remove(); });
    f.addEventListener('change', function () {
      var file = f.files && f.files[0]; f.remove(); if (!file) return;
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var out = '', sizes = [[1600, .8], [1100, .72], [800, .65]];
        for (var i = 0; i < sizes.length && !out; i++) {
          var k = Math.min(1, sizes[i][0] / Math.max(img.naturalWidth, img.naturalHeight)), cv = document.createElement('canvas');
          cv.width = Math.max(1, Math.round(img.naturalWidth * k)); cv.height = Math.max(1, Math.round(img.naturalHeight * k));
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          var d = cv.toDataURL('image/jpeg', sizes[i][1]); save('tasbihPhoto', d, true); if (load('tasbihPhoto', '') === d) out = d;
        }
        URL.revokeObjectURL(url);
        if (!out) { toast(L('تعذر حفظ الصورة', 'Could not save the photo'), 'warning'); return; }
        tLook(); done && done();
      };
      img.onerror = function () { URL.revokeObjectURL(url); toast(L('تعذر فتح الصورة', 'Could not open the photo'), 'warning'); };
      img.src = url;
    });
    f.click();
  }

  var TARGETS = [33,100,1000];
  function tEdit(item,after) {
    var creating = !item;
    if (creating) item = {id:'t'+uid(), t:'', target:33, note:'', noLimit:false};
    var b=el('div','t-edit');b.setAttribute('data-no-i18n','');
    var text=input(item.t,L('نص الذكر','Dhikr text'),true);text.setAttribute('aria-label',L('نص الذكر','Dhikr text'));b.appendChild(field(L('نص الذكر','Dhikr text'),text));
    var chips=el('div','chips'),st=stepper(item.target,1,100000),unlimited=item.noLimit;
    b.appendChild(el('label','fl',L('العدد','Count')));
    [0,33,100,1000,'custom'].forEach(function(v){var c=el('button','',v===0?L('∞ بلا حد','∞ No limit'):v==='custom'?L('مخصص','Custom'):ar(v));c.type='button';c.dataset.v=String(v);c.setAttribute('aria-pressed','false');
      c.addEventListener('click',function(){unlimited=v===0;if(v&&v!=='custom')st.set(v);paint();if(v==='custom')st.querySelector('input').focus();});chips.appendChild(c);
    });
    function paint(){var v=st.get();st.hidden=unlimited;chips.querySelectorAll('button').forEach(function(c){var dv=c.dataset.v,on=unlimited?dv==='0':dv==='custom'?TARGETS.indexOf(v)<0:dv!=='0'&&+dv===v;c.classList.toggle('on',on);c.setAttribute('aria-pressed',String(on));});}
    st.onchange=paint;b.appendChild(chips);b.appendChild(st);paint();
    var note=input(item.note,L('مثال: بعد كل صلاة','e.g. after every prayer'));b.appendChild(field(L('ملاحظة (اختياري)','Note (optional)'),note));
    if (!creating) {
    b.appendChild(el('p','j-secondary',L('الإجمالي ','Total ')+ar(TS.all[item.id]||0)));
    [[L('إضافة عدد سابق','Add past count'),'past'],[L('تعيين العدّاد إلى…','Set counter to…'),'set']].forEach(function(x){var btn=el('button','j-btn j-btn--gray j-btn--block wide',x[0]);btn.type='button';btn.dataset.countAction=x[1];btn.addEventListener('click',function(){tCountSheet(item,x[1]);});b.appendChild(btn);});
    var reset=el('button','j-btn j-btn--ghost j-btn--block',L('تصفير العدّاد','Reset counter'));reset.type='button';reset.addEventListener('click',function(){tReset(item);});b.appendChild(reset);
    }
    openSheet({title:creating ? L('ذكر جديد','New counter') : L('تعديل الذكر','Edit dhikr'),body:b,ok:L('حفظ','Save'),detents:['large'],onOk:function(){
      var t=text.value.trim().replace(/\s+/g,' ');if(!t){text.focus();return false;}
      tStop();item.t=t.slice(0,300);item.target=st.get();item.note=note.value.trim().slice(0,200);item.noLimit=unlimited;
      if (creating) { TS.items.push(item); tSelect(item.id); return; }
      var c=tCur(item.id);if(!unlimited&&c.c>item.target){c.r+=Math.floor(c.c/item.target);c.c%=item.target;}
      undoStack=[];tSave();tDraw();if(after)setTimeout(after,window.FawzQuick&&FawzQuick.on()?0:450);
    }});
  }
  function tCountSheet(item,kind){
    var past=kind==='past',b=el('div');b.setAttribute('data-no-i18n','');
    var title=past?L('إضافة عدد سابق','Add past count'):L('تعيين العدّاد إلى…','Set counter to…');
    var v=input('',past?L('مثال: ٣٠٠٠٠','e.g. 30000'):String(tCur(item.id).c));v.inputMode='numeric';v.maxLength=9;v.setAttribute('aria-label',L('العدد','Count'));
    b.appendChild(field(L('العدد (حتى ٩٬٩٩٩٬٩٩٩)','Count (up to 9,999,999)'),v));
    b.appendChild(el('p','j-secondary',past?L('يُضاف إلى الإجمالي، وإلى العدّاد في وضع بلا حد. لا يُحسب ضمن اليوم أو سلسلة الأيام.','Adds to all-time total, and the live counter in No limit mode. It does not count toward today or streaks.'):L('يصحح العدّاد والإجمالي بفرق العدد. لا يغيّر سجل اليوم أو سلسلة الأيام.','Corrects the counter and all-time total by the difference. Today and streak history stay as recorded.')));
    var err=el('p','j-secondary');err.setAttribute('role','alert');b.appendChild(err);
    openSheet({title:title,body:b,ok:L('متابعة','Continue'),focus:v,detents:['fit'],onOk:function(){
      var raw=v.value.trim().replace(/[٠-٩]/g,function(d){return String(DIG.indexOf(d));}).replace(/[۰-۹]/g,function(d){return String(d.charCodeAt(0)-1776);}).replace(/[,٬\s]/g,'');
      if(!/^\d{1,7}$/.test(raw)||+raw>9999999||(past&&+raw===0)){err.textContent=L('أدخل عددًا صحيحًا ضمن الحد.','Enter a whole number within the limit.');v.focus();return false;}
      var n=+raw,old=tCur(item.id),before=item.noLimit?old.c:old.r*item.target+old.c,delta=past?n:n-before;
      var newAll=Math.max(tToday(item.id),(TS.all[item.id]||0)+delta);
       
      setTimeout(function(){UI.confirm({title:title,text:(past?L('إضافة ','Add '):L('تعيين إلى ','Set to '))+L(ar(n),String(n))+' · '+item.t+'\n'+L('الإجمالي بعد الحفظ: ','All-time total after saving: ')+L(ar(newAll),String(newAll)),ok:L('تأكيد الحفظ','Confirm save')}).then(function(ok){
        if(!ok)return;tStop();var c=tCur(item.id),previousAll=TS.all[item.id]||0;if(window.JawnaXSyncTap)JawnaXSyncTap('add',['tasall:'+item.id,past?n:newAll-previousAll]);   TS.all[item.id]=newAll;
        if(past){if(item.noLimit)c.c+=n;}else if(item.noLimit){c.c=n;c.r=0;}else{c.r=Math.floor(n/item.target);c.c=n%item.target;}
        TS.imports.push({id:item.id,type:past?'past':'correction',amount:past?n:newAll-previousAll,counter:n,at:Date.now()});
        undoStack=[];tSave();tDraw();toast(L('تم الحفظ','Saved'));
      });},window.FawzQuick&&FawzQuick.on()?0:450);
    }});
  }
  function tManage() {
    var b = el('div');
    b.appendChild(el('p', 'sec-t', 'أذكاري'));
    var list = el('div', 'rows j-list');
    if (!TS.items.length) list.appendChild(el('p', 'empty', 'لا توجد أذكار.'));
    TS.items.forEach(function (x, i) {
      var r = el('div', 'mrow');
      var mt = el('span', 'mt'); mt.appendChild(el('b', '', x.t)); mt.appendChild(el('small', '', (tTrOf(x.t) ? tTrOf(x.t) + ' · ' : '') + (x.noLimit ? '∞' : '×' + ar(x.target)) + (x.note ? ' · ' + x.note : '')  )); r.appendChild(mt);
      [['up', 'تحريك لأعلى', i === 0], ['down', 'تحريك لأسفل', i === TS.items.length - 1], ['edit', 'تعديل'], ['trash', 'حذف']].forEach(function (a) {
        var btn = el('button', 'ed' + (a[0] === 'trash' ? ' del' : '')); btn.type = 'button'; btn.innerHTML = svg(I[a[0]]); btn.setAttribute('aria-label', ((window.JawnaSettings && JawnaSettings.lang() !== 'ar' && JawnaSettings.t) ? JawnaSettings.t(a[1]) : a[1]) + ': ' + x.t);   btn.disabled = !!a[2];
        btn.addEventListener('click', function () {
          if (a[0] === 'up' || a[0] === 'down') { var j = a[0] === 'up' ? i - 1 : i + 1; TS.items.splice(j, 0, TS.items.splice(i, 1)[0]); tSave(); tManage(); }
          else if (a[0] === 'edit') tEdit(x, tManage);
          else confirmSheet('حذف الذكر', LN('حذف «' + x.t + '» من السبحة؟', 'Remove “\u2068' + (tTrOf(x.t) || x.t) + '\u2069” from your tasbih?')  , LN('حذف', 'Delete')  , function () {
            TS.items = TS.items.filter(function (y) { return y.id !== x.id; }); delete TS.cur[x.id]; undoStack = []; tSave(); toast('حُذف الذكر', 'trash');
          }, tManage);
        });
        r.appendChild(btn);
      });
      list.appendChild(r);
    });
    b.appendChild(list);
    if (!TS.items.some(function (x) { return /^p\d$/.test(x.id); })) {
      var rs = el('button', 'j-btn j-btn--ghost j-btn--sm', 'استعادة الأذكار الافتراضية'); rs.type = 'button';
      rs.addEventListener('click', function () { seedT().forEach(function (x) { if (!tItem(x.id)) TS.items.push(x); }); tSave(); tManage(); });
      b.appendChild(rs);
    }
    b.appendChild(el('p', 'sec-t', 'الإعدادات'));
    var set = el('ul', 'j-list');
      var l0 = el('li'), s0 = el('label', 'j-row'), t0 = el('span', 'j-row__body');
    t0.appendChild(el('span', 'j-row__title', L('الانتقال التلقائي للذكر التالي', 'Auto-advance')));
    t0.appendChild(el('span', 'j-row__sub', L('عند بلوغ العدد ينتقل إلى الذكر التالي في القائمة', 'Moves on when the count is done'  )));
    s0.appendChild(t0); s0.appendChild(toggle(TS.auto, function (v) { TS.auto = v; tStop(); tSave(); l1.hidden = v; })); l0.appendChild(s0); set.appendChild(l0);
    var l1 = el('li'), s1 = el('div', 'j-row j-row--stack');
    var t1 = el('span', 'j-row__body'); t1.appendChild(el('span', 'j-row__title', 'بعد بلوغ العدد')); t1.appendChild(el('span', 'j-row__sub', TS.cont ? 'يبدأ دورة جديدة تلقائيًا' : 'يتوقف حتى تضغط «تصفير»'));
    var seg = el('div', 'j-seg'); [['1', 'متابعة'], ['0', 'توقّف']].forEach(function (o) { var sb = el('button', '', o[1]); sb.value = o[0]; if ((o[0] === '1') === !!TS.cont) sb.setAttribute('aria-checked', 'true'); seg.appendChild(sb); });
    seg.addEventListener('change', function (e) { TS.cont = e.detail.value === '1'; tSave(); t1.lastChild.textContent = TS.cont ? 'يبدأ دورة جديدة تلقائيًا' : 'يتوقف حتى تضغط «تصفير»'; });
    t1.appendChild(seg); s1.appendChild(t1); l1.appendChild(s1); set.appendChild(l1); l1.hidden = !!TS.auto;  
    var l2 = el('li'), s2 = el('label', 'j-row');
    var t2 = el('span', 'j-row__body'); t2.appendChild(el('span', 'j-row__title', 'اهتزاز عند كل ٣٣')); if (!(window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Haptics) && !navigator.vibrate) t2.appendChild(el('span', 'j-row__sub', L('هذا المتصفح لا يدعم الاهتزاز.', 'This browser can\'t vibrate.')));  
    s2.appendChild(t2); s2.appendChild(toggle(TS.vib33, function (v) { TS.vib33 = v; tSave(); })); l2.appendChild(s2); set.appendChild(l2);
      var l5 = el('li'), s5 = el('div', 'j-row j-row--stack'), t5 = el('span', 'j-row__body');
    t5.appendChild(el('span', 'j-row__title', L('الهدف اليومي', 'Daily goal')));
      var gin = el('input', 'tx t-addn'); gin.inputMode = 'numeric'; gin.placeholder = L('بلا هدف', 'Off'); gin.value = TS.goal ? String(TS.goal) : ''; gin.setAttribute('aria-label', L('الهدف اليومي', 'Daily goal'));
    function gSet(v) { TS.goal = Math.min(1000000, toInt(v) || 0); tSave(); tLook(); gchips.querySelectorAll('button').forEach(function (c) { c.classList.toggle('on', +c.value === TS.goal); }); }
    gin.addEventListener('input', function () { gSet(gin.value); });
    var gchips = el('div', 'chips'); [100, 200, 500, 1000].forEach(function (v) { var c = el('button', '', ar(v)); c.type = 'button'; c.value = String(v); if (v === TS.goal) c.classList.add('on'); c.addEventListener('click', function () { gin.value = String(v); gSet(v); }); gchips.appendChild(c); });
    var grow = el('div', 't-addrow'); grow.appendChild(gin); t5.appendChild(grow); t5.appendChild(gchips); s5.appendChild(t5); l5.appendChild(s5); set.appendChild(l5);
    var reset = el('button','j-btn j-btn--gray j-btn--block',L('تصفير العدّاد','Reset counter')); reset.type='button'; reset.addEventListener('click',function(){tReset();}); b.appendChild(reset);
      var l3 = el('li'), s3 = el('label', 'j-row'), t3 = el('span', 'j-row__body');
    t3.appendChild(el('span', 'j-row__title', L('الإحصاءات والتراجع والتصفير', 'Stats, Undo and Reset')));
    s3.appendChild(t3); s3.appendChild(toggle(TS.extras, function (v) { TS.extras = v; tSave(); tLook(); })); l3.appendChild(s3); set.appendChild(l3);
    var l4 = el('li'), s4 = el('div', 'j-row'), t4 = el('span', 'j-row__body'), hasP = !!load('tasbihPhoto', '');
    t4.appendChild(el('span', 'j-row__title', L('صورة الخلفية', 'Background photo'))); s4.appendChild(t4);
    var pb = el('button', 'j-btn j-btn--gray j-btn--sm', hasP ? L('تغيير', 'Change') : L('اختيار', 'Choose')); pb.type = 'button';
    pb.addEventListener('click', function () { tPickPhoto(tManage); }); s4.appendChild(pb);
    if (hasP) { var rb2 = el('button', 'j-btn j-btn--ghost j-btn--sm', L('إزالة', 'Remove')); rb2.type = 'button'; rb2.addEventListener('click', function () { try { localStorage.removeItem(KEY + 'tasbihPhoto'); } catch (e) {} tLook(); tManage(); }); s4.appendChild(rb2); }
    l4.appendChild(s4); set.appendChild(l4);
    b.appendChild(set);
    openSheet({ title: 'السبحة', body: b, onClose: function () { if (!$('v-tasbih').hidden) tDraw(); } });
  }

   
   
   
  var wEditing = false;
  var WEEK = 'حنثرخجس';
  function wLabel(it) {
    if (it.type === 'chapter') { var c = CATS[it.w === 'm' ? 'morning' : it.w === 'e' ? 'evening' : OWNER[it.ci]]; return { t: setTitle(it.ci, it.w), sub: 'حصن المسلم', art: c }; }
    if (it.type === 'dhikr') return { t: short(data.chapters[it.ci].z[it.zi].x, 90), sub: data.chapters[it.ci].t, art: CATS[OWNER[it.ci]] };
    if (it.type === 'tasbih') { var x = tItem(it.tid); return { t: x ? x.t : it.t, sub: 'السبحة', icon: I.beads }; }
    if (it.type === 'quran') return { t: it.t, sub: 'القرآن', icon: I.book };
    return { t: it.t, sub: '', icon: I.text };
  }
  function wOpen(it) {
    if (it.type === 'chapter') go('c' + it.ci + (it.w || ''));
    else if (it.type === 'dhikr') go('c' + it.ci);
    else if (it.type === 'tasbih' && tItem(it.tid)) { TS.sel = it.tid; tSave(); go('tasbih'); }
  }
  function wTap(it) {
    freshDay();
    var r = wProg(it), p = wDay().p;
    if (it.type === 'dhikr') {
      var key = 'c' + it.ci + ':' + it.zi;
        if(window.JawnaXSyncTap)JawnaXSyncTap('adhkar',[key,r.kind==='check'?(r.done?-1:1):(r.done?0:1),dayKey()]);
      if (r.kind === 'check') prog.c[key] = r.done ? 0 : 1;
      else { if (r.done) return; prog.c[key] = (prog.c[key] || 0) + 1; }
      save('progress', prog);
    } else if (it.type === 'tasbih') { if (r.done) return; tAdd(it.tid, 1); tSave(); }
      else if(window.JawnaXSync&&JawnaXSync.enabled()){if(r.kind==='check'){p[it.id]=r.done?0:1;JawnaXSync.item('wcheck:'+it.id+'.'+JawnaXSync.padded(dayKey()),p[it.id],false);}else{if(r.done)return;p[it.id]=JawnaXSync.add('wird:'+it.id+':'+JawnaXSync.padded(dayKey()),1);}}
    else if (r.kind === 'check') p[it.id] = r.done ? 0 : 1;
    else { if (r.done) return; p[it.id] = (p[it.id] || 0) + 1; }
    var now = wProg(it);
    buzz(now.done && !r.done ? [18, 50, 18] : 6);
    var wasFull = W.days[dayKey()] && W.days[dayKey()].full;
    wirdSnap(); drawWird();
    if (!wasFull && wDay().full) { buzz([30, 60, 30, 60, 30]); toast('تقبّل الله · أتممت ورد اليوم'); }
  }
  function drawWird() {
    freshDay();
    var items = W.items.filter(validItem), done = 0;
    var list = $('w-list'); list.textContent = '';
    var archived=W.items.filter(function(it){return it.type==='dhikr'&&data.chapters[it.ci]&&data.chapters[it.ci].z[it.zi]&&data.chapters[it.ci].z[it.zi].noteOnly;});
    if(archived.length){var b=el('button','j-btn j-btn--gray',L('الفضل والإرشادات المحفوظة من وردك', 'Saved guidance from your wird'));b.type='button';b.addEventListener('click',function(){var body=el('div');archived.forEach(function(it){body.appendChild(auditNote(data.chapters[it.ci].z[it.zi],data.chapters[it.ci].t));});openSheet({title:L('الفضل والإرشادات', 'Virtues and guidance'),body:body});});list.appendChild(b);}
    items.forEach(function (it, i) {
      var r = wProg(it), lb = wLabel(it); if (r.done) done++;
      var c = el('div', 'wi j-card' + (r.done && !wEditing ? ' done' : ''));
      var ic = el('span', 'wi-ic' + (lb.art ? ' h-' + lb.art.hue : ''));
      if (lb.art) { var im = el('img'); im.src = artUrl(lb.art.id); im.alt = ''; ic.appendChild(im); } else ic.innerHTML = svg(lb.icon);
      c.appendChild(ic);
      var opens = !wEditing && (it.type === 'chapter' || it.type === 'dhikr' || (it.type === 'tasbih' && tItem(it.tid)));
      var body = el(opens ? 'button' : 'div', 'wi-body'); if (opens) body.type = 'button';
      body.appendChild(el('b', '', lb.t));
      var sub = r.n > 1 ? ar(r.d) + ' من ' + ar(r.n) : r.done ? 'تم' : '';
      body.appendChild(el('small', '', [lb.sub, sub].filter(Boolean).join(' · ')));
      if (opens) body.addEventListener('click', function () { wOpen(it); });
      c.appendChild(body);
      var act = el('div', 'wi-act');
      if (wEditing) {
        var editable = it.type === 'tasbih' || it.type === 'quran' || it.type === 'text';
        [['up', 'تحريك لأعلى', i === 0], ['down', 'تحريك لأسفل', i === items.length - 1], editable ? ['edit', 'تعديل'] : null, ['trash', 'حذف']].forEach(function (a) {
          if (!a) return;
          var btn = el('button', 'ed' + (a[0] === 'trash' ? ' del' : '')); btn.type = 'button'; btn.innerHTML = svg(I[a[0]]); btn.setAttribute('aria-label', a[1]); btn.disabled = !!a[2];
          btn.addEventListener('click', function () {
            if (a[0] === 'up' || a[0] === 'down') {
              var from = W.items.indexOf(it), to = W.items.indexOf(items[a[0] === 'up' ? i - 1 : i + 1]);
              W.items.splice(from, 1); W.items.splice(to, 0, it); wSave(); drawWird();
            } else if (a[0] === 'edit') wEdit(it);
            else confirmSheet('حذف من الورد', LN('حذف «' + lb.t + '» من وردك؟', 'Remove “\u2068' + (tTrOf(lb.t) || lb.t) + '\u2069” from your wird?')  , LN('حذف', 'Delete')  , function () { removeWird(function (x) { return x === it; }); drawWird(); });
          });
          act.appendChild(btn);
        });
      } else if (r.kind === 'open') {
        act.insertAdjacentHTML('beforeend', r.done ? '<span class="wk on" aria-hidden="true">' + svg(I.tick) + '</span>' : svg(I.chev, 'chev'));
      } else {
        if (it.type === 'quran' && safeLink(it.link)) { var a = el('a', 'wo', 'فتح'); a.href = safeLink(it.link); act.appendChild(a); }
        var btn;
        if (r.kind === 'check') {
          btn = el('button', 'wk' + (r.done ? ' on' : '')); btn.type = 'button'; btn.innerHTML = svg(I.tick);
          btn.setAttribute('role', 'checkbox'); btn.setAttribute('aria-checked', String(r.done)); btn.setAttribute('aria-label', lb.t);
        } else {
          btn = el('button', 'wc' + (r.done ? ' on' : '')); btn.type = 'button';
          var off = (157.08 * (1 - r.d / r.n)).toFixed(2);
          btn.innerHTML = r.done ? svg(I.tick) : '<svg class="r" viewBox="0 0 54 54" aria-hidden="true"><circle class="rb" cx="27" cy="27" r="25"/><circle class="ra" cx="27" cy="27" r="25" style="stroke-dashoffset:' + off + '"/></svg><span>' + ar(r.n - r.d) + '</span>';
          btn.setAttribute('aria-label', r.done ? 'تم' : 'عدّ · متبقٍّ ' + (r.n - r.d));
        }
        btn.addEventListener('click', function () { wTap(it); });
        act.appendChild(btn);
      }
      c.appendChild(act);
      list.appendChild(c);
    });
    var n = items.length;
    $('w-empty').hidden = n > 0;
    $('w-edit').hidden = n === 0; if (!n) wEditing = false;
    $('w-edit').textContent = wEditing ? 'تم' : 'ترتيب وتعديل';
    $('w-add').hidden = wEditing;
    $('w-frac').innerHTML = ar(done) + (n ? '<small>من ' + ar(n) + '</small>' : '');
    $('w-arc').style.strokeDashoffset = String(213.63 * (1 - (n ? done / n : 0)));
    $('w-line').textContent = !n ? 'لم تُضف عناصر بعد' : done === n ? 'أتممت ورد اليوم، تقبّل الله' : 'أتممت ' + ar(done) + ' من ' + ar(n);
    var s = streak(), sk = $('w-streak');
    sk.classList.toggle('off', !s); sk.lastChild.textContent = s ? 'سلسلة ' + dayWord(s, 1) : 'ابدأ سلسلتك اليوم';
    var wk = $('w-week'); wk.textContent = '';
    for (var i = 6; i >= 0; i--) {
      var d = daysAgo(i), rec = W.days[dayKey(d)], pct = rec ? Math.max(0, Math.min(1, +rec.pct || 0)) : 0;
      var cell = el('div', 'w-day' + (i === 0 ? ' today' : ''));
      var dot = el('span', 'w-dot' + (rec && rec.full ? ' full' : '')); dot.style.setProperty('--p', String(pct));
      if (rec && rec.full) dot.innerHTML = svg(I.tick);
      cell.appendChild(dot); cell.appendChild(el('span', '', L(WEEK[d.getDay()], new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(d))));   if (L(0, 1)) { cell.lastChild.setAttribute('data-no-i18n', ''); cell.setAttribute('data-no-i18n', ''); }
      cell.setAttribute('aria-label', L((i === 0 ? 'اليوم' : 'قبل ' + dayWord(i, 1)) + ': ' + Math.round(pct * 100) + '٪', new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(d) + ': ' + Math.round(pct * 100) + '%'));
      wk.appendChild(cell);
    }
  }
  $('w-edit').addEventListener('click', function () { wEditing = !wEditing; drawWird(); });
  $('w-add').addEventListener('click', function () { wAdd(); });
  $('w-starter').addEventListener('click', function () {
    [{ type: 'chapter', ci: 0, w: 'm' }, { type: 'chapter', ci: 0, w: 'e' }, { type: 'chapter', ci: 26, w: '' }, { type: 'chapter', ci: 1, w: '' }].forEach(function (x) { addWird(x, true); });
    addWird({ type: 'quran', t: 'سورة الملك', link: '/islam/quran/#67' }, true);
    var ist = TS.items.filter(function (x) { return x.t === 'أستغفر الله'; })[0];
    if (!ist) { ist = { id: 't' + uid(), t: 'أستغفر الله', target: 100, note: '' }; TS.items.push(ist); tSave(); }
    addWird({ type: 'tasbih', tid: ist.id, t: ist.t, target: 100 }, true);
    toast('أُضيف ورد مقترح، يمكنك تعديله'); drawWird();
  });
  function wEdit(it) {
    var b = el('div'), t, link, st;
    if (it.type === 'quran' || it.type === 'text') { t = input(it.t, it.type === 'quran' ? 'مثال: سورة الملك' : 'مثال: صدقة'); b.appendChild(field('العنوان', t)); }
    if (it.type === 'quran') { link = input(it.link || '', '/islam/quran/#67'); link.dir = 'ltr'; b.appendChild(field('رابط (اختياري)', link)); }
    if (it.type === 'tasbih' || it.type === 'text') {
      st = stepper(it.type === 'tasbih' ? (it.target || 33) : (it.target || 1), 1, 100000);
      b.appendChild(field(it.type === 'tasbih' ? 'العدد المطلوب يوميًا' : 'عدد المرات (١ = علامة صح)', st));
    }
    openSheet({
      title: 'تعديل', body: b, ok: 'حفظ', detents: ['large'],
      onOk: function () {
        if (t) { var v = t.value.trim(); if (!v) { t.focus(); return false; } it.t = v.slice(0, 200); }
        if (link) { var l = link.value.trim(); if (l && !safeLink(l)) { link.focus(); toast('الرابط يجب أن يبدأ بـ /', 'warning'); return false; } it.link = safeLink(l); }
        if (st) it.target = st.get();
        wSave(); wirdSnap(); drawWird(); toast('تم الحفظ');
      }
    });
  }
  var addTab = 'hisn', addQuery = '', addOpen = {};
  var QURAN = [['سورة الملك', 67], ['سورة الكهف', 18], ['سورة يس', 36], ['سورة الواقعة', 56], ['سورة السجدة', 32], ['سورة البقرة', 2]];
  function wAdd(tabName) {
    if (tabName) addTab = tabName;
    var b = el('div');
    var seg = el('div', 'j-seg ad-addseg');
    [['hisn', 'الأذكار'], ['tasbih', 'السبحة'], ['quran', 'القرآن'], ['text', 'عمل آخر']].forEach(function (o) { var sb = el('button', '', o[1]); sb.value = o[0]; if (addTab === o[0]) sb.setAttribute('aria-checked', 'true'); seg.appendChild(sb); });
    seg.addEventListener('change', function (e) { addTab = e.detail.value; wAdd(); });
    b.appendChild(seg);
    var pane = el('div'); b.appendChild(pane);
    if (addTab === 'hisn') hisnPane(pane);
    else if (addTab === 'tasbih') tasbihPane(pane);
    else if (addTab === 'quran') quranPane(pane);
    else textPane(pane);
    openSheet({ title: 'إضافة إلى وردي', body: b, onClose: function () { if (!$('v-wird').hidden) drawWird(); } });
  }
  function addBtn(on, label, fn) {
    var a = el('button', 'addb' + (on ? ' on' : '')); a.type = 'button'; a.innerHTML = svg(on ? I.tick : I.plus);
    a.setAttribute('aria-label', (on ? 'إزالة ' : 'إضافة ') + label); a.setAttribute('aria-pressed', String(on));
    a.addEventListener('click', fn); return a;
  }
  function hisnPane(pane) {
    var sl = el('div', 'j-search ad-addsearch');
    sl.innerHTML = ji('search');
    var q = el('input'); q.type = 'search'; q.placeholder = 'ابحث في أبواب حصن المسلم'; q.value = addQuery; q.setAttribute('aria-label', 'بحث');
    sl.appendChild(q); pane.appendChild(sl);
    var res = el('div'); pane.appendChild(res);
    function chapterRow(list, ci, w, title, sub) {
      var on = hasItem(function (x) { return x.type === 'chapter' && x.ci === ci && (x.w || '') === (w || ''); });
      var r = el('div', 'mrow');
      var xp = el('button', 'mt xp'); xp.type = 'button'; xp.appendChild(el('b', '', title)); xp.appendChild(el('small', '', sub)); xp.setAttribute('aria-expanded', String(!!addOpen[ci + w]));
      xp.addEventListener('click', function () { addOpen[ci + w] = !addOpen[ci + w]; draw(); });
      r.appendChild(xp);
      var ex = el('button', 'ed exp'); ex.type = 'button'; ex.innerHTML = svg(I.down); ex.setAttribute('aria-label', 'عرض الأذكار'); ex.setAttribute('aria-expanded', String(!!addOpen[ci + w]));
      ex.addEventListener('click', function () { addOpen[ci + w] = !addOpen[ci + w]; draw(); });
      r.appendChild(ex);
      r.appendChild(addBtn(on, title, function () {
        if (on) removeWird(function (x) { return x.type === 'chapter' && x.ci === ci && (x.w || '') === (w || ''); });
        else addWird({ type: 'chapter', ci: ci, w: w || '' });
        draw();
      }));
      list.appendChild(r);
      if (addOpen[ci + w]) {
        var subl = el('div', 'sub-list');
        chapterGroup(ci, w).items.forEach(function (it) {
          var zi = it.zi, link = it.kind === 'q' ? '/islam/quran/#' + it.q.s : '';
          function matches(x) { return it.kind === 'q' ? x.type === 'quran' && x.link === link : x.type === 'dhikr' && x.ci === ci && x.zi === zi; }
          var has = hasItem(matches);
          var sr = el('div', 'mrow'); var mt = el('span', 'mt'); mt.appendChild(el('b', '', it.kind === 'q' ? it.q.t : short(data.chapters[ci].z[zi].x, 120))); mt.appendChild(el('small', '', times(it.n))); sr.appendChild(mt);
          sr.appendChild(addBtn(has, 'هذا الذكر', function () {
            if (has) removeWird(matches);
            else if (it.kind === 'q') addWird({ type: 'quran', t: it.q.t, link: link });
            else addWird({ type: 'dhikr', ci: ci, zi: zi });
            draw();
          }));
          subl.appendChild(sr);
        });
        list.appendChild(subl);
      }
    }
    function draw() {
      res.textContent = '';
      var raw = addQuery.trim();
      if (raw.length < 2) {
        res.appendChild(el('p', 'sec-t', 'أذكار اليوم'));
        var l1 = el('div', 'rows j-list');
        [[0, 'm'], [0, 'e'], [26, ''], [1, ''], [2, '']].forEach(function (x) { chapterRow(l1, x[0], x[1], setTitle(x[0], x[1]), countWord(chapterGroup(x[0], x[1]).items.length)); });
        res.appendChild(l1);
        res.appendChild(el('p', 'sec-t', 'كل الأبواب'));
        var l2 = el('div', 'rows j-list');
        data.chapters.forEach(function (ch, ci) { var nz = zLive(ci).length; if (nz && OWNER[ci]) chapterRow(l2, ci, '', ch.t, countWord(nz)); });
        res.appendChild(l2);
      } else {
        var hits = searchHits(raw, 60);
        if (!hits.length) { res.appendChild(el('p', 'empty', 'لا توجد نتائج.')); return; }
        var l3 = el('div', 'rows j-list');
        hits.forEach(function (h) { chapterRow(l3, h.ci, '', data.chapters[h.ci].t, h.rank > 1 ? h.sub : countWord(zLive(h.ci).length)); });
        res.appendChild(l3);
      }
    }
    var qt;
    q.addEventListener('input', function () { clearTimeout(qt); qt = setTimeout(function () { addQuery = q.value; draw(); }, 150); });
    draw();
  }
  function tasbihPane(pane) {
    pane.appendChild(el('p', 'sec-t', 'يُعدّ في السبحة أو داخل الورد، بالعدد الذي تختاره.'));
    var list = el('div', 'rows j-list');
    if (!TS.items.length) list.appendChild(el('p', 'empty', 'لا توجد أذكار في السبحة.'));
    TS.items.forEach(function (x) {
      var on = hasItem(function (y) { return y.type === 'tasbih' && y.tid === x.id; });
      var r = el('div', 'mrow'); var mt = el('span', 'mt'); mt.appendChild(el('b', '', x.t)); mt.appendChild(el('small', '', (x.noLimit ? '∞' : '×' + ar(x.target)))); r.appendChild(mt);
      r.appendChild(addBtn(on, x.t, function () {
        if (on) removeWird(function (y) { return y.type === 'tasbih' && y.tid === x.id; });
        else addWird({ type: 'tasbih', tid: x.id, t: x.t, target: x.target });
        wAdd();
      }));
      list.appendChild(r);
    });
    pane.appendChild(list);
  }
  function quranPane(pane) {
    pane.appendChild(el('p', 'sec-t', 'اقتراحات'));
    var chips = el('div', 'chips');
    QURAN.forEach(function (s) {
      var link = '/islam/quran/#' + s[1];
      var on = hasItem(function (x) { return x.type === 'quran' && x.link === link; });
      var c = el('button', on ? 'on' : '', s[0]); c.type = 'button'; c.setAttribute('aria-pressed', String(on));
      c.addEventListener('click', function () {
        if (on) removeWird(function (x) { return x.type === 'quran' && x.link === link; });
        else addWird({ type: 'quran', t: s[0], link: link });
        wAdd();
      });
      chips.appendChild(c);
    });
    pane.appendChild(chips);
    pane.appendChild(el('p', 'sec-t', 'أو اكتب وردك'));
    var t = input('', 'مثال: جزء عمّ، صفحتان، سورة الرحمن');
    var l = input('', '/islam/quran/#55'); l.dir = 'ltr';
    pane.appendChild(field('العنوان', t)); pane.appendChild(field('رابط في التطبيق (اختياري)', l));
    var add = el('button', 'j-btn j-btn--primary j-btn--block wide'); add.type = 'button'; add.textContent = 'إضافة';
    add.addEventListener('click', function () {
      var v = t.value.trim(), lk = l.value.trim();
      if (!v) { t.focus(); toast('اكتب العنوان', 'warning'); return; }
      if (lk && !safeLink(lk)) { l.focus(); toast('الرابط يجب أن يبدأ بـ /', 'warning'); return; }
      addWird({ type: 'quran', t: v.slice(0, 200), link: safeLink(lk) }); t.value = ''; l.value = '';
    });
    pane.appendChild(add);
  }
  function textPane(pane) {
    var t = input('', 'مثال: صدقة، صلاة الضحى، قيام الليل');
    pane.appendChild(field('العمل', t));
    var st = stepper(1, 1, 100000);
    pane.appendChild(field('عدد المرات (١ = علامة صح)', st));
    var add = el('button', 'j-btn j-btn--primary j-btn--block wide'); add.type = 'button'; add.textContent = 'إضافة';
    add.addEventListener('click', function () {
      var v = t.value.trim(); if (!v) { t.focus(); toast('اكتب العمل', 'warning'); return; }
      addWird({ type: 'text', t: v.slice(0, 200), target: st.get() }); t.value = ''; st.set(1);
    });
    pane.appendChild(add);
  }

   
   
   
  var nav = $('nav'), titleEl = null, ticking = false;
  function condense() {
    ticking = false;
    var t = titleEl, h = nav.getBoundingClientRect().height;
    nav.classList.toggle('is-condensed', !t || t.getBoundingClientRect().bottom - 4 < h);
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(condense); } }, { passive: true });

   
   
   
  var stack = [location.hash.slice(1)];
  function go(h) { location.hash = h; }
  var stackSwap = false;  
  function track() {
    var h = location.hash.slice(1);
    if (stackSwap) { stackSwap = false; stack[stack.length - 1] = h; return; }
    if (stack.length > 1 && stack[stack.length - 2] === h) stack.pop();
    else if (stack[stack.length - 1] !== h) stack.push(h);
  }
  var VIEWS = ['v-home', 'v-cat', 'v-tasbih', 'v-wird'];
  function show(v, title, back) {
    var de0 = document.documentElement; de0.classList.remove('ad-early-tsb'); if (show.n) de0.classList.add('ad-vnav'); show.n = (show.n || 0) + 1;    
    VIEWS.forEach(function (id) { $(id).hidden = id !== v; });
    document.documentElement.classList.toggle('ad-onhome', v === 'v-home'); if (v === 'v-home' && $('q') && $('q').value) document.documentElement.classList.add('ad-qopen');  
    if (v !== 'v-cat') akpOff();  
    $('nav-title').textContent = title; if ($('act-more')) $('act-more').hidden = v !== 'v-cat';
    zTapAppearance(); tLook();  
    document.title = title + ' · المطوع';
    $('back-label').textContent = back || 'القائمة';    
    var tsTab = (function () { try { var JT = window.JawnaTabs; return !!(JT && JT.get().list.indexOf('tasbih') >= 0); } catch (e) { return false; } })();  
    $('act-tasbih').hidden = v === 'v-tasbih' || tsTab;
    document.documentElement.classList.toggle('ad-tsbtab', v === 'v-tasbih' && tsTab);
    titleEl = v === 'v-home' ? $('home-title') : v === 'v-cat' ? $('banner-title') : null;
    nav.classList.toggle('no-large', !titleEl);
    requestAnimationFrame(condense);
  }
  function resolve(h) {
    var m;
    if ((m = /^q-(\w+)$/.exec(h)) && QUICK[m[1]]) h = QUICK[m[1]];
    if ((m = /^g(\d+)$/.exec(h)) && data.groups && data.groups[m[1]]) h = 'cat-' + OWNER[data.groups[m[1]].c[0]];
    if (h === 'names' || h === 'quran' || h === 'sunnah') h = 'cat-' + h;
    return h;
  }
  function titleOf(h) {
    var m;
    h = resolve(h);
    if (!h) return 'الأذكار';
    if (h === 'tasbih') return 'السبحة';
    if ((m = /^cat-([\w-]+)$/.exec(h)) && CATS[m[1]]) return CATS[m[1]].t;
    if ((m = /^c(\d+)([me]?)$/.exec(h)) && data.chapters[m[1]] && data.chapters[+m[1]].z.some(Boolean)) return setTitle(+m[1], m[2]);
    if (h === 'fav') return 'المفضلة';
    if (h === 'wird') return 'وردي';
    return 'رجوع';
  }
  function backLabel() { var p = stack.length > 1 ? stack[stack.length - 2] : ''; return titleOf(p); }
  function route() {
    if (!data) return;
    closeSheet();
    var h = decodeURIComponent(location.hash.slice(1)), m;
    if (h !== 'wird') wEditing = false;
    h = resolve(h); meSeg(null);  
    if ((m = /^cat-([\w-]+)$/.exec(h)) && CATS[m[1]]) {
      if (m[1] === 'evening' || m[1] === 'morning') {
        if (show.n && !cur) freshDay();
        openChapter(0, m[1][0]); show('v-cat', CATS[m[1]].t, backLabel()); meSeg(m[1]);
        if (akpOn() || !canResumeDaily()) return scrollTo(0, 0);
         
        var pos = dailyPosition(cur.items, m[1]), target = pos >= 0 && $('cat-body').querySelectorAll('.z')[pos];
        if (!target) return scrollTo(0, 0);
        $('nav-title').textContent = m[1] === 'morning' ? L('الصباح', 'Morning') : L('المساء', 'Evening');
        return alignDaily(target);
      }
      openCat(m[1]); show('v-cat', CATS[m[1]].t, backLabel()); return scrollTo(0, 0);
    }
    if ((m = /^c(\d+)([me]?)$/.exec(h)) && data.chapters[m[1]] && data.chapters[+m[1]].z.some(Boolean)) { openChapter(+m[1], m[2]); show('v-cat', setTitle(+m[1], m[2]), backLabel()); return scrollTo(0, 0); }
    if (h === 'fav') { openFav(); show('v-cat', 'المفضلة', backLabel()); return scrollTo(0, 0); }
    if (h === 'tasbih') { show('v-tasbih', 'السبحة', stack.length > 1 ? backLabel() : '');   tDraw(); return scrollTo(0, 0); }
    if (h === 'wird') { show('v-wird', 'وردي اليومي', backLabel()); drawWird(); return scrollTo(0, 0); }
    cur = null; show('v-home', 'الأذكار والأدعية'); drawHome(); search();
  }
  $('back').addEventListener('click', function (e) {
    if (!location.hash || location.hash === '#') return;  
    if (location.hash === '#tasbih' && stack.length <= 1) return;  
    e.preventDefault();
    if (stack.length > 1) history.back(); else location.hash = '';
  });
  $('q').addEventListener('input', function () { clearTimeout(qTimer); qTimer = setTimeout(search, 140); });
  $('q').addEventListener('focus', function () { if (window.FzFind) window.FzFind.warm(); }, { once: true });  
  if ($('me-seg')) $('me-seg').addEventListener('change', function (e) { var v = e.detail && e.detail.value; if (v !== 'morning' && v !== 'evening') return; if (meWant) { meWant = v; return; } meWant = v; zPainted(function () { var w = meWant; meWant = ''; if (/^#cat-(morning|evening)$/.test(location.hash) && location.hash !== '#cat-' + w) { stackSwap = true; location.replace('#cat-' + w); } }); });  
  var meWant = '';  
   
  function zPainted(fn) { requestAnimationFrame(function () { setTimeout(fn, 0); }); }
  $('tabs').addEventListener('change', function (e) { tab = e.detail.value; save('tab', tab); drawCats(); });
  addEventListener('hashchange', function () { track(); route(); });
   
  var dailyState = '';
  function dailySnapshot() { return canResumeDaily() ? JSON.stringify(prog) : ''; }
  function refreshDaily() {
    if (!data || $('v-home').hidden) return;
    var tile = $('cats').querySelector('.ad-me');
    if (!tile) return;
    var state = dailySnapshot();
    if (dailyState !== state) tile.replaceWith(dailyTile(Array.prototype.indexOf.call($('cats').children, tile), state));
  }
  ['jawna-xsync-status', 'fawz-account', 'online', 'offline'].forEach(function (type) { window.addEventListener(type, refreshDaily); });
  window.addEventListener('storage', function (e) {
     
    if (!e.key || (e.key === 'fawz.acct.v1' && e.oldValue) ||
        e.key === 'fawz.sync.activeMember' || e.key === 'fawz.sync.restoreMember') dailyStale = true;
    if (!data || $('v-home').hidden) return;
    if (!e.key || e.key === KEY + 'progress') {
      if (e.key && dailyStale) return;
      var p = load('progress', null);
      prog = p && p.day === dayKey() && p.c && typeof p.c === 'object' ? p : { day: dayKey(), c: {} };
    } else if (e.key !== 'fawz.acct.v1' && e.key !== 'fawz.sync.activeMember' && e.key !== 'fawz.sync.restoreMember') return;
    refreshDaily();
  });
  var lastDay = dayKey();
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && data && lastDay !== dayKey()) { lastDay = dayKey(); if (!freshDay()) { undoStack = []; route(); } }
    if (!document.hidden && $('t-total')._k) tTotalPill();  
  });

   
  var EN = null;
   
   
  var ADHKAR_DATA_URLS = {"/islam/adhkar/data/adhkar.json":"/islam/adhkar/data/adhkar.json?v=5461cc8d716c","/islam/adhkar/data/collections.json":"/islam/adhkar/data/collections.json?v=796999f390fb","/islam/adhkar/data/source-map.json":"/islam/adhkar/data/source-map.json?v=248eade03376c5251534c2a1c4aaa8c843f4cdbad9290990b16dc374ccb5c895","/islam/adhkar/data/quran-map.json":"/islam/adhkar/data/quran-map.json?v=a73cf350b1df","/islam/adhkar/data/fadl.json":"/islam/adhkar/data/fadl.json?v=37eeb62d79a0","/islam/adhkar/data/source-meta.json":"/islam/adhkar/data/source-meta.json?v=c79603ffe3d18c0cbd945d2aa4c7f91cad01c586f25b3e8acda6927a966821d6","/islam/adhkar/data/hisn-full.json":"/islam/adhkar/data/hisn-full.json?v=5133878d7b5e","/islam/adhkar/data/adhkar-en.json":"/islam/adhkar/data/adhkar-en.json?v=61eb032de71b"};
   
     
  var FPA_KEY = 'jawna.adhkar.datac', fpaOld = null, fpaNew = {};
  function fpaStore() { if (fpaOld === null) { try { fpaOld = JSON.parse(localStorage.getItem(FPA_KEY) || 'null') || {}; } catch (e) { fpaOld = {}; } } return fpaOld; }
  function getJSON(u) {
    var url = ADHKAR_DATA_URLS[u.split('?')[0]] || u, keep = /\?v=[0-9a-f]{12,64}$/.test(url), t0 = keep ? fpaStore()[url] : null;  
    if (typeof t0 === 'string') { try { var j0 = JSON.parse(t0); fpaNew[url] = t0; return Promise.resolve(j0); } catch (e) {} }
    var get = function () { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }); };
    var early = window.__adhkarEarly && window.__adhkarEarly[url];  
    if (early) delete window.__adhkarEarly[url];
    return (early ? early.catch(get) : get()).then(function (t) { var j = JSON.parse(t); if (keep) fpaNew[url] = t; return j; });
  }
  window.addEventListener('pagehide', function () { try { var o = fpaStore(), k1 = Object.keys(fpaNew).sort().join(); if (!k1 || k1 === Object.keys(o).sort().join()) return; localStorage.setItem(FPA_KEY, JSON.stringify(fpaNew)); fpaOld = fpaNew; } catch (e) { try { localStorage.removeItem(FPA_KEY); } catch (_) {} } });
  

   
  var MEAN_URLS = {"am":"/islam/adhkar/data/adhkar-am.json?v=f35d9bf83021","az":"/islam/adhkar/data/adhkar-az.json?v=e47d62d70201","bn":"/islam/adhkar/data/adhkar-bn.json?v=b310629e2849","bs":"/islam/adhkar/data/adhkar-bs.json?v=9cf115066867","de":"/islam/adhkar/data/adhkar-de.json?v=e8e9e85e8db3","es":"/islam/adhkar/data/adhkar-es.json?v=cd306facde42","fa":"/islam/adhkar/data/adhkar-fa.json?v=dcd5b8db41e1","fr":"/islam/adhkar/data/adhkar-fr.json?v=4e1fd50a208e","gu":"/islam/adhkar/data/adhkar-gu.json?v=7acdb36be599","ha":"/islam/adhkar/data/adhkar-ha.json?v=22b2f747adb5","hi":"/islam/adhkar/data/adhkar-hi.json?v=4a6761eca40d","id":"/islam/adhkar/data/adhkar-id.json?v=f57213a93d65","it":"/islam/adhkar/data/adhkar-it.json?v=ec5bdb7e9dec","kk":"/islam/adhkar/data/adhkar-kk.json?v=963168fed800","ku":"/islam/adhkar/data/adhkar-ku.json?v=b15e30e6b2dd","ky":"/islam/adhkar/data/adhkar-ky.json?v=c57556b76ede","ml":"/islam/adhkar/data/adhkar-ml.json?v=308c07320299","ms":"/islam/adhkar/data/adhkar-ms.json?v=bf1675957901","nl":"/islam/adhkar/data/adhkar-nl.json?v=d93073964f01","pa":"/islam/adhkar/data/adhkar-pa.json?v=aa143e5871d0","pl":"/islam/adhkar/data/adhkar-pl.json?v=dc7bf861015d","ps":"/islam/adhkar/data/adhkar-ps.json?v=267c4652e790","pt":"/islam/adhkar/data/adhkar-pt.json?v=da809ebf4eed","ru":"/islam/adhkar/data/adhkar-ru.json?v=060066005e36","sd":"/islam/adhkar/data/adhkar-sd.json?v=5dfd411527b5","so":"/islam/adhkar/data/adhkar-so.json?v=9685d428192d","sq":"/islam/adhkar/data/adhkar-sq.json?v=3227211878eb","sw":"/islam/adhkar/data/adhkar-sw.json?v=9b847f83de89","ta":"/islam/adhkar/data/adhkar-ta.json?v=65fd44fa751b","te":"/islam/adhkar/data/adhkar-te.json?v=04789ecd98cd","tg":"/islam/adhkar/data/adhkar-tg.json?v=f6d5dfc4ea58","th":"/islam/adhkar/data/adhkar-th.json?v=915cf07b1eb6","tl":"/islam/adhkar/data/adhkar-tl.json?v=32ce2bd2ea7f","tr":"/islam/adhkar/data/adhkar-tr.json?v=bed97568f037","ug":"/islam/adhkar/data/adhkar-ug.json?v=4e13de0664ae","ur":"/islam/adhkar/data/adhkar-ur.json?v=0304ca274622","uz":"/islam/adhkar/data/adhkar-uz.json?v=c30009a5a746","vi":"/islam/adhkar/data/adhkar-vi.json?v=5884bce8f567","yo":"/islam/adhkar/data/adhkar-yo.json?v=66fa49219171","zh":"/islam/adhkar/data/adhkar-zh.json?v=b9f2eb7e3d02"};
  var MEAN_LANGS = Object.keys(MEAN_URLS), MT = null, MTL = '';
  function meanLang() { try { return JawnaSettings.lang(); } catch (e) { return ''; } }
  function meanLoad() {
    var l = meanLang(), u = MEAN_URLS[l];
    if (!u) return Promise.resolve();
    return getJSON(u).then(function (j) { if (j && j.t) { MT = j.t; MTL = l; } }, function () {});
  }
  function meanPut(node, txt, s) {  
    var tr = MT && s && MTL === meanLang() && MT[s];
    txt.textContent = tr || s; node.lang = tr ? MTL : 'en'; node.dir = tr && /^(ur|fa|ps|ku|sd|ug|pa)$/.test(MTL) ? 'rtl' : 'ltr';
  }
  function start() {
    $('error').hidden = true; $('browse').hidden = false;
    Promise.all([
      getJSON(BASE + 'data/adhkar.json?v=5'), getJSON(BASE + 'data/collections.json' + V),
      getJSON(BASE + 'data/source-map.json' + V).catch(function () { return {}; }), getJSON(BASE + 'data/quran-map.json' + V).catch(function () { return {}; }),
      getJSON(BASE + 'data/fadl.json' + V).catch(function () { return {}; }), getJSON(BASE + 'data/source-meta.json' + V).catch(function () { return {}; }),
      window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() !== 'ar'   ? Promise.all([getJSON(BASE + 'data/adhkar-en.json?v=61eb032de71b').catch(function () { return null; }), meanLoad()]).then(function (a) { return a[0]; })   : null,
      getJSON(BASE + 'data/hisn-full.json?v=1').catch(function () { return null; })  
    ]).then(function (r) {
      EN = r[6] && r[6].m || null;
      data = r[0]; col = r[1]; SRC = r[2]; QMAP = r[3]; FADL = r[4]; META = r[5];
      col.cats.forEach(function (c) { CATS[c.id] = c; (c.c || []).forEach(function (ci) { OWNER[ci] = c.id; }); });
      OWNER[0] = 'evening';
      FULL = r[7]; BASEZ = null; ENB = null; applyStd();  
      QUICK = { morning: 'cat-morning', evening: 'cat-evening', prayer: 'c26', sleep: 'cat-sleep', wake: 'c2' };
      wirdSnap(); route();
    }).catch(function () { $('browse').hidden = true; $('error').hidden = false; });
  }
   
  function shakeOk() { return typeof window.DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission !== 'function'; }
  var shakeOn = false, shakeLast = 0, shakeHits = [];
  function shakeNext() {
    if ($('v-cat').hidden) return;
    if (akpOn()) { if (akp.i >= akpCount() - 1) buzz([10, 40, 10]); else { akpGo(akp.i + 1); buzz(15); } return; }  
    var cards = Array.prototype.slice.call(document.querySelectorAll('#v-cat .z')).filter(function (c) { return c.offsetParent; });
    if (!cards.length) return;
    var mid = innerHeight / 2, at = -1, best = 1e9;
    cards.forEach(function (c, i) { var r = c.getBoundingClientRect(), d = Math.abs((r.top + r.bottom) / 2 - mid); if (d < best) { best = d; at = i; } });
    var nx = cards[at + 1]; if (!nx) { buzz([10, 40, 10]); return; }
    nx.scrollIntoView({ behavior: matchMedia("(width < 0px)").matches ? 'auto' : 'smooth', block: 'center' });
    nx.classList.remove('shk'); void nx.offsetWidth; nx.classList.add('shk'); buzz(15);
  }
  function shakeMove(e) {
    var a = e.accelerationIncludingGravity || e.acceleration; if (!a || a.x == null) return;
    var g = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z), t = Date.now();
    if (g < 23) return;  
    shakeHits = shakeHits.filter(function (x) { return t - x < 600; }); shakeHits.push(t);
    if (shakeHits.length >= 2 && t - shakeLast > 1100) { shakeLast = t; shakeHits = []; shakeNext(); }
  }
  function shakeArm() {
    var want = !!LS.shake && shakeOk();
    if (want === shakeOn) return; shakeOn = want;
    if (want) addEventListener('devicemotion', shakeMove); else removeEventListener('devicemotion', shakeMove);
  }
  shakeArm();
  (function () { var st = document.createElement('style'); st.textContent = "#v-cat .z.shk{animation:jfshk .5s ease}@keyframes jfshk{0%{transform:none}30%{transform:scale(1.015)}100%{transform:none}}"; document.head.appendChild(st); })();
  $('retry').addEventListener('click', start);
  document.addEventListener('adhkarvoicechange', function () { if (data) { route(); } });
  watchAdhkarDisplay();
  start();
})();
 

 

 
(function () {
  function f() { var n = document.querySelector('.ad-foot'); if (!n || !window.JawnaSettings || JawnaSettings.lang() !== 'en') return; n.setAttribute('data-no-i18n', ''); n.textContent = 'From Hisn al-Muslim by Sa\u2019id al-Qahtani. Ayahs and hadith open in the app.'; }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', f); else f();
  window.addEventListener('jawna:i18n-ready', f);
})();
