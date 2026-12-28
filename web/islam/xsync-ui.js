 
(function(w,d){
  'use strict';
  var X=w.JawnaXSync,H=w.JawnaXSyncReminders;
  function en(){return w.JawnaSettings&&JawnaSettings.lang?JawnaSettings.lang()==='en':d.documentElement.lang==='en';}
  function T(ar,eng){return en()?eng:ar;}
  function el(tag,cls,text){var n=d.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
  function status(node){if(!node||!X)return;node.hidden=!X.enabled();node.textContent=X.statusText(!en());}
  function qmode(){return /\/quran\//.test(w.location.pathname);}
  function field(label,input){var row=el('label',qmode()?'ig-row':'j-row');row.appendChild(el('span',qmode()?'ig-label':'j-row__body',label));input.classList.add(qmode()?'ig-val':'j-input');if(qmode())input.style.cssText='min-width:0;max-width:55%;margin-inline-start:auto;font:inherit;color:inherit;background:transparent;border:0;padding:8px';input.setAttribute('aria-label',label);row.appendChild(input);return row;}
  function button(label,fn,cls){var b=el('button',qmode()?'text-btn':(cls||'j-btn j-btn--ghost'),label);b.type='button';b.onclick=function(e){e.stopPropagation();fn(e);};return b;}
  function option(select,value,label){var o=el('option','',label);o.value=value;select.appendChild(o);}
  function toast(text){if(w.JawnaUI)JawnaUI.toast(text,{icon:'bell'});}
  function changed(){var r=w.JawnaReminders;if(r)r.changed();w.dispatchEvent(new CustomEvent('jawna-xsync-change'));}
  function store(rem){
    var R=w.JawnaReminders;if(!R||!X.enabled())return false;
    var cfg=R.load(),rows=cfg.custom||[],i=rows.map(function(x){return x.id;}).indexOf(rem.id);
    if(i<0&&rows.length>=30){toast(T('الحد ٣٠ تذكيرًا','The limit is 30 reminders'));return false;}
    if(i<0)rows.push(rem);else rows[i]=rem;cfg.custom=rows;R.save(cfg);H.prefetch(rem.target);changed();
    if(w.Notification&&Notification.permission==='default')Notification.requestPermission().then(changed);
    toast(T('حُفظ التذكير — أفضل جهد','Reminder saved — best effort'));return true;
  }
   
  function targetEditor(rem){
    var box=el('div'),kind=el('select'),inputs=el('div'),existing=rem.target||{};
    [['','بدون رابط','No page'],['quran','القرآن','Quran'],['adhkar','الأذكار','Adhkar'],['hadith','الحديث','Hadith'],['pro','مهمة برو','Pro task'],['jawna','رابط جوّنا','Jawna link']].forEach(function(o){option(kind,o[0],T(o[1],o[2]));});kind.value=existing.type||'';
    box.appendChild(field(T('افتح عند الضغط','Open on tap'),kind));box.appendChild(inputs);
    function draw(){inputs.textContent='';var type=kind.value,values={},fields=[];
      if(type==='quran')fields=[['s',T('السورة','Surah'),'number',existing.s||67],['a',T('الآية','Ayah'),'number',existing.a||1]];
      if(type==='hadith'||type==='pro')fields=[['id',T('المعرّف','ID'),'text',existing.id||'']];
      if(type==='jawna')fields=[['path',T('رابط في جوّنا','Jawna page path'),'text',existing.path||'/islam/today/']];
      if(type==='adhkar'){var k=el('select');['morning','evening','sleep'].forEach(function(v,i){option(k,v,[T('الصباح','Morning'),T('المساء','Evening'),T('النوم','Sleep')][i]);});k.value=existing.kind||'morning';values.kind=k;inputs.appendChild(field(T('الأذكار','Adhkar'),k));}
      fields.forEach(function(f){var n=el('input');n.type=f[2];n.value=f[3];if(f[2]==='number'){n.min='1';n.max=f[0]==='s'?'114':'286';}values[f[0]]=n;inputs.appendChild(field(f[1],n));});
      function update(){var t={type:type};Object.keys(values).forEach(function(k){t[k]=values[k].type==='number'?Number(values[k].value):values[k].value;});rem.target=type?t:null;box.dataset.valid=String(!type||!!H.target(t,w.location.origin));}
      Object.keys(values).forEach(function(k){values[k].addEventListener('input',update);values[k].addEventListener('change',update);});update();
    }
    kind.onchange=function(){existing={};draw();};draw();return box;
  }
  function sheet(target,title){
    var UI=w.JawnaUI||(w.FawzReader&&{sheet:w.FawzReader.reminderSheet});if(!X.enabled()||!UI)return;if(!w.JawnaReminders){if(H.ready)H.ready.then(function(ok){if(ok)sheet(target,title);});return;}
    var rem={id:'xs'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),on:true,title:title||T('تذكير','Reminder'),body:'',mode:'time',time:'20:00',prayer:'isha',offset:30,days:[],target:target};
    var body=el('div','r-opts'),ti=el('input'),mode=el('select'),time=el('input'),offset=el('input'),days=el('div',qmode()?'seg3':'j-chips'),sh;if(qmode())[ti,mode,time,offset].forEach(function(x){x.style.fontFamily='var(--j-font,-apple-system,BlinkMacSystemFont,system-ui,"Segoe UI","Noto Naskh Arabic",sans-serif)';});  
    ti.value=rem.title;ti.maxLength=60;ti.required=true;body.appendChild(field(T('العنوان','Title'),ti));
    option(mode,'time',T('وقت محدد','Fixed time'));
    ['fajr','sunrise','dhuhr','asr','maghrib','isha'].forEach(function(p,i){option(mode,p,[T('الفجر','Fajr'),T('الشروق','Sunrise'),T('الظهر','Dhuhr'),T('العصر','Asr'),T('المغرب','Maghrib'),T('العشاء','Isha')][i]);});
    mode.id='xsync-time-mode';body.appendChild(field(T('الوقت','Time'),mode));
    time.type='time';time.required=true;time.value='20:00';var timeRow=field(T('الساعة','Clock time'),time);body.appendChild(timeRow);
    offset.type='number';offset.min='-120';offset.max='180';offset.value='30';var offRow=field(T('بعدها بالدقائق (السالب: قبلها)','Minutes after (negative: before)'),offset);offRow.hidden=true;body.appendChild(offRow);
    mode.onchange=function(){timeRow.hidden=mode.value!=='time';offRow.hidden=mode.value==='time';};
    [T('الأحد','Sun'),T('الاثنين','Mon'),T('الثلاثاء','Tue'),T('الأربعاء','Wed'),T('الخميس','Thu'),T('الجمعة','Fri'),T('السبت','Sat')].forEach(function(label,i){var b=button(label,function(){var at=rem.days.indexOf(i);if(at>=0)rem.days.splice(at,1);else rem.days.push(i);b.setAttribute('aria-pressed',String(at<0));b.setAttribute('aria-checked',String(at<0));},'j-chip');b.setAttribute('aria-pressed','false');days.appendChild(b);});
    body.appendChild(el('p','j-section-footer',T('الأيام — بدون اختيار يعني يوميًا','Days — no selection means every day')));body.appendChild(days);
    if(!target)body.appendChild(targetEditor(rem));
    body.appendChild(el('p','j-section-footer',T('أفضل جهد. تذكيرات الويب والغفوة تحتاج صفحة مفتوحة.','Best effort. Web reminders and snooze need an open page.')));
    var save=button(T('حفظ التذكير','Save reminder'),function(){
      if(!ti.value.trim()||mode.value==='time'&&!time.checkValidity()||!offset.checkValidity()){ti.reportValidity();return;}
      if(rem.target&&!H.target(rem.target,w.location.origin)){toast(T('تحقق من الصفحة المستهدفة','Check the target page'));return;}
      rem.title=ti.value.trim();rem.mode=mode.value==='time'?'time':'prayer';rem.prayer=mode.value==='time'?'isha':mode.value;rem.time=time.value;rem.offset=Number(offset.value);
      if(store(rem))sh.close();
    },'j-btn j-btn--primary j-btn--block');save.id='xsync-save-reminder';body.appendChild(save);
    sh=UI.sheet({title:T('ذكّرني','Remind me'),body:body,detents:['large']});
  }
  function preset(kind){
    var R=w.JawnaReminders;if(!X.enabled())return;if(!R){if(H.ready)H.ready.then(function(ok){if(ok)preset(kind);});return;}var cfg=R.load();
    if(['kahf','morning','evening'].indexOf(kind)>=0){cfg[kind].on=true;R.save(cfg);if(kind==='kahf')H.prefetch({type:'quran',s:18,a:1});changed();toast(T('فُعّل التذكير','Reminder enabled'));return;}
    var mulk=kind==='mulk';store({id:mulk?'xsmulk':'xsduha',on:true,title:mulk?T('قراءة سورة الملك','Read Al-Mulk'):T('صلاة الضحى','Duha prayer'),body:'',mode:'prayer',prayer:mulk?'isha':'sunrise',offset:mulk?30:20,time:'20:00',days:[],target:mulk?{type:'quran',s:67,a:1}:{type:'jawna',path:'/islam/today/'}});
  }
  function controls(){
    if(!X.enabled())return;
    if(/\/quran\//.test(w.location.pathname))d.querySelectorAll('#reader .sframe[data-s],#reader .mh[data-s]').forEach(function(head){
      if(head.nextElementSibling&&head.nextElementSibling.hasAttribute('data-xsync-bell'))return;
      var s=Number(head.getAttribute('data-s'));if(!s)return;
      var b=button('♧',function(){var nm=(w.FawzReader&&FawzReader.surahName&&FawzReader.surahName(s))||(w.JawnaQuranMeta&&JawnaQuranMeta.names&&JawnaQuranMeta.names[s-1])||'';   sheet({type:'quran',s:s,a:1},nm?T('قراءة سورة '+nm,'Read Surah '+s+' · '+nm):T('قراءة السورة','Read surah')+' '+s);},'j-btn j-btn--ghost j-btn--sm');
      b.textContent='🔔 '+T('ذكّرني','Remind me');b.setAttribute('data-xsync-bell','');b.setAttribute('aria-label',T('ذكّرني بهذه السورة','Remind me about this surah'));head.parentNode.insertBefore(b,head.nextSibling);
    });
    if(/\/adhkar\//.test(w.location.pathname)&&!d.getElementById('xsync-adhkar-bell')){
      var host=d.querySelector('#nav .j-nav__trail');if(host){var bell=button('🔔 '+T('ذكّرني','Remind me'),function(){var m=/^#cat-(morning|evening|sleep)$/.exec(w.location.hash),t=m?{type:'adhkar',kind:m[1]}:{type:'jawna',path:w.location.pathname+w.location.hash};sheet(t,(d.getElementById('banner-title')||{}).textContent);},'j-icon-btn');bell.setAttribute('aria-label',T('ذكّرني','Remind me'));bell.textContent='🔔';bell.id='xsync-adhkar-bell';host.appendChild(bell);}
    }
    if(/\/reminders\//.test(w.location.pathname)&&!d.getElementById('xsync-presets')){
      var host=d.getElementById('custom');if(host){var box=el('section','j-section');box.id='xsync-presets';box.appendChild(el('h2','j-section-header',T('تذكيرات سريعة','Quick reminders')));var list=el('div','j-chips');
        [['mulk','الملك كل ليلة','Al-Mulk nightly'],['kahf','الكهف الجمعة','Al-Kahf Friday'],['morning','أذكار الصباح','Morning adhkar'],['evening','أذكار المساء','Evening adhkar'],['duha','الضحى','Duha']].forEach(function(p){var b=button(T(p[1],p[2]),function(){preset(p[0]);},'j-chip');b.id='xsync-preset-'+p[0];list.appendChild(b);});
        box.appendChild(list);box.appendChild(el('p','j-section-footer',T('مزامنة الإلغاء والغفوة: أفضل جهد','Skip and snooze sync: best effort')));host.parentNode.insertBefore(box,host);
      }
    }
    var C=w.Capacitor,P=C&&C.Plugins&&C.Plugins.JawnaAlarm;
    if(C&&C.getPlatform&&C.getPlatform()==='android'&&P&&P.openPermission&&localStorage.getItem('jawna.xsync.batteryTip')!=='1'&&!d.getElementById('xsync-battery-tip')){
      var host=d.getElementById('xsync-presets')||d.getElementById('labs-sec');if(host){var tip=button(T('اسمح بالتنبيهات مع توفير البطارية — الإعدادات','Allow alerts during battery saver — settings'),function(){P.openPermission({which:'battery'}).catch(function(){});localStorage.setItem('jawna.xsync.batteryTip','1');tip.remove();},'j-row');tip.id='xsync-battery-tip';host.appendChild(tip);}
    }
  }
  var soon;
  function draw(){clearTimeout(soon);soon=setTimeout(controls,80);}
  function accountLink(){
    var row=d.getElementById('sync-devices-row'), cap=w.Capacitor, item=d.getElementById('fawz-sync-account');
    if(!row || !cap || !cap.isPluginAvailable || !cap.isPluginAvailable('FawzDeviceAccount'))return;
    if(!X.enabled() || X.status().signedIn!==false){if(item)item.remove();return;}
    if(item)return;
    item=el('li'); item.id='fawz-sync-account';
    var link=button(T('تسجيل الدخول إلى جوّنا','Sign in to Jawna'),function(){
      link.disabled=true;
      cap.Plugins.FawzDeviceAccount.signIn({english:en()}).then(function(){return X.sync();}).catch(function(){
        toast(T('تعذر فتح تسجيل الدخول','Could not open sign-in'));
      }).then(function(){link.disabled=false;});
    },'j-row');
    item.appendChild(link);row.after(item);
  }
  w.addEventListener('jawna-xsync-status',accountLink);
  w.addEventListener('fawz-sync-preference',accountLink);
  function boot(){accountLink();controls();if(w.MutationObserver)new MutationObserver(function(rs){if(rs.some(function(r){return Array.prototype.some.call(r.addedNodes,function(n){return n.nodeType===1&&!n.hasAttribute('data-xsync-bell');});}))draw();}).observe(d.body,{childList:true,subtree:true});}
  w.addEventListener('hashchange',draw);w.addEventListener('load',draw);
  w.addEventListener('jawna-xsync-toggle',function(){if(!X.enabled())d.querySelectorAll('[data-xsync-bell],#xsync-adhkar-bell,#xsync-presets,#xsync-battery-tip').forEach(function(n){n.remove();});else draw();});
  w.JawnaXSyncUI={status:status,sheet:sheet,preset:preset,targetEditor:targetEditor};
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot);else boot();
  w.dispatchEvent(new CustomEvent('jawna-xsync-status'));
})(window,document);
