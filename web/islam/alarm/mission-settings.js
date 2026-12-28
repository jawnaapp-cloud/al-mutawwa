 
(function(){
  'use strict';
  var d=document, P=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.JawnaAlarm;
  function en(){return /^en/i.test(d.documentElement.lang)||window.JawnaSettings&&JawnaSettings.lang()==='en';}
  function L(a,b){return en()?b:a;}
  function $(id){return d.getElementById(id);}
  var active;try{active=localStorage.getItem('fawz.alarm.tab');}catch(_){}
  function tab(value){
    value=value==='reminders'?'reminders':'alarms';
    ['alarms','reminders'].forEach(function(k){$(k+'-panel').hidden=value!==k;$(k+'-tab').setAttribute('aria-selected',String(value===k));$(k+'-tab').tabIndex=value===k?0:-1;});
    $('add-top').hidden=value!=='alarms';
    if(window.FawzAudioFocus)FawzAudioFocus.stop();
    try{localStorage.setItem('fawz.alarm.tab',value);}catch(_){}
  }
  window.FawzAlarmTab=tab;
  ['alarms','reminders'].forEach(function(k){$(k+'-tab').addEventListener('click',function(){tab(k);});$(k+'-tab').addEventListener('keydown',function(e){if(e.key==='ArrowLeft'||e.key==='ArrowRight'){var n=k==='alarms'?'reminders':'alarms';tab(n);$(n+'-tab').focus();}});});
  $('alarms-tab').textContent=L('المنبهات','Alarms');$('reminders-tab').textContent=L('التذكيرات','Reminders');
  tab(new URLSearchParams(location.search).has('ring')?'alarms':active);
  var warning=$('alarm-access-warning');
  function status(){
    if(!P||!P.loudStatus)return;
    Promise.resolve().then(function(){return P.loudStatus();}).then(function(r){
      warning.hidden=!!r.authorized&&!r.error;
      warning.textContent=r.error?L('تعذّرت جدولة المنبه: ','Alarm scheduling failed: ')+r.error:r.authorization==='denied'?L('إذن المنبهات مرفوض. افتح إعدادات iPhone ← المطوع ← المنبهات واسمح به.','Alarms permission is denied. Open iPhone Settings → Al Mutawwa → Alarms and allow it.'):L('اسمح بإذن «المنبهات» ليعمل منبه المهمة مع قفل الهاتف.','Allow Alarms permission so mission alarms can ring with the phone locked.');
      if(!r.authorized){var b=d.createElement('button');b.type='button';b.className='j-btn';b.textContent=L('السماح بالمنبهات','Allow alarms');b.onclick=function(){
        Promise.resolve().then(function(){return r.authorization==='denied'?P.openAppSettings({alarms:true}):P.loudAccess();}).then(function(res){
          if(res===false||res&&(res.error||res.ok===false||res.opened===false||res.authorized===false))throw Error('access');
          status();
        }).catch(function(){if(window.JawnaUI)JawnaUI.toast(L('تعذّر تغيير الإعداد','Could not change setting'),{icon:'info'});});
      };warning.appendChild(b);}
    }).catch(function(){});
  }
  window.FawzAlarmPreparing=function(){warning.hidden=false;warning.textContent=L("جارٍ حفظ صوت المنبه وتجهيزه… انتظر التأكيد قبل إغلاق التطبيق.","Preparing the alarm sound… wait for confirmation before closing the app.");};
  window.FawzAlarmScheduleResult=function(r){
    if(r.error||(r.soundWarnings&&r.soundWarnings.length)){
      warning.hidden=false;warning.textContent=r.error?L('تعذّرت جدولة المنبه: ','Alarm scheduling failed: ')+r.error:L('تعذّر تجهيز الصوت المختار. سيستخدم المنبه تلاوة محفوظة. أعد حفظه بعد الاتصال.','The selected sound could not be prepared. The alarm will use the bundled recitation. Save again when connected.');
    }else { warning.hidden=true; status(); }
  };
  status();window.addEventListener('focus',status);
  var kinds=[['morning','أذكار الصباح','Morning adhkar'],['evening','أذكار المساء','Evening adhkar'],['quran','الورد','Daily Quran portion'],['kahf','الكهف','Al-Kahf on Friday'],['hifz','الحفظ','Memorization'],['prayer','قبل الصلاة','Before prayer'],['monthu','صيام الاثنين والخميس','Fast Mon & Thu'],['white','الأيام البيض','White days fasting'],['salawat','الصلاة على النبي ﷺ','Salawat'],['water','الماء','Water'],['group','المجموعات','Groups'],['custom','تذكيرات أخرى','Other reminders']];
  var tones=[['note','تنبيه لطيف','Gentle chime'],['drop','نقرتان هادئتان','Two soft pulses'],['pulse','تنبيه قصير','Short pulse']];
  function read(){try{return JSON.parse(localStorage.getItem('fawz.reminder.sounds'))||{};}catch(_){return {};}}
  var CSS='#reminder-sounds .rs-list .j-row{gap:10px;flex-wrap:nowrap;min-height:58px}#reminder-sounds .rs-list .j-row__body{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:2px}#reminder-sounds .rs-list select{max-width:100%;field-sizing:content;font:inherit;font-size:15px;font-weight:600;color:var(--j-tint,#5fd08f);background:transparent no-repeat right center/11px url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 12 12\' fill=\'none\' stroke=\'%238e8e93\' stroke-width=\'1.6\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M3 4.5 6 2l3 2.5M3 7.5 6 10l3-2.5\'/%3E%3C/svg%3E");border:0;border-radius:0;-webkit-appearance:none;appearance:none;padding:2px 17px 2px 0;margin:0;cursor:pointer}[dir=rtl] #reminder-sounds .rs-list select{background-position:left center;padding:2px 0 2px 17px}#reminder-sounds .rs-list select option{color:initial;background:initial}#reminder-sounds .rs-play{flex:none;width:38px;height:38px;border-radius:50%;background:var(--j-fill-3,rgba(127,127,127,.18));color:var(--j-tint,#5fd08f);display:inline-flex;align-items:center;justify-content:center}';
  var box=$('reminder-sounds'),h=d.createElement('h2');h.className='j-section-header';h.textContent=L('صوت التذكير','Reminder sound');box.appendChild(h);
  var list=d.createElement('ul');list.className='j-list rs-list';box.appendChild(list);
   
  var PLAY='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',STOP='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/></svg>';
  if(!d.getElementById('rs-css')){var cs=d.createElement('style');cs.id='rs-css';cs.textContent=CSS;d.head.appendChild(cs);}
  kinds.forEach(function(k){
    var li=d.createElement('li'),row=d.createElement('div');row.className='j-row';li.appendChild(row);list.appendChild(li);
    var body=d.createElement('span');body.className='j-row__body';row.appendChild(body);
    var title=d.createElement('b');title.className='j-row__title';title.textContent=L(k[1],k[2]);body.appendChild(title);
    var sub=d.createElement('span');sub.className='j-row__sub';sub.hidden=true;body.appendChild(sub);
    var select=d.createElement('select');select.setAttribute('aria-label',L('صوت التذكير: ','Reminder sound: ')+L(k[1],k[2]));body.appendChild(select);
    tones.forEach(function(t){var op=d.createElement('option');op.value=t[0];op.textContent=L(t[1],t[2]);select.appendChild(op);});
    select.value=read()[k[0]]||'note';
    function label(){var t=tones.filter(function(x){return x[0]===select.value;})[0]||tones[0];sub.textContent=L('الصوت: ','Sound: ')+L(t[1],t[2]);}label();
    select.onchange=function(){if(window.FawzAudioFocus)FawzAudioFocus.stop();var s=read();s[k[0]]=select.value;try { localStorage.setItem('fawz.reminder.sounds',JSON.stringify(s)); }
      catch (_) {
        select.value=read()[k[0]]||'note';
        if(window.JawnaUI) JawnaUI.toast(L('لم يُحفظ التغيير','The change was not saved.'),{icon:'info'});
        return;
      }
      label();if(window.JawnaReminders)JawnaReminders.changed(true);
    };
    var preview=d.createElement('button');preview.className='j-icon-btn rs-play';preview.type='button';preview.innerHTML=PLAY;preview.setAttribute('aria-label',L('استماع','Preview')+' · '+L(k[1],k[2]));preview.setAttribute('aria-pressed','false');row.appendChild(preview);
    var audio=null;
    function stop(){if(audio){audio.pause();audio.removeAttribute('src');audio=null;}preview.innerHTML=PLAY;preview.setAttribute('aria-pressed','false');}
    preview.onclick=function(){if(audio){stop();return;}var a=audio=new Audio('/islam/alarm/audio/reminder-'+select.value+'.mp3');if(window.FawzAudioFocus)FawzAudioFocus.acquire(a,stop);a.onplaying=function(){preview.innerHTML=STOP;preview.setAttribute('aria-pressed','true');};a.onended=stop;a.onerror=stop;a.play().catch(stop);};
  });
})();
