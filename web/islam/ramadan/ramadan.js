 
(function (root) {
  'use strict';
  var DAY = 86400000, PAGE = [1,8,13,24,32,37,45,56,65,69,77,84,91,96,101,109,113,120,127,134,142,149,153,161,171,177,184,189,194,198,204,210,218,223,227,232,238,241,245,253,256,260,264,267,272,277,282,289,290,294,303,309,316,323,331,339,346,355,364,371,377,385,394,402,409,415,426,434,442,447,451,459,467,474,480,488,494,500,505,508,513,517,520,527,531,538,545,553,559,568,573,580,585,588,595,599,607,615,621,628,634,641,648,656,664,669,672,675,679,683,687,693,701,706,711,715,720,727,734,740,747,753,760,765,773,778,783,790,798,808,817,825,834,842,849,858,863,871,880,884,891,900,908,914,920,927,932,936,941,947,955,966,977,985,992,998,1006,1012,1022,1028,1036,1042,1050,1059,1075,1085,1092,1098,1104,1110,1114,1118,1125,1133,1142,1150,1161,1169,1177,1186,1194,1201,1206,1213,1222,1230,1236,1242,1249,1256,1262,1267,1272,1276,1283,1290,1297,1304,1308,1315,1322,1329,1335,1342,1347,1353,1358,1365,1371,1379,1385,1390,1398,1407,1418,1426,1435,1443,1453,1462,1471,1479,1486,1493,1502,1511,1519,1527,1536,1545,1555,1562,1571,1582,1591,1601,1611,1619,1627,1634,1640,1649,1660,1666,1675,1683,1692,1700,1708,1713,1721,1726,1736,1742,1750,1756,1761,1769,1775,1784,1793,1803,1818,1834,1854,1873,1893,1908,1916,1928,1936,1944,1956,1966,1974,1981,1989,1995,2004,2012,2020,2030,2037,2047,2057,2068,2079,2088,2096,2105,2116,2126,2134,2145,2156,2161,2168,2175,2186,2194,2202,2215,2224,2238,2251,2262,2276,2289,2302,2315,2327,2346,2361,2386,2400,2413,2425,2436,2447,2462,2474,2484,2494,2508,2519,2528,2541,2556,2565,2574,2585,2596,2601,2611,2619,2626,2634,2642,2651,2660,2668,2674,2691,2701,2716,2733,2748,2763,2778,2792,2802,2812,2819,2823,2828,2835,2845,2850,2853,2858,2867,2876,2888,2899,2911,2923,2933,2952,2972,2993,3016,3044,3069,3092,3116,3139,3160,3173,3182,3195,3204,3215,3223,3236,3248,3258,3266,3274,3281,3288,3296,3303,3312,3323,3330,3337,3347,3355,3364,3371,3379,3386,3393,3404,3415,3425,3434,3442,3451,3460,3470,3481,3489,3498,3504,3515,3524,3534,3540,3549,3556,3564,3569,3577,3584,3588,3596,3607,3614,3621,3629,3638,3646,3655,3664,3672,3679,3691,3699,3705,3718,3733,3746,3760,3776,3789,3813,3840,3865,3891,3915,3942,3971,3987,3997,4013,4032,4054,4064,4069,4080,4090,4099,4106,4115,4126,4133,4141,4150,4159,4167,4174,4183,4192,4200,4211,4219,4230,4239,4248,4257,4265,4273,4283,4288,4295,4304,4317,4324,4336,4348,4359,4373,4386,4399,4415,4433,4454,4474,4487,4496,4506,4516,4525,4531,4539,4546,4557,4565,4575,4584,4593,4599,4607,4612,4617,4624,4631,4646,4666,4682,4706,4727,4750,4767,4785,4811,4829,4853,4874,4896,4920,4943,4971,4996,5030,5056,5079,5087,5094,5100,5105,5111,5116,5126,5130,5136,5143,5151,5156,5162,5169,5178,5186,5193,5200,5209,5218,5223,5230,5237,5242,5254,5268,5288,5314,5332,5359,5386,5416,5430,5448,5461,5476,5495,5514,5543,5571,5597,5617,5642,5673,5703,5729,5759,5799,5830,5853,5882,5909,5932,5959,5990,6016,6042,6068,6093,6119,6136,6152,6177,6194,6208,6222], JUZ = [[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
  var COUNTS = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
  function num(v, lo, hi, def) { v = Math.round(Number(v)); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : def; }
  function day(d) { return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12); }
  function key(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth()+1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function date(k) { var p = String(k).split('-'); return new Date(+p[0], +p[1]-1, +p[2], 12); }
   
  function hijri(d) { return root.JawnaSettings.hijriParts(d); }
  function fromHijri(y,m,d) { return root.JawnaSettings.fromHijri(y,m,d); }
  function season(now) { var h=hijri(now), y=h.m<9?h.y-1:h.y, start=fromHijri(y,9,1), end=fromHijri(y,10,1); return {year:y,start:start,end:end,length:Math.round((day(end)-day(start))/DAY),today:h.m===9?h.d:0}; }
  function normalize(raw) {
    raw=raw&&typeof raw==='object'?raw:{};
    var out={v:1,years:{},earlier:num(raw.earlier,0,36500,0),qada:[],qadaPlan:[]};
    Object.keys(raw.years||{}).filter(function(y){return /^\d{4}$/.test(y);}).sort().slice(-100).forEach(function(y){
      var r=raw.years[y]||{}, p=r.plan, a={days:{},plan:null};
      if(p&&/^\d{4}-\d\d-\d\d$/.test(p.date||'')){
        a.plan=newPlan(p.start,p.days,p.khatmas,date(p.date),null);
        a.plan.done=num(p.done,0,total(a.plan),0);a.plan.lastPage=num(p.lastPage,1,604,a.plan.start);a.plan.lastAt=Number(p.lastAt)||0;a.plan.lap=num(p.lap,0,a.plan.khatmas-1,0);
      }
      Object.keys(r.days||{}).forEach(function(d){var v=r.days[d];if(+d>=1&&+d<=30&&v&&['fasted','missed'].indexOf(v.state)>=0)a.days[d]={state:v.state,reason:['illness','travel','period','other'].indexOf(v.reason)>=0?v.reason:''};});
      out.years[y]=a;
    });
    out.qada=(Array.isArray(raw.qada)?raw.qada:[]).filter(function(x){return x&&/^\d{4}-\d\d-\d\d$/.test(x.date)&&isFinite(x.id);}).slice(-36500);
     
    out.qadaPlan=(Array.isArray(raw.qadaPlan)?raw.qadaPlan:[]).filter(function(k,i,a){return typeof k==='string' && /^\d{4}-\d\d-\d\d$/.test(k) && key(date(k))===k && a.indexOf(k)===i;}).sort().slice(0,366);
    return out;
  }
  function counts(state) {var missed=0,fasted=0;Object.keys(state.years).forEach(function(y){Object.keys(state.years[y].days).forEach(function(d){var s=state.years[y].days[d].state;if(s==='missed')missed++;if(s==='fasted')fasted++;});});return {missed:missed,fasted:fasted,made:state.qada.length,owed:Math.max(0,missed+state.earlier-state.qada.length)};}
  function globalAyah(s,a) {var g=+a;for(var i=0;i<s-1;i++)g+=COUNTS[i];return g;}
  function position(page) { var g=PAGE[num(page,1,604,1)-1],s=1;while(s<114&&g>COUNTS[s-1]){g-=COUNTS[s-1];s++;}var j=1;JUZ.forEach(function(x,i){if(x[0]<s||x[0]===s&&x[1]<=g)j=i+1;});return {s:s,a:g,juz:j,key:s+':'+g}; }
  function readPage(last) {var m=last&&/^(\d+):(\d+)$/.exec(last.key||'');if(!m||+m[1]<1||+m[1]>114||+m[2]<1||+m[2]>COUNTS[+m[1]-1])return 1;var g=globalAyah(+m[1],+m[2]),p=1;for(var i=0;i<PAGE.length;i++){if(PAGE[i]>g)break;p=i+1;}return p;}
  function newPlan(start,days,khatmas,now,last) {return {start:num(start,1,604,1),days:num(days,1,365,30),khatmas:num(khatmas,1,3,1),date:key(now),done:0,lastPage:num(start,1,604,1),lastAt:Number(last&&last.at)||0,lap:0};}
  function total(p) {return 605-p.start+(p.khatmas-1)*604;}
   
   
  function advance(p,last) {
    if(!p||!last||!(+last.at>p.lastAt))return p;
    var n=readPage(last);p.lastAt=+last.at;
    if(p.lastPage>=600&&n<=5&&p.lap<p.khatmas-1){p.lap++;p.lastPage=n;}
    else if(n>=p.lastPage)p.lastPage=n;
    else return p;
    p.done=Math.max(p.done,Math.min(total(p),p.lap*604+p.lastPage-p.start+(p.lastPage===604?1:0)));return p;
  }
  function planMath(p,now) {
    var all=total(p),done=num(p.done,0,all,0),elapsed=Math.max(0,Math.floor((day(now)-day(date(p.date)))/DAY)),left=Math.max(1,p.days-elapsed),remain=all-done,per=remain?Math.ceil(remain/left):0;
    var absolute=p.start-1+done,from=absolute%604+1,to=Math.min(604,from+per-1),expected=Math.min(all,Math.floor(all*Math.min(elapsed,p.days)/p.days));
    return {total:all,done:done,remaining:remain,daysLeft:left,perDay:per,from:from,to:to,delta:done-expected,finished:remain===0,elapsed:elapsed};
  }
  var api={DAY:DAY,key:key,day:day,hijri:hijri,fromHijri:fromHijri,season:season,normalize:normalize,counts:counts,position:position,readPage:readPage,newPlan:newPlan,advance:advance,planMath:planMath};
  root.FawzRamadan=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

(function () {
  'use strict';
  var C=window.FawzRamadan,R=window.JawnaReminders,S=window.JawnaSettings,U=window.JawnaUI;
  var $=function(id){return document.getElementById(id);},en=S&&S.lang()==='en';
  function L(a,b){if(en)return b;if(!S||!S.t)return a;var g=S.lang&&S.lang();if(!g||g==='ar')return a;var o=S.t(a);if(o&&(o!==a||S.known&&S.known(a)))return o;return S.i18nOk&&S.i18nOk()?b:a;}    
  function dig(n){return String(n);}  
  function el(t,c,s){var n=document.createElement(t);if(c)n.className=c;if(s!=null)n.textContent=s;return n;}
  function get(k,d){try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}}
  if (new URLSearchParams(location.search).get('preview') === 'reading-plan') {
    (function () {
      var key = 'fawz.preview.readingPlan.v1', main = $('ram-content');
      var shown = null, shownDay = null, lang = S.lang();
      function text(arabic, english) {
        if (lang === 'ar') return arabic;
        var translated = S.t(arabic);
        return translated && translated !== arabic ? translated : english;
      }
      var title = text('خطة الختمة','Khatma plan');
      document.title = title + ' · ' + text('المطوع', 'Al Mutawwa');  
      var large = document.querySelector('.j-largetitle'), nav = document.querySelector('.j-nav__title');
      large.removeAttribute('data-ar'); large.removeAttribute('data-en'); large.textContent = title;
      nav.removeAttribute('data-ar'); nav.removeAttribute('data-en'); nav.textContent = title;
      var backLabel = document.querySelector('.j-back [data-ar]');
      if (backLabel) backLabel.textContent = text('الرئيسية','Home');
      main.replaceChildren(); main.hidden = false;
      function load() {
        var p = get(key,null);
        if (!p || typeof p.id !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(p.date) ||
            !Number.isInteger(p.days) || p.days < 1 || p.days > 365 ||
            !Number.isInteger(p.start) || p.start < 1 || p.start > 604 ||
            p.khatmas !== 1 || !Number.isInteger(p.done) || p.done < 0 || p.done > 605-p.start) return null;
        return p;
      }
      function mutate(expected, change) {
        function commit() {
          var current = load();
          if ((current && current.id) !== expected) { render(); return; }
          try { localStorage.setItem(key, JSON.stringify(change(current))); }
          catch (_) { U.toast(text('تعذر حفظ الخطة على الجهاز.','Could not save the plan on this device.')); }
          render();
        }
        return navigator.locks ? navigator.locks.request(key, commit) : commit();
      }
      function numberField(form, label, id, value, min, max) {
        var row = el('label','j-row ram-field'), input = el('input','ram-input');
        input.id = id; input.type = 'number'; input.inputMode = 'numeric'; input.required = true;
        input.min = min; input.max = max; input.step = 1; input.value = value;
        row.append(el('span','j-row__body',label),input); form.append(row); return input;
      }
      function submit(form, label) {
        var b = el('button','j-btn j-btn--primary',label);
        b.type = 'submit'; form.append(b);
      }
      function editor(host, existing, close) {
        var form = el('form','ram-card'), last = get('jawna.quran.lastRead', null);
        var start = numberField(form,text('ابدأ من الصفحة','Starting page'),'plan-start',C.readPage(last),1,604);
        var days = numberField(form,text('عدد الأيام','Number of days'),'plan-days',30,1,365);
        form.append(el('p','j-section-footer',text('تنتهي الخطة عند الصفحة 604 من المصحف المدني.','The plan ends on page 604 of the Madani mushaf.')));
        submit(form, existing ? text('استبدال الخطة','Replace plan') : text('ابدأ الخطة','Start plan'));
        form.onsubmit = function (e) {
          e.preventDefault(); if (!form.reportValidity()) return;
          var p = C.newPlan(start.valueAsNumber, days.valueAsNumber, 1, new Date(), null);
          p.portionDate = C.key(new Date()); p.portionStart = 0;
          p.id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + '-' + Math.random().toString(36).slice(2);
          if (close) close();
          mutate(existing && existing.id, function () { return p; });
        };
        host.append(form);
      }
      function render() {
        shown = load(); shownDay = C.key(new Date()); main.replaceChildren();
        var box = el('section','j-card ram-card'); main.append(box);
        if (!shown) { editor(box,null,null); return; }
        var p = shown, now = new Date(), today = C.key(now), m = C.planMath(p,now);
         
        var dayStart = p.portionDate === today && Number.isInteger(p.portionStart)
          ? Math.min(m.done,Math.max(0,p.portionStart)) : m.done;
        var target = Math.min(m.total, dayStart + Math.ceil((m.total-dayStart)/m.daysLeft));
        var targetPage = p.start + target - 1;
        var portionDone = m.done >= target;
        var heading = el('h2','',m.finished ? text('اكتملت الختمة','Khatma complete') : text('ورد اليوم','Today’s portion'));
        box.append(heading);
        var meter = el('progress','ram-progress'); meter.value = m.done; meter.max = m.total;
        meter.setAttribute('aria-label',text('تقدم القراءة','Reading progress')); box.append(meter);
        box.append(el('p','j-section-footer',text('الصفحات المكتملة','Pages completed')+' · '+m.done+' / '+m.total));
        if (!m.finished) {
          var nums = document.createElement('bdi'); nums.textContent = m.from === targetPage ? String(m.from) : m.from+'–'+targetPage;
          var range = el('p',''); range.id = 'plan-range'; range.append(text('الصفحات ','Pages '), nums);
          if (portionDone) range.textContent = text('اكتمل ورد اليوم','Today’s portion is complete');
          box.append(range);
          var deadline = new Date(p.date+'T12:00:00'); deadline.setDate(deadline.getDate()+p.days-1);
          box.append(el('p','j-section-footer',text('تاريخ الإتمام','Finish date')+' · '+new Intl.DateTimeFormat(lang,{dateStyle:'medium'}).format(deadline)));
          var reader = el('a','j-btn j-btn--tinted',text('افتح المصحف','Open Quran'));
          reader.id = 'plan-read'; reader.href = '/islam/quran/#'+C.position(m.from).key; box.append(reader);
          var form = el('form','ram-card');
          var page = numberField(form,text('قرأت حتى الصفحة','Read through page'),'plan-through',Math.max(m.from,targetPage),m.from,604);
          submit(form,text('سجّل القراءة','Log reading')); box.append(form);
          form.onsubmit = function (e) {
            e.preventDefault(); if (!form.reportValidity()) return;
            var through = page.valueAsNumber;
            mutate(p.id, function (current) {
              var localDay = C.key(new Date());
              if (current.portionDate !== localDay) {
                current.portionDate = localDay; current.portionStart = current.done;
              }
              current.done = Math.max(current.done,through-current.start+1); return current;
            });
          };
        }
        box.append(button(text('خطة جديدة','New plan'),function () {
          var body = el('div'), dialog = U.sheet({title:text('خطة جديدة','New plan'),body:body,detents:['fit','large']});
          editor(body,p,function () { dialog.close(); });
        },'j-btn j-btn--gray'));
      }
      function refreshIfChanged() {
        if (shownDay !== C.key(new Date()) || JSON.stringify(shown) !== JSON.stringify(load())) render();
      }
      window.addEventListener('storage', function (e) { if (e.key === key || e.key === null) refreshIfChanged(); });
      window.addEventListener('pageshow', refreshIfChanged);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) refreshIfChanged(); });
      render();
    })();
    return;
  }

   
  function pageLabels(){
    document.querySelectorAll('[data-ar]').forEach(function(n){
      var a=n.getAttribute('data-ar'), e=n.getAttribute('data-en');
      n.textContent=n.hasAttribute('data-source-prayer')?(en?e:a):L(a,e);
      if(!a&&e&&!en&&n.classList.contains('ram-mean')){ try{ if(window.JawnaSettings&&JawnaSettings.lang&&JawnaSettings.lang()!=='ar') { var IM={};  n.textContent=IM[JawnaSettings.lang()]||e; } }catch(x){} }    
       
      var sh=n.getAttribute('data-ar-short'); if(sh&&!en){ try{ if(!window.JawnaSettings||!JawnaSettings.lang||JawnaSettings.lang()==='ar') n.textContent=sh; }catch(x){} }
      if(n.hasAttribute('data-source-prayer')) { n.lang=en?'ar-Latn':'ar'; n.dir=en?'ltr':'rtl'; }
    });
  }
  pageLabels();
  document.title=L('باقة رمضان · المطوع','Ramadan pack · Al Mutawwa'); 
  document.querySelector('meta[name="description"]').content=L('سجل الصيام وخطة الختمة ومواقيت رمضان.','Fasting log, khatma plan and Ramadan times.');
  
  $('ram-content').hidden=false;
   
  function pday(d){d=d||new Date();try{return S&&S.prayerToday?S.prayerToday(d,R.getPlace()):d;}catch(_){return d;}}
  var state=C.normalize(get('jawna.ramadan.v1',{})),season=C.season(pday()),year=season.year,entry=state.years[year]||(state.years[year]={days:{},plan:null});
   
  (function(){var py=state.years[year-1],e;if(entry.plan||!py||!py.plan)return;try{e=C.key(C.fromHijri(year-1,10,1));}catch(_){return;}if(py.plan.date>=e){entry.plan=py.plan;py.plan=null;var sk=C.key(season.start);if(entry.plan.date<sk)entry.plan.date=sk; try{localStorage.setItem('jawna.ramadan.v1',JSON.stringify(state));}catch(_){}}})();
  function save(){try{localStorage.setItem('jawna.ramadan.v1',JSON.stringify(state));return true;}catch(e){U.toast(L('تعذّر حفظ التقدم؛ تحقق من مساحة الجهاز.','Could not save progress; check device storage.'));}}
  function button(text,fn,cls){var b=el('button',cls||'j-btn j-btn--tinted',text);b.type='button';b.onclick=fn;return b;}
  function sheet(title,body){return U.sheet({title:title,body:body,done:L('تم','Done'),detents:['fit','large']});}
  function field(box,title,type,value,change,min,max){var row=el('label','j-row ram-field'),body=el('span','j-row__body',title),input=el('input','ram-input');input.type=type;input.value=value;if(min!=null)input.min=min;if(max!=null)input.max=max;input.onchange=function(){change(input.value);};row.append(body,input);box.append(row);return input;}
  function choices(box,title,opts,current,change){box.append(el('p','j-section-footer',title));var c=el('div','j-chips');opts.forEach(function(o){var b=button(o[1],function(){if(change(o[0])===false)return;c.querySelectorAll('button').forEach(function(n){n.setAttribute('aria-pressed',String(n===b));});},'j-chip');b.setAttribute('aria-pressed',String(current===o[0]));c.append(b);});box.append(c);}
  function toggle(box,title,on,fn){var l=el('label','j-row'),s=el('span','j-row__body',title),i=el('input','j-switch');i.type='checkbox';i.setAttribute('role','switch');i.checked=on;i.onchange=function(){if(fn(i.checked)===false)i.checked=!i.checked;};l.append(s,i);box.append(l);}
  function clock(d){return d&&!isNaN(d)?pclock(d):'—';}
   
  function pclock(d){if(!d||isNaN(d)||!S.place)return S.clock(d);var p=S.place(),tz=p&&p.tz,dz='';try{dz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(_){}if(!tz||!dz||tz===dz||(S.hasTableClock&&S.hasTableClock(d)))return S.clock(d);try{var o={};new Intl.DateTimeFormat('en-US',{hourCycle:'h23',hour:'2-digit',minute:'2-digit',timeZone:tz}).formatToParts(d).forEach(function(x){o[x.type]=x.value;});return S.clock(new Date(2020,0,1,+o.hour%24,+o.minute));}catch(_){return S.clock(d);}}

  function reasons(){
    return {illness:L('مرض','Illness'),travel:L('سفر','Travel'),period:L('حيض','Period'),other:L('غير ذلك','Other')};
  }
  var reasonNames=reasons();
  function fasting(){
    var grid=$('ram-days');grid.textContent='';
    for(var d=1;d<=season.length;d++)(function(n){var v=entry.days[n],today=n===season.today,b=button(dig(n),function(){editDay(n);},'ram-day');
      b.classList.toggle('is-missed',!!v&&v.state==='missed');b.classList.toggle('is-fasted',!!v&&v.state==='fasted');if(season.today&&n>season.today)b.classList.add('is-future');b.setAttribute('aria-pressed',String(!!v&&v.state==='fasted'));if(today)b.setAttribute('aria-current','date');
      b.setAttribute('aria-label',dayLabel(n,v));grid.append(b);
    })(d);
    fastingLabels();
  }
  function planCount(){ try{var t=C.key(new Date()),n=state.qadaPlan.filter(function(k){return k>=t;}).length,v=$('ram-qada-plan').querySelector('.j-row__value');if(v)v.textContent=n?dig(n)+(document.documentElement.dir==='rtl'?' ‹':' ›'):'＋';}catch(_){}}
  function dayLabel(n,v){
    return L('اليوم {n}','Day {n}').replace('{n}',dig(n))+' · '  +(v?(v.state==='fasted'?L('صمت','Fasted'):L('لم أصم','Missed')):L('غير مسجل','Not logged'))+(v&&v.reason?' · '+reasonNames[v.reason]:'');
  }
  function fastingLabels(){
    $('ram-year').textContent=L('سجل صيام رمضان ','Ramadan fasting log ')+dig(year); if(!season.today){var nx=C.fromHijri(year+1,9,1),dd=Math.round((C.day(nx)-C.day(new Date()))/C.DAY);if(dd>0){var hint=$('ram-next');if(!hint){hint=el('p','j-section-footer');hint.id='ram-next';hint.style.cssText='margin:2px 0 6px;color:var(--j-tint,#34c759);font-weight:600';$('ram-year').after(hint);}$('ram-year').textContent=L('سجل صيام رمضان الماضي ','Last Ramadan fasting log ')+dig(year);var g81=S&&S.lang&&S.lang();if(!en&&g81&&g81!=='ar'&&window.Intl&&Intl.RelativeTimeFormat){ hint.setAttribute('data-no-i18n','');hint.textContent=L('رمضان','Ramadan')+' '+dig(year+1)+' '+new Intl.RelativeTimeFormat(g81,{numeric:'always'}).format(dd,'day')+' · '+nx.toLocaleDateString(g81,{day:'numeric',month:'long'});}else hint.textContent=L('رمضان '+dig(year+1)+' بعد '+dig(dd)+(dd>2&&dd<11?' أيام · ':' يومًا · '),'Ramadan '+dig(year+1)+' in '+dig(dd)+' days · ')+nx.toLocaleDateString(en?'en-US':'ar-AE-u-nu-latn',{day:'numeric',month:en?'short':'long'}); }}
    var count=C.counts(state);$('ram-qada').textContent=dig(count.owed);$('ram-qada-detail').textContent=L('أيام فاتت: ','Missed ')+dig(count.missed)+L(' · من أعوام سابقة: ',' · Earlier years ')+dig(state.earlier)+L(' · قُضيت: ',' · Made up ')+dig(count.made) ;$('ram-qada-detail').hidden=!(count.missed||state.earlier||count.made) ;
    planCount();
    $('ram-makeup').hidden=!count.owed; 
  }
  function niceDate(d){try{return new Date(d+'T12:00:00').toLocaleDateString(S&&S.lang?S.lang():'ar',{weekday:'short',day:'numeric',month:'short',year:'numeric',numberingSystem:'latn'});}catch(_){return d;}}
  function editDay(n){var b=el('div'),v=entry.days[n]||{state:'',reason:''},sh;
    [ ['fasted',L('صمت','Fasted')],['missed',L('لم أصم','Missed')],['',L('مسح التسجيل','Clear entry')] ].forEach(function(o){if(!o[0]&&!v.state)return; var bt=button(o[1],function(){if(o[0])entry.days[n]={state:o[0],reason:o[0]==='missed'?v.reason:''};else delete entry.days[n];save();fasting();sh.close();},o[0]&&o[0]===v.state?'j-btn j-btn--primary':undefined);if(o[0]){bt.setAttribute('aria-pressed',String(o[0]===v.state));bt.dataset.st=o[0];}b.append(bt);});
    choices(b,L('سبب الفوات (اختياري)','Reason for missing (optional)'),Object.keys(reasonNames).map(function(k){return[k,reasonNames[k]];}),v.reason,function(k){v.reason=k;v.state='missed';entry.days[n]={state:'missed',reason:k};save();fasting(); b.querySelectorAll('button[data-st]').forEach(function(x){var on=x.dataset.st==='missed';x.className=on?'j-btn j-btn--primary':'j-btn j-btn--tinted';x.setAttribute('aria-pressed',String(on));});});
    sh=sheet(L('رمضان','Ramadan')+' · '+L('اليوم {n}','Day {n}').replace('{n}',dig(n)),b);  
  }
  $('ram-earlier').onclick=function(){var b=el('div');field(b,L('أيام مستحقة من أعوام سابقة','Days owed from earlier years'),'number',state.earlier,function(v){state.earlier=Math.max(0,Math.min(36500,Math.round(+v)||0));save();fasting();},0,36500);b.append(el('p','j-section-footer',L('لا تُدخل هنا الأيام المسجلة في هذه الباقة.','Exclude missed days already logged in this pack.')));sheet(L('القضاء','Qada'),b);};
  $('ram-makeup').onclick=function(){var b=el('div'),k=C.key(new Date()),i=field(b,L('تاريخ القضاء','Date made up'),'date',k,function(v){k=v;}),sh;i.max=k;
    b.append(button(L('تسجيل يوم قضاء','Log a made-up day'),function(){if(!/^\d{4}-\d\d-\d\d$/.test(k)||k>C.key(new Date())||!C.counts(state).owed)return;if(state.qada.some(function(x){return x.date===k;})){U.toast(L('هذا اليوم مسجل بالفعل','This date is already logged'));return;}var oldPlan=state.qadaPlan;state.qada.push({id:Date.now(),date:k});state.qadaPlan=state.qadaPlan.filter(function(d){return d!==k;});if(!save()){state.qada.pop();state.qadaPlan=oldPlan;return;}if(R&&R.changed)R.changed(true);fasting();sh.close();}));sh=sheet(L('قضيت يومًا','I made up a day'),b);};
   
  $('ram-qada-plan').onclick=function(){
    var b=el('div'),next=new Date();next.setDate(next.getDate()+1);var selected=C.key(next),list=el('ul','j-list');
    b.append(el('p','j-section-footer',L('عند تشغيل تذكير السحور، يصلك قبل الفجر بالمدة التي اخترتها.','With the Suhoor reminder on, alerts arrive before Fajr by your chosen lead time.')));
    var input=field(b,L('تاريخ الصيام','Fasting date'),'date',selected,function(v){selected=v;});input.min=C.key(new Date());input.id='ram-qada-date';
    function persist(){
      if(!save()){state.qadaPlan=C.normalize(get('jawna.ramadan.v1',{})).qadaPlan;draw();return;}
      if(R&&R.changed)R.changed(true);draw();
    }
    var add=button(L('إضافة يوم قضاء','Add a qada day'),function(){
      if(!/^\d{4}-\d\d-\d\d$/.test(selected)||selected<C.key(new Date())||C.key(new Date(selected+'T12:00:00'))!==selected)return;
      if(state.qadaPlan.indexOf(selected)>=0)return;
      var d=new Date(selected+'T12:00:00'),h=S.hijriParts(d);
      if(h.m===9||(h.m===10&&h.d===1)||(h.m===12&&h.d>=10&&h.d<=13)){ U.toast(L('اختر يومًا يُشرع فيه الصيام','Choose a day when fasting is permitted'));return;}
      state.qadaPlan=state.qadaPlan.filter(function(k){return k>=C.key(new Date());});state.qadaPlan.push(selected);state.qadaPlan=C.normalize(state).qadaPlan;persist();
    });add.id='ram-qada-add';add.className='j-btn j-btn--tinted j-btn--block ram-sbtn';b.append(add,list);
    function draw(){list.textContent='';state.qadaPlan.filter(function(k){return k>=C.key(new Date());}).forEach(function(k){
      var li=el('li'),row=el('div','j-row'),text=el('span','j-row__body',niceDate(k)) ,remove=button(L('حذف','Remove'),function(){state.qadaPlan=state.qadaPlan.filter(function(v){return v!==k;});persist();},'j-btn j-btn--gray');
      remove.setAttribute('aria-label',L('حذف يوم القضاء ','Remove qada day ')+k);row.append(text,remove);li.append(row);list.append(li);
    });planCount();}
    draw();sheet(L('أيام القضاء المخططة','Planned qada days'),b);
  };
  $('ram-history').onclick=function(){var b=el('div');if(!state.qada.length)b.append(el('p','j-section-footer',L('لا توجد أيام قضاء مسجلة','No made-up days logged')));var ul=el('ul','j-list');b.append(ul);state.qada.slice().reverse().forEach(function(x){ var li=el('li'),row=el('div','j-row'),rm=button(L('حذف','Remove'),function(){ var go74=function(){var prev=state.qada;state.qada=state.qada.filter(function(y){return y.id!==x.id;});if(!save()){state.qada=prev;return;}if(R&&R.changed)R.changed(true);fasting();li.remove();if(!state.qada.length)b.append(el('p','j-section-footer',L('لا توجد أيام قضاء مسجلة','No made-up days logged')));};if(U&&U.confirm)U.confirm({title:L('حذف يوم القضاء؟','Remove this made-up day?'),text:niceDate(x.date),ok:L('حذف','Remove'),cancel:L('إلغاء','Cancel'),destructive:true}).then(function(ok){if(ok)go74();});else go74();},'j-btn j-btn--gray');rm.setAttribute('aria-label',L('حذف يوم القضاء ','Remove made-up day ')+niceDate(x.date));row.append(el('span','j-row__body',niceDate(x.date)),rm);li.append(row);ul.append(li);});sheet(L('أيام القضاء','Qada log'),b);};
  function plan(){var K=window.JawnaKhatma,p=K?K.get():entry.plan,box=$('ram-plan'); box.textContent=''; try{var eb=$('ram-plan-edit');eb.textContent=!p?L('إعداد الخطة','Set up plan'):en?'Edit plan':(S&&S.lang&&S.lang()!=='ar'?S.t('تعديل'):'تعديل الخطة');}catch(x){}if(!p){box.append(el('p','j-section-footer',L('خطّة تبدأ من موضع قراءتك الحالي.','Starts from where you are reading now.'  )));return;}
    if(K){K.advance();p=K.get();}else{C.advance(p,get('jawna.quran.lastRead',null));save();}var m=(K||C).planMath(p,new Date());var kt=K&&K.today?K.today():null;  
    var meter=el('progress','ram-progress');meter.max=m.total;meter.value=m.done;meter.setAttribute('aria-label',L('تقدم الختمة','Khatma progress'));box.append(meter);
    var pt83=!en&&S&&S.plural&&S.plural(m.total,'{n} صفحة');box.append(el('p','ram-summary',pt83?dig(m.done)+' / '+pt83:dig(m.done)+(!en&&!(S&&S.lang&&S.lang()!=='ar')?' من ':' / ')+dig(m.total)+L(m.total>=3&&m.total<=10?' صفحات':' صفحة',' pages')));   
    if(m.finished){box.append(el('p','ram-summary',L('اكتملت الخطة، تقبّل الله!','Plan complete. May Allah accept it!')));return;}
    var pd74=kt?kt.perDay:m.perDay;box.append(el('p','ram-summary',L('ورد اليوم · '+(pd74===1?'صفحة واحدة يوميًا':pd74===2?'صفحتان يوميًا':dig(pd74)+(pd74>=3&&pd74<=10?' صفحات يوميًا':' صفحة يوميًا')),'Today’s portion · '+dig(pd74)+(pd74===1?' page/day':' pages/day'))));  
    var remaining=kt?kt.left:m.perDay,at=kt?kt.fromPage:m.from,portions=el('div');
    while(remaining>0){var end=Math.min(604,at+remaining-1),x=C.position(at),y=C.position(end),M=window.JawnaQuranMeta;
      var name=function(p){var ar=M.names[p.s-1];return en&&S.t?S.t(ar):ar;};
      var arw=L(' ← ',' → ');  
      portions.append(el('p','j-section-footer',L('صفحة ','Page ')+dig(at)+(end!==at?arw+dig(end):'') +' · '+name(x)+(y.s!==x.s?arw+name(y):'')+' · '+L('الجزء ','Juz ')+dig(x.juz)+(y.juz!==x.juz?arw+dig(y.juz):'')));
      remaining-=end-at+1;at=1;
    }
    box.append(portions);
      const pgs=n=>L(n===1?'بصفحة واحدة':n===2?'بصفحتين':'بـ'+dig(n)+(n>=3&&n<=10?' صفحات':' صفحة'),'by '+dig(n)+(n===1?' page':' pages'));
    const arUI=!en&&!(S&&S.lang&&S.lang()!=='ar');
    box.append(el('p','j-section-footer',!en&&!arUI?(m.delta<0?L('وزّعنا ما بقي على الأيام الباقية بهدوء.','What is left is spread gently over the days left.') :m.delta===0?L('على الموعد','On track'):L('متقدم بـ','Ahead by')+' '+((S.plural&&S.plural(m.delta,'{n} صفحة'))||dig(m.delta)+L(' صفحة',' pages'))): m.delta<0?L('وزّعنا ما بقي على الأيام الباقية بهدوء.','What is left is spread gently over the days left.') :m.delta===0?L('على الموعد','On track'):L('متقدم ','Ahead ')+pgs(m.delta)));
    var a=el('a','j-btn j-btn--primary',L('اقرأ ورد اليوم','Read today’s portion'));a.href='/islam/quran/#'+C.position(m.from).key;box.append(a);
  }
  $('ram-plan-edit').onclick=function(){var b=el('div'),last=get('jawna.quran.lastRead',null),old=window.JawnaKhatma?JawnaKhatma.get():entry.plan,start=old?old.start:C.readPage(last),days=old?old.days:30,khatmas=old?old.khatmas:1,sh;
    var dayInput;choices(b,L('أختم في عدد أيام','Days to finish'),[7,10,15,20,30].map(function(n){return[n,dig(n)];}),days,function(v){days=v;dayInput.value=v;});
    dayInput=field(b,L('عدد أيام مخصص','Custom days'),'number',days,function(v){days=Math.max(1,Math.min(365,Math.round(+v)||30));},1,365);
    choices(b,L('ختمات هذا الرمضان','Khatmas this Ramadan'),[1,2,3].map(function(n){return[n,dig(n)];}),khatmas,function(v){khatmas=v;});
    field(b,L('صفحة البداية','Start page'),'number',start,function(v){start=Math.max(1,Math.min(604,Math.round(+v)||1));},1,604);
    b.append(el('p','j-section-footer',L('الحفظ يبدأ خطة جديدة من اليوم؛ لا ينقص تقدمك عند الرجوع لصفحة سابقة.','Saving starts a new plan today; returning to an earlier page never reduces progress.')));
    b.append(button(L('احفظ الخطة','Save plan'),function(){if(window.JawnaKhatma){if(!JawnaKhatma.start({from:start,days:days,khatmas:khatmas}))return U.toast(L('لم يُحفظ التغيير','The change was not saved.'));}else{var before=entry.plan;entry.plan=C.newPlan(start,days,khatmas,new Date(),last);if(!save()){entry.plan=before;return;}}plan();sh.close();},'j-btn j-btn--primary j-btn--block ram-sbtn'));sh=U.sheet({title:L('خطة الختمة','Khatma plan'),body:b,detents:['fit','large']});  
  };
  function reminder(key,title,offsets,fieldName,label){var cfg=R.load(),c=cfg[key],b=el('div');
    toggle(b,L('التذكير','Reminder'),c.on,function(v){  var next=R.load();next[key].on=v;if(R.save(next)[key].on!==v)return false;R.changed(true);tick();});
    if(offsets)choices(b,label,offsets.map(function(n){return[n,dig(n)+L(' د',' min')];}),c[fieldName],function(v){var next=R.load();next[key][fieldName]=v;if(R.save(next)[key][fieldName]!==v)return false;R.changed(true);tick();});
    b.append(el('p','j-section-footer',key==='suhoor'?(en?'Rings in Ramadan, on the fasting days you turned on and on planned qada days.':(S&&S.lang&&S.lang()==='ar')?'يرنّ في رمضان وفي أيام الصيام التي فعّلتها وأيام القضاء المخططة.':L('رمضان وأيام الصيام المفعّلة وأيام القضاء المخططة. تُستخدم صلاحية إشعارات التطبيق نفسها.','')):L('تعمل في رمضان فقط عند تفعيل الباقة. تُستخدم صلاحية إشعارات التطبيق نفسها.','Runs only in Ramadan while this pack is enabled. Uses the app’s notification permission.')));
    if(!R.hasNative())b.append(button(L('السماح بالإشعارات','Allow notifications'),function(){var denied=function(){U.toast(L('لم يُسمح بالإشعارات','Notifications not allowed'));};
      if(!window.Notification)return denied();
      Notification.requestPermission().then(function(p){if(p==='granted')R.changed();else denied();},denied);},'j-btn j-btn--tinted j-btn--block ram-sbtn'));
    var a=el('a','j-btn j-btn--ghost j-btn--block',L('إعدادات التذكير','Reminder settings'));  a.href='/islam/reminders/';b.append(a);sheet(title,b);
  }
  $('ram-suhoor').onclick=function(){reminder('suhoor',L('تذكير السحور','Suhoor reminder'),[15,30,45,60,90],'before',L('قبل الفجر بـ','How long before Fajr'));};
  $('ram-iftar').onclick=function(){reminder('iftar',L('إشعار الإفطار','Iftar notification'));};
  $('ram-taraweeh').onclick=function(){reminder('taraweeh',L('تذكير التراويح','Taraweeh reminder'),[0,15,30,45,60],'after',L('بعد العشاء بـ','How long after Isha'));};
  var pt,shownKey=C.key(pday());
   
  function newDay(now){var pd=pday(now),k=C.key(pd);if(k===shownKey)return false;shownKey=k;var nx=C.season(pd);if(nx.year!==season.year){location.reload();return true;}season=nx;fasting();plan();offer();return false;}
  function tick(){var now=new Date(),today=pday(now),cfg=R.load();if(newDay(now))return;if(!pt&&window.adhan)pt=R.adhanPrayerTime(R.getPlace());
    if(!pt){$('ram-countdown').textContent='—';return;}
    var fajr=pt('fajr',today),mag=pt('maghrib',today),isha=pt('isha',today),h=S.hijriParts(today);
    function rv(id,on,txt){var n=$(id);n.textContent=on?txt:txt+' · '+(!en&&S&&S.lang&&S.lang()==='ar'?'معطّل':L('متوقف','Off')); n.classList.toggle('is-off',!on);}
    rv('ram-suhoor-time',cfg.suhoor.on,fajr?clock(new Date(+fajr-cfg.suhoor.before*60000)):'—');
    rv('ram-iftar-time',cfg.iftar.on,clock(mag));rv('ram-taraweeh-time',cfg.taraweeh.on,isha?clock(new Date(+isha+cfg.taraweeh.after*60000)):'—');
     
    var tomorrow=new Date(today.getFullYear(),today.getMonth(),today.getDate()+1,12),target=null,suhoor=false;
    var fast=R.fastingDay(today,cfg,h),nextFast=R.fastingDay(tomorrow,cfg,S.hijriParts(tomorrow));
    var arrived=h.m===9&&mag&&now>=mag&&now-mag<30*60000;
    if(fast&&mag&&now<mag){
      var dawn=fajr&&new Date(+fajr-cfg.suhoor.before*60000);
       
      if(dawn&&now<dawn){target=dawn;suhoor=true;}else target=mag;
    }else if(!arrived&&mag&&now>=mag&&nextFast){
      var nextFajr=pt('fajr',tomorrow);target=nextFajr&&new Date(+nextFajr-cfg.suhoor.before*60000);suhoor=true;
    }
    var countdown=$('ram-countdown'),t=target?Math.max(0,Math.ceil((target-now)/1000)):null;
    countdown.hidden=!target&&!arrived;
    countdown.textContent=dig(t==null?(arrived?'00:00:00':'—'):('0'+Math.floor(t/3600)).slice(-2)+':'+('0'+Math.floor(t/60)%60).slice(-2)+':'+('0'+t%60).slice(-2));
    countdown.setAttribute('aria-label',suhoor?L('العد التنازلي للسحور','Suhoor countdown'):L('العد التنازلي للإفطار','Iftar countdown'));
    $('ram-time-note').textContent=arrived?L('حان الإفطار، تقبّل الله صيامكم','Iftar has arrived. May Allah accept your fast.'):(target?(suhoor?L('المتبقي إلى السحور','Until Suhoor'):L('المتبقي إلى الإفطار','Until Iftar')):L('مواقيت اليوم · السحور حسب أيام صيامك','Today’s times · Suhoor on fasting days' ));
  }
   
  var OFFER_KEY='fawz.ram3.offer';
  function offer(){var host=$('ram-offer');try{
    var cfg=R.load(),now=pday(),s=C.season(now),nx=s.today?s.start:C.fromHijri(s.year+1,9,1),days=Math.round((C.day(nx)-C.day(now))/C.DAY),seen=get(OFFER_KEY,null);
    var show=(s.today||days>=1&&days<=3)&&!(cfg.suhoor.on&&cfg.iftar.on&&cfg.taraweeh.on)&&!(seen&&seen.y===(s.today?s.year:s.year+1));
    if(!show){if(host)host.remove();return;}
    if(!host){host=el('div','ram-offer');host.id='ram-offer';var list=$('ram-suhoor').closest('ul');list.after(host);}
    host.textContent='';
    var lead=s.today?L('شغّل تنبيهات السحور والإفطار والتراويح بلمسة واحدة.','Turn on Suhoor, Iftar and Taraweeh alerts in one tap.'):L('رمضان بعد '+dig(days)+(days===1?' يوم':days===2?' يومين':' أيام')+'. شغّل تنبيهات السحور والإفطار والتراويح بلمسة واحدة.','Ramadan starts in '+dig(days)+(days===1?' day':' days')+'. Turn on Suhoor, Iftar and Taraweeh alerts in one tap.');
    if(days===2&&!s.today)lead=L('رمضان بعد يومين. شغّل تنبيهات السحور والإفطار والتراويح بلمسة واحدة.','Ramadan starts in 2 days. Turn on Suhoor, Iftar and Taraweeh alerts in one tap.');
    var y=s.today?s.year:s.year+1,mark=function(){try{localStorage.setItem(OFFER_KEY,JSON.stringify({y:y,at:Date.now()}));}catch(_){}host.remove();};
    host.append(el('p','j-section-footer',lead));
    var on=button(L('شغّل التنبيهات الثلاثة','Turn on all three'),function(){var next=R.load();next.suhoor.on=true;next.iftar.on=true;next.taraweeh.on=true;var saved=R.save(next);
      if(!saved.suhoor.on||!saved.iftar.on||!saved.taraweeh.on)return;
      mark();tick();
      function done(){ if(U&&U.toast)U.toast(L('تم تشغيل تنبيهات رمضان الثلاثة','All three Ramadan alerts are on')); }
      function denied(){U.toast(L('لم يُسمح بالإشعارات','Notifications not allowed'));}
      if(R.hasNative()||window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()){
        R.changed(true).then(function(ok){if(ok)done();});
      }else{
        R.changed();
        if(!window.Notification)return denied();
        if(Notification.permission==='granted')done();
        else if(Notification.permission==='default')Notification.requestPermission().then(function(p){if(p==='granted'){R.changed();done();}else denied();},denied);
        else denied();
      }
    },'j-btn j-btn--primary j-btn--block');on.id='ram-offer-on';
    var no=button(L('ليس الآن','Not now'),mark,'j-btn j-btn--ghost j-btn--block');no.id='ram-offer-no';
    host.append(on,no);
  }catch(_){if(host)host.remove();}}
  fasting();plan();offer();tick();setInterval(tick,1000);
  window.addEventListener('jawna:i18n-ready',function(){
    reasonNames=reasons();pageLabels();fastingLabels();
    Array.prototype.forEach.call($('ram-days').children,function(b,i){b.setAttribute('aria-label',dayLabel(i+1,entry.days[i+1]));});
    plan();tick();
  });  
  window.addEventListener('storage',function(e){if(e.key==='jawna.quran.lastRead'||e.key==='jawna.quran.plan.v1')plan();});
  document.addEventListener('visibilitychange',function(){if(!document.hidden){var next=C.season(pday());if(next.year!==season.year||next.today!==season.today)return location.reload();pt=null;plan();tick();}});
  if(S&&S.on)S.on('prayer.hijriAdjust',function(){location.reload();});
  if(S&&S.on)S.on('prayer',function(){pt=null;tick();});if(S&&S.onPlace)S.onPlace(function(){pt=null;tick();});
})();
