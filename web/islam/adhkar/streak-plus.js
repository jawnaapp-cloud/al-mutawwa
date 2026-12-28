 
(function(root){
 'use strict';
 var KEY='jawna.lab.athkar2';
 function on(){return true;}  
 function stats(S,kind){var data=S.get(),days={};Object.keys(data.days).forEach(function(k){if(data.days[k].indexOf(kind)>=0)days[k]=[kind];});var n=S.stats(days,data.day);return {current:n.current,best:n.longest,todayDone:!!days[data.day],dots:[6,5,4,3,2,1,0].map(function(i){var day=S.addDays(data.day,-i);return {day:day,done:!!days[day],today:day===data.day};})};}
 function vibration(){try{var v=JSON.parse(root.localStorage.getItem('jawna.adhkar.tasbih.v2'));return !v||v.vib33!==false;}catch(e){return true;}}
 function buzz(pattern){if(!on()||!vibration())return Promise.resolve(false);
  function fallback(){try{if(root.navigator&&root.navigator.vibrate)return root.navigator.vibrate(pattern);}catch(e){}return false;}
  var H=root.Capacitor&&root.Capacitor.Plugins&&root.Capacitor.Plugins.Haptics;
  if(!H)return Promise.resolve(fallback());
  try{var done=Array.isArray(pattern)&&pattern.length>=5,p=done&&H.impact?H.impact({style:'HEAVY'}):Array.isArray(pattern)&&H.notification?H.notification({type:'SUCCESS'}):H.impact?H.impact({style:'LIGHT'}):null;
   return p==null?Promise.resolve(fallback()):Promise.resolve(p).then(function(){return true;},fallback);
  }catch(e){return Promise.resolve(fallback());}
 }
 function risk(S,maghrib,now){return !!maghrib&&!stats(S,'adhkar-e').todayDone&&+now>=+maghrib;}
 var api={on:on,stats:stats,buzz:buzz,vibration:vibration,risk:risk};root.FawzAdhkar2=api;
 if(typeof module==='object'&&module.exports){module.exports=api;return;}
 if(!root.document)return;
 var U=root.JawnaUI,S=root.JawnaSettings,streak=root.JawnaStreak,card,open,rtPromise,adhanPromise,pt,timer;
 function L(a,b){return S&&S.lang()==='en'?b:a;}
 function el(t,c,s){var n=document.createElement(t);if(c)n.className=c;if(s!=null)n.textContent=s;return n;}
 function btn(text,fn,cls){var b=el('button',cls||'j-btn j-btn--ghost j-btn--sm',text);b.type='button';b.onclick=fn;return b;}
 function title(k){return k==='morning'?L('أذكار الصباح','Morning Adhkar'):L('أذكار المساء','Evening Adhkar');}
 function R(){return root.JawnaReminders;}
 function runtime(){if(R())return Promise.resolve(R());if(rtPromise)return rtPromise;rtPromise=new Promise(function(resolve){var s=el('script');s.src='/islam/reminders/reminders-runtime.js?v=28de5caa27b1';s.onload=function(){resolve(R());};s.onerror=function(){rtPromise=null;resolve(null);};document.head.append(s);});return rtPromise;}
 function adhan(){if(root.adhan)return Promise.resolve();if(adhanPromise)return adhanPromise;adhanPromise=new Promise(function(resolve){if(R()&&R().ensureAdhan)return R().ensureAdhan(resolve);var s=el('script');s.src='/alarm/adhan.min.js?v=7a1a69cd4f59c04e6b41d0f0b6d51178d2c8fe18f41b82dffee1641676aa7822';s.onload=resolve;s.onerror=function(){adhanPromise=null;resolve();};document.head.append(s);});return adhanPromise;}
 function reminderText(k,c){if(!c)return L('افتح التذكيرات','Open reminders');var text=L('التذكير: ','Reminder: ');if(!c.on)return text+L('متوقف','Off');if(c.mode==='fixed'){var x=c.time.split(':'),d=new Date();d.setHours(+x[0],+x[1],0,0);return text+S.clock(d);}return text+(S.lang()==='en'?c.after+' min after '+(k==='morning'?'Fajr':'Asr'):('بعد '+(k==='morning'?'الفجر':'العصر')+' بـ'+c.after+' د'));}
 function styles(){if(document.getElementById('adhkar2-style'))return;var s=el('style');s.id='adhkar2-style';s.textContent='.a2-card{margin-block:12px;padding:12px 16px;min-width:0}.a2-line+.a2-line{border-block-start:1px solid var(--j-separator);padding-block-start:10px;margin-block-start:10px}.a2-title{display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-weight:700;text-decoration:none}.a2-title .ji{width:1em;height:1em;color:var(--j-tint)}.a2-meta{display:flex;align-items:center;flex-wrap:wrap;gap:8px;color:var(--j-label-2);font-size:var(--j-fs-caption-1);margin-block:6px}.a2-dots{display:flex;gap:5px;direction:ltr}.a2-dot{width:9px;height:9px;border:1px solid var(--j-label-3);border-radius:50%;background:var(--j-fill-2)}.a2-dot.done{background:var(--j-tint);border-color:var(--j-tint)}.a2-dot.today{outline:1px solid var(--j-tint);outline-offset:2px}.a2-card .j-btn,.a2-sheet .j-btn,.a2-sheet .j-chip{height:auto;min-height:44px;white-space:normal;line-height:1.5;text-align:start}.a2-sheet .j-row{flex-wrap:wrap;gap:10px;padding-inline:0}.a2-sheet .j-row__body{min-width:5em}.a2-sheet .j-chips{flex-wrap:wrap}.a2-sheet input[type=time]{font:inherit;color:var(--j-label);background:var(--j-fill-2);max-width:100%;min-height:44px;border:1px solid var(--j-separator);border-radius:var(--j-r-md);padding:6px}.a2-risk{margin-block:8px 0;color:var(--j-label-2);font-size:var(--j-fs-footnote)}';document.head.append(s);}
  
 function draw(){var old=document.getElementById('adhkar-streak-card');if(old)old.remove();card=null;return;
  if(!on()){if(card){card.remove();card=null;}if(open)open.sheet.close();return;}
  if(!streak||!U||!S)return;var host=document.getElementById('v-home');if(!host)return;
  styles();if(!card){card=el('section','j-card a2-card');card.id='adhkar-streak-card';card.setAttribute('data-no-i18n','');card.setAttribute('aria-label',L('مواظبة الأذكار','Adhkar streak'));var h=host.querySelector('.ad-title');if(h)h.after(card);else host.prepend(card);}
  var cfg=R()&&R().load();card.replaceChildren();
  ['morning','evening'].forEach(function(k){var v=stats(streak,k==='morning'?'adhkar-m':'adhkar-e'),line=el('div','a2-line'),a=el('a','a2-title',title(k)+' · '+v.current+L(' أيام',' days')+(v.todayDone?' ✓':''));a.href='#q-'+k;
   if(v.current){var flame=el('span');flame.innerHTML=U.icon('flame');flame.setAttribute('aria-hidden','true');a.append(flame);}if(v.todayDone)a.setAttribute('aria-label',title(k)+' · '+L('مكتمل اليوم','Done today'));line.append(a);
   var meta=el('div','a2-meta'),dots=el('span','a2-dots');dots.setAttribute('role','img');dots.setAttribute('aria-label',v.dots.map(function(d){return d.day+' '+(d.done?L('مكتمل','Done'):L('لم يكتمل','Not done'));}).join(' · '));v.dots.forEach(function(d){dots.append(el('span','a2-dot'+(d.done?' done':'')+(d.today?' today':'')));});meta.append(dots,el('span','',L('أفضل سلسلة: ','Best streak: ')+v.best+L(' أيام',' days')));line.append(meta);
   line.append(btn(reminderText(k,cfg&&cfg[k]),function(){runtime().then(function(r){if(r)show(k);else location.href='/islam/reminders/';});}));card.append(line);
  });
  if(R()&&root.adhan){if(!pt)pt=R().adhanPrayerTime(R().getPlace());if(risk(streak,pt('maghrib',new Date()),new Date()))card.append(el('p','a2-risk',L('لم تُكمل أذكار المساء بعد؛ بقي وقت اليوم.','Evening Adhkar is still unfinished today.')));}
 }
 function update(k,field,value){var cfg=R().load();cfg[k][field]=value;R().save(cfg);R().changed();draw();refreshSheet();}
 function choices(body,title,items,selected,fn){body.append(el('p','j-section-footer',title));var chips=el('div','j-chips');items.forEach(function(x){var b=btn(x[1],function(){fn(x[0]);},'j-chip');b.setAttribute('aria-pressed',String(x[0]===selected));chips.append(b);});body.append(chips);}
 function body(k){var cfg=R().load()[k],b=el('div','a2-sheet');b.setAttribute('data-no-i18n','');var row=el('label','j-row'),toggle=el('input','j-switch');toggle.type='checkbox';toggle.checked=cfg.on;toggle.setAttribute('role','switch');row.append(el('span','j-row__body',L('تفعيل التذكير','Enable reminder')),toggle);toggle.onchange=function(){update(k,'on',toggle.checked);if(toggle.checked&&!R().hasNative()&&root.Notification&&Notification.permission==='default')Notification.requestPermission().then(function(){R().changed();});};b.append(row);
  var prayer=k==='morning'?'fajr':'asr';choices(b,L('موعد التذكير','Reminder time'),[[prayer,k==='morning'?L('بعد الفجر','After Fajr'):L('بعد العصر','After Asr')],['fixed',L('وقت محدد','Fixed time')]],cfg.mode,function(v){update(k,'mode',v);});
  if(cfg.mode==='fixed'){var l=el('label','j-row'),time=el('input');time.type='time';time.value=cfg.time;l.append(el('span','j-row__body',L('الوقت','Time')),time);time.onchange=function(){if(/^\d\d:\d\d$/.test(time.value))update(k,'time',time.value);};b.append(l);}
  else choices(b,L('بعد الأذان بالدقائق','Minutes after adhan'),(k==='morning'?[15,30,45,60]:[0,15,30,60]).map(function(n){return[n,String(n)];}),cfg.after,function(v){update(k,'after',v);});
  var more=el('a','j-btn j-btn--plain',L('المزيد من التذكيرات','More reminders'));more.href='/islam/reminders/';b.append(more);return b;
 }
 function refreshSheet(){if(!open)return;var y=open.sheet.body.scrollTop;open.body.replaceChildren(body(open.kind));open.sheet.body.scrollTop=y;}
 function show(k){if(open)open.sheet.close();var b=el('div');b.append(body(k));open={kind:k,body:b,sheet:U.sheet({title:title(k),body:b,done:L('تم','Done'),detents:['fit','large'],onClose:function(){open=null;}})};}
 function start(){if(!on()){if(timer)clearInterval(timer);timer=null;return draw();}if(!timer)timer=setInterval(function(){if(on())draw();},60000);draw();runtime().then(function(){draw();return adhan();}).then(draw);}
 root.addEventListener('jawna-streak',draw);root.addEventListener('hashchange',draw);root.addEventListener('jawna:i18n-ready',draw);
 root.addEventListener('storage',function(e){if(e.key===KEY)return start();if(on()&&(e.key==='jawna.streak'||e.key==='jawna.reminders')){draw();refreshSheet();}});
 root.addEventListener('jawna-labs-changed',function(e){if(e.detail&&e.detail.key==='athkar2')start();});
 document.addEventListener('visibilitychange',function(){if(!document.hidden&&on()){pt=null;draw();}});
 if(S&&S.on)S.on('prayer',function(){pt=null;if(on())draw();});if(S&&S.onPlace)S.onPlace(function(){pt=null;if(on())draw();});
  
 api.draw=draw;api.reminderText=reminderText;
})(typeof window!=='undefined'?window:globalThis);
