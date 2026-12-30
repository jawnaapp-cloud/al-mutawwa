 
(function () {
  'use strict';
  if (window.JawnaDeviceSave) return;
  

  try { var P = window.parent; if (P && P !== window && P.location.origin === location.origin && (P.JawnaDeviceSave || P.document.querySelector('script[src*="/islam/sync.js"]'))) return; } catch (_) {}
  var API = '/api/islam/device-prefs', ACCOUNT = '/api/islam/prefs';
  var TOKEN = 'jawna.islam.device.token', DISABLED = 'jawna.islam.device.disabled', DELETED = 'jawna.islam.device.deleted', CLEANUP = 'jawna.islam.device.cleanup';
  var PREFIX = /^(?:jawna\.(?:quran|hadith|adhkar|tasmee|hifz)\.[A-Za-z0-9_.:-]{1,64}|jawna\.(?:settings|tabs|widgets|streak|streak\.seen|content\.tr|inspire\.(?:favs|filter)|today\.(?:quiz|read)|tools\.filter|qibla\.vibrate|mosques\.radius)|jawna-adhan)$/;
  var PRIVATE = /(?:\.lists\.v1$|\.(?:micOk|native|nativeSync|fired|searchRecent|cache|audio|recordings?|tasbihPhoto|bootc|datac)$)/;    
  var store; try { store = window.localStorage; } catch (_) { return; }
   
  var SYNCED = 'jawna.islam.device.synced', ACCT = 'jawna.islam.acct.out';  
  function sget(k) { try { return +sessionStorage.getItem(k) || 0; } catch (_) { return 0; } }
  function sset(k) { try { sessionStorage.setItem(k, String(Date.now())); } catch (_) {} }
  function sdrop(k) { try { sessionStorage.removeItem(k); } catch (_) {} }
  function clean() { if (!Object.keys(dirty).length) sset(SYNCED); }
  var HOLD = 'jawna.islam.device.hold', holdUntil = 0, fails = 0, lastPut = 0; try { holdUntil = Math.min(+store.getItem(HOLD) || 0, Date.now() + 300000); } catch (_) {}
  var rawSet = Storage.prototype.setItem, rawRemove = Storage.prototype.removeItem, rawClear = Storage.prototype.clear;
  var rawFetch = window.fetch.bind(window), dirty = {}, timer = null, saving = false, ready = false, opening = null, disabled = get(DISABLED) === '1';
  var status = disabled ? ((get(TOKEN)||cleanupTokens().length) ? 'delete-pending' : 'off') : 'local', account = { signedIn: false }, accountTimer = null, deleted = readDeleted(), observed = {};
  function get(k) { try { return store.getItem(k); } catch (_) { return null; } }
  function put(k,v) { try { rawSet.call(store,k,v); return true; } catch (_) { return false; } }
  function drop(k) { try { rawRemove.call(store,k); } catch (_) {} }
  function safe(k) { if(get('jawna.lab.xsync')==='1'&&(k==='jawna.streak'||/^(jawna\.adhkar\.(progress|tasbih\.v2|wird\.v1)|jawna\.quran\.(khatma\.pos|pagesToday|lastRead|surah))$/.test(k)))return false;   return typeof k === 'string' && PREFIX.test(k) && !PRIVATE.test(k); }
   
  function safeDeviceSettingsValue(key, value) {
  if (key === 'jawna.adhkar.tashkeel') return value === null || value === 'true' || value === 'false';
    if (value === null || (key !== 'jawna.tabs' && key !== 'jawna.widgets')) return true;
    if (typeof value !== 'string' || value.length > 32768) return false;
    var x; try { x = JSON.parse(value); } catch (_) { return false; }
    function obj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
    function only(o, names) { return obj(o) && Object.keys(o).every(function(k) { return names.indexOf(k) >= 0; }); }
    function one(v, a) { return a.indexOf(v) >= 0; }
    if (key === 'jawna.tabs') {
       
      var ids = ['home','quran','adhkar','hadith','prayer','tools','today','qibla','calendar','mosques','reminders','alarm','hifz','tasmee','words','hajj','zakat','inspire','settings'];
      return only(x,['v','list','start']) && x.v === 1 && Array.isArray(x.list) && x.list.length >= 2 && x.list.length <= 10 &&
        x.list.every(function(id,i) { return one(id,ids) && x.list.indexOf(id) === i; }) && x.list.indexOf(x.start) >= 0;
    }
    var themes = ['green','light','dark','gold','glass','image'], images = ['night','dunes','arabesque','dawn','mosque','oasis','lanterns','mountain','sea','zellige','photo']  ;
    var accents = ['gold','emerald','mint','sky','rose','lavender','sand','white'];
    function option(k,v) {
      if (k === 'theme') return one(v,themes);
      if (k === 'image') return one(v,images);  
      if (k === 'accent') return one(v,accents.concat(['custom']));
      if (k === 'mode') return one(v,['auto','dark','light','clear','blur','tint']);
      if (k === 'hex') return v === '' || /^#[0-9a-f]{6}$/i.test(v);
      if (k === 'size') return one(v,['s','m','l','xl']);
      if (k === 'digits') return one(v,['arabic','latin']);
      if (k === 'clock') return one(v,['app','12','24']);
      if (k === 'corner') return one(v,['round','soft','square']);
      if (k === 'list') return v === 5 || v === 6;
      if (k === 'dhikr') return one(v,['auto','morning','evening','sleep','prayer']);
      if (k === 'occasion') return one(v,['auto','ramadan','fitr','arafah','adha','newYear','ashura','white','monThu']);
      if (k === 'show') return only(v,['city','hijri','countdown','seconds','arc','iqama']) && Object.keys(v).every(function(p){return typeof v[p] === 'boolean';});
      return false;
    }
    function config(o) {
      return obj(o) && Object.keys(o).every(function(k){return option(k,o[k]);}) &&
        (o.accent !== 'custom' || /^#[0-9a-f]{6}$/i.test(o.hex || ''));
    }
    var kinds = ['next','day','date','ayah','hadith','dhikr','tasbih','quran','streak','mday','mnext','mdate','occasion','prayercalendar','monthcalendar','routine','wudu','personal','names','ramadan','fast','readinggoal','hifz','clock'];
    if (!only(x,['v','theme','image','accent','digits','at','photoAt','kinds'])) return false;
    return Object.keys(x).every(function(k){
      var v=x[k];
      if(k==='v')return v===1||v===2;
      if(k==='at'||k==='photoAt')return typeof v==='number'&&isFinite(v)&&v>=0&&v<=8640000000000000;
      if(k==='kinds')return only(v,kinds)&&Object.keys(v).every(function(id){return config(v[id]);});
      return option(k,v)&&!(k==='accent'&&v==='custom');
    });
  }
  
  function readDeleted() { try { var a = JSON.parse(get(DELETED)); return Array.isArray(a) ? a.filter(safe) : []; } catch (_) { return []; } }
   
  function firstSave(){var c=localPrefs(),j;if(!Object.keys(c).length)return {};try{j=JSON.stringify({changes:c});}catch(_){return {};}return j.length<=1000000?{changes:c}:{};}
  function localPrefs() { var o = {}; try { for (var i=0;i<store.length;i++) { var k=store.key(i); if(safe(k)&&safeDeviceSettingsValue(k,store.getItem(k)))o[k]=store.getItem(k); } }catch(_){} return o; }
  var emitted=false;
  function emit(s) { status=s; emitted=true; if(window.dispatchEvent)window.dispatchEvent(new CustomEvent('jawna:device-save',{detail:{status:s}})); draw(); }
   
   
  function modeOff() {
    disabled=get(DISABLED)==='1';
    if(disabled){ready=false;clearTimeout(timer);var next=(get(TOKEN)||cleanupTokens().length)?'delete-pending':'off';if(status!==next)emit(next);}
    return disabled;
  }
  function cleanupTokens(){try{var a=JSON.parse(get(CLEANUP));return Array.isArray(a)?a.filter(function(t){return /^[A-Za-z0-9_-]{43}$/.test(t);}):[];}catch(_){return[];}}
  function discard(token){
    var a=cleanupTokens();if(a.indexOf(token)<0){a.push(token);put(CLEANUP,JSON.stringify(a));}
    return request('DELETE',undefined,token).catch(function(e){if(e.status!==401)throw e;}).then(function(){
      var left=cleanupTokens().filter(function(t){return t!==token;});if(left.length)put(CLEANUP,JSON.stringify(left));else drop(CLEANUP);
    });
  }
  function cleanDiscarded(){return Promise.all(cleanupTokens().map(discard));}
   
  var EXIT_BODY_MAX = 60 * 1024;
  function exitSafe(body) { try { return new Blob([body]).size <= EXIT_BODY_MAX; } catch (_) { return false; } }
  function request(method, payload, token) {
    var body=payload===undefined?undefined:JSON.stringify(payload);
    var h={'X-Requested-With': 'FawzApp'}; if(payload!==undefined)h['Content-Type']='application/json';
    if(token)h.Authorization='Bearer '+token;
    return rawFetch(API,{method:method,credentials:'omit',headers:h,body:body,keepalive:method==='DELETE'||(method==='PUT'&&exitSafe(body))})
      .then(function(r){if(!r.ok){var e=new Error('Save '+r.status);e.status=r.status;e.retry=(+r.headers.get('Retry-After')||0)*1000;throw e;}return r.json();});
  }
  function backoff(e){if(e&&e.status&&e.status!==429&&e.status<500)return;fails++;holdUntil=Date.now()+Math.min(300000,Math.max(e&&e.retry||0,15000*Math.pow(2,fails-1)));put(HOLD,String(holdUntil));}
  function unhold(){fails=0;if(holdUntil){holdUntil=0;drop(HOLD);}
  }
   
  window.fetch=function(input,init){
    var method=((init&&init.method)||(input&&input.method)||'GET').toUpperCase(),url=typeof input==='string'?input:input&&input.url||'';
    if(method!=='GET'||!(url.charAt(0)==='/'||url.indexOf(location.origin)===0))return rawFetch(input,init);
    var waits=[700,1500,3000,5000,8000,10000],t0=Date.now();
    

    function one(){if(window.__fwn)return rawFetch(input,init); var f=rawFetch(input,init),C=window.caches;return new Promise(function(ok,no){var end=0,t1,t2;
      function fin(fn,v){if(end)return;end=1;clearTimeout(t1);clearTimeout(t2);fn(v);}
      f.then(function(r){fin(ok,r);},function(e){fin(no,e);});
      if(C&&window.isSecureContext)t1=setTimeout(function(){C.match(input).then(function(r){if(r)fin(ok,r);},function(){});},2500);
      t2=setTimeout(function(){var e=new TypeError('Failed to fetch');e.stall=1;fin(no,e);},8000);});}
    function attempt(i){return one().then(function(r){if([502,503,504].indexOf(r.status)<0||i>=waits.length)return r;return new Promise(function(ok){setTimeout(ok,waits[i]);}).then(function(){return attempt(i+1);});},function(e){if(i>=waits.length||navigator.onLine===false||e&&e.stall||Date.now()-t0+waits[i]>8000)throw e; return new Promise(function(ok){setTimeout(ok,waits[i]);}).then(function(){return attempt(i+1);});});}
    return attempt(0);
  };
  function rememberDelete(k) { if(deleted.indexOf(k)<0)deleted.push(k); put(DELETED,JSON.stringify(deleted)); }
  function rememberSet(k) { if(deleted.indexOf(k)>=0){deleted=deleted.filter(function(x){return x!==k;});put(DELETED,JSON.stringify(deleted));} }
   
  function keyAt(k){try{var m=JSON.parse(get('jawna.xsync.keyAt')||'{}');if(!m||typeof m!=='object'||Array.isArray(m))m={};m[k]=Date.now();put('jawna.xsync.keyAt',JSON.stringify(m));}catch(_){}}
  function change(k,value) { if(!safe(k))return;if(!safeDeviceSettingsValue(k,value)){delete dirty[k];return;}dirty[k]=value;observed[k]=true;sdrop(SYNCED);put('jawna.islam.localChangedAt',String(Date.now()));keyAt(k);if(value===null)rememberDelete(k);else rememberSet(k);later();accountLater(k); }
  Storage.prototype.setItem=function(k,v){var was=this===store?get(String(k)):null;rawSet.apply(this,arguments);if(this===store&&was!==String(v))change(String(k),String(v));};  
  Storage.prototype.removeItem=function(k){rawRemove.apply(this,arguments);if(this===store)change(String(k),null);};
  Storage.prototype.clear=function(){var before=this===store?localPrefs():{};rawClear.apply(this,arguments);if(this===store){put(DISABLED,'1');Object.keys(before).forEach(function(k){change(k,null);});disabled=true;ready=false;emit('off');}};
  function later(){clearTimeout(timer);if(!modeOff())timer=setTimeout(save,Math.max(1200,holdUntil-Date.now(),lastPut+5000-Date.now()));}
  function save(exiting){
    timer=null;if(modeOff()||!ready||saving||!Object.keys(dirty).length)return;
    var token=get(TOKEN);if(!token)return;
    if(Date.now()<holdUntil){if(exiting!==true)later();return;}
    var sent=Object.assign({},dirty);
     
    if(exiting===true&&!exitSafe(JSON.stringify({changes:sent})))return;
    saving=true;lastPut=Date.now();
    request('PUT',{changes:sent},token).then(function(){unhold();if(modeOff()||get(TOKEN)!==token)return;Object.keys(sent).forEach(function(k){if(dirty[k]===sent[k])delete dirty[k];});clean();emit('saved');})
      .catch(function(e){backoff(e);if(modeOff()||get(TOKEN)!==token)return;emit('local');if(e.status===401){sdrop(SYNCED);drop(TOKEN);ready=false;bootstrap();}})
      .then(function(){saving=false;if(Object.keys(dirty).length&&!modeOff())timer=setTimeout(save,Math.max(status==='saved'?1200:30000,holdUntil-Date.now(),lastPut+5000-Date.now()));});
  }
  function bootstrap(){
    if(modeOff())return Promise.resolve();
    if(opening)return opening;
    if(Date.now()<holdUntil)return Promise.resolve();
    var st=sget(SYNCED);if(get(TOKEN)&&st&&Date.now()-st<600000&&!Object.keys(dirty).length){ready=true;emit('saved');return Promise.resolve();}  
    if(!get(TOKEN)&&!put('jawna.islam.device.probe','1'))return Promise.resolve();drop('jawna.islam.device.probe');
    var token=get(TOKEN),refresh=false,open=token?request('GET',undefined,token):request('POST',firstSave());
    opening=open.catch(function(e){if(e.status===401){if(modeOff())return null;if(get(TOKEN)!==token){refresh=true;return null;}drop(TOKEN);token=null;return request('POST',firstSave());}throw e;}).then(function(j){
      if(!j)return;
      if(j.token){
        if(modeOff())return discard(j.token).then(function(){modeOff();});
        if(get(TOKEN)&&get(TOKEN)!==token){refresh=true;return discard(j.token);}
        if(!put(TOKEN,j.token)){emit('local');return discard(j.token);}
        token=j.token;
      }
      if(modeOff())return;
      if(get(TOKEN)!==token){ready=false;refresh=true;return;}
      var local=localPrefs(), remote=j.prefs||{},changed=false;
      Object.keys(remote).forEach(function(k){if(safe(k)&&!readerManaged(k)&&safeDeviceSettingsValue(k,remote[k])&&typeof remote[k]==='string'&&local[k]===undefined&&(k!=='jawna.widgets'&&k!=='jawna.tabs'&&k!=='jawna.adhkar.tashkeel'||get(k)===null)&&deleted.indexOf(k)<0&&dirty[k]===undefined){if(put(k,remote[k]))changed=true;}});
       
      Object.keys(local).forEach(function(k){if(local[k]!==remote[k]&&dirty[k]===undefined)dirty[k]=local[k];});
      deleted.forEach(function(k){if(remote[k]!==undefined&&dirty[k]===undefined)dirty[k]=null;});
      Object.keys(dirty).forEach(function(k){if(dirty[k]===remote[k]||(dirty[k]===null&&remote[k]===undefined&&deleted.indexOf(k)<0))delete dirty[k];});  
      ready=true;clean();emit(Object.keys(dirty).length?'local':'saved');later();
      if(changed){window.dispatchEvent(new CustomEvent('jawna:device-restored'));try{var once='jawna.islam.device.restored';if(!window.__fwTouched&&!sessionStorage.getItem(once)){sessionStorage.setItem(once,'1');location.reload();}}catch(_){}}
      unhold();
    }).catch(function(e){backoff(e);if(!modeOff())emit('local');}).then(function(){opening=null;if(refresh&&!modeOff())return bootstrap();});
    return opening;
  }
   
  ['touchstart','mousedown','wheel','keydown'].forEach(function(t){window.addEventListener(t,function(){window.__fwTouched=1;},{capture:true,passive:true,once:true});});
  function accountLater(k){if(!/^jawna\.(?:quran|hadith)\./.test(k))return;clearTimeout(accountTimer);accountTimer=setTimeout(accountSave,1500);}
  function accountSave(){
    accountTimer=null;if(!account.signedIn)return;
    var prefs=localPrefs(),out={};Object.keys(prefs).forEach(function(k){if(/^jawna\.(?:quran|hadith)\./.test(k))out[k]=prefs[k];});
    rawFetch(ACCOUNT,{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Requested-With': 'FawzApp','X-CSRF-Token':account.csrf},body:JSON.stringify({prefs:out})})
      .then(function(r){return r.ok?r.json():null;}).then(function(j){if(j&&j.updatedAt)put('jawna.islam.syncedAt',String(j.updatedAt));}).catch(function(){});
  }
   
  function fawzAccount(j){
    if(!j||j.app)return;  
    try{var v={in:!!j.signedIn,name:j.signedIn&&typeof j.name==='string'?j.name.slice(0,60):''};put('fawz.acct.v1',JSON.stringify(v));window.dispatchEvent(new CustomEvent('fawz-account',{detail:v}));}catch(_){}
    if(j.signedIn&&window.FawzDeviceSync){if(!window.FawzDeviceSync.enabled())window.FawzDeviceSync.setEnabled(true);}
    else if(j.signedIn&&get('jawna.lab.xsync')!=='1')put('jawna.lab.xsync','1');
  }
  

  var acctAsk=null;
  function askAccount(){
    if(!acctAsk){acctAsk=rawFetch(ACCOUNT,{credentials:'same-origin'}).then(function(r){return r.ok?r.json():null;}).then(function(j){fawzAccount(j);return j;});acctAsk.catch(function(){});}
    return acctAsk;
  }
   
  function readerManaged(k) {
    if(get('jawna.lab.xsync')!=='1'||!/^jawna\.(quran\.bookmarks|hadith\.(fav|hide))$/.test(k))return false;
    if(get(k)!==null)return true;
    var ns=k==='jawna.quran.bookmarks'?'bmark:':k==='jawna.hadith.fav'?'hfav:':'hhide:';
    try{return Object.keys(JSON.parse(get('jawna.xsync.doc')||'{}').items||{}).some(function(id){return id.indexOf(ns)===0;});}
    catch(_){return true;}
  }
  function accountBoot(){
    var ao=sget(ACCT);if(ao&&Date.now()-ao<300000){account={signedIn:false};return Promise.resolve();}  
    var ask=askAccount();acctAsk=null;
    return ask.then(function(j){
      account=j||{signedIn:false};fawzAccount(j);if(!account.signedIn){if(j)sset(ACCT);return;}sdrop(ACCT);
      var remote=account.prefs||{},changed=false,local=localPrefs();
       
       
      var stamp=Number(get('jawna.islam.syncedAt'))||0,localAt=Number(get('jawna.islam.localChangedAt'))||0;
      var newer=stamp>0&&account.updatedAt>Math.max(stamp,localAt);
      Object.keys(remote).forEach(function(k){if(/^jawna\.(?:quran|hadith)\./.test(k)&&safe(k)&&!readerManaged(k)&&!observed[k]&&deleted.indexOf(k)<0&&(local[k]===undefined||newer)&&local[k]!==remote[k]){put(k,remote[k]);dirty[k]=remote[k];changed=true;}});
      if(account.updatedAt)put('jawna.islam.syncedAt',String(account.updatedAt));
      if(changed&&get('jawna.lab.xsync')!=='1' ){window.dispatchEvent(new CustomEvent('jawna:device-restored'));try{var once='jawna.islam.pulled';if(!window.__fwTouched&&!sessionStorage.getItem(once)){sessionStorage.setItem(once,'1');location.reload();}}catch(_){}}
      accountLater('jawna.quran.surah');later();
    }).catch(function(){window.addEventListener('online',function(){accountBoot();},{once:true});});  
  }
  function erase(){
    clearTimeout(timer);var erasedToken=get(TOKEN);disabled=true;ready=false;put(DISABLED,'1');emit('off');
     
    function wait(){return saving?new Promise(function(ok){setTimeout(ok,25);}).then(wait):Promise.resolve();}
    return Promise.resolve(opening).then(wait).then(function(){return Promise.all([cleanDiscarded(),erasedToken?request('DELETE',undefined,erasedToken).catch(function(e){if(e.status!==401)throw e;}):null]);})
      .then(function(){if(get(TOKEN)===erasedToken)drop(TOKEN);if(modeOff())dirty={};return true;},function(e){if(modeOff())emit('delete-pending');throw e;});
  }
  function enable(){disabled=false;drop(DISABLED);emit('local');return bootstrap();}
  window.JawnaDeviceSave={status:function(){return status;},flush:save,erase:erase,enable:enable};
  window.addEventListener('online',function(){if(modeOff()){if(status==='delete-pending')erase().catch(function(){});}else{cleanDiscarded().catch(function(){});if(ready)save();else bootstrap();}});
  window.addEventListener('storage',function(e){
    if(e.storageArea!==store)return;
    if(e.key===DISABLED||e.key===TOKEN||e.key===CLEANUP||e.key===null){ready=false;if(!modeOff())bootstrap();return;}
    if(e.key===DELETED){deleted=readDeleted();return;}
    if(safe(e.key)){if(!safeDeviceSettingsValue(e.key,e.newValue)){delete dirty[e.key];return;}dirty[e.key]=e.newValue;observed[e.key]=true;sdrop(SYNCED);later();}
  });
  document.addEventListener('visibilitychange',function(){if(document.hidden){if(timer)clearTimeout(timer);save(true);if(accountTimer){clearTimeout(accountTimer);accountSave();}}});
  window.addEventListener('pagehide',function(){save(true);});
  var statusNode,button,backupTitle;
  function backupLabel(arabic,english){
    var settings=window.JawnaSettings;
    return settings && settings.lang() === 'en' ? english : settings && settings.t ? settings.t(arabic) : arabic;
  }
  function draw(){
    if(!statusNode)return;
    backupTitle.textContent=backupLabel('الحفظ التلقائي للجهاز','Automatic device save');
    if(status==='saved')statusNode.textContent=backupLabel('يُحفظ تقدّمك وإعداداتك تلقائيًا','Your progress and settings are saved automatically');
    else if(status==='delete-pending')statusNode.textContent=backupLabel('اتصل بالإنترنت لإكمال حذف النسخة المحفوظة','Connect to the internet to finish deleting the saved copy');
    else if(disabled)statusNode.textContent=backupLabel('النسخة التلقائية متوقفة، وبيانات الجهاز باقية','Automatic backup is off. Your data stays on this device.');
    else if(!emitted&&get(TOKEN)&&navigator.onLine!==false)statusNode.textContent=backupLabel('يُحفظ تقدّمك وإعداداتك تلقائيًا','Your progress and settings are saved automatically');  
    else statusNode.textContent=backupLabel('محفوظ على الجهاز، والنسخة عبر الإنترنت قيد الانتظار','Saved on this device. Online backup is pending.');
    button.classList.toggle('j-row--destructive',!disabled);  
    button.textContent=status==='delete-pending'?backupLabel('إعادة محاولة حذف الحساب المحفوظ','Retry deleting the saved account'):disabled?backupLabel('تفعيل الحفظ التلقائي','Enable automatic save'):backupLabel('حذف الحساب المحفوظ','Delete saved account');
  }
  window.addEventListener('jawna:i18n-ready',draw);
  function mount(){
    var data=document.getElementById('h-data');if(!data)return;
    var li=document.getElementById('dev-save'),own=!li;  
    if(own){li=document.createElement('li');var ic=document.querySelector('use[href*="icons.svg"]'),ih=ic?ic.getAttribute('href').split('#')[0]:'/islam/ui/icons.svg';  
    li.innerHTML='<div class="j-row"><span class="j-row__icon" style="--c:var(--j-c-indigo)"><svg class="ji" aria-hidden="true"><use href="'+ih+'#i-person"/></svg></span><span class="j-row__body"><span class="j-row__title"></span><span class="j-row__sub"></span></span></div><button class="j-row j-row--center" type="button" style="min-height:44px"></button>';
    }
    backupTitle=li.querySelector('.j-row__title');statusNode=li.querySelector('.j-row__sub');button=li.querySelector('button');
    if(own){var ul=data.parentNode.querySelector('ul');if(ul)ul.insertBefore(li,ul.firstChild);}
    button.addEventListener('click',function(){
      if(status==='delete-pending'){erase().catch(function(){draw();});return;}
      if(disabled){enable();return;}
      var UI=window.JawnaUI,question=backupLabel('حذف الحساب المحفوظ؟ يبقى تقدّمك على هذا الجهاز.','Delete the saved account? Your progress stays on this device.');
      var confirm=UI&&UI.confirm?UI.confirm({title:question,text:backupLabel('سيتوقف الحفظ التلقائي عبر الإنترنت.','Online automatic backup will stop.'),ok:backupLabel('حذف','Delete'),destructive:true}):Promise.resolve(window.confirm(question));
      confirm.then(function(ok){if(ok)return erase().catch(function(){draw();});});
    });draw();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
   
  (function(){var ao=sget(ACCT);if(!(ao&&Date.now()-ao<300000))askAccount();})();
  (get(TOKEN)?bootstrap():new Promise(function(ok){function go(){setTimeout(ok,2000);}if(document.readyState==='complete')go();else window.addEventListener('load',go,{once:true});}).then(bootstrap)).then(accountBoot);
})();

 
