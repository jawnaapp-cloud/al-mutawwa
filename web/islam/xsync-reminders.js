 
(function(w){
  'use strict';
  function safeUrl(path,origin){
    if(typeof path!=='string'||/[\x00-\x20\\]/.test(path))return '';
    try{var u=new URL(path,origin||'https://your-server.example');if(u.origin!==(origin||'https://your-server.example')||u.username||u.password||!/^https?:$/.test(u.protocol))return '';return u.pathname+u.search+u.hash;}catch(_){return '';}
  }
  function integer(n,lo,hi){return typeof n==='number'&&Math.floor(n)===n&&n>=lo&&n<=hi;}
  function target(t,origin){
    if(!t||typeof t!=='object')return null;
    if(t.type==='quran'&&integer(t.s,1,114)&&integer(t.a,1,286))return {type:'quran',s:t.s,a:t.a};
    if(t.type==='adhkar'&&['morning','evening','sleep'].indexOf(t.kind)>=0)return {type:'adhkar',kind:t.kind};
    if(t.type==='hadith'&&/^[1-9][0-9]{0,6}$/.test(String(t.id)))return {type:'hadith',id:String(t.id)};
    if(t.type==='pro'&&/^[A-Za-z0-9_.:-]{1,80}$/.test(t.id||''))return {type:'pro',id:t.id};
    if(t.type==='jawna'){var path=safeUrl(t.path,origin);if(path)return {type:'jawna',path:path};}
    return null;
  }
  function url(t,origin){
    t=target(t,origin);if(!t)return '/islam/reminders/';
    if(t.type==='quran')return '/islam/quran/#'+t.s+':'+t.a;
    if(t.type==='adhkar')return '/islam/adhkar/#cat-'+t.kind;
    if(t.type==='hadith')return '/islam/hadith/#'+t.id;
    if(t.type==='pro')return '/pro/?task='+encodeURIComponent(t.id)+'#/tasks';
    return t.path;
  }
  function custom(raw,out){
    var t=target(raw.target,w.location&&w.location.origin);if(t)out.target=t;
    if(raw.prayer==='sunrise')out.prayer='sunrise';
    return out;
  }
  function budget(list,pending,ios){return ios?list.slice(0,Math.max(0,64-(pending||[]).length)):list.slice(0,200);}
   
  function alarmPlan(options,now,slots,hasAck){
    var rows=options.alarms||[],events=[],out=JSON.parse(JSON.stringify(options)),used=0;
    out.alarms.forEach(function(a,i){a.days=[];a.upcoming=[];a.enabled=false;var src=rows[i],times=(src.upcoming||[]).slice();
      if(!src.enabled)return;
      if(!src.prayer&&src.days&&src.days.length&&src.nextAt){var first=new Date(src.nextAt);for(var d=0;d<=7;d++){var next=new Date(first.getFullYear(),first.getMonth(),first.getDate()+d,first.getHours(),first.getMinutes());if(src.days.indexOf(next.getDay())>=0&&+next>now&&+next<=now+7*86400000)times.push(+next);}}
      if(!times.length&&src.nextAt)times=[src.nextAt];
      var prayer=/^adhan-/.test(src.id||''),cost=prayer?1+(src.repeat?Math.max(0,Math.min(5,src.repeat.times||0)):0):(src.loud?20:3);
      times.filter(function(t,i,a){var date=new Date(t),day=date.getFullYear()+'-'+('0'+(date.getMonth()+1)).slice(-2)+'-'+('0'+date.getDate()).slice(-2);return t>now&&a.indexOf(t)===i&&!(hasAck&&hasAck('alarm.'+src.id+'.'+day));}).forEach(function(t){events.push({i:i,at:t,cost:cost});});
    });
    events.sort(function(a,b){return a.at-b.at;});
    events.forEach(function(e){if(used+e.cost>slots)return;used+=e.cost;var a=out.alarms[e.i];a.enabled=true;a.upcoming.push(e.at);a.nextAt=a.upcoming[0];});
    return {options:out,reserved:used};
  }
  function alarmSource(own,old,C){
    return (own||[]).map(function(a){var previous=(old||[]).filter(function(e){return e.a&&e.a.id===a.id;})[0],o=previous?JSON.parse(JSON.stringify(previous.o)):{};
      var preset=a.sound==='q-custom'?a.range:(C.QURAN_PRESETS||[]).filter(function(p){return 'q-'+p.id===a.sound;})[0],parts=preset&&C.quranParts(preset);
      var sound=parts&&parts.length?{kind:'quran',reciter:a.reciter||7,surah:parts[0].surah,from:parts[0].from,to:parts[0].to}:{kind:a.sound||'beeps'};
      if(parts&&parts.length>1)sound.parts=parts;
      Object.keys({id:0,time:0,days:0,prayer:0,offset:0,enabled:0}).forEach(function(k){o[k]=a[k];});
      o.title=a.label||'Alarm';o.mission=a.mission||'none';o.loud=C.loudOn(a);o.snoozeMinutes=a.snooze||0;o.ramp=a.ramp!==false;o.sound=sound;
      var next=a.enabled&&C.nextRing(a,new Date());o.nextAt=next?+next:null;delete o.upcoming;delete o.bodies;
      return {a:a,o:o};
    }).concat((old||[]).filter(function(e){return e.a&&e.a.adhan;}));
  }
  var api={safeUrl:safeUrl,target:target,url:url,custom:custom,budget:budget,alarmPlan:alarmPlan,alarmSource:alarmSource};
  if(typeof module==='object'&&module.exports){module.exports=api;return;}
  w.JawnaXSyncReminders=api;
  if(!w.document||!w.JawnaXSync||!JawnaXSync.enabled())return;
  var X=w.JawnaXSync,queue=Promise.resolve(),prefetches={},refreshTimer;
   
  api.ready=new Promise(function(resolve){if(w.JawnaReminders)return resolve(true);var s=document.createElement('script');s.src='/islam/reminders/reminders-runtime.js?v=28de5caa27b1';s.onload=function(){resolve(true);refresh();};s.onerror=function(){resolve(false);};document.head.appendChild(s);});
  function plugins(){return w.Capacitor&&Capacitor.Plugins||{};}
  function ln(){return plugins().LocalNotifications;}
  function ios(){return w.Capacitor&&Capacitor.getPlatform&&Capacitor.getPlatform()==='ios';}
  function serial(fn){var next=queue.then(fn,fn);queue=next.catch(function(){});return next;}
  function remaining(list){var p=ln();if(!ios())return Promise.resolve(list.slice(0,200));if(!p||!p.getPending)return Promise.resolve([]);return p.getPending().then(function(r){var reserve=0;try{reserve=+localStorage.getItem('jawna.xsync.alarmBudget')||0;}catch(_){}return budget(list,Array(Math.max((r.notifications||[]).length,reserve)),true);});}
  api.deliver=function(list,send){return serial(function(){return remaining(list).then(function(planned){return send(planned).then(function(){localStorage.setItem('jawna.reminders.native',JSON.stringify(planned.map(function(n){return n.id;})));});});});};
  api.plan=function(list){
    if(!X.enabled())return Promise.resolve(list);
    return serial(function(){var p=ln();if(!ios())return list.slice(0,200);if(!p||!p.getPending)return [];return p.getPending().then(function(r){var reserve=0;try{reserve=+localStorage.getItem('jawna.xsync.alarmBudget')||0;}catch(_){}return budget(list,Array(Math.max((r.notifications||[]).length,reserve)),true);});});
  };
   
   
  api.alarms=function(options,send){
    if(!X.enabled()||!ios())return send(options);
    var headers=w.Capacitor.PluginHeaders||[];
    if(headers.some(function(h){return h.name==='JawnaAlarm'&&(h.methods||[]).some(function(m){return m.name==='planReminders';});})){
      return send(alarmPlan(options,Date.now(),Number.MAX_SAFE_INTEGER,X.hasAck).options).then(function(r){refresh();return r;});
    }
    return serial(function(){var ids=[];try{ids=JSON.parse(localStorage.getItem('jawna.reminders.native')||'[]');}catch(_){}var n=ln();return (n&&n.cancel?n.cancel({notifications:ids.map(function(id){return {id:id};})}):Promise.resolve()).then(function(){var plan=alarmPlan(options,Date.now(),64,X.hasAck);localStorage.setItem('jawna.xsync.alarmBudget',String(plan.reserved));return send(plan.options);});}).then(function(r){refresh();return r;});
  };
  function cacheOne(path,name){
    if(!w.caches||!X.enabled())return Promise.resolve(null);
    return caches.open(name).then(function(c){return c.match(path).then(function(hit){if(hit)return hit;return fetch(path,{credentials:'same-origin'}).then(function(r){if(!r.ok)throw Error('Prefetch '+r.status);return c.put(path,r.clone()).then(function(){return r;});});});});
  }
  api.prefetch=function(t){
    t=target(t,w.location.origin);if(!t||!X.enabled())return Promise.resolve(false);
    var path=url(t,w.location.origin).split('#')[0],key=JSON.stringify(t);if(prefetches[key])return prefetches[key];
    prefetches[key]=cacheOne(path,'jawna-islam-pages-v1').then(function(r){
      if(!r)return false;
      return r.text().then(function(html){
        var urls=[],re=/(?:src|href)="(\/[^"<>]+?\.(?:js|css|woff2)(?:\?[^"<>]*)?)"/g,m;
        while((m=re.exec(html))&&urls.length<60){var u=safeUrl(m[1],w.location.origin);if(u&&urls.indexOf(u)<0)urls.push(u);}
        if(t.type==='quran'){
          var hash=/reader-v1\.json\?v=([a-f0-9]{64})/.exec(html);
          if(!hash)throw Error('Quran source hash missing');
          urls.unshift('/islam/quran-data/bootr-'+hash[1].slice(0,16)+'-'+('00'+t.s).slice(-3)+'.json');
           
          urls.push('/islam/quran-data/reader-v1.json?v='+hash[1]);
        }
        var index=0;
        function next(){if(index>=urls.length)return Promise.resolve();var u=urls[index++];var name=/\.json(?:\?|$)/.test(u)?'jawna-islam-data-v1':'jawna-islam-assets-v1';return cacheOne(u,name).catch(function(error){if(/\/quran-data\/(bootr-|reader-v1)/.test(u))throw error;return null;}).then(next);}
        return Promise.all([next(),next()]).then(function(){return true;});
      });
    }).catch(function(){delete prefetches[key];return false;});return prefetches[key];
  };
  api.prefetchConfig=function(cfg){(cfg.custom||[]).filter(function(x){return x.on&&x.target;}).forEach(function(x){api.prefetch(x.target);});if(cfg.kahf.on)api.prefetch({type:'quran',s:18,a:1});};
  api.extras=function(from,days){var out=[],d=X.snapshot();Object.keys(d.items).forEach(function(k){var v=d.items[k];if(k.indexOf('snooze:')!==0||v.del||!v.val)return;var it=v.val;if(it.at>+from-(10*60000)&&it.at<=+from+days*86400000&&!X.hasAck(it.id)){it=JSON.parse(JSON.stringify(it));it.at=new Date(it.at);out.push(it);}});return out;};
  api.action=function(action,it,at){
    if(!X.enabled()||!it||!it.id||(action!=='skip'&&action!=='snooze'))return false;
    if(action==='snooze'){
      X.ack(it.id);var h=0;for(var i=0;i<it.id.length;i++)h=(h*31+it.id.charCodeAt(i))|0;var id='snooze-'+Math.abs(h).toString(36);at=at||Date.now();
      X.item('snooze:'+id,{id:id,kind:'custom',at:at+600000,title:it.title||'Reminder',body:it.body||'',url:safeUrl(it.url,w.location.origin)||'/islam/reminders/'},false);
    }else X.ack(it.id);
    refresh();return action==='skip'||action==='snooze';
  };
  api.nativeAction=function(e){
    var n=e&&e.notification||{},ex=n.extra||{};if(!ex.rid)return false;
    return api.action(e.actionId,{id:ex.rid,title:n.title,body:n.body,url:ex.url});
  };
  api.webOptions=function(it,options){options.data.xsync=true;options.data.rid=it.id;options.data.title=it.title;options.data.body=it.body;var en=w.JawnaSettings&&JawnaSettings.lang()==='en';options.actions=[{action:'snooze',title:en?'Snooze 10 min':'غفوة ١٠ دقائق'},{action:'skip',title:en?'Skip today':'تخطي اليوم'}];return options;};
  function closeAcknowledged(){var d=X.snapshot(),ids=Object.keys(d.acks),r=w.JawnaReminders,n=ln();if(n&&n.cancel&&r&&r.hashId)n.cancel({notifications:ids.map(function(id){return {id:r.hashId(id)};})}).catch(function(){});
    if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration)navigator.serviceWorker.getRegistration('/islam/').then(function(reg){if(reg&&reg.getNotifications)return reg.getNotifications().then(function(ns){ns.forEach(function(it){if(it.data&&d.acks[it.data.rid])it.close();});});}).catch(function(){});
  }
  var alarmSignature='';
  function refreshAlarms(force){var p=plugins().JawnaAlarm;if(!p)return;var signature=['jawna-alarms','jawna-adhan','jawna-adhan-repeat','jawna-adhan-sound','jawna.adhan.options'].map(function(k){return localStorage.getItem(k)||'';}).join('|')+JSON.stringify(X.snapshot().acks);if(!force&&signature===alarmSignature)return;alarmSignature=signature;if(w.JawnaXSyncAlarmReplan){w.JawnaXSyncAlarmReplan();return;}var C=w.JawnaAlarmCore;if(C&&w.adhan)C.refreshNative();else if(!document.getElementById('xsync-alarm-core')){var s=document.createElement('script');s.id='xsync-alarm-core';s.src='/alarm/alarm-core.js?v=d17961cbbc64';s.onload=function(){var R=w.JawnaReminders;if(R&&R.ensureAdhan)R.ensureAdhan(function(){refreshAlarms(true);});};document.head.appendChild(s);}}
  function refresh(){clearTimeout(refreshTimer);refreshTimer=setTimeout(function(){if(!X.enabled())return;closeAcknowledged();refreshAlarms(false);var r=w.JawnaReminders;if(r){api.prefetchConfig(r.load());r.changed();}},200);}
  function openActionDB(){return new Promise(function(resolve,reject){var r=indexedDB.open('jawna-xsync-actions',1);r.onupgradeneeded=function(){r.result.createObjectStore('actions',{keyPath:'token'});};r.onsuccess=function(){resolve(r.result);};r.onerror=function(){reject(r.error);};});}
  function drain(){if(!w.indexedDB||!X.enabled())return;openActionDB().then(function(db){var tx=db.transaction('actions','readonly'),req=tx.objectStore('actions').getAll();req.onsuccess=function(){var rows=req.result||[];rows.forEach(function(a){if(Date.now()-a.at<3*86400000)api.action(a.action,a.item,a.at);});var del=db.transaction('actions','readwrite');rows.forEach(function(a){del.objectStore('actions').delete(a.token);});del.oncomplete=function(){db.close();};};}).catch(function(){});}
  function replan(){if(!X.enabled())return;var zone='';try{zone=Intl.DateTimeFormat().resolvedOptions().timeZone;var old=localStorage.getItem('jawna.xsync.zone');localStorage.setItem('jawna.xsync.zone',zone);if(old!==zone)refresh();}catch(_){}refreshAlarms(true);drain();refresh();}
  if(navigator.serviceWorker)navigator.serviceWorker.addEventListener('message',function(e){if(e.data&&e.data.type==='jawna-xsync-action')drain();});
  w.addEventListener('jawna-xsync-acks',refresh);w.addEventListener('online',replan);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)replan();});
  var n=ln();if(n&&n.registerActionTypes)n.registerActionTypes({types:[{id:'XSYNC_REMINDER',actions:[{id:'snooze',title:'Snooze 10 min'},{id:'skip',title:'Skip today',destructive:true}]}]}).catch(function(){});
  replan();
})(typeof window!=='undefined'?window:globalThis);
