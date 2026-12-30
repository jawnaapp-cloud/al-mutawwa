 
(function (root) {
  'use strict';
  var KEYS = ['fajr','sunrise','dhuhr','asr','maghrib','isha'];
  function civil(d,n) { return new Date(d.getFullYear(),d.getMonth(),d.getDate()+(n||0),12); }
  function same(a,b) { return a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate(); }
  function bounds(anchor,system,S) {
    if(system==='hijri') {
      var h=S.hijriParts(anchor),a=S.fromHijri(h.y,h.m,1),b=S.fromHijri(h.m===12?h.y+1:h.y,h.m===12?1:h.m+1,1);
      return {start:a,end:b,y:h.y,m:h.m};
    }
    return {start:new Date(anchor.getFullYear(),anchor.getMonth(),1,12),end:new Date(anchor.getFullYear(),anchor.getMonth()+1,1,12),y:anchor.getFullYear(),m:anchor.getMonth()+1};
  }
  function rows(start,end,compute,S) {
    var out=[];
     
    for(var d=civil(start);d<end;d=civil(d,1))out.push({date:d,hijri:S.hijriParts(d),times:compute(d)});
    return out;
  }
  function month(anchor,system,compute,S) {var b=bounds(anchor,system,S);return rows(b.start,b.end,compute,S);}
  function cityData(S,C,city,now) {
    var method=S.cityMethod(city),day=S.prayerDay(now,city,method==='Official'),opts={method:method,auto:true,madhab:'shafi',highLat:'auto',adjust:{}};
     
    var times=S.prayerTimes(null,city,day,opts),tomorrow=S.prayerTimes(null,city,civil(day,1),opts);
    var p=KEYS.filter(function(k){return k!=='sunrise' && +times[k]>+now;})[0];
    return {city:city,day:day,method:method,times:times,tomorrow:tomorrow,next:{prayer:p||'fajr',at:p?times[p]:tomorrow.fajr}};
  }
  function mount(config) {
    var S=config.settings,C=config.core,box=document.getElementById('week'),mode='week',system='gregorian',anchor=civil(config.today());
    var cache=new Map(),initialized=false,T=S.t,en=S.lang()==='en',locale=en?'en':'ar';
    var $=function(id){return document.getElementById(id);},week=box.querySelector('.p-week__wrap');
    var dFmt=new Intl.DateTimeFormat(locale,{day:'numeric',month:'short',year:'numeric',numberingSystem:'latn'}),wFmt=new Intl.DateTimeFormat(locale,{weekday:'short'}),mFmt=new Intl.DateTimeFormat(locale,{month:'long',year:'numeric',numberingSystem:'latn'});
    function place(){return C.loadPlace();}
    function clock(d){return d&&isNaN(+d)?'\u2014':S.digits(C.placeClock(d,place()));}  
    function cityLabel(){var p=place(),known=S.uaeCity&&S.uaeCity(p);return en&&known?known.nameEn:T(p.name||'مواقيت الصلاة');}
    function labelMonth(d){return system==='hijri'?S.digits(S.hijri(d).replace(/^\S+\s+/,'')):mFmt.format(d);}
    function cached(d){var k=system+':'+bounds(d,system,S).start.toDateString(),r=cache.get(k);if(!r){r=month(d,system,config.compute,S);if(cache.size>=12)cache.clear();cache.set(k,r);}return r;}
    function button(text,fn,cls){var b=document.createElement('button');b.type='button';b.className=cls||'j-btn j-btn--secondary';b.textContent=T(text);if(fn)b.addEventListener('click',fn);return b;}
    function segment(id,items,fn){var s=document.createElement('div');s.id=id;s.className='j-seg';s.setAttribute('role','group');s.setAttribute('aria-label',(id!=='p-period-mode'&&en?'Calendar':T(id==='p-period-mode'?'مواقيت الصلاة':'التقويم')));items.forEach(function(x){var b=button(x[1],null,'');b.value=x[0];s.appendChild(b);});s.addEventListener('change',function(e){fn(e.detail.value);});return s;}
    function mark(id,value){if($(id).jSet)$(id).jSet(value);$(id).querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',String(b.value===value));});}
    function shift(n){if(system==='hijri'){var b=bounds(anchor,system,S);anchor=n>0?b.end:civil(b.start,-1);}else anchor=new Date(anchor.getFullYear(),anchor.getMonth()+n,1,12);draw();}
    function hasImsak(data){return data.some(function(r){return r.hijri.m===9;});}
     
    function imsak(r){return r.hijri.m===9?clock(new Date(+r.times.fajr-10*60000)):'—';}
    function headings(data){return [en?T('اليوم في الجدول'):T('اليوم'),T('الهجري')].concat(hasImsak(data)?[T('الإمساك')]:[],KEYS.map(config.name));}
    function values(r,data){return [wFmt.format(r.date)+' '+dFmt.format(r.date),S.digits(r.hijri.d+'/'+r.hijri.m)].concat(hasImsak(data)?[imsak(r)]:[],KEYS.map(function(k){return clock(r.times[k]);}));}
    function table(data){
      var t=document.createElement('table');t.className='p-week__table p-period-table';var cap=t.createCaption();cap.textContent=labelMonth(data[0].date)+' · '+cityLabel();
      var tr=t.createTHead().insertRow();headings(data).forEach(function(n){var th=document.createElement('th');th.scope='col';th.textContent=n;tr.appendChild(th);});
      var body=t.createTBody(),now=config.today();data.forEach(function(r){var row=body.insertRow();row.className=(same(now,r.date)?'is-today ':'')+(r.date.getDay()===5?'is-friday':'');if(same(now,r.date))row.setAttribute('aria-current','date');
        var th=document.createElement('th'),b=document.createElement('b'),sm=document.createElement('small');th.scope='row';b.textContent=wFmt.format(r.date);sm.textContent=dFmt.format(r.date);if(r.date.getDay()===5)th.setAttribute('aria-label',T('يوم الجمعة')+' '+sm.textContent);th.append(b,sm);row.appendChild(th);
        values(r,data).slice(1).forEach(function(v){var td=row.insertCell(),bdi=document.createElement('bdi');bdi.textContent=v; td.appendChild(bdi);});
      });return t;
    }
    function init(){
      if(initialized)return;initialized=true;
      var controls=document.createElement('div');controls.className='p-period-controls';controls.appendChild(segment('p-period-mode',(S&&S.lang&&S.lang()==='en'?[['week','Week'],['month','Month']]:[['week','أسبوع'],['month','شهر']]) ,function(v){mode=v;draw();}));
      var options=document.createElement('div');options.id='p-period-options';options.appendChild(segment('p-period-system',[['gregorian','ميلادي'],['hijri','هجري']],function(v){system=v;draw();}));
      var nav=document.createElement('div');nav.className='p-period-nav';var prev=button('الشهر السابق',function(){shift(-1);},'j-icon-btn'),next=button('الشهر التالي',function(){shift(1);},'j-icon-btn'),title=document.createElement('b');prev.id='p-period-prev';next.id='p-period-next';prev.setAttribute('aria-label',T('الشهر السابق'));next.setAttribute('aria-label',T('الشهر التالي')); var rtlNav=(document.documentElement.dir||getComputedStyle(document.documentElement).direction)==='rtl';prev.dir='ltr';next.dir='ltr';prev.textContent=rtlNav?'›':'‹';next.textContent=rtlNav?'‹':'›';title.id='p-period-title';title.setAttribute('aria-live','polite');nav.append(prev,title,next);options.appendChild(nav);controls.appendChild(options);box.insertBefore(controls,week);root.JawnaUI.wire(controls);
      var output=document.createElement('div');output.id='p-period-output';box.appendChild(output);
    }
    function draw(){
      init();box.classList.toggle('is-month',mode==='month');mark('p-period-mode',mode);mark('p-period-system',system);$('p-period-options').hidden=mode==='week';week.hidden=mode!=='week';var out=$('p-period-output');out.textContent='';out.hidden=mode==='week';
      if(mode==='week'){config.week();return;}
      $('p-period-title').textContent=labelMonth(anchor);var data=cached(anchor),wrap=document.createElement('div');wrap.className='p-week__wrap p-period-scroll';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',T('مواقيت الصلاة'));wrap.appendChild(table(data));out.appendChild(wrap);
      var actions=document.createElement('div');actions.className='p-period-actions';var shareButton=button('مشاركة',function(){share(data).catch(function(e){if(e.name!=='AbortError')root.JawnaUI.toast(T('تعذّرت المشاركة'));});});shareButton.id='p-period-share';actions.appendChild(shareButton);out.appendChild(actions);
    }
    async function image(data){
      await document.fonts.ready;var c=document.createElement('canvas');c.width=1500;c.height=260+data.length*49;
      var ctx=c.getContext('2d'),style=getComputedStyle(box),font=getComputedStyle(document.body).fontFamily;
      function color(key,fallback){var e=document.createElement('span');e.style.color='var('+key+','+fallback+')';box.appendChild(e);var v=getComputedStyle(e).color;e.remove();return v;}
      var fg=color('--j-label','#fff'),bg=color('--j-surface','#1c1c1e'),stripe=color('--j-surface-2',bg),accent=color('--j-tint',fg);
      ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction=en?'ltr':'rtl';ctx.font='bold 34px '+font;ctx.fillText(labelMonth(data[0].date),750,42);
      ctx.font='23px '+font;ctx.fillText(cityLabel(),750,83);
      var method=S.METHODS.find(function(m){return m.id===S.get('prayer.method');});
      var authority=data[0].times.authority, source=method?(en?method.en:method.name):'';
      if(data.some(function(row){return row.times.estimated;})) source=S.tableLabel('مواقيت تقديرية','Estimated times');
      else if(authority && data.every(function(row){return row.times.official==='Official';})) source=en?authority.en:authority.ar;
      ctx.font='19px '+font;ctx.fillText(source,750,118);
      var cols=headings(data),widths=[265,115];for(var i=2;i<cols.length;i++)widths.push((1440-380)/(cols.length-2));
      function line(v,y,header,friday){var x=30;v.forEach(function(text,j){var pos=en?x+widths[j]/2:c.width-x-widths[j]/2;ctx.direction=j>0?'ltr':en?'ltr':'rtl';ctx.font=(header?'bold ':'')+(j===0?20:22)+'px '+font;ctx.fillStyle=header||(friday&&j===0)?accent:fg;ctx.fillText(text,pos,y,widths[j]-12);x+=widths[j];});}
      line(cols,165,true);data.forEach(function(r,i){var y=213+i*49;if(i%2===0){ctx.fillStyle=stripe;ctx.fillRect(20,y-23,c.width-40,49);}if(same(r.date,config.today())){ctx.fillStyle=accent;ctx.globalAlpha=.14;ctx.fillRect(20,y-23,c.width-40,49);ctx.globalAlpha=1;}line(values(r,data),y,false,r.date.getDay()===5);});ctx.font='18px '+font;ctx.fillStyle=fg;ctx.direction='ltr';ctx.fillText('المطوع · Al Mutawwa',750,c.height-21);return c;
    }
    async function share(data){
      var canvas=await image(data),blob=await new Promise(function(done){canvas.toBlob(done,'image/png');});if(!blob)throw new Error('PNG');
      var filename='fawz-prayer-'+data[0].date.getFullYear()+'-'+(data[0].date.getMonth()+1)+'.png',cap=root.Capacitor;
      function plugin(name){return cap&&cap.isNativePlatform&&cap.isNativePlatform()&&cap.isPluginAvailable&&cap.isPluginAvailable(name)?(cap.Plugins&&cap.Plugins[name]||(cap.registerPlugin&&cap.registerPlugin(name))):null;}
      var p=plugin('FawzMedia');
       
      if(p){var b64=canvas.toDataURL('image/png').split(',')[1],headers=cap.PluginHeaders||[],h=headers.find(function(h){return h.name==='FawzMedia';});if(h&&(h.methods||[]).some(function(m){return m.name==='shareImage';})){await p.shareImage({base64:b64,filename:filename,title:labelMonth(data[0].date)});return;}var ns=plugin('Share');if(ns&&p.saveImage){var saved=await p.saveImage({base64:b64});try{await ns.share({title:labelMonth(data[0].date),files:[saved.uri]});}catch(e){if(!/cancel/i.test(String(e&&e.message||e)))throw e;}return;}}
      var f=new File([blob],filename,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return;}
      var url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},4000);
    }
    box.addEventListener('toggle',function(){if(box.open&&!initialized)draw();});config.week();
    return {refresh:function(){cache.clear();if(initialized)draw();else config.week();},image:image,month:function(d,s){return month(d,s,config.compute,S);}};
  }
  root.FawzTimetable={bounds:bounds,rows:rows,month:month,mount:mount,keys:KEYS,cityData:cityData};
})(typeof window!=='undefined'?window:globalThis);

 
 
 
 
