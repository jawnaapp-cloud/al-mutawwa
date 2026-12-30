(function () {
  'use strict';
  if (!window.JawnaLab || !JawnaLab.on('water')) return;
  var KEY = 'jawna.water.v1', S = window.JawnaSettings, R = window.JawnaReminders;
  var prayers = ['fajr','dhuhr','asr','maghrib','isha'], ar = ['الفجر','الظهر','العصر','المغرب','العشاء'], en = ['Fajr','Dhuhr','Asr','Maghrib','Isha'];
  var $ = function (id) { return document.getElementById(id); }, state, day, midnight;
  function T(a, b) {
    if (!S || S.lang() === 'ar') return a;
    if (S.lang() === 'en') return b; var o = S.t({ 'حُذف': 'تم الحذف', 'حُفظ': 'تم الحفظ' }[a] || a); return o && o !== a ? o : b;  
  }
  try { document.title = T('الماء · المطوع', 'Water · Al Mutawwa'); } catch (e) {}  
  function num(n) { var v = Number(n); n = isFinite(v) && Math.abs(v) >= 1000 ? v.toLocaleString((function () { try { var lg = S && S.lang && S.lang(); return lg && lg !== 'ar' && lg !== 'en' ? lg : 'en-US'; } catch (e) { return 'en-US'; } })())   : String(n); return S && S.digits ? S.digits(n) : n; }  
  function key(d) { return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); }
  function read() { try { state = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (_) { state = {}; } if (!state || typeof state !== 'object' || Array.isArray(state)) state = {}; if (!state.days || typeof state.days !== 'object' || Array.isArray(state.days)) state.days = {}; if (!state.slots || typeof state.slots !== 'object' || Array.isArray(state.slots)) state.slots = {}; }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (_) { $('status').textContent = T('تعذر الحفظ، التخزين ممتلئ أو غير متاح','Could not save: storage is full or unavailable'); return false; } }
  function roll() {
    day = key(new Date()); var cutoff = new Date(); cutoff.setDate(cutoff.getDate()-29); var oldest = key(cutoff);
    Object.keys(state.days).forEach(function (k) { if (k < oldest || k > day) delete state.days[k]; });
    if (!Array.isArray(state.days[day])) state.days[day] = [];
    clearTimeout(midnight); var next = new Date(); next.setHours(24,0,0,30); midnight = setTimeout(function(){read();render();}, Math.max(1,+next-Date.now()));
  }
  function goal() { return (Number(state.manual) || (Number(state.weight) ? Math.round(Number(state.weight)*33/50)*50 : 2000)) + (state.summer ? 500 : 0); }  
  function total(k) { if(window.JawnaXSync&&JawnaXSync.enabled())return Math.max(0,JawnaXSync.total('water:'+k));   return (state.days[k] || []).reduce(function (n,e) { return n + (Number(e.ml) || 0); },0); }
  function add(ml, slot) { roll(); var entry={id:Date.now().toString(36)+Math.random().toString(36).slice(2),ml:ml,slot:slot || '',at:Date.now()}; state.days[day].push(entry);
    if (!persist()) { state.days[day].pop(); return false; }
    if(window.JawnaXSyncTap)JawnaXSyncTap('waterEntry',[entry,day,false]);
    render(); return true;
  }
   
  function removeEntry(e){var removedDay=day;read();var list=state.days[removedDay]||[],i=list.findIndex(function(x){return x.id===e.id;});if(i<0)return;list.splice(i,1);
    if (!persist()) { list.splice(i,0,e); return; }
    if(window.JawnaXSyncTap)JawnaXSyncTap('waterEntry',[e,removedDay,true]);
    render();var U=window.JawnaUI;if(U&&U.toast)U.toast(T('حُذف','Removed')+' '+num(e.ml)+' '+T('مل','ml'),{icon:'trash',action:{label:T('تراجع','Undo'),fn:function(){read();var l=state.days[removedDay];if(!l||l.some(function(x){return x.id===e.id;}))return;l.splice(Math.min(i,l.length),0,e);
      if (!persist()) { l.splice(l.indexOf(e),1); return; }
      if(window.JawnaXSyncTap)JawnaXSyncTap('waterEntry',[e,removedDay,false]);
      render();}}});}
  function render() {
    if (!JawnaLab.on('water')) { location.replace('/islam/home/'); return; }
    roll(); persist();
    document.querySelectorAll('[data-ar]').forEach(function (n) { n.textContent = T(n.dataset.ar,n.dataset.en); });
    $('water').hidden = false; $('total').textContent = num(total(day)); $('goal-text').textContent = total(day)>=goal()?'✓ '+T('بلغت هدفك','Goal reached'):(!S||S.lang()==='ar'?'من '+num(goal())+' مل':'/ '+num(goal())+' '+T('مل','ml'));   $('goal-text').classList.toggle('w-hit',total(day)>=goal());  
    $('ring').style.setProperty('--progress',Math.min(100,total(day)/goal()*100)+'%'); $('ring').setAttribute('aria-label',num(total(day))+' / '+num(goal())+' '+T('مل','ml'));
    $('cups').replaceChildren(); prayers.forEach(function (p,i) {
      var entry = state.days[day].find(function(e) {return e.slot===p;}); var b=document.createElement('button'); b.type='button'; b.setAttribute('aria-pressed',String(!!entry));
      var drop=document.createElement('b');drop.textContent=entry?'✓':'💧'; b.append(drop,document.createTextNode(T(ar[i],en[i])));
      b.onclick=function(){if(entry)removeEntry(entry);else add(250,p);};$('cups').appendChild(b);
    });
    $('entries').replaceChildren(); state.days[day].slice().reverse().forEach(function(e){var li=document.createElement('li'), b=document.createElement('button');var si=prayers.indexOf(e.slot);li.appendChild(document.createTextNode(num(e.ml)+' '+T('مل','ml')+' · '+new Date(e.at).toLocaleTimeString(S ? S.lang() : document.documentElement.lang,{hour:'numeric',minute:'2-digit',numberingSystem:'latn'})+(si>=0?' · '+T(ar[si],en[si]):''))); b.className='w-del';b.textContent='✕';b.setAttribute('aria-label',T('حذف','Remove')); b.onclick=function(){removeEntry(e);};li.appendChild(b);$('entries').appendChild(li);});
     
    var empty=!state.days[day].length;$('entries').parentNode.hidden=empty;
    var cap=$('ring').parentNode.querySelector('p[data-ar]'),tt=total(day),gg=goal(),lg=S?S.lang():'ar';if(cap&&tt>0&&tt<gg)cap.textContent=lg==='ar'?'يتبقى '+num(gg-tt)+' مل':T('يتبقى {n} مل','{n} ml to go').replace('{n}',num(gg-tt));  
    $('week').replaceChildren();for(var i=6;i>=0;i--){var d=new Date();d.setDate(d.getDate()-i);var value=total(key(d)), col=document.createElement('div'),bar=document.createElement('i');col.appendChild(document.createTextNode(value?num(value):'\u00a0')); bar.style.height='95px';bar.style.setProperty('--p',Math.min(100,value/goal()*100)+'%'); col.append(bar,document.createTextNode(i===0?T('اليوم','Today'):S&&S.lang()==='en'?d.toLocaleDateString('en-US',{weekday:'short'}):(!S||S.lang()==='ar')?['أحد','اثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'][d.getDay()]:d.toLocaleDateString(S.lang(),{weekday:'short'}))); (function(col,d,value){var lab=(i===0?T('اليوم','Today')+' · ':'')+d.toLocaleDateString(S&&S.lang?S.lang():'ar',{weekday:'long',day:'numeric',month:'long',numberingSystem:'latn'})+' · '+num(value)+' '+T('مل','ml');col.title=lab;col.setAttribute('role','img');col.setAttribute('aria-label',lab);col.style.cursor='pointer';col.onclick=function(){var U=window.JawnaUI;if(U&&U.toast)U.toast(lab,{icon:'calendar'});};})(col,new Date(d),value); $('week').appendChild(col);}
    document.querySelectorAll('[data-add]').forEach(function(b){b.textContent='+'+num(b.dataset.add)+' '+T('مل','ml');});
  }
  function options() {
    ['weight','manual'].forEach(function(k){$(k).value=state[k] || '';});['summer','reminders'].forEach(function(k){$(k).checked=state[k]===true;});hint();
    $('slots').replaceChildren();prayers.forEach(function(p,i){var row=document.createElement('div');row.className='slot';var label=document.createElement('label'),check=document.createElement('input'),select=document.createElement('select');check.type='checkbox';check.id='on-'+p;check.checked=!state.slots[p] || state.slots[p].on!==false;label.append(check,document.createTextNode(T(ar[i],en[i])));select.id='mode-'+p;select.setAttribute('aria-label',T(ar[i],en[i]));['after','before'].forEach(function(m){var o=document.createElement('option');o.value=m;o.textContent=m==='after'?T('بعد','After'):T('قبل','Before');select.appendChild(o);});select.value=(state.slots[p] || {}).mode==='before'?'before':'after';row.append(label,select);$('slots').appendChild(row);});slotsOn();
  }
   
  function autoGoal(){var w=Number($('weight').value)||0;return (w>=10?Math.round(w*33/50)*50:2000)+($('summer').checked?500:0);}
  function hint(){$('weight').placeholder='70';$('manual').placeholder=String(autoGoal());var g=$('w-goal-line');if(!g){g=document.createElement('p');g.id='w-goal-line';g.className='w-goal-line';$('manual').insertAdjacentElement('afterend',g);}var m=Number($('manual').value)||0;g.textContent=T('هدفك اليومي: ','Your daily goal: ')+num(m>=250?m+($('summer').checked?500:0):autoGoal())+' '+T('مل','ml');}
  function slotsOn(){var on=$('reminders').checked;$('slots').classList.toggle('w-off',!on);$('slots').querySelectorAll('input,select').forEach(function(x){x.disabled=!on;});}
  ['weight','manual'].forEach(function(k){$(k).addEventListener('input',hint);});$('summer').addEventListener('change',hint);$('reminders').addEventListener('change',slotsOn);
   
  $('amount').removeAttribute('required');try{var lastC=Number(localStorage.getItem('jawna.water.lastCustom'))||0;if(lastC>0&&lastC<=5000)$('amount').placeholder=String(lastC);}catch(_){}
  function said(ml){var U=window.JawnaUI;if(!U||!U.toast)return;var t=total(day),g=goal(); var r=$('ring'),b=r&&r.getBoundingClientRect();if(b&&b.height&&b.top+b.height*0.5>0&&b.top+b.height*0.5<innerHeight)return;U.toast('+'+num(ml)+' '+T('مل','ml')+' · '+(t>=g?'✓ '+T('بلغت هدفك','Goal reached'):'\u2066'+num(t)+' / '+num(g)+'\u2069'),{icon:'check'});}
  $('custom').onsubmit=function(e){e.preventDefault();var v=$('amount').value===''?Number($('amount').placeholder):Number($('amount').value);if(!(v>=1&&v<=5000)){this.reportValidity();return;}if(!this.reportValidity())return;if(!add(v))return;said(v);try{localStorage.setItem('jawna.water.lastCustom',String(v));}catch(_){}$('amount').placeholder=String(v);this.reset();$('amount').blur();};
  document.querySelectorAll('[data-add]').forEach(function(b){b.onclick=function(){if(add(Number(b.dataset.add)))said(Number(b.dataset.add));};});
   
  function saveOpts(){var f=$('options'); var mi=$('manual'),mv=Number(mi.value);if(mi.value!==''&&isFinite(mv)&&mv>0){var sn=Math.min(15000,Math.max(250,Math.round(mv/50)*50));if(sn!==mv){mi.value=String(sn);hint();}}if(!f.checkValidity()){f.reportValidity();return;}['weight','manual'].forEach(function(k){state[k]=Number($(k).value)||0;});['summer','reminders'].forEach(function(k){state[k]=$(k).checked;});prayers.forEach(function(p){state.slots[p]={on:$('on-'+p).checked,mode:$('mode-'+p).value};});if(!persist()){read();options();return;}render();if(R){R.check();if(state.reminders && !R.hasNative() && window.Notification && Notification.permission === 'default') Notification.requestPermission().then(function(){R.check();});R.syncNative().then(function(ok){$('status').textContent=!state.reminders?T('حُفظ','Saved'):ok?T('حُفظت وجُدولت التذكيرات','Saved and scheduled reminders'):T('حُفظت. راجع إذن الإشعارات؛ تنبيهات الويب تحتاج بقاء الصفحة مفتوحة.','Saved. Check notification permission; web reminders need an open page.');});}else $('status').textContent=T('حُفظ','Saved');}
  $('options').onsubmit=function(e){e.preventDefault();if(!this.reportValidity())return;saveOpts();};
  $('options').addEventListener('change',function(){saveOpts();});var svB=$('options').querySelector('button:not([type=button])');if(svB)svB.hidden=true;
  window.addEventListener('storage',function(e){if(e.key===KEY || e.key==='jawna.lab.water'){read();render();options();}});
  document.addEventListener('visibilitychange',function(){if(!document.hidden){read();render();options();}});
  if(S && S.on)S.on('ui',function(){render();options();});
  read();render();options();
  window.addEventListener('jawna:i18n-ready',function(){render();var f=$('options');if(!f||!f.contains(document.activeElement))options();});  
})();
