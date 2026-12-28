 
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var S = window.JawnaSettings, UI = window.JawnaUI;
   
  function pclock(d){if(!d||isNaN(d)||!S.place)return S.clock(d);var p=S.place(),tz=p&&p.tz,dz='';try{dz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(_){}if(!tz||!dz||tz===dz||(S.hasTableClock&&S.hasTableClock(d)))return S.clock(d);try{var o={};new Intl.DateTimeFormat('en-US',{hourCycle:'h23',hour:'2-digit',minute:'2-digit',timeZone:tz}).formatToParts(d).forEach(function(x){o[x.type]=x.value;});return S.clock(new Date(2020,0,1,+o.hour%24,+o.minute));}catch(_){return S.clock(d);}}
   
  function hijriPreview() {
    var n=S.get('prayer.hijriAdjust'), seg=$('s-hijri-adjust');
    if(seg.jSet)seg.jSet(String(n));
    seg.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-checked', String(+b.value===n));});
    $('hijri-preview').textContent=S.hijri(new Date());
  }
  $('s-hijri-adjust').addEventListener('change',function(e){S.set('prayer.hijriAdjust',+e.detail.value);hijriPreview();});
  S.on('prayer.hijriAdjust',hijriPreview); hijriPreview();
  function otherCityLabel() { $('v-other-cities').textContent=S.digits(S.get('otherCities').length)+' / 3'; }
  $('r-other-cities').addEventListener('click',function() {
    var body=document.createElement('div'), list=document.createElement('ul'), note=document.createElement('p'), add=document.createElement('button');
    list.className='j-list';note.className='j-section-footer';note.textContent=S.t('حتى 3 مدن بتوقيتها المحلي');
    add.type='button';add.className='j-btn j-btn--secondary';add.textContent=S.t('إضافة مدينة');add.setAttribute('data-add-city','');body.append(list,note,add);
    function draw() {
      list.textContent='';var cities=S.get('otherCities');
      cities.forEach(function(c,i) {
        var li=document.createElement('li'),row=document.createElement('div'),label=document.createElement('span'),name=document.createElement('span'),zone=document.createElement('span'),del=document.createElement('button');
        row.className='j-row';label.className='j-row__body';name.className='j-row__title';name.textContent=S.t(c.name);zone.className='j-row__sub';zone.textContent=(function(tz){try{var p=new Intl.DateTimeFormat(S.lang?S.lang():'en',{timeZone:tz,timeZoneName:'shortOffset'}).formatToParts(new Date()).filter(function(x){return x.type==='timeZoneName';})[0];return p?p.value:tz;}catch(e){return tz;}})(c.tz); 
        del.className='j-icon-btn';del.type='button';del.innerHTML=UI.icon('xmark');del.setAttribute('aria-label',S.t('حذف المدينة')+' '+S.t(c.name));del.setAttribute('data-delete-city',i);
        del.addEventListener('click',function(){var go=function(){S.set('otherCities',S.get('otherCities').filter(function(_,n){return n!==i;}));}; if(UI&&UI.confirm)UI.confirm({title:S.t('حذف المدينة')+' '+S.t(c.name)+'؟',ok:S.t('حذف'),cancel:S.t('إلغاء'),destructive:true}).then(function(ok){if(ok)go();});else go();});label.append(name,zone);row.append(label,del);li.appendChild(row);list.appendChild(li);
      });
      add.disabled=cities.length>=3;
    }
    add.addEventListener('click',function(){if(S.get('otherCities').length>=3)return;S.pickOtherCity(function(c){S.set('otherCities',S.get('otherCities').concat([c]));});});
    var off=S.on('otherCities',draw);draw();UI.sheet({title:S.t('مدن أخرى'),body:body,detents:['medium','large'],onClose:function(){if(typeof off==='function')off();}});
  });
  S.on('otherCities',otherCityLabel);otherCityLabel();
   
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ic(name) { return UI.icon(name); }


   
  try {
    var ref = document.referrer ? new URL(document.referrer) : null;
    if (ref && ref.origin === location.origin && /^\/(islam\/)?prayer\//.test(ref.pathname)) { $('back').href = '/islam/prayer/'; $('back').lastChild.textContent = 'الصلاة'; }  
      [[/^\/(islam\/)?quran\//, '/islam/quran/', 'القرآن'], [/^\/islam\/adhkar\//, '/islam/adhkar/', 'الأذكار'], [/^\/(islam\/)?hadith\//, '/islam/hadith/', 'الحديث']].forEach(function (b) { if (ref && ref.origin === location.origin && b[0].test(ref.pathname)) { $('back').href = b[1]; $('back').lastChild.textContent = b[2]; } });
  } catch (e) {}

   
   
  var PAL_SW = {"white":["#ffffff","#141414","#2e9a66"],"paper":["#f7f8f2","#183c32","#2e8a5c"],"sepia":["#f4ecd8","#3b2c1a","#8d5f27"],"mint":["#e9f4ee","#173a2a","#1d7a52"],"rose":["#f8eeee","#3d2326","#a24a5e"],"lavender":["#f1eff8","#2a2440","#6656c4"],"night":["#1c1c1e","#f2f2f2","#5cc98f"],"black":["#000000","#e8e8e8","#5cc98f"],"navy":["#0f1a2b","#e6ecf5","#d4b06a"],"emerald":["#0f2a22","#e6f2ea","#d4b06a"],"dusk":["#1f1a14","#eadfc8","#d1a85e"]}, PAL_NAMES = {"auto":["تلقائي","Auto"],"white":["أبيض","White"],"paper":["ورقي","Paper"],"sepia":["عتيق","Sepia"],"mint":["نعناعي","Mint"],"rose":["وردي","Rose"],"lavender":["بنفسجي","Lavender"],"night":["ليلي","Night"],"black":["أسود","Black"],"navy":["كحلي","Navy"],"emerald":["زمردي","Emerald"],"dusk":["غسقي","Dusk"]};
  PAL_NAMES.custom = ['مخصص', 'Custom'];
  var pals = $('look-pals');
  function palLabel(k) { var n = PAL_NAMES[k] || [k, k]; if (S.lang && S.lang() === 'en') return n[1]; if (k === 'rose' && S.lang && S.lang() !== 'ar') return 'زهري';   return n[0]; }
  (window.JawnaLab && JawnaLab.on('themeplus') ? ['emerald','navy','black','sepia','rose','white','custom'] : S.PALETTES || []).forEach(function (k) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'look__pal'; b.setAttribute('role', 'radio'); b.dataset.palOpt = k;
    var sw = document.createElement('i'); sw.className = 'sw' + (k === 'auto' ? ' sw-auto' : ''); sw.setAttribute('aria-hidden', 'true'); sw.textContent = (S.lang && !/^(ar|ur|fa|ps|ckb|ug|sd)$/.test(S.lang() || 'ar')) ? 'A' : 'أ';   if (sw.textContent === 'A') sw.style.fontFamily = '"Amiri",serif';  
    if (k === 'custom') { sw.className += ' sw-custom'; sw.textContent = ''; }
    var c = PAL_SW[k]; if (c) { sw.style.background = c[0]; sw.style.color = c[1]; var bar = document.createElement('b'); bar.style.background = c[2]; sw.appendChild(bar); }
    var nm = document.createElement('small'); nm.textContent = palLabel(k);
    b.appendChild(sw); b.appendChild(nm);
    b.addEventListener('click', function () { if (k === 'custom') { var c = FawzCustomPal.getPlus(); FawzCustomPal.savePlus(c.background, c.accent); } else S.set('appearance.palette', k); UI.haptic(); });
    if (pals) pals.appendChild(b);
  });
  function drawLook() {
    var a = S.get('appearance');
    if (pals) pals.querySelectorAll('[data-pal-opt]').forEach(function (b) { var k = b.dataset.palOpt; b.setAttribute('aria-checked', String(k === a.palette)); var n = b.querySelector('small'); if (n) n.textContent = palLabel(k); });    palFit();
  }
   
  var palCv = null;
  var palQ = 0;
  function palFit() {  
    if (palQ || !window.requestAnimationFrame || document.hidden) { if (!palQ) palFitNow(); return; }
    palQ = requestAnimationFrame(function () { palQ = 0; palFitNow(); });
  }
  function palFitNow() {
    if (!pals) return; var labs = pals.querySelectorAll('small'); if (!labs.length) return;
    pals.style.gridTemplateColumns = ''; var cols = [0, 4, 3];
    try { palCv = palCv || document.createElement('canvas').getContext('2d'); } catch (e) { return; }
    for (var i = 0; i < cols.length; i++) {
      if (cols[i]) pals.style.gridTemplateColumns = 'repeat(' + cols[i] + ',minmax(0,1fr))';
      var bad = false;
      Array.prototype.forEach.call(labs, function (n) { n.style.fontSize = ''; var cs = getComputedStyle(n), pcs = getComputedStyle(n.parentNode), w = n.parentNode.clientWidth - parseFloat(pcs.paddingLeft) - parseFloat(pcs.paddingRight) - 2; if (!(w > 0)) return;   var fs = parseFloat(cs.fontSize), wide = 0; palCv.font = cs.fontWeight + ' ' + fs + 'px ' + cs.fontFamily; String(n.textContent || '').split(/\s+/).forEach(function (wd) { if (wd) wide = Math.max(wide, palCv.measureText(wd).width); }); if (wide <= w + 0.5) return; if (cols[i] && wide * 8 / fs <= w) { n.style.fontSize = Math.max(8, Math.floor(fs * w / wide * 4) / 4) + 'px'; return; } bad = true; });
      if (!bad) return;
    }
  }
  if (pals) { window.addEventListener('jawna:i18n-ready', function () { setTimeout(palFit, 50); }); window.addEventListener('resize', palFit); try { new MutationObserver(function () { clearTimeout(palFit.t); palFit.t = setTimeout(palFit, 30); }).observe(pals, { subtree: true, characterData: true, childList: true }); } catch (e) {} }

   
  if (window.JawnaLab && JawnaLab.on('prayone')) {
    var preview = $('preview'), prayerRows = preview && preview.nextElementSibling;
    if (prayerRows && prayerRows.classList.contains('j-list')) {
      var prayerCard = document.createElement('div'); prayerCard.className = 'j-card j-card--flush prayer-one';
      preview.parentNode.insertBefore(prayerCard, preview); preview.classList.remove('j-card');
      prayerCard.appendChild(preview); prayerCard.appendChild(prayerRows);
    }
  }

   
  var HIGHLAT = [
    { value: 'auto', label: 'تلقائي', sub: 'يختار القاعدة المناسبة لموقعك (موصى به)' },
    { value: 'middleofthenight', label: 'منتصف الليل', sub: 'الفجر لا يسبق منتصف الليل، والعشاء لا يتأخر عنه' },
    { value: 'seventhofthenight', label: 'سُبع الليل', sub: 'الفجر في آخر سُبع الليل والعشاء بعد أوله' },
    { value: 'twilightangle', label: 'زاوية الشفق', sub: 'نسبة من الليل بحسب زاوية الفجر والعشاء' }
  ];
  var PNAMES = { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
  var PICONS = { fajr: 'fajr', sunrise: 'sunrise', dhuhr: 'dhuhr', asr: 'asr', maghrib: 'maghrib', isha: 'isha' };
  function isEn() { return !!(S.lang && S.lang() === 'en'); }  
  function methodName(id) { var m = S.METHODS.find(function (x) { return x.id === id; }); return m ? ((isEn() && m.en) || m.name).replace(/ \(.*\)$/, '') : id; }
  function drawPrayer() {
    var p = S.get('prayer'), pl = S.place();
    $('v-place').textContent = S.placeLabel ? S.placeLabel(pl) : (pl.isDefault ? 'قرب العين (تقريبي)' : 'موقعي');  
    var times = window.adhan && S.prayerTimes(window.adhan, pl);
    $('v-method').textContent = times && times.official === 'Official' ? S.officialMethodLabel(times.authority)
      : times && times.estimated ? S.tableLabel('مواقيت تقديرية', 'Estimated times')
      : methodName(p.method === 'Official' ? S.computedMethod(pl) : p.method);
    $('v-highlat').textContent = HIGHLAT.find(function (h) { return h.value === p.highLat; }).label;
    var n = S.PRAYERS.filter(function (k) { return p.adjust[k]; }).length;
    var en75 = false; try { en75 = S.lang() === 'en'; } catch (e) {}  
    if (en75) $('v-adjust').setAttribute('data-no-i18n', ''); else $('v-adjust').removeAttribute('data-no-i18n');
    var lg81 = S && S.lang ? S.lang() : 'ar', k81 = n === 1 ? '{n} وقت' : '{n} أوقات', v81 = lg81 !== 'ar' && !en75 && n && S.t ? S.t(k81) : '';  
    $('v-adjust').textContent = !n ? (en75 ? 'None' : 'بدون') : en75 ? n + (n === 1 ? ' time' : ' times') : v81 && v81 !== k81 ? v81.replace('{n}', n) : lg81 !== 'ar' ? n + (n === 1 ? ' time' : ' times') : n === 1 ? 'وقت واحد' : n === 2 ? 'وقتان' : ar(n) + ' أوقات'; if (lg81 !== 'ar' && n) $('v-adjust').setAttribute('data-no-i18n', ''); else $('v-adjust').removeAttribute('data-no-i18n');
    $('s-madhab').jSet && $('s-madhab').jSet(p.madhab);
     
    var fixed = (times && times.authority) || (p.method === 'UAE' && S.uaeCity && S.uaeCity(pl));
    $('s-madhab').closest('li').hidden = !!fixed; $('r-highlat').closest('li').hidden = !!fixed;
    $('s-clock').jSet && $('s-clock').jSet(p.clock);
    if ($('s-plook') && $('s-plook').jSet) { var lk2 = 'list'; try { lk2 = localStorage.getItem('jawna.prayer.look') === 'strip' ? 'strip' : 'list'; } catch (e) {}   $('s-plook').jSet(lk2); }  
    drawPreview(times);
  }
  function drawPreview(times) {
    var box = $('preview');
    if (!window.adhan) { box.hidden = true; return; }
    var t = times || S.prayerTimes(window.adhan);
    box.innerHTML = S.PRAYERS.map(function (k) { return '<div>' + ic(PICONS[k]) + '<b>' + PNAMES[k] + '</b><bdi dir="ltr">' + pclock(t[k]).replace(/ (AM|PM)$/, '<small> $1</small>') + '</bdi></div>'; }).join('');
    box.setAttribute('aria-label', 'مواقيت اليوم: ' + S.PRAYERS.map(function (k) { return PNAMES[k] + ' ' + pclock(t[k]); }).join('، '));
    pvT = t; markNow();
  }
   
  var pvT = null;
  function markNow() {
    var box = $('preview'); if (!pvT || !box) return;
    var now = Date.now(), cur = -1;
    S.PRAYERS.forEach(function (k, i) { var v = pvT[k]; v = v && v.getTime ? v.getTime() : +v; if (cur < 0 && k !== 'sunrise' && v > now) cur = i; });
    if (cur < 0) cur = 0;  
    [].forEach.call(box.children, function (d, i) { d.classList.toggle('is-now', i === cur); });
  }
  setInterval(function () { if (!document.hidden) markNow(); }, 60000);
  $('r-method').addEventListener('click', function () {
    UI.pick({ title: 'طريقة الحساب', value: S.get('prayer.methodAuto') ? 'auto' : S.get('prayer.method'), options: S.methodOptions(), detents: ['large'],  
      footer: isEn() ? 'For the UAE: pick official Awqaf timetables and your city or area.' : 'للإمارات: اختر الجداول الرسمية للأوقاف وحدد مدينتك أو منطقتك.' }).then(S.chooseMethod);
  });
  $('r-highlat').addEventListener('click', function () {
    UI.pick({ title: 'خطوط العرض العالية', value: S.get('prayer.highLat'), options: HIGHLAT, detents: ['fit'], footer: 'تفيد في البلاد الشمالية حيث لا يغيب الشفق صيفًا.' }).then(function (v) { if (v) S.set('prayer.highLat', v); });
  });
  $('r-place').addEventListener('click', function () {
    if (S.pickPlace) { S.pickPlace(function () { drawPrayer(); }); return; }
    var pl = S.place();
    var box = document.createElement('div');
    box.innerHTML = '<ul class="j-list has-icons">' +
      '<li><button class="j-row" type="button" data-act="gps">' + '<span class="j-row__icon" style="--c:var(--j-c-blue)">' + ic('location-arrow') + '</span><span class="j-row__body"><span class="j-row__title">استخدم موقعي الحالي</span><span class="j-row__sub">يُقرَّب إلى نحو كيلومتر ويُحفظ على جهازك فقط</span></span></button></li>' +
      '<li><button class="j-row" type="button" data-act="uae" aria-selected="' + (!!pl.isDefault) + '"><span class="j-row__icon" style="--c:var(--j-c-gray)">' + ic('map') + '</span><span class="j-row__body"><span class="j-row__title">قرب العين (تقريبي)</span></span>' + UI.icon('check', 'j-row__check') + '</button></li></ul>' +
      '<p class="j-section-footer" id="gps-msg"></p>';
    var sh = UI.sheet({ title: 'الموقع', body: box, detents: ['fit'] });
    box.querySelector('[data-act="uae"]').addEventListener('click', function () { try { localStorage.removeItem('jawna-alarm-place'); } catch (e) {} drawPrayer(); sh.close(); UI.toast('المواقيت للإمارات'); });
    box.querySelector('[data-act="gps"]').addEventListener('click', function () {
      var msg = box.querySelector('#gps-msg');
      if (!navigator.geolocation) { msg.textContent = 'هذا الجهاز لا يدعم تحديد الموقع.'; return; }
      msg.textContent = 'جارٍ تحديد موقعك…';
      navigator.geolocation.getCurrentPosition(function (pos) {
        var p = { lat: Math.round(pos.coords.latitude * 100) / 100, lon: Math.round(pos.coords.longitude * 100) / 100 };
        try { localStorage.setItem('jawna-alarm-place', JSON.stringify(p)); } catch (e) {}
        drawPrayer(); sh.close(); UI.toast('تم تحديث الموقع', { icon: 'location' });
      }, function () { msg.textContent = 'تعذر تحديد الموقع. اسمح للتطبيق باستخدام موقعك من إعدادات المتصفح.'; }, { timeout: 15000, maximumAge: 600000 });
    });
  });
  $('r-adjust').addEventListener('click', function () {
    var adj = S.get('prayer.adjust'), wrap = document.createElement('div');
    wrap.className = 'adj';
    wrap.innerHTML = '<ul class="j-list has-icons">' + S.PRAYERS.map(function (k) {
      return '<li><div class="j-row"><span class="j-row__icon j-row__icon--soft">' + ic(PICONS[k]) + '</span><span class="j-row__body"><span class="j-row__title">' + PNAMES[k] + '</span><span class="j-row__sub" data-t="' + k + '"></span></span>' +
        '<div class="j-stepper" data-k="' + k + '" data-min="-30" data-max="30" data-value="' + adj[k] + '" data-format="signed" aria-label="تعديل ' + PNAMES[k] + ' بالدقائق"><button data-step="-1"></button><output></output><button data-step="1"></button></div></div></li>';
    }).join('') + '</ul><p class="j-section-footer">' + (isEn() ? 'In minutes, from −30 to +30. Use it to match your mosque’s timetable.' : 'بالدقائق، من −٣٠ إلى +٣٠. استخدمه لمطابقة تقويم مسجدك.') + '</p>'   +
      '<ul class="j-list" style="margin-top:16px"><li><button class="j-row j-row--center" type="button" id="adj-reset">إعادة الضبط</button></li></ul>';
    function times() { if (!window.adhan) return; var t = S.prayerTimes(window.adhan); wrap.querySelectorAll('[data-t]').forEach(function (e) { e.innerHTML = '<bdi dir="ltr"></bdi>'; e.firstChild.textContent = pclock(t[e.dataset.t]); }); }
    UI.sheet({ title: 'تعديل الأوقات', body: wrap, detents: ['large'], done: 'تم' });
    UI.wire(wrap);
    wrap.addEventListener('change', function (e) { var st = e.target.closest('.j-stepper'); if (!st) return; S.set('prayer.adjust.' + st.dataset.k, e.detail.value); times(); });
    wrap.querySelector('#adj-reset').addEventListener('click', function () { wrap.querySelectorAll('.j-stepper').forEach(function (st) { st.jSet(0); }); S.set('prayer.adjust', { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 }); times(); });
    times();
  });
   
  (function () {
    var IQ = S.iqama, anchor = $('r-adjust'); if (!IQ || !anchor) return;
    var T = IQ.T, CHEV = '<svg class="ji j-row__chev" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-chevron-right"/></svg>';
    var li = document.createElement('li');
    li.innerHTML = '<button class="j-row" type="button" id="r-iqama"><span class="j-row__icon" style="--c:var(--j-c-gold)">' + ic('clock') + '</span><span class="j-row__body"><span class="j-row__title"></span></span><span class="j-row__value" id="v-iqama"></span>' + CHEV + '</button>';
    li.querySelector('.j-row__title').textContent = T('أوقات الإقامة', 'Iqama times');
    var ref = anchor.closest('li'); ref.parentNode.insertBefore(li, ref.nextSibling);
    function draw() {
      var c = IQ.conf();
      $('v-iqama').textContent = !c.on ? T('متوقفة', 'Off') : (c.known ? IQ.countryName(c.cc) : T('عامة', 'Standard')) + (Object.keys(c.custom).length ? T(' · معدّلة', ' · edited') : '');
    }
    draw(); S.on('prayer', draw);
    function pname(k) { return S.lang() === 'en' ? S.t(PNAMES[k]) : PNAMES[k]; }
    $('r-iqama').addEventListener('click', function () {
      var c = IQ.conf(), wrap = document.createElement('div'); wrap.className = 'adj';
      var where = c.known ? T('الافتراضي حسب أوقاف ', 'Defaults from ') + IQ.countryName(c.cc) + (S.lang && S.lang() === 'en' ? ' official mosque times' : '')   : T('أوقات عامة، عدّلها لتطابق مسجدك.', 'Standard times. Edit them to match your mosque.');
      wrap.innerHTML = '<ul class="j-list"><li><div class="j-row j-row--stack"><span class="j-row__body"><span class="j-row__title" id="iq-l"></span>' +
        '<div class="j-seg" id="iq-on" aria-labelledby="iq-l"><button value="1"></button><button value="0"></button></div></span></div></li></ul>' +
        '<p class="j-section-footer" id="iq-where"></p>' +
        '<ul class="j-list has-icons" style="margin-top:12px">' + IQ.FIVE.map(function (k) {
          return '<li><div class="j-row"><span class="j-row__icon j-row__icon--soft">' + ic(PICONS[k]) + '</span><span class="j-row__body"><span class="j-row__title" data-n="' + k + '"></span><span class="j-row__sub" data-d="' + k + '"></span></span>' +
            '<div class="j-stepper" data-k="' + k + '" data-min="0" data-max="90" data-value="' + c.min[k] + '"><button data-step="-1"></button><output></output><button data-step="1"></button></div></div></li>';
        }).join('') + '</ul><p class="j-section-footer" id="iq-unit"></p>' +
        '<ul class="j-list" style="margin-top:12px"><li><label class="j-row"><span class="j-row__body"><span class="j-row__title" id="iq-jt"></span><span class="j-row__sub" id="iq-js"></span></span><input type="time" class="iq-time" id="iq-jumua"></label></li></ul>' +
        '<ul class="j-list" style="margin-top:16px"><li><button class="j-row j-row--center" type="button" id="iq-reset"></button></li></ul>';
      var q = function (sel) { return wrap.querySelector(sel); };
      q('#iq-l').textContent = T('عدّ تنازلي للإقامة بعد الأذان', 'Iqama countdown after the adhan');
      var ar79 = !S.lang || S.lang() === 'ar'; q('#iq-on').children[0].textContent = ar79 ? 'تشغيل' : T('مفعّل', 'On'); q('#iq-on').children[1].textContent = ar79 ? 'إيقاف' : T('معطّل', 'Off');  
      q('#iq-where').textContent = where;
      IQ.FIVE.forEach(function (k) {
        q('[data-n="' + k + '"]').textContent = pname(k);
        q('[data-d="' + k + '"]').textContent = T('الافتراضي ', 'Default ') + c.def[k] + T(' د', ' min') + (k === 'dhuhr' ? T(' · ليس يوم الجمعة', ' · not on Friday') : '');
        q('.j-stepper[data-k="' + k + '"]').setAttribute('aria-label', T('دقائق الإقامة بعد أذان ', 'Iqama minutes after the adhan of ') + pname(k));
      });
      q('#iq-unit').textContent = T('بالدقائق بعد الأذان. 0 = بلا عدّ للإقامة في هذه الصلاة.', 'Minutes after the adhan. 0 = no iqama countdown for that prayer.');
      q('#iq-jt').textContent = T('وقت الجمعة (الخطبة)', 'Jumuah time (khutbah)');
      q('#iq-js').textContent = c.def.jumua ? T('في الإمارات الخطبة 12:45 في كل المساجد', 'In the UAE the khutbah is at 12:45 in every mosque') : T('اختياري: موعد الخطبة في مسجدك', 'Optional: your mosque\'s khutbah time');
      q('#iq-jumua').value = c.jumua || '';
      q('#iq-reset').textContent = T('استعادة الافتراضي', 'Restore defaults');
      IQ.FIVE.forEach(function (k) {
        var old = q('.j-stepper[data-k="' + k + '"]').closest('li'), added = IQ.controls(k, false);
        old.appendChild(added);
      });
      q('#iq-jumua').closest('li').appendChild(IQ.controls('jumua', false));
      wrap.insertBefore(IQ.controls(null, true), q('#iq-reset').closest('ul'));
      UI.sheet({ title: T('أوقات الإقامة', 'Iqama times'), body: wrap, detents: ['large'], done: T('تم', 'Done') });
      UI.wire(wrap);
      q('#iq-on').jSet && q('#iq-on').jSet(c.on ? '1' : '0');
      q('[data-iq-lead]').jSet && q('[data-iq-lead]').jSet(String(c.lead));
      q('#iq-on').addEventListener('change', function (e) { S.set('prayer.iqama.on', e.detail.value === '1'); });
      wrap.addEventListener('change', function (e) { var st = e.target.closest && e.target.closest('.j-stepper'); if (!st || !e.detail) return; S.set('prayer.iqama.min.' + st.dataset.k, e.detail.value); });
      q('#iq-jumua').addEventListener('change', function () { var v = q('#iq-jumua').value; S.set('prayer.iqama.jumua', /^\d\d:\d\d$/.test(v) ? v : (c.def.jumua ? 'off' : '')); });
      q('#iq-reset').addEventListener('click', function () {
        S.set('prayer.iqama', { on: true, min: { fajr: null, dhuhr: null, asr: null, maghrib: null, isha: null }, jumua: '', fixed: { fajr: '', dhuhr: '', asr: '', maghrib: '', isha: '', jumua: '' }, alerts: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false, jumua: false }, lead: 5 });
        var c2 = IQ.conf();
        wrap.querySelectorAll('.j-stepper').forEach(function (st) { st.jSet(c2.min[st.dataset.k]); });
        q('#iq-on').jSet && q('#iq-on').jSet('1'); q('#iq-jumua').value = c2.jumua || '';
        wrap.querySelectorAll('[data-iq-alert]').forEach(function (n) { n.checked = false; });
        wrap.querySelectorAll('[data-iq-fixed]').forEach(function (n) { n.value = ''; n.nextSibling.hidden = true; });
        q('[data-iq-lead]').jSet && q('[data-iq-lead]').jSet('5');
        UI.haptic && UI.haptic();
      });
    });
  })();
  $('s-madhab').addEventListener('change', function (e) { S.set('prayer.madhab', e.detail.value); });
  $('s-clock').addEventListener('change', function (e) { S.set('prayer.clock', e.detail.value); });
  if ($('s-plook')) $('s-plook').addEventListener('change', function (e) { try { localStorage.setItem('jawna.prayer.look', e.detail.value === 'list' ? 'list' : 'strip'); } catch (x) {} try { sessionStorage.removeItem('jawna.tabs.snap'); } catch (x) {} });  

   
  if ($('s-len')) $('s-len').addEventListener('change', function (e) { S.set('hadith.length', e.detail.value); });

   
  try {
    var rem = JSON.parse(ls('jawna.reminders') || 'null'), on = 0;
    if (rem) Object.keys(rem).forEach(function (k) { if (rem[k] && rem[k].on) on++; });
    $('v-rem').textContent = on ? ar(on) + ' مفعّلة' : 'متوقفة';
  } catch (e) {}

   

  var uiLanguages = [{code:'ar',native:'العربية',en:'Arabic',flag:'🇦🇪',dir:'rtl'},{code:'en',native:'English',en:'English',flag:'🇬🇧',dir:'ltr'}];
  var uiLanguagesReady = fetch('/islam/i18n/ui-langs.json?v=d509449bd3ef').then(function (r) { if (!r.ok) throw new Error('Languages'); return r.json(); }).then(function (j) { if (j && Array.isArray(j.languages)) uiLanguages = j.languages; return uiLanguages; }).catch(function () { return uiLanguages; });
   
  (function () {
    var LN = { ar: 'العربية', en: 'English' };
    var v = $('v-lang'), cur = S.get('ui.lang');
    if (v) { v.textContent = LN[cur] || cur; v.setAttribute('dir', ['ar','ur','fa','ps','ku','sd','ug','pa'].indexOf(cur) >= 0 ? 'rtl' : 'ltr'); }
    uiLanguagesReady.then(function (list) { var l = list.filter(function (x) { return x.code === cur; })[0]; if (v && l) { v.textContent = l.native; v.setAttribute('lang', l.code); v.setAttribute('data-no-i18n',''); } });
    var sub = $('r-lang') && $('r-lang').querySelector('.j-row__sub'); if (sub) sub.textContent = cur === 'en' ? 'اللغة' : 'Language';
    var row = $('r-lang'); if (!row) return;
    row.addEventListener('click', function () {
      if (window.JawnaLab && JawnaLab.on('langone')) { openLanguage(); return; }
      uiLanguagesReady.then(function (list) { return UI.pick({ title: isEn() ? 'Language' : 'اللغة · Language', value: S.get('ui.lang'), detents: ['fit'], options: list.map(function (l) { return {value:l.code,label:l.flag + '  ' + l.native,sub:l.code === 'en' ? 'الإنجليزية' : l.en}; }) }); }).then(function (lang) {
        if (!lang || lang === S.get('ui.lang')) return;
         
        if (lang === 'en' && window.JawnaTr && !window.JawnaTr.lang()) { window.JawnaTr.set('en'); try { localStorage.setItem('jawna.content.tr.auto', '1'); } catch (e) {} }
        S.set('ui.lang', lang);  
      });
    });
  })();

   
   
  var TR = window.JawnaTr;
  function drawTr() {
    var v = $('v-tr'); if (!v) return;
    var code = TR ? TR.lang() : '';
    v.removeAttribute('dir'); v.removeAttribute('lang');
    if (!code) { v.textContent = 'بدون'; return; }
    TR.entry(code).then(function (e) {
      if (TR.lang() !== code) return;
      v.textContent = e ? e.name : 'بدون';
      if (e) { v.setAttribute('dir', e.dir); v.setAttribute('lang', e.code); }
    });
  }
  if (!TR || window.FawzOpen) { TR = null; var trRow = $('content-tr'); if (trRow) trRow.hidden = true; }
  else {
    $('r-tr').addEventListener('click', function () {
      var row = this; row.setAttribute('aria-busy', 'true');
      TR.index().then(function (list) {
        row.removeAttribute('aria-busy');
        if (!list.length) { UI.toast('تعذّر تحميل قائمة اللغات', { icon: 'wifi-off' }); return; }
        var opts = [{ value: '', label: 'بدون ترجمة', sub: 'العربية فقط (الافتراضي)' }].concat(list.map(function (e) {
          return { value: e.code, label: e.name, sub: isEn() ? (e.machine ? 'Machine translation · may contain errors' : '') : [e.ar, e.machine ? 'ترجمة آلية · قد تحتوي على أخطاء' : ''].filter(Boolean).join(' · ') };  
        }));
        UI.pick({ title: 'ترجمة المحتوى', value: TR.lang(), options: opts, detents: ['fit'],
          footer: 'تظهر الترجمة تحت التفسير المختصر ومعاني الكلمات في المصحف، وتحت نصوص الأحاديث وعناوين الفهرس. الآيات والواجهة تبقى بالعربية.' })
          .then(function (v) {
            if (v === undefined || v === TR.lang()) return;
            TR.set(v); drawTr();
            UI.toast(v ? 'ستظهر الترجمة تحت النصوص' : 'أُوقفت الترجمة', { icon: v ? 'check-circle' : 'xmark' });
          });
      });
    });
    TR.on(drawTr);
    drawTr();
     
    if (location.hash === '#content-tr') setTimeout(function () {
      if (window.JawnaLab && JawnaLab.on('langone')) { openLanguage(); return; }
      var li = $('content-tr'); if (!li) return;
      li.scrollIntoView({ block: 'center' }); li.classList.add('is-flash');
      setTimeout(function () { li.classList.remove('is-flash'); }, 1600);
    }, 250);
  }

   
  var languageSheet = null;
  function openLanguage() {
    if (languageSheet) return;
    var box = document.createElement('div'), en = isEn(); box.setAttribute('data-no-i18n', '');
    box.innerHTML = '<ul class="j-list"><li><label class="j-row"><span class="j-row__body"><span class="j-row__title"></span></span><select class="jt-select" id="language-app"><option value="ar" class="jo-native" lang="ar">🇦🇪 العربية</option><option value="en" class="jo-native" lang="en">🇬🇧 English</option></select></label></li><li><label class="j-row"><span class="j-row__body"><span class="j-row__title"></span></span><select class="jt-select" id="language-content"></select></label></li></ul><p class="j-section-footer" id="language-info"></p><p class="j-section-footer" id="language-details" hidden></p><button type="button" class="j-btn j-btn--primary j-btn--block" id="language-save" style="margin-top:16px"></button>';
    var app = box.querySelector('#language-app'), content = box.querySelector('#language-content'), save = box.querySelector('#language-save');
    var titles = box.querySelectorAll('.j-row__title'); titles[0].textContent = en ? 'App language' : 'لغة التطبيق'; titles[1].textContent = en ? 'Translation' : 'الترجمة';  
    uiLanguagesReady.then(function (list) { app.textContent = ''; list.forEach(function (l) { var o = document.createElement('option'); o.value = l.code; o.textContent = l.flag + ' ' + l.native; o.className = 'jo-native'; o.lang = l.code; app.appendChild(o); });   app.value = S.get('ui.lang'); });
    app.setAttribute('aria-label', titles[0].textContent); content.setAttribute('aria-label', titles[1].textContent); app.value = S.get('ui.lang');
    box.querySelector('#language-info').textContent = en ? 'Content translation is automatic and appears under the tafsir and hadith. Quran verses stay in Arabic; the Arabic text is the reference.' : 'ترجمة المحتوى آلية تظهر تحت التفسير والأحاديث. الآيات تبقى بالعربية، والنص العربي هو المرجع.';  
    box.querySelector('#language-details').textContent = en ? 'Translation appears below the concise tafsir, Quran word meanings, hadith texts and index titles. Quran verses stay in Arabic.' : 'تظهر الترجمة تحت التفسير المختصر ومعاني الكلمات في المصحف، وتحت نصوص الأحاديث وعناوين الفهرس. الآيات تبقى بالعربية.';
    save.textContent = en ? 'Save' : 'حفظ'; save.disabled = true; content.disabled = true;
    var off = document.createElement('option'); off.value = ''; off.textContent = en ? 'No translation' : 'بدون ترجمة'; content.appendChild(off);
    languageSheet = UI.sheet({ title: en ? 'Language' : 'اللغة',   body: box, detents: ['fit'], onClose: function () { languageSheet = null; } });
    (TR ? TR.index() : Promise.resolve([])).then(function (list) {
      list.forEach(function (e) { var o = document.createElement('option'); o.value = e.code; var pub = e.items && e.items.quran && e.items.quran.editions && e.items.quran.machine === false; o.textContent = e.name + (e.machine && !pub ? (en ? ' · Machine translation' : S.t(' · ترجمة آلية')) : '');   content.appendChild(o); });
      content.value = TR ? TR.lang() : ''; content.disabled = !TR; save.disabled = false;
      if (list.some(function (e) { return e.items && e.items.quran && e.items.quran.editions; })) box.querySelector('#language-info').textContent = en ? 'Quran meanings use published editions. Hadith translations show their source or an AI label. Quran verses stay in Arabic; the Arabic text is the reference.' : S.t('ترجمات معاني القرآن منشورة، والأحاديث تُعرض بمصدرها أو بوسم الترجمة الآلية. النص العربي هو المرجع.');
      if (TR && !list.length) box.querySelector('#language-details').hidden = false, box.querySelector('#language-details').textContent = en ? 'Could not load translation languages. Close and try again.' : 'تعذّر تحميل قائمة لغات الترجمة. أغلق وحاول مرة أخرى.';
       
      if (TR && !list.length && TR.lang()) content.disabled = true;
    }).catch(function () { save.disabled = false; box.querySelector('#language-details').hidden = false; box.querySelector('#language-details').textContent = en ? 'Could not load translation languages.' : 'تعذّر تحميل قائمة لغات الترجمة.'; });
    save.addEventListener('click', function () {
      if (TR && !content.disabled) TR.set(content.value);
      var lang = app.value; languageSheet.close();
      if (lang !== S.get('ui.lang')) S.set('ui.lang', lang);
      else drawTr();
    });
  }
  if (window.JawnaLab && JawnaLab.on('langone')) {
    $('content-tr').hidden = true;
    $('r-lang').querySelector('.j-row__title').textContent = isEn() ? 'Language' : (S.lang && S.lang() === 'ar') ? 'اللغة' : 'اللغة والترجمة';    
    var rlSub = $('r-lang').querySelector('.j-row__sub'); var rlOne27 = isEn() || (S.lang && S.lang() === 'ar'); rlSub.textContent = rlOne27 ? '' : 'لغة التطبيق وترجمة المحتوى'; rlSub.hidden = rlOne27;  
    if (location.hash === '#language') setTimeout(openLanguage, 250);
  }

   
  (function () { var row = $('downloads-entry'), label = $('downloads-label'), OFF = window.FawzNative && FawzNative.offline; if (label) label.textContent = S.lang() === 'en' ? 'Downloads' : 'التنزيلات'; if (row && OFF && OFF.available) row.hidden = false; })();

   
   
  var adTap = $('s-adhkar-tap');
  function drawAdhkarTap() {
    var value; try { value = JSON.parse(ls('jawna.adhkar.tapArea')); } catch (_) {}
    value = value === 'counter' ? 'counter' : 'screen';
    var en = S.lang() === 'en'; $('h-adhkar-tap').textContent = en ? 'Adhkar' : 'الأذكار'; $('l-adhkar-tap').textContent = en ? 'Tap to count' : 'العدّ بالنقر';
    adTap.querySelector('[value="screen"]').textContent = en ? 'Whole screen' : 'كامل الشاشة'; adTap.querySelector('[value="counter"]').textContent = en ? 'Counter only' : 'العداد فقط';
    if (adTap.jSet) adTap.jSet(value);
  }
  adTap.addEventListener('change', function (e) { try { localStorage.setItem('jawna.adhkar.tapArea', JSON.stringify(e.detail.value === 'counter' ? 'counter' : 'screen')); } catch (_) {} });
  addEventListener('storage', function (e) { if (!e.key || e.key === 'jawna.adhkar.tapArea') drawAdhkarTap(); });
  function drawAll() { drawAdhkarTap(); drawLook(); drawPrayer(); $('s-len') && $('s-len').jSet && $('s-len').jSet(S.get('hadith.length')); }
  S.on('*', drawAll);
   
  window.addEventListener('jawna-place', function () { drawPrayer(); }); window.addEventListener('jawna-prayer-table', function () { drawPrayer(); });
  if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', drawLook);
  drawAll();
})();
;   
(function () {
  var d = document, b = d.getElementById('jt-editor'), J = window.JawnaTabs, S = window.JawnaSettings, UI = window.JawnaUI;
  if (!b || !J) return;
  var T = function (a, e) { try { return S && S.lang && S.lang() === 'en' ? e : a; } catch (_) { return a; } };
  b.innerHTML = '<section class="j-section fz-tabrow"><ul class="j-list has-icons"><li><button class="j-row" type="button" id="r-tabs">' +
    '<span class="j-row__icon" style="--c:var(--j-c-purple)"><svg class="ji" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-grid"/></svg></span>' +
    '<span class="j-row__body"><span class="j-row__title" data-no-i18n></span></span>' +
    '<svg class="ji j-row__chev" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-chevron-right"/></svg></button></li></ul></section>';
  var row = d.getElementById('r-tabs'), tt = row.querySelector('.j-row__title');
  function lab() { tt.textContent = T('\u0634\u0631\u064a\u0637 \u0627\u0644\u062a\u0628\u0648\u064a\u0628', 'Tab bar'); }
  lab(); try { if (S && S.on) S.on('ui.lang', lab); } catch (_) {}
  var sh = null;
  function open() {
    if (sh) return;
    var box = d.createElement('div'); box.className = 'fz-tabsheet';
    J.mountEditor(box);
    var st = d.head.lastElementChild;  
    if (st && st.tagName === 'STYLE' && !st.id) { st.setAttribute('data-fz-tabrow', ''); Array.prototype.forEach.call(d.querySelectorAll('style[data-fz-tabrow]'), function (x) { if (x !== st) x.remove(); }); }
    if (S && S.translateTree) S.translateTree(box);
    if (!UI || !UI.sheet) { b.appendChild(box); row.closest('section').hidden = true; sh = box; return; }
    sh = UI.sheet({ title: T('\u0634\u0631\u064a\u0637 \u0627\u0644\u062a\u0628\u0648\u064a\u0628', 'Tab bar'), body: box, detents: ['large'], done: T('\u062a\u0645', 'Done'), onClose: function () { sh = null; } });
  }
  row.addEventListener('click', open);
  J.onLong = open;
  function fromHash() { if (location.hash !== '#tabs') return; try { history.replaceState(history.state, '', location.pathname + location.search); } catch (_) {} setTimeout(open, 80); }
  fromHash(); window.addEventListener('hashchange', fromHash);
})();
 
(function () {
  var d = document, S = window.JawnaSettings, C = window.Capacitor;
  function T(ar, en) { return S && S.lang && S.lang() === 'en' ? en : ar; }
  var r = d.getElementById('r-widgets'), app = d.getElementById('r-widgets-app');

  if (r && C && C.isNativePlatform && C.isNativePlatform()) { r.hidden = false; app.hidden = true; }
   
  r.querySelector('.j-row__sub').textContent = T('اختر شكل الودجات وصورتك للشاشة الرئيسية', 'Choose widget styles and your photo for the home screen');
  app.querySelector('.j-row__title').textContent = T('الودجات متاحة في التطبيق', 'Home screen widgets');  
  app.querySelector('.j-row__sub').textContent = T('في تطبيق المطوع', 'In the Al Mutawwa app');  
  try { var WT = {"am":["የመነሻ ገጽ ዊጀቶች","በAl Mutawwa መተግበሪያ ውስጥ"],"az":["Ana ekran vidjetləri","Al Mutawwa tətbiqində"],"bn":["হোম স্ক্রিন উইজেট","Al Mutawwa অ্যাপে"],"bs":["Widgeti na početnom ekranu","U aplikaciji Al Mutawwa"],"de":["Startbildschirm-Widgets","In der App Al Mutawwa"],"es":["Widgets de inicio","En la app Al Mutawwa"],"fa":["ویجت‌های صفحه اصلی","در برنامه المطوع"],"fr":["Widgets d’écran d’accueil","Dans l’app Al Mutawwa"],"gu":["હોમ સ્ક્રીન વિજેટ","Al Mutawwa ઍપમાં"],"ha":["Widget na allon gida","A cikin manhajar Al Mutawwa"],"hi":["होम स्क्रीन विजेट","Al Mutawwa ऐप में"],"id":["Widget layar utama","Di aplikasi Al Mutawwa"],"it":["Widget della schermata Home","Nell’app Al Mutawwa"],"kk":["Басты экран виджеттері","Al Mutawwa қолданбасында"],"ku":["Wîdgetên ekrana sereke","Di sepana Al Mutawwa de"],"ky":["Башкы экран виджеттери","Al Mutawwa колдонмосунда"],"ml":["ഹോം സ്ക്രീൻ വിജറ്റുകൾ","Al Mutawwa ആപ്പിൽ"],"ms":["Widget skrin utama","Dalam aplikasi Al Mutawwa"],"nl":["Widgets voor beginscherm","In de app Al Mutawwa"],"pa":["ਹੋਮ ਸਕ੍ਰੀਨ ਵਿਜੇਟ","Al Mutawwa ਐਪ ਵਿੱਚ"],"pl":["Widżety ekranu głównego","W aplikacji Al Mutawwa"],"ps":["د کور پردې ویجټونه","د المطوع اپ کې"],"pt":["Widgets da tela inicial","No app Al Mutawwa"],"ru":["Виджеты на главный экран","В приложении Al Mutawwa"],"sd":["هوم اسڪرين ويجيٽ","المطوع ايپ ۾"],"so":["Widget-yada shaashadda hore","Gudaha app-ka Al Mutawwa"],"sq":["Widget-et e ekranit kryesor","Në aplikacionin Al Mutawwa"],"sw":["Wijeti za skrini ya mwanzo","Katika programu ya Al Mutawwa"],"ta":["முகப்புத் திரை விட்ஜெட்கள்","Al Mutawwa ஆப்பில்"],"te":["హోమ్ స్క్రీన్ విడ్జెట్‌లు","Al Mutawwa యాప్‌లో"],"tg":["Виҷетҳои экрани асосӣ","Дар барномаи Al Mutawwa"],"th":["วิดเจ็ตหน้าจอหลัก","ในแอป Al Mutawwa"],"tl":["Mga widget sa home screen","Sa Al Mutawwa app"],"tr":["Ana ekran widget'ları","Al Mutawwa uygulamasında"],"ug":["باش ئېكران كىچىك قوراللىرى","المطوع ئەپىدە"],"ur":["ہوم اسکرین ویجٹس","المطوع ایپ میں"],"uz":["Bosh ekran vidjetlari","Al Mutawwa ilovasida"],"vi":["Tiện ích màn hình chính","Trong ứng dụng Al Mutawwa"],"yo":["Àwọn wíjẹ́ẹ̀tì ojú-iwé àkọ́kọ́","Nínú áàpù Al Mutawwa"],"zh":["主屏幕小组件","在 Al Mutawwa 应用中"]}[S.lang()]; if (WT) { app.querySelector('.j-row__title').textContent = WT[0]; app.querySelector('.j-row__sub').textContent = WT[1]; app.setAttribute('data-no-i18n', ''); } } catch (e) {}  
   
   
})();
 


(function () {
  'use strict';
  var d = document, q = d.getElementById('ss-q'), res = d.getElementById('ss-res'), main = d.querySelector('.j-main');
  if (!q || !res || !main) return;
  var S = window.JawnaSettings;
  function en() { try { return !!(S && S.lang && S.lang() === 'en'); } catch (e) { return false; } }
  function T(a, b) { return en() ? b : a; }
  function fold(s) {
    return String(s || '').toLowerCase().replace(/[ً-ٰٟـۖ-ۭ]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 0x660); })
      .replace(/[«»"'’.,،؛:·—–()&\-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function txt(n) { return n ? (n.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
   
  var dict = null, rev = null;
  function loadDict() {
    if (dict) return;
    dict = {}; rev = {};
    var url = '/islam/i18n/ui-en.json';
    try { (performance.getEntriesByType('resource') || []).forEach(function (e) { if (/\/islam\/i18n\/ui-en\.json/.test(e.name)) url = e.name; }); } catch (e) {}
    fetch(url).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) {
      dict = j || {}; Object.keys(dict).forEach(function (k) { if (typeof dict[k] === 'string') rev[dict[k].toLowerCase()] = k; });
      if (q.value) run();
    }).catch(function () {});
  }
  function other(label) { if (!dict) return ''; return en() ? (rev[label.toLowerCase()] || '') : (typeof dict[label] === 'string' ? dict[label] : ''); }

   
  var SYN = {
    'r-lang': 'لغه الواجهه عربي انجليزي english arabic language ui',
    'r-tr': 'ترجمه translation translate تفسير حديث',
    'look-theme': 'لون الوان ابيض ورقي عتيق نعناعي وردي بنفسجي ليلي اسود كحلي زمردي غسقي white paper sepia mint rose lavender night black navy emerald dusk palette colour color مظهر ثيم ليلي داكن فاتح نهاري وضع dark light night mode theme appearance',
    'tints': 'لون الوان accent colour color tint زمردي فيروزي ازرق نيلي ذهبي وردي',
    'r-place': 'موقع مدينه دوله gps location city country',
    'r-method': 'مواقيت طريقه الحساب مذهب حساب calculation method prayer times',
    's-madhab': 'مذهب العصر حنفي شافعي الجمهور asr madhab hanafi shafi juristic',
    'r-highlat': 'خطوط العرض high latitude',
    'r-adjust': 'تعديل دقائق تقديم تاخير مواقيت adjust offset minutes',
    'r-iqama': 'اقامه الجمعه iqama jumuah friday',
    's-clock': 'ساعه 12 24 تنسيق ارقام time format clock digits',
    's-plook': 'طريقة العرض شكل مظهر نمط واجهة المواقيت افقي عمودي قائمة display look style layout prayer times list vertical horizontal',
    'v-rem': 'تذكير تنبيه اشعار اشعارات reminder notification alert',
    '/islam/alarm/': 'اذان تنبيه صوت منبه adhan azan alarm sound notification',
    '/islam/reminders/': 'تذكير تنبيه اشعار reminder notification',
    'r-widgets': 'ودجت ويدجت widget home screen',
    'r-widgets-app': 'ودجت ويدجت widget home screen download app',
    's-adhkar-tap': 'أذكار اذكار العد النقر الشاشة العداد adhkar tap count whole screen counter',
    's-len': 'حديث طول hadith length',
    'dl-list': 'تنزيل تحميل حذف offline download delete',
    'dl-all': 'تنزيل تحميل download all',
    'r-export': 'تصدير نسخ احتياطي export backup',
    'f-import': 'استيراد import restore',
    'r-cache': 'مسح ذاكره مؤقته cache clear',
    'r-wipe': 'حذف مسح delete erase wipe reset',
    'r-tabs': 'تبويب تبويبات شريط tabs tab bar start page صفحه البدايه'  
  };
   
  var Q = { ar: 'إعدادات المصحف', en: 'Quran page settings', href: '/islam/quran/?settings=1' };
  var AL = { ar: 'الأذان والمنبّه', en: 'Adhan & alarm', href: '/islam/alarm/' };
  var RM = { ar: 'التذكيرات', en: 'Reminders', href: '/islam/reminders/' };
  var WG = { ar: 'الودجات', en: 'Widgets', href: '/islam/widgets/', native: 1 };
  var TS = { ar: 'التسميع', en: 'Recitation check', href: '/islam/tasmee/?go=1' };
  var HD = { ar: 'الحديث', en: 'Hadith', href: '/islam/hadith/' };
  var IQ = { ar: 'أوقات الإقامة', en: 'Iqama times', open: 'r-iqama' };
  var AD = { ar: 'تعديل الأوقات يدويًا', en: 'Adjust times manually', open: 'r-adjust' };
  function E(sec, ar, en, syn) { return { sec: sec, ar: ar, en: en, syn: syn || '' }; }
  var STATIC = [
    E(Q, 'الخط', 'Script', 'خط المصحف حفص شهرزاد اميري عتيق font'),
    E(Q, 'حجم الخط — العربية', 'Font size — Arabic', 'حجم الخط تكبير تصغير font size text size'),
    E(Q, 'حجم الخط — الترجمة', 'Font size — translation', 'حجم الخط font size'),
    E(Q, 'لون الآيات', 'Verse color', 'لون تجويد color colour tajweed'),
    E(Q, 'شكل رقم الآية', 'Verse number style', 'الارقام ارقام دائره نجمه ورده مثمن numbers digits'),
    E(Q, 'طريقة القراءة', 'Reading mode', 'تمرير تلقائي ايه ايه متصل scroll auto scroll'),
    E(Q, 'تخطيط المصحف', 'Mushaf layout', 'عرض النص افقي عمودي صفحات layout pages'),
    E(Q, 'وضع الحفظ', 'Memorization mode', 'حفظ اخفاء hifz memorize'),
    E(Q, 'التفاسير والترجمات', 'Tafsirs & translations', 'تفسير ترجمه tafsir translation'),
    E(Q, 'النطق اللاتيني', 'Transliteration', 'لاتيني transliteration latin'),
    E(Q, 'إدارة التنزيلات', 'Manage downloads', 'تنزيل تحميل حذف التلاوات القراء offline download delete audio storage مساحه'),
    E(Q, 'تنزيل السورة', 'Download surah', 'تنزيل تحميل download offline audio'),
    E(IQ, 'تشغيل الإقامة', 'Iqama on/off', 'اقامه عد تنازلي countdown'),
    E(IQ, 'دقائق الإقامة لكل صلاة', 'Iqama minutes per prayer', 'فجر ظهر عصر مغرب عشاء دقائق minutes'),
    E(IQ, 'إقامة الجمعة', 'Jumuah iqama', 'جمعه friday jumua'),
    E(AD, 'دقائق كل صلاة', 'Minutes per prayer', 'فجر شروق ظهر عصر مغرب عشاء تقديم تاخير offset'),
    E(AL, 'الأذان عند دخول الوقت', 'Adhan at prayer time', 'اذان تنبيه صوت اشعار adhan azan notification sound'),
    E({ ar: AL.ar, en: AL.en, href: AL.href + '#adhan-options' }, 'صوت الأذان ومدته واهتزازه', 'Adhan sound, length & vibration', 'صوت مؤذن قارئ sound muezzin reciter voice'),
    E(AL, 'المنبهات', 'Alarms', 'منبه استيقاظ فجر alarm wake'),
    E(AL, 'مهمة الإيقاف', 'Stop task', 'مهمه ايقاف صعوبه mission dismiss'),
    E(AL, 'الغفوة', 'Snooze', 'غفوه snooze'),
    E(AL, 'رفع الصوت تدريجيًا', 'Gradual volume', 'صوت تدريجي volume fade'),
    E(RM, 'أذكار الصباح', 'Morning adhkar', 'اذكار تذكير reminder'),
    E(RM, 'أذكار المساء', 'Evening adhkar', 'اذكار تذكير reminder'),
    E(RM, 'سورة الكهف يوم الجمعة', 'Al-Kahf on Friday', 'كهف جمعه friday'),
    E(RM, 'الصلاة على النبي ﷺ يوم الجمعة', 'Salawat on Friday', 'صلاه النبي جمعه'),
    E(RM, 'صيام الاثنين والخميس', 'Monday & Thursday fasting', 'صيام صوم fast'),
    E(RM, 'صيام الأيام البيض', 'White days fasting', 'صيام صوم fast'),
    E(RM, 'ورد القرآن اليومي', 'Daily Quran portion', 'ورد قران wird'),
    E(RM, 'ورد الحفظ اليومي', 'Daily memorization', 'حفظ ورد hifz'),
    E(RM, 'قبل الصلاة', 'Before prayer', 'قبل الاذان تنبيه before adhan'),
    E(WG, 'نمط الودجات', 'Widget style', 'ودجت نمط ثيم widget theme'),
    E(WG, 'صورة الودجات', 'Widget picture', 'صوره خلفيه picture background'),
    E(WG, 'لون تمييز الودجات', 'Widget accent color', 'لون color colour'),
    E(WG, 'أرقام الودجات', 'Widget digits', 'ارقام عربيه هنديه digits numbers'),
    E(TS, 'التسميع على جهازك', 'Recitation check on your device', 'تسميع جهاز دون انترنت offline on device'),
    E(TS, 'التعرّف الدقيق مع التشكيل', 'Precise recognition with tashkeel', 'تشكيل دقيق tashkeel'),
    E(TS, 'التوقف عند الخطأ', 'Stop at a mistake', 'خطا توقف mistake'),
    E(TS, 'تنبيه صوتي خفيف', 'Soft sound alert', 'تنبيه صوت sound'),
    E(TS, 'اهتزاز', 'Vibration', 'اهتزاز vibrate haptic'),
    E(TS, 'تسجيل الصوت للمراجعة', 'Record audio for review', 'تسجيل record'),
    E(TS, 'خطة الحفظ', 'Memorization plan', 'حفظ خطه plan'),
    E(HD, 'طول عرض الحديث', 'Hadith display length', 'حديث طول قصير كامل موجز hadith length short full')
  ];

    function TL(ar, en, href, sa, se, syn) { return { sec: { ar: sa, en: se, href: href }, ar: ar, en: en, syn: syn }; }
  STATIC.push(
    TL('السبحة', 'Tasbih', '/islam/adhkar/#tasbih', 'السبحة', 'Tasbih', 'سبحه تسبيح عداد tasbih counter beads dhikr'),
    TL('وردي اليومي', 'My daily wird', '/islam/adhkar/#wird', 'الأذكار', 'Adhkar', 'ورد يومي قائمه متابعه wird daily checklist'),
    TL('دليل الحج والعمرة', 'Hajj and Umrah guide', '/islam/hajj/', 'الأذكار', 'Adhkar', 'حج عمره طواف سعي مناسك hajj umrah tawaf'),
    TL('مساعد الحفظ', 'Hifz assistant', '/islam/hifz/', 'القرآن', 'Quran', 'حفظ مراجعه خطه اختبار hifz memorize plan review quiz'),
    TL('التسميع', 'Tasmee', '/islam/tasmee/?go=1', 'القرآن', 'Quran', 'تسميع تلاوه اخطاء ميكروفون recite mistakes microphone'),
    TL('كلمة كلمة', 'Word by word', '/islam/quran/?words=1'  , 'القرآن', 'Quran', 'كلمه استماع نطق صوت word listen pronunciation'),
    TL('الحفظ بالإخفاء', 'Memorize by hiding', '/islam/quran/?hifz=1', 'القرآن', 'Quran', 'اخفاء حفظ hide memorize'),
    TL('الحفظ بالتلاوة', 'Memorize by reciting', '/islam/quran/?hifz=1&recite=1', 'القرآن', 'Quran', 'تلاوه حفظ recite memorize'),
    TL('التقويم الهجري', 'Hijri calendar', '/islam/calendar/', 'الصلاة', 'Prayer', 'تقويم هجري تاريخ مناسبات رمضان عيد calendar hijri date ramadan eid'),
    TL('المنبّه', 'Alarm', '/islam/alarm/', 'الصلاة', 'Prayer', 'منبه استيقاظ فجر alarm wake fajr'),
    TL('القبلة', 'Qibla', '/islam/qibla/', 'الصلاة', 'Prayer', 'قبله بوصله كعبه اتجاه qibla compass kaaba direction'),
    TL('المساجد القريبة', 'Nearby mosques', '/islam/mosques/', 'الصلاة', 'Prayer', 'مسجد مساجد قريب خريطه mosque mosques nearby map')
  );
    var TB = { ar: 'شريط التبويب', en: 'Tab bar', open: 'r-tabs' };
  STATIC.push(E(TB, 'إضافة تبويب', 'Add a tab', 'اضافه تبويب add tab'), E(TB, 'إزالة تبويب', 'Remove a tab', 'ازاله حذف تبويب remove tab'), E(TB, 'ترتيب التبويبات', 'Reorder tabs', 'ترتيب تحريك reorder move order'), E(TB, 'صفحة البداية', 'Start page', 'بدايه فتح start open'), E(TB, 'استعادة التبويبات الافتراضية', 'Restore default tabs', 'استعاده افتراضي restore default reset'));
  function visible(n) { for (; n && n !== main; n = n.parentElement) { if ((n.hidden && n.getAttribute('aria-labelledby') !== 'h-prayer') || n.classList.contains('ss-keep')) return false; } return !!n; }
  function head(sec) { var h = sec && sec.querySelector('.j-section-header'); return h ? txt(h).replace(/\s*·.*$/, '') : ''; }
  function secOf(n) { return head(n.closest('.j-section')) || T('عام', 'General'); }
  function synFor(n) {
    var out = '';
    Object.keys(SYN).forEach(function (id) { var e = id.charAt(0) === '/' ? n.querySelector('a[href="' + id + '"]') : d.getElementById(id); if (e && (e === n || n.contains(e))) out += ' ' + SYN[id]; });
    return out;
  }
  function domIndex() {
    var list = [], seen = [];
    function add(label, sec, el, extra) {
      if (!label || !el || seen.indexOf(el) >= 0) return; seen.push(el);
      list.push({ label: label, sec: sec, el: el, key: fold(label + ' ' + other(label) + ' ' + sec + ' ' + other(sec) + ' ' + (extra || '') + synFor(el)), lk: fold(label + ' ' + other(label)) });
    }
    main.querySelectorAll('.j-section-header').forEach(function (h) { if (visible(h)) add(txt(h).replace(/\s*·.*$/, ''), T('قسم', 'Section'), h, ''); });
    var look = main.querySelector('.look');
    if (look && visible(look)) {
      var lsec = secOf(look), modes = look.querySelector('.look__modes');
      if (modes) add(lsec + ': ' + Array.prototype.map.call(modes.querySelectorAll('[data-theme-opt] , [data-pal-opt]'), txt).join(' / '), lsec, modes, SYN['look-theme']);
      var tl = look.querySelector('.look__tint'); if (tl) add(txt(tl.querySelector('.look__label')), lsec, tl, SYN.tints);
    }
    main.querySelectorAll('.j-row').forEach(function (r) {
      if (!visible(r)) return;
      var t = r.querySelector('.j-row__title'), label = t ? txt(t) : txt(r);
      if (!label || label.length > 80) return;
      var extra = txt(r.querySelector('.j-row__sub')) + ' ' + Array.prototype.map.call(r.querySelectorAll('.j-seg button'), function (b) { var x = txt(b); return x + ' ' + other(x); }).join(' ');
      add(label, secOf(r), r.closest('li') || r, extra);
    });
    return list;
  }
  function staticIndex() {
    var wv = d.getElementById('r-widgets'), native = !!(wv && !wv.hidden);
    return STATIC.filter(function (e) { return !e.sec.native || native; }).map(function (e) {
      return { label: T(e.ar, e.en), sec: T(e.sec.ar, e.sec.en), href: e.sec.href, open: e.sec.open, key: fold(e.ar + ' ' + e.en + ' ' + e.sec.ar + ' ' + e.sec.en + ' ' + e.syn), lk: fold(e.ar + ' ' + e.en) };
    });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var items = [];
  function run() {
    var raw = q.value, f = fold(raw);
    main.classList.toggle('ss-on', !!f);
    res.hidden = !f;
    if (!f) { res.textContent = ''; items = []; return; }
    var words = f.split(' ');
    items = domIndex().concat(staticIndex()).filter(function (it) {
      if (!words.every(function (w) { return it.key.indexOf(w) >= 0; })) return false;
      var p = it.lk.indexOf(f);
      it.sc = (p === 0 ? 0 : p > 0 ? 1 : words.every(function (w) { return it.lk.indexOf(w) >= 0; }) ? 2 : 3) + (it.href ? 0.5 : 0);
      return true;
    }).sort(function (a, b) { return a.sc - b.sc; }).slice(0, 40);
    if (!items.length) {
      res.innerHTML = '<p class="ss-empty">' + esc(T('لا توجد إعدادات تطابق «', 'No settings match “') + raw.trim() + T('»', '”')) + '<br>' + esc(T('جرّب كلمة أخرى، مثل: أذان، خط، ليلي.', 'Try another word, like adhan, font or dark.')) + '</p>';
      return;
    }
    var chev = '<svg class="ji j-row__chev" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-chevron-right"/></svg>';
    res.innerHTML = '<section class="j-section"><h2 class="j-section-header">' + esc(T('النتائج', 'Results')) + '</h2><ul class="j-list">' + items.map(function (it, i) {
      return '<li><button type="button" class="j-row"' + (it.href && /\/tasmee\//.test(it.href) ? ' data-tasmee-href="' + esc(it.href) + '"' : '') + ' data-i="' + i + '"><span class="j-row__body"><span class="j-row__title">' + esc(it.label) + '</span><span class="j-row__sub">' + esc(it.sec) + (it.href ? ' · ' + esc(T('صفحة أخرى', 'another page')) : '') + '</span></span>' + chev + '</button></li>';
    }).join('') + '</ul></section>';
  }
  function go(it) {
    if (it.href) { location.href = it.href; return; }
    var t = it.el || (it.open && d.getElementById(it.open));
    t = t && (t.closest('li') || t);
    q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); run(); q.blur();
    if (!t || !t.isConnected) return;
    if (t.closest('[aria-labelledby="h-prayer"]')) location.hash = 'h-prayer';
    setTimeout(function () {
      try { t.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { t.scrollIntoView(); }
      t.classList.remove('ss-hit'); void t.offsetWidth; t.classList.add('ss-hit');
      setTimeout(function () { t.classList.remove('ss-hit'); }, 1900);
      if (it.open) { var b = d.getElementById(it.open); if (b) setTimeout(function () { b.click(); }, 500); }
    }, 40);
  }
  var tmr = 0;
  q.addEventListener('input', function () { loadDict(); clearTimeout(tmr); tmr = setTimeout(run, 60); });
  q.addEventListener('focus', loadDict);
  q.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && items[0] && q.value) { e.preventDefault(); go(items[0]); }
    else if (e.key === 'Escape') { q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); run(); }
  });
  res.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (b && items[+b.dataset.i]) go(items[+b.dataset.i]); });
  function labels() {
    q.placeholder = T('ابحث في الإعدادات', 'Search settings'); q.setAttribute('aria-label', q.placeholder);
    var c = d.querySelector('.ss-box .j-search__clear'); if (c) c.setAttribute('aria-label', T('مسح', 'Clear'));
  }
  labels();
  try { if (S && S.on) S.on('ui.lang', function () { labels(); if (q.value) run(); }); } catch (e) {}
})();
 
 
(function () {
  'use strict';
  var S = window.JawnaSettings, UI = window.JawnaUI; if (!S || !UI || !S.SAVERS) return;
  var $ = function (id) { return document.getElementById(id); };
  var T = function (a, e) { return S.lang && S.lang() === 'en' ? e : a; };
  var IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  function labels() {
    if ($('look-black-l')) $('look-black-l').textContent = T('أسود', 'Black');
    var bt = document.querySelector('[data-theme-opt="black"]'); if (bt) bt.setAttribute('aria-label', T('أسود (OLED)', 'Black (OLED)'));
    if ($('look-auto-l')) $('look-auto-l').textContent = T('أسود تام (OLED) في الوضع الداكن', 'True black (OLED) when dark');
    if ($('h-saver')) $('h-saver').textContent = T('البطارية', 'Battery');
    if ($('saver-l')) $('saver-l').textContent = T('توفير البطارية', 'Battery saver');
    var sb = $('saver-seg') ? $('saver-seg').querySelectorAll('button') : []; if (sb.length === 2) { sb[0].textContent = T('إيقاف', 'Off'); sb[1].textContent = T('تشغيل', 'On'); }  
  }
  function draw() {
    var a = S.get('appearance'), p = S.get('power') || {}, auto = $('look-auto'), sw = $('look-black-auto');
    if (auto) auto.hidden = a.theme !== 'system'; if (sw) sw.checked = !!a.black;
    if (p.saver === 'auto') { S.set('power.saver', 'off'); return; }   var seg = $('saver-seg'); if (seg && seg.jSet) seg.jSet(p.saver === 'on' ? 'on' : 'off');
    var f = $('saver-f'); if (f) {
      var txt = T('يوقف الحركات غير الضرورية والتمويه، والبوصلة المباشرة في بطاقة الخريطة.', 'Turns off non-essential motion and blur, and the live compass on the map card.') + ' ' +
        (IOS ? T('تلقائي: يعمل مع وضع الطاقة المنخفضة في آيفون (لا يتيح آيفون نسبة البطارية للتطبيق).', 'Auto: follows iPhone Low Power Mode (iPhone does not share the battery level with the app).')
             : T('تلقائي: يعمل إذا قلّت البطارية عن ٢٠٪، أو عن ٣٠٪ دون شحن.', 'Auto: on below 20% battery, or below 30% when not charging.'));
      if (p.saver === 'auto') txt += ' ' + (S.saver() ? T('يعمل الآن.', 'On now.') : T('متوقف الآن.', 'Off now.'));
      f.textContent = txt;
    }
  }
  if ($('look-black-auto')) $('look-black-auto').addEventListener('change', function (e) { S.set('appearance.black', !!e.target.checked); UI.haptic(); });
  if ($('saver-seg')) { UI.wire($('saver-sec')); $('saver-seg').addEventListener('change', function (e) { if (e.detail && e.detail.value) S.set('power.saver', e.detail.value); }); }
  labels(); draw(); S.on('*', function () { labels(); draw(); }); window.addEventListener('jawna-saver', draw);
})();

 

 
 

 
(function () {
  var d = document, C = window.Capacitor, S = window.JawnaSettings;
  var native = C && C.isNativePlatform && C.isNativePlatform();
  var platform = native && C.getPlatform && C.getPlatform();
  var android = platform === 'android', ios = platform === 'ios';
  var P = native && C.Plugins && C.Plugins.JawnaAlarm;
  var CP = android && C.Plugins && C.Plugins.FawzCar;
  var Q = native && C.Plugins && C.Plugins.FawzQuick;
  var car = {}, dream = null, source = null, digits = 'latin', quickSupported = false, alarm = null;
  function el(id) { return d.getElementById(id); }
  function en() { return S && S.lang() === 'en'; }
  function text(ar, english) { return en() ? english : ar; }
  function invoke(plugin, method, args) {
    if (!plugin || typeof plugin[method] !== 'function') return Promise.reject(new Error('Unavailable'));
    return Promise.resolve().then(function () { return plugin[method](args || {}); });
  }
  function draw() {
    d.querySelectorAll('[data-native-settings] [data-ar]').forEach(function (n) {
      if (n.getAttribute('role') === 'radiogroup') n.setAttribute('aria-label', n.dataset[en() ? 'en' : 'ar']);
      else n.textContent = n.dataset[en() ? 'en' : 'ar'];
    });
    el('car-settings').hidden = !CP;
    d.querySelectorAll('#car-settings li').forEach(function (r) { r.hidden = !CP || (r.id !== 'car-on-row' && car.on === false); });  
    d.querySelectorAll('[data-car-key]').forEach(function (n) { n.checked = car[n.dataset.carKey] !== false; });
    if (d.activeElement !== el('car-name')) el('car-name').value = car.name || '';
    el('dream-section').hidden = !android || !dream;
    if (android && dream) {
      d.querySelectorAll('#dream-section li').forEach(function (r) { r.hidden = false; });
      el('dream-settings-row').hidden = dream.systemDreamAvailable === false;
      el('dream-force-row').hidden = !dream.systemDreamAvailable;
      el('dream-force').checked = !!dream.force;
      el('dream-fallback-xiaomi-row').hidden = !/xiaomi|redmi|poco/i.test(dream.brand);
      el('dream-fallback-honor-row').hidden = !/honor|huawei/i.test(dream.brand);
      el('dream-fallback-status').textContent = dream.overlayGranted ? text('مسموح', 'Granted') : text('يلزم السماح', 'Permission required');
      var hint = el('dream-overlay-hint');
      hint.hidden = !!dream.overlayGranted || !source || source.fromPlay !== false || source.sdk < 33;
      hint.textContent = text('مثبت من خارج Play؟ افتح معلومات التطبيق ← ⋮ ← «السماح بالإعدادات المقيدة» ثم فعّل الإذن.', 'Installed outside Play? Open App info → ⋮ → Allow restricted settings, then turn it on.');
      d.querySelectorAll('#dream-digits button').forEach(function (b) { b.setAttribute('aria-checked', String(b.value === digits)); });
    }
    el('quick-controls-row').hidden = !quickSupported;
    el('native-alert-settings').hidden = !android && !quickSupported && !(ios && alarm && alarm.alarmKit);
    el('quick-controls-help').textContent = ios ? text('أضف القبلة والأذكار والسبحة والقرآن من معرض مركز التحكم.', 'Add Qibla, Adhkar, Tasbih and Quran from the Control Center gallery.') : text('أضف أزرار المطوع من تعديل لوحة الإعدادات السريعة.', 'Add Al Mutawwa tiles by editing Quick Settings.');
    el('alarm-access-row').hidden = !ios || !alarm || !alarm.alarmKit;
    el('alarm-access-help').textContent = alarm && alarm.authorized ? text('مسموح · منبّه المهمة يعمل حتى في الوضع الصامت.', 'Allowed · mission alarms can ring even on silent.') : text(alarm && alarm.authorization === 'denied' ? 'إذن المنبهات مرفوض. افتح إعدادات iPhone ← المطوع ← المنبهات.' : 'اسمح بإذن المنبهات. من دونه لا يضمن الرنين مع قفل الهاتف.', alarm && alarm.authorization === 'denied' ? 'Alarms permission denied. Open iPhone Settings → Al Mutawwa → Alarms.' : 'Allow Alarms permission. Ringing with the phone locked needs this permission.');

  }
  function refresh() {
    if (CP) invoke(CP, 'get').then(function (r) { car = r; draw(); }).catch(function () {});
    if (android) {
      invoke(P, 'getDreamFallbackStatus').then(function (r) { dream = r; draw(); }).catch(function () {});
      invoke(P, 'getDreamDigits').then(function (r) { digits = r.digits === 'arabic' ? 'arabic' : 'latin'; draw(); }).catch(function () {});
      invoke(P, 'installSource').then(function (r) { source = r; draw(); }).catch(function () {});
    }
    if (Q) invoke(Q, 'isSupported').then(function (r) { quickSupported = !!r.supported; draw(); }).catch(function () {});
    if (ios) invoke(P, 'loudStatus').then(function (r) { alarm = r; draw(); }).catch(function () {});
  }
  function carSet(patch) { invoke(CP, 'set', patch).then(function (r) { car = r; draw(); }).catch(function () {}); }
  d.querySelectorAll('[data-car-key]').forEach(function (n) { n.addEventListener('change', function () { var patch = {}; patch[n.dataset.carKey] = n.checked; carSet(patch); }); });
  var nameTimer;
  el('car-name').addEventListener('input', function () { clearTimeout(nameTimer); nameTimer = setTimeout(function () { carSet({ name: el('car-name').value.trim() }); }, 600); });
  el('car-name').addEventListener('change', function () { clearTimeout(nameTimer); carSet({ name: this.value.trim() }); });
  el('dream-settings').addEventListener('click', function (e) { if (e.target.closest('#dream-settings-row')) invoke(P, 'openDreamSettings').catch(function () {}); });
  d.querySelectorAll('#dream-digits button').forEach(function (b) { b.addEventListener('click', function () { invoke(P, 'setDreamDigits', { digits: b.value }).then(refresh).catch(function () {}); }); });
  el('dream-force').addEventListener('change', function () { invoke(P, 'setDreamForceFallback', { enabled: this.checked }).then(refresh).catch(refresh); });
  [['battery', 'requestBatteryExemption'], ['overlay', 'openOverlaySettings'], ['xiaomi', 'openXiaomiPopupSettings'], ['honor', 'openAutostartSettings'], ['options', 'openDreamFallbackOptions'], ['preview', 'testDreamFallback']].forEach(function (entry) {
    el('dream-fallback-' + entry[0]).addEventListener('click', function () { invoke(P, entry[1]).then(refresh).catch(function () {}); });
  });
  el('alarm-access').addEventListener('click', function () { invoke(P, alarm && alarm.authorization === 'denied' ? 'openAppSettings' : 'loudAccess', {alarms:true}).then(refresh).catch(function () {}); });
  d.addEventListener('visibilitychange', function () { if (!d.hidden) refresh(); });
  window.addEventListener('storage', draw); if (S) S.on('*', draw);
  draw(); refresh();
})();

 
(function () {
  if (!window.JawnaLab || !JawnaLab.on('themeplus')) return;
  var d = document, S = JawnaSettings, C = FawzCustomPal, box = d.createElement('div'); box.className = 'themeplus-pickers'; box.setAttribute('data-no-i18n', '');
  box.innerHTML = '<label><span></span><input type="color" id="themeplus-bg"></label><label><span></span><input type="color" id="themeplus-accent"></label><p class="fzc__sub"></p>';
  d.getElementById('cpal-body').appendChild(box);
  var bg = box.querySelector('#themeplus-bg'), accent = box.querySelector('#themeplus-accent');
  function draw() {
    var en = S.lang() === 'en', c = C.getPlus(); bg.value = c.background; accent.value = c.accent;
    box.querySelectorAll('span')[0].textContent = en ? 'Background color' : 'لون الخلفية'; box.querySelectorAll('span')[1].textContent = en ? 'Accent color' : 'لون التمييز';
    box.querySelector('p').textContent = en ? 'The accent starts with the automatic color and is adjusted for readable contrast.' : 'يبدأ لون التمييز باللون التلقائي ويُضبط عند الحاجة ليبقى النص مقروءًا.';
    bg.setAttribute('aria-label', en ? 'Background color' : 'لون الخلفية'); accent.setAttribute('aria-label', en ? 'Accent color' : 'لون التمييز');
  }
  function save() { C.savePlus(bg.value, accent.value); draw(); }
  bg.addEventListener('input', save); accent.addEventListener('input', save); S.on('appearance', draw); S.on('ui', draw); window.addEventListener('storage', draw); draw();
})();

 
(function () {
  var d = document, S = JawnaSettings, T = FawzTextScale;
  var sizeSection = d.getElementById('font-section'), range = d.getElementById('fzc-r');
  var fontSection = d.getElementById('font-each-sec'), opts = d.getElementById('font-each-opts');
  var reset = d.getElementById('fzc-reset');
  function text(ar, en) { return S.lang() === 'en' ? en : ar; }
  function read(k) { try { return localStorage.getItem(k) || ''; } catch (_) { return ''; } }
  function fonts() { try { return JSON.parse(read('jawna.fontsections') || '{}') || {}; } catch (_) { return {}; } }
  function sections(sel) {
    var old = sel.value, cat = JawnaTabs.catalog, ids = Object.keys(cat).filter(function (k) { return k !== 'quran'; });
    sel.textContent = ''; ids = [''].concat(ids, ['other']);
    ids.forEach(function (id) { var o = d.createElement('option'); o.value = id; o.textContent = !id ? text('الكل', 'Everything') : id === 'other' ? text('الرئيسية والأقسام الأخرى', 'Home and other sections') : cat[id][S.lang() === 'en' ? 4 : 3]; sel.appendChild(o); });
    sel.value = old || ''; sel.setAttribute('aria-label', text('القسم', 'Section'));
  }
  function drawSize(drag) { if (typeof drag !== 'number') drag = null;
    if (drag == null && szV != null) return szApply();
    var id = sizeSection.value, value = drag != null ? drag : Math.round((id ? T.sections()[id] || T.get() : T.get()) * 100);
    range.min = '85'; range.max = '200'; range.step = '5'; range.value = value;
    var pv = value + '%', pl = S.lang && S.lang(); if (pl && pl !== 'ar' && pl !== 'en') try { pv = new Intl.NumberFormat(pl === 'ku' ? 'ckb' : pl === 'pa' ? 'pa-Arab' : pl, { style: 'percent', numberingSystem: 'latn' }).format(value / 100); } catch (e) {}  
    d.getElementById('fzc-v').textContent = pv; range.setAttribute('aria-valuetext', pv);
    range.setAttribute('aria-label', text('حجم الخط', 'Text size'));
    reset.hidden = !id && value === 100;
    reset.textContent = id ? text('الرجوع إلى الكل', 'Reset to Everything') : text('إعادة الحجم الأصلي', 'Reset text size');
  }
  function drawFont() {
    var id = fontSection.value, value = id ? fonts()[id] || '' : read('jawna.font') || 'def';
    opts.textContent = ''; opts.setAttribute('aria-label', text('الخط', 'Font'));
    [['', 'اتباع الكل', 'Follow Everything'], ['def', 'الافتراضي', 'Default'], ['naskh', 'نسخ', 'Naskh'], ['sans', 'حديث', 'Modern'], ['kufi', 'كوفي', 'Kufi']].forEach(function (f) {
      if (!id && !f[0]) return;
      var b = d.createElement('button'); b.type = 'button'; b.className = 'j-btn j-btn--sm j-btn--gray'; b.setAttribute('role', 'radio'); b.dataset.v = f[0]; b.textContent = text(f[1], f[2]);
      b.setAttribute('aria-checked', String(value === f[0]));
      if (/^(naskh|sans|kufi)$/.test(f[0]) && /[\u0600-\u06ff]/.test(b.textContent)) b.style.fontFamily = '"Fawz ' + f[0] + '",system-ui,sans-serif';  
      b.addEventListener('click', function () {
        try { if (!fontSection.value) localStorage.setItem('jawna.font', f[0] === 'def' ? '' : f[0]);
          else { var a = fonts(); if (f[0]) a[fontSection.value] = f[0]; else delete a[fontSection.value]; localStorage.setItem('jawna.fontsections', JSON.stringify(a)); }
        } catch (_) {} JawnaLab.apply(); drawFont();
      }); opts.appendChild(b);
    });
    if (window.requestAnimationFrame && !d.hidden) requestAnimationFrame(fitFont); else fitFont(); setTimeout(fitFont, 400);  
  }
   
  function fitFont() { opts.classList.remove('f2'); var over = Array.prototype.some.call(opts.children, function (b) { return b.scrollWidth > b.clientWidth + 1; }); if (over) opts.classList.add('f2'); }
  window.addEventListener('jawna:i18n-ready', function () { setTimeout(fitFont, 50); });
  function labels() {
    sections(sizeSection); sections(fontSection);
    d.getElementById('font-each-t').textContent = text('الخط', 'Font');
    d.getElementById('fzc-s').textContent = text('اختر الكل أو قسمًا لتغيير حجم نص التطبيق.', 'Pick Everything or one section');
    drawSize(); drawFont();
  }
  sizeSection.addEventListener('change', drawSize); fontSection.addEventListener('change', drawFont);
   
  var szT = 0, szV = null, szS = '';
  function szApply() { clearTimeout(szT); szT = 0; if (szV == null) return; var k = szV, id = szS; szV = null; if (id) T.setSection(id, k); else T.set(k); drawSize(); }
  range.addEventListener('input', function () { szV = +range.value / 100; szS = sizeSection.value; drawSize(+range.value); clearTimeout(szT); szT = setTimeout(szApply, 150); });
  range.addEventListener('change', szApply);
  reset.addEventListener('click', function () { if (sizeSection.value) T.setSection(sizeSection.value, ''); else T.set(1); drawSize(); });
  window.addEventListener('storage', function () { drawSize(); drawFont(); }); window.addEventListener('touchend', function () { setTimeout(drawSize, 80); }); S.on('ui', labels); labels();
  var requested = new URLSearchParams(location.search).get('section');
  if (requested && requested !== 'quran' && Array.from(sizeSection.options).some(function (o) { return o.value === requested; })) { sizeSection.value = requested; fontSection.value = requested; drawSize(); drawFont(); }
})();

 
(function () {
  var d = document, S = JawnaSettings, main = d.querySelector('main'), section = d.getElementById('h-prayer').closest('section');
  var entry = d.createElement('section'); entry.className = 'j-section'; entry.id = 'prayer-settings-entry';
  entry.innerHTML = '<ul class="j-list has-icons"><li><a class="j-row" href="#h-prayer"><span class="j-row__icon" style="--c:var(--j-c-green)">' + JawnaUI.icon('clock') + '</span><span class="j-row__body"><span class="j-row__title" data-no-i18n></span></span>' + JawnaUI.icon('chevron-right', 'j-row__chev') + '</a></li></ul>';
  main.insertBefore(entry, main.querySelector('section'));
  var back = d.getElementById('back'), savedHref = back.href, savedHidden = back.hidden, savedText = back.lastElementChild.textContent;
  var title = d.querySelector('.j-largetitle'), navTitle = d.querySelector('.j-nav__title');
  var hidden = new Map();
  function draw() {
    if (/^#(?:h-quran|r-quranset|quran)$/.test(location.hash)) { location.replace('/islam/quran/?settings=1'); return; }
    var on = /^#(?:h-prayer|prayer|r-place|r-method|r-highlat|r-adjust|r-iqama|r-other-cities|s-hijri-adjust|s-madhab|s-clock|s-plook)$/.test(location.hash);
    entry.querySelector('.j-row__title').textContent = S.lang() === 'en' ? 'Prayer times' : 'مواقيت الصلاة';
    if (on) {
      Array.from(main.children).forEach(function (n) { if (n === section || n.matches('script,style,.j-nav-spacer')) return; if (!hidden.has(n)) hidden.set(n, n.hidden); n.hidden = true; });
      section.hidden = false; back.hidden = false; back.href = '#'; back.lastElementChild.textContent = S.lang() === 'en' ? 'Settings' : 'الإعدادات';
    } else {
      hidden.forEach(function (value, n) { n.hidden = value; }); hidden.clear(); section.hidden = true;
      back.href = savedHref; back.hidden = savedHidden; back.lastElementChild.textContent = savedText === 'القائمة' && S.lang() === 'en' ? 'Menu' : savedText;  
    }
    if (navTitle) navTitle.textContent = on ? (S.lang() === 'en' ? 'Prayer times' : 'مواقيت الصلاة') : (S.lang() === 'en' ? 'Settings' : 'الإعدادات');
    var hp32 = d.getElementById('h-prayer'); if (hp32) hp32.classList.toggle('j-sr', on);  
  }
  window.addEventListener('hashchange', function () { draw(); window.scrollTo(0,0); }); S.on('ui', draw); draw();
})();

 
(function(){var sw=document.getElementById('quick-switch');if(!sw||!window.FawzQuick)return;
function paint(){var en=window.JawnaSettings&&JawnaSettings.lang()==='en';sw.checked=FawzQuick.on();sw.setAttribute('aria-label',en?'Quick mode':'الوضع السريع');document.querySelectorAll('#quick-sec [data-ar]').forEach(function(n){n.textContent=n.getAttribute(en?'data-en':'data-ar');});}
sw.addEventListener('change',function(){FawzQuick.set(sw.checked);});window.addEventListener('fawzquickchange',paint);if(window.JawnaSettings)JawnaSettings.on('ui',paint);paint();})();

 
(function(){var pals=document.getElementById('look-pals');if(!pals)return;var sec=pals.closest('section');if(!sec)return;
var K='fawz.heropic',KO='fawz.heropic.own',S=window.JawnaSettings,UI=window.JawnaUI;
function en(){return !!(S&&S.lang&&S.lang()!=='ar');}
var P=[['','تلقائي','Theme'],['makkah','مكة','Makkah'],['madinah','المدينة','Madinah'],['desert','الصحراء','Desert'],['courtyard','الأندلس','Andalus'],['lanterns','فوانيس','Lanterns'],['dark','المسجد','Mosque'],['green','زمردي','Emerald'],['navy','كحلي','Navy'],['antique','عتيق','Sepia'],['sage','نعناعي','Mint'],['pink','وردي','Rose'],['own','صورتي','My photo']];
var HERO_PICS={"makkah":"/islam/home/tiles/pics/makkah.jpg?v=841997932549","madinah":"/islam/home/tiles/pics/madinah.jpg?v=26db88cb41fc","desert":"/islam/home/tiles/pics/desert.jpg?v=28d721420c29","courtyard":"/islam/home/tiles/pics/courtyard.jpg?v=9a7723b38c19","lanterns":"/islam/home/tiles/pics/lanterns.jpg?v=417530839400","dark":"/islam/home/tiles/dark/banner.jpg?v=aa3ac1e0442c","green":"/islam/home/tiles/green/banner.jpg?v=49ac4c7352aa","navy":"/islam/home/tiles/navy/banner.jpg?v=4fc5751f7c5d","antique":"/islam/home/tiles/antique/banner.jpg?v=c01263aaa0e4","sage":"/islam/home/tiles/sage/banner.jpg?v=94b1d528541c","pink":"/islam/home/tiles/pink/banner.jpg?v=8c1146f3fe4c"};
function url(k){return HERO_PICS[k]||'';}
var st=document.createElement('style');st.textContent='.fzpic{display:flex;gap:10px;overflow-x:auto;padding:14px 14px 12px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.fzpic::-webkit-scrollbar{display:none}.fzpic button{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:6px;padding:0;border:0;background:none;color:var(--j-label);font:inherit;font-size:13px;cursor:pointer}.fzpic small{font-size:12px}.fzpic .ph{position:relative;width:104px;height:60px;border-radius:12px;overflow:hidden;background:color-mix(in srgb,var(--j-label) 10%,transparent);box-shadow:inset 0 0 0 .5px rgba(0,0,0,.2);display:flex;align-items:center;justify-content:center;font-size:24px}.fzpic .ph img{width:100%;height:100%;object-fit:cover;display:block}.fzpic button[aria-checked=true] .ph{box-shadow:0 0 0 2.5px var(--j-tint,#5cc98f)}.fzpic button[aria-checked=true] small{font-weight:700}';document.head.appendChild(st);
var s2=document.createElement('section');s2.className='j-section';s2.id='fzpic-sec';var h=document.createElement('h2');h.className='j-section-header';s2.appendChild(h);
var card=document.createElement('div');card.className='j-card fzpic';card.setAttribute('role','radiogroup');card.setAttribute('data-no-i18n','');s2.appendChild(card);
var file=document.createElement('input');file.type='file';file.accept='image/*';file.hidden=true;s2.appendChild(file);
sec.parentNode.insertBefore(s2,sec.nextSibling);
P.forEach(function(p){var b=document.createElement('button');b.type='button';b.setAttribute('role','radio');b.dataset.k=p[0];var ph=document.createElement('span');ph.className='ph';
 var u=url(p[0]);if(u){var im=document.createElement('img');im.loading='lazy';im.decoding='async';im.alt='';im.src='/islam/home/tiles/thumbs/'+p[0]+'.webp?v='+({"navy":"89fec86a6ce4","dark":"96789c7a173a","madinah":"ac1ff6acf1f9","pink":"e9d315e3f651","lanterns":"de4f2c2463db","desert":"de7db3aed6ac","sage":"63795135472f","green":"a36ef0c9251f","courtyard":"8b42dc24099d","makkah":"f50fbc8255d8","antique":"c1952c45d49d"}[p[0]]||'1')  ;ph.appendChild(im);}else if(p[0]===''){ph.textContent='🕌';}else{ph.textContent='＋';}
 var nm=document.createElement('small');b.appendChild(ph);b.appendChild(nm);card.appendChild(b);
 b.addEventListener('click',function(){if(p[0]==='own'){file.click();return;}try{localStorage.setItem(K,p[0]);}catch(e){}if(UI&&UI.haptic)UI.haptic();draw();});});
file.addEventListener('change',function(){var f=file.files&&file.files[0];if(!f)return;var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){
 function enc(w,q){var c=document.createElement('canvas'),sc=Math.min(1,w/im.naturalWidth);c.width=Math.round(im.naturalWidth*sc);c.height=Math.round(im.naturalHeight*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q);}
 var ok=false;[[1200,.82],[900,.72],[640,.65]].some(function(a){try{localStorage.setItem(KO,enc(a[0],a[1]));localStorage.setItem(K,'own');ok=true;}catch(e){}return ok;});
 if(UI&&UI.haptic)UI.haptic();draw();};im.src=r.result;};r.readAsDataURL(f);file.value='';});
var PT={"am":["የሰላት ካርድ ምስል","መካ","መዲና","በረሃ","አንዳሉስ","ፋኖሶች"],"az":["Namaz kartının şəkli","Məkkə","Mədinə","Səhra","Əndəlus","Fənərlər"],"bn":["নামাজ কার্ডের ছবি","মক্কা","মদিনা","মরুভূমি","আন্দালুস","লণ্ঠন"],"bs":["Slika kartice namaza","Mekka","Medina","Pustinja","Andaluz","Fenjeri"],"de":["Bild der Gebetskarte","Mekka","Medina","Wüste","Andalus","Laternen"],"es":["Imagen de la tarjeta de oración","La Meca","Medina","Desierto","Al-Ándalus","Faroles"],"fa":["تصویر کارت نماز","مکه","مدینه","صحرا","اندلس","فانوس‌ها"],"fr":["Image de la carte des prières","La Mecque","Médine","Désert","Andalousie","Lanternes"],"gu":["નમાઝ કાર્ડનું ચિત્ર","મક્કા","મદીના","રણ","અંદલુસ","ફાનસ"],"ha":["Hoton katin sallah","Makka","Madina","Hamada","Andalus","Fitilu"],"hi":["नमाज़ कार्ड की तस्वीर","मक्का","मदीना","रेगिस्तान","अंदलुस","लालटेन"],"id":["Gambar kartu salat","Makkah","Madinah","Gurun","Andalusia","Lentera"],"it":["Immagine della scheda preghiere","La Mecca","Medina","Deserto","Al-Andalus","Lanterne"],"kk":["Намаз картасының суреті","Мекке","Медине","Шөл","Андалус","Шамдар"],"ku":["Wêneyê karta nimêjê","Mekke","Medîne","Çol","Endulus","Fener"],"ky":["Намаз картасынын сүрөтү","Мекке","Медина","Чөл","Андалус","Чырактар"],"ml":["നമസ്കാര കാർഡ് ചിത്രം","മക്ക","മദീന","മരുഭൂമി","അന്തലുസ്","റാന്തലുകൾ"],"ms":["Gambar kad solat","Makkah","Madinah","Padang pasir","Andalusia","Tanglung"],"nl":["Afbeelding gebedskaart","Mekka","Medina","Woestijn","Al-Andalus","Lantaarns"],"pa":["ਨਮਾਜ਼ ਕਾਰਡ ਦੀ ਤਸਵੀਰ","ਮੱਕਾ","ਮਦੀਨਾ","ਮਾਰੂਥਲ","ਅੰਦਲੁਸ","ਲਾਲਟੈਨਾਂ"],"pl":["Obraz karty modlitw","Mekka","Medyna","Pustynia","Andaluzja","Lampiony"],"ps":["د لمانځه کارت انځور","مکه","مدینه","دښته","اندلس","څراغونه"],"pt":["Imagem do cartão de orações","Meca","Medina","Deserto","Al-Andalus","Lanternas"],"ru":["Фон карточки намаза","Мекка","Медина","Пустыня","Андалусия","Фонари"],"sd":["نماز ڪارڊ جي تصوير","مڪو","مديني","رڻ","اندلس","لالٽينون"],"so":["Sawirka kaarka salaadda","Makka","Madiina","Lama-degaan","Andalus","Laambado"],"sq":["Fotoja e kartës së namazit","Meka","Medina","Shkretëtira","Andaluzia","Fanarët"],"sw":["Picha ya kadi ya swala","Makka","Madina","Jangwa","Andalus","Taa"],"ta":["தொழுகை அட்டை படம்","மக்கா","மதீனா","பாலைவனம்","அந்தலூஸ்","விளக்குகள்"],"te":["నమాజ్ కార్డ్ చిత్రం","మక్కా","మదీనా","ఎడారి","అందలూస్","లాంతర్లు"],"tg":["Акси корти намоз","Макка","Мадина","Биёбон","Андалус","Фонусҳо"],"th":["ภาพการ์ดเวลาละหมาด","มักกะฮ์","มะดีนะฮ์","ทะเลทราย","อันดะลุส","โคมไฟ"],"tl":["Larawan ng prayer card","Makkah","Madinah","Disyerto","Andalus","Parol"],"tr":["Namaz kartı resmi","Mekke","Medine","Çöl","Endülüs","Fenerler"],"ug":["ناماز كارتىسى رەسىمى","مەككە","مەدىنە","چۆل","ئەندەلۇس","پانۇسلار"],"ur":["نماز کارڈ کی تصویر","مکہ","مدینہ","صحرا","اندلس","فانوس"],"uz":["Namoz kartasi rasmi","Makka","Madina","Sahro","Andalus","Fonuslar"],"vi":["Hình thẻ giờ cầu nguyện","Makkah","Madinah","Sa mạc","Andalus","Đèn lồng"],"yo":["Àwòrán káàdì ìrun","Mẹka","Mẹdina","Aṣálẹ̀","Andalus","Àtùpà"],"zh":["礼拜卡片图片","麦加","麦地那","沙漠","安达卢斯","灯笼"]}; function ptr(i){try{var r=PT[S.lang()];return r&&r[i];}catch(e){}return '';}var PI={makkah:1,madinah:2,desert:3,courtyard:4,lanterns:5};
function pl(p){try{if(p[0]==='pink'&&S.lang()!=='en'){var z=S.t('زهري');if(z&&z!=='زهري')return z;}}catch(e){}   if(PI[p[0]]&&ptr(PI[p[0]]))return ptr(PI[p[0]]);try{if(/^(own|dark|green|navy|antique|sage|)$/.test(p[0])&&S.lang()!=='en'){var o=S.t(p[1]);if(o&&o!==p[1])return o;}}catch(e){}return p[2];}
function draw(){var k='';try{k=localStorage.getItem(K)||'';}catch(e){}var own='';try{own=localStorage.getItem(KO)||'';}catch(e){}var E=en();h.textContent=E?(ptr(0)||'Prayer card picture'):'صورة المواقيت';
 card.querySelectorAll('button').forEach(function(b,i){var p=P[i];b.setAttribute('aria-checked',String(p[0]===k));b.querySelector('small').textContent=E?pl(p):p[1];
  if(p[0]==='own'){var ph=b.querySelector('.ph');if(own){var im=ph.querySelector('img');if(!im){ph.textContent='';im=document.createElement('img');im.alt='';ph.appendChild(im);}im.src=own;}}});}
if(S&&S.on)S.on('ui',draw);draw();try{if(S.whenI18nReady)S.whenI18nReady().then(draw);}catch(e){}})();
