 
 
 
 
 
 
(function (root) {
  'use strict';
  var d = root.document, S = root.JawnaSettings;
  if (!d || !S || root.__jawnaOnboard) return;
  root.__jawnaOnboard = true;
  var KEY = 'jawna.onboard';
  function sget(k) { try { return root.localStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { root.localStorage.setItem(k, v); } catch (e) {} }
  var step = sget(KEY);
  if (step !== 'lang' && step !== 'quran' && step !== 'qlater') return;  

  var FALLBACK = [
    { code: 'ar', native: 'العربية', en: 'Arabic', flag: '🇦🇪', dir: 'rtl' },
    { code: 'en', native: 'English', en: 'English', flag: '🇺🇸', dir: 'ltr' }
  ];
   
  var W = {
    ar: { pick: 'اختر لغتك', sug: 'لغة جهازك', all: 'كل اللغات', find: 'ابحث', none: 'لا توجد لغة بهذا الاسم', go: 'متابعة',
      qh: 'كيف تحب قراءة القرآن؟', qs: 'تقدر تغيّرها بعدين من إعدادات المصحف', b1: 'صفحة المصحف', b1s: 'كل شاشة صفحة كاملة، مثل المصحف المطبوع',
      loc: 'نحدد موقعك لمواقيت الصلاة', rec: 'موصى به', b2: 'خط كبير', b2s: 'آيات بخط كبير مريح، تكبّره وتصغّره', start: 'ابدأ' },
    en: { pick: 'Choose your language', sug: 'Your phone’s language', all: 'All languages', find: 'Search your language', none: 'No language with that name', go: 'Continue',
      qh: 'How do you like to read the Quran?', qs: 'You can change this later in the Quran settings', b1: 'Mushaf page', b1s: 'One full page per screen, like the printed mushaf',
      loc: 'Finding your location for prayer times', rec: 'Recommended', b2: 'Large text', b2s: 'Verses in big, easy text you can resize', start: 'Start' }
  };
  function words(code) { return W[code] || W.en; }

  var css = ".jo{position:fixed;inset:0;z-index:2147483647;isolation:isolate;display:flex;flex-direction:column;background:var(--j-bg,#F2F2F7);color:var(--j-label,#000);font-family:var(--j-font,-apple-system,BlinkMacSystemFont,\"SF Arabic\",\"Segoe UI\",Tahoma,sans-serif);-webkit-text-size-adjust:100%;padding:env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left);transition:opacity .28s ease}.jo.out{opacity:0;pointer-events:none}html.jo-on body>*:not(.jo){visibility:hidden!important}@media (prefers-color-scheme:dark){html:not([data-theme=light]) .jo{background:#000;color:#fff}}html[data-theme=dark] .jo{background:#000;color:#fff}.jo-head{flex:none;text-align:center;padding:28px 20px 10px}.jo-star{display:block;width:46px;height:46px;margin:0 auto 10px;color:var(--j-gold,#A8771C)}.jo-h{margin:0;font-size:26px;line-height:1.25;font-weight:700;letter-spacing:-.2px}.jo-h2{margin:4px 0 0;font-size:19px;line-height:1.3;font-weight:600;color:var(--j-label-2,#6C6C70)}.jo-sub{margin:8px 0 0;font-size:14px;line-height:1.4;color:var(--j-label-2,#6C6C70)}.jo-find{flex:none;margin:6px 16px 4px;position:relative}.jo-find input{box-sizing:border-box;width:100%;height:44px;border:0;border-radius:12px;padding:0 42px;font:inherit;font-size:17px;background:var(--j-fill-3,rgba(118,118,128,.12));color:inherit;outline:none;-webkit-appearance:none;appearance:none}.jo-find svg{position:absolute;top:12px;inset-inline-start:13px;width:20px;height:20px;color:var(--j-label-3,#8E8E93);pointer-events:none}.jo-list{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;padding:4px 16px 16px}.jo-cap{margin:14px 6px 6px;font-size:13px;font-weight:600;color:var(--j-label-2,#6C6C70)}.jo-group{background:var(--j-surface,#fff);border-radius:14px;overflow:hidden}@media (prefers-color-scheme:dark){html:not([data-theme=light]) .jo-group,html:not([data-theme=light]) .jo-card{background:#1C1C1E}}html[data-theme=dark] .jo-group,html[data-theme=dark] .jo-card{background:#1C1C1E}.jo-row{display:flex;align-items:center;gap:14px;width:100%;min-height:62px;box-sizing:border-box;padding:9px 16px;border:0;background:none;color:inherit;font:inherit;text-align:start;cursor:pointer;position:relative;-webkit-tap-highlight-color:transparent}.jo-row+.jo-row::before{content:\"\";position:absolute;top:0;inset-inline-start:62px;inset-inline-end:0;height:.5px;background:var(--j-separator,rgba(60,60,67,.24))}.jo-row:active{background:var(--j-fill-3,rgba(118,118,128,.12))}.jo-flag{flex:none;width:32px;font-size:28px;line-height:1;text-align:center;font-family:\"Apple Color Emoji\",\"Segoe UI Emoji\",\"Noto Color Emoji\",sans-serif}.jo-names{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}[dir=rtl] .jo-names>*{text-align:right}[dir=ltr] .jo-names>*{text-align:left}.jo-native{font-size:19px;font-weight:600;line-height:1.3}.jo-en{font-size:13px;line-height:1.3;color:var(--j-label-2,#6C6C70)}.jo-check{flex:none;width:24px;height:24px;border-radius:50%;box-sizing:border-box;border:2px solid var(--j-separator,rgba(60,60,67,.3));display:flex;align-items:center;justify-content:center}.jo-row[aria-checked=true] .jo-check{border-color:var(--j-tint,#0E7D57);background:var(--j-tint,#0E7D57)}.jo-row[aria-checked=true] .jo-check::after{content:\"\";width:6px;height:11px;border:solid #fff;border-width:0 2.5px 2.5px 0;transform:translateY(-1px) rotate(45deg)}.jo-none{padding:28px 10px;text-align:center;color:var(--j-label-2,#6C6C70);font-size:15px}.jo-foot{flex:none;padding:10px 16px calc(14px + env(safe-area-inset-bottom));background:var(--j-bg,#F2F2F7)}@media (prefers-color-scheme:dark){html:not([data-theme=light]) .jo-foot{background:#000}}html[data-theme=dark] .jo-foot{background:#000}.jo-btn{display:block;width:100%;height:52px;border:0;border-radius:14px;background:var(--j-tint,#0E7D57);color:var(--j-on-tint,#fff);font:inherit;font-size:18px;font-weight:600;cursor:pointer}.jo-btn:active{transform:scale(.98)}.jo-btn[disabled]{opacity:.45}.jo-cards{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:14px;padding:8px 16px 16px}.jo-card{display:flex;align-items:center;gap:14px;width:100%;box-sizing:border-box;padding:12px;border:2px solid transparent;border-radius:18px;background:var(--j-surface,#fff);color:inherit;font:inherit;text-align:start;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:border-color .2s,transform .2s}.jo-card:active{transform:scale(.985)}.jo-card[aria-checked=true]{border-color:var(--j-tint,#0E7D57)}.jo-pic{flex:none;width:112px;height:168px;border-radius:10px;overflow:hidden;background:#FBF6EA;box-shadow:0 0 0 1px rgba(168,119,28,.35) inset}.jo-pic img{display:block;width:100%;height:100%;object-fit:cover;object-position:top center}.jo-ct{flex:1;min-width:0}.jo-ct b{display:block;font-size:20px;line-height:1.3}.jo-ct span{display:block;margin-top:4px;font-size:14px;line-height:1.4;color:var(--j-label-2,#6C6C70)}.jo-card .jo-check{align-self:flex-start;margin-top:2px}.jo-card[aria-checked=true] .jo-check{border-color:var(--j-tint,#0E7D57);background:var(--j-tint,#0E7D57)}.jo-card[aria-checked=true] .jo-check::after{content:\"\";width:6px;height:11px;border:solid #fff;border-width:0 2.5px 2.5px 0;transform:translateY(-1px) rotate(45deg)}@media (min-width:700px){.jo-head,.jo-find,.jo-list,.jo-cards,.jo-foot{width:100%;max-width:560px;margin-left:auto;margin-right:auto;box-sizing:border-box}.jo-find{padding:0 16px}}html .jo.jo-q{background:var(--paper);color:var(--ink);--j-label-2:var(--muted);--j-label-3:var(--muted);--j-separator:var(--line);--j-tint:var(--accent);--j-on-tint:var(--on-accent,#fff);--j-gold:var(--accent);--j-fill-3:color-mix(in srgb,var(--ink) 8%,transparent)}html .jo.jo-q .jo-group,html .jo.jo-q .jo-card{background:var(--card)}html .jo.jo-q .jo-foot{background:var(--paper)}.jo-head--s{padding:22px 20px 2px}.jo-cards--s{gap:8px}.jo-cards--s .jo-cap{margin:8px 6px 0}.jo-looks{display:flex;flex-direction:column;gap:8px}.jo-card.jo-look{padding:6px 6px;border-radius:14px}.jo-tb{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);width:100%;min-height:46px;align-items:center}.jo-tbi{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:0}.jo-tba{display:block;width:24px;height:24px;object-fit:contain}.jo-tb[data-l=icons] .jo-tba{width:30px;height:30px}.jo-sal{display:grid;place-items:center;font-family:Amiri,\"Noto Naskh Arabic\",\"Geeza Pro\",serif;line-height:1;color:var(--j-gold,#A8771C)}.jo-tb .jo-sal{width:24px;height:24px;font-size:18px}.jo-tb[data-l=icons] .jo-sal{width:30px;height:30px;font-size:22px}.jo-tbl{max-width:100%;font-size:9px;font-weight:600;line-height:1.2;white-space:nowrap;overflow:hidden;color:var(--j-label-2,#6C6C70)}.jo-tb[data-l=words] .jo-tbl{font-size:11px;font-weight:700;color:inherit}.jo-starts{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}.jo-card.jo-st{flex-direction:column;justify-content:center;gap:4px;padding:8px 2px;border-radius:14px;min-height:78px;text-align:center}.jo-sta{display:block;width:34px;height:34px;object-fit:contain}.jo-st .jo-sal{width:34px;height:34px;font-size:26px}.jo-stl{display:block;max-width:100%;font-size:12px;font-weight:600;line-height:1.2;white-space:nowrap;overflow:hidden}";

    function joLook(el) { if (d.documentElement.hasAttribute('data-own-theme') && root.getComputedStyle(d.documentElement).getPropertyValue('--paper')) el.classList.add('jo-q'); }
  var STAR = '<svg class="jo-star" viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">' +
    '<path d="M24 3l5.6 7.9 9.3-2.8-2.8 9.3L45 24l-7.9 5.6 2.8 9.3-9.3-2.8L24 45l-5.6-7.9-9.3 2.8 2.8-9.3L3 24l7.9-5.6-2.8-9.3 9.3 2.8z"/>' +
    '<circle cx="24" cy="24" r="9"/><circle cx="24" cy="24" r="4.2" fill="currentColor" stroke="none"/></g></svg>';
  var LOOK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fold(s) { return String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ًͯ-ٰٟ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي'); }
  function deviceCodes() {
    var n = root.navigator || {}, l = (n.languages && n.languages.length ? n.languages : [n.language || '']);
    return Array.prototype.map.call(l, function (x) { return String(x || '').toLowerCase().split(/[-_]/)[0]; }).filter(Boolean);
  }

  var box = null, style = null;
  function mount() {
    if (box) return box;
    style = d.createElement('style'); style.textContent = css +   '.jo.jo-bands .jo-find,.jo.jo-bands .jo-cap,.jo.jo-bands .jo-foot{display:none!important}.jo.jo-bands .jo-list{padding:0!important;margin:0!important;max-width:none!important;width:100%!important;flex:1 1 auto;overflow:auto}.jo.jo-bands .jo-group{margin:0!important;padding:0!important;border-radius:0!important;background:none!important;box-shadow:none!important}' +
    '.jo.jo-bands .jo-row{min-height:max(118px,19vh);padding:0 28px;gap:22px;border-radius:0;color:#fff;background:var(--bc)}.jo.jo-bands .jo-row::before,.jo.jo-bands .jo-row::after{display:none!important}.jo.jo-bands .jo-row[aria-checked=true]{box-shadow:inset 0 0 0 4px rgba(255,255,255,.75)}' +
    '.jo.jo-bands .jo-flag{font-size:58px;line-height:1;width:auto}.jo.jo-bands .jo-native{font-size:34px;font-weight:800;color:#fff}.jo.jo-bands .jo-en{color:rgba(255,255,255,.82);font-size:15px}.jo.jo-bands .jo-check{display:none!important}' +
    '.jo.jo-bands .jo-row:nth-child(8n+1){--bc:#1F8A55}.jo.jo-bands .jo-row:nth-child(8n+2){--bc:#2F6FD6}.jo.jo-bands .jo-row:nth-child(8n+3){--bc:#D9822B}.jo.jo-bands .jo-row:nth-child(8n+4){--bc:#8A3FD1}.jo.jo-bands .jo-row:nth-child(8n+5){--bc:#C7383F}.jo.jo-bands .jo-row:nth-child(8n+6){--bc:#138A8A}.jo.jo-bands .jo-row:nth-child(8n+7){--bc:#B8862B}.jo.jo-bands .jo-row:nth-child(8n+8){--bc:#4B55C9}' +
    '.jo.jo-bands .jo-row.jo-soon{min-height:76px;opacity:.78}.jo.jo-bands .jo-soon .jo-flag{font-size:36px}.jo.jo-bands .jo-soon .jo-native{font-size:22px}.jo-soonb{margin-inline-start:auto;flex:0 0 auto;padding:5px 10px;border-radius:999px;background:rgba(0,0,0,.28);color:#fff;font-size:13px;font-weight:700;white-space:nowrap}' +
    '.jo-soonmsg{position:fixed;left:50%;bottom:calc(28px + env(safe-area-inset-bottom));transform:translate(-50%,20px);opacity:0;pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:2px;padding:12px 22px;border-radius:16px;background:rgba(20,20,20,.92);color:#fff;font-size:15px;text-align:center;transition:.25s;z-index:5}.jo-soonmsg.show{opacity:1;transform:translate(-50%,0)}.jo-soonmsg b{font-size:17px}' +
    '.jo-locw{flex:1;display:grid;place-items:center;text-align:center;padding:24px;font-size:20px;font-weight:700}'; (d.head || d.documentElement).appendChild(style);
    box = d.createElement('div'); box.className = 'jo'; joLook(box);   box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('data-no-i18n', ''); box.setAttribute('dir', d.documentElement.getAttribute('dir') === 'ltr' ? 'ltr' : 'rtl');
    d.body.appendChild(box);
    d.documentElement.style.overflow = 'hidden'; d.documentElement.classList.add('jo-on');
    return box;
  }
  function close() {
    sset(KEY, 'done');
    if (!box) return;
    d.documentElement.classList.remove('jo-on'); box.classList.add('out'); d.documentElement.style.overflow = '';
    setTimeout(function () { if (box && box.parentNode) box.parentNode.removeChild(box); if (style && style.parentNode) style.parentNode.removeChild(style); box = null; }, 320);
  }

   
  function langStep(list) {
    var cur = S.get('ui.lang'), dev = deviceCodes(), pick = cur;
    var known = {}; list.forEach(function (l) { known[l.code] = l; });
    var sug = [];  
    if (sug.length && !known[pick]) pick = sug[0].code;
    var b = mount(); b.classList.add('jo-bands');
    var wa = words('ar'), we = words('en');
    b.innerHTML = '<div class="jo-head">' + STAR + '<h1 class="jo-h" dir="rtl" lang="ar">' + wa.pick + '</h1><p class="jo-h2" dir="ltr" lang="en">' + we.pick + '</p></div>' +
      '<label class="jo-find">' + LOOK + '<input type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="' + esc('Search · ' + wa.find) + '" aria-label="' + esc(we.find) + '"></label>' +
      '<div class="jo-list" role="radiogroup"></div><div class="jo-foot"><button type="button" class="jo-btn"></button></div>';
    var listEl = b.querySelector('.jo-list'), input = b.querySelector('input'), btn = b.querySelector('.jo-btn');
    function row(l) {
      return '<button type="button" class="jo-row' + (l.soon ? ' jo-soon' : '') + '" role="radio" data-code="' + esc(l.code) + '"' + (l.soon ? ' data-soon="1" aria-disabled="true"' : '') + ' aria-checked="' + (!l.soon && l.code === pick) + '">' +
        '<span class="jo-flag" aria-hidden="true">' + esc(l.flag || '') + '</span>' +
        '<span class="jo-names"><span class="jo-native" dir="' + esc(l.dir || 'auto') + '" lang="' + esc(l.code) + '">' + esc(l.native) + '</span>' +
        (l.en && l.en !== l.native ? '<span class="jo-en" dir="ltr">' + esc(l.en) + '</span>' : '') + '</span>' + (l.soon ? '<span class="jo-soonb"><span dir="rtl" lang="ar">قريبًا</span> · <span dir="ltr" lang="en">Soon</span></span>' : '') + '<span class="jo-check" aria-hidden="true"></span></button>';
    }
    function soonNote(r) {  
      var n = b.querySelector('.jo-soonmsg'); if (!n) { n = d.createElement('div'); n.className = 'jo-soonmsg'; n.setAttribute('role', 'status'); b.appendChild(n); }
      var nm = r.querySelector('.jo-native'); n.innerHTML = '<b>' + (nm ? nm.innerHTML : '') + '</b><span dir="rtl" lang="ar">قريبًا إن شاء الله</span><span dir="ltr" lang="en">Coming soon</span>';
      n.classList.remove('show'); void n.offsetWidth; n.classList.add('show'); clearTimeout(soonNote.t); soonNote.t = setTimeout(function () { n.classList.remove('show'); }, 2200);
    }
    function label() { var w = words(pick); btn.textContent = w.go; btn.setAttribute('lang', pick); btn.dir = (known[pick] && known[pick].dir) || 'auto'; }
    function draw() {
      var q = fold(input.value.trim()), html = '';
      if (q) {
        var hits = list.filter(function (l) { return fold(l.native).indexOf(q) >= 0 || fold(l.en).indexOf(q) >= 0 || l.code === q; });
        html = hits.length ? '<div class="jo-group">' + hits.map(row).join('') + '</div>' : '<div class="jo-none">' + esc(we.none) + '<br><span dir="rtl">' + esc(wa.none) + '</span></div>';
      } else {
        var rest = list.filter(function (l) { return sug.indexOf(l) < 0; });
        if (sug.length) html += '<div class="jo-cap">' + esc(we.sug) + ' · <span dir="rtl">' + esc(wa.sug) + '</span></div><div class="jo-group">' + sug.map(row).join('') + '</div>';
        if (rest.length) html += '<div class="jo-cap">' + esc(we.all) + ' · <span dir="rtl">' + esc(wa.all) + '</span></div><div class="jo-group">' + rest.map(row).join('') + '</div>';
      }
      listEl.innerHTML = html;
    }
    listEl.addEventListener('click', function (e) {
      var r = e.target.closest && e.target.closest('.jo-row'); if (!r) return;
      if (r.getAttribute('data-soon')) { soonNote(r); return; }  
      pick = r.getAttribute('data-code');
      listEl.querySelectorAll('.jo-row').forEach(function (x) { x.setAttribute('aria-checked', String(x.getAttribute('data-code') === pick)); });
      label();
      if (d.activeElement === input) input.blur();
      btn.click();  
    });
    input.addEventListener('input', draw);
    btn.addEventListener('click', function () {
      if (!pick) return;
      sset(KEY, 'quran');
      if (pick === S.get('ui.lang')) { locStep(); return; }  
       
       
      try { if (pick === 'en' && !S.get('content.tr')) { S.set('content.tr', 'en'); sset('jawna.content.tr.auto', '1'); } } catch (e) {}
      btn.disabled = true;
      S.set('ui.lang', pick);  
    });
    draw(); label();
  }

  

  function finish(pick) {
    var T = root.JawnaTabs;
    if (pick && T && T.catalog && T.catalog[pick]) { var st = T.get(); if (st.start !== pick) { if (st.list.indexOf(pick) < 0) st.list.unshift(pick); st.start = pick; T.save(st); } }
    close();
    sset('jawna.tabs.seen', '0');  
    var dest = pick && pick !== 'quran' && T && T.catalog[pick] ? T.catalog[pick][0] : '/islam/home/';  
    try { var u = new URL(dest, root.location.href); if (u.pathname !== root.location.pathname || u.hash !== root.location.hash) root.location.replace(dest); } catch (e) {}
  }
  var TW = { ar: { h: 'شريط التبويب', style: 'الشكل', both: 'أيقونات وكلمات', icons: 'أيقونات فقط', words: 'كلمات فقط', open: 'يفتح التطبيق على', start: 'ابدأ' },
    en: { h: 'Tab bar', style: 'Style', both: 'Icons + words', icons: 'Icons only', words: 'Words only', open: 'App opens on', start: 'Start' } };
  function tabsStep() {
    var T = root.JawnaTabs, code = S.get('ui.lang'), ar = code === 'ar', w = ar ? TW.ar : TW.en, C = T.catalog;
    var list = T.get().list.slice(0, 6), look = sget('jawna.tabs.look') && T.look ? T.look() : 'both',   MAIN = ['quran', 'prayer', 'adhkar', 'hadith', 'tasbih'];
    var start = T.get().start; if (MAIN.indexOf(start) < 0) start = 'quran';
    if (T.setLook) T.setLook(look);
    var b = mount();
    b.setAttribute('dir', ar ? 'rtl' : 'ltr'); b.setAttribute('lang', code);
    function name(id) { return C[id] ? C[id][ar ? 3 : 4] : id; }
    var TAV = {"qibla":"f3c246361bf0","quran":"fbaf014c9b01","calendar":"8fbfa9fa5e12","tasbih":"fb8c45ec78ff","adhkar":"83cd09038ac3","hajj":"4a61fbe2790d","alarm":"0cba95c2ba4d","prayer":"f2e1395a0110","zakat":"7277705703ef","reminders":"f384b48db042","tasmee":"17da3180e805","books":"c42a08179799","today":"93164cd127c1","tools":"e7dd8c3f40bb","settings":"fb2616b01cff","inspire":"0590dc3c0c84"};
    function art(id, cls) {
      if (id === 'hadith') return '<span class="' + cls + ' jo-sal" aria-hidden="true">ﷺ</span>';
      var a = id === 'hifz' || id === 'words' ? 'quran' : id === 'mosques' ? 'prayer' : id;
      return '<img class="' + cls + '" alt="" aria-hidden="true" decoding="async" src="/islam/ui/tab-art/' + a + '-v1.webp?v=' + (TAV[a] || '1') + '">';  
    }
    function bar(v) { return '<span class="jo-tb" data-l="' + v + '">' + list.map(function (id) { return '<span class="jo-tbi">' + (v !== 'words' ? art(id, 'jo-tba') : '') + (v !== 'icons' ? '<span class="jo-tbl">' + esc(name(id)) + '</span>' : '') + '</span>'; }).join('') + '</span>'; }
    b.innerHTML = '<div class="jo-head jo-head--s"><h1 class="jo-h">' + esc(w.h) + '</h1></div><div class="jo-cards jo-cards--s">' +
      '<p class="jo-cap" id="jo-c1">' + esc(w.style) + '</p><div class="jo-looks" role="radiogroup" aria-labelledby="jo-c1">' +
      ['both', 'icons', 'words'].map(function (v) { return '<button type="button" class="jo-card jo-look" role="radio" data-v="' + v + '" aria-checked="' + (v === look) + '" aria-label="' + esc(w[v]) + '">' + bar(v) + '</button>'; }).join('') + '</div>' +
      '<p class="jo-cap" id="jo-c2">' + esc(w.open) + '</p><div class="jo-starts" role="radiogroup" aria-labelledby="jo-c2">' +
      MAIN.map(function (id) { return '<button type="button" class="jo-card jo-st" role="radio" data-v="' + id + '" aria-checked="' + (id === start) + '">' + art(id, 'jo-sta') + '<span class="jo-stl">' + esc(name(id)) + '</span></button>'; }).join('') + '</div>' +
      '</div><div class="jo-foot"><button type="button" class="jo-btn">' + esc(w.start) + '</button></div>';
    function pickIn(sel, e) { var c = e.target.closest && e.target.closest(sel); if (!c) return null; b.querySelectorAll(sel).forEach(function (x) { x.setAttribute('aria-checked', String(x === c)); }); return c.getAttribute('data-v'); }
    b.querySelector('.jo-looks').addEventListener('click', function (e) { var v = pickIn('.jo-look', e); if (v && T.setLook) T.setLook(v); });
    b.querySelector('.jo-starts').addEventListener('click', function (e) { var v = pickIn('.jo-st', e); if (v) start = v; });
    b.querySelector('.jo-btn').addEventListener('click', function () { finish(start); });
  }

   
   
  function stepLabels(box, code, keys, draw) {
    function render() {
      if (!box.isConnected || box.classList.contains('out')) return;
      var lang = code, labels = W[code];
      if (!labels) {
        labels = {};
        var complete = S.tExact && keys.every(function (key) {
          var source = W.ar[key];
          labels[key] = S.tExact(source);
          return labels[key] !== source;
        });
        if (!complete) { labels = W.en; lang = 'en'; }
      }
      box.lang = lang;
      box.dir = lang === 'ar' ? 'rtl' : lang === 'en' ? 'ltr' : d.documentElement.dir;
      draw(labels);
    }
    render();
    if (!W[code] && S.whenI18nReady) S.whenI18nReady().then(render);
  }

   
  function quranStep() {
    var code = S.get('ui.lang'), w = words(code);
    var cur = 'text';    
    var b = mount(); b.classList.remove('jo-bands');
    b.setAttribute('dir', code === 'ar' ? 'rtl' : 'ltr'); b.setAttribute('lang', code);
    b.innerHTML = '<div class="jo-head">' + STAR + '<h1 class="jo-h">' + esc(w.qh) + '</h1><p class="jo-sub">' + esc(w.qs) + '</p></div>' +
      '<div class="jo-cards" role="radiogroup">' +
      card('text', w.b2 + ' · ' + w.rec, w.b2s, '/islam/ui/onboard/large-text.webp?v=8f9ca642885c') +  
      card('book', w.b1, w.b1s, '/islam/ui/onboard/mushaf-page.webp?v=a2f3edca8d58') +
      '</div><div class="jo-foot"><button type="button" class="jo-btn">' + esc(w.start) + '</button></div>';  
    function card(v, t, s, img) {
      return '<button type="button" class="jo-card" role="radio" data-v="' + v + '" aria-checked="' + (v === cur) + '"><span class="jo-pic"><img alt="" decoding="async" src="' + img + '"></span>' +
        '<span class="jo-ct"><b>' + esc(t) + '</b><span>' + esc(s) + '</span></span><span class="jo-check" aria-hidden="true"></span></button>';
    }
    stepLabels(b, code, ['qh','qs','b2','rec','b2s','b1','b1s','start'], function (copy) {
      var text = b.querySelector('[data-v="text"] .jo-ct'), book = b.querySelector('[data-v="book"] .jo-ct');
      if (!text || !book) return;
      b.querySelector('.jo-h').textContent = copy.qh;
      b.querySelector('.jo-sub').textContent = copy.qs;
      text.querySelector('b').textContent = copy.b2 + ' · ' + copy.rec;
      text.querySelector('span').textContent = copy.b2s;
      book.querySelector('b').textContent = copy.b1;
      book.querySelector('span').textContent = copy.b1s;
      b.querySelector('.jo-btn').textContent = copy.start;
    });
    b.querySelector('.jo-cards').addEventListener('click', function (e) {
      var c = e.target.closest && e.target.closest('.jo-card'); if (!c) return;
      cur = c.getAttribute('data-v');
      b.querySelectorAll('.jo-card').forEach(function (x) { x.setAttribute('aria-checked', String(x.getAttribute('data-v') === cur)); });
    });
    b.querySelector('.jo-btn').addEventListener('click', function () {
      sset('jawna.quran.layout', cur);
       
      if (cur === 'text') { sset('jawna.quran.size', '48'); sset('jawna.quran.largeText25', '1'); }
       
      if (step === 'qlater') { close(); root.location.reload(); return; }  
      finish(null);
    });
  }

   
  function locStep() {
    var code = S.get('ui.lang'), b = mount(), done = false; b.classList.remove('jo-bands');
    b.setAttribute('dir', code === 'ar' ? 'rtl' : 'ltr'); b.setAttribute('lang', code);
    b.innerHTML = '<div class="jo-locw"></div>';
    stepLabels(b, code, ['loc'], function (copy) {
      var label = b.querySelector('.jo-locw');
      if (label) label.textContent = copy.loc;
    });
    function next() { if (done) return; done = true; finish(null); sset(KEY, 'qlater'); }
    try { if (!S.autoLocate || S.autoLocate(true, next, next) === false) next(); } catch (e) { next(); }
    setTimeout(next, 25000);
  }
  function start() {
    if (step === 'qlater') { if (root.FawzOpen && !FawzOpen.has('mushaf')) { sset('jawna.quran.layout', 'text'); sset(KEY, 'done'); return; } if (/^\/(islam\/)?quran\//.test(root.location.pathname)) quranStep(); return; }
    if (step === 'quran') { locStep(); return; }
    var done = false;
    function go(list) { if (done) return; done = true; langStep(list && list.length ? list : FALLBACK); }
    try {
      root.fetch('/islam/i18n/ui-langs.json?v=d509449bd3ef').then(function (r) { return r.ok ? r.json() : null; })  
        .then(function (j) { var ok = function (l) { return l && typeof l.code === 'string' && l.native; }; go(j && Array.isArray(j.languages) ? j.languages.filter(ok) : null); })
        .catch(function () { go(null); });
    } catch (e) { go(null); }
    setTimeout(function () { go(null); }, 2500);
  }
  if (d.body) start(); else d.addEventListener('DOMContentLoaded', start);
})(window);
 
