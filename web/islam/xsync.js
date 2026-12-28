 
(function (root) {
  'use strict';
  var DAY = 86400000, SAFE = 9007199254740991;
  var KEY = /^[a-z0-9]{1,16}:[A-Za-z0-9_.:-]{1,80}$/, ID = /^[A-Za-z0-9_.:-]{1,80}$/, DEV = /^[A-Za-z0-9_.:-]{1,40}$/;
  function obj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function empty() { return { v: 1, items: {}, cnt: {}, max: {}, acks: {} }; }
  function copy(v) { return JSON.parse(JSON.stringify(v)); }
  function bytes(s) { return unescape(encodeURIComponent(s)).length; }
  function canonical(v) {
    if (Array.isArray(v)) return '[' + v.map(canonical).join(',') + ']';
    if (obj(v)) return '{' + Object.keys(v).sort(function(a,b) { a=unescape(encodeURIComponent(a)); b=unescape(encodeURIComponent(b)); return a<b?-1:a>b?1:0; }).map(function (k) { return JSON.stringify(k) + ':' + canonical(v[k]); }).join(',') + '}';
    return JSON.stringify(v);
  }
  function uint(v) { return typeof v === 'number' && isFinite(v) && v >= 0 && v <= SAFE && Math.floor(v) === v; }
  function stamp(v) { return obj(v) && uint(v.t) && typeof v.d === 'string' && DEV.test(v.d); }
  function each(v, fn) { if (obj(v)) Object.keys(v).forEach(function (k) { fn(k, v[k]); }); }
  function recent(k, now) {
    var m = /(\d{4}-\d{2}-\d{2})$/.exec(k); if (!m) return true;
    var t = Date.parse(m[1] + 'T00:00:00Z');
    return isFinite(t) && new Date(t).toISOString().slice(0,10) === m[1] && t >= Math.floor(now / DAY) * DAY - 120 * DAY;
  }
  function clean(r, now) {
    var o = empty(); now = now == null ? Date.now() : now;
    if (!obj(r) || r.v !== 1) return o;
    each(r.items, function (k,v) {
      if (KEY.test(k) && stamp(v) && typeof v.del === 'boolean' && Object.prototype.hasOwnProperty.call(v,'val') && (!v.del || v.t >= now - 60*DAY)) {
        try { if (bytes(canonical(v.val)) <= 8192) o.items[k] = { t:v.t,d:v.d,del:v.del,val:copy(v.val) }; } catch (_) {}
      }
    });
    each(r.cnt, function (k,v) { if (!KEY.test(k) || !recent(k,now)) return; var out = {};
      each(v, function (d,p) { if (DEV.test(d) && Array.isArray(p) && p.length === 2 && uint(p[0]) && uint(p[1])) Object.defineProperty(out,d,{value:p.slice(),enumerable:true,writable:true,configurable:true}); });
      if (Object.keys(out).length) o.cnt[k]=out;
    });
    each(r.max, function (k,v) { if (KEY.test(k) && stamp(v) && typeof v.n === 'number' && isFinite(v.n) && Math.abs(v.n)<=SAFE) o.max[k]={t:v.t,d:v.d,n:v.n}; });
    each(r.acks, function (k,v) { if (ID.test(k) && uint(v) && v>=now-3*DAY) Object.defineProperty(o.acks,k,{value:v,enumerable:true,writable:true,configurable:true}); });
    return o;
  }
  function pick(a,b,keys) { for(var i=0;i<keys.length;i++) { var k=keys[i]; if(a[k]!==b[k]) return a[k]>b[k]?a:b; } return unescape(encodeURIComponent(canonical(a)))>=unescape(encodeURIComponent(canonical(b)))?a:b; }
  function join(a,b,now) {
    var out=clean(a,now); b=clean(b,now);
    each(b.items,function(k,v){out.items[k]=out.items[k]?pick(out.items[k],v,['t','d']):v;});
    each(b.max,function(k,v){out.max[k]=out.max[k]?pick(out.max[k],v,['n','t','d']):v;});
    each(b.cnt,function(k,v){var c=out.cnt[k]||(out.cnt[k]={});each(v,function(d,p){var q=Object.prototype.hasOwnProperty.call(c,d)?c[d]:[0,0];Object.defineProperty(c,d,{value:[Math.max(q[0],p[0]),Math.max(q[1],p[1])],enumerable:true,writable:true,configurable:true});});});
    each(b.acks,function(k,v){Object.defineProperty(out.acks,k,{value:Math.max(Object.prototype.hasOwnProperty.call(out.acks,k)?out.acks[k]:0,v),enumerable:true,writable:true,configurable:true});});
    return out;
  }
  function total(doc,key) { var n=0;each(doc.cnt[key],function(_,p){n+=p[0]-p[1];});return n; }
  function day(d) { d=d||new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
  function padded(s) { var p=String(s).split('-');return p.length===3?p[0]+'-'+('0'+p[1]).slice(-2)+'-'+('0'+p[2]).slice(-2):s; }
  function random(w) { var a=new Uint8Array(12);if(w.crypto&&w.crypto.getRandomValues){w.crypto.getRandomValues(a);return Array.prototype.map.call(a,function(x){return ('0'+x.toString(16)).slice(-2);}).join('');}return Date.now().toString(36)+Math.random().toString(36).slice(2,12); }

  function create(w) {
    var ls=w.localStorage, ss=w.sessionStorage, doc=empty(), journal=empty(), dev='', actor='', seq=0, applying=false, running=false;
    var csrf='', rev=-1, busy=false, timer=null, poll=null, bc=null, last=0, signed=null, failure='', failures=0, observed={}, bases={}, batching=false;
    var D='jawna.xsync.doc', P='jawna.xsync.pending', J='jawna.xsync.journal.', BASE='jawna.xsync.base';
    function get(k) { try{return ls.getItem(k);}catch(_){return null;} }
    function read(k,f) {try{return JSON.parse(get(k))||f;}catch(_){return f;} }
    function put(k,v) { ls.setItem(k,JSON.stringify(v)); }
    function enabled() {return get('jawna.lab.xsync')==='1';}
    function sendEvent(name,detail) {if(w.dispatchEvent&&w.CustomEvent)w.dispatchEvent(new w.CustomEvent(name,{detail:detail}));}
    function status() {return {on:enabled(),signedIn:signed,last:last,error:failure,devices:Object.keys(doc.items).filter(function(k){return k.indexOf('dev:')===0&&!doc.items[k].del;}).length};}
    function statusText(ar){var st=status();if(st.signedIn===false)return ar?'سجّل الدخول للمزامنة':'Sign in to sync';if(st.error==='too-big')return ar?'البيانات كبيرة — محفوظة هنا':'Data too large — saved here';if(st.error||w.navigator&&w.navigator.onLine===false)return ar?'دون اتصال — ستتم المزامنة':'Offline — will sync';if(!st.last)return ar?'جارٍ المزامنة…':'Syncing…';var n=Math.max(0,Math.floor((Date.now()-st.last)/1000));var dv=st.devices||1;return ar?'تمت المزامنة قبل '+n+' ث · '+(dv===1?'جهاز واحد':dv===2?'جهازان':dv+' أجهزة'):'Synced '+n+' s ago · '+dv+(dv===1?' device':' devices');  }
    function announce() {sendEvent('jawna-xsync-status',status());}
    var prefHold=false;  
    function recover() {
      if(prefHold||foreign())return;
      doc=join(doc,read(D,empty()));
      for(var i=0;i<ls.length;i++){var k=ls.key(i);if(k&&k.indexOf(J)===0)doc=join(doc,read(k,empty()));}
    }
    function queue(ms) { if(!running||!enabled())return;clearTimeout(timer);timer=w.setTimeout(sync,ms==null?1500:ms); }
    function persist(local) {
      if(batching||foreign())return;
      if(local){put(J+actor,journal);put(P,true);}
      recover();put(D,doc);
      if(bc)bc.postMessage({type:'changed'});
      queue();announce();
    }
    function tick() {var t=Date.now();each(doc.items,function(_,v){t=Math.max(t,v.t+1);});seq=Math.max(seq+1,t);return seq;}
    function item(k,val,del) {
      if(!enabled()||!KEY.test(k))return;
      recover();var v={t:tick(),d:dev,del:!!del,val:del?null:copy(val)};
      if(bytes(canonical(v.val))>8192)throw Error('xsync item exceeds 8 KB');
      doc.items[k]=v;journal.items[k]=v;persist(true);
    }
     
    function add(k,delta) {
      if(!enabled()||!KEY.test(k)||!uint(Math.abs(delta)))return null;
      recover();var c=doc.cnt[k]||(doc.cnt[k]={}),p=(c[actor]||[0,0]).slice();p[delta<0?1:0]+=Math.abs(delta);
      if(!uint(p[0])||!uint(p[1]))throw Error('xsync counter overflow');
      c[actor]=p;(journal.cnt[k]||(journal.cnt[k]={}))[actor]=p.slice();persist(true);return total(doc,k);
    }
     
    function mergeCounter(k,component,inc,dec){
      if(!enabled()||!KEY.test(k)||!DEV.test(component)||!uint(inc)||!uint(dec))return null;
      recover();var delta=empty();delta.cnt[k]={};delta.cnt[k][component]=[inc,dec];
      doc=join(doc,delta);journal=join(journal,delta);persist(true);apply();return total(doc,k);
    }
    function seedCount(k,n){if(!uint(n))return;var delta=empty();delta.cnt[k]={};delta.cnt[k][dev.slice(0,35)+'.seed']=[n,0];doc=join(doc,delta);journal=join(journal,delta);persist(true);}
    function maximum(k,n) {if(!enabled()||!KEY.test(k)||typeof n!=='number'||!isFinite(n))return;recover();if(doc.max[k]&&doc.max[k].n>=n)return;var v={t:tick(),d:dev,n:n};var delta=empty();delta.max[k]=v;doc=join(doc,delta);journal=join(journal,delta);persist(true);}
    function ack(k) {if(!enabled()||!ID.test(k))return;recover();doc.acks[k]=Date.now();journal.acks[k]=doc.acks[k];persist(true);sendEvent('jawna-xsync-acks',doc.acks);}
    function prefix(ns){return ns==='remc'?'rem:c.':ns+':';}
    function collection(ns,rows,initial) {
      var before=bases[ns]||{},seen=Object.create(null);
      (rows||[]).forEach(function(v){if(!v||!ID.test(v.id||''))return;var k=prefix(ns)+v.id,sig=canonical(v);seen[v.id]=sig;
        if(!Object.prototype.hasOwnProperty.call(before,v.id)){if(!initial||!doc.items[k])item(k,v,false);}
        else if(before[v.id]!==sig)item(k,v,false);
      });
      Object.keys(before).forEach(function(id){if(!Object.prototype.hasOwnProperty.call(seen,id))item(prefix(ns)+id,null,true);});
      bases[ns]=seen;put(BASE,bases);
    }
    function records(ns) {return Object.keys(doc.items).sort().filter(function(k){return k.indexOf(prefix(ns))===0&&!doc.items[k].del;}).map(function(k){return copy(doc.items[k].val);});}
    var sections=['morning','evening','quran','kahf','hifz','prayer','monthu','white','salawat','group'];
    

    function remKeys(r){var out=sections.slice();function add(k){if(/^[a-z]{2,16}$/.test(k)&&k!=='custom'&&out.indexOf(k)<0)out.push(k);}
      Object.keys(r||{}).forEach(function(k){if(obj(r[k]))add(k);});Object.keys(doc.items).forEach(function(k){if(k.indexOf('rem:')===0)add(k.slice(4));});return out;}
    function reminders(r,initial) {
      r=r||{};var before=bases.remconf||{};remKeys(r).forEach(function(k){if(!obj(r[k]))return;var sig=canonical(r[k]),d=doc.items['rem:'+k],first=!Object.prototype.hasOwnProperty.call(before,k);
        if(first?(!d||(sections.indexOf(k)<0&&r[k].on===true&&!(d.val&&d.val.on===true))):before[k]!==sig)item('rem:'+k,r[k],false);before[k]=sig;});bases.remconf=before;put(BASE,bases);
      var changed=false;
      (r.custom||[]).forEach(function(x){if(!/^[a-z0-9]{1,24}$/.test(x.id||'')){x.id=random(w).slice(0,24);changed=true;}});
      collection('remc',r.custom,initial);
      if(changed)write('jawna.reminders',r);
    }
    var PRO=['lists','todos','alarms','habits','events','meds','counters'];
    var transient=['nextAt','snoozeUntil','snoozed','checkAt','checkOff','remindedFor','snoozeAt','remAt','snoozeSlot'];
    function proRecords(rows,kind){return (rows||[]).map(function(x){var r=copy(x);if(kind==='counters'){delete r.resets;delete r.best;}transient.forEach(function(k){delete r[k];});return r;});}
    function pro(s,initial) {
      if(!enabled()||applying)return;
      (s.counters||[]).forEach(function(c){if(!doc.cnt['presets:'+c.id])seedCount('presets:'+c.id,c.resets||0);if(!doc.max['pbest:'+c.id])maximum('pbest:'+c.id,c.best||0);});
      PRO.forEach(function(k){var rows=proRecords(s[k],k);if(k==='habits')rows.forEach(function(h){var log=h.log||[];delete h.log;
        var prefix='phdone:'+h.id+'.',before=bases[prefix]||[];log.forEach(function(d){if(before.indexOf(d)<0&&(!initial||!doc.items[prefix+d]))item(prefix+d,true,false);});
        if(!initial)before.forEach(function(d){if(log.indexOf(d)<0)item(prefix+d,null,true);});bases[prefix]=log.slice();
      });collection('p'+k,rows,initial);});
    }
    var ADHAN=['jawna-adhan','jawna-adhan-sound','jawna-adhan-repeat','jawna.adhan.options'];
    

    var PREF=/^(?:jawna\.(?:quran|hadith|adhkar|tasmee|hifz|zakat|books)\.[A-Za-z0-9_.:-]{1,64}|jawna\.(?:settings|tabs|streak\.seen|content\.tr|inspire\.(?:favs|filter)|today\.(?:quiz|read)|tools\.filter|qibla\.vibrate|mosques\.radius|fatwa\.cc))$/;
    var PREF_NO=/(?:\.lists\.v1$|\.(?:micOk|native|nativeSync|fired|searchRecent|cache|audio|recordings?|tasbihPhoto|bootc)$)|^jawna\.(?:quran\.(?:lastRead|surah|khatma\.pos|pagesToday)|adhkar\.(?:progress|tasbih\.v2|wird\.v1))$/;
    var PREF_CH=7600,PREF_MAX=163840,PREF_DOC=440000,PREF_SEED='jawna.xsync.prefseed',PREF_AT='jawna.xsync.keyAt',prefWrote=0,prefPushed=false,bootAt=Date.now();
    function prefOk(k){return typeof k==='string'&&PREF.test(k)&&!PREF_NO.test(k);}
    function prefAt(){try{var m=JSON.parse(get(PREF_AT)||'{}');return obj(m)?m:{};}catch(_){return {};}}
    function h32(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h.toString(36)+'x'+s.length.toString(36);}
    function prefParts(raw){var out=[],i=0;while(i<raw.length){var n=Math.min(3000,raw.length-i),p;for(;;){var c=raw.charCodeAt(i+n-1);if(n>1&&c>=0xD800&&c<=0xDBFF)n--;p=raw.substr(i,n);if(n<=1||bytes(JSON.stringify(p))<=PREF_CH)break;n=Math.floor(n*0.7);}out.push(p);i+=n;}return out;}
    function prefRead(k){var it=doc.items['pref:'+k];if(!it)return undefined;if(it.del||!obj(it.val))return null;var v=it.val;if(typeof v.s==='string')return v.s;
      if(typeof v.h==='string'&&uint(v.n)&&v.n<64){var s='';for(var i=0;i<v.n;i++){var c=doc.items['prefc:'+v.h+'.'+i];if(!c||c.del||typeof c.val!=='string')return undefined;s+=c.val;}return h32(s)===v.h?s:undefined;}return undefined;}
    function prefPut(k,raw){
      if(raw!=null&&raw.length>PREF_MAX)return;
      var old=doc.items['pref:'+k],oldV=old&&!old.del&&obj(old.val)&&typeof old.val.h==='string'?old.val:null,h=null;
      batching=true;
      try{
        if(raw==null)item('pref:'+k,null,true);
        else if(bytes(JSON.stringify(raw))<=PREF_CH)item('pref:'+k,{s:raw},false);
        else{h=h32(raw);if(!oldV&&JSON.stringify(doc).length+raw.length*1.3>PREF_DOC)return;  var parts=prefParts(raw);if(parts.length>=64)return;parts.forEach(function(p,i){item('prefc:'+h+'.'+i,p,false);});item('pref:'+k,{h:h,n:parts.length},false);}
        if(oldV&&oldV.h!==h)for(var i=0;i<oldV.n&&i<64;i++)if(doc.items['prefc:'+oldV.h+'.'+i]&&!doc.items['prefc:'+oldV.h+'.'+i].del)item('prefc:'+oldV.h+'.'+i,null,true);
      }catch(_){}finally{batching=false;}
      if(prefHold)prefPushed=true;else persist(true);
    }
    function prefWrite(k,val,t){
      applying=true;try{if(val==null)ls.removeItem(k);else ls.setItem(k,val);}catch(_){}finally{applying=false;}
      var m=prefAt();m[k]=t;try{ls.setItem(PREF_AT,JSON.stringify(m));}catch(_){}
      observed[k]=undefined;prefWrote++;
      if(w.dispatchEvent&&w.StorageEvent)try{w.dispatchEvent(new w.StorageEvent('storage',{key:k,newValue:val,storageArea:ls}));}catch(_){}
    }
     
    function prefReconcile(first){
      if(!enabled())return;
      var seeded=first||get(PREF_SEED)==='1';if(!seeded)return;
      recover();prefHold=true;prefPushed=false;var at=prefAt(),keys={},i,k;try{
      for(i=0;i<ls.length;i++){k=ls.key(i);if(prefOk(k))keys[k]=1;}
      Object.keys(doc.items).forEach(function(id){if(id.indexOf('pref:')===0&&prefOk(id.slice(5)))keys[id.slice(5)]=1;});
      var before=prefWrote;
      Object.keys(keys).forEach(function(k){
        var raw=get(k),it=doc.items['pref:'+k],cur=prefRead(k);
        if(cur===raw)return;
        if(!it){if(raw!=null)prefPut(k,raw);return;}
        if(cur===undefined)return;  
        var t=+at[k]||0;
        if(t>it.t){prefPut(k,raw);return;}
        if(first&&!t&&raw!=null&&/^\s*[\[{]/.test(raw)&&(cur==null||raw.length>cur.length)){prefPut(k,raw);return;}
        if(first&&raw!=null)try{ls.setItem('jawna.xsync.prev.'+k,raw);}catch(_){}  
         
         
        var pw={},sig=h32(String(raw))+'|'+h32(String(cur)),e;try{pw=JSON.parse(ss.getItem('jawna.xsync.pw')||'{}')||{};}catch(_){}
        e=pw[k];if(!e||e.s!==sig)e={s:sig,n:0};
        if(e.n>=2){prefPut(k,raw);return;}
        e.n++;pw[k]=e;try{ss.setItem('jawna.xsync.pw',JSON.stringify(pw));}catch(_){}
        prefWrite(k,cur,it.t);
      });
        supportLink();
      }finally{prefHold=false;}
      if(prefPushed)persist(true);
       
      if(prefWrote>before&&!w.__fwTouched&&Date.now()-bootAt<12000){try{if(!ss.getItem('jawna.xsync.prefreload')){ss.setItem('jawna.xsync.prefreload','1');w.setTimeout(function(){w.location.reload();},50);}}catch(_){}}
    }
    

    function supportLink(){
      var SK='fawz.support.token.v1',mine=get(SK),ready=get('fawz.support.ready.v1')==='1',it=doc.items['support:token'],ok=/^[A-Za-z0-9_-]{43}$/;
      if((!it||it.del)&&ready&&ok.test(mine||'')){batching=true;try{item('support:token',mine,false);}finally{batching=false;}prefPushed=true;return;}
      if(it&&!it.del&&typeof it.val==='string'&&ok.test(it.val)&&it.val!==mine&&!ready&&get('fawz.support.adopted')!==it.val){
        applying=true;try{ls.setItem(SK,it.val);ls.setItem('fawz.support.ready.v1','1');ls.setItem('fawz.support.adopted',it.val);}catch(_){}finally{applying=false;}
      }
    }
    function prefCapture(k){
      if(get(PREF_SEED)!=='1')return;  
      var raw=get(k);if(prefRead(k)===raw)return;prefPut(k,raw);
    }
    function capture(k,v,initial) {
      if(!running||!enabled()||applying||foreign())return;
      var sig=canonical(v),prevSig=observed[k];if(prevSig===sig)return;observed[k]=sig;
      if(k==='jawna.quran.lastRead'&&v&&/^\d{1,3}:\d{1,3}$/.test(v.key||'')){var last=doc.items['quran:last'];if(!last||!initial&&canonical(last.val)!==canonical(v))item('quran:last',v,false);}
      if(k==='jawna.streak'&&v){each(v.days,function(d,kinds){(kinds||[]).forEach(function(kind){var key='streak:'+kind+'.'+padded(d);if(KEY.test(key)&&!doc.items[key])item(key,true,false);});});if(typeof v.best==='number'&&(!doc.max['streak:best']||v.best>doc.max['streak:best'].n))maximum('streak:best',v.best);}
      if(k==='jawna.adhkar.tasbih.v2'&&v)collection('dhikr',v.items,initial);
      if(k==='jawna.adhkar.wird.v1'&&v)collection('witem',v.items,initial);
      if(k==='jawna.reminders')reminders(v,initial);
      if(k==='jawna-alarms')collection('alarm',Array.isArray(v)?v:[],initial);
      if(ADHAN.indexOf(k)>=0&&v!=null)item('adhan:'+k,v,false);
      if(k==='jawna.pro.state'&&v)pro(v,initial);
      if(k==='jawna.water.v1'&&v){var entries=[];Object.keys(v.days||{}).forEach(function(d){(v.days[d]||[]).forEach(function(e){var r=copy(e);r.day=d;entries.push(r);});});collection('waterentry',entries,true);}
      if((k==='jawna.prayer.log'||k==='jawna.prayer.qada')&&obj(v)){  
        var isQ=k==='jawna.prayer.qada',ns=isQ?'qada:':'prayer:',prev=null;if(prevSig!=null&&!initial){try{prev=JSON.parse(prevSig);}catch(_){prev=null;}}if(!obj(prev))prev=null;
        var norm=function(x){return isQ?(Math.max(0,Math.round(+x)||0)):(/^[0-5]{5}$/.test(String(x))?String(x):null);};
        each(v,function(d,val){var key=ns+(isQ?d:padded(d)),nv=norm(val);if(nv==null||!KEY.test(key))return;var cur=doc.items[key];
          if(initial){if(!cur)item(key,nv,false);return;}
          if(prev?norm(prev[d])!==nv:(!cur||cur.del||cur.val!==nv))item(key,nv,false);});
        if(prev&&!isQ)each(prev,function(d){if(!(d in v)){var key=ns+padded(d),cur=doc.items[key];if(KEY.test(key)&&cur&&!cur.del&&cur.val!=='00000')item(key,'00000',false);}});}
      if((k==='jawna.ayahnotes.v1'||k==='jawna.ayahlists.v1')&&Array.isArray(v)){  
        var ans=k==='jawna.ayahnotes.v1'?'anote':'alist',known=bases[ans]||{},room=bytes(JSON.stringify(doc))<470000;
        collection(ans,room?v:v.filter(function(x){return x&&Object.prototype.hasOwnProperty.call(known,x.id);}),initial);}
      if(prefOk(k))prefCapture(k);  
    }
    function baseRows(rows){var out=Object.create(null);(rows||[]).forEach(function(r){out[r.id]=canonical(r);});return out;}
    function write(k,v) {
      if(k==='jawna-alarms')bases.alarm=baseRows(v);
      if(k==='jawna.ayahnotes.v1'||k==='jawna.ayahlists.v1'){var bns=k==='jawna.ayahnotes.v1'?'anote':'alist';bases[bns]=baseRows(v.filter(function(x){return x&&doc.items[bns+':'+x.id];}));}  
      if(k==='jawna.reminders'){bases.remc=baseRows(v.custom||[]);bases.remconf={};remKeys(v).forEach(function(key){if(v[key])bases.remconf[key]=canonical(v[key]);});  }
      if(k==='jawna.pro.state')PRO.forEach(function(ns){var rows=proRecords(v[ns],ns);if(ns==='habits')rows.forEach(function(h){bases['phdone:'+h.id+'.']=(h.log||[]).slice();delete h.log;});bases['p'+ns]=baseRows(rows);});
      put(BASE,bases);
      var text=canonical(v);observed[k]=text;if(get(k)===text)return false;
      applying=true;try{ls.setItem(k,text);}finally{applying=false;}
      if(w.dispatchEvent&&w.StorageEvent)w.dispatchEvent(new w.StorageEvent('storage',{key:k,newValue:text,storageArea:ls}));
      return true;
    }
    function apply() {
      if(foreign())return;
      var r=read('jawna.reminders',{}), hasRem=false;
      remKeys(r).forEach(function(k){var v=doc.items['rem:'+k];if(v){r[k]=v.del?{on:false}:copy(v.val);hasRem=true;}});  
      if(Object.keys(doc.items).some(function(k){return k.indexOf('rem:c.')===0;})){r.custom=records('remc').slice(0,30);hasRem=true;}
      if(hasRem&&write('jawna.reminders',r)&&w.JawnaReminders&&w.JawnaReminders.changed)w.JawnaReminders.changed();
      if(Object.keys(doc.items).some(function(k){return k.indexOf('alarm:')===0;}))write('jawna-alarms',records('alarm'));
      [['anote','jawna.ayahnotes.v1'],['alist','jawna.ayahlists.v1']].forEach(function(p){if(!Object.keys(doc.items).some(function(k){return k.indexOf(p[0]+':')===0;}))return;  
        var local=read(p[1],[]),synced=records(p[0]),ids=Object.create(null);if(!Array.isArray(local))local=[];synced.forEach(function(x){ids[x.id]=1;});var b=bases[p[0]]||{};
        local.forEach(function(x){if(x&&x.id&&!ids[x.id]&&!doc.items[prefix(p[0])+x.id]&&!Object.prototype.hasOwnProperty.call(b,x.id))synced.push(x);});
        if(write(p[1],synced)&&w.FawzAyahNotes&&w.FawzAyahNotes.changed)w.FawzAyahNotes.changed();});
      ADHAN.forEach(function(k){var v=doc.items['adhan:'+k];if(v&&!v.del)write(k,v.val);});
      var ps=read('jawna.pro.state',null);
      if(ps){var changed=false;PRO.forEach(function(k){var ns='p'+k;if(!Object.keys(doc.items).some(function(id){return id.indexOf(ns+':')===0;}))return;
        var rows=records(ns).map(function(v){var prev=(ps[k]||[]).filter(function(x){return x.id===v.id;})[0]||{};transient.forEach(function(f){if(prev[f]!==undefined)v[f]=prev[f];});if(k==='counters'){v.resets=Math.max(0,total(doc,'presets:'+v.id));v.best=doc.max['pbest:'+v.id]?doc.max['pbest:'+v.id].n:0;}if(k==='habits')v.log=Object.keys(doc.items).filter(function(id){return id.indexOf('phdone:'+v.id+'.')===0&&!doc.items[id].del;}).map(function(id){return id.slice(id.length-10);});return v;});
        if(canonical(rows)!==canonical(ps[k]||[])){ps[k]=rows;changed=true;}
      });if(changed){ps.savedAt=Math.max(Date.now(),(ps.savedAt||0)+1);write('jawna.pro.state',ps);sendEvent('jawna-xsync-pro',ps);}}
      var water=read('jawna.water.v1',null);
      if(water){water.days=water.days||{};var entries=records('waterentry'), dates={};entries.forEach(function(e){dates[e.day]=true;});each(water.days,function(d,rows){if((rows||[]).some(function(e){return !!doc.items['waterentry:'+e.id];}))dates[d]=true;});Object.keys(dates).forEach(function(d){water.days[d]=entries.filter(function(e){return e.day===d;}).map(function(e){delete e.day;return e;});});write('jawna.water.v1',water);}
      var streak=read('jawna.streak',{v:1,days:{},best:0}),streakChanged=false;
      each(doc.items,function(k,v){var m=/^streak:([a-z-]+)\.(\d{4}-\d{2}-\d{2})$/.exec(k);if(m&&!v.del){var a=streak.days[m[2]]||(streak.days[m[2]]=[]);if(a.indexOf(m[1])<0){a.push(m[1]);streakChanged=true;}}});
      if(doc.max['streak:best']&&doc.max['streak:best'].n>streak.best){streak.best=doc.max['streak:best'].n;streakChanged=true;}
      if(streakChanged){write('jawna.streak',streak);if(w.JawnaStreak)sendEvent('jawna-streak',w.JawnaStreak.get());}
      var wird=read('jawna.adhkar.wird.v1',null);
      if(wird){if(Object.keys(doc.items).some(function(k){return k.indexOf('witem:')===0;}))wird.items=records('witem');each(doc.items,function(k,v){var m=/^wcheck:(.+)\.(\d{4}-\d{2}-\d{2})$/.exec(k);if(m&&!v.del){var d=m[2].replace(/-0/g,'-'),bucket=wird.days[d]||(wird.days[d]={p:{}});bucket.p[m[1]]=v.val;}});}
      var ts=read('jawna.adhkar.tasbih.v2',null), ap=read('jawna.adhkar.progress',null);
      each(doc.cnt,function(k){var n=Math.max(0,total(doc,k)),m=/^tasbih:([^:]+):(\d{4}-\d{2}-\d{2})$/.exec(k);
        if(m&&ts){var oldDay=m[2].replace(/-0/g,'-');ts.days=ts.days||{};var bucket=ts.days[oldDay]||(ts.days[oldDay]={}),was=bucket[m[1]]||0;if(n!==was&&oldDay===day().replace(/-0/g,'-')){var it=(ts.items||[]).filter(function(x){return x.id===m[1];})[0],cur=ts.cur&&ts.cur[m[1]];if(it&&cur){var count=Math.max(0,cur.c+n-was);cur.c=it.noLimit?count:count%Math.max(1,it.target);cur.r=(cur.r||0)+(it.noLimit?0:Math.floor(count/Math.max(1,it.target)));}}bucket[m[1]]=n;}
        if(k.indexOf('tasall:')===0&&ts){ts.all=ts.all||{};ts.all[k.slice(7)]=n;}
        var a=/^adhkar:(.+):(\d{4}-\d{2}-\d{2})$/.exec(k);if(a&&ap&&padded(ap.day)===a[2])ap.c[a[1]]=n;
        var wm=/^wird:(.+):(\d{4}-\d{2}-\d{2})$/.exec(k);if(wm&&wird){var wd=wm[2].replace(/-0/g,'-');(wird.days[wd]||(wird.days[wd]={p:{}})).p[wm[1]]=n;}
        if(k==='qpages:'+day())write('jawna.quran.pagesToday',{day:day(),n:n});
      });
      if(wird)write('jawna.adhkar.wird.v1',wird);
      if(ts){if(Object.keys(doc.items).some(function(k){return k.indexOf('dhikr:')===0;}))ts.items=records('dhikr');write('jawna.adhkar.tasbih.v2',ts);}if(ap)write('jawna.adhkar.progress',ap);
      ['prayer','qada'].forEach(function(ns){var lk='jawna.prayer.'+(ns==='qada'?'qada':'log'),marks=read(lk,{}),re=ns==='qada'?/^qada:(fajr|dhuhr|asr|maghrib|isha)$/:/^prayer:(\d{4}-\d{2}-\d{2})$/,changed=false;if(!obj(marks))marks={};  
        each(doc.items,function(key,it){var m=re.exec(key);if(!m)return;var d=m[1];
          if(ns==='qada'){var n=it.del?0:Math.max(0,Math.round(+it.val)||0);if((+marks[d]||0)!==n){marks[d]=n;changed=true;}return;}
          var val=it.del||!/^[0-5]{5}$/.test(String(it.val))?'00000':String(it.val);if(val==='00000'){if(d in marks){delete marks[d];changed=true;}}else if(marks[d]!==val){marks[d]=val;changed=true;}});
        if(changed)write(lk,marks);});
      var position=doc.items['quran:last'];if(position&&!position.del&&position.val&&/^\d{1,3}:\d{1,3}$/.test(position.val.key||'')){write('jawna.quran.lastRead',position.val);write('jawna.quran.surah',Number(position.val.key.split(':')[0]));}
      if(doc.max['khatma:main'])write('jawna.quran.khatma.pos',doc.max['khatma:main'].n);
      prefReconcile(false);  
      sendEvent('jawna-xsync-acks',copy(doc.acks));sendEvent('jawna-xsync-change',null);
    }
    function seed() {
      if(get('jawna.xsync.seeded')==='1')return;
      var ts=read('jawna.adhkar.tasbih.v2',{}),ap=read('jawna.adhkar.progress',{});
      each(ts.days,function(d,vals){each(vals,function(id,n){if(uint(n))seedCount('tasbih:'+id+':'+padded(d),n);});});
      each(ts.all,function(id,n){if(uint(n))seedCount('tasall:'+id,n);});
      each(ap.c,function(id,n){if(uint(n))seedCount('adhkar:'+id+':'+padded(ap.day),n);});
      var water=read('jawna.water.v1',{});each(water.days,function(d,rows){seedCount('water:'+padded(d),(rows||[]).reduce(function(n,e){return n+(uint(e.ml)?e.ml:0);},0));});
      var wird=read('jawna.adhkar.wird.v1',{});each(wird.days,function(d,rec){each(rec.p,function(id,n){var it=(wird.items||[]).filter(function(x){return x.id===id;})[0];if(it&&it.type==='text'&&it.target>1)seedCount('wird:'+id+':'+padded(d),n);else if(n&&!doc.items['wcheck:'+id+'.'+padded(d)])item('wcheck:'+id+'.'+padded(d),n,false);});});
      var ps=read('jawna.pro.state',{});(ps.counters||[]).forEach(function(c){seedCount('presets:'+c.id,c.resets||0);maximum('pbest:'+c.id,c.best||0);});
      put('jawna.xsync.seeded',1);
    }
    function failureAt(e) {
      failures++;failure=e&&e.status===413?'too-big':'offline';
      var wait=Math.min(300000,Math.max(e&&e.status===429?60000:5000,Math.pow(2,failures)*2000));
      try{ss.setItem('jawna.xsync.hold',String(Date.now()+wait));}catch(_){}queue(wait);announce();
    }
    function request(method,body) {
      var options={method:method,credentials:'same-origin',cache:'no-store',headers:{'X-Requested-With': 'FawzApp'}};
      if(body){options.headers['Content-Type']='application/json';options.headers['X-CSRF-Token']=csrf;options.body=JSON.stringify(body);}
      return w.fetch('/api/islam/xsync'+(method==='GET'&&rev>=0?'?rev='+rev:''),options).then(function(r){if(!r.ok){var e=Error('HTTP '+r.status);e.status=r.status;throw e;}return r.json();});
    }
    

    var MK='fawz.sync.activeMember',SK='fawz.sync.restoreMember',ARC='fawz.sync.member.',memberSeen=get(MK);
    

    function foreign(){
      var m=get(MK);if(!memberSeen){memberSeen=m;return false;}  
      return m!==memberSeen;
    }
    function leave(){if(running)stop();try{ss.removeItem('jawna.tasbih.session');}catch(_){}w.location.reload();}
    var PARK=['jawna.reminders','jawna-alarms','jawna.pro.state','jawna.water.v1','jawna.prayer.log','jawna.prayer.qada','jawna.streak','jawna.adhkar.tasbih.v2','jawna.adhkar.wird.v1','jawna.adhkar.progress','jawna.quran.lastRead','jawna.alarm.nativeSrc'];
    function parkKeys(){var out=[];for(var i=0;i<ls.length;i++){var k=ls.key(i);if(!k||k===MK||k===SK||k.indexOf(ARC)===0)continue;
      if(PARK.indexOf(k)>=0||ADHAN.indexOf(k)>=0||k.indexOf('jawna.ayahnotes.')===0||k.indexOf('jawna.ayahlists.')===0||(k.indexOf('jawna.xsync.')===0&&k!=='jawna.xsync.dev'&&k!=='jawna.xsync.hold')||(prefOk(k)&&k!=='jawna.settings'&&k!=='jawna.tabs'))out.push(k);}return out;}
    function member(next){
      if(!/^[a-f0-9]{64}$/.test(next||''))return false;
      var old=get(MK),rec=get(SK);
      if(memberSeen&&old!==memberSeen){leave();return true;}  
      if(!old||(old===next&&!rec)){if(!old)ls.setItem(MK,next);memberSeen=next;return false;}
      if(!rec){var vals={};parkKeys().forEach(function(k){vals[k]=get(k);});var text=JSON.stringify(vals);
        ls.setItem(ARC+old,text);if(get(ARC+old)!==text)throw Error('park');ls.setItem(SK,next);}  
      else next=rec;
      var saved=read(ARC+next,{});stop();applying=true;
      try{parkKeys().forEach(function(k){ls.removeItem(k);});Object.keys(saved).forEach(function(k){if(typeof saved[k]==='string')ls.setItem(k,saved[k]);});
        ls.setItem(MK,next);ls.removeItem(SK);ls.removeItem(ARC+next);}finally{applying=false;}
      leave();return true;
    }
    function sync() {
      clearTimeout(timer);if(!running||!enabled()||busy)return Promise.resolve();
      var hold=0;try{hold=+ss.getItem('jawna.xsync.hold')||0;}catch(_){}
      if(hold>Date.now()){queue(hold-Date.now());return Promise.resolve();}
      if(w.navigator&&w.navigator.onLine===false){failureAt();return Promise.resolve();}
      busy=true;recover();
      return request('GET').then(function(r){
        if(!enabled())return; signed=!!r.signedIn;
        if(!signed){failure='';return;}
        if(member(r.scope))return;
        csrf=r.csrf;rev=r.rev;
        if(r.doc){doc=join(doc,r.doc);put(D,doc);apply();}
        if(get(PREF_SEED)!=='1'){prefReconcile(true);ls.setItem(PREF_SEED,'1');}  
        recover();
        if(!r.doc&&get(P)!=='true')return;
        if(r.doc&&canonical(doc)===canonical(clean(r.doc))){put(P,false);return;}
        var sent=copy(doc),own=canonical(journal);
        if(bytes(JSON.stringify({doc:sent}))>524288){var e=Error('too-big');e.status=413;throw e;}
        return request('PUT',{doc:sent}).then(function(out){
          if(!enabled()||member(out.scope))return;rev=out.rev;doc=join(doc,out.doc);recover();put(D,doc);apply();
          if(canonical(journal)===own){journal=empty();ls.removeItem(J+actor);}
          put(P,canonical(doc)!==canonical(clean(out.doc)));if(get(P)==='true')queue();
        });
      }).then(function(){if(signed&&enabled()){last=Date.now();failures=0;failure='';try{ss.removeItem('jawna.xsync.hold');}catch(_){}}},failureAt).then(function(){busy=false;announce();});
    }
     
    function flushPreload(){
      if(!enabled())return;var keys=[];for(var i=0;i<ls.length;i++){var key=ls.key(i);if(key&&key.indexOf('jawna.xsync.pre.')===0)keys.push(key);}
      if(!keys.length)return;recover();batching=true;
      try{keys.forEach(function(key){var mark='tapq:'+key.slice(16),op=read(key,null);if(!doc.items[mark]&&Array.isArray(op)&&['add','adhkar','tasbih','waterEntry','readPage','item','max'].indexOf(op[0])>=0){api[op[0]].apply(null,op[1]);item(mark,null,true);}});}finally{batching=false;}
      persist(true);keys.forEach(function(key){ls.removeItem(key);});apply();
    }
    function start() {
      if(!enabled()||running)return;running=true;
      dev=get('jawna.xsync.dev');if(!DEV.test(dev||'')){dev=random(w);ls.setItem('jawna.xsync.dev',dev);}api.deviceId=dev;
      actor=dev.slice(0,24)+'.'+random(w).slice(0,10);bases=read(BASE,{});recover();
      ['jawna.reminders','jawna-alarms','jawna.pro.state','jawna.water.v1','jawna.prayer.log','jawna.prayer.qada','jawna.streak','jawna.adhkar.tasbih.v2','jawna.adhkar.wird.v1','jawna.quran.lastRead','jawna.ayahnotes.v1','jawna.ayahlists.v1'].concat(ADHAN).forEach(function(k){var v=read(k,null);if(v)capture(k,v,true);});
      seed();item('dev:'+dev,{seen:Date.now()},false);apply();
      if(w.BroadcastChannel){bc=new w.BroadcastChannel('jawna-xsync');bc.onmessage=function(){if(foreign()){leave();return;}recover();apply();};}
      poll=w.setInterval(function(){if(!w.document||!w.document.hidden)sync();},15000);queue(0);announce();
    }
    function stop(){running=false;clearTimeout(timer);clearInterval(poll);if(bc)bc.close();bc=null;announce();}
    function setEnabled(v) {ls.setItem('jawna.lab.xsync',v?'1':'0');if(v)start();else{stop();sendEvent('jawna-xsync-change',null);announce();}sendEvent('jawna-xsync-toggle',!!v);}
    function waterEntry(e,d,remove) {if(!enabled())return;var key='waterentry:'+e.id;var v=copy(e);v.day=d;item(key,v,remove);add('water:'+padded(d),remove?-e.ml:e.ml);}
    var api={deviceId:dev,enabled:enabled,setEnabled:setEnabled,start:start,sync:sync,status:status,statusText:statusText,item:item,add:add,max:maximum,ack:ack,
      hasAck:function(id){recover();return enabled()&&Object.prototype.hasOwnProperty.call(doc.acks,id);},total:function(k){recover();return total(doc,k);},snapshot:function(){recover();return copy(doc);},
      flushPreload:flushPreload,proLoad:function(s){if(!enabled())return s;capture('jawna.pro.state',s,true);write('jawna.pro.state',s);apply();return read('jawna.pro.state',s);},capture:capture,apply:apply,mergeCounter:mergeCounter,pro:pro,waterEntry:waterEntry,day:day,padded:padded,join:join,clean:clean,empty:empty,
      tasbih:function(id,n,d){  
        var outer=batching,val;batching=true;
        try{val=add('tasbih:'+id+':'+padded(d),n);if(val!==null)add('tasall:'+id,n);}finally{batching=outer;}
        if(val!==null)persist(true);return val;},
      adhkar:function(id,n,d){return add('adhkar:'+id+':'+padded(d),n);},
      readPage:function(p){if(!enabled()||!uint(p))return;var k='qpage:'+p+'.'+day();recover();if(!doc.items[k]){item(k,true,false);add('qpages:'+day(),1);}maximum('khatma:main',p);},
      changed:function(k){capture(k,read(k,null),false);}};
     
    if(w.Storage){var prev=w.Storage.prototype.setItem,remove=w.Storage.prototype.removeItem;
      w.Storage.prototype.setItem=function(k,v){var result=prev.call(this,k,v);if(this===ls&&enabled()&&!applying){if(k==='jawna.lab.xsync'){if(v==='1')start();}else if(k.indexOf('jawna.xsync.')!==0){var value;try{value=JSON.parse(v);}catch(_){value=v;}capture(k,value,false);}}return result;};
      w.Storage.prototype.removeItem=function(k){var result=remove.call(this,k);if(this===ls&&enabled()&&!applying&&k.indexOf('jawna.xsync.')!==0)capture(k,null,false);return result;};
    }
    if(w.addEventListener){w.addEventListener('online',function(){try{ss.removeItem('jawna.xsync.hold');}catch(_){}queue(0);});w.addEventListener('pageshow',function(e){if(e.persisted&&enabled()&&foreign())leave();});w.addEventListener('storage',function(e){if(enabled()&&foreign()){leave();return;}if(e.key==='jawna.lab.xsync'&&!enabled()){stop();return;}if(!enabled())return;if(e.key==='jawna.lab.xsync'){if(enabled())start();else stop();return;}if(e.key===D||e.key&&e.key.indexOf(J)===0){recover();apply();queue();}else if(e.key&&e.key.indexOf('jawna.xsync.')!==0&&!applying)capture(e.key,read(e.key,null),false);});}
    if(w.document)w.document.addEventListener('visibilitychange',function(){if(!w.document.hidden&&enabled()){start();recover();queue(0);}});
    start();flushPreload();return api;
  }
  var pure={join:join,clean:clean,empty:empty,total:total,canonical:canonical,create:create};
  if(typeof module==='object'&&module.exports){module.exports=pure;return;}
  if(!root.JawnaXSync){root.JawnaXSync=create(root);var queued=root.JawnaXSyncQueue||[];queued.forEach(function(op){root.JawnaXSync[op[0]].apply(null,op[1]);});if(queued.length)root.JawnaXSync.apply();root.JawnaXSyncQueue=[];}
})(typeof window!=='undefined'?window:globalThis);
