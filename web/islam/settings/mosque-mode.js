 
(function(root){
 'use strict';
 var KEY='jawna.mosquemode.v1',PRAYERS=['fajr','dhuhr','asr','maghrib','isha','jumuah'],MINUTES=[10,15,20,30,45,60],OFFSETS=[0,5,10,15];
 function normalize(raw){var r=raw&&typeof raw==='object'?raw:{},p=r.prayers||{},out={v:1,on:r.on===true,minutes:MINUTES.indexOf(+r.minutes)>=0?+r.minutes:20,offset:OFFSETS.indexOf(+r.offset)>=0?+r.offset:5,level:r.level==='total'?'total':'priority',prayers:{}};
  PRAYERS.forEach(function(k){var x=p[k]||{};out.prayers[k]={on:x.on===true,minutes:MINUTES.indexOf(+x.minutes)>=0?+x.minutes:out.minutes};});return out;}
 function key(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
 function windows(cfg,from,opts){cfg=normalize(cfg);opts=opts||{};if(!cfg.on)return[];var list=[],limit=+from+7*86400000;
  for(var i=-1;i<=7;i++){var day=new Date(from.getFullYear(),from.getMonth(),from.getDate()+i,12);PRAYERS.forEach(function(p){
   if(!cfg.prayers[p].on||p==='jumuah'&&day.getDay()!==5||p==='dhuhr'&&day.getDay()===5&&cfg.prayers.jumuah.on)return;
   var at=opts.prayerTime(p==='jumuah'?'dhuhr':p,day);if(p==='jumuah'&&opts.jumuahTime)at=opts.jumuahTime(day,at)||at;if(!at||isNaN(+at))return;
   var start=+at+cfg.offset*60000,end=start+(p==='jumuah'?cfg.prayers[p].minutes:cfg.minutes)*60000;
   if(end<=+from||start>limit)return;list.push({id:'mosque-'+p+'-'+key(day),prayer:p,start:start,end:end});
  });}return list.sort(function(a,b){return a.start-b.start;});}
 var api={KEY:KEY,PRAYERS:PRAYERS,normalize:normalize,windows:windows};root.JawnaMosqueMode=api;
 if(typeof module==='object'&&module.exports){module.exports=api;return;}
 if(!root.document)return;
 var R=root.JawnaReminders,S=root.JawnaSettings,U=root.JawnaUI,C=root.Capacitor;
 function lab(){return true;}  
 function platform(){try{return C&&C.getPlatform?C.getPlatform():'';}catch(e){return '';}}
 function plugin(){return C&&C.Plugins&&C.Plugins.FawzMosqueMode;}
 function load(){try{return normalize(JSON.parse(localStorage.getItem(KEY)));}catch(e){return normalize(null);}}
 function L(a,b){return S&&S.lang()==='en'?b:a;}
 function el(t,c,s){var n=document.createElement(t);if(c)n.className=c;if(s!=null)n.textContent=s;return n;}
 var names={fajr:['الفجر','Fajr'],dhuhr:['الظهر','Dhuhr'],asr:['العصر','Asr'],maghrib:['المغرب','Maghrib'],isha:['العشاء','Isha'],jumuah:['الجمعة','Jumuah']};
 function name(p){return names[p]?L(names[p][0],names[p][1]):p;}
 var available=false,access={},state={},row,sub,open,queue=Promise.resolve(),failure='';
 function statusText(){if(platform()==='ios')return L('دليل التركيز على iPhone','iPhone Focus guide');if(!available)return L('يحتاج تحديث التطبيق القادم','Needs the next app update');
  var x=state.active||state.next;if(x)return(state.active?L('نشط: ','Active: '):L('التالي: ','Next: '))+name(x.prayer)+' '+S.clock(new Date(x.start))+'–'+S.clock(new Date(x.end));
  return load().on?L('اختر الصلوات للسماح بالجدولة','Choose prayers to schedule'):L('متوقف','Off');}
 function paint(){if(row&&!lab()){row.remove();row=null;sub=null;}if(sub)sub.textContent=statusText();}
 function save(cfg){try{localStorage.setItem(KEY,JSON.stringify(normalize(cfg)));}catch(e){U.toast(L('تعذّر حفظ الإعدادات','Could not save settings'));return refreshSheet();}sync().then(refreshSheet);}
 function ensure(){return new Promise(function(resolve){if(root.adhan)return resolve();if(R&&R.ensureAdhan)return R.ensureAdhan(resolve);var s=document.createElement('script');s.src='/alarm/adhan.min.js?v=7a1a69cd4f59c04e6b41d0f0b6d51178d2c8fe18f41b82dffee1641676aa7822';s.onload=resolve;s.onerror=resolve;document.head.append(s);});}
 function sync(){queue=queue.then(syncOnce,syncOnce);return queue;}
 function syncOnce(){
  function accepted(r){if(r===false||r&&(r.error||r.ok===false||r.success===false||r.scheduled===false||r.cancelled===false))throw Error('refused');}
  var p=plugin();if(platform()!=='android'||!p)return Promise.resolve(false);
  return Promise.resolve().then(function(){return p.isSupported();}).then(function(o){available=!!o.supported;if(!available)return false;
   if(!lab()||!load().on)return p.cancelAll().then(function(r){accepted(r);failure='';state={};paint();return true;});
   return p.hasAccess().then(function(a){access=a||{};if(!access.granted||access.exact===false||access.notifications===false){paint();return false;}
    return ensure().then(function(){if(!R||!root.adhan)return false;var cfg=load(),pt=R.adhanPrayerTime(R.getPlace()),list=windows(cfg,new Date(),{prayerTime:pt,jumuahTime:function(day,dt){return S&&S.iqama&&S.iqama.jumuaAt?S.iqama.jumuaAt(dt):null;}});
     return p.schedule({windows:list,level:cfg.level,lang:S&&S.lang()==='en'?'en':'ar'}).then(function(r){accepted(r);failure='';return p.status();}).then(function(s){state=s||{};paint();return true;});
    });
   });
  }).catch(function(e){failure=String(e&&e.message||e||'');paint();return false;});}
 function inspect(){var p=plugin();if(!p||platform()!=='android')return Promise.resolve();return Promise.resolve().then(function(){return p.isSupported();}).then(function(o){available=!!o.supported;if(!available)return;return Promise.all([p.hasAccess(),p.status()]).then(function(a){access=a[0]||{};state=a[1]||{};});}).catch(function(){available=false;}).then(paint);}
 function btn(text,fn,cls){var b=el('button',cls||'j-btn j-btn--tinted',text);b.type='button';b.onclick=fn;return b;}
 function toggle(body,title,on,fn){var l=el('label','j-row'),s=el('span','j-row__body',title),c=el('input','j-switch');c.type='checkbox';c.checked=on;c.setAttribute('role','switch');c.onchange=function(){fn(c.checked);};l.append(s,c);body.append(l);}
 function choices(body,title,items,selected,fn){body.append(el('p','j-section-footer',title));var chips=el('div','j-chips');items.forEach(function(x){var b=btn(x[1],function(){fn(x[0]);},'j-chip');b.setAttribute('aria-pressed',String(x[0]===selected));chips.append(b);});body.append(chips);}
 function guide(body){body.append(el('p','j-section-footer',L('لا يسمح iOS للتطبيقات بتغيير الصامت أو عدم الإزعاج. أعدّ تركيز المسجد بهذه الخطوات:','iOS does not allow apps to switch silent mode or Do Not Disturb. Set up a Mosque Focus:')));
  var ol=el('ol');[L('الإعدادات ← التركيز ← + ← مخصص: أنشئ تركيزًا باسم «المسجد» وحدد الأشخاص والتنبيهات المسموح بها.','Settings → Focus → + → Custom: create a “Mosque” Focus and choose allowed people and notifications.'),L('الاختصارات ← التحكم التلقائي ← الوصول: اختر موقع مسجدك ثم إجراء «تعيين التركيز» لتشغيل تركيز المسجد.','Shortcuts → Automation → Arrive: choose your mosque’s location, then add “Set Focus” to turn Mosque Focus on.'),L('أنشئ تحكمًا تلقائيًا عند المغادرة من الموقع نفسه لإيقاف التركيز. وافق على أي تأكيد يطلبه iOS.','Create a Leave automation at the same location to turn Focus off. Confirm any prompts required by iOS.')].forEach(function(s){ol.append(el('li','',s));});body.append(ol);
 }
 function body(){var b=el('div','mosq-sheet');b.setAttribute('data-no-i18n','');var cfg=load();
  if(platform()==='ios')guide(b);
  else if(!available)b.append(el('p','j-section-footer',L('يحتاج وضع المسجد تحديث التطبيق القادم على Android.','Mosque mode needs the next Android app update.')));
  else{
   b.append(el('p','j-section-footer',L('يُفعّل عدم الإزعاج في أوقات الصلاة ثم يعيد الإعداد السابق. إذا غيّرت الصوت بنفسك، تُحترم اختياراتك.','Turns on Do Not Disturb at prayer times, then restores the previous setting. Manual sound changes are respected.')));
   if(!access.granted){b.append(el('p','j-section-footer',L('اسمح للمطوع بالوصول إلى «عدم الإزعاج» من إعدادات Android.','Allow Al Mutawwa to access Do Not Disturb in Android settings.')));b.append(btn(L('السماح','Allow'),function(){plugin().openAccess();}));}
   if(access.exact===false){b.append(el('p','j-section-footer',L('اسمح بالمنبهات الدقيقة لضمان انتهاء الصامت في وقته.','Allow exact alarms so Mosque mode ends on time.')));b.append(btn(L('السماح بالمنبهات الدقيقة','Allow exact alarms'),function(){var p=C.Plugins.JawnaAlarm;if(p&&p.openExactAlarmSettings)p.openExactAlarmSettings();else location.href='/islam/alarm/';}));}
   if(access.notifications===false)b.append(btn(L('السماح بالإشعارات','Allow notifications'),function(){var p=C.Plugins.LocalNotifications;if(p&&p.requestPermissions)p.requestPermissions().then(function(){return inspect();}).then(refreshSheet);}));
   toggle(b,L('تفعيل وضع المسجد','Enable Mosque mode'),cfg.on,function(v){cfg.on=v;save(cfg);});
   PRAYERS.forEach(function(p){toggle(b,name(p),cfg.prayers[p].on,function(v){cfg.prayers[p].on=v;save(cfg);});});
   choices(b,L('مدة الصامت بالدقائق','Silent duration in minutes'),MINUTES.map(function(n){return[n,String(n)];}),cfg.minutes,function(v){cfg.minutes=v;save(cfg);});
   choices(b,L('مدة الجمعة بالدقائق','Jumuah duration in minutes'),MINUTES.map(function(n){return[n,String(n)];}),cfg.prayers.jumuah.minutes,function(v){cfg.prayers.jumuah.minutes=v;save(cfg);});
   choices(b,L('البدء بعد الأذان بالدقائق','Start minutes after adhan'),OFFSETS.map(function(n){return[n,String(n)];}),cfg.offset,function(v){cfg.offset=v;save(cfg);});
   b.append(el('p','j-section-footer',L('الافتراضي 5 دقائق ليرن الأذان أولًا. الجمعة تستخدم وقت الجمعة المحفوظ إن وُجد، وإلا وقت الظهر.','The default is 5 minutes so adhan can play first. Jumuah uses its saved time when available, otherwise Dhuhr.')));
   choices(b,L('مستوى الصامت','Silence level'),[['priority',L('الأولوية · المكالمات والمنبهات المسموحة','Priority · allowed calls and alarms')],['total',L('صمت تام','Total silence')]],cfg.level,function(v){cfg.level=v;save(cfg);});
   b.append(el('p','j-section-footer',statusText()));if(state.active)b.append(btn(L('إنهاء الآن','End now'),function(){plugin().endNow().then(inspect).then(refreshSheet);}));
   if(failure)b.append(el('p','j-section-footer',L('تعذرت الجدولة. راجع الصلاحيات ثم حاول مجددًا.','Scheduling failed. Check permissions, then try again.')));
  }
  b.append(el('p','j-section-footer',L('«صامت تلقائيًا في المسجد» يكتم تنبيهات التطبيق قرب المسجد فقط؛ هذا إعداد مستقل.','“Automatically silent at the mosque” mutes this app’s alerts near a mosque; it is a separate setting.')));
  var link=el('a','j-btn j-btn--plain',L('إعدادات تنبيهات المسجد','Mosque alert settings'));link.href='/islam/settings/alerts/';b.append(link);return b;
 }
 function refreshSheet(){paint();if(!open)return;var y=open.sheet.body.scrollTop;open.body.replaceChildren(body());open.sheet.body.scrollTop=y;}
 function show(){inspect().then(function(){var b=el('div');b.append(body());open={body:b,sheet:U.sheet({title:L('وضع المسجد','Mosque mode'),body:b,done:L('تم','Done'),detents:['large'],onClose:function(){open=null;}})};});}
 function mount(){if(row||!lab()||!platform()||platform()==='web'||platform()==='android'&&!plugin() ||!U||!S)return;styles();var section=document.getElementById('h-prayer');if(!section)return;var list=section.closest('section').querySelector('ul.j-list');if(!list)return;
  row=el('li');var button=btn('',show,'j-row');button.id='r-mosquemode';button.innerHTML='<span class="j-row__icon" style="--c:var(--j-c-green)">'+U.icon('mosque')+'</span><span class="j-row__body"><span class="j-row__title"></span><span class="j-row__sub"></span></span>'+U.icon('chevron-right','j-row__chev');button.querySelector('.j-row__title').textContent=L('وضع المسجد','Mosque mode');sub=button.querySelector('.j-row__sub');button.setAttribute('data-no-i18n','');row.append(button);list.append(row);paint();inspect();
 }
 function styles(){if(document.getElementById('mosq-styles'))return;
  var style=el('style');style.id='mosq-styles';style.textContent='.mosq-sheet .j-row{flex-wrap:wrap;gap:10px;padding-inline:0}.mosq-sheet .j-row__body{min-width:5em}.mosq-sheet .j-chips{flex-wrap:wrap}.mosq-sheet .j-chip{height:auto;white-space:normal;line-height:1.5}.mosq-sheet .j-btn{height:auto;white-space:normal;line-height:1.5;min-height:44px}.mosq-sheet li{margin-block:12px;line-height:1.7}';document.head.append(style);
 }
 api.sync=sync;api.inspect=inspect;api.show=show;
 root.addEventListener('jawna-reminders-changed',sync);
 root.addEventListener('jawna-labs-changed',function(){if(lab())mount();paint();sync().then(refreshSheet);});
 root.addEventListener('storage',function(e){if(e.key===KEY||e.key==='jawna.lab.mosquemode')sync().then(refreshSheet);});
 document.addEventListener('visibilitychange',function(){if(!document.hidden)inspect().then(sync).then(refreshSheet);});
 var app=C&&C.Plugins&&C.Plugins.App;if(app&&app.addListener)app.addListener('appStateChange',function(s){if(s.isActive)inspect().then(sync).then(refreshSheet);});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
 if(platform()==='android')sync();
})(typeof window!=='undefined'?window:globalThis);
