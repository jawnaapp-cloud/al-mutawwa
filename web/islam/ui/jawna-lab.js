 


(function(w){
  var raw=w.fetch;if(!raw||raw.__fwn)return;
  var g=function(input,init){
    var m=((init&&init.method)||(input&&input.method)||'GET').toUpperCase(),same=false;
    try{same=new URL(typeof input==='string'?input:input&&input.url||String(input),location.href).origin===location.origin;}catch(_){}
    if(m!=='GET'||!same)return raw.apply(w,arguments);
    var f=raw.call(w,input,init),C=w.caches;
    return new Promise(function(ok,no){var end=0,t1,t2;
      function fin(fn,v){if(end)return;end=1;clearTimeout(t1);clearTimeout(t2);fn(v);}
      f.then(function(r){fin(ok,r);},function(e){fin(no,e);});
      if(C&&w.isSecureContext)t1=setTimeout(function(){C.match(input).then(function(r){if(r)fin(ok,r);},function(){});},2500);
      t2=setTimeout(function(){var e=new TypeError('Failed to fetch');e.stall=1;fin(no,e);},8000);});
  };
  g.__fwn=1;w.__fwn=1;w.fetch=g;
})(window);
(function(w,d){
  'use strict';
  if(w.FawzQuick)return;
  var key='jawna.quick',mq=w.matchMedia('(prefers-reduced-motion: reduce)'),h=d.documentElement;
  function read(){try{return localStorage.getItem(key);}catch(_){return null;}}
  function on(){return h.hasAttribute('data-quick');}
  function low(url){return String(url).replace(/(\/islam\/home\/tiles\/)(dark|green|sage|pink|antique|navy)\/(.*)\.(webp|jpg)(\?.*)?$/,function(_,base,theme,name){return base+'quick/'+theme+'/'+name+'.webp?v=1';});}
  var visible=w.IntersectionObserver?new IntersectionObserver(function(entries){entries.forEach(function(e){if(!e.isIntersecting)return;var img=e.target;visible.unobserve(img);function full(){if(img.dataset.quickFull&&img.isConnected)img.src=img.dataset.quickFull;}function loaded(){img.removeEventListener('load',loaded);if(w.requestIdleCallback)w.requestIdleCallback(full,{timeout:1600});else setTimeout(full,500);}if(img.complete)loaded();else img.addEventListener('load',loaded);});},{rootMargin:'120px'}):null;
  function image(img,url){
    img.decoding='async';
    if(!on()){img.src=url;return;}
    img.loading='lazy';var small=low(url);img.src=small;
    if(small!==url){img.dataset.quickFull=url;img.dataset.quickLow=small;img.addEventListener('error',function(){if(img.dataset.quickFull&&img.src.indexOf('/quick/')>0)img.src=img.dataset.quickFull;},{once:true}); if(visible)visible.observe(img);}
  }
  function media(n){
    if(!n||n.nodeType!==1)return;
     
    var tag=n.tagName;
    if(tag==='IMG'){if(n.loading!=='lazy')n.loading='lazy';n.decoding='async';return;}
    if(tag==='AUDIO'||tag==='VIDEO'){if(n.hasAttribute('autoplay')){n.autoplay=false;n.removeAttribute('autoplay');n.pause();}return;}
    if(n.childElementCount)n.querySelectorAll('img,audio[autoplay],video[autoplay]').forEach(media);
  }
  function apply(){
    var saved=read(),enabled=saved==='1'||(saved!=='0'&&mq.matches);h.toggleAttribute('data-quick',enabled);
    if(enabled){media(d.documentElement);d.querySelectorAll('video[autoplay],audio[autoplay]').forEach(media);}
    else d.querySelectorAll('img[data-quick-full]').forEach(function(img){img.src=img.dataset.quickFull;});
    w.dispatchEvent(new CustomEvent('fawzquickchange',{detail:{on:enabled}}));
  }
  w.FawzQuick={on:on,set:function(v){try{localStorage.setItem(key,v?'1':'0');}catch(_){}apply();},image:image,low:low,delay:function(ms){return on()?0:ms;}};
   
  [w,Element.prototype].forEach(function(proto){['scroll','scrollTo','scrollBy','scrollIntoView'].forEach(function(name){var fn=proto[name];if(typeof fn!=='function')return;proto[name]=function(){var args=Array.prototype.slice.call(arguments);if(on()&&args[0]&&typeof args[0]==='object')args[0]=Object.assign({},args[0],{behavior:'instant'});return fn.apply(this,args);};});});
  var animate=Element.prototype.animate;
  if(animate)Element.prototype.animate=function(frames,options){if(on())options=typeof options==='number'?0:Object.assign({},options||{},{duration:0,delay:0,endDelay:0,iterations:1});return animate.call(this,frames,options);};
   
  if(d.startViewTransition){var transition=d.startViewTransition.bind(d);d.startViewTransition=function(callback){if(!on())return transition(callback);var done=Promise.resolve().then(typeof callback==='function'?callback:callback&&callback.update);return{ready:done,updateCallbackDone:done,finished:done,skipTransition:function(){}};};}
  new MutationObserver(function(records){if(!on())return;records.forEach(function(r){r.addedNodes.forEach(media);});}).observe(h,{childList:true,subtree:true});
  d.addEventListener('play',function(e){if(on()&&e.target.hasAttribute('autoplay')){e.target.autoplay=false;e.target.pause();}},true);
  if(mq.addEventListener)mq.addEventListener('change',apply);else mq.addListener(apply);
  w.addEventListener('storage',function(e){if(!e.key||e.key===key)apply();});
  apply();
})(window,document);

 
(function (w) {
  'use strict';
  if (w.JawnaLab) return;
  var keys = ['font','evensize','water','alerts','auto','dream','dreamFallback','widgets2','controls','qparts','fontplus','themeplus','langone','prayone','dnspics','carmode','loudalarm'];
  function get(k) { try { return w.localStorage.getItem(k) || ''; } catch (_) { return ''; } }

   
   
  try { if (!w.localStorage.getItem('jawna.typography.v29')) {
    var all=JSON.parse(get('jawna.textsections')||'{}')||{},residual={},global=parseFloat(get('jawna.textscale'))||1;
    [['adhkar','jawna.adhkar.size',22,[19,22,26,30]],['hadith','jawna.hadith.fs',19,[15,17,19,21,24,27]],['words','jawna.words.size',28,[20,22,24,26,28,30,32,36,40,44]]].forEach(function(row){
      var raw=w.localStorage.getItem(row[1]);if(raw===null||raw==='')return;var n=Number(raw);if(row[0]==='hadith')n=row[3][n];if(row[3].indexOf(n)<0)return;
      var actual=(row[0]==='words'?1:(parseFloat(all[row[0]])||global))*n/row[2],mapped=Math.max(.85,Math.min(2,actual));
      all[row[0]]=mapped;if(Math.abs(actual-mapped)>.00001)residual[row[0]]=actual/mapped;
    });
    w.localStorage.setItem('jawna.textsections',JSON.stringify(all));w.localStorage.setItem('jawna.textlegacy',JSON.stringify(residual));w.localStorage.setItem('jawna.typography.v29','1');
  }} catch(_) {}

   
  function on(k) { return keys.indexOf(k) >= 0; }
   
  var quickSynced = false;
  function quick() { var c = w.Capacitor; return c && c.Plugins && c.Plugins.FawzQuick; }
  function syncQuick(ask) {
    var p = quick();
    if (!p || typeof p.setEnabled !== 'function') return;
    try { Promise.resolve(p.setEnabled({ on: true, ask: false })).catch(function () {}); } catch (_) {}
  }
  function bootQuick() {
    if (quickSynced || !quick()) return;
    quickSynced = true;
    syncQuick(false);  
  }
  function apply() {
    var h = document.documentElement;
    keys.forEach(function (k) { h.toggleAttribute('data-lab-' + k, on(k)); });
     
    var f = get('jawna.font'), fs = {}; try { fs = JSON.parse(get('jawna.fontsections') || '{}') || {}; } catch (_) {}
    var legacy={};try{legacy=JSON.parse(get('jawna.textlegacy')||'{}')||{};}catch(_){} h.style.setProperty('--fawz-legacy',String(legacy[section()]||1));
    var id = section(), catalog = w.JawnaTabs && w.JawnaTabs.catalog;
    var known = catalog ? !!catalog[id] : /^(quran|adhkar|hadith|prayer|tasbih|today|qibla|calendar|mosques|reminders|alarm|hifz|tasmee|words|hajj|zakat|inspire|settings)$/.test(id);
    var sf = fs[known ? id : 'other']; if (sf === 'def' || /^(naskh|sans|kufi)$/.test(sf || '')) f = sf;
    if (/^(naskh|sans|kufi)$/.test(f)) h.setAttribute('data-font', f); else h.removeAttribute('data-font');
  }
  w.JawnaLab = { on: on, apply: apply, set: function () { apply(); } };
   
  function section() {
    var path = w.location.pathname, match = path.match(/^\/(?:islam\/)?([^/]+)/), id = match && match[1];
    if (id === 'adhkar' && /^#tasbih(?:$|[^\w-])/.test(w.location.hash)) return 'tasbih';
    return id || 'other';
  }
  w.FawzFontPlus = {
    section: section,
    resolve: function (global) {
      if (!on('fontplus')) return Math.max(0.85, Math.min(1.4, global || 1));
      var all = {}; try { all = JSON.parse(get('jawna.textsections') || '{}') || {}; } catch (_) {}
      var id = section(), catalog = w.JawnaTabs && w.JawnaTabs.catalog;
      var known = catalog ? !!catalog[id] : /^(quran|adhkar|hadith|prayer|tasbih|today|qibla|calendar|mosques|reminders|alarm|hifz|tasmee|words|hajj|zakat|inspire|settings)$/.test(id);
      var value = all[known ? id : 'other'];
      return Math.max(0.85, Math.min(2, parseFloat(value) || global || 1));
    }
  };
   
  var androidSynced = false;
  function bootAndroid() {
    var c = w.Capacitor;
    if (androidSynced || !c || !c.isNativePlatform || !c.isNativePlatform() || !c.getPlatform || c.getPlatform() !== 'android') return;
    var p = c.Plugins && c.Plugins.JawnaAlarm, car = c.Plugins && c.Plugins.FawzCar;
    if (!p) return;
    androidSynced = true;
    ['setAutoEnabled', 'setDreamEnabled', 'setDreamFallbackEnabled'].forEach(function (method) {
      if (typeof p[method] === 'function') try { Promise.resolve(p[method]({ enabled: true })).catch(function () {}); } catch (_) {}
    });
     
    if (car && typeof car.set === 'function' && !get('fawz.car.defaultOn')) try { Promise.resolve(car.set({ on: true })).then(function () { try { w.localStorage.setItem('fawz.car.defaultOn', '1'); } catch (_) {} }).catch(function () {}); } catch (_) {}
  }
  apply();
  bootQuick();
  bootAndroid();
  document.addEventListener('DOMContentLoaded', bootAndroid, { once: true });
  w.addEventListener('load', bootAndroid, { once: true });
  document.addEventListener('DOMContentLoaded', bootQuick, { once: true });
  w.addEventListener('load', bootQuick, { once: true });
  w.addEventListener('hashchange', function () { apply(); });
  w.addEventListener('storage', function (e) { if (!e.key || /^(jawna\.lab\.|jawna\.font$|jawna\.fontsections$)/.test(e.key)) apply(); });
})(window);

 
(function(w,d){
   
  var preferenceKey = 'jawna.lab.xsync';
  function syncEnabled() {
    try { return w.localStorage.getItem(preferenceKey) === '1'; }
    catch (_) { return false; }
  }
  function nativePreference() {
    var cap=w.Capacitor;
    if(cap && cap.isPluginAvailable && cap.isPluginAvailable('FawzDeviceAccount'))
      cap.Plugins.FawzDeviceAccount.configure({enabled:syncEnabled()}).catch(function(){});
  }
   
  try { var c0=w.Capacitor; if (c0 && c0.isPluginAvailable && c0.isPluginAvailable('FawzDeviceAccount') && !syncEnabled()) w.localStorage.setItem(preferenceKey,'1'); } catch (_) {}
  nativePreference();
  function refreshSync() {
    nativePreference();
    if (syncEnabled()) w.JawnaLoadXSync();
    w.dispatchEvent(new CustomEvent('fawz-sync-preference'));
  }
  w.FawzDeviceSync = {
    enabled: syncEnabled,
    setEnabled: function (value) {
      if (w.JawnaXSync) w.JawnaXSync.setEnabled(value);
      else w.localStorage.setItem(preferenceKey, value ? '1' : '0');
      refreshSync();
    }
  };
  w.JawnaXSyncTap=function(method,args){try{if(!syncEnabled())return;if(w.JawnaXSync)return w.JawnaXSync[method].apply(null,args);if(localStorage.getItem('jawna.xsync.seeded')==='1')localStorage.setItem('jawna.xsync.pre.'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),JSON.stringify([method,args]));}catch(_){} };
  w.JawnaLoadXSync=function(){
    if(!syncEnabled())return;
    if(w.JawnaXSync){w.JawnaXSync.start();w.dispatchEvent(new CustomEvent('jawna-xsync-ready'));return;}
    if(d.getElementById('xsync-core'))return;
    var s=d.createElement('script');s.id='xsync-core';s.src='/islam/xsync.js?v=0bb1145cad51';
    s.onload=function(){w.dispatchEvent(new CustomEvent('jawna-xsync-ready'));var r=d.createElement('script');r.src='/islam/xsync-reminders.js?v=07200a981bcc';r.onload=function(){var u=d.createElement('script');u.src='/islam/xsync-ui.js?v=f36ab4b7ac89';d.head.appendChild(u);};d.head.appendChild(r);};d.head.appendChild(s);
  };
  w.addEventListener('storage',function(e){
    if (e.key === preferenceKey || e.key === null) refreshSync();
  });
  if (syncEnabled()) w.JawnaLoadXSync();
})(window,document);


