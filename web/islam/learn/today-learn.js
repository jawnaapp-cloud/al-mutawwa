

(function (root) {
  'use strict';
  if (root.FawzLearn) return;
  var doc = document, $ = function (id) { return doc.getElementById(id); };
  var M = root.FawzMeaning, SAY = root.FawzSay;
   
  function uiLang() { try { return (root.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang()) || 'ar'; } catch (_) { return 'ar'; } }
  function en() { return uiLang() === 'en'; }
   
  function L(a, e) {
    var lg = uiLang();
    if (lg === 'ar') return a;
    if (lg === 'en') return e;
    try {
      var S = root.JawnaSettings;
      if (S && S.i18nOk && S.i18nOk() && S.t) {
        var o = S.t(a);
        if (o && (o !== a || (S.known && S.known(a)))) return o;
      }
    } catch (_) {}
    return e;
  }
  var D = '٠١٢٣٤٥٦٧٨٩'; function ar(n) { return uiLang() !== 'ar' ? String(n) : String(n).replace(/\d/g, function (d) { return D[d]; }); }
  function el(t, c, x) { var n = doc.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function icon(n, c) { return '<svg class="ji' + (c ? ' ' + c : '') + '" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-' + n + '"/></svg>'; }
  function rj(k, fb) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch (_) { return fb; } }
  function wj(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }
  function getJSON(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function toast(t, ic) { if (root.JawnaUI) JawnaUI.toast(t, { icon: ic || 'check-circle' }); }
  function pad(n) { return ('00' + n).slice(-3); }
  function dayNum() { var d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
  function weekday() { return new Date().getDay(); }  
  function btn(cls, html, fn) { var b = el('button', cls); b.type = 'button'; b.innerHTML = html; if (fn) b.addEventListener('click', fn); return b; }
  function row(opts) {  
    var li = el('li'), b = el(opts.href ? 'a' : 'button', 'j-row'); if (opts.href) b.href = opts.href; else b.type = 'button';
    b.innerHTML = (opts.icon ? '<span class="j-row__icon" style="--c:var(--j-c-' + (opts.color || 'emerald') + ')">' + (opts.iconHTML || icon(opts.icon)) + '</span>' : '') +
      '<span class="j-row__body"><span class="j-row__title"></span><span class="j-row__sub"></span></span>' + (opts.value != null ? '<span class="j-row__value"></span>' : '') + (opts.check != null ? '' : '<svg class="ji j-row__chev" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-chevron-right"/></svg>');
    b.querySelector('.j-row__title').textContent = opts.title;
    var sub = b.querySelector('.j-row__sub'); if (opts.sub) sub.textContent = opts.sub; else sub.remove();
    if (opts.value != null) b.querySelector('.j-row__value').textContent = opts.value;
    if (opts.check != null) { b.setAttribute('aria-selected', String(!!opts.check)); b.insertAdjacentHTML('beforeend', '<svg class="ji j-row__check" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-check"/></svg>'); }
    if (opts.fn) b.addEventListener('click', opts.fn);
    if (opts.cls) li.className = opts.cls;
    li.appendChild(b); return li;
  }
  function section(title, items, footer) {
    var s = el('section', 'j-section'); if (title) s.appendChild(el('h2', 'j-section-header', title));
    var ul = el('ul', 'j-list has-icons'); items.forEach(function (x) { if (x) ul.appendChild(x); }); s.appendChild(ul);
    if (footer) s.appendChild(el('p', 'j-section-footer', footer)); return s;
  }
  function progress(p, left, right) { var w = el('div', 'fl-prog'); var t = el('div', 'fl-prog__t'); t.appendChild(el('span', '', left || '')); t.appendChild(el('span', '', right || '')); w.appendChild(t); var b = el('div', 'j-progress'); b.style.setProperty('--p', Math.max(0, Math.min(1, p || 0)).toFixed(3)); b.appendChild(el('i')); w.appendChild(b); return w; }

   
  var lessonsData = null, lessonsWait = [], T = null, lessonsIdx = null, loadFull = null;    
  function lessons() { if (!lessonsData && loadFull) { var lf = loadFull; loadFull = null; Promise.resolve(lf()).then(function () { if (!lessonsData) loadFull = lf; }); } return lessonsData ? Promise.resolve(lessonsData) : new Promise(function (r) { lessonsWait.push(r); }); }
  var quranP = null; function quran() { if (!quranP) quranP = getJSON('/quran/data/quran.json?v=7bc5e61b5199').catch(function (e) { quranP = null; throw e; }); return quranP; }
  var hadithP = null; function hadiths() { if (!hadithP) hadithP = getJSON('/islam/today/data/hadiths-short.json?v=1aff35acfdd7').catch(function (e) { hadithP = null; throw e; }); return hadithP; }
  var exP = null; function examples() { if (!exP) exP = getJSON('/islam/learn/data/arabic-examples.json?v=56147bf432e2').catch(function (e) { exP = null; throw e; }); return exP; }
  var stP = null; function starter() { if (!stP) stP = getJSON('/islam/learn/data/starter.json?v=d2a4adf9dab1').catch(function (e) { stP = null; throw e; }); return stP; }
  var muP = null; function mutoon() { if (!muP) muP = getJSON('/islam/learn/data/mutoon.json?v=3be9e90d5734').catch(function (e) { muP = null; throw e; }); return muP; }
  var COUNTS = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
  function ayahList(from, to) { var out = []; for (var s = from; s <= to; s++) for (var a = 1; a <= COUNTS[s - 1]; a++) out.push([s, a]); return out; }

   
  var LETTERS = [['ا','ألف','alif'],['ب','باء','ba'],['ت','تاء','ta'],['ث','ثاء','tha'],['ج','جيم','jim'],['ح','حاء','ha'],['خ','خاء','kha'],['د','دال','dal'],['ذ','ذال','dhal'],['ر','راء','ra'],['ز','زاي','zay'],['س','سين','sin'],['ش','شين','shin'],['ص','صاد','sad'],['ض','ضاد','dad'],['ط','طاء','ta (heavy)'],['ظ','ظاء','dha (heavy)'],['ع','عين','ayn'],['غ','غين','ghayn'],['ف','فاء','fa'],['ق','قاف','qaf'],['ك','كاف','kaf'],['ل','لام','lam'],['م','ميم','mim'],['ن','نون','nun'],['ه','هاء','ha (soft)'],['و','واو','waw'],['ي','ياء','ya']];
  var NOJOIN = ['ا', 'د', 'ذ', 'ر', 'ز', 'و'];
  var VOW = [['فتحة', 'fatha (a)'], ['ضمة', 'damma (u)'], ['كسرة', 'kasra (i)']];
  var TANW = [['تنوين فتح', 'tanween fath (-an)'], ['تنوين ضم', 'tanween damm (-un)'], ['تنوين كسر', 'tanween kasr (-in)']];
  var BASE_RE = /[ء-يٱ]/;
  function baseLetters(t) { var out = []; for (var i = 0; i < t.length; i++) if (BASE_RE.test(t[i])) out.push(t[i] === 'ٱ' ? 'ا' : t[i]); return out; }
  var AR_LESSONS = [
    { id: 'a1', t: ['الحروف العربية', 'The Arabic letters'], b: [['العربية ثمانية وعشرون حرفًا، وتُكتب وتُقرأ من اليمين إلى اليسار.', 'Arabic has 28 letters, written and read from right to left.'], ['حروف كثيرة تتشابه في الشكل وتختلف بالنقاط: ب ت ث، ج ح خ، د ذ، ر ز، س ش، ص ض، ط ظ، ع غ. فانتبه لعدد النقاط ومكانها.', 'Many letters share a shape and differ only by dots: \u2068ب\u00a0ت\u00a0ث\u2069, \u2068ج\u00a0ح\u00a0خ\u2069, \u2068د\u00a0ذ\u2069, \u2068ر\u00a0ز\u2069, \u2068س\u00a0ش\u2069, \u2068ص\u00a0ض\u2069, \u2068ط\u00a0ظ\u2069, \u2068ع\u00a0غ\u2069. Watch the number and place of the dots.']], x: 'letters' },
    { id: 'a2', t: ['شكل الحرف في الكلمة', 'Letter shapes in a word'], b: [['تتصل الحروف في الكلمة، فيتغير شكل الحرف قليلًا بحسب موضعه: في أولها أو وسطها أو آخرها.', 'Letters join inside a word, so a letter changes its shape a little: at the start, middle or end.'], ['ستة حروف لا تتصل بما بعدها: ا د ذ ر ز و، فيأتي الحرف الذي بعدها بشكل أول الكلمة.', 'Six letters never join the letter after them: ا د ذ ر ز و. The next letter then takes its starting shape.']], x: 'forms' },
    { id: 'a3', t: ['الحركات: الفتحة والضمة والكسرة', 'Short vowels: fatha, damma, kasra'], b: [['الفتحة خط صغير فوق الحرف، والضمة واو صغيرة فوقه، والكسرة خط صغير تحته. كل حركة صوت قصير يُنطق مع الحرف.', 'Fatha is a small stroke above the letter (a), damma a small waw above it (u), kasra a small stroke below it (i).'], ['استمع إلى الكلمات ثم انظر إلى حركة كل حرف.', 'Listen to the words, then look at the vowel on each letter.']], ex: 'a3', q: 'vowel' },
    { id: 'a4', t: ['السكون', 'Sukun (no vowel)'], b: [['السكون علامة تعني أن الحرف بلا حركة، فيُنطق متصلًا بما قبله: «قُلْ».', 'Sukun means the letter has no vowel; it is joined to the letter before it: «qul».'], ['في المصحف تُكتب السكون رأسًا صغيرًا فوق الحرف هكذا: «قُلۡ».', 'In the Mushaf the sukun is written as a small head above the letter: «قُلۡ».']], ex: 'a4', q: 'sukun' },
    { id: 'a5', t: ['الشدة', 'Shadda (doubled letter)'], b: [['الشدة علامة تشبه حرف «ش» صغيرًا فوق الحرف، ومعناها أن الحرف مكرر: الأول ساكن والثاني متحرك.', 'Shadda looks like a small «ش» above a letter: the letter is doubled, the first without a vowel and the second with one.'], ['مثل: «رَبِّ» تُقرأ «رَبْ بِ».', 'Example: «رَبِّ» is read «rab-bi».']], ex: 'a5', q: 'shadda' },
    { id: 'a6', t: ['التنوين', 'Tanween (-an, -un, -in)'], b: [['التنوين نون ساكنة تُنطق في آخر الاسم ولا تُكتب نونًا، ويُرسم حركتين: فتحتين أو ضمتين أو كسرتين.', 'Tanween is an n sound at the end of a noun that is not written as a letter; it is drawn as a doubled vowel: -an, -un or -in.'], ['مثل: «أَحَدٌ» تُقرأ «أَحَدُنْ» عند الوصل.', 'Example: «أَحَدٌ» is read «ahadun» when joined to what follows.']], ex: 'a6', q: 'tanween' },
    { id: 'a7', t: ['حروف المد', 'Long vowels'], b: [['حروف المد ثلاثة: الألف بعد فتحة، والواو الساكنة بعد ضمة، والياء الساكنة بعد كسرة. يُمد الصوت بها قدر حركتين.', 'There are three long vowels: alif after fatha, waw after damma, ya after kasra. The sound is held for two counts.'], ['وفي المصحف قد تُكتب الألف صغيرة فوق الحرف، مثل: «ٱلرَّحۡمَٰنِ».', 'In the Mushaf the alif is sometimes written small above the letter, as in «ٱلرَّحۡمَٰنِ».']], ex: 'a7', q: 'madd' },
    { id: 'a8', t: ['اللام الشمسية والقمرية', 'Sun and moon letters (al-)'], b: [['اللام القمرية تُنطق، وعليها سكون في المصحف: «ٱلۡحَمۡدُ».', 'The moon lam is pronounced, and has a sukun in the Mushaf: «al-hamdu».'], ['اللام الشمسية تُكتب ولا تُنطق، ويُشدد الحرف الذي بعدها: «ٱلرَّحِيمِ» تُقرأ بلا لام وبتشديد الراء. حروفها أربعة عشر: ت ث د ذ ر ز س ش ص ض ط ظ ل ن.', 'The sun lam is written but not pronounced, and the next letter is doubled: «ٱلرَّحِيمِ» is read «ar-rahim». Its 14 letters: ت ث د ذ ر ز س ش ص ض ط ظ ل ن.']], ex: 'a8', q: 'lam' },
    { id: 'a9', t: ['اقرأ: سورة الإخلاص', 'Read: Surah Al-Ikhlas'], b: [['طبّق ما تعلمت: اضغط كل كلمة لتسمعها، ثم اقرأها وحدك.', 'Use what you learned: tap each word to hear it, then read it yourself.']], read: 'ikhlas' },
    { id: 'a10', t: ['اقرأ: سورة الفاتحة', 'Read: Surah Al-Fatihah'], b: [['اقرأ الفاتحة كلمة كلمة، وكرر حتى تقرأها بلا مساعدة. ثم تعلّم معاني كلماتها في «بطاقات المعاني».', 'Read Al-Fatihah word by word until you can read it alone. Then learn its word meanings in «Meaning cards».']], read: 'fatiha' }
  ];
  function arDone() { var d = rj('jawna.hifz.learn.arabic', []); return Array.isArray(d) ? d : []; }
  function arMark(id) { var d = arDone(); if (d.indexOf(id) < 0) { d.push(id); wj('jawna.hifz.learn.arabic', d); } }
  function arNext() { var d = arDone(); for (var i = 0; i < AR_LESSONS.length; i++) if (d.indexOf(AR_LESSONS[i].id) < 0) return AR_LESSONS[i]; return null; }

   
  var CKEY = 'jawna.hifz.learn.course';
  function courseState() { var c = rj(CKEY, null); return c && c.id ? c : null; }
  function courseSave(c) { wj(CKEY, c); }
  function COURSES() {
    var list = [];
    var LD = lessonsData || lessonsIdx;
    if (LD) {
      list.push({ id: 'les-all', kind: 'lessons', group: L('الدروس', 'Lessons'), t: L('كل الدروس', 'All lessons'), unit: 'lesson', per: [1, 2, 3] });
      LD.cats.forEach(function (c) { list.push({ id: 'les-' + c.id, cat: c.id, kind: 'lessons', group: L('الدروس', 'Lessons'), t: c.name, unit: 'lesson', per: [1, 2, 3] }); });
    }
    list.push({ id: 'q-amma', kind: 'quran', from: 78, to: 114, group: L('القرآن مع التفسير المختصر', 'Quran with al-Mukhtasar tafsir'), t: L('جزء عمّ', 'Juz \'Amma'), unit: 'ayah', per: [3, 5, 10] });
    list.push({ id: 'q-all', kind: 'quran', from: 1, to: 114, group: L('القرآن مع التفسير المختصر', 'Quran with al-Mukhtasar tafsir'), t: L('من الفاتحة', 'From Al-Fatihah'), unit: 'ayah', per: [3, 5, 10] });
    list.push({ id: 'hadith', kind: 'hadith', group: L('الحديث', 'Hadith'), t: L('أحاديث مختارة صحيحة', 'Selected authentic hadiths'), unit: 'hadith', per: [1, 2, 3] });
    list.push({ id: 'arabic', kind: 'arabic', group: L('العربية', 'Arabic'), t: L('تعلّم القراءة', 'Learn to read'), unit: 'lesson', per: [1, 2] });
    list.push({ id: 'm-tuhfa', kind: 'mutn', text: 'tuhfa', group: L('المتون', 'Mutoon'), t: L('تحفة الأطفال', 'Tuhfat al-Atfal'), unit: 'line', per: [2, 4, 6] });
    list.push({ id: 'm-jazariyya', kind: 'mutn', text: 'jazariyya', group: L('المتون', 'Mutoon'), t: L('المقدمة الجزرية', 'Al-Jazariyyah'), unit: 'line', per: [2, 4, 6] });
    return list;
  }
  var UNITS = { lesson: [['درس واحد', 'درسان', 'دروس', 'درسًا'], 'lesson'], ayah: [['آية واحدة', 'آيتان', 'آيات', 'آية'], 'ayah'], hadith: [['حديث واحد', 'حديثان', 'أحاديث', 'حديثًا'], 'hadith'], line: [['بيت واحد', 'بيتان', 'أبيات', 'بيتًا'], 'line'] };
  function count(n, u) { var U = UNITS[u]; if (en()) return n + ' ' + U[1] + (n === 1 ? '' : 's'); return n === 1 ? U[0][0] : n === 2 ? U[0][1] : ar(n) + ' ' + (n >= 3 && n <= 10 ? U[0][2] : U[0][3]); }
  function courseDef(id) { var l = COURSES(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function courseItems(def) {  
    if (def.kind === 'lessons') return lessons().then(function (d) { return d.lessons.filter(function (l) { return !def.cat || l.cat === def.cat; }).map(function (l) { return l.id; }); });
    if (def.kind === 'quran') return Promise.resolve(ayahList(def.from, def.to));
    if (def.kind === 'hadith') return hadiths().then(function (h) { return h.h.map(function (x, i) { return i; }); });
    if (def.kind === 'arabic') return Promise.resolve(AR_LESSONS.map(function (l) { return l.id; }));
    if (def.kind === 'mutn') return mutoon().then(function (m) { var t = m.texts.filter(function (x) { return x.id === def.text; })[0], out = []; t.sections.forEach(function (s, si) { s.lines.forEach(function (l, li) { out.push([si, li]); }); }); return out; });
    return Promise.resolve([]);
  }
  function courseStatus(c) {
    if (!c) return null;
    var t = dayNum(), rest = c.days && !c.days[weekday()];
    return { doneToday: c.doneDay === t, rest: rest, paused: !!c.paused };
  }

   
  function dailySet() {
    var d = M.deck.all(), t = dayNum();
    if (d.daily && d.daily.day === t) return Promise.resolve(d.daily);
    var due = M.deck.due().slice(0, 5).map(function (c) { return c.id; });
    var fresh = M.deck.fresh().map(function (c) { return c.id; }).filter(function (id) { return due.indexOf(id) < 0; });
    var ids = due.concat(fresh.slice(0, Math.max(0, 5 - due.length)));
    function finish() { var dd = M.deck.all(); dd.daily = { day: t, ids: ids, done: [] }; M.deck.save(dd); return dd.daily; }
    if (ids.length >= 5) return Promise.resolve(finish());
    return starter().then(function (st) {
      var dd = M.deck.all(), k = dd.starter || 0, list = st.cards;
      while (ids.length < 5 && k < list.length) {
        var c = list[k++], mean = c[4], gloss = c[5];
        if (en() ? !gloss : !mean) continue;
        var id = M.deck.wordId(c[0], c[1], c[2]);
        if (!dd.cards[id]) { dd.cards[id] = { id: id, k: 'w', s: c[0], a: c[1], i: c[2], w: c[3], m: mean, g: gloss, c: null, t0: Date.now() }; }
        if (ids.indexOf(id) < 0 && !dd.cards[id].c) ids.push(id);
      }
      dd.starter = k; M.deck.save(dd);
      return finish();
    }, finish);
  }

   
  var learnSec = null;
  function homeRows() {
    if (!learnSec) return;
    var ul = learnSec.querySelector('ul'); ul.textContent = '';
    var c = courseState(), def = c && courseDef(c.id), st = courseStatus(c);
    var csub = !c ? L('اختر ما تتعلمه كل يوم', 'Pick what to learn daily')  : !def ? '' : st.paused ? L('متوقفة مؤقتًا', 'Paused') : st.doneToday ? L('أنجزت جزء اليوم', 'Today\'s part done') : st.rest ? L('يوم راحة', 'Rest day') : def.t + ' · ' + L('جزء اليوم جاهز', 'today\'s part is ready');
    ul.appendChild(row({ icon: 'calendar', color: 'indigo', title: L('دورتي اليومية', 'My daily course'), sub: csub, href: '#course' }));
    var d = M ? M.deck.all() : null, left = 0;
    if (d && d.daily && d.daily.day === dayNum()) left = d.daily.ids.length - (d.daily.done || []).length; else if (M) left = Math.min(5, M.deck.due().length) || 5;
    ul.appendChild(row({ icon: 'sparkles', color: 'purple', title: L('بطاقات المعاني', 'Meaning cards'), sub: left > 0 ? L(ar(left) + (left === 1 ? ' بطاقة' : left === 2 ? ' بطاقتان' : left <= 10 ? ' بطاقات' : ' بطاقة') + ' لليوم · معاني كلمات القرآن', left + (left === 1 ? ' card' : ' cards') + ' for today')  : L('تمّت مراجعة اليوم', 'Done for today'), href: '#cards' }));  
    var nx = arNext(), dn = arDone().length;
    ul.appendChild(row({ icon: 'pencil', color: 'teal', title: L('تعلّم القراءة', 'Learn to read'), sub: nx ? L('الدرس ', '') + ar(AR_LESSONS.indexOf(nx) + 1) + L(' من ', '/') + ar(AR_LESSONS.length) + L(': ', ' · ')  + nx.t[en() ? 1 : 0] : L('أتممت الدروس', 'All lessons done'), href: '#arabic' }));
    var p = pathState();
    ul.appendChild(row({ icon: 'arrow-forward', color: 'orange', iconHTML: icon('arrow-forward', 'ji-dir'), title: L('طريق المبتدئ', 'Beginner path'), sub: p.next ? L('الخطوة ', 'Step ') + ar(p.nextIndex + 1) + L(' من ٤: ', ' of 4: ') + p.next.t : L('أتممت الطريق، بارك الله فيك', 'Path complete, well done'), href: '#path' }));
  }
  function mountHome() {
    var home = $('home'); if (!home || learnSec) return;
    learnSec = el('section', 'j-section j-rise'); learnSec.style.setProperty('--d', '6'); learnSec.id = 'fl-learn';
    var lh = el('h2', 'j-section-header', L('تعلّم', 'Learn')); learnSec.appendChild(lh);
     
    var S = root.JawnaSettings, lg = uiLang();
    if (lg !== 'ar' && lg !== 'en' && S && S.whenI18nReady && !(S.i18nOk && S.i18nOk())) S.whenI18nReady().then(function (ok) { if (ok) { lh.textContent = L('تعلّم', 'Learn'); homeRows(); } });
    learnSec.appendChild(el('ul', 'j-list has-icons'));
    var foot = home.querySelector('.foot'); home.insertBefore(learnSec, foot || null);
    var v = el('div', 'fl-view'); v.id = 'learn-view'; v.hidden = true;
    var lv = $('lesson-view'); (lv && lv.parentNode || home.parentNode).insertBefore(v, lv ? lv.nextSibling : null);
    homeRows();
  }

   
  function pathState() {
    var steps = [], readIds = rj('jawna.today.read', []); if (!Array.isArray(readIds)) readIds = [];
    var a = arDone().length; steps.push({ t: L('تعلّم القراءة', 'Learn to read'), sub: L('حروف وحركات ثم الفاتحة', 'Letters, vowels, then Al-Fatihah'), p: a / AR_LESSONS.length, go: '#arabic', icon: 'pencil', color: 'teal' });
    var d = M ? M.deck.all() : { cards: {} }, seen = 0; Object.keys(d.cards).forEach(function (k) { if (d.cards[k].c) seen++; });
    steps.push({ t: L('معاني الفاتحة وقصار السور', 'Meanings of Al-Fatihah and short surahs'), sub: L('٢٠ بطاقة من بطاقات المعاني', '20 meaning cards'), p: Math.min(1, seen / 20), go: '#cards', icon: 'sparkles', color: 'purple' });
    var basics = ['aq', 'th', 'sl'], total = 0, done = 0;
    var LD = lessonsData || lessonsIdx; if (LD) LD.lessons.forEach(function (l) { if (basics.indexOf(l.cat) >= 0) { total++; if (readIds.indexOf(l.id) >= 0) done++; } });
    steps.push({ t: L('أساسيات دينك', 'The basics of your religion'), sub: L('دروس العقيدة والطهارة والصلاة', 'Lessons on belief, purity and prayer'), p: total ? done / total : 0, go: '#course/pick', icon: 'lightbulb', color: 'gold' });
    var mu = rj('jawna.hifz.learn.mutoon', {}), known = mu && mu.known ? (mu.known.tuhfa || []).length : 0;
    steps.push({ t: L('احفظ متنًا في التجويد', 'Memorize a tajweed text'), sub: L('تحفة الأطفال في مساعد الحفظ', 'Tuhfat al-Atfal in the Hifz assistant'), p: Math.min(1, known / 61), go: '/islam/hifz/#mutoon', icon: 'book-open-check', color: 'emerald' });
    var ni = -1; for (var i = 0; i < steps.length; i++) if (steps[i].p < 1) { ni = i; break; }
    return { steps: steps, next: ni >= 0 ? steps[ni] : null, nextIndex: ni };
  }
  function drawPath(v) {
    var p = pathState();
    var intro = el('div', 'j-card fl-card'); intro.appendChild(el('h3', '', L('من أين أبدأ؟', 'Where do I start?')));
    intro.appendChild(el('p', 'fl-sub', L('أربع خطوات قصيرة بالترتيب. نعرض لك الخطوة التالية دائمًا.', 'Four short steps in order. The next step is always shown.')));
    if (p.next) { var go = el('a', 'j-btn j-btn--primary j-btn--md', L('الخطوة التالية: ', 'Next step: ') + p.next.t); go.href = p.next.go; intro.appendChild(go); }
    v.appendChild(intro);
    v.appendChild(section('', p.steps.map(function (s, i) {
      return row({ cls: 'fl-step' + (s.p >= 1 ? ' done' : ''), icon: s.icon, color: s.color, iconHTML: s.p >= 1 ? icon('check') : '<b>' + ar(i + 1) + '</b>', title: s.t, sub: s.sub, value: Math.round(s.p * 100) ? ar(Math.round(s.p * 100)) + '٪'.replace('٪', en() ? '%' : '٪') : '', href: s.go });
    })));
  }

   
  function drawCourse(v) {
    var c = courseState(), def = c && courseDef(c.id);
    if (!c || !def) { drawCoursePick(v); return; }
    var st = courseStatus(c);
    courseItems(def).then(function (items) {
      v.textContent = '';
      var total = items.length, pos = Math.min(c.pos || 0, total);
      var top = el('div', 'j-card fl-card');
      top.appendChild(el('h3', '', def.group + ': ' + def.t));
      top.appendChild(progress(total ? pos / total : 0, ar(pos) + ' / ' + ar(total), ar(Math.round(total ? pos * 100 / total : 0)) + (en() ? '%' : '٪')));
      v.appendChild(top);
      if (pos >= total) {
        var fin = el('div', 'j-card fl-card'); fin.appendChild(el('h3', '', L('أتممت الدورة، بارك الله فيك', 'Course complete, well done')));
        var again = btn('j-btn j-btn--gray j-btn--md', L('ابدأ من جديد', 'Start again'), function () { c.pos = 0; c.doneDay = 0; courseSave(c); drawCourse(v); });
        fin.appendChild(again); v.appendChild(fin);
      } else if (st.paused) {
        var pz = el('div', 'j-card fl-card'); pz.appendChild(el('p', '', L('الدورة متوقفة مؤقتًا. تابع من حيث توقفت.', 'The course is paused. Continue where you stopped.')));
        pz.appendChild(btn('j-btn j-btn--primary j-btn--md', L('متابعة', 'Resume'), function () { c.paused = false; courseSave(c); drawCourse(v); homeRows(); })); v.appendChild(pz);
      } else {
        var head = el('p', 'fl-note', st.doneToday ? L('أنجزت جزء اليوم. هذا جزء إضافي إن أردت.', 'Today\'s part is done. This is an extra part if you like.') : st.rest ? L('اليوم يوم راحة في دورتك. يمكنك القراءة على أي حال.', 'Today is a rest day in your course. You can still read.') : L('جزء اليوم', 'Today\'s part'));
        v.appendChild(head);
        var part = items.slice(pos, pos + (c.per || 1)), box = el('div', 'fl-view'); box.style.paddingBottom = '0';
        v.appendChild(box); var doneSlot = el('div'); v.appendChild(doneSlot);
        renderUnits(def, part, box).then(function () {
          var done = btn('j-btn j-btn--primary j-btn--block', icon('check') + L('أنهيت هذا الجزء', 'I finished this part'), function () {
            c.pos = pos + part.length; c.doneDay = dayNum(); courseSave(c);
            if (def.kind === 'arabic') part.forEach(arMark);
            if (def.kind === 'lessons' && T && T.setRead) part.forEach(function (id) { T.setRead(id, true); });
            toast(L('بارك الله فيك', 'Well done')); homeRows(); drawCourse(v); scrollTo(0, 0);
          });
          doneSlot.appendChild(done);
        });
      }
      var set = section(L('الدورة', 'Course'), [
        row({ icon: 'sliders', color: 'gray', title: L('تغيير الدورة أو المقدار', 'Change course or amount'), href: '#course/pick' }),
        st.paused ? null : row({ icon: 'pause', color: 'orange', title: L('إيقاف مؤقت', 'Pause'), fn: function () { c.paused = true; courseSave(c); drawCourse(v); homeRows(); } })
      ]);
      v.appendChild(set);
      v.appendChild(el('p', 'fl-note', L('الدروس والأحاديث من محتوى التطبيق، والتفسير من «المختصر في تفسير القرآن الكريم» (مركز تفسير، QuranEnc.com)، والمتون من ويكي مصدر (CC BY-SA 4.0).', 'Lessons and hadiths are the app\'s own content; tafsir from al-Mukhtasar (Tafsir Center, QuranEnc.com); mutoon from Arabic Wikisource (CC BY-SA 4.0).')));
    }, function () { v.textContent = ''; v.appendChild(el('p', 'fl-note', L('تعذر التحميل. تحقق من الاتصال.', 'Could not load. Check the connection.'))); });
  }
  function renderUnits(def, part, box) {
    if (def.kind === 'lessons') return lessons().then(function (d) {
      part.forEach(function (id) { var l = d.lessons.filter(function (x) { return x.id === id; })[0]; if (!l || !T || !T.lessonNode) return; var card = el('section', 'j-card t-card lesson-card'); card.appendChild(T.lessonNode(l, false)); box.appendChild(card); });
    });
    if (def.kind === 'quran') return quran().then(function (q) {
      part.forEach(function (sa) {
        var v = q.surahs[sa[0] - 1].verses[sa[1] - 1], card = el('section', 'j-card fl-card');
        card.appendChild(el('p', 'fl-quran', String(v[0]).trim()));
        card.appendChild(el('p', 'fl-ref', (en() ? 'Surah ' : 'سورة ') + q.surahs[sa[0] - 1].name + (en() ? ', Ayah ' : '، الآية ') + ar(sa[1])));
        if (v[1]) card.appendChild(el('p', 'fl-tafsir', v[1]));
        var open = el('a', 'j-btn j-btn--gray j-btn--sm', L('افتح في المصحف', 'Open in the Mushaf')); open.href = '/islam/quran/#' + sa[0] + ':' + sa[1]; card.appendChild(open);
        box.appendChild(card);
      });
    });
    if (def.kind === 'hadith') return hadiths().then(function (h) {
      part.forEach(function (i) {
        var x = h.h[i], card = el('section', 'j-card fl-card'); if (!x) return;
        card.appendChild(el('p', 'fl-tafsir', x[1]));
        card.appendChild(el('p', 'fl-note', (h.grades[x[2]] || '') + (h.chapters[x[3]] ? ' · ' + h.chapters[x[3]] : '')));
        var open = el('a', 'j-btn j-btn--gray j-btn--sm', L('في مكتبة الأحاديث', 'In the hadith library')); open.href = '/islam/hadith/#' + x[0]; card.appendChild(open);
        box.appendChild(card);
      });
    });
    if (def.kind === 'arabic') { part.forEach(function (id) { var l = AR_LESSONS.filter(function (x) { return x.id === id; })[0]; if (!l) return; box.appendChild(section('', [row({ icon: 'pencil', color: 'teal', title: l.t[en() ? 1 : 0], href: '#arabic/' + l.id })])); }); return Promise.resolve(); }
    if (def.kind === 'mutn') return mutoon().then(function (m) {
      var t = m.texts.filter(function (x) { return x.id === def.text; })[0], card = el('section', 'j-card fl-card'), ol = el('ol', 'mt-lines');
      part.forEach(function (p) { var ln = t.sections[p[0]].lines[p[1]], li = el('li', 'mt-line'); li.style.cursor = 'default'; li.appendChild(el('span', 'mt-line__n', '')); var tt = el('span', 'mt-line__t'); tt.appendChild(el('span', '', ln[0])); tt.appendChild(el('span', '', ln[1])); li.appendChild(tt); ol.appendChild(li); });
      card.appendChild(ol);
      var go = el('a', 'j-btn j-btn--gray j-btn--sm', L('احفظها بالتكرار في مساعد الحفظ', 'Memorize with repeats in the Hifz assistant')); go.href = '/islam/hifz/#mutoon=' + def.text; card.appendChild(go);
      box.appendChild(card);
    });
    return Promise.resolve();
  }
  function drawCoursePick(v) {
    v.textContent = '';
    var c = courseState() || {}, sel = c.id || 'les-aq', per = c.per || 0, days = Array.isArray(c.days) && c.days.length === 7 ? c.days.slice() : [1, 1, 1, 1, 1, 1, 1];
    lessons().then(function () {
      var list = COURSES(), groups = [];
      list.forEach(function (x) { if (groups.indexOf(x.group) < 0) groups.push(x.group); });
      var perBox = el('div');
      function drawPer() {
        perBox.textContent = ''; var def = courseDef(sel); if (!def) return;
        if (def.per.indexOf(per) < 0) per = def.per[0];
        var s = el('section', 'j-section'); s.appendChild(el('h2', 'j-section-header', L('المقدار في اليوم', 'Amount per day')));
        var seg = el('div', 'j-seg j-seg--lg'); def.per.forEach(function (n) { var b = el('button', '', count(n, def.unit)); b.type = 'button'; b.value = String(n); b.setAttribute('aria-checked', String(n === per)); seg.appendChild(b); });
        s.appendChild(seg); perBox.appendChild(s);
        if (root.JawnaUI) JawnaUI.wire(s);
        seg.addEventListener('change', function (e) { per = Number(e.detail.value); });
        seg.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) per = Number(b.value); });
      }
      groups.forEach(function (g) {
        v.appendChild(section(g, list.filter(function (x) { return x.group === g; }).map(function (x) {
          return row({ title: x.t, check: x.id === sel, fn: function () { sel = x.id; v.querySelectorAll('.j-row[aria-selected]').forEach(function (r) { r.setAttribute('aria-selected', 'false'); }); this.setAttribute('aria-selected', 'true'); drawPer(); } });
        })));
      });
      v.appendChild(perBox); drawPer();
      var ds = el('section', 'j-section'); ds.appendChild(el('h2', 'j-section-header', L('أيام الدراسة', 'Study days')));
      var dbox = el('div', 'fl-days'), names = en() ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
      names.forEach(function (n, i) { var b = el('button', '', n); b.type = 'button'; b.setAttribute('aria-pressed', String(!!days[i])); b.addEventListener('click', function () { days[i] = days[i] ? 0 : 1; if (!days.some(Boolean)) days[i] = 1; b.setAttribute('aria-pressed', String(!!days[i])); }); dbox.appendChild(b); });
      ds.appendChild(dbox); ds.appendChild(el('p', 'j-section-footer', L('في الأيام الأخرى لا يُطلب منك جزء جديد.', 'No new part is due on the other days.'))); v.appendChild(ds);
      var save = btn('j-btn j-btn--primary j-btn--block', c.id ? L('حفظ', 'Save') : L('ابدأ الدورة', 'Start the course'), function () {
        var same = c.id === sel, n = { id: sel, per: per, days: days, pos: same ? (c.pos || 0) : 0, doneDay: same ? c.doneDay || 0 : 0, start: same ? c.start || dayNum() : dayNum(), paused: false };
        courseSave(n); homeRows(); toast(L('حُفظت الدورة', 'Course saved')); location.replace('#course');
      });
      v.appendChild(save);
      if (c.id) v.appendChild(btn('j-btn j-btn--ghost j-btn--block', L('إنهاء الدورة', 'End the course'), function () {
        var go = function () { try { localStorage.removeItem(CKEY); } catch (_) {} homeRows(); location.replace('#'); };
        if (root.JawnaUI) JawnaUI.confirm({ title: L('إنهاء الدورة؟', 'End the course?'), text: L('يُحذف تقدمك في هذه الدورة.', 'Your progress in this course is removed.'), ok: L('إنهاء', 'End'), destructive: true }).then(function (ok) { if (ok) go(); }); else go();
      }));
    });
  }

   
  var wordsFiles = {};
  function words(s) { if (!wordsFiles[s]) wordsFiles[s] = getJSON('/islam/words/data/' + pad(s) + '.json?v=2'  ).catch(function (e) { delete wordsFiles[s]; throw e; }); return wordsFiles[s]; }
  function audioNum(row, i) { var prev = 0, n = 0; for (var k = 0; k <= i; k++) { var w = row[k]; n = typeof w === 'string' ? prev + 1 : w[1]; if (n) prev = n; } return n; }
  var clip = null; function playClip(s, a, n) { if (!n) return; try { if (!clip) clip = new Audio(); clip.src = '/quran/wbw/' + pad(s) + '_' + pad(a) + '_' + pad(n) + '.mp3'; clip.play().catch(function () {}); } catch (_) {} }
  function surahName(s) { try { return root.JawnaQuranMeta ? JawnaQuranMeta.names[s - 1] : ''; } catch (_) { return ''; } }
  function drawCards(v) {
    v.textContent = '';
    dailySet().then(function (ds) {
      var left = ds.ids.length - (ds.done || []).length, all = M.deck.all(), n = Object.keys(all.cards).length;
      var top = el('div', 'j-card fl-card');
      top.appendChild(el('h3', '', left > 0 ? L('بطاقات اليوم: ', 'Today\'s cards: ') + ar(left) : L('أنهيت بطاقات اليوم', 'Today\'s cards are done')));
      top.appendChild(el('p', 'fl-sub', L('اقرأ الكلمة وتذكّر معناها، ثم اكشفه وقيّم نفسك. نعيد البطاقة إليك في الوقت المناسب حتى تثبت.', 'Recall each word\'s meaning, then reveal and rate it. Cards return until they stick.'  )));
      var acts = el('div', 'fl-actions');
      if (left > 0) { var go = el('a', 'j-btn j-btn--primary j-btn--md', L('ابدأ', 'Start')); go.href = '#cards/review'; acts.appendChild(go); }
      else if (M.deck.due().length) { acts.appendChild(btn('j-btn j-btn--gray j-btn--md', L('راجع المستحق الآن', 'Review what is due'), function () { var dd = M.deck.all(); dd.daily = null; M.deck.save(dd); drawCards(v); })); }
      top.appendChild(acts); v.appendChild(top);
      v.appendChild(section('', [
        row({ icon: 'doc', color: 'indigo', title: L('بطاقاتي', 'My cards'), value: ar(n), href: '#cards/mine' }),
        row({ icon: 'waveform', color: 'purple', title: L('أضف كلمات من «كلمة كلمة»', 'Add more words'), sub: L('اضغط مطوّلًا على أي كلمة', 'Hold a word in Word by word'  )  , href: '/islam/quran/?words=1'   })
      ]));
      v.appendChild(el('p', 'fl-note', en() ? 'Word gloss: Quranic Arabic Corpus (corpus.quran.com, GPL).' : 'المعاني من «التبيان في تفسير غريب القرآن» لابن الهائم (ت ٨١٥هـ) عبر الموسوعة القرآنية quranpedia.net.'));
    });
  }
  function drawReview(v) {
    v.textContent = '';
    dailySet().then(function (ds) {
      var queue = ds.ids.filter(function (id) { return (ds.done || []).indexOf(id) < 0; }), again = [], counts = [0, 0, 0];
      function next() {
        v.textContent = '';
        if (!queue.length && again.length) { queue = again; again = []; }
        if (!queue.length) {
          var c = el('div', 'j-card fl-card'); c.style.textAlign = 'center';
          c.appendChild(el('p', 'fl-score', L('أحسنت', 'Well done')));
          c.appendChild(el('p', 'fl-sub', L('تذكرت ', 'Remembered ') + ar(counts[2]) + L('، لست متأكدًا ', ', unsure ') + ar(counts[1]) + L('، نسيت ', ', forgot ') + ar(counts[0])));
          var back = el('a', 'j-btn j-btn--primary j-btn--md', L('تم', 'Done')); back.href = '#'; c.appendChild(back);
          v.appendChild(c); homeRows(); return;
        }
        var id = queue[0], card = M.deck.all().cards[id];
        if (!card) { queue.shift(); next(); return; }
        v.appendChild(el('p', 'fl-count', ar(ds.ids.length - queue.length - again.length + 1 > ds.ids.length ? ds.ids.length : ds.ids.length - queue.length + 1) + ' / ' + ar(ds.ids.length)));
        var f = el('div', 'j-card fl-flash'); v.appendChild(f);
        var grades = el('div', 'fl-grades'); grades.hidden = true;
        var reveal = btn('j-btn j-btn--primary j-btn--block', L('اكشف المعنى', 'Reveal the meaning'));
        if (card.k === 'u') {
          f.appendChild(el('p', 'fl-flash__mean', card.f));
        } else {
          var wEl = el('p', 'fl-flash__word', card.w); f.appendChild(wEl);
          var ref = el('p', 'fl-ref', (en() ? 'Surah ' : 'سورة ') + (surahName(card.s) || ar(card.s)) + (en() ? ', Ayah ' : '، الآية ') + ar(card.a)); f.appendChild(ref);
          var ay = el('p', 'fl-flash__ayah'); ay.dir = 'rtl'; ay.lang = 'ar'; f.appendChild(ay);  
          words(card.s).then(function (wd) {
            var r = wd.ayahs[card.a - 1] || []; ay.textContent = '';
            r.forEach(function (w, i) { var t = typeof w === 'string' ? w : w[0]; if (i === card.i) ay.appendChild(el('mark', '', t)); else ay.appendChild(doc.createTextNode(t)); ay.appendChild(doc.createTextNode(' ')); });
            var n = audioNum(r, card.i); if (n) { var p = btn('j-btn j-btn--gray j-btn--sm', icon('speaker') + L('استمع', 'Listen'), function () { playClip(card.s, card.a, n); }); p.style.justifySelf = 'center'; f.insertBefore(p, ay); }
          }, function () {});
        }
        reveal.addEventListener('click', function () {
          reveal.hidden = true; grades.hidden = false;
          var hr = el('hr'); hr.style.cssText = 'border:0;border-top:.5px solid var(--j-separator);width:100%;margin:4px 0'; f.appendChild(hr);
          if (card.k === 'u') f.appendChild(el('p', 'fl-flash__mean', card.b));
          else {
            var mean = en() ? card.g : card.m || card.g;
            f.appendChild(el('p', 'fl-flash__mean', mean));
            if (!en() && card.m && card.g) { var g = el('p', 'fl-flash__gloss', card.g); g.dir = 'ltr'; f.appendChild(g); }
          }
        });
        [[2, L('تذكرت', 'Remembered'), 'j-btn--secondary'], [1, L('لست متأكدًا', 'Unsure'), 'j-btn--gray'], [0, L('نسيت', 'Forgot'), 'j-btn--gray']].forEach(function (g) {
          grades.appendChild(btn('j-btn j-btn--md ' + g[2], g[1], function () {
            if (!M.deck.grade(id, g[0])) return;
            counts[g[0]]++;
            var dd = M.deck.all(); if (dd.daily && dd.daily.day === dayNum()) { dd.daily.done = dd.daily.done || []; if (dd.daily.done.indexOf(id) < 0 && g[0] > 0) dd.daily.done.push(id); M.deck.save(dd); }
            queue.shift(); if (g[0] === 0) again.push(id);
            if (g[0] === 0 && !queue.length && again.length === 1 && again[0] === id) {   }
            next();
          }));
        });
        v.appendChild(reveal); v.appendChild(grades);
      }
      next();
    });
  }
  function drawMine(v) {
    v.textContent = '';
    var d = M.deck.all(), ids = Object.keys(d.cards).sort(function (a, b) { return (d.cards[b].t0 || 0) - (d.cards[a].t0 || 0); });
    var acts = el('div', 'fl-actions');
    acts.appendChild(btn('j-btn j-btn--primary j-btn--md', icon('plus') + L('بطاقة جديدة', 'New card'), function () { editCard(null, function () { drawMine(v); }); }));
    acts.appendChild(btn('j-btn j-btn--gray j-btn--md', icon('upload') + L('تصدير', 'Export'), exportCards));
    acts.appendChild(btn('j-btn j-btn--gray j-btn--md', icon('download') + L('استيراد', 'Import'), function () { importCards(function () { drawMine(v); }); }));
    v.appendChild(acts);
    if (!ids.length) { var e = el('div', 'j-empty'); e.innerHTML = '<span class="j-empty__icon">' + icon('doc') + '</span>'; e.appendChild(el('p', 'j-empty__title', L('لا بطاقات بعد', 'No cards yet'))); e.appendChild(el('p', 'j-empty__text', L('ابدأ بطاقات اليوم، أو أضف بطاقة بنفسك.', 'Start today\'s cards, or add your own.'))); v.appendChild(e); return; }
    var t = dayNum();
    v.appendChild(section('', ids.slice(0, 300).map(function (id) {
      var c = d.cards[id], due = c.c ? c.c[3] - t : null;
      return row({ title: c.k === 'u' ? c.f : c.w, sub: c.k === 'u' ? c.b : (en() ? c.g : c.m || c.g), value: due == null ? L('جديدة', 'New') : due <= 0 ? L('اليوم', 'Today') : L(due === 1 ? 'غدًا' : due === 2 ? 'بعد يومين' : 'بعد ' + ar(due) + (due <= 10 ? ' أيام' : ' يومًا'), 'In ' + due + ' d')  , fn: function () {
        if (!root.JawnaUI) return;
        JawnaUI.confirm({ title: L('حذف البطاقة؟', 'Delete this card?'), text: c.k === 'u' ? c.f : c.w, ok: L('حذف', 'Delete'), destructive: true }).then(function (ok) { if (ok) { M.deck.remove(id); drawMine(v); } });
      } });
    }), ids.length > 300 ? L('تظهر أحدث ٣٠٠ بطاقة.', 'Showing the newest 300 cards.') : L('اضغط بطاقة لحذفها.', 'Tap a card to delete it.')));
  }
  function editCard(card, done) {
    if (!root.JawnaUI) return;
    var box = el('div'); box.innerHTML = '<section class="j-section"><ul class="j-list"><li><div class="j-row j-row--stack"><span class="j-row__body"><span class="j-row__title"></span><textarea rows="2" maxlength="200" style="width:100%;border:0;background:transparent;font:inherit;color:inherit;resize:vertical;margin-top:6px"></textarea></span></div></li><li><div class="j-row j-row--stack"><span class="j-row__body"><span class="j-row__title"></span><textarea rows="3" maxlength="600" style="width:100%;border:0;background:transparent;font:inherit;color:inherit;resize:vertical;margin-top:6px"></textarea></span></div></li></ul></section>';
    var t = box.querySelectorAll('.j-row__title'), ta = box.querySelectorAll('textarea');
    t[0].textContent = L('الوجه (السؤال)', 'Front (question)'); t[1].textContent = L('الظهر (الجواب)', 'Back (answer)');
    var save = btn('j-btn j-btn--primary j-btn--block', L('حفظ', 'Save')); box.appendChild(save);
    var sh = JawnaUI.sheet({ title: L('بطاقة جديدة', 'New card'), body: box, detents: ['fit'] });
    save.addEventListener('click', function () {
      var f = ta[0].value.trim(), b = ta[1].value.trim(); if (!f || !b) { toast(L('اكتب الوجهين', 'Fill in both sides'), 'warning'); return; }
      if (!M.deck.add({ id: 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), k: 'u', f: f, b: b })) return;
      sh.close(); toast(L('أُضيفت البطاقة', 'Card added')); if (done) done();
    });
  }
  function exportCards() {
    var d = M.deck.all(), out = [];
    Object.keys(d.cards).forEach(function (k) { var c = d.cards[k]; out.push(c.k === 'u' ? { front: c.f, back: c.b } : { front: c.w, back: en() ? c.g : c.m || c.g, ref: c.s + ':' + c.a + ':' + (c.i + 1) }); });
    var json = JSON.stringify({ app: 'al-mutawwa-cards', format: 1, cards: out }, null, 1), name = 'mutawwa-cards.json';
    try {
      var file = new File([json], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: name }).catch(function (e) { if (!e || e.name !== 'AbortError') toast(L('تعذّرت المشاركة', 'Could not share'), 'warning'); }); return; }
    } catch (_) {}
    try {
      var a = el('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = name; doc.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    } catch (_) { toast(L('تعذّر التصدير', 'Could not export'), 'warning'); }
  }
  function importCards(done) {
    var inp = el('input'); inp.type = 'file'; inp.accept = '.json,application/json,text/plain';
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      var r = new FileReader(); r.onload = function () {
        var n = 0, deck = M.deck.all(); try {
          var j = JSON.parse(r.result), list = Array.isArray(j) ? j : j && (j.cards || j.notes) || [];
          list.forEach(function (c) {
            var fr = Array.isArray(c) ? c[0] : c && (c.front || c.f || c.question || c.q), bk = Array.isArray(c) ? c[1] : c && (c.back || c.b || c.answer || c.a);
            if (typeof fr === 'string' && typeof bk === 'string' && fr.trim() && bk.trim() && n < 2000) { var id = 'u' + Date.now().toString(36) + (n++).toString(36);
              while (deck.cards[id]) id += 'x';
              deck.cards[id] = { id: id, k: 'u', f: fr.trim().slice(0, 200), b: bk.trim().slice(0, 600), c: null, t0: Date.now() }; }
          });
        } catch (_) {}
        if (n && !M.deck.save(deck)) return;
        toast(n ? L('استُوردت ', 'Imported ') + ar(n) + L(' بطاقة', ' cards') : L('لم نجد بطاقات في الملف', 'No cards found in the file'), n ? 'check-circle' : 'warning');
        if (done) done();
      }; r.onerror = function () { toast(L('تعذّر فتح الملف', 'Could not open file'), 'warning'); }; r.readAsText(f);
    });
    inp.click();
  }

   
  function choiceOrder(l) { var s = 0; for (var i = 0; i < l.id.length; i++) s = s * 31 + l.id.charCodeAt(i) | 0; var a = l.c.map(function (_, i) { return i; }); for (var k = a.length - 1; k > 0; k--) { s = (s * 1103515245 + 12345) | 0; var j = Math.abs(s) % (k + 1), t = a[k]; a[k] = a[j]; a[j] = t; } return a; }
  function quizFor(lesson) {
    var d = lessonsData; if (!d) return [lesson];
    var readIds = rj('jawna.today.read', []); if (!Array.isArray(readIds)) readIds = [];
    var pool = d.lessons.filter(function (l) { return l.id !== lesson.id && readIds.indexOf(l.id) >= 0; });
    if (pool.length < 2) pool = pool.concat(d.lessons.filter(function (l) { return l.id !== lesson.id && l.cat === lesson.cat && pool.indexOf(l) < 0; }));
    var seed = dayNum(), pick = [];
     
    var qa = rj('jawna.today.quiz', {}), skip = qa && typeof qa === 'object' && qa[lesson.id] != null;
    while (pick.length < (skip ? 3 : 2) && pool.length) { seed = (seed * 1103515245 + 12345) | 0; pick.push(pool.splice(Math.abs(seed) % pool.length, 1)[0]); }
    return skip && pick.length >= 2 ? pick : [lesson].concat(pick.slice(0, 2));
  }
  function runQuiz(list) {
    if (!root.JawnaUI) return;
    var box = el('div', 'fl-view'), sh = null, i = 0, wrong = [], right = 0;
    function show() {
      box.textContent = '';
      if (i >= list.length) {
        box.appendChild(el('p', 'fl-score', ar(right) + ' / ' + ar(list.length)));
        box.appendChild(el('p', 'fl-sub', right === list.length ? L('ما شاء الله، كل إجاباتك صحيحة.', 'All correct, ma sha Allah.') : L('راجع ما أخطأت فيه ثم أعده.', 'Review what you missed, then try again.')));
        var a = el('div', 'fl-actions');
        if (wrong.length) a.appendChild(btn('j-btn j-btn--primary j-btn--md', L('أعد الأسئلة الخاطئة', 'Retry the missed ones'), function () { list = wrong; wrong = []; right = 0; i = 0; show(); }));
        a.appendChild(btn('j-btn j-btn--gray j-btn--md', L('تم', 'Done'), function () { sh.close(); }));
        box.appendChild(a); return;
      }
      var l = list[i], q = el('div', 'fl-q');
      q.appendChild(el('p', 'fl-count', ar(i + 1) + ' / ' + ar(list.length)));
      q.appendChild(el('p', 'fl-q__q', l.q));
      var bs = [];
      choiceOrder(l).forEach(function (ci) {
        var b = btn('fl-choice', '', function () {
          bs.forEach(function (x) { x.disabled = true; if (x._ci === l.a) x.classList.add('ok'); });
          if (ci !== l.a) { b.classList.add('no'); wrong.push(l); } else right++;
          var why = el('p', 'fl-why', l.k + (l.e && l.e.ref ? ' (' + l.e.ref + ')' : l.e && l.e.n ? L(' (الحديث ', ' (hadith ') + ar(l.e.n) + ')' : ''));
          q.appendChild(why);
          q.appendChild(btn('j-btn j-btn--primary j-btn--block', i + 1 < list.length ? L('التالي', 'Next') : L('النتيجة', 'Result'), function () { i++; show(); }));
        });
        b.textContent = l.c[ci]; b._ci = ci; bs.push(b); q.appendChild(b);
      });
      box.appendChild(q);
    }
    show();
    sh = JawnaUI.sheet({ title: L('مراجعة سريعة', 'Quick review'), body: box, detents: ['fit'] });  
  }
  function afterLesson(frag, lesson) {
    var b = btn('j-btn j-btn--gray j-btn--md fl-quizbtn', L('راجع بثلاثة أسئلة', 'Review with 3 questions'), function () { if (lessonsData) runQuiz(quizFor(lesson)); else lessons().then(function () { runQuiz(quizFor(lesson)); }, function () { runQuiz([lesson]); }); });
    b.style.marginTop = '10px'; b.style.width = '100%';
    frag.appendChild(b);
  }

   
  function drawArabicList(v) {
    v.textContent = ''; var done = arDone(), nx = arNext();
    var top = el('div', 'j-card fl-card'); top.appendChild(el('h3', '', L('تعلّم قراءة القرآن', 'Learn to read the Quran')));
    top.appendChild(progress(done.length / AR_LESSONS.length, ar(done.length) + L(' من ', ' of ') + ar(AR_LESSONS.length), ''));
    if (nx) { var go = el('a', 'j-btn j-btn--primary j-btn--md', L('الدرس التالي: ', 'Next lesson: ') + nx.t[en() ? 1 : 0]); go.href = '#arabic/' + nx.id; top.appendChild(go); }
    v.appendChild(top);
    v.appendChild(section('', AR_LESSONS.map(function (l, i) { var d = done.indexOf(l.id) >= 0; return row({ cls: 'fl-step' + (d ? ' done' : ''), icon: 'pencil', color: d ? 'green' : 'teal', iconHTML: d ? icon('check') : '<b>' + ar(i + 1) + '</b>', title: l.t[en() ? 1 : 0], href: '#arabic/' + l.id }); }),
      L('أمثلة الكلمات بصوت قارئ من Quran.com، وأسماء الحروف بصوت الجهاز.', 'Example words use a Quran.com reciter; letter names use the device voice.')));
  }
  var VOWEL_MARK = { 'َ': 0, 'ُ': 1, 'ِ': 2 };
  function shuffle(a, seed) { a = a.slice(); for (var k = a.length - 1; k > 0; k--) { seed = (seed * 1103515245 + 12345) | 0; var j = Math.abs(seed) % (k + 1), t = a[k]; a[k] = a[j]; a[j] = t; } return a; }
  function makeQuestions(l, ex) {
    var seed = dayNum() + l.id.length, qs = [];
    function q(text, opts, ans) { var o = shuffle(opts, seed += 7); qs.push({ q: text, c: o, a: o.indexOf(ans) }); }
    if (l.x === 'letters') shuffle(LETTERS, seed).slice(0, 4).forEach(function (x) { var others = shuffle(LETTERS.filter(function (y) { return y !== x; }), seed += 3).slice(0, 2); q(L('ما اسم هذا الحرف؟', 'Which letter is this?') + ' «' + x[0] + '»', [x, others[0], others[1]].map(function (y) { return L(y[1], y[2]); }), L(x[1], x[2])); });
    if (l.x === 'forms') shuffle(NOJOIN, seed).slice(0, 3).forEach(function (n) { var j = shuffle(LETTERS.filter(function (y) { return NOJOIN.indexOf(y[0]) < 0; }), seed += 5).slice(0, 2); q(L('أي حرف لا يتصل بما بعده؟', 'Which letter does not join the next letter?'), [n, j[0][0], j[1][0]], n); });
    var list = l.ex && ex.ex[l.ex] || [];
    shuffle(list, seed).slice(0, 4).forEach(function (w) {
      var t = w[0], f = w[5], letters = baseLetters(t);
      if (l.q === 'vowel') q(L('ما حركة الحرف الأول في «' + t + '»؟', 'Which vowel is on the first letter of «' + t + '»?'), VOW.map(function (x) { return L(x[0], x[1]); }), L(VOW[f][0], VOW[f][1]));
      if (l.q === 'sukun' || l.q === 'shadda' || l.q === 'madd') {
        var right = letters[f], opts = [right]; letters.forEach(function (c) { if (opts.indexOf(c) < 0 && opts.length < 3) opts.push(c); });
        if (opts.length < 2) return;
        q(l.q === 'sukun' ? L('ما الحرف الساكن في «' + t + '»؟', 'Which letter has a sukun in «' + t + '»?') : l.q === 'shadda' ? L('ما الحرف المشدّد في «' + t + '»؟', 'Which letter has a shadda in «' + t + '»?') : L('ما حرف المد في «' + t + '»؟', 'Which letter is the long vowel in «' + t + '»?'), opts, right);
      }
      if (l.q === 'tanween') q(L('ما نوع التنوين في «' + t + '»؟', 'Which tanween is in «' + t + '»?'), TANW.map(function (x) { return L(x[0], x[1]); }), L(TANW[f][0], TANW[f][1]));
      if (l.q === 'lam') q(L('اللام في «' + t + '»:', 'The lam in «' + t + '» is:'), [L('قمرية (تُنطق)', 'Moon (pronounced)'), L('شمسية (لا تُنطق)', 'Sun (silent)')], f === 'qm' ? L('قمرية (تُنطق)', 'Moon (pronounced)') : L('شمسية (لا تُنطق)', 'Sun (silent)'));
    });
    return qs;
  }
  function drawArabic(v, id) {
    v.textContent = '';
    var idx = -1; AR_LESSONS.forEach(function (x, i) { if (x.id === id) idx = i; }); if (idx < 0) { location.replace('#arabic'); return; }
    var l = AR_LESSONS[idx], E = en() ? 1 : 0;
    var card = el('section', 'j-card fl-card'); card.appendChild(el('h3', '', L(l.t[0], l.t[1])));
     
    var keepAr = function (n) { n.setAttribute('lang', 'ar'); n.setAttribute('translate', 'no'); n.setAttribute('data-no-i18n', ''); n.setAttribute('data-keep-digits', ''); return n; };
    if (E) card.setAttribute('data-no-i18n', '');
    var body = el('div', 'fl-body'); l.b.forEach(function (p) { body.appendChild(el('p', '', L(p[0], p[1]))); }); card.appendChild(body);
    v.appendChild(card);
    var holder = el('div', 'fl-view'); holder.style.paddingBottom = '0'; if (E) holder.setAttribute('data-no-i18n', ''); v.appendChild(holder);
    examples().then(function (ex) {
      if (l.x === 'letters') {
        var g = el('div', 'fl-letters'), canSay = false;
        LETTERS.forEach(function (x) { var b = btn('fl-letter', '', function () { if (canSay) SAY.speak(x[1], { lang: 'ar', rate: 0.8 }); }); b.appendChild(keepAr(el('b', '', x[0]))); b.appendChild(el('small', '', L(x[1], x[2]))); b.setAttribute('aria-label', x[1]); g.appendChild(b); });
        holder.appendChild(g);
        if (SAY) SAY.ready('ar').then(function (ok) { canSay = ok; if (!ok) g.querySelectorAll('.fl-letter').forEach(function (b) { b.style.cursor = 'default'; }); });
      }
      if (l.x === 'forms') {
        var tb = el('table', 'fl-forms'), hd = el('tr'); [L('الحرف', 'Letter'), L('أول', 'Start'), L('وسط', 'Middle'), L('آخر', 'End')].forEach(function (h) { hd.appendChild(el('th', '', h)); }); tb.appendChild(hd);
        ['ب', 'ج', 'س', 'ع', 'ه', 'م', 'ك', 'د'].forEach(function (c) { var tr = el('tr'), Z = '‍', join = NOJOIN.indexOf(c) < 0; [c, c + (join ? Z : ''), Z + c + (join ? Z : ''), Z + c].forEach(function (x) { tr.appendChild(keepAr(el('td', '', x))); }); tb.appendChild(tr); });
        var wrap = el('div', 'j-card'); wrap.appendChild(tb); holder.appendChild(wrap);
      }
      var list = l.ex ? ex.ex[l.ex] || [] : l.read === 'ikhlas' ? [].concat.apply([], ex.ikhlas) : l.read === 'fatiha' ? [].concat.apply([], ex.fatiha) : [];
      if (list.length) {
        var wbox = el('div', 'fl-words'); var all = [];
        list.forEach(function (w) { var b = btn('fl-word', '', function () { wbox.querySelectorAll('.on').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); playClip(w[1], w[2], w[4]); }); b.appendChild(doc.createTextNode(w[0])); b.insertAdjacentHTML('beforeend', icon('speaker')); all.push([b, w]); wbox.appendChild(b); });
        var wc = el('div', 'j-card fl-card'); wc.appendChild(wbox);
        if (l.read) {
          wc.appendChild(btn('j-btn j-btn--gray j-btn--md', icon('play') + L('استمع إلى الكل', 'Play all'), function () {
            var k = 0; if (!clip) clip = new Audio();
            function step() { if (k >= all.length) { all.forEach(function (x) { x[0].classList.remove('on'); }); clip.onended = null; return; } var it = all[k++]; all.forEach(function (x) { x[0].classList.toggle('on', x === it); }); clip.onended = function () { setTimeout(step, 250); }; clip.src = '/quran/wbw/' + pad(it[1][1]) + '_' + pad(it[1][2]) + '_' + pad(it[1][4]) + '.mp3'; clip.play().catch(function () {}); }
            step();
          }));
        }
        holder.appendChild(wc);
      }
      var qs = makeQuestions(l, ex);
      if (qs.length) {
        holder.appendChild(el('h2', 'j-section-header', L('تمرين', 'Exercise')));
        var qi = 0, score = 0, qbox = el('div', 'j-card fl-card'); holder.appendChild(qbox);
        var showQ = function () {
          qbox.textContent = '';
          if (qi >= qs.length) { arMark(l.id); qbox.appendChild(el('p', 'fl-score', ar(score) + ' / ' + ar(qs.length))); finish(); return; }
          var x = qs[qi], bs = []; qbox.appendChild(el('p', 'fl-q__q', x.q));
          x.c.forEach(function (c, ci) { var b = btn('fl-choice', '', function () { bs.forEach(function (y, yi) { y.disabled = true; if (yi === x.a) y.classList.add('ok'); }); if (ci !== x.a) b.classList.add('no'); else score++; qbox.appendChild(btn('j-btn j-btn--primary j-btn--block', L('التالي', 'Next'), function () { qi++; showQ(); })); }); b.textContent = c; bs.push(b); qbox.appendChild(b); });
        };
        showQ();
      } else finish(true);
      function finish(noQuiz) {
        var a = el('div', 'fl-actions');
        if (noQuiz) a.appendChild(btn('j-btn j-btn--secondary j-btn--md', icon('check') + L('أتممت الدرس', 'Lesson done'), function () { arMark(l.id); toast(L('بارك الله فيك', 'Well done')); drawArabic(v, id); }));
        var nx = AR_LESSONS[idx + 1];
        if (nx) { var go = el('a', 'j-btn j-btn--primary j-btn--md', L('الدرس التالي', 'Next lesson')); go.href = '#arabic/' + nx.id; go.addEventListener('click', function (e) { e.preventDefault(); location.replace('#arabic/' + nx.id); }); a.appendChild(go); }
        else { var cg = el('a', 'j-btn j-btn--primary j-btn--md', L('بطاقات المعاني', 'Meaning cards')); cg.href = '#cards'; a.appendChild(cg); }
        holder.appendChild(a); homeRows();
      }
    }, function () { holder.appendChild(el('p', 'fl-note', L('تعذر التحميل. تحقق من الاتصال.', 'Could not load. Check the connection.'))); });
  }

   
  var ROUTES = /^(course|course\/pick|cards|cards\/review|cards\/mine|arabic|arabic\/a\d+|path)$/;
  function owns(h) { return ROUTES.test(h); }
  function title(h) {
    if (/^course\/pick/.test(h)) return L('اختر دورة', 'Choose a course');
    if (/^course/.test(h)) return L('دورتي اليومية', 'My daily course');
    if (h === 'cards/mine') return L('بطاقاتي', 'My cards');
    if (/^cards/.test(h)) return L('بطاقات المعاني', 'Meaning cards');
    if (/^arabic\//.test(h)) return L('درس', 'Lesson');
    if (/^arabic/.test(h)) return L('تعلّم القراءة', 'Learn to read');
    return L('طريق المبتدئ', 'Beginner path');
  }
  function parent(h) { return /^course\/pick/.test(h) ? (courseState() ? 'course' : '') : /^cards\//.test(h) ? 'cards' : /^arabic\//.test(h) ? 'arabic' : ''; }
  function draw(h) {
    mountHome(); var v = $('learn-view'); if (!v) return; v.textContent = '';
    if (SAY) SAY.stop(true);
    if (h === 'course') drawCourse(v); else if (h === 'course/pick') drawCoursePick(v);
    else if (h === 'cards') drawCards(v); else if (h === 'cards/review') drawReview(v); else if (h === 'cards/mine') drawMine(v);
    else if (h === 'arabic') drawArabicList(v); else if (/^arabic\//.test(h)) drawArabic(v, h.split('/')[1]);
    else drawPath(v);
  }
  root.FawzLearn = {
    owns: owns, title: title, draw: draw, parent: parent, afterLesson: afterLesson,
    lessons: function (d, hooks) { lessonsData = d; if (hooks) T = hooks; var w = lessonsWait; lessonsWait = []; w.forEach(function (f) { f(d); }); homeRows(); },
    lessonsIdx: function (ix, hooks, lf) { lessonsIdx = ix; if (hooks) T = hooks; loadFull = lf; homeRows(); },
    home: function () { mountHome(); homeRows(); }
  };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', mountHome); else mountHome();
  root.addEventListener('jawna:i18n-ready', function () { var h = location.hash.replace(/^#/, ''); if (ROUTES.test(h) && $('learn-view')) draw(h); });
})(window);
