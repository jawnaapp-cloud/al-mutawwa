 
 
 
(function (root) {
  'use strict';
  var NISAB_GOLD_G = 85, NISAB_SILVER_G = 595, RATE = 0.025, KARATS = [24, 22, 21, 18];

   
  function num(v) {
    if (typeof v === 'number') return isFinite(v) && v > 0 ? v : 0;
    var s = String(v == null ? '' : v)
      .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
      .replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); })
      .replace(/٫/g, '.').replace(/[,٬\s]/g, '');
    var n = parseFloat(s);
    return isFinite(n) && n > 0 ? n : 0;
  }

   
  function calc(s) {
    var p24 = num(s.p24), pAg = num(s.pAg), r = { lines: [], missing: [] };
    var gold = 0, goldGrams = 0;
    if (s.goldMode === 'v') gold = num(s.goldValue);
    else (s.gold || []).forEach(function (g) {
      var grams = num(g.g), k = KARATS.indexOf(+g.k) >= 0 ? +g.k : 24;
      goldGrams += grams; gold += grams * (k / 24) * p24;
    });
    if (s.goldMode !== 'v' && goldGrams > 0 && !p24) r.missing.push('gold');
    var silver = 0;
    if (s.silverMode === 'v') silver = num(s.silverValue);
    else { silver = num(s.silverG) * pAg; if (num(s.silverG) > 0 && !pAg) r.missing.push('silver'); }
    var parts = [
      ['cash', 'النقد في اليد', num(s.cash)], ['bank', 'أرصدة البنوك', num(s.bank)],
      ['gold', 'الذهب', gold], ['silver', 'الفضة', silver],
      ['invest', 'الاستثمارات والأسهم', num(s.invest)], ['goods', 'عروض التجارة', num(s.goods)],
      ['owed', 'ديون لك', num(s.owed)]
    ];
    var assets = 0;
    parts.forEach(function (p) { if (p[2] > 0) { r.lines.push({ id: p[0], t: p[1], v: p[2] }); assets += p[2]; } });
    var debts = num(s.debts);
    r.assets = assets; r.debts = debts;
    r.net = Math.max(0, assets - debts);
    var basis = s.basis === 'silver' ? 'silver' : 'gold';
    var price = basis === 'gold' ? p24 : pAg;
    r.basis = basis;
    r.nisab = price ? (basis === 'gold' ? NISAB_GOLD_G : NISAB_SILVER_G) * price : null;
    if (!price) r.missing.push(basis === 'gold' ? 'goldNisab' : 'silverNisab');
    r.due = r.nisab != null && r.net > 0 && r.net >= r.nisab;
    r.zakat = r.due ? r.net * RATE : 0;
    return r;
  }

  var api = { calc: calc, num: num, NISAB_GOLD_G: NISAB_GOLD_G, NISAB_SILVER_G: NISAB_SILVER_G, RATE: RATE };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;
  root.JawnaZakat = api;

   
  var UI = root.JawnaUI;
  var KEY = 'jawna.zakat.';
  var $ = function (id) { return document.getElementById(id); };
  var FIELDS = ['p24', 'pAg', 'cash', 'bank', 'goldValue', 'silverG', 'silverValue', 'invest', 'goods', 'owed', 'debts'];
  var CUR = { AED: 'درهم', SAR: 'ريال', USD: 'دولار', KWD: 'دينار', QAR: 'ريال', BHD: 'دينار', OMR: 'ريال', EGP: 'جنيه', JOD: 'دينار', EUR: 'يورو', GBP: 'جنيه' };
  var CUR_NAMES = { AED: 'درهم إماراتي', SAR: 'ريال سعودي', USD: 'دولار أمريكي', KWD: 'دينار كويتي', QAR: 'ريال قطري', BHD: 'دينار بحريني', OMR: 'ريال عماني', EGP: 'جنيه مصري', JOD: 'دينار أردني', EUR: 'يورو', GBP: 'جنيه إسترليني' };
   
  var ALL_CUR = ('AED SAR KWD QAR BHD OMR EGP JOD USD EUR GBP AFN ALL AMD ANG AOA ARS AUD AWG AZN BAM BBD BDT BGN BIF BMD BND BOB BRL BSD BTN BWP BYN BZD CAD CDF CHF ' +
    'CLP CNY COP CRC CUP CVE CZK DJF DKK DOP DZD ERN ETB FJD FKP GEL GHS GIP GMD GNF GTQ GYD HKD HNL HTG HUF IDR ILS INR IQD IRR ISK JMD JPY KES KGS KHR KMF KRW KYD ' +
    'KZT LAK LBP LKR LRD LSL LYD MAD MDL MGA MKD MMK MNT MOP MRU MUR MVR MWK MXN MYR MZN NAD NGN NIO NOK NPR NZD PAB PEN PGK PHP PKR PLN PYG RON RSD RUB RWF SBD SCR ' +
    'SDG SEK SGD SHP SLE SOS SRD SSP STN SYP SZL THB TJS TMT TND TOP TRY TTD TWD TZS UAH UGX UYU UZS VES VND VUV WST XAF XCD XOF XPF YER ZAR ZMW ZWG').split(' ');
  var TOP_CUR = 11;  
  var FLAG_CC = { EUR: 'EU', XAF: 'CM', XOF: 'SN', XCD: 'AG', XPF: 'PF', ANG: 'CW' };
  var EURO_CC = 'AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK'.split(' ');
  var CUR_FALLBACK = { ZWG: 'ذهب زيمبابوي', SLE: 'ليون سيراليوني', VES: 'بوليفار فنزويلي', STN: 'دوبرا ساو تومي', MRU: 'أوقية موريتانية' };
  function dnames(lang, type) { try { return new Intl.DisplayNames([lang], { type: type, fallback: 'none' }); } catch (e) { return null; } }
  function dn(d, k) { try { var v = d && d.of(k); return v && v !== k ? v : ''; } catch (e) { return ''; } }
  var dnCurAr = dnames('ar', 'currency'), dnCurEn = dnames('en', 'currency'), dnRegAr = dnames('ar', 'region'), dnRegEn = dnames('en', 'region');
  function curCC(c) { return FLAG_CC[c] || c.slice(0, 2); }
  function flagOf(cc) { return /^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(0x1F1E6 + cc.charCodeAt(0) - 65, 0x1F1E6 + cc.charCodeAt(1) - 65) : ''; }
  ALL_CUR.forEach(function (c) {
    if (!CUR[c]) CUR[c] = c;
    if (!CUR_NAMES[c]) CUR_NAMES[c] = dn(dnCurAr, c) || CUR_FALLBACK[c] || dn(dnCurEn, c) || c;
  });
  function normQ(s) {
    return String(s || '').toLowerCase().replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();
  }
  var CUR_ALIAS = { TRY: 'turkey turkiye', USD: 'america usa', GBP: 'uk britain england', CZK: 'czech' };  
  function curCountry(cc) { return cc === 'EU' ? 'الاتحاد الأوروبي' : dn(dnRegAr, cc); }
   
  function isEnZ() { try { return root.JawnaSettings.lang() === 'en'; } catch (e) { return false; } }
  var LGZ = (function () { try { return root.JawnaSettings.lang() || 'ar'; } catch (e) { return 'ar'; } })(), dnCurL = LGZ !== 'ar' && LGZ !== 'en' ? dnames(LGZ, 'currency') : null, dnRegL = dnCurL ? dnames(LGZ, 'region') : null;  
  function curHint() { if (isEnZ()) return 'Search a currency or country'; if (!dnCurL) return 'ابحث عن عملة أو دولة'; try { var v = root.JawnaSettings.t('ابحث عن عملة أو دولة'); if (v && v !== 'ابحث عن عملة أو دولة') return v; } catch (e) {} return 'Search a currency or country'; }
  function curName(c) { return isEnZ() ? (dn(dnCurEn, c) || c) : (dnCurL && dn(dnCurL, c)) || CUR_NAMES[c]; }
  function curLand(cc) { return isEnZ() ? (cc === 'EU' ? 'European Union' : dn(dnRegEn, cc)) : (dnRegL && cc !== 'EU' && dn(dnRegL, cc)) || curCountry(cc); }
   
  function ccCur(cc) {
    if (!cc) return '';
    if (EURO_CC.indexOf(cc) >= 0) return 'EUR';
    for (var i = 0; i < ALL_CUR.length; i++) if (!FLAG_CC[ALL_CUR[i]] && ALL_CUR[i].slice(0, 2) === cc) return ALL_CUR[i];
    return '';
  }
  var fmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  var dateFmt = new Intl.DateTimeFormat('ar', { day: 'numeric', month: 'long', year: 'numeric', numberingSystem: 'latn' });
  var NLZ = (function () { try { var l = root.JawnaSettings.lang(); return l && l !== 'ar' && l !== 'en' ? l : 'en-US'; } catch (e) { return 'en-US'; } })();  
  var fmtD = new Intl.NumberFormat(NLZ, { maximumFractionDigits: 2 });
  var fmt2 = new Intl.NumberFormat(NLZ, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
   
  var SEPZ = (function () { var p = fmtD.formatToParts(12345.6), g = ',', d = '.'; p.forEach(function (x) { if (x.type === 'group') g = x.value; if (x.type === 'decimal') d = x.value; }); return { g: g, d: d }; })();
  function numIn(v) {
    var s = String(v == null ? '' : v).replace(/[٠-٩]/g, function (x) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(x); }).replace(/[۰-۹]/g, function (x) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(x); })
      .replace(/٫/g, '.').replace(/٬/g, ',').replace(/[\s\u00a0\u202f'’]/g, '');
    var i = Math.max(s.lastIndexOf(','), s.lastIndexOf('.'));
    if (i < 0) return num(s);
    var c = s.charAt(i), tail = s.slice(i + 1), dec = c === SEPZ.d ? s.indexOf(c) === i : !(tail.length === 3 && /^\d+$/.test(tail));
    var head = s.slice(0, i).replace(/[,.]/g, '');
    return num(dec ? head + '.' + tail : head + tail.replace(/[,.]/g, ''));
  }
   
  var PCTZ = new Intl.NumberFormat(NLZ, { style: 'percent', minimumFractionDigits: 1 }).format(RATE);
  try { if (NLZ !== 'en-US') { var rbz = document.querySelector('.z-hero__rate'); if (rbz) { rbz.textContent = PCTZ; rbz.setAttribute('data-no-i18n', ''); } } } catch (e) {}
  var fmtIn = new Intl.NumberFormat(NLZ, { maximumFractionDigits: 2, useGrouping: false });
  function money(v) { var r = Math.round(v * 100) / 100; return (r % 1 ? fmt2 : fmtD).format(r); }  
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function load(k, fb) { try { var v = localStorage.getItem(KEY + k); return v == null ? fb : JSON.parse(v); } catch (e) { return fb; } }
  function save(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function blank() { return { cur: 'AED', basis: 'gold', goldMode: 'g', silverMode: 'g', gold: [{ g: '', k: 24 }] }; }
  function toast(t, ic) { if (UI) UI.toast(t, ic ? { icon: ic } : undefined); }
  function icon(n, c) { return UI ? UI.icon(n, c) : ''; }

  var st = load('state', null);
   
  function defCur() {
    var M = { AE: 'AED', SA: 'SAR', KW: 'KWD', QA: 'QAR', BH: 'BHD', OM: 'OMR', EG: 'EGP', JO: 'JOD', GB: 'GBP', US: 'USD', FR: 'EUR', DE: 'EUR' };
    var TZ = { 'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA', 'Asia/Kuwait': 'KW', 'Asia/Qatar': 'QA', 'Asia/Bahrain': 'BH', 'Asia/Muscat': 'OM', 'Africa/Cairo': 'EG', 'Asia/Amman': 'JO', 'Europe/London': 'GB' };
    var cc = '';
    try { var S = root.JawnaSettings, p = S && S.place && S.place(); if (p && !p.isDefault && S.iqama && S.iqama.country) cc = S.iqama.country(p); } catch (e) {}
    if (!M[cc] && !ccCur(cc)) { try { cc = TZ[Intl.DateTimeFormat().resolvedOptions().timeZone] || ''; } catch (e) {} }
    if (!M[cc] && !ccCur(cc)) { try { cc = ((navigator.language || '').match(/[-_]([A-Za-z]{2})\b/) || [])[1] || ''; cc = cc.toUpperCase(); } catch (e) {} }  
    return M[cc] || ccCur(cc) || 'AED';
  }
  if (!st || typeof st !== 'object') { st = blank(); st.cur = defCur(); }
  if (!CUR[st.cur]) st.cur = 'AED';
  if (!Array.isArray(st.gold) || !st.gold.length) st.gold = [{ g: '', k: 24 }];
   
  var prices = load('prices', {}) || {};
  if (prices.cur && prices.cur !== st.cur) prices = {};  
  st.p24 = prices.p24 || ''; st.pAg = prices.pAg || '';
  function persist() {
    var copy = {}; Object.keys(st).forEach(function (k) { if (k !== 'p24' && k !== 'pAg') copy[k] = st[k]; });
    save('state', copy);
  }
  function pretty(v) { var n = num(v); return n ? fmtD.format(n) : ''; }  

   
  function seg(id, key, after) {
    var box = $(id);
    function paint() { if (box.jSet) box.jSet(st[key]); else box.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-checked', String(b.value === st[key])); }); }
    box.addEventListener('change', function (e) { st[key] = e.detail.value; persist(); if (after) after(); update(); });
    paint(); return paint;
  }

   
  function units() {
    var c = CUR[st.cur];
    document.querySelectorAll('.u').forEach(function (u) { u.textContent = c; });
    $('cur-val').textContent = (isEnZ() && { AED: 'UAE dirham', SAR: 'Saudi riyal', KWD: 'Kuwaiti dinar', QAR: 'Qatari riyal', BHD: 'Bahraini dinar', OMR: 'Omani rial' }[st.cur]) || curName(st.cur);   if (isEnZ()) $('cur-val').setAttribute('data-no-i18n', '');
  }
  $('cur-row').addEventListener('click', function () {
    if (!UI) return;
    curSheet().then(function (v) { if (v && v !== st.cur) { st.cur = v; persist(); units(); update(); try { root.dispatchEvent(new Event('fawz-zakat-cur')); } catch (e) {} } });
  });

   
  function curSheet() {
    return new Promise(function (resolve) {
      var chosen, box = el('div', 'fz-cur');
      box.innerHTML = '<label class="j-search fz-cur-find">' + icon('search') + '<input type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="' + curHint() + '" aria-label="' + curHint() + '" data-no-i18n><button class="j-search__clear" type="button" aria-label="مسح" hidden>' + icon('xmark') + '</button></label>';
      var ul = el('ul', 'j-list fz-cur-list'); ul.setAttribute('role', 'listbox'); ul.setAttribute('aria-label', 'العملة');
       
      var restT = 0, head = [st.cur].concat(ALL_CUR.slice(0, TOP_CUR)).filter(function (c, i, a) { return a.indexOf(c) === i; });
      function restOf() { return ALL_CUR.slice(TOP_CUR).sort(function (a, b) { return curName(a).localeCompare(curName(b), isEnZ() ? 'en' : dnCurL ? LGZ : 'ar'); }).filter(function (c) { return c !== st.cur; }); }
      function add(c) {
        var cc = curCC(c), land = curLand(cc), li = el('li'), b = el('button', 'j-row');
        b.type = 'button'; b.setAttribute('role', 'option'); b.setAttribute('aria-selected', String(c === st.cur));
        b.innerHTML = '<span class="fz-cur-flag" aria-hidden="true"></span><span class="j-row__body"><span class="j-row__title"></span><span class="j-row__sub"></span></span>' + icon('check', 'j-row__check');
        b.querySelector('.fz-cur-flag').textContent = flagOf(cc) || '¤';
        b.querySelector('.j-row__title').textContent = curName(c); if (isEnZ() || dnCurL) b.setAttribute('data-no-i18n', '');
        var sub = b.querySelector('.j-row__sub'); sub.textContent = land ? c + ' · ' + land : c; sub.dir = 'auto';
        b.addEventListener('click', function () {
          ul.querySelectorAll('[aria-selected="true"]').forEach(function (x) { x.setAttribute('aria-selected', 'false'); });
          b.setAttribute('aria-selected', 'true'); chosen = c; if (UI.haptic) UI.haptic();
          setTimeout(function () { sh.close(); }, 160);
        });
        li.appendChild(b); ul.appendChild(li);
        return { li: li, key: normQ([c, curName(c), CUR_NAMES[c], dn(dnCurEn, c), land, curCountry(cc), dn(dnRegEn, cc), CUR_ALIAS[c] || ''].join(' ')) };
      }
      var rows = head.map(add), wait = null;
      function fill(n) { if (!wait) wait = restOf(); while (wait.length && n-- > 0) rows.push(add(wait.shift())); }
      function more() { fill(16); if (wait.length) root.requestAnimationFrame(function () { restT = setTimeout(more, 0); }); }
      fill(Math.ceil(root.innerHeight / 68) - rows.length);  
      function all() { clearTimeout(restT); if (!wait || wait.length) fill(1e9); }
      var none = el('p', 'j-section-footer fz-cur-none', isEnZ() ? 'No currency by that name' : 'لا توجد عملة بهذا الاسم'); none.hidden = true;
      var foot = el('p', 'j-section-footer', isEnZ() ? 'Enter amounts in this currency; gold and silver prices update by themselves.' : 'أدخل المبالغ بالعملة نفسها؛ أسعار الذهب والفضة تُحدّث تلقائيًا.'); if (isEnZ()) box.setAttribute('data-no-i18n', '');
      box.appendChild(ul); box.appendChild(none); box.appendChild(foot);
      var input = box.querySelector('input');
      input.addEventListener('input', function () {
        all(); var q = normQ(input.value), any = false;
        rows.forEach(function (r) { var show = !q || r.key.indexOf(q) >= 0; r.li.hidden = !show; if (show) any = true; });
        none.hidden = any; foot.hidden = !any;
      });
      if (UI.wire) UI.wire(box);
      var sh = UI.sheet({ title: 'العملة', body: box, detents: ['large'], onClose: function () { clearTimeout(restT); resolve(chosen); } });
      restT = setTimeout(more, 430); ul.addEventListener('keydown', all, { once: true }); box.addEventListener('touchmove', all, { once: true, passive: true });
    });
  }

   
   
  function fitIn(inp) { if (!inp || inp.closest('.z-grow__w')) return; var n = String(inp.value || '').length; var w = n > 7 ? 'calc(' + (n + 1) + 'ch + 12px)' : ''; inp.style.width = w; inp.style.flexBasis = w; }
  function bindNum(inp, get, set) {
    inp.value = pretty(get()); fitIn(inp);
    inp.addEventListener('input', function () { var n = numIn(inp.value); set(n ? String(n) : ''); update(); fitIn(inp); });
    inp.addEventListener('blur', function () { inp.value = pretty(numIn(inp.value)); fitIn(inp); });
    inp.addEventListener('focus', function () { var n = numIn(inp.value); inp.value = n ? fmtIn.format(n) : ''; fitIn(inp); });
  }

   
  function drawGold() {
    var box = $('gold-rows'); box.textContent = '';
    st.gold.forEach(function (g, i) {
      var row = el('div', 'z-grow');
      var wrap = el('label', 'z-grow__w');
      var inp = el('input', 'z-in'); inp.inputMode = 'decimal'; inp.placeholder = '0'; inp.dir = 'ltr';  
      inp.setAttribute('aria-label', 'وزن الذهب بالغرام');
      bindNum(inp, function () { return g.g; }, function (v) { g.g = v; persist(); });
      wrap.appendChild(inp); wrap.appendChild(el('span', 'u-g', 'غ'));
      row.appendChild(wrap);
      var s = el('div', 'j-seg'); s.setAttribute('aria-label', 'العيار');
      KARATS.forEach(function (k) {
        var b = el('button', '', ar(k)); b.value = String(k);
        b.setAttribute('aria-label', 'عيار ' + k); b.setAttribute('aria-checked', String(+g.k === k));
        s.appendChild(b);
      });
      s.addEventListener('change', function (e) { g.k = +e.detail.value; persist(); update(); });
      row.appendChild(s);
      if (st.gold.length > 1) {
        var rm = el('button', 'z-rm'); rm.type = 'button'; rm.setAttribute('aria-label', 'حذف هذا الذهب'); rm.innerHTML = icon('minus');
        rm.addEventListener('click', function () { st.gold.splice(i, 1); persist(); drawGold(); update(); });
        row.appendChild(rm);
      }
      box.appendChild(row);
    });
    if (UI) UI.wire(box);
    $('gold-add').hidden = st.gold.length >= 4;
  }
  $('gold-add').addEventListener('click', function () {
    var used = st.gold.map(function (g) { return +g.k; });
    var k = KARATS.filter(function (x) { return used.indexOf(x) < 0; })[0] || 21;
    st.gold.push({ g: '', k: k }); persist(); drawGold(); update();
    var ins = $('gold-rows').querySelectorAll('input'); ins[ins.length - 1].focus();
  });
  function modes() {
    $('gold-g').hidden = st.goldMode === 'v'; $('gold-v').hidden = st.goldMode !== 'v';
    $('silver-g').hidden = st.silverMode === 'v'; $('silver-v').hidden = st.silverMode !== 'v';
  }

  FIELDS.forEach(function (id) {
    bindNum($(id), function () { return st[id]; }, function (v) {
      st[id] = v;
      if (id === 'p24' || id === 'pAg') { prices[id] = v; prices.at = Date.now(); prices.cur = st.cur; save('prices', prices); stamp(); }
      else persist();
    });
  });

  function stamp() {
    var s = $('p-date');
    if (!prices.at || (!num(prices.p24) && !num(prices.pAg))) { s.textContent = ''; s.className = 'z-stamp'; return; }
    var days = Math.floor((Date.now() - prices.at) / 864e5);
    s.className = 'z-stamp' + (days > 10 ? ' old' : '');
    s.textContent = days <= 0 ? 'حُدّثت اليوم' : days === 1 ? 'حُدّثت أمس' : days > 10 ? 'قبل أكثر من ١٠ أيام' : days === 2 ? 'قبل يومين' : 'قبل ' + ar(days) + ' أيام';
     
    if (days >= 2 && days <= 10) { try { var lg104 = window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang(); if (lg104 && lg104 !== 'ar' && window.Intl && Intl.RelativeTimeFormat) { s.textContent = new Intl.RelativeTimeFormat((lg104 === 'ku' ? 'ckb' : lg104 === 'pa' ? 'pa-Arab' : lg104) + '-u-nu-latn', { numeric: 'auto' }).format(-days, 'day'); s.setAttribute('data-no-i18n', ''); } else s.removeAttribute('data-no-i18n'); } catch (e104) {} } else s.removeAttribute('data-no-i18n');
  }
  function EN31() { try { return window.JawnaSettings.lang() === 'en'; } catch (e) { return false; } }
  function basisNote() {
    if (EN31()) { var bn = $('basis-note'); bn.setAttribute('data-no-i18n', ''); bn.textContent = st.basis === 'silver' ? 'Lower, so zakat is due on less wealth. Some scholars pick it for the poor.' : 'Most used today: gold holds its value. Equals 85 g of 24k gold.'; return; }  
    $('basis-note').textContent = st.basis === 'silver'
      ? 'نصاب الفضة أقل، فتجب الزكاة على مال أقل؛ يختاره بعض العلماء احتياطًا للفقراء.'
      : 'نصاب الذهب هو الأكثر استعمالًا اليوم لأن قيمة الذهب أثبت. يعادل ٨٥ غرامًا من الذهب عيار ٢٤.';
  }

  var last = null;
   
  function fitIns() { var l = document.querySelectorAll('.z-form .z-in'); for (var i = 0; i < l.length; i++) { var x = l[i]; if (x.closest('.z-grow__w')) continue; var n = Math.max(2, (x.tagName === 'SELECT' ? ((x.options[x.selectedIndex] || {}).text || '')   : (x.value || x.placeholder || '')).length); x.style.flexBasis = x.style.width = 'calc(' + n + 'ch + 18px)'; } }
  document.addEventListener('input', function (e) { if (e.target && e.target.classList && e.target.classList.contains('z-in')) fitIns(); });
  function update() {
    var r = calc(st), res = $('result'), c = CUR[st.cur];
    $('clear-top').hidden = !FIELDS.some(function (k) { return k !== 'p24' && k !== 'pAg' && num(st[k]) > 0; }) && !(st.gold || []).some(function (g) { return num(g.g) > 0; });  
    fitIns();
    last = r;
    $('r-zakat').textContent = money(r.zakat);
    $('r-net').textContent = money(r.net);
    $('r-nisab').textContent = r.nisab != null ? fmtD.format(Math.round(r.nisab)) : '—';  
    res.classList.toggle('due', r.due);
    $('r-meter').style.width = (r.nisab ? Math.min(100, r.net / r.nisab * 100) : 0) + '%';
    var badge = $('r-badge'), msg = $('r-msg');
    if (r.nisab == null) {
      badge.textContent = 'أدخل السعر';
      msg.textContent = (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en')   ? 'Enter the price of a gram of ' + (r.basis === 'gold' ? 'gold' : 'silver') + ' to find the nisab.' : 'أدخل سعر غرام ' + (r.basis === 'gold' ? 'الذهب' : 'الفضة') + ' لمعرفة النصاب.';
    } else if (r.due) {
      badge.textContent = 'تجب الزكاة';
      msg.textContent = 'بلغ مالك النصاب. أخرج ٢٫٥٪ إذا مرّ عليه حول هجري.';
    } else if (r.net > 0) {
      badge.textContent = 'لم يبلغ النصاب';
      msg.textContent = window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en' ? 'Zakat is not due; you need ' + fmt.format(Math.max(1, Math.round(r.nisab) - Math.round(r.net))) + ' ' + (JawnaSettings.t && JawnaSettings.t(c) !== c ? JawnaSettings.t(c) : st.cur) + ' more to reach the nisab.' : 'لا تجب الزكاة؛ ينقصك ' + fmt.format(Math.max(1, Math.round(r.nisab) - Math.round(r.net))) + ' ' + c + ' لبلوغ النصاب.';    
    } else if (r.assets > 0) {  
      var en9 = !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en');
      badge.textContent = en9 ? 'Zakat is not due' : 'لا تجب الزكاة';
      msg.textContent = en9 ? 'Your debts due now equal or exceed your wealth, so zakat is not due.' : 'ديونك الحالّة تساوي مالك أو تزيد عليه، فلا تجب الزكاة.';
    } else {
      badge.textContent = 'ابدأ بالإدخال';
      msg.textContent = '';  
    }
    if (r.missing.indexOf('gold') >= 0) msg.textContent += ' أدخل سعر الذهب لحساب قيمة ذهبك.';
    if (r.missing.indexOf('silver') >= 0) msg.textContent += ' أدخل سعر الفضة لحساب قيمة فضتك.';
    msg.hidden = !msg.textContent.trim();  
    if (priceWait && r.nisab == null) msg.hidden = true;  
    $('r-save').disabled = !(r.net > 0); $('r-share').disabled = !(r.net > 0);
    $('peek-v').textContent = money(r.zakat) + ' ' + c;
    $('peek').classList.toggle('due', r.due);
    peekState.has = r.net > 0;
    peekPaint();
  }

  function breakdown(r, cur) {
    var c = CUR[cur], list = el('ul', 'z-break');
    function line(cls, a, b) { var li = el('li', cls); li.appendChild(el('span', '', a)); li.appendChild(el('span', '', b)); list.appendChild(li); }
    if (!r.lines.length && !r.debts) line('empty', 'لا توجد مدخلات بعد', '');
    r.lines.forEach(function (l) { line('', l.t, money(l.v) + ' ' + c); });
    if (r.debts) line('neg', 'ديون حالّة', '− ' + money(r.debts) + ' ' + c);
    if (r.lines.length) {
      line('tot', 'الصافي', money(r.net) + ' ' + c);
      line('', 'النصاب (' + (r.basis === 'gold' ? 'الذهب' : 'الفضة') + ')', r.nisab != null ? fmtD.format(Math.round(r.nisab)) + ' ' + c : '—');  
      if (r.due) line('tot', (function () { var lg = 'ar'; try { lg = JawnaSettings.lang(); } catch (e) {} if (lg === 'ar') return 'الزكاة = الصافي × 2.5%'; if (lg === 'en') return 'Zakat = Net × 2.5%';   try { var z = JawnaSettings.t('الزكاة'), n = JawnaSettings.t('الصافي'); if (z && n && z !== 'الزكاة' && n !== 'الصافي') return z + ' = ' + n + ' × ' + PCTZ; } catch (e) {} return 'Zakat = Net × 2.5%'; })()  , money(r.zakat) + ' ' + c);
    }
    var wrap = el('div', 'j-list'); wrap.appendChild(list); return wrap;
  }
  $('r-details').addEventListener('click', function () { if (!last || (!last.lines.length && !last.debts)) { var cin = $('cash'); if (cin) { cin.scrollIntoView({ block: 'center', behavior: 'smooth' }); cin.focus({ preventScroll: true }); } return; }   if (UI) UI.sheet({ title: 'تفاصيل الحساب', body: breakdown(last, st.cur), detents: ['fit'] }); });

  function shareTextFor(r, cur, at) {
    var c = CUR[cur];
     
    var lg = 'ar'; try { lg = window.JawnaSettings.lang(); } catch (e) {}
    if (lg !== 'ar') {
      var tt = function (a, e) { if (lg === 'en') return e; try { var v = window.JawnaSettings.t(a); return v && v !== a ? v : e; } catch (x) { return e; } };
      var cw = c; try { var tv = window.JawnaSettings.t(c); cw = tv && tv !== c ? tv : cur; } catch (x) { cw = cur; }
      var df = ''; try { df = at ? new Intl.DateTimeFormat(lg, { day: 'numeric', month: 'short', year: 'numeric', numberingSystem: 'latn' }).format(new Date(at)) : ''; } catch (x) {}
      return tt('حساب الزكاة', 'Zakat calculation') + (df ? ' · ' + df : '') + '\n' +
        tt('المال الزكوي', 'Zakatable wealth') + ': ' + money(r.net) + ' ' + cw + '\n' +
        tt('النصاب', 'Nisab') + ': ' + (r.nisab != null ? money(r.nisab) + ' ' + cw : '—') + '\n' +
        (r.due ? tt('الزكاة الواجبة', 'Zakat due') + ' (' + PCTZ + '): ' + money(r.zakat) + ' ' + cw : tt('لم يبلغ المال النصاب', 'Below the nisab, no zakat due')) + '\n— Al Mutawwa';
    }
    return 'حساب الزكاة' + (at ? ' · ' + dateFmt.format(new Date(at)) : '') + '\n' +
      'المال الزكوي: ' + money(r.net) + ' ' + c + '\n' +
      'النصاب: ' + (r.nisab != null ? money(r.nisab) + ' ' + c : '—') + '\n' +
      (r.due ? 'الزكاة الواجبة (٢٫٥٪): ' + money(r.zakat) + ' ' + c : 'لم يبلغ المال النصاب') + '\n— من تطبيق المطوع';
  }
  function share(text) {
    if (navigator.share) { navigator.share({ title: text.split('\n')[0].split(' · ')[0], text: text }).catch(function () {}); return; }
    try { navigator.clipboard.writeText(text).then(function () { toast('تم نسخ النتيجة'); }, function () { toast('تعذر النسخ', 'warning'); }); } catch (e) { toast('تعذر النسخ', 'warning'); }
  }
  $('r-share').addEventListener('click', function () { if (last && last.net > 0) share(shareTextFor(last, st.cur)); });

   
  

  var HMD = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric' }), hawlMem = {};
  function hawlDue(at) {
    if (hawlMem[at]) return hawlMem[at];
    var adj = 0; try { adj = +window.JawnaSettings.get('prayer.hijriAdjust') || 0; } catch (e) {}
    var d = new Date(at), on = function (n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); };
    var md = function (n) { var o = {}; HMD.formatToParts(on(n + adj)).forEach(function (p) { o[p.type] = p.value; }); return o; };
    var a = md(0), i, m, next = 0;
    for (i = 353; i <= 357; i++) { m = md(i); if (m.day === a.day && m.month === a.month) return (hawlMem[at] = on(i)); if (!next && m.day === '1') next = i; }
    return (hawlMem[at] = on(next || 354));  
  }
  function hawlLeft(at) { var n = new Date(); return Math.round((hawlDue(at) - new Date(n.getFullYear(), n.getMonth(), n.getDate(), 12)) / 864e5); }
  var hist = load('history', []); if (!Array.isArray(hist)) hist = [];
  function saveHist() {
    hist = hist.slice(0, 30);
    if (save('history', hist)) return true;
    hist = load('history', []); if (!Array.isArray(hist)) hist = [];
    toast(window.JawnaSettings && JawnaSettings.lang() === 'en' ? 'The change was not saved.' : 'لم يُحفظ التغيير', 'warning');
    return false;
  }
  function snapshot() { var s = JSON.parse(JSON.stringify(st)); delete s.p24; delete s.pAg; s.p24v = st.p24; s.pAgv = st.pAg; return s; }
  function hawlText(at) { var d = hawlDue(at); return window.JawnaSettings.hijri(d,{locale:'ar-u-ca-islamic-umalqura-nu-arab'}) + ' · ' + dateFmt.format(d); }
  function drawHist() {
    var ul = $('hist'); ul.textContent = '';
    if (!hist.length) {
      ul.className = 'j-list';
      ul.innerHTML = '<li><div class="j-empty" style="padding:24px 16px"><span class="j-empty__icon">' + icon('bookmark') + '</span><p class="j-empty__title">لا حسابات محفوظة</p><p class="j-empty__text"' + (EN31() ? ' data-no-i18n>Tap Save on the result to see your next zakat date.' : '>اضغط «حفظ» في بطاقة النتيجة لتحفظ حسابك وتعرف موعد الحول القادم.') + '</p></div></li>';
      return;
    }
    ul.className = 'j-list has-icons';
    hist.forEach(function (h, i) {
      var li = el('li'), b = el('button', 'j-row'); b.type = 'button';
      b.innerHTML = '<span class="j-row__icon" style="--c:var(' + (h.due ? '--j-c-gold' : '--j-c-gray') + ')">' + icon('wallet') + '</span><span class="j-row__body"><span class="j-row__title"></span><span class="j-row__sub"></span></span><span class="z-hval"><b></b><small></small></span>' + icon('chevron-right', 'j-row__chev');
      b.querySelector('.j-row__title').textContent = (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en') ? new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(h.at)) : dateFmt.format(new Date(h.at));  
      var left = hawlLeft(h.at);
      b.querySelector('.j-row__sub').textContent = left > 0 ? 'الحول القادم بعد ' + ar(left) + ' يومًا' : 'حلّ الحول، أعد الحساب';
       
      if (left > 0 && window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'ar') b.querySelector('.j-row__sub').textContent = 'الحول القادم ' + (left === 1 ? 'غدًا' : left === 2 ? 'بعد يومين' : 'بعد ' + ar(left) + (left <= 10 ? ' أيام' : ' يومًا'));
       
      if (!h.due) b.querySelector('.j-row__sub').textContent = (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() !== 'ar') ? 'No hawl yet' : 'لم يبدأ الحول بعد';
      if (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en' && left > 0 && h.due) b.querySelector('.j-row__sub').textContent = 'Hawl in ' + left + (left === 1 ? ' day' : ' days');
      b.querySelector('.z-hval b').textContent = h.due ? money(h.zakat) + ' ' + CUR[h.cur] : 'دون النصاب';
      b.querySelector('.z-hval small').textContent = 'المال ' + money(h.net);
      if (h.due) b.querySelector('.z-hval').classList.add('due');
      b.addEventListener('click', function () { openHist(i); });
      li.appendChild(b); ul.appendChild(li);
    });
  }
  function openHist(i) {
    var h = hist[i]; if (!h || !UI) return;
    var r = calc(Object.assign({}, h.state, { p24: h.state.p24v, pAg: h.state.pAgv }));
    var box = el('div');
    var meta = el('p', 'z-note'); meta.style.margin = '0 4px 12px';
    meta.textContent = 'الحول القادم: ' + hawlText(h.at);
    box.appendChild(meta); box.appendChild(breakdown(r, h.cur));
    var acts = el('div', 'z-sheet-actions');
    acts.innerHTML = '<button class="j-btn j-btn--primary j-btn--block" data-a="load" type="button">' + icon('arrow-uturn') + '<span>تحميل في الحاسبة</span></button>' +
      '<button class="j-btn j-btn--secondary j-btn--block" data-a="share" type="button">' + icon('share') + '<span>مشاركة</span></button>' +
      '<button class="j-btn j-btn--destructive j-btn--block" data-a="del" type="button">' + icon('trash') + '<span>حذف</span></button>';
    box.appendChild(acts);
    var sh = UI.sheet({ title: dateFmt.format(new Date(h.at)), body: box, detents: ['large'] });
    acts.querySelector('[data-a="load"]').addEventListener('click', function () {
      var s = JSON.parse(JSON.stringify(h.state)); st = Object.assign(blank(), s); st.p24 = s.p24v || ''; st.pAg = s.pAgv || ''; delete st.p24v; delete st.pAgv;
      if (!CUR[st.cur]) st.cur = 'AED';
      prices.p24 = st.p24; prices.pAg = st.pAg; prices.cur = st.cur; save('prices', prices); persist();
      refreshAll(); sh.close(); scrollTo({ top: 0, behavior: 'smooth' }); toast('تم تحميل الحساب');
    });
    acts.querySelector('[data-a="share"]').addEventListener('click', function () { share(shareTextFor(r, h.cur, h.at)); });
    acts.querySelector('[data-a="del"]').addEventListener('click', function () {   var go = function () { hist.splice(i, 1); if (!saveHist()) return; drawHist(); sh.close(); toast('تم الحذف', 'trash'); }; if (!UI.confirm) return go(); var en68 = true; try { en68 = window.JawnaSettings.lang() !== 'ar'; } catch (e) {} UI.confirm({ title: en68 ? 'Delete this calculation?' : 'حذف الحساب المحفوظ؟', text: en68 ? 'Its next zakat date goes too.' : 'سيُحذف معه موعد الحول القادم.', ok: en68 ? 'Delete' : 'حذف', destructive: true }).then(function (ok) { if (ok) go(); }); });
  }
  $('r-save').addEventListener('click', function () {
    if (!last || !(last.net > 0)) return;
    var snap = snapshot();  
    if (hist[0] && JSON.stringify(hist[0].state) === JSON.stringify(snap)) hist[0].at = Date.now();
    else hist.unshift({ at: Date.now(), cur: st.cur, net: last.net, zakat: last.zakat, due: last.due, state: snap });
    if (!saveHist()) return; drawHist(); toast('تم حفظ الحساب', 'bookmark');
  });

   
  var peekState = { has: false, visible: true };
  function peekPaint() { $('peek').hidden = !peekState.has || peekState.visible; }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { peekState.visible = es[0].isIntersecting; peekPaint(); }, { threshold: 0.1 }).observe($('result'));
  }
  $('peek').addEventListener('click', function () { scrollTo({ top: 0, behavior: 'smooth' }); });

   
  function refreshAll() {
    FIELDS.forEach(function (id) { $(id).value = pretty(st[id]); fitIn($(id)); });
    paints.forEach(function (p) { p(); }); units(); basisNote(); modes(); drawGold(); stamp(); update();
  }
  function clearAll() {
    var keep = { cur: st.cur, basis: st.basis, p24: st.p24, pAg: st.pAg };
    st = blank(); st.cur = keep.cur; st.basis = keep.basis; st.p24 = keep.p24; st.pAg = keep.pAg;
    persist(); refreshAll();
    scrollTo({ top: 0, behavior: 'smooth' }); toast('تم مسح المدخلات', 'trash');
  }
  $('clear-top').addEventListener('click', function () {
    if (!UI) return clearAll();
    UI.confirm({ title: 'مسح المدخلات؟', text: 'تبقى الأسعار والعملة والحسابات المحفوظة.', ok: 'مسح', destructive: true }).then(function (ok) { if (ok) clearAll(); });
  });
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') e.target.blur(); });

  var paints = [
    seg('basis', 'basis', basisNote),
    seg('gold-mode', 'goldMode', modes),
    seg('silver-mode', 'silverMode', modes)
  ];
  var priceWait = !!root.fetch;  
  units(); basisNote(); modes(); drawGold(); stamp(); update(); drawHist();
   
  function livePrices() {
    var c = st.cur, sec = document.querySelector('[data-fawz-zakatprice]');
    var showRows = function () {
      if (priceWait) { priceWait = false; update(); }  
      if (c === st.cur && prices.cur && prices.cur !== c) {   prices = { cur: c }; save('prices', prices); st.p24 = st.pAg = ''; var a0 = $('p24'), b0 = $('pAg'); if (a0) a0.value = ''; if (b0) b0.value = ''; stamp(); update(); }
      if (sec && ((!num(st.p24) && !num(st.pAg)) || (prices.at && Date.now() - prices.at >= 864e5))) sec.hidden = false;  
    };
    if (!root.fetch) { showRows(); return; }
    root.fetch('/islam/api/metals?cur=' + encodeURIComponent(c)).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !(j.p24 > 0) || c !== st.cur) { showRows(); return; }
      priceWait = false;
      st.p24 = String(j.p24); st.pAg = String(j.pAg);
      prices.p24 = st.p24; prices.pAg = st.pAg; prices.at = Date.now(); prices.cur = c; save('prices', prices);
      var a = $('p24'), b = $('pAg'); if (a) { a.value = pretty(st.p24); fitIn(a); } if (b) { b.value = pretty(st.pAg); fitIn(b); }
      if (sec) sec.hidden = true;
      stamp(); update();
    }, showRows);
  }
  livePrices();
  root.addEventListener('fawz-zakat-cur', livePrices);
   
  {
    (function () {
      var settings = root.JawnaSettings, lang = settings.lang();
      var FT = {"am":["መለኪያ","የሰዎች ብዛት","ለአንድ ሰው መጠን","ድምር","በሀገርዎ ያለው ባለሥልጣን ያሳወቀውን የአንድ ሰው የፊጥር ዘካ መጠን ያስገቡ።"],"az":["Vahid","Nəfər sayı","Bir nəfər üçün məbləğ","Cəmi","Ölkənizdə səlahiyyətli qurumun elan etdiyi adambaşı fitrə məbləğini daxil edin."],"bn":["একক","মানুষের সংখ্যা","জনপ্রতি পরিমাণ","মোট","আপনার দেশের কর্তৃপক্ষের ঘোষিত জনপ্রতি ফিতরার পরিমাণ লিখুন।"],"bs":["Jedinica","Broj osoba","Iznos po osobi","Ukupno","Unesite iznos zekatul-fitra po osobi koji objavi nadležna ustanova u vašoj zemlji."],"de":["Einheit","Anzahl der Personen","Betrag pro Person","Summe","Gib den Betrag pro Person ein, den die zuständige Stelle in deinem Land bekannt gibt."],"es":["Unidad","Número de personas","Importe por persona","Total","Introduce el importe por persona que publica la autoridad de tu país."],"fa":["واحد","تعداد افراد","مبلغ برای هر نفر","مجموع","مبلغ فطریه هر نفر را که مرجع رسمی کشورتان اعلام می‌کند وارد کنید."],"fr":["Unité","Nombre de personnes","Montant par personne","Total","Saisissez le montant par personne publié par l’autorité de votre pays."],"gu":["એકમ","વ્યક્તિઓની સંખ્યા","વ્યક્તિ દીઠ રકમ","કુલ","તમારા દેશની સત્તાવાર સંસ્થાએ જાહેર કરેલી વ્યક્તિ દીઠ ફિત્રાની રકમ દાખલ કરો."],"ha":["Ma'auni","Yawan mutane","Adadi ga kowane mutum","Jimilla","Shigar da adadin zakkar fidda kai ga kowane mutum da hukumar ƙasarku ta sanar."],"hi":["इकाई","लोगों की संख्या","प्रति व्यक्ति राशि","कुल","अपने देश की अधिकृत संस्था द्वारा घोषित प्रति व्यक्ति फ़ितरा राशि डालें।"],"id":["Satuan","Jumlah orang","Jumlah per orang","Total","Masukkan besaran zakat fitrah per orang yang ditetapkan lembaga resmi di negara Anda."],"it":["Unità","Numero di persone","Importo a persona","Totale","Inserisci l’importo a persona pubblicato dall’autorità del tuo paese."],"kk":["Бірлік","Адам саны","Бір адамға сома","Барлығы","Еліңіздегі уәкілетті мекеме жариялаған бір адамға пітір сомасын енгізіңіз."],"ku":["Yekîne","Hejmara kesan","Mîqdar ji bo her kesî","Giştî","Mîqdara fitreyê ya ji bo her kesî ku saziya fermî ya welatê te ragihandiye binivîse."],"ky":["Бирдик","Адамдардын саны","Бир адамга сумма","Жалпы","Өлкөңүздөгү ыйгарым укуктуу мекеме жарыялаган бир адамга битир суммасын жазыңыз."],"ml":["യൂണിറ്റ്","ആളുകളുടെ എണ്ണം","ഒരാൾക്കുള്ള തുക","ആകെ","നിങ്ങളുടെ നാട്ടിലെ ഔദ്യോഗിക സ്ഥാപനം പ്രഖ്യാപിച്ച ഒരാൾക്കുള്ള ഫിത്ർ സകാത്ത് തുക നൽകുക."],"ms":["Unit","Bilangan orang","Jumlah seorang","Jumlah","Masukkan kadar zakat fitrah seorang yang diumumkan pihak berkuasa di negara anda."],"nl":["Eenheid","Aantal personen","Bedrag per persoon","Totaal","Vul het bedrag per persoon in dat de bevoegde instantie in jouw land bekendmaakt."],"pa":["ਇਕਾਈ","ਲੋਕਾਂ ਦੀ ਗਿਣਤੀ","ਪ੍ਰਤੀ ਵਿਅਕਤੀ ਰਕਮ","ਕੁੱਲ","ਆਪਣੇ ਦੇਸ਼ ਦੀ ਅਧਿਕਾਰਤ ਸੰਸਥਾ ਵੱਲੋਂ ਐਲਾਨੀ ਪ੍ਰਤੀ ਵਿਅਕਤੀ ਫ਼ਿਤਰਾ ਰਕਮ ਭਰੋ।"],"pl":["Jednostka","Liczba osób","Kwota na osobę","Razem","Wpisz kwotę na osobę ogłoszoną przez właściwy urząd w twoim kraju."],"ps":["واحد","د کسانو شمېر","د هر کس اندازه","ټول","د هر کس د فطرې هغه اندازه ولیکئ چې ستاسو د هېواد رسمي اداره یې اعلانوي."],"pt":["Unidade","Número de pessoas","Valor por pessoa","Total","Insira o valor por pessoa divulgado pela autoridade do seu país."],"ru":["Единица","Количество человек","Сумма на человека","Итого","Введите сумму на человека, которую объявляет официальный орган вашей страны."],"sd":["ايڪو","ماڻهن جو تعداد","في ماڻهو رقم","ڪل","پنهنجي ملڪ جي سرڪاري اداري طرفان اعلان ڪيل في ماڻهو فطراني جي رقم لکو."],"so":["Halbeeg","Tirada dadka","Qaddarka qofkiiba","Wadar","Geli qaddarka sakadul-fidriga qofkiiba ee ay ku dhawaaqday hay'adda dalkaaga."],"sq":["Njësia","Numri i personave","Shuma për person","Gjithsej","Shkruani shumën për person që shpall institucioni zyrtar në vendin tuaj."],"sw":["Kipimo","Idadi ya watu","Kiasi kwa kila mtu","Jumla","Weka kiasi cha zaka ya fitri kwa kila mtu kilichotangazwa na mamlaka ya nchi yako."],"ta":["அலகு","நபர்களின் எண்ணிக்கை","ஒருவருக்கான தொகை","மொத்தம்","உங்கள் நாட்டின் அதிகாரப்பூர்வ அமைப்பு அறிவித்த ஒருவருக்கான ஃபித்ரா தொகையை உள்ளிடுங்கள்."],"te":["యూనిట్","వ్యక్తుల సంఖ్య","ఒక్కొక్కరికి మొత్తం","మొత్తం","మీ దేశ అధికార సంస్థ ప్రకటించిన ఒక్కొక్కరి ఫిత్రా మొత్తాన్ని నమోదు చేయండి."],"tg":["Воҳид","Шумораи нафарон","Маблағ барои як нафар","Ҳамагӣ","Маблағи фитри як нафарро, ки мақомоти расмии кишваратон эълон мекунад, ворид кунед."],"th":["หน่วย","จำนวนคน","จำนวนต่อคน","รวม","ใส่จำนวนซะกาตฟิฏเราะฮ์ต่อคนที่หน่วยงานในประเทศของคุณประกาศ"],"tl":["Yunit","Bilang ng tao","Halaga bawat tao","Kabuuan","Ilagay ang halaga bawat tao na inilabas ng awtoridad sa iyong bansa."],"tr":["Birim","Kişi sayısı","Kişi başı miktar","Toplam","Ülkenizdeki yetkili kurumun açıkladığı kişi başı fitre miktarını girin."],"ug":["بىرلىك","كىشى سانى","ھەر كىشىگە سوممىسى","جەمئىي","دۆلىتىڭىزدىكى رەسمىي ئورگان ئېلان قىلغان ھەر كىشىلىك پىتىر سوممىسىنى كىرگۈزۈڭ."],"ur":["اکائی","افراد کی تعداد","فی کس رقم","کل","اپنے ملک کے سرکاری ادارے کی اعلان کردہ فی کس فطرانے کی رقم درج کریں۔"],"uz":["Birlik","Odamlar soni","Bir kishiga miqdor","Jami","Mamlakatingizdagi vakolatli idora e'lon qilgan bir kishilik fitr miqdorini kiriting."],"vi":["Đơn vị","Số người","Số tiền mỗi người","Tổng","Nhập số tiền mỗi người do cơ quan có thẩm quyền ở nước bạn công bố."],"yo":["Ìwọ̀n","Iye ènìyàn","Iye fún ẹnìkọ̀ọ̀kan","Àpapọ̀","Tẹ iye zakatul-fitr fún ẹnìkọ̀ọ̀kan tí àjọ tó ní àṣẹ ní orílẹ̀-èdè rẹ kéde."],"zh":["单位","人数","每人金额","合计","请输入您所在国家主管机构公布的每人开斋捐金额。"]}[lang], FK = ['الوحدة','عدد الأشخاص','المقدار لكل شخص','المجموع','أدخل مقدار زكاة الفطر الذي تعلنه الجهة المختصة في بلدك.'];  
      function label(arabic, english) {
        if (lang === 'ar') return arabic;
        if (FT && FK.indexOf(arabic) >= 0) return FT[FK.indexOf(arabic)];
        var translated = settings.t(arabic);
        return translated && translated !== arabic ? translated : english;
      }
      var section = el('section', 'j-section');
      section.id = 'fitr-calculator';
      section.setAttribute('aria-labelledby', 'fitr-title');
      var heading = el('h2', 'j-section-header', label('زكاة الفطر','Zakat al-Fitr'));
      heading.id = 'fitr-title';
      if (lang !== 'ar') root.addEventListener('jawna:i18n-ready', function () { heading.textContent = label('زكاة الفطر', 'Zakat al-Fitr'); });  
      var list = el('ul', 'j-list z-form');
      function field(text, control) {
        var item = el('li'), row = el('label','j-row');
        row.append(el('span','j-row__body',text),control);
        item.appendChild(row); list.appendChild(item);
      }
      var unit = el('select', 'z-in');
      unit.id = 'fitr-unit';
      function curLabel() { return label(CUR[st.cur] || st.cur, st.cur); }  
      var cash = el('option', '', curLabel()), food = el('option', '', label('كغ','kg'));
      cash.value = 'cash'; food.value = 'food'; unit.append(cash, food);
      field(label('الوحدة','Unit'), unit);
      function input(id, mode, initial) {
        var element = el('input','z-in');
        element.type = 'text'; element.inputMode = mode; element.autocomplete = 'off';
        element.dir = 'ltr'; element.id = id; element.value = initial;
        return element;
      }
      var people = input('fitr-people','numeric','1'), rate = input('fitr-rate','decimal',''); rate.placeholder = '0';  
      field(label('عدد الأشخاص','Number of people'), people);
      field(label('المقدار لكل شخص','Amount per person'), rate);
      var total = el('output', 'j-row__value', '—');
      total.id = 'fitr-total'; total.setAttribute('for','fitr-people fitr-rate fitr-unit'); total.setAttribute('aria-live','polite');
      var totalItem = el('li'), totalRow = el('div','j-row');
      totalRow.append(el('span','j-row__body',label('المجموع','Total')),total);
      totalItem.appendChild(totalRow); list.appendChild(totalItem);
      var guidance = el('p','j-section-footer',label('أدخل مقدار زكاة الفطر الذي تعلنه الجهة المختصة في بلدك.','Enter the per-person amount published by your local authority.'));
      section.append(heading, list, guidance); var fitrAt = $('hist-sec'); if (fitrAt) fitrAt.before(section); else $('result').after(section);  
      var values = Object.create(null);
      function unitKey() { return unit.value === 'food' ? 'kg' : st.cur; }
      function digits(value) {
        return value.trim().replace(/[٠-٩]/g,function (s) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(s)); })
          .replace(/[۰-۹]/g,function (s) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(s)); }).replace('٫','.').replace(SEPZ.d === ',' ? /,/ : /^$/, '.');  
      }
      function calculate() {
        var foodUnit = unit.value === 'food';
        var precision = foodUnit ? 3 : new Intl.NumberFormat('en-US', {style:'currency',currency:st.cur}).resolvedOptions().maximumFractionDigits;
        var format = new Intl.NumberFormat(NLZ, {minimumFractionDigits:foodUnit ? 0 : precision, maximumFractionDigits:precision});
        var amount = digits(rate.value), count = digits(people.value);
        values[unitKey()] = rate.value;
        var parts = amount.split('.'), validAmount = /^\d+(?:\.\d+)?$/.test(amount) &&
          (parts[1] || '').length <= precision;
        var minor = validAmount ? Number(parts[0] + (parts[1] || '').padEnd(precision,'0')) : 0;
        var validCount = /^\d+$/.test(count) && Number.isSafeInteger(Number(count)) && Number(count) > 0;
        var product = minor * Number(count);
        validAmount = validAmount && minor > 0 && Number.isSafeInteger(minor) && (!validCount || Number.isSafeInteger(product));
        people.setAttribute('aria-invalid',String(!!count && !validCount));
        rate.setAttribute('aria-invalid',String(!!amount && !validAmount));
        total.textContent = validCount && validAmount ? format.format(product / Math.pow(10,precision)) + ' ' + (foodUnit ? food.textContent : curLabel()) : '—';
        save('fitr', { u: unit.value, p: people.value, r: values });  
      }
      function changeUnit() { cash.textContent = curLabel(); rate.value = values[unitKey()] || ''; calculate(); try { fitIns(); } catch (_) {} }
      people.addEventListener('input',calculate); rate.addEventListener('input',calculate);
      unit.addEventListener('change',changeUnit);
      root.addEventListener('fawz-zakat-cur',changeUnit);
      try { if (lang !== 'ar' && settings.whenI18nReady) settings.whenI18nReady().then(function () { cash.textContent = curLabel(); calculate(); try { fitIns(); } catch (_) {} }); } catch (_) {}  
      try { var fs71 = load('fitr', null); if (fs71) { if (fs71.u === 'food' || fs71.u === 'cash') unit.value = fs71.u; if (fs71.p) people.value = fs71.p; if (fs71.r) Object.keys(fs71.r).forEach(function (k) { values[k] = fs71.r[k]; }); rate.value = values[unitKey()] || ''; } } catch (_) {}
      calculate();
    })();
  }

  root.JawnaSettings.on('prayer.hijriAdjust',function(){location.reload();});
   
  try { if (root.JawnaSettings.lang() === 'en') { var iv29 = document.getElementById('invest'), b29 = iv29 && iv29.closest('.j-row') && iv29.closest('.j-row').querySelector('.j-row__body'); if (b29 && b29.children.length > 1) { b29.children[0].textContent = 'Investments'; b29.children[1].textContent = 'Shares and funds'; b29.setAttribute('data-no-i18n', ''); b29.children[0].setAttribute('data-no-i18n', ''); b29.children[1].setAttribute('data-no-i18n', ''); } } } catch (e29) {}
})(typeof window !== 'undefined' ? window : this);
 
 
try { if (window.JawnaSettings && window.JawnaSettings.lang() === 'en') { var jw31 = document.querySelector('#gold-add') && document.querySelector('#gold-add').closest('section') && document.querySelector('#gold-add').closest('section').querySelector('.j-section-footer'); if (jw31) { jw31.setAttribute('data-no-i18n', ''); jw31.textContent = 'Scholars differ on jewelry you wear. Add it if you follow the view that it is due.'  ; } } } catch (e31) {}