(function () {
  'use strict';
  var C = window.JawnaAlarmCore, S = window.JawnaSettings || null, UI = window.JawnaUI || null;
  var IQ = S && S.iqama;  
  var $ = function (id) { return document.getElementById(id); };
  var ADHAN_KEY = 'jawna-adhan';
  var ORDER = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  var FIVE = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  var NAMES = { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
  var TILE = { fajr: 'indigo', sunrise: 'orange', dhuhr: 'yellow', asr: 'gold', maghrib: 'pink', isha: 'purple' };
  var SPRITE = '/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21';

  function readJSON(key, fallback) { try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; } }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) {
      if (UI && (key === LOG_KEY || key === QADA_KEY || key === SOUND_KEY)) UI.toast(T9('لم يُحفظ التغيير', 'The change was not saved.'), {icon:'info'});
      return false;
    }
  }
  function ic(name, cls) { return '<svg class="ji' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="' + SPRITE + '#i-' + name + '"/></svg>'; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var ar = C.toArabicDigits;

  var adhanOn = readJSON(ADHAN_KEY, { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true });
  var place = C.loadPlace();

  function timeText(d) { return d && isNaN(+d) ? '\u2014' : C.placeClock(d, place); }  
  function shortTime(d) { return timeText(d).replace(/\s?[AP]M$/, ''); }
  function timesFor(day) { return C.prayerTimes(new Date(day.getFullYear(), day.getMonth(), day.getDate(), 12)); }
   
  function today(now) { return C.placeToday(now || new Date(), place); }

   
  function state(now) {
    var d = today(now), y = timesFor(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1)), t = timesFor(d), tm = timesFor(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1));
    var next = null, prev = { prayer: 'isha', at: y.isha, yesterday: true };
    var iqc = IQ ? IQ.conf(place) : null;  
    for (var i = 0; i < FIVE.length; i++) { var p = FIVE[i], tt = t[p], j = IQ && p === 'dhuhr' ? IQ.jumuaAt(t[p], iqc) : null; if (j && j > tt) tt = j; if (tt > now) { next = { prayer: p, at: tt, jumua: tt !== t[p] }; break; } prev = { prayer: p, at: t[p] }; }
    if (!next) next = { prayer: 'fajr', at: tm.fajr, tomorrow: true };
    if (y.isha > now) { next = { prayer: 'isha', at: y.isha }; prev = { prayer: 'maghrib', at: y.maghrib, yesterday: true }; }  
     
    if (prev.prayer === 'fajr' && t.sunrise <= now) prev = { prayer: 'sunrise', at: t.sunrise, duha: true };
    var sunriseSoon = prev.prayer === 'fajr' && t.sunrise > now ? t.sunrise : null;
    var iq = IQ && !prev.duha && FIVE.indexOf(prev.prayer) >= 0 ? IQ.phase(prev.prayer, prev.at, now, iqc) : null;
    return { day: d, t: t, y: y, tm: tm, next: next, prev: prev, sunriseSoon: sunriseSoon, iq: iq, iqc: iqc };
  }

  function hijri(d) { return S.hijri(d,{locale:'ar-SA-u-ca-islamic-umalqura-nu-arab'}); }
  function greg(d) { try { return new Intl.DateTimeFormat('ar-u-nu-arab', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch (e) { return ''; } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hmUp(ms) { var m = Math.max(0, Math.ceil(ms / 60000)); return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }  
  function hms(ms) { var s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return pad(h) + ':' + pad(m) + ':' + pad(s % 60); }

   
  function nightParts(maghrib, fajr) {
     
    var a = +maghrib, b = +fajr, n = b - a;
    if (!isFinite(a) || !isFinite(b) || n <= 0) return null;
    function at(f) { return new Date(a + n * f); }  
    return { magh: maghrib, fajr: fajr, length: n, midnight: at(1 / 2), t1: at(1 / 3), third: at(2 / 3), sixth: at(5 / 6) };
  }
  function fastProgress(fajr, maghrib, now) {
    var length = maghrib - fajr, elapsed = now - fajr;
    if (!isFinite(length) || length <= 0 || !isFinite(elapsed)) return null;
    elapsed = Math.max(0, Math.min(length, elapsed));
    return { length: length, elapsed: elapsed, remaining: length - elapsed, fraction: elapsed / length, active: +now >= +fajr && +now < +maghrib };
  }
  function fastingDay(day, h, cfg) {
    if (window.JawnaReminders && window.JawnaReminders.fastingDay) return window.JawnaReminders.fastingDay(day, cfg, h);
    function on(k) { return !!(cfg && cfg[k] && cfg[k].on === true); }
    if (!h || !h.m || !h.d) return false;
    if (h.m === 9) return true;
     
    if ((h.m === 10 && h.d === 1) || (h.m === 12 && h.d >= 10 && h.d <= 13)) return false;
    return (on('monthu') && (day.getDay() === 1 || day.getDay() === 4)) ||
      (on('white') && h.d >= 13 && h.d <= 15) ||
      (on('arafah') && h.m === 12 && h.d === 9) ||
      (on('ashura') && h.m === 1 && h.d === 10) || (on('tasua') && h.m === 1 && h.d === 9) ||
      (on('shawwal') && h.m === 10 && h.d >= 2 && h.d <= 7);
  }
   

  function pt(s) { return S && S.t ? S.t(s) : s; }
  function iqLeftP(ms) { var m = Math.max(0, Math.ceil(ms / 60000)), en = S && S.lang && S.lang() === 'en'; if (m < 60) return en ? m + ' min' : digitsP(m) + ' ' + pt('د'); return en ? Math.floor(m / 60) + 'h ' + (m % 60) + 'm' : S && S.lang && S.lang() !== 'ar' ? hmN(Math.floor(m / 60), m % 60) : digitsP(hmUp(ms)); }
   
  function hmN(h, m) { var L = S && S.lang && S.lang(); try { var fh = new Intl.NumberFormat(L, { style: 'unit', unit: 'hour', unitDisplay: 'narrow' }), fm = new Intl.NumberFormat(L, { style: 'unit', unit: 'minute', unitDisplay: 'narrow' }); return h ? fh.format(h) + (m ? '\u00a0' + fm.format(m) : '') : fm.format(m); } catch (e) { return h ? h + 'h' + (m ? ' ' + m + 'm' : '') : m + ' min'; } }
  function digitsP(v) { return S && S.digits ? S.digits(v) : String(v); }
  function durationP(ms) { var m = Math.max(0, Math.round(ms / 60000)), h = Math.floor(m / 60); var L = S && S.lang && S.lang(); return L === 'en' ? h + 'h ' + (m % 60) + 'm' : L === 'ar' ? digitsP(h) + ' س ' + digitsP(m % 60) + ' د' : hmN(h, m % 60); }    
  function spokenP(ms) {
    var m = Math.max(0, Math.ceil(ms / 60000)), h = Math.floor(m / 60);
    return pt('{hours} ساعة و{minutes} دقيقة').replace('{hours}', digitsP(h)).replace('{minutes}', digitsP(m % 60));
  }
  function hijriPartsP(d) { return S.hijriParts(d); }

  function drawDayInfo(st, now) {
    var box = $('p-day-info'); if (!box) return;
    var w = sunWin(st, now), fast = fastProgress(st.t.fajr, st.t.maghrib, now);
    box.hidden = !w || !fast; if (box.hidden) return;
    function value(id, label, text, spoken) {
      var e = $(id); e.querySelector('span').textContent = pt(label); e.querySelector('bdi').textContent = text; e.querySelector('bdi').dir = (S && S.lang && S.lang() === 'ar') || (spoken && document.documentElement.dir === 'rtl') ? 'rtl' : 'ltr';  
      e.setAttribute('aria-label', pt(label) + ': ' + (spoken || text));
    }
    value('p-fast-length', 'مدة الصيام', durationP(fast.length), spokenP(fast.length));
    value('p-night-length', 'مدة الليل', durationP(w.length), spokenP(w.length));
    value('p-midnight', 'منتصف الليل', timeText(w.midnight));
    value('p-last-third', 'الثلث الأخير', timeText(w.third));
    value('p-last-sixth', 'السدس الأخير', timeText(w.sixth));
    $('p-night-rule').textContent = pt('الليل من المغرب إلى فجر اليوم التالي');
    box.querySelector('summary').setAttribute('aria-label', pt('مدة الصيام') + ': ' + spokenP(fast.length) + ' · ' + pt('مدة الليل') + ': ' + spokenP(w.length) + ' · ' + pt('تفاصيل الليل'));
  }
  var fastStateP = null, fastElapsedP = false;
  function drawFast(st, now) {
    var box = $('p-iftar'); if (!box) return;
     
    var cfg = readJSON('jawna.reminders', {}), h = hijriPartsP(st.day);
    fastStateP = fastingDay(st.day, h, cfg) ? { fajr: st.t.fajr, maghrib: st.t.maghrib } : null;
    tickFast(now);
  }
  function tickFast(now) {
    var box = $('p-iftar'); if (!box) return;
    var f = fastStateP && fastProgress(fastStateP.fajr, fastStateP.maghrib, now);
    box.hidden = !f || !f.active; if (box.hidden) return;
    var label = pt(fastElapsedP ? 'مضى من الصيام' : 'متبقي على الإفطار'), ms = fastElapsedP ? f.elapsed : f.remaining;
    $('p-iftar-label').textContent = label;
    $('p-iftar-clock').textContent = digitsP(hms(ms));
    var pc = Math.floor(f.fraction * 100);
    $('p-iftar-percent').textContent = digitsP(pc) + '%';
    $('p-iftar-arc').style.strokeDashoffset = String(100 - f.fraction * 100);
    $('p-iftar-hint').textContent = pt('اضغط لعرض المتبقي أو المنقضي');
    box.setAttribute('aria-label', label + ': ' + spokenP(fastElapsedP ? Math.floor(ms / 60000) * 60000 : ms) + ' · ' + digitsP(pc) + ' ' + pt('بالمئة من الصيام') + ' · ' + pt('اضغط لعرض المتبقي أو المنقضي'));
    box.setAttribute('aria-pressed', fastElapsedP ? 'true' : 'false');
  }
  (function () {
    var b = $('p-iftar'); if (b) b.addEventListener('click', function () { fastElapsedP = !fastElapsedP; tickFast(new Date()); });
    window.addEventListener('storage', function (e) { if (e.key === 'jawna.reminders' || e.key === 'jawna.ramadan.v1' || e.key === null) render(); });
    window.addEventListener('jawna:i18n-ready', function () { render(); });
  })();

  function currentAdhanP(st, now) {
    var cur = st.y.isha > now ? { prayer: 'maghrib', at: st.y.maghrib } : { prayer: 'isha', at: st.y.isha };  
    FIVE.forEach(function (p) { if (st.t[p] <= now) cur = { prayer: p, at: st.t[p] }; });
    return cur.prayer === 'fajr' && st.t.sunrise <= now ? null : cur;
  }
  function adhanStatusP(row, st, now, cur) {
    var sub = row.querySelector('.j-row__sub'); if (!sub) return;
    var iq = IQ ? IQ.phase(cur.prayer, cur.at, now, st.iqc) : null, mins = Math.max(0, Math.floor((now - cur.at) / 60000));
    if (!iq && mins >= 60) { sub.remove(); return; }  
    sub.classList.add('p-adhan-status');
    sub.textContent = iq ? pt('الإقامة بعد') + ' ' + iqLeftP(iq.at - now)   : (S && S.lang && S.lang() === 'en' ? mins + 'm ago'   : pt('مضى') + ' ' + digitsP(mins) + ' ' + pt('د'));
    sub.setAttribute('aria-label', iq ? pt('الإقامة بعد') + ': ' + spokenP(iq.at - now) : pt('مضى منذ الأذان') + ': ' + spokenP(mins * 60000));
  }

  

  var SOUND_KEY = 'jawna-adhan-sound', LOG_KEY = 'jawna.prayer.log', QADA_KEY = 'jawna.prayer.qada';
   
  function tileUntil(ms) {
    var mins = Math.max(1, Math.round(ms / 60000)), h = Math.floor(mins / 60), m = mins % 60;
    if (S && S.lang && S.lang() === 'en') return h ? h + 'h' + (m ? ' ' + m + 'm' : '') : 'in ' + m + 'm';  
    if (S && S.lang && S.lang() !== 'ar') return hmN(h, m);  
    return h ? ar(h) + 'س' + (m ? ' ' + ar(m) + 'د' : '') : 'بعد ' + ar(m) + ' د';  
  }
  function T9(a, e) { return S && S.lang && S.lang() === 'en' ? e : a; }
  function num9(n) { return T9(ar(n), String(n)); }
  function rak82(n) { try { var l = S && S.lang && S.lang(); if (!l || l === 'ar' || l === 'en' || (S.i18nOk && !S.i18nOk())) return null; var c = 'other'; try { c = new Intl.PluralRules(l).select(n); } catch (e) {} var k = '{n} ركعة#' + c, o = S.t(k); if (!o || o === k) { k = '{n} ركعة#other'; o = S.t(k); } return o && o !== k ? o.replace('{n}', String(n)) : null; } catch (e) { return null; } }  
  function dkey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function logGet() { var l = readJSON(LOG_KEY, {}); return l && typeof l === 'object' && !Array.isArray(l) ? l : {}; }
  function marks(l, k) { var s = String(l[k] || ''); return FIVE.map(function (p, i) { var v = +s.charAt(i); return v >= 1 && v <= 3 ? v : 0; }); }
  function setMark(day, p, v) {
    var l = logGet(), k = dkey(day), m = marks(l, k); m[FIVE.indexOf(p)] = v;
    if (m.join('') === '00000') delete l[k]; else l[k] = m.join('');
    var ks = Object.keys(l).sort(); while (ks.length > 400) delete l[ks.shift()];
    return writeJSON(LOG_KEY, l);
  }
  function streak(l, today) {
    var d = new Date(today.getFullYear(), today.getMonth(), today.getDate()), n = 0;
    function full(x) { return marks(l, dkey(x)).every(function (v) { return v > 0; }); }
    if (!full(d)) d.setDate(d.getDate() - 1);
    while (n < 400 && full(d)) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function soundOf(p) { var s = readJSON(SOUND_KEY, {}) || {}; return !adhanOn[p] ? 'off' : C.prayerSound ? C.prayerSound(p)   : s[p] === 'beeps' ? 'beeps' : 'adhan'; }
  

  var ASKED_KEY = 'jawna.prayer.alertAsked';
  var KIND = { adhan: ['speaker', 'أذان', 'Adhan'], note: ['bell', 'نغمة', 'Chime'], beeps: ['waveform', 'تنبيه', 'Beeps'], off: ['bell-slash', 'مطفأ', 'Off'] };
  function kindWord(k) { var x = KIND[k] || KIND.note; return T9(x[1], x[2]); }
  function kindIcon(k) { return ic((KIND[k] || KIND.note)[0]); }
  function chosenYet() {
    var s = readJSON(SOUND_KEY, {}) || {}, ao = readJSON('jawna.adhan.options', null);
    try { if (localStorage.getItem(ASKED_KEY) || localStorage.getItem(ADHAN_KEY) != null) return true; } catch (e) {}
    return !!(ao && typeof ao === 'object') || FIVE.some(function (p) { return /^(adhan|beeps|note)$/.test(s[p] || ''); });
  }
   
   
  function freezeSounds(defer) {
    var s = readJSON(SOUND_KEY, {}) || {}, ch = false;
    FIVE.forEach(function (p) { if (!/^(adhan|beeps|note)$/.test(s[p] || '')) { s[p] = C.prayerSound ? C.prayerSound(p) : 'note'; ch = true; } });
    if (ch && !defer) writeJSON(SOUND_KEY, s);
    return s;
  }
  function setAlert(list, v, quiet, confirmed) {
    if (!KIND[v]) return;
    var s = freezeSounds(true), next = Object.assign({}, adhanOn);
    list.forEach(function (p) { if (v !== 'off') s[p] = v; next[p] = v !== 'off'; });  
    var previous, changed = false;
    try {
      previous = localStorage.getItem(SOUND_KEY);
      if (v !== 'off') { localStorage.setItem(SOUND_KEY, JSON.stringify(s)); changed = true; }
      localStorage.setItem(ADHAN_KEY, JSON.stringify(next));
    } catch (e) {
      if (changed) try { if (previous == null) localStorage.removeItem(SOUND_KEY); else localStorage.setItem(SOUND_KEY, previous); } catch (_) {}
      if (UI) UI.toast(T9('لم يُحفظ التغيير', 'The change was not saved.'), {icon:'info'});
      return false;
    }
    adhanOn = next;
    try { localStorage.setItem(ASKED_KEY, '1'); } catch (e) {}
    if (v !== 'off' && S && S.webPushAsk) S.webPushAsk();  
    if (v === 'adhan' || v === 'beeps') unlock(quiet || inApp());  
    else if (v === 'note' && !inApp()) primePrayerAudio();  
    function result(ok) {
      if (!ok) { if (UI) UI.toast(T9('تعذّرت جدولة المنبه', 'Alarm scheduling failed'), {icon:'info'}); }
      else if (confirmed) confirmed();
    }
    var phone = inApp();
    if (S && S.nativeSync) S.nativeSync(true, phone ? result : null);
    else if (phone) result(false);
    if (!phone && confirmed) confirmed();
    render();
    return true;
  }
  function askDraw() {
    var ask = $('p-ask'), same = $('p-same'), asked = chosenYet();
    if (ask) ask.hidden = asked; if (same) same.hidden = !asked;
    var all = FIVE.map(soundOf), one = all.every(function (k) { return k === all[0]; }) ? all[0] : '';
    Array.prototype.forEach.call(document.querySelectorAll('[data-all] button'), function (b) {
      b.setAttribute('aria-pressed', String(asked && b.dataset.v === one)); var sp = b.querySelector('span'); if (sp) sp.textContent = kindWord(b.dataset.v);
    });
    var t = $('p-ask-h'); if (t) t.textContent = T9('كيف يصلك وقت الصلاة؟', 'How should prayer time reach you?');
    t = $('p-ask-later'); if (t) t.textContent = T9('لاحقًا', 'Later');
    t = document.querySelector('.p-ask__s'); if (t) t.textContent = T9('اختر مرة واحدة، ويمكنك تغيير كل صلاة من جرسها.', 'Choose once. Tap a bell to change one prayer.');
    t = $('p-same-t'); if (t) t.textContent = T9('نفس التنبيه لكل الصلوات', 'Same for all prayers');
    var mu = $('p-muted'); if (mu) { mu.hidden = !(C.muteOn && C.muteOn()); mu.querySelector('span').textContent = T9('الأذان مكتوم: إشعار صامت فقط', 'Adhan muted: silent notice only'); }
  }
   
  function webDraw() {
    var box = $('p-web'); if (!box) return;
    var N = window.Notification, ua = navigator.userAgent || '', ios = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    var can = !!N && window.isSecureContext && 'PushManager' in window, st = can ? N.permission : ios ? 'ios' : 'none';
    var any = FIVE.some(function (p) { return soundOf(p) !== 'off'; }), adhan = FIVE.some(function (p) { return soundOf(p) === 'adhan'; });
    if (inApp() || !chosenYet() || !any || (st === 'granted' && !adhan)) { box.hidden = true; return; }
    var x = st === 'granted' ? T9('إذا أغلقت الصفحة يصلك إشعار قصير، لا الأذان كاملًا. الأذان كاملًا في تطبيق فوز.', 'With this page closed you get a short notification, not the full adhan. The Fawz app plays the full adhan.')
      : st === 'denied' ? T9('الإشعارات محظورة في هذا المتصفح، فلن يصلك شيء إذا أغلقت الصفحة. اسمح بها من إعدادات الموقع أو استخدم التطبيق.', 'Notifications are blocked in this browser, so nothing comes once you close this page. Allow them in the site settings, or use the app.')
      : st === 'default' ? T9('لن يصلك شيء إذا أغلقت الصفحة حتى تسمح بالإشعارات.', 'Nothing comes once you close this page until you allow notifications.')
      : st === 'ios' ? T9('متصفح الآيفون لا ينبهك إذا أغلقت الصفحة. ثبّت التطبيق ليصلك الأذان.', 'The iPhone browser cannot alert you once this page is closed. Get the app to hear the adhan.')
      : T9('هذا المتصفح لا ينبهك إذا أغلقت الصفحة. ثبّت التطبيق ليصلك الأذان.', 'This browser cannot alert you once this page is closed. Get the app to hear the adhan.');
    var p = box.querySelector('p'), al = $('p-web-allow'), a = box.querySelector('a');
    if (p.textContent !== x) p.textContent = x;
    al.textContent = T9('السماح بالإشعارات', 'Allow notifications'); al.hidden = st !== 'default';
    a.textContent = T9('تطبيق فوز', 'Get the Fawz app');
    box.hidden = false;
  }
  (function () {
    var al = $('p-web-allow'); if (al) al.addEventListener('click', function () { if (S && S.webPushAsk) S.webPushAsk(); [800, 2500, 6000].forEach(function (t) { setTimeout(webDraw, t); }); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) webDraw(); });
    try { navigator.permissions.query({ name: 'notifications' }).then(function (q) { q.onchange = webDraw; }, function () {}); } catch (e) {}
  })();
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-all] button') : null; if (!b || !KIND[b.dataset.v]) return;
    var v = b.dataset.v; setAlert(FIVE, v, true, function () {
      if (UI) { if (UI.haptic) UI.haptic(); UI.toast(v === 'adhan' ? T9('الأذان لكل صلاة', 'Adhan for every prayer') : v === 'note' ? T9('نغمة لكل الصلوات', 'Chime for every prayer') : T9('أُوقف التنبيه لكل الصلوات', 'Alerts off for every prayer'), { icon: v === 'off' ? 'bell-slash' : 'bell' }); }
    });
  });
  (function () { var l = $('p-ask-later'); if (l) l.addEventListener('click', function () {  
    try { localStorage.setItem(ASKED_KEY, 'later'); } catch (e) {} askDraw(); var s = $('p-same'); if (s) { var b = s.querySelector('button[aria-pressed="true"]') || s.querySelector('button'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} } }); })();
  function qadaGet() { var q = readJSON(QADA_KEY, {}) || {}, o = {}; FIVE.forEach(function (p) { var n = Math.round(+q[p]); o[p] = isFinite(n) && n > 0 ? Math.min(n, 99999) : 0; }); return o; }
  var MARK_TXT = function () { return [T9('لم أصلِّ', 'Not yet'), T9('في وقتها', 'On time'), T9('جماعة', 'Jamaah'), T9('متأخرة', 'Late')]; };

  function drawTracker(st) {
    var box = $('track-dots'); if (!box) return;
    var th = document.querySelector('#track-h span'), ql = document.querySelector('#track-qada span'), ib = $('times-info');
    if (th) th.textContent = T9('متابعة الصلاة', 'Prayer tracker'); if (ql) ql.textContent = T9('القضاء', 'Qada'); if (ib) ib.setAttribute('aria-label', T9('شرح', 'Help'));
    var l = logGet(), k = dkey(st.day), m = marks(l, k), now = new Date(), txt = MARK_TXT();
    box.textContent = '';
    FIVE.forEach(function (p, i) {
      var b = el('button', 'p-dot'), due = st.t[p] <= now; b.type = 'button'; b.dataset.s = m[i];
      if (!due) b.classList.add('is-later');
      b.innerHTML = '<span class="p-dot__c">' + (m[i] ? ic(m[i] === 3 ? 'clock' : 'check') : '') + '</span><span class="p-dot__n"></span>';
      b.querySelector('.p-dot__n').textContent = nm(p);
      b.setAttribute('aria-label', nm(p) + T9('، ', ', ') + txt[m[i]]);  
      b.addEventListener('click', function () {
        if (!due && !m[i]) { if (UI) UI.toast(T9('لم يحن وقت ' + NAMES[p] + ' بعد', nm(p) + ' has not started yet'), { icon: 'clock' }); return; }
        if (!m[i]) { if (!setMark(st.day, p, 1)) return; if (UI) { UI.haptic(); UI.toast(T9('تقبّل الله · ', 'May Allah accept · ') + nm(p), { icon: 'check-circle' }); } render(); return; }
        openRow(p);
      });
      box.appendChild(b);
    });
    var n = streak(l, st.day), sk = $('track-streak');
    if (sk) sk.innerHTML = n ? ic('flame-fill') + '<span></span>' : '';
    if (sk && n) sk.querySelector('span').textContent = n === 1 ? T9('يوم كامل', '1 full day') : num9(n) + T9(' أيام كاملة', ' full days');
    var q = qadaGet(), tot = FIVE.reduce(function (a, p) { return a + q[p]; }, 0), qb = $('qada-n'); if (qb) qb.textContent = num9(tot);
  }

  function sec(title) { return '<p class="p-rs__h">' + title + '</p>'; }
  function seg(k, opts, cur) { return '<div class="j-seg p-rs__seg" data-k="' + k + '">' + opts.map(function (o) { return '<button value="' + o[0] + '" aria-checked="' + (String(o[0]) === String(cur)) + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  function phoneJA() { var C0 = window.Capacitor, JA = C0 && C0.Plugins && C0.Plugins.JawnaAlarm; return C0 && C0.getPlatform && C0.getPlatform() === 'android' && JA && (JA.openChannelSettings || JA.openAppSettings) ? JA : null; }  
  

  var hearAudio = null, hearBtn = null, hearT = null;
  function hearLabel(b, playing) { if (!b) return; b.innerHTML = ic(playing ? 'pause' : 'play') + '<span></span>'; b.querySelector('span').textContent = playing ? T9('إيقاف', 'Stop') : T9('استمع', 'Hear it'); }
  function hearStop() { clearTimeout(hearT); if (hearAudio) { var a = hearAudio; hearAudio = null; a.onended = a.onerror = null; try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {} } if (hearBtn) { hearLabel(hearBtn, false); hearBtn = null; } }
  function hear(btn, k) {
    if (hearBtn) { var same = hearBtn === btn; hearStop(); if (same) return; }
    if (k === 'off') return;
    if (k === 'note') { chimeTone(); return; }
    if (k === 'beeps') { beepBurst(); return; }
    var A = window.JawnaAdhan, v = A && A.selected ? A.selected() : null, a = new Audio(v && v.src || '/alarm/adhan.mp3');
    if (window.FawzAudioFocus) try { window.FawzAudioFocus.acquire(a, hearStop); } catch (e) {}
    hearAudio = a; hearBtn = btn; hearLabel(btn, true);
    a.onended = hearStop;
    a.onerror = function () { hearStop(); if (UI && UI.toast) UI.toast(T9('تعذر تشغيل التسجيل. حاول مرة أخرى.', 'Could not play this recording. Try again.'), { icon: 'info' }); };
    hearT = setTimeout(hearStop, 30000);  
    try { var pr = a.play(); if (pr && pr.catch) pr.catch(function () { if (hearAudio === a) a.onerror(); }); } catch (e) { a.onerror(); }
  }
  window.addEventListener('pagehide', hearStop);
  var rowShow = null;  
  function openRow(p) {
    if (!UI || !UI.sheet || FIVE.indexOf(p) < 0) return;
    var st = state(new Date()), sd = rowDay(st, p), at = sd.t[p], R = window.JawnaReminders, rc = R && R.load ? R.load() : null;
    var preOn = rc && rc.prayer && rc.prayer.on && (rc.prayer.prayers || []).indexOf(p) >= 0 ? rc.prayer.before : 0;
    var c = IQ ? IQ.conf(place) : null, iqm = c ? +c.min[p] || 0 : 0, mk = marks(logGet(), dkey(st.day))[FIVE.indexOf(p)], txt = MARK_TXT();
    var fri = p === 'dhuhr' && sd.day.getDay() === 5;
    var cap = window.Capacitor, own = cap && cap.isPluginAvailable && cap.isPluginAvailable('FawzPrayerSound') ? cap.Plugins.FawzPrayerSound : null;
    var k = soundOf(p), sn = SNR.filter(function (r) { return r[0] === p; })[0];
    var html = '<div class="p-rs">' +
      '<div class="p-trio" role="group" aria-label="' + T9('التنبيه عند الأذان', 'Alert at adhan') + '">' + ['adhan', 'note', 'off'].map(function (v) { return '<button type="button" data-v="' + v + '" aria-pressed="' + (k === v) + '">' + kindIcon(v) + '<span>' + kindWord(v) + '</span></button>'; }).join('') + '</div>' +
      '<button type="button" class="p-hear" id="rs-hear"' + (k === 'off' ? ' disabled' : '') + '></button>' +
      '<p class="p-rs__note" id="rs-last" data-no-i18n hidden></p>' +  
      (!inApp() ? '<p class="p-rs__note">' + T9('يعمل الأذان والصفحة مفتوحة، وفي التطبيق يعمل دائمًا.', 'The adhan plays while the page is open, and always plays in the app.') + '</p>' : '') +
      sec(T9('خيارات أخرى', 'More options')) +
      '<label class="j-row p-rs__row" for="rs-beeps" style="padding:0"><span class="j-row__body">' + T9('تنبيه متكرر بدل الأذان', 'Beeps instead of the adhan') + '</span><input type="checkbox" class="j-switch is-tinted" role="switch" id="rs-beeps"' + (k === 'beeps' ? ' checked' : '') + '></label>' +
      (own ? '<div class="p-rs__row"><button type="button" id="rs-own" class="j-btn">'+T9('اختر ملف أذان', 'Choose adhan audio')+'</button><button type="button" id="rs-own-clear" class="j-btn" hidden>'+T9('إزالة الملف', 'Remove audio')+'</button></div>' +
        (cap.getPlatform() === 'ios' ? '<p class="p-rs__note">'+T9('يستخدم التنبيه أول ٢٩ ثانية من الملف.', 'The alert uses the first 29 seconds of the file.')+'</p>' : '') : '') +
      (phoneJA() ? '<button type="button" class="j-btn j-btn--gray j-btn--block p-rs__phone" id="rs-phone" style="margin-top:10px">' + T9('إعدادات الهاتف لهذه الصلاة', 'Phone settings for this prayer') + '</button>' +
        '<p class="p-rs__note">' + T9('النغمة والاهتزاز وشاشة القفل لهذه الصلاة.', 'Tone, vibration and lock screen for this prayer.') + '</p>' : '') +  
      (window.JawnaAdhan && window.JawnaAdhan.mount ? '<div id="adhan-options" class="p-rs__voice"></div>' : '') +
      (R ? sec(T9('تذكير قبل الأذان', 'Reminder before adhan')) + seg('pre', [[0, T9('إيقاف', 'Off')], [5, num9(5)], [10, num9(10)], [15, num9(15)], [30, num9(30)]], [0, 5, 10, 15, 30].indexOf(+preOn) >= 0 ? +preOn : 0) +
        '<p class="p-rs__note">' + T9('بالدقائق، والمدة نفسها لكل الصلوات التي فعّلت تذكيرها.', 'Minutes; one lead time for every prayer with a reminder.') + '</p>' : '') +
      (c ? sec(T9('الإقامة بعد الأذان (دقائق)', 'Iqama after adhan (minutes)')) + '<div class="p-rs__row"><span class="p-rs__val" id="rs-iq-at"></span><div class="j-stepper" data-min="0" data-max="90" data-value="' + iqm + '"><button data-step="-1"></button><output></output><button data-step="1"></button></div></div>' +
        (fri ? '<p class="p-rs__note">' + T9('يوم الجمعة: لا إقامة للظهر، والعدّ لخطبة الجمعة.', 'Friday: no Dhuhr iqama; the countdown is to the khutbah.') + '</p>' : '') : '') +
      (sn ? sec(T9('السنن الرواتب', 'Sunnah rawatib')) + '<div class="p-rs__sn"><span class="p-rs__val">' + num9(sn[1]) + ' ' + T9('قبل', 'before') + ' · ' + num9(sn[2]) + ' ' + T9('بعد', 'after') + '</span><a href="/islam/prayer/#sunnah" id="rs-sunnah">' + T9('السنن', 'Sunnah') + '</a></div>' : '') +
      (false   && at <= new Date() ? sec(T9('صلاة اليوم', "Today's prayer")) + seg('mark', [[0, txt[0]], [1, txt[1]], [2, txt[2]], [3, txt[3]]], mk) : '') +
      '</div>';
    var sh = UI.sheet({ title: T9('صلاة ', '') + nm(p) + ' · ' + timeText(at), body: html, detents: ['medium', 'large'], done: T9('تم', 'Done'), onClose: function () { if (rowShow === show) rowShow = null; hearStop(); bellFocus(p); } });
    var body = sh.body || sh.el;
    if (c) body.querySelector('.p-rs').insertBefore(IQ.controls(fri ? 'jumua' : p, true), body.querySelector('.p-rs__sn') ? body.querySelector('.p-rs__sn').previousSibling : null);
    var vhost = body.querySelector('#adhan-options'); if (vhost) try { window.JawnaAdhan.mount(); } catch (e) { vhost.remove(); }
    if (UI.wire) UI.wire(body);
    var hb = body.querySelector('#rs-hear'), bz = body.querySelector('#rs-beeps');
    hearLabel(hb, false);
    if (C.showLastAdhan) C.showLastAdhan(body.querySelector('#rs-last'));  
    function show() {
      var kk = soundOf(p);
      Array.prototype.forEach.call(body.querySelectorAll('.p-trio button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === kk)); });
      if (bz) bz.checked = kk === 'beeps'; hb.disabled = kk === 'off'; if (kk === 'off') hearStop();
    }
    rowShow = show;
    body.querySelector('.p-trio').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !KIND[b.dataset.v]) return;
      if (UI.haptic) UI.haptic(); hearStop(); setAlert([p], b.dataset.v); show();
    });
    hb.addEventListener('click', function () { hear(hb, soundOf(p)); });
    if (bz) bz.addEventListener('change', function () { hearStop(); setAlert([p], bz.checked ? 'beeps' : 'adhan'); show(); });
    var sl = body.querySelector('#rs-sunnah'); if (sl) sl.addEventListener('click', function (e) { e.preventDefault(); sh.close(); setTimeout(function () { var t = $('sn-tab'); if (t) t.click(); }, 60); });
     
    body.addEventListener('change', function (e) { if (e.target.closest && e.target.closest('#adhan-options')) freezeSounds(); }, true);
    body.addEventListener('change', function (e) { if (e.target.closest && e.target.closest('#adhan-options')) { try { localStorage.setItem(ASKED_KEY, '1'); } catch (x) {} if (S && S.nativeSync) S.nativeSync(true); } });
    if (own) {
      var choose = body.querySelector('#rs-own'), clear = body.querySelector('#rs-own-clear');
      function selected(result) {
        if (!result || result.cancelled) return;
        clear.hidden = !result.selected;
        choose.textContent = result.selected ? T9('استبدال ملف الأذان', 'Replace adhan audio') : T9('اختر ملف أذان', 'Choose adhan audio');
      }
      function soundError() { if (UI.toast) UI.toast(T9('تعذّر حفظ ملف الأذان', 'Could not save the adhan audio')); }
      function audioCall(method) {
        return Promise.resolve().then(function () { return own[method]({prayer:p}); }).then(function (r) {
          if (r && r.cancelled) return r;
          if (!r || r.error || r.ok === false || r.success === false || (method === 'pick' && !r.selected) || (method === 'clear' && r.selected)) throw Error('audio');
          return r;
        });
      }
      audioCall('status').then(selected).catch(soundError);
      choose.onclick = function () {
        choose.disabled = true;
        audioCall('pick').then(function (result) {
          selected(result);
          if (!result.selected || result.cancelled) return;
          setAlert([p], 'adhan'); show();
        }).catch(soundError).finally(function () { choose.disabled = false; });
      };
      clear.onclick = function () {
        clear.disabled = true;
        audioCall('clear').then(function (result) { if (result.cancelled) return; selected(result); if(S && S.nativeSync) S.nativeSync(true); })
          .catch(soundError).finally(function () { clear.disabled = false; });
      };
    }

    var leadSeg = body.querySelector('[data-iq-lead]'); if (leadSeg && leadSeg.jSet) leadSeg.jSet(String(c.lead));
    var phb = body.querySelector('#rs-phone');
    if (phb) phb.addEventListener('click', function () {
      var JA = phoneJA();
      if (UI.haptic) UI.haptic();
      function check(r) { if (r === false || (r && (r.error || r.ok === false || r.success === false))) throw Error('settings'); }
      Promise.resolve().then(function () { return JA.openChannelSettings({prayer:p}); }).then(check)
        .catch(function () { return JA.openAppSettings(); }).then(check)
        .catch(function () { UI.toast(T9('تعذّر فتح الإعدادات', 'Could not open settings')); });
    });  
    function iqAt() { var e = body.querySelector('#rs-iq-at'), a = IQ && IQ.at(p, at, IQ.conf(place)); if (e) e.textContent = a ? T9('الإقامة ', 'Iqama ') + timeText(a) : T9('بدون إقامة', 'No iqama'); }
    iqAt(iqm);
    body.addEventListener('change', function (e) {
      if (e.target.closest && e.target.closest('.iq-alert-controls')) { iqAt(); render(); return; }
      if (e.target.closest && e.target.closest('#adhan-options')) return;
      var t = e.target.closest ? e.target.closest('.j-seg,.j-stepper') : null; if (!t) return;
      var v = e.detail && e.detail.value;
      if (t.dataset.k === 'pre' && R) {
        var cfg = R.load(), n = +v, list = (cfg.prayer.on ? (cfg.prayer.prayers || []) : []).filter(function (x) { return x !== p; });  
        if (n > 0) { list.push(p); cfg.prayer.before = n; cfg.prayer.on = true; }
        cfg.prayer.prayers = FIVE.filter(function (x) { return list.indexOf(x) >= 0; }); if (!cfg.prayer.prayers.length) cfg.prayer.on = false;
        var stored = R.save(cfg);
        if (stored.prayer.on !== cfg.prayer.on || stored.prayer.before !== cfg.prayer.before || String(stored.prayer.prayers) !== String(cfg.prayer.prayers)) {
          if (t.jSet) t.jSet(String(stored.prayer.on && stored.prayer.prayers.indexOf(p) >= 0 ? stored.prayer.before : 0));
          return;
        }
        if (R.changed) R.changed(true);
      } else if (t.dataset.k === 'mark') {
        if (!setMark(st.day, p, +v || 0)) {
          if (t.jSet) t.jSet(String(marks(logGet(), dkey(st.day))[FIVE.indexOf(p)]));
          return;
        }
      } else if (t.classList.contains('j-stepper') && S) {
        S.set('prayer.iqama.min.' + p, +v);
        var minutes = IQ ? IQ.conf(place).min[p] : S.get('prayer.iqama.min.' + p);
        if (t.jSet) t.jSet(String(+minutes || 0));
        iqAt();
      } else return;
      render();
    });
    return sh;
  }
   
  function bellFocus(p) { var a = document.activeElement; if (a && a !== document.body && a !== document.documentElement && a.isConnected) return; var b = document.querySelector('#times .p-bell2[data-p="' + p + '"]'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} }
  function openQada() {
    if (!UI || !UI.sheet) return;
    var q = qadaGet();
    var html = '<div class="p-rs"><p class="p-rs__note">' + T9('عدد الصلوات الفائتة التي تريد قضاءها. اضغط − بعد كل صلاة تقضيها.', 'Missed prayers to make up. Tap − after each one you make up.') + '</p>' +
      FIVE.map(function (p) { return '<div class="p-rs__row"><span class="p-rs__val">' + nm(p) + '</span><div class="j-stepper" data-p="' + p + '" data-min="0" data-max="99999" data-value="' + q[p] + '"><button data-step="-1"></button><output></output><button data-step="1"></button></div></div>'; }).join('') + '</div>';
    var sh = UI.sheet({ title: T9('صلوات القضاء', 'Qada prayers'), body: html, detents: ['medium', 'large'], done: T9('تم', 'Done') });
    var body = sh.body || sh.el; if (UI.wire) UI.wire(body);
    body.addEventListener('change', function (e) {
      var t = e.target.closest ? e.target.closest('.j-stepper') : null; if (!t || !t.dataset.p) return;
      var all = qadaGet(), prev = all[t.dataset.p];
      all[t.dataset.p] = Math.max(0, +e.detail.value || 0);
      if (!writeJSON(QADA_KEY, all)) { if (t.jSet) t.jSet(prev); return; }
      render();
    });
  }
  (function wire24b() {
    var list = $('times');
    if (list) list.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.p-bell')) return;
      var li = e.target.closest ? e.target.closest('li') : null; if (!li) return;
      var i = Array.prototype.indexOf.call(list.children, li), p = ORDER[i]; if (FIVE.indexOf(p) >= 0) openRow(p);
    });
    var qb = $('track-qada'); if (qb) qb.addEventListener('click', openQada);
    var inf = $('times-info'); if (inf) inf.addEventListener('click', function () { if (UI) UI.toast(T9('الجرس يشغّل الأذان أو يوقفه، واضغط الصلاة لخيارات التنبيه والتذكير والإقامة.', 'The bell turns the adhan on or off. Tap a prayer for alert, reminder and iqama options.'), { icon: 'info', ms: 4500 }); });
    window.addEventListener('storage', function (e) { if (e.key === LOG_KEY || e.key === QADA_KEY) render(); });
  })();

  

  function hijriDay(d) { return S.hijriParts(d).d; }
  function chip(icon, text, opt) {
    var a = el(opt && opt.href ? 'a' : 'button', 'p-chip' + (opt && opt.cls ? ' ' + opt.cls : ''));
    if (opt && opt.href) a.href = opt.href; else a.type = 'button';
    a.innerHTML = ic(icon) + '<span></span>'; a.querySelector('span').textContent = text;
    if (opt && opt.tip) a.addEventListener('click', function () { if (UI) UI.toast(opt.tip, { icon: icon, ms: 5000 }); });
    return a;
  }
  function drawChips(st) {
    var box = $('sun-chips'); if (!box) return;
    var now = new Date(), t = st.t, d = st.day, T = T9, tm = timesFor(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1));
    var hd = $('sun-h'); if (hd) hd.textContent = T('سنن وأوقات', 'Sunnah & times');
    box.textContent = '';
    var sw = sunWin(st, now); if (!sw) return; var duhaA = sw.duhaA, duhaB = sw.duhaB;  
     
    var nh = now < t.fajr ? null : now < duhaA ? duhaA : now >= duhaB && now < t.dhuhr ? t.dhuhr : now >= t.asr && now < t.maghrib ? t.maghrib : null;
    if (nh) box.appendChild(chip('warning', T('وقت نهي عن النافلة حتى ', 'No voluntary prayer until ') + shortTime(nh), { cls: 'is-warn', tip: T('أوقات النهي: بعد الفجر حتى ارتفاع الشمس، وقبيل الظهر، وبعد العصر حتى المغرب. تُصلّى فيها الفريضة الفائتة وذوات السبب.', 'Forbidden times: after Fajr until the sun has risen, just before Dhuhr, and after Asr until Maghrib. Missed obligatory prayers may still be prayed.') }));
    var dow = d.getDay(), friEve = dow === 4 && now >= t.maghrib;
    if (dow === 5 || friEve) {
      box.appendChild(chip('quran', T('سورة الكهف', 'Surat al-Kahf'), { href: '/islam/quran/#18', cls: 'is-tint' }));
      var jc = IQ ? IQ.conf(place) : null, j = dow === 5 && IQ ? IQ.jumuaAt(t.dhuhr, jc) : null;
      if (j && j > now) box.appendChild(chip('mosque', T('خطبة الجمعة ', 'Jumuah khutbah ') + shortTime(j), { cls: 'is-tint' }));
    }
    var tom = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), hT = hijriDay(tom), hN = hijriDay(d);
    if (tom.getDay() === 1 || tom.getDay() === 4) box.appendChild(chip('crescent', T('صيام الغد ', 'Fast tomorrow ') + (tom.getDay() === 1 ? T('الاثنين', 'Monday') : T('الخميس', 'Thursday')), { tip: T('كان النبي ﷺ يتحرّى صيام الاثنين والخميس (الترمذي ٧٤٥).', 'The Prophet ﷺ used to fast on Mondays and Thursdays (Tirmidhi 745).') }));
    if ((hT >= 13 && hT <= 15) || (hN >= 13 && hN <= 15 && now < t.fajr)) box.appendChild(chip('crescent', T('الأيام البيض ', 'White days ') + (hT >= 13 && hT <= 15 ? T('غدًا ', 'tomorrow ') + num9(hT) : ''), { tip: T('صيام ثلاثة أيام من كل شهر: ١٣ و١٤ و١٥ (الترمذي ٧٦١).', 'Fasting three days each month: the 13th, 14th and 15th (Tirmidhi 761).') }));
  }

  

  function sunWin(st, now) {
    var t = st.t, d = st.day, M = 60000, early = !st.other && now < t.fajr;
    var fajr = early ? t.fajr : st.tm.fajr;
    var magh = early ? st.y.maghrib : t.maghrib;
    var w = nightParts(magh, fajr); if (!w) return null;
    w.duhaA = new Date(+t.sunrise + 15 * M); w.duhaB = new Date(+t.dhuhr - 10 * M); return w;
  }
  var SNR = [['fajr', 2, 0, 'fajr'], ['dhuhr', 4, 2, 'dhuhr'], ['asr', 0, 0, 'asr'], ['maghrib', 0, 2, 'maghrib'], ['isha', 0, 2, 'isha'], ['witr', 0, 1, 'moon']];
  function snSq(n) { var s = ''; for (var i = 0; i < n; i++) s += '<i class="p-sn__rk' + (i && i % 2 === 0 ? ' is-gap' : '') + '"></i>'; return s || '<i class="p-sn__none"></i>'; }
  function snAt(d) { return '<bdi>' + shortTime(d) + '</bdi>'; }  
  function drawSunnah(st) {
    var box = $('sn-pics'); if (!box || !document.body.classList.contains('p-sn-on')) return;
    var now = new Date(), t = st.t, w = sunWin(st, now), T = T9; if (!w) return;
    function pc(A, B, x) { return (Math.max(0, Math.min(1, (x - A) / (B - A))) * 100).toFixed(2) + '%'; }
    function seg(cls, a, b, A, B) { return '<i class="p-sn__seg ' + cls + '" style="inset-inline-start:' + pc(A, B, a) + ';width:' + (Math.max(0, Math.min(1, (b - a) / (B - A))) * 100).toFixed(2) + '%"></i>'; }
    function nowAt(A, B) { return now >= A && now <= B ? '<i class="p-sn__now" style="inset-inline-start:' + pc(A, B, now) + '"></i>' : ''; }
    function lab(cls, pos, icon, d) { return '<span class="' + cls + '"' + (pos ? ' style="inset-inline-start:' + pos + '"' : '') + '>' + (icon ? ic(icon) : '') + snAt(d) + '</span>'; }
    function card(c, icon, title, end, body) { return '<div class="j-card p-sn__card" style="--c:var(--j-c-' + c + ')"><div class="p-sn__hd">' + ic(icon) + '<span>' + title + '</span><span class="p-sn__end">' + end + '</span></div>' + body + '</div>'; }
    var nx = st.next.tomorrow ? 'witr' : st.next.prayer;
    var rows = SNR.map(function (r) {
      var name = r[0] === 'witr' ? T('الوتر', 'Witr') : nm(r[0]);
      return '<li class="p-sn__row' + (r[0] === nx ? ' is-next' : '') + (r[0] === 'witr' ? ' is-witr' : '') + '" style="--c:var(--j-c-' + (TILE[r[0]] || 'teal') + ')">' +
        '<span class="j-sr">' + name + ': ' + num9(r[1]) + ' ' + T('قبل', 'before') + T('، ', ', ') + num9(r[2]) + ' ' + T('بعد', 'after') + '</span>' +
        '<span class="p-sn__side p-sn__b" aria-hidden="true">' + snSq(r[1]) + '</span>' +
        '<span class="p-sn__mid" aria-hidden="true"><span class="j-row__icon">' + ic(r[3]) + '</span><span class="p-sn__nm">' + name + '</span>' + (t[r[0]] ? '<span class="p-sn__at">' + snAt(t[r[0]]) + '</span>' : '') + '</span>' +
        '<span class="p-sn__side p-sn__a" aria-hidden="true">' + snSq(r[2]) + '</span></li>';
    }).join('');
    var raw = card('emerald', 'checklist', T('السنن الرواتب', 'Sunnah rawatib'), (rak82(12) || num9(12) + T(' ركعة', ' rak\'ahs')),
      '<div class="p-sn__cols" aria-hidden="true"><span>' + T('قبل', 'Before') + '</span><span></span><span>' + T('بعد', 'After') + '</span></div><ol class="p-sn__list">' + rows + '</ol>');
    var A = t.sunrise, B = t.dhuhr;
    var duha = card('orange', 'sun', T('الضحى', 'Duha'), snAt(w.duhaA) + ' – ' + snAt(w.duhaB),
      '<div class="p-sn__bar">' + seg('is-wait', A, w.duhaA, A, B) + seg('is-duha', w.duhaA, w.duhaB, A, B) + seg('is-wait', w.duhaB, B, A, B) + nowAt(A, B) + '</div>' +
      '<div class="p-sn__lb">' + lab('is-s', '', 'sunrise', A) + lab('is-e', '', 'dhuhr', B) + '</div>');
    var M0 = w.magh, F = w.fajr;
    var night = card('purple', 'moon', T('الثلث الأخير', 'Last third'), snAt(w.third) + ' – ' + snAt(F),
      '<div class="p-sn__bar is-night">' + seg('is-n', M0, w.t1, M0, F) + seg('is-n', w.t1, w.third, M0, F) + seg('is-last', w.third, F, M0, F) + nowAt(M0, F) + '</div>' +
      '<div class="p-sn__lb">' + lab('is-s', '', 'maghrib', M0) + lab('is-m', '33.33%', '', w.t1) + lab('is-m is-k', '66.67%', '', w.third) + lab('is-e', '', 'fajr', F) + '</div>');
    box.innerHTML = raw + '<div class="p-sn__two">' + duha + night + '</div>';
  }
  (function () {  
    var tab = $('sn-tab'), nav = tab && tab.parentNode, first = nav && nav.querySelector('a[href="/islam/prayer/"]'); if (!first) return;
    tab.textContent = T9('السنن', 'Sunnah');
    var pane = $('p-sunnah'); if (pane) pane.setAttribute('aria-label', T9('السنن', 'Sunnah'));
    function set(on) {
      var b = document.body; if (b.classList.contains('p-sn-on') === on) return;
      b.classList.toggle('p-sn-on', on);
      if (on) { first.removeAttribute('aria-current'); tab.setAttribute('aria-current', 'page'); } else { tab.removeAttribute('aria-current'); first.setAttribute('aria-current', 'page'); }
      try { history.replaceState(history.state, '', on ? '#sunnah' : location.pathname + location.search); } catch (e) {}
      if (on && viewOff) { viewOff = 0; render(); }  
      if (on) drawSunnah(state(new Date()));
      try { window.scrollTo(0, 0); } catch (e) {}
    }
    first.addEventListener('click', function (e) { e.preventDefault(); set(false); });
    tab.addEventListener('click', function (e) { e.preventDefault(); set(true); });
    window.addEventListener('hashchange', function () { set(location.hash === '#sunnah'); });
  })();

   
  function pStrip(list) {
    if (!list) return; list.classList.add('p-strip');
    Array.prototype.forEach.call(list.children, function (li) {
      var row = li.firstElementChild; if (!row) return;
      var bell = row.querySelector('.p-bell'); if (bell) bell.remove();
      var at = row.querySelector('.p-time__at'); if (at) at.textContent = at.textContent.replace(/^\s*(ص|م|AM|PM)\s*|\s*(ص|م|AM|PM)\s*$/gi, '');
      if (row.classList.contains('is-current')) { var s = row.querySelector('.j-row__sub'); if (s && !s.classList.contains('p-adhan-status')) s.remove(); }
    });
  }
   
  var lastMinute = -1, lastDay = '';
  function shareTodayCard() {
    var cards=window.FawzCards;
    if (!cards) return;
    var current=shown(state(new Date())), known=S && S.uaeCity && S.uaeCity(place);
    var city=known ? (S.lang()==='ar'?known.name:known.nameEn || known.name) : (areaName() || place.name || '');
    var language=S && S.lang ? S.lang() : 'ar';
    var date=new Intl.DateTimeFormat(language,{year:'numeric',month:'long',day:'numeric'}).format(current.day);
    var rows=ORDER.map(function(key){return [cards.prayerName(key) || pt(NAMES[key]),timeText(current.t[key])];});
    cards.open({kind:'prayer',title:pt('مواقيت الصلاة'),reference:[city,date].filter(Boolean).join(' · '),timeRows:rows});
  }
  var cardAction=$('p-share-card');
  if (cardAction) {
    cardAction.addEventListener('click',shareTodayCard);
    function showCardAction(){
      if (window.FawzCards) {cardAction.textContent=FawzCards.pictureLabel();cardAction.hidden=false;}
    }
    showCardAction(); window.addEventListener('DOMContentLoaded',showCardAction,{once:true});
  }
   
  var viewOff = 0, viewBase = '', daysSig = '';
   
  function dayState(st, n) {
    function add(k) { return new Date(st.day.getFullYear(), st.day.getMonth(), st.day.getDate() + k); }
    return { day: add(n), t: timesFor(add(n)), y: timesFor(add(n - 1)), tm: timesFor(add(n + 1)), other: true };
  }
  function shown(st) { return viewOff ? dayState(st, viewOff) : st; }
   
  function rowDay(st, p) { return !viewOff && p === 'fajr' && st.next.tomorrow ? dayState(st, 1) : shown(st); }
  function drawDays(st) {
    var box = $('p-days'); if (!box) return;
    var k = dkey(st.day); if (k !== viewBase) { viewBase = k; viewOff = 0; }
    var l = (S && S.lang && S.lang()) || 'ar', loc = l === 'ar' ? 'ar-u-nu-latn' : l + '-u-nu-latn', td = l === 'en' ? 'Today' : pt('\u0627\u0644\u064a\u0648\u0645'), sig = k + l + td + viewOff; if (sig === daysSig) return;
    var had = box.contains(document.activeElement); daysSig = sig; box.textContent = '';
    for (var i = 0; i < 7; i++) (function (i) {
      var d = new Date(st.day.getFullYear(), st.day.getMonth(), st.day.getDate() + i, 12), b = el('button'), wd = '', full = '';
      try { wd = new Intl.DateTimeFormat(loc, { weekday: 'short' }).format(d); full = new Intl.DateTimeFormat(loc, { weekday: 'long', day: 'numeric', month: 'long' }).format(d); } catch (e) { wd = d.getMonth() + 1 + '/'; }
      b.type = 'button'; b.appendChild(el('span', '', i ? wd.replace(/^\u0627\u0644/, '') : td)); b.appendChild(el('b', '', String(d.getDate())));
      b.setAttribute('aria-pressed', String(i === viewOff)); b.setAttribute('aria-label', full || wd);
      b.addEventListener('click', function () { if (viewOff === i) return; viewOff = i; render(); });
      box.appendChild(b);
      if (had && i === viewOff) try { b.focus({ preventScroll: true }); } catch (e) {}
    })(i);
    var t0 = box.firstChild && box.firstChild.firstChild;
    var fit = function () { if (t0.scrollWidth > t0.clientWidth + 1) try { t0.textContent = new Intl.DateTimeFormat(loc, { weekday: 'short' }).format(st.day).replace(/^\u0627\u0644/, ''); } catch (e) {} };
    if (t0) { if (window.ResizeObserver) new ResizeObserver(fit).observe(t0); else fit(); }
  }
  function render() {
    var now = new Date(), st = state(now); drawDays(st);
    var other = viewOff > 0, vs = shown(st), vd = vs.day, t = vs.t, cur = other ? null : currentAdhanP(st, now);
    $('greg').textContent = greg(vd);
    $('hijri').textContent = hijri(vd);
    var th = document.querySelector('#today-h span'); if (th && th.dataset.o !== String(other)) { if (other || th.dataset.o) th.textContent = other ? 'مواقيت الصلاة' : 'مواقيت اليوم'; th.dataset.o = other; }  
    $('next-eyebrow').textContent = st.next.tomorrow ? 'صلاة الفجر غدًا' : 'الصلاة القادمة';
    $('next-name').textContent = nm(st.next.prayer);
    $('next-time').textContent = timeText(st.next.at);
    $('next-live').textContent = 'الصلاة القادمة ' + pn(st.next.prayer, st.next.at) + ' ' + C.untilText(st.next.at - now);
    iqHero(now, st);
     
     
    var list = $('times'), fa = document.activeElement, fp = fa && fa.dataset && list.contains(fa) ? fa.dataset.p : ''; list.textContent = '';  
    var look2 = 'list'; try { look2 = localStorage.getItem('jawna.prayer.look') === 'strip' ? 'strip' : 'list'; } catch (e) {}  
    ORDER.forEach(function (p) {
      var li = el('li'), row = el('div', 'j-row p-time');
      var isCur = cur && p === cur.prayer;  
      var isNext = !other && p === st.next.prayer;  
      var nextTom = isNext && st.next.tomorrow;
      if (!other && t[p] <= now && !isCur && !nextTom) row.classList.add('is-past');
      if (isCur) row.classList.add('is-current');
      if (isNext) row.classList.add('is-next');
      if (FIVE.indexOf(p) >= 0) row.classList.add('is-pressable', 'p-tap');  
      row.innerHTML = '<span class="j-row__icon" style="--c:var(--j-c-' + TILE[p] + ')">' + ic(p) + '</span>' +
        '<span class="j-row__body"><span class="j-row__title"></span><span class="j-row__sub"></span></span>' +
        '<bdi class="p-time__at j-num"></bdi>';  
      row.querySelector('.j-row__title').textContent = pn(p, t[p]);
      var sub = row.querySelector('.j-row__sub');
      var noT = isNaN(+(nextTom ? st.next.at : t[p]));  
      if (noT) sub.textContent = T9('\u0644\u0627 \u064a\u064f\u062d\u0633\u0628 \u0647\u0646\u0627 \u0627\u0644\u064a\u0648\u0645', 'Not computed here today');
      else if (row.classList.contains('is-current')) adhanStatusP(row, st, now, cur);
      else if (isNext && look2 === 'strip') sub.textContent = tileUntil(st.next.at - now);
      else sub.remove();
      if (look2 === 'list' && FIVE.indexOf(p) >= 0 && !row.querySelector('.j-row__sub')) {  
        var dayT = nextTom ? st.tm : t, jq = IQ && p === 'dhuhr' && !nextTom ? IQ.jumuaAt(dayT.dhuhr, st.iqc) : null, iqa = IQ && !jq ? IQ.at(p, dayT[p], st.iqc) : null;
        if (jq || iqa) { var sb = el('span', 'j-row__sub', (jq ? T9('الخطبة ', 'Khutbah ') : T9('الإقامة ', 'Iqama '))  ); sb.appendChild(el('bdi', 'p-sub__t', timeText(jq || iqa))); row.querySelector('.j-row__body').appendChild(sb); }
      }
      row.querySelector('.p-time__at').textContent = timeText(nextTom ? st.next.at : t[p]);  
      if (p === 'sunrise') row.appendChild(el('span', 'p-bell p-bell2 p-bell2--none'));
      else {  
        var k = soundOf(p), b = el('button', 'p-bell p-bell2'); b.type = 'button'; b.dataset.s = k; b.dataset.p = p;
        var mu = k !== 'off' && !!(C.muteOn && C.muteOn());  
        b.innerHTML = (mu ? ic('bell-slash') : kindIcon(k)) + '<span></span>'; b.querySelector('span').textContent = kindWord(k); if (mu) b.classList.add('is-muted');
        b.setAttribute('aria-label', nm(p) + ' · ' + kindWord(k) + (mu ? ' · ' + T9('الأذان مكتوم', 'Adhan muted') : '')); b.setAttribute('aria-haspopup', 'dialog');
        b.addEventListener('click', function () { openRow(p); });
        row.appendChild(b);
      }
      li.appendChild(row); list.appendChild(li);
    });
    if (look2 === 'list') list.classList.remove('p-strip'); else pStrip(list);  
    if (fp) { var fb = list.querySelector('.p-bell2[data-p="' + fp + '"]'); if (fb) try { fb.focus({ preventScroll: true }); } catch (e) {} }
    askDraw(); webDraw(); quietHome();  
    soundNote();
    renderMeta(t);
    if (belowWait) belowLater(); else below(st, now);
    tickHero(now, st);
  }
  

  var belowWait = true;
  function below(st, now) {
    var vs = shown(st); drawSunCard(vs, now);
    drawDayInfo(vs, now); drawFast(st, now);  
    drawOtherCities(now);
    drawTracker(st);  
    drawChips(st);  
    drawSunnah(st);  
    var key = st.day.toDateString();
    if (key !== lastDay) { lastDay = key; renderWeek(); }  
  }
  function belowLater() {
    if (belowLater.on) return; belowLater.on = true;
    var done = false, go = function () { if (done) return; done = true; belowWait = false; var n = new Date(); below(state(n), n); };
    try { requestAnimationFrame(function () { setTimeout(go, 0); }); } catch (e) {}
    setTimeout(go, 300);  
  }
   
  function drawSunCard(st, now) {
    var b = $('p-sunc'); if (!b) return; var w = sunWin(st, now); b.hidden = !w; if (!w) return;
    $('p-sunc-t').textContent = T9('السنن وقيام الليل', 'Sunnah & night prayer');
    $('p-sunc-n').textContent = T9('الثلث الأخير من الليل', 'Last third of the night');
    span2($('p-sunc-nv'), w.third, w.fajr);
    $('p-sunc-d').textContent = T9('الضحى', 'Duha');
    span2($('p-sunc-dv'), w.duhaA, w.duhaB);
  }
   
  function span2(e, a, b) { if (!e) return; var x = el('bdi', '', timeText(a)), y = el('bdi', '', timeText(b)); e.replaceChildren(x, ' – ', y); }
  (function () { var b = $('p-sunc'); if (b) b.addEventListener('click', function () { var t = $('sn-tab'); if (t) t.click(); }); })();
   
  function quietHome() { var f = $('fpm-list'), q = $('p-quiet'); if (f && q && f.parentNode !== q) q.appendChild(f); }
  document.addEventListener('DOMContentLoaded', quietHome); setTimeout(quietHome, 1700);
  (function () { var h = $('p-quiet-h'); if (h) h.textContent = T9('التنبيهات', 'Alerts'); var m = $('p-muted'); if (m) m.addEventListener('click', function (e) { var q = $('p-quiet'); if (!q) return; e.preventDefault(); try { q.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) { q.scrollIntoView(); } }); })();
  

  function hashSheet() {
    if (location.hash === '#p-ask') return askFocus();  
    var m = /^#(fajr|dhuhr|asr|maghrib|isha)$/.exec(location.hash || ''); if (!m) return false;
    try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {}
    openRow(m[1]); return true;
  }
  function askFocus() {
    try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {}
    var a = $('p-ask'), h = $('p-ask-h'), t = a && !a.hidden ? h : $('p-same'); if (!t || t.hidden) return false;
    if (t === h) h.setAttribute('tabindex', '-1');
    try { t.scrollIntoView({ block: 'center' }); } catch (e) { t.scrollIntoView(); }
    if (t === h) try { h.focus({ preventScroll: true }); } catch (e) {}
    return true;
  }
  window.addEventListener('hashchange', hashSheet);
  var heroState = null;
  function tickHero(now, st) {
    st = st || heroState; if (!st) return; heroState = st;
    if (st.iq && now >= st.iq.at) { heroState = null; lastMinute = -1; render(); return; }
    var sv24 = S && S.saver && S.saver();  
    $('countdown').textContent = sv24 ? hmUp(st.iq ? st.iq.at - now : st.next.at - now) : st.iq ? IQ.left(st.iq.at - now) : hms(st.next.at - now);
     
  }

   
  var PEN9 = S && S.lang && S.lang() === 'en' ? { fajr: 'Fajr', sunrise: 'Sunrise', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' } : null;  
  function nm(p) { return PEN9 ? PEN9[p] : NAMES[p]; }
  function pn(p, at) { return (IQ && IQ.name(p, at)) || nm(p); }
  var heroEl = document.querySelector('.p-hero'), cntLbl = document.querySelector('.p-hero__count-label'), cntLbl0 = null, eyebrow0 = null;
  function iqLine() {
    var e = $('next-iq'); if (e) return e;
    e = el('p', 'j-iq'); e.id = 'next-iq'; e.hidden = true;
    var a = document.querySelector('.p-hero__at'); a.parentNode.insertBefore(e, a.nextSibling); return e;
  }
  function iqHero(now, st) {
    if (!IQ || !heroEl || !cntLbl) return;
    if (cntLbl0 == null) cntLbl0 = cntLbl.textContent;
    var T = IQ.T, line = iqLine(), iq = st.iq, n = st.next;
    heroEl.classList.toggle('is-iqama', !!iq); heroEl.classList.toggle('is-jumua', !iq && !!n.jumua);
    cntLbl.hidden = !(iq || n.jumua); $('next-eyebrow').hidden = !iq;  
    if (iq) {
      $('next-eyebrow').textContent = T('وقت الإقامة', 'Iqama time');
      $('next-name').textContent = pn(iq.p, iq.adhan);
      $('next-time').textContent = T('الإقامة ', 'Iqama ') + timeText(iq.at);
      cntLbl.textContent = T('الإقامة بعد', 'Iqama in');
      line.textContent = T('الأذان ', 'Adhan ') + timeText(iq.adhan); line.hidden = false;
      $('next-live').textContent = T('إقامة صلاة ', 'Iqama for ') + pn(iq.p, iq.adhan) + ' ' + C.untilText(iq.at - now);
      return;
    }
    $('next-name').textContent = pn(n.prayer, n.at);
    cntLbl.textContent = n.jumua ? T('خطبة الجمعة بعد', 'Jumuah khutbah in') : T('المتبقي', 'Time left');  
    if (n.jumua) {
      $('next-time').textContent = T('الخطبة ', 'Khutbah ') + timeText(n.at);
      line.textContent = T('الأذان ', 'Adhan ') + timeText(st.t.dhuhr); line.hidden = false;
      return;
    }
    var a = IQ.at(n.prayer, n.at, st.iqc);
    line.hidden = false; line.textContent = a ? T('الإقامة ', 'Iqama ') + timeText(a) : T('الإقامة متوقفة', 'Iqama off');  
  }

  function renderMeta(times) {
    var name = C.placeName(place);
    var area = areaName(); if (area) name = area;  
     
    var def = !!(place && place.isDefault), pn0 = def ? T24((S && S.DEFAULT_PLACE_NAME) || 'قرب العين (تقريبي)', 'Near Al Ain (approx.)') : name;
    var pp0 = $('p-place'); if (pp0) pp0.classList.toggle('is-def', def);  
    $('place-short').textContent = pn0; $('place-name').textContent = name;  
    var ps = $('place-set'); if (ps) { ps.hidden = !def; ps.textContent = T24('حدد موقعك', 'Set place'); }
    $('place-btn').setAttribute('aria-label', pn0 + (def ? ' · ' + T24('حدد موقعك', 'Set place') : ' · ' + T24('تغيير الموقع', 'Change location')));
    var pr = S ? S.get('prayer') : { method: 'Dubai', madhab: 'shafi', adjust: {} };
    var table = times && times.authority, exact = table && times.official === 'Official';
    var method = pr.method === 'Official' ? S.computedMethod(place) : pr.method;
    var m = S ? S.METHODS.find(function (x) { return x.id === method; }) : null;
    var mShort = m ? m.name.replace(/\s*\(.*\)$/, '') : 'دبي';
    $('method-name').textContent = exact ? S.officialMethodLabel(table) : mShort;
    var cityTable = pr.method === 'UAE' && S && S.uaeCity ? S.uaeCity(place) : null;
    $('method-short').textContent = cityTable ? T24('جداول الأوقاف الرسمية', 'Official Awqaf timetables') + (def ? '' : ' · ' + (S.lang() === 'en' ? cityTable.nameEn : cityTable.name)) : (pr.method === 'UAE' && S && S.uaeArea && S.uaeArea(place.lat, place.lon) ? T24('المواقيت الرسمية', 'Official UAE times') : (pr.method === 'UAE' ? T24('طريقة دبي', 'Dubai method') : T24('طريقة ', 'Method: ') + mShort)) + (pr.madhab === 'hanafi' ? T24(' · العصر حنفي', ' · Hanafi Asr') : '');  
    var mq = $('mosque-tools'); if (mq) mq.hidden = def;  
    if (exact) $('method-short').textContent = (S.lang() === 'ar' ? table.ar : table.en) + (def ? '' : ' · ' + times.timetableName[S.lang() === 'ar' ? 0 : 1]);  
    else if (times && times.estimated) $('method-short').textContent = S.tableLabel('مواقيت تقديرية', 'Estimated times');
    var source = $('p-prayer-source');
    if (source) {
      source.hidden = !table;
      source.textContent = table ? $('method-short').textContent : '';
    }
    var mt = $('p-method-t'); if (mt && (times || !mt.textContent.trim())) mt.textContent = $('method-short').textContent;  
    var fixed = !!(cityTable || (table && !times.hanafi));
    $('asr-name').textContent = fixed ? T24('حسب جدول المدينة', 'City timetable') : (pr.madhab === 'hanafi' ? 'الحنفي (المثلين)' : 'الجمهور (المثل)');
    var adj = pr.adjust ? Object.keys(pr.adjust).filter(function (k) { return pr.adjust[k]; }).length : 0;
    $('adjust-note').textContent = adj ? ar(adj) + ' معدّلة' : '';
    $('row-method').classList.toggle('is-disabled', !S || !UI);
    $('row-asr').disabled = fixed; $('row-asr').classList.toggle('is-disabled', !S || !UI || fixed);  
  }

  function renderSevenDays() {
    var tbl = $('week-table'), d0 = today();
    var html = '<thead><tr><th scope="col">' + (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en' ? 'Day' : 'اليوم') + '</th>'   + FIVE.map(function (p) { return '<th scope="col">' + nm(p) + '</th>'; }).join('') + '</tr></thead><tbody>';
    for (var i = 0; i < 7; i++) {
      var d = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i), t = timesFor(d);
      var wd, dn;
      try { wd = new Intl.DateTimeFormat('ar', { weekday: 'short' }).format(d); dn = new Intl.DateTimeFormat('ar-u-nu-arab', { day: 'numeric', month: 'numeric' }).format(d); } catch (e) { wd = ''; dn = ''; }
      html += '<tr class="' + (i === 0 ? 'is-today' : '') + (d.getDay() === 5 ? ' is-friday' : '') + '"><th scope="row"><b>' + (i === 0 ? 'اليوم' : wd) + '</b><small>' + dn + '</small></th>' +
        FIVE.map(function (p) { return '<td><bdi>' + shortTime(t[p]) + '</bdi></td>'; }).join('') + '</tr>';
    }
    tbl.innerHTML = html + '</tbody>';
  }

  var timetable;
  function renderWeek() {
    if (!timetable) timetable = window.FawzTimetable.mount({settings:S,core:C,compute:timesFor,today:today,name:nm,week:renderSevenDays});
    else timetable.refresh();
  }

   
  var otherCityCacheP = new Map();
  function drawOtherCities(now) {
    var box=$('p-other-cities'),cities=S.get('otherCities');if(!box)return;
    box.hidden=!cities.length;if(!cities.length){otherCityCacheP.clear();return;}
    var rows=cities.map(function(city){var day=C.placeToday(now,city),key=JSON.stringify(city)+':'+dkey(day),r=otherCityCacheP.get(key);if(!r){r=window.FawzTimetable.cityData(S,C,city,now);if(otherCityCacheP.size>12)otherCityCacheP.clear();otherCityCacheP.set(key,r);}var next=FIVE.filter(function(p){return +r.times[p]>+now;})[0];r.next={prayer:next||'fajr',at:next?r.times[next]:r.tomorrow.fajr};return r;});
    $('p-other-title').textContent=pt('مدن أخرى');var first=rows[0];
    $('p-other-next').textContent=pt('الصلاة القادمة في {city}').replace('{city}',pt(first.city.name))+': '+nm(first.next.prayer)+' '+digitsP(C.placeClock(first.next.at,first.city))+' · '+pt('بتوقيتها المحلي');
    var head=el('thead'),tr=el('tr');[(S && S.lang && S.lang() === 'en') ? 'City' : pt('اسم المدينة')]  .concat(ORDER.map(nm)).forEach(function(n){var th=el('th','',n);th.scope='col';tr.appendChild(th);});head.appendChild(tr);var body=el('tbody');
    rows.forEach(function(r){var tr=el('tr'),th=el('th');th.scope='row';th.appendChild(el('b','',pt(r.city.name)));var sub=el('small');sub.textContent=(function(tz){try{var p=new Intl.DateTimeFormat(S&&S.lang?S.lang():'en',{timeZone:tz,timeZoneName:'shortOffset'}).formatToParts(new Date()).filter(function(x){return x.type==='timeZoneName';})[0];return p?p.value:tz;}catch(e){return tz;}})(r.city.tz); th.appendChild(sub);tr.appendChild(th);ORDER.forEach(function(p){var td=el('td'),b=el('bdi','',digitsP(C.placeClock(r.times[p],r.city)));td.appendChild(b);tr.appendChild(td);});body.appendChild(tr);});$('p-other-table').replaceChildren(head,body);
  }
  S.on('otherCities',function(){otherCityCacheP.clear();drawOtherCities(new Date());});
  window.addEventListener('jawna-prayer-table', function () { otherCityCacheP.clear(); drawOtherCities(new Date()); });

  function renderQibla() {  
    var q = C.qibla(place); if (q == null || !$('qibla-needle')) return;
    $('qibla-needle').setAttribute('transform', 'rotate(' + q.toFixed(1) + ' 32 32)');
    $('qibla-deg').textContent = ar(Math.round(q)) + '°';
    var dirs = ['الشمال', 'الشمال الشرقي', 'الشرق', 'الجنوب الشرقي', 'الجنوب', 'الجنوب الغربي', 'الغرب', 'الشمال الغربي'];
    $('qibla-sub').textContent = 'نحو ' + dirs[Math.round(q / 45) % 8] + ' · افتح البوصلة';
  }

   
  var AREA_KEY = 'jawna.place.area', areaBusy = '';
  function T24(a, e) { return S && S.lang && S.lang() === 'en' ? e : a; }
   
  function placeReq(k) {
    var w = window, c = w.__fzPlaceReq; if (c && c.k === k) return c.p;
    var p = fetch('/islam/api/place?lat=' + k.split(',')[0] + '&lon=' + k.split(',')[1], { credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : null; });
    w.__fzPlaceReq = { k: k, p: p };
    p.then(function (j) { if (!j && w.__fzPlaceReq && w.__fzPlaceReq.p === p) w.__fzPlaceReq = null; }, function () { if (w.__fzPlaceReq && w.__fzPlaceReq.p === p) w.__fzPlaceReq = null; });
    return p;
  }
  function areaName() {
    if (!place || place.isDefault || place.id !== 'here') return '';
    var k = (+place.lat).toFixed(2) + ',' + (+place.lon).toFixed(2), a = readJSON(AREA_KEY, null), en = S && S.lang && S.lang() === 'en';
    if (a && a.k === k && Date.now() - (a.t || 0) < 30 * 864e5) { var L = en || (S && S.lang && S.lang() !== 'ar') ? a.en : a.ar, ds = L && (S && S.areaDistrict ? S.areaDistrict(L) : L.district);   return L && L.city ? L.city + (ds ? ' - ' + ds : '') : ''; }
    if (areaBusy !== k && navigator.onLine !== false && window.fetch) {
      areaBusy = k;
      placeReq(k).then(function (j) {
        if (!j || !j.ar || !j.en || !(j.ar.city || j.en.city)) { setTimeout(function () { areaBusy = ''; }, 60000); return; }
        writeJSON(AREA_KEY, { k: k, t: Date.now(), ar: j.ar, en: j.en }); renderMeta();
      }, function () { setTimeout(function () { areaBusy = ''; }, 60000); });
    }
    return a && a.k === k ? (en ? a.en && a.en.city : a.ar && a.ar.city) || '' : '';
  }

   
  function openPlace() {
    if (!UI) { locate(); return; }
    C.placeSheet(UI, place, function (p) {
      place = p; lastDay = ''; render();
      UI.toast('المواقيت لـ' + C.placeName(p), { icon: 'location' });
    });
  }
  function locate() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(function (pos) {
      var saved = C.savePlace({ lat: Math.round(pos.coords.latitude * 100) / 100, lon: Math.round(pos.coords.longitude * 100) / 100, name: (S && S.nearName && S.nearName(Math.round(pos.coords.latitude * 100) / 100, Math.round(pos.coords.longitude * 100) / 100)) || 'موقعي الحالي', id: 'here' });
      if (!saved) return window.alert(T24('لم يُحفظ التغيير', 'The change was not saved.'));
      place = saved; lastDay = ''; render();
    }, function () {}, { timeout: 15000 });
  }
  $('place-btn').addEventListener('click', function () { if (S && S.tapPlace && S.placeHint && S.placeHint()) S.tapPlace(function () { place = C.loadPlace(); lastDay = ''; render(); }); else openPlace(); });  
  window.addEventListener('jawna-place-hint', function () { renderMeta(shown(state(new Date())).t); });
  $('row-place').addEventListener('click', openPlace);
  $('p-method').addEventListener('click', function () { $('row-method').click(); });  
  $('row-method').addEventListener('click', function () {
    if (!S || !UI) return;
    UI.pick({ title: 'طريقة الحساب', value: S.get('prayer.methodAuto') ? 'auto' : S.get('prayer.method'), detents: ['large'], footer: T24('«الإمارات (المواقيت الرسمية)» تطابق جداول الهيئة العامة للشؤون الإسلامية والأوقاف لكل منطقة.', '"UAE (official)" matches the GAIAE (Awqaf) timetable for each area.')  , options: S.methodOptions(place) })
      .then(S.chooseMethod);
  });
  $('row-asr').addEventListener('click', function () {
    if (!S || !UI) return;
    UI.pick({ title: 'وقت العصر', value: S.get('prayer.madhab'), detents: ['fit'], options: [{ value: 'shafi', label: 'الجمهور', sub: 'الشافعي والمالكي والحنبلي — ظل الشيء مثله' }, { value: 'hanafi', label: 'الحنفي', sub: 'ظل الشيء مثلاه — العصر أبكر بقليل في الحساب الآخر' }] })
      .then(function (v) { if (v) S.set('prayer.madhab', v); });
  });
  if (S) S.on('prayer', function () { lastDay = ''; render(); });
  window.addEventListener('storage', function (e) { if (e.key === C.PLACE_KEY) { place = C.loadPlace(); lastDay = ''; render(); } if (e.key === ADHAN_KEY) { adhanOn = readJSON(ADHAN_KEY, adhanOn); render(); } if (e.key === SOUND_KEY || e.key === 'jawna.adhan.options' || e.key === ASKED_KEY) render();   if (rowShow && (e.key === ADHAN_KEY || e.key === SOUND_KEY || e.key === 'jawna.adhan.options')) rowShow(); });

   
  var audio = new Audio(), unlocked = false;
  audio.preload = 'auto';
  function anyOn() { return FIVE.some(function (p) { return adhanOn[p]; }); }
  

  function loudOn() { return FIVE.some(function (p) { var v = soundOf(p); return v === 'adhan' || v === 'beeps'; }); }
  function inApp() { var C0 = window.Capacitor; return !!(C0 && ((C0.isNativePlatform && C0.isNativePlatform()) || (C0.Plugins && C0.Plugins.JawnaAlarm))); }
  function soundNote() { $('sound-note').hidden = unlocked || inApp() || !anyOn() || !loudOn() || !!(C.muteOn && C.muteOn()); }
  window.addEventListener('fawz-quiet', function () { render(); });  
   
  var adhanAvailability = null, adhanRun = 0;
  function prayerAudio() {
    if (!adhanAvailability) adhanAvailability = fetch('/islam/alarm/audio-availability.json?v=5da60bb0b4a2').then(function (r) {  
      if (!r.ok) return null; return r.json();
    }).then(function (j) { return j && j.v === 1 && j.adhan && j.adhan.src === '/alarm/adhan.mp3' && j.adhan.type === 'audio/mpeg' ? j.adhan.src : null; }).catch(function () { return null; });
    return adhanAvailability;
  }
  function primePrayerAudio() {
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); return Promise.resolve(ctx.resume()).then(function () { return ctx.state === 'running'; }, function () { return false; }); } catch (e) { return Promise.resolve(false); }
  }
  function unlock(quiet) {
    if (unlocked) return; quiet = quiet === true;
     
    var primed = primePrayerAudio();
    function done(tone) { unlocked = true; soundNote(); if (UI && !quiet) UI.toast(S && S.lang && S.lang() === 'en' ? (tone ? 'Prayer alert enabled' : 'Adhan audio enabled') : (tone ? 'تنبيه الصلاة مفعّل' : 'صوت الأذان مفعّل'), { icon: 'speaker' }); }
    function tone() { return primed.then(function (ok) { if (ok) done(true); }); }
    prayerAudio().then(function (src) {
      if (!src) return tone();
      audio.src = src;
      try { var p = audio.play(); if (p && p.then) return p.then(function () { audio.pause(); audio.currentTime = 0; done(false); }, tone); audio.pause(); done(false); } catch (e) { return tone(); }
    });
  }

  var beepTimer = null, ctx = null;
  function beepBurst() {  
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch (e) { return false; }
    for (var n = 0; n < 4; n++) {
      var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + n * 0.18;
      o.frequency.value = 880; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.4, t + 0.02); g.gain.linearRampToValueAtTime(0, t + 0.12);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.14);
    }
    return true;
  }
  function beeps() {
    if (!beepBurst()) return;
    var beep = beepBurst;
    beepTimer = setInterval(beep, 1400);
    var bt = beepTimer; setTimeout(function () { if (beepTimer === bt) { clearInterval(bt); beepTimer = null; } }, 30000);  
  }
   
  function gentleNote(prayer) {
    try { if (navigator.vibrate) navigator.vibrate([300, 150, 300]); } catch (e) {}
    if (UI && UI.toast) UI.toast(T9('حان وقت صلاة ', 'Time for ') + nm(prayer) + T9('', ' prayer'), { icon: 'bell' });
    chimeTone();
  }
  function chimeTone() {  
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch (e) { return; }
    [523.25, 659.25, 783.99, 1046.5].forEach(function (f, k) {
      var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + k * 0.22;
      o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.3, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 1.7);
    });
  }

  var adhanFeedback = null;
  function playAdhan(prayer) {
    var JA0 = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.JawnaAlarm; if (JA0 && JA0.setAlarms) return;  
    if (C.quietAt && C.quietAt()) { if (UI && UI.toast) UI.toast(T9('تنبيه صامت: حان وقت صلاة ', 'Silent: time for ') + nm(prayer) + T9('', ' prayer'), { icon: 'bell-slash' }); return; }  
    if (soundOf(prayer) === 'note') { gentleNote(prayer); return; }
    $('ring-time').textContent = C.clock(new Date());
    $('ring-label').textContent = 'صلاة ' + NAMES[prayer];
    $('ring').hidden = false;
    var run = ++adhanRun, fallbackStarted = false;
    var A = window.JawnaAdhan, opts = A && A.get(), voice = A && A.selected();
    if (A) { A.stopPreview(); adhanFeedback = A.startFeedback(); }
    function fallback() { if (run !== adhanRun || $('ring').hidden || fallbackStarted) return; fallbackStarted = true; beeps(); }
    if (soundOf(prayer) === 'beeps') { fallback(); return; }  
    prayerAudio().then(function (src) {
      if (run !== adhanRun || $('ring').hidden) return;
      if (!src) { fallback(); return; }
      audio.src = voice ? voice.src : src; audio.currentTime = 0; audio.loop = false;
      audio.ontimeupdate = function () { if (opts && opts.length === 'short' && audio.currentTime >= voice.short) { audio.pause(); audio.ontimeupdate = null; } };
      audio.onerror = function () { audio.onerror = null; fallback(); };
      try { var p = audio.play(); if (p && p.catch) p.catch(fallback); } catch (e) { fallback(); }
    });
  }

  function stopAdhan() {
    adhanRun++;
    audio.pause(); audio.onerror = audio.ontimeupdate = null;
    if (adhanFeedback) { adhanFeedback(); adhanFeedback = null; }
    if (beepTimer) { clearInterval(beepTimer); beepTimer = null; }
    $('ring').hidden = true;  
    if (UI && UI.toast) UI.toast(T9('تم إيقاف الأذان', 'Adhan stopped'), { icon: 'bell-slash' });
  }

  var lastTick = Date.now();
  function tick() {
    var now = Date.now(), since = new Date(Math.max(lastTick, now - 5 * 60000) - 1);
    if ($('ring').hidden) {
      Object.keys(C.PRAYERS).some(function (p) {
        if (!adhanOn[p]) return false;
        var at = C.nextRing({ prayer: p, offset: 0, days: [] }, since);
        if (at && at.getTime() <= now) { playAdhan(p); return true; }
        return false;
      });
    }
    var m = new Date(now).getMinutes();
    if (m !== lastMinute) { lastMinute = m; render(); } else if (!(S && S.saver && S.saver())) tickHero(new Date(now));  
    lastTick = now;
    tickFast(new Date(now));  
  }

  $('stop').addEventListener('click', stopAdhan);
  $('after-close').addEventListener('click', function () { $('after').hidden = true; });
  $('sound-on').addEventListener('click', function () { unlock(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { lastMinute = -1; tick(); } });
  lastMinute = new Date().getMinutes();
  render();
  setInterval(tick, 1000);
  if (document.readyState === 'complete') hashSheet(); else document.addEventListener('DOMContentLoaded', hashSheet);  
    if (S && S.askPlaceOnce) S.askPlaceOnce(function () { place = C.loadPlace(); lastDay = ''; render(); });
})();

 

 