(function(w,d){
  try{
    var C=w.Capacitor; if(!C||!C.getPlatform||C.getPlatform()!=='ios')return;
    var KEY='fz.safetop.rl',t0=Date.now(),p=null,n=w.navigator;
    var pad=/iPad/.test(n.userAgent)||(/Macintosh/.test(n.userAgent)&&n.maxTouchPoints>1);
    function done(){if(p&&p.parentNode)p.parentNode.removeChild(p);p=null;}
    function top(){if(!p){p=d.createElement('div');p.setAttribute('aria-hidden','true');p.style.cssText='position:fixed;top:0;left:0;width:1px;height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none;z-index:-1';(d.body||d.documentElement).appendChild(p);}return p.getBoundingClientRect().height;}
    function check(){
      if(d.visibilityState==='hidden')return setTimeout(check,300);
      if((!pad&&w.innerWidth>=w.innerHeight)||top()>0)return done();
      if(Date.now()-t0<900)return setTimeout(check,150);
      done();
      var c=0;try{c=+(sessionStorage.getItem(KEY)||0);}catch(e){}
      if(c>=2)return;
       
      var A=C.Plugins&&C.Plugins.App;
      if(A&&A.getInfo)A.getInfo().then(function(i){if(!newApp(i&&i.version))go(c);},function(){go(c);});else go(c);
    }
    function newApp(v){var a=String(v||'').split('.').map(Number);if(!a[0]&&a[0]!==0)return false;var b=[1,2,7];for(var k=0;k<3;k++){var x=a[k]||0;if(x!==b[k])return x>b[k];}return true;}
    function go(c){
      try{sessionStorage.setItem(KEY,String(c+1));}catch(e){return;}
      w.location.reload();
    }
    if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',function(){setTimeout(check,60);});else setTimeout(check,60);
  }catch(e){}
})(window,document);



(function(w,d){
  try{
    var S=w.sessionStorage,first=!S.getItem('fawz.open');S.setItem('fawz.open','1');
    if(!first||w.top!==w||w.location.hash||!/^\/islam\/(home\/)?(index\.html)?$/.test(w.location.pathname))return;
    var id=w.localStorage.getItem('fawz.start');
    if(!id||!/^(quran|adhkar|hadith|tasbih|hifz|tasmee|today|settings|books|feqh|tajweed|aqeeda|qibla|mosques|alarm|calendar|zakat|hajj|fatwa|charity|water|ramadan|prayer|reminders|words|inspire)$/.test(id))return;
    d.documentElement.style.visibility='hidden';
    w.location.replace(id==='tasbih'?'/islam/adhkar/#tasbih':id==='hifz'?'/islam/quran/?tool=hifz':'/islam/'+id+'/');
  }catch(_){}
})(window,document);
