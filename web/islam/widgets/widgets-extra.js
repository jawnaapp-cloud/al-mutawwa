 
(function () {
  'use strict';
  var KEY = 'jawna.widgets.local.v1', ALL = ['next','day','date','ayah','hadith','dhikr','tasbih','quran','streak','mday','mnext','mdate','occasion','prayercalendar','monthcalendar','routine','wudu','personal','names','ramadan','fast','readinggoal','hifz','clock'];
  var NEW = ALL.slice(13), CHECKS = ['fajr','dhuhr','asr','maghrib','isha','quran','dhikr'], data = {quran:null,names:[],duas:[],adhkar:null}, redraw = null, contentRevision = 0;
  var kinds = [
    ['prayercalendar','i-calendar-moon','--j-c-gold','الصلاة والتقويم','Prayer + calendar','الصلاة القادمة والتاريخ وأيام الأسبوع','Next prayer, date and week','s',['M','L'],{clock:1}],
    ['monthcalendar','i-calendar','--j-c-indigo','تقويم الشهر','Month calendar','شهر كامل بخط واضح','A full month, large and clear','s',['L'],{}],
    ['routine','i-checklist','--j-c-green','عبادات اليوم','Daily worship','سجل يومي تختاره بنفسك','Your own daily check-in','s',['S','M','L'],{}],
    ['wudu','i-check-circle','--j-c-teal','تذكير الوضوء','Wudu reminder','آخر حالة سجلتها بنفسك ووقتها','Your last self-report and its time','s',['S','M'],{}],
    ['personal','i-quran','--j-c-pink','محتواي','My content','اختر آية أو دعاءً أو تذكيرًا شخصيًا','A verse, dua or your reminder','s',['S','M','L'],{}],
    ['names','i-star8','--j-c-gold','أسماء الله الحسنى','Names of Allah','اسم تختاره من القائمة المسندة','A name from the sourced list','s',['S','M'],{}],
    ['ramadan','i-crescent','--j-c-purple','إلى رمضان','Until Ramadan','العد حسب تقويم أم القرى','Umm al-Qura countdown','s',['S','M'],{}],
    ['fast','i-clock','--j-c-orange','الفجر والمغرب','Fajr + Maghrib','موعد الفجر أو المغرب القادم','The next Fajr or Maghrib','s',['S','M'],{clock:1}],
    ['readinggoal','i-book-open-check','--j-c-blue','هدف القراءة','Reading goal','عدد صفحات تسجله بنفسك لليوم','Pages you log yourself for today','s',['S','M'],{}],
    ['hifz','i-book-open-check','--j-c-green','تقدمي في الحفظ','Memorization progress','الآيات المسجلة في صفحة الحفظ','Verses recorded in the Hifz page','s',['S','M'],{}],
    ['clock','i-clock','--j-c-teal','الساعة والذكر','Clock + dhikr','الوقت الحالي وذكر الوقت','Current time and timely dhikr','s',['S','M'],{clock:1,dhikr:1}]
  ];
  function copy(v) { return JSON.parse(JSON.stringify(v)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function num(v,min,max,def) { return typeof v === 'number' && isFinite(v) && Math.floor(v) === v && v >= min && v <= max ? v : def; }
  function text(v,max) { return typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').slice(0,max) : ''; }
  function obj(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  function localDay(t) { t=t||new Date();return t.getFullYear()+'-'+('0'+(t.getMonth()+1)).slice(-2)+'-'+('0'+t.getDate()).slice(-2); }
  function dateKey(v) { if(typeof v !== 'string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return '';var d=new Date(v+'T12:00:00');return isFinite(+d)&&localDay(d)===v?v:''; }
  function clean(v) {
    v=obj(v);var p=obj(v.personal),r=obj(v.routine),w=obj(v.wudu),g=obj(v.readinggoal),n=obj(v.names),m=obj(v.monthcalendar),out={v:1,monthcalendar:{system:m.system==='gregorian'?'gregorian':'hijri'},personal:{type:['verse','dua','text'].indexOf(p.type)>=0?p.type:'verse',verse:/^\d{1,3}:\d{1,3}$/.test(p.verse||'')?p.verse:'89:27',dua:/^h:\d{1,6}$/.test(p.dua||'')?p.dua:'h:11015',text:text(p.text,280),title:text(p.title,40)},names:{index:num(n.index,0,98,0)},routine:{day:dateKey(r.day),checks:{}},wudu:{state:['unknown','yes','no'].indexOf(w.state)>=0?w.state:'unknown',at:num(w.at,0,8640000000000000,0)},readinggoal:{day:dateKey(g.day),target:num(g.target,1,100,2),done:num(g.done,0,100,0)},display:{}};
    CHECKS.forEach(function(k){out.routine.checks[k]=obj(r.checks)[k]===true;});
    ALL.forEach(function(k){var d=obj(obj(v.display)[k]);if(typeof d.showDiacritics==='boolean')out.display[k]={showDiacritics:d.showDiacritics};});return out;
  }
  function read() { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (_) { return clean(null); } }
  var saved=read(), draft=copy(saved);
  function has(k) { return NEW.indexOf(k)>=0; }
  function dirty(k) { return k ? JSON.stringify(draft[k]||{})!==JSON.stringify(saved[k]||{})||JSON.stringify(draft.display[k]||{})!==JSON.stringify(saved.display[k]||{}) : JSON.stringify(draft)!==JSON.stringify(saved); }
  function persist() { var value=clean(draft);localStorage.setItem(KEY,JSON.stringify(value));saved=value;draft=copy(value); }
  function marks(k) { var x=draft.display[k];if(x&&typeof x.showDiacritics==='boolean')return x.showDiacritics;try{var v=JSON.parse(localStorage.getItem('jawna.adhkar.tashkeel'));return typeof v==='boolean'?v:false;}catch(_){return false;} }
  function plain(s) { s=String(s);if(s.normalize)s=s.normalize('NFC');return s.split(/(﴿[\s\S]*?﴾)/g).map(function(p){return /^﴿/.test(p)?p:p.replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u08d3-\u08ff]/g,'');}).join(''); }
  function format(s,c,k,canonical) { return canonical||marks(k)?String(s):plain(s); }
  function pickVerse(key) { var a=String(key).split(':'),s=Number(a[0]),v=Number(a[1]),r=data.quran&&data.quran.surahs[s-1];return r&&r.verses[v-1]?{text:r.verses[v-1][0],ref:'سورة '+r.name+' · '+v}:null; }
  function pickDua(id) { for(var i=0;i<data.duas.length;i++)if('h:'+data.duas[i].n===id)return data.duas[i];return null; }
  function fullChoice(k,c) {
    if(k==='personal'){var p=draft.personal,r;if(p.type==='verse'){r=pickVerse(p.verse);return r?{text:r.text,ref:r.ref,canonical:true}:null;}if(p.type==='dua'){r=pickDua(p.dua);return r?{text:r.x,ref:r.t}:null;}return {text:p.text,ref:p.title||c.L('تذكير شخصي','Personal reminder')};}
    if(k==='names'){var n=data.names[draft.names.index];return n?{text:n[0]+'\n'+(c.en&&n[3]?n[3]:n[1]),ref:c.L('القائمة المشهورة · مصادرها في التطبيق','Traditional list · sources in the app'),canonical:true}:null;}
    if(k==='clock'||k==='dhikr'){
      var q=new URLSearchParams(location.search),ci=q.get('ci'),zi=q.get('zi');
      if(/^\d{1,3}$/.test(ci||'')&&/^\d{1,3}$/.test(zi||'')&&+ci<=500&&+zi<=500){var chapter=data.adhkar&&data.adhkar.chapters[+ci],z=chapter&&chapter.z&&chapter.z[+zi];if(z&&typeof z.x==='string')return {text:z.x.replace(/([:،])\(\(/g,'$1 ').replace(/\(\(\s*|\s*\)\)/g,'') ,ref:chapter.t};}
      var x=c.dhikr(new Date());return x?{text:x[2],ref:x[c.en?1:0]}:null;
    }
    return null;
  }
  function head(t) { return '<div class="head wx-head">'+esc(t)+'</div>'; }
  function foot(t) { return '<div class="ref wx-ref">'+esc(t)+'</div>'; }
  function body(full,c,k,canonical,href,ref) { var shown=format(full,c,k,canonical);return '<div class="body wx-body" data-no-i18n data-wx-full="'+esc(full)+'" data-wx-display="'+esc(shown)+'" data-wx-ref="'+esc(ref||'')+'"'+(href?' data-wx-href="'+esc(href)+'"':'')+' aria-label="'+esc(full)+'">'+esc(shown)+'</div><button type="button" class="wx-open" hidden>'+c.L(href&&href.indexOf('/islam/quran/')===0?'افتح الآية كاملة':'افتح النص كاملًا',href&&href.indexOf('/islam/quran/')===0?'Open full verse':'Open full text')+'</button>'; }
  function checksToday(now) { return draft.routine.day===localDay(now)?draft.routine.checks:{}; }
  function ratio(done,total,c) { var f=Math.max(0,Math.min(1,done/total));return '<div class="wx-number">'+c.dig(done)+'<small> / '+c.dig(total)+'</small></div><div class="wx-progress" aria-hidden="true"><i style="width:'+(f*100).toFixed(2)+'%"></i></div>'; }
  function hifz() { var x;try{x=JSON.parse(localStorage.getItem('jawna.hifz.state'))||{};}catch(_){x={};}var seen=new Uint8Array(6236),ranges=Array.isArray(x.mem)?x.mem:[];ranges.slice(0,6236).forEach(function(r){if(!Array.isArray(r)||r.length<2)return;var a=num(r[0],0,6235,-1),b=num(r[1],0,6235,-1);if(a<0||b<a)return;for(var g=a;g<=b;g++)seen[g]=1;});return {count:seen.reduce(function(a,b){return a+b;},0),days:Object.keys(obj(x.act)).filter(function(k){return /^\d+$/.test(k)&&+k>0&&typeof x.act[k]==='number'&&x.act[k]>0;}).length}; }
  function month(now,system,c) {
    var start=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12),hp=c.hparts(start),n=system==='hijri'&&hp?hp.d:now.getDate();start.setDate(start.getDate()-n+1);var first=start.getDay(),cells=[];
    for(var i=0;i<first;i++)cells.push('<i></i>');
    var key=system==='hijri'&&hp?hp.m:now.getMonth(),title=system==='hijri'?c.hijri(now).month+' '+c.hijri(now).year:new Intl.DateTimeFormat(c.en?'en':'ar',{month:'long',year:'numeric'}).format(now);
    for(var d=0;d<32;d++){var t=new Date(start);t.setDate(start.getDate()+d);var p=c.hparts(t),same=system==='hijri'?p&&p.m===key:t.getMonth()===key;if(!same)break;var value=system==='hijri'?p.d:t.getDate();cells.push('<span'+(localDay(t)===localDay(now)?' class="today"':'')+'>'+c.dig(value)+'</span>');}
    var weekdays=c.en?['S','M','T','W','T','F','S']:['ح','ن','ث','ر','خ','ج','س'];return '<div class="wx-month-title">'+esc(title)+'</div><div class="wx-month" dir="ltr">'+weekdays.map(function(x){return '<b>'+x+'</b>';}).join('')+cells.join('')+'</div>';
  }
  function render(k,size,m,now,c) {
    var kd=kinds.filter(function(x){return x[0]===k;})[0],title=kd[c.en?4:3],html=head(title),r,x;
    if(k==='prayercalendar'){
      html+= '<div class="wx-split"><div class="wx-date"><b>'+c.hijri(now).day+'</b><span>'+esc(c.hijri(now).month)+'</span><small>'+esc(c.gshort(now))+'</small></div><div class="wx-next">'+(m?'<b>'+esc(c.nm(m.next.k))+'</b><strong>'+c.hm(m.next.t,true)+'</strong><span>'+c.countdown(m.next.t,now)+'</span>':esc(c.L('اختر موقع الصلاة','Choose a prayer location')))+'</div></div>';
      if(size==='L')html+=month(now,'hijri',c);return html;
    }
    if(k==='monthcalendar')return html+month(now,draft.monthcalendar.system,c)+foot(draft.monthcalendar.system==='hijri'?c.L('حسب تقويم أم القرى','Umm al-Qura calendar'):c.L('التقويم الميلادي','Gregorian calendar'));
    if(k==='routine'){x=checksToday(now);var total=CHECKS.filter(function(a){return x[a];}).length;html+=ratio(total,7,c);if(size==='L')html+='<div class="wx-checkgrid">'+CHECKS.map(function(a){var label=a==='quran'?c.L('القرآن','Quran'):a==='dhikr'?c.L('الذكر','Dhikr'):c.nm(a);return '<span class="'+(x[a]?'done':'')+'">'+(x[a]?'✓ ':'○ ')+esc(label)+'</span>';}).join('')+'</div>';return html+foot(c.L('تسجيلك الشخصي · اليوم','Your self-report · today'));}
    if(k==='wudu'){x=draft.wudu;html+='<div class="wx-status">'+esc(x.state==='yes'?c.L('سجلت: على وضوء','Recorded: wudu'):x.state==='no'?c.L('سجلت: أحتاج الوضوء','Recorded: needs wudu'):c.L('لم أسجل حالة','No self-report'))+'</div>';return html+foot(x.at?c.L('آخر تسجيل: ','Last report: ')+new Intl.DateTimeFormat(c.en?'en':'ar',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date(x.at)):c.L('حالة تختارها بنفسك','Set this yourself'));}
    if(k==='personal'){
      x=draft.personal;if(x.type==='verse'){r=pickVerse(x.verse);return html+body(r?r.text:c.L('اختر آية من القرآن','Choose a Quran verse'),c,k,true,'/islam/quran/#'+x.verse,r?r.ref:'')+foot(r?r.ref:'');}
      if(x.type==='dua'){r=pickDua(x.dua);return html+body(r?r.x:c.L('اختر دعاءً من المجموعة المسندة','Choose a sourced dua'),c,k,false,'/islam/adhkar/#cat-sunnah',r?r.t:'')+foot(r?r.t:'');}
      return head(x.title||c.L('تذكيري الشخصي','My personal reminder'))+body(x.text||c.L('اكتب تذكيرك في الخيارات','Write your reminder in the options'),c,k,false,'','')+foot(c.L('نص شخصي','Personal text'));
    }
    if(k==='names'){x=data.names[draft.names.index];if(!x)return html+body(c.L('القائمة المسندة في صفحة الأذكار','The sourced list is in Adhkar'),c,k,true,'/islam/adhkar/#cat-names','');html+='<div class="wx-name" data-no-i18n>'+esc(x[0])+'</div>';return html+body(c.en&&x[3]?x[3]:x[1],c,k,true,'/islam/adhkar/#cat-names',c.L('القائمة المشهورة · مصادرها في التطبيق','Traditional list · sources in the app'))+foot(c.L('الاسم ','Name ')+c.dig(draft.names.index+1)+' / '+c.dig(99));}
    if(k==='ramadan'){r=c.occasionNext('ramadan',now);var hp=c.hparts(now);if(hp&&hp.m===9)return html+'<div class="wx-number">'+c.dig(hp.d)+'</div>'+foot(c.L('اليوم من رمضان · أم القرى','Day of Ramadan · Umm al-Qura'));return html+'<div class="wx-number">'+c.dig(r?r.days:'—')+'</div>'+foot(c.L('يومًا · موعد تقويمي','days · calendar estimate'))+(size==='S'?'':foot(c.L('قد يختلف بدء الشهر حسب إعلان الرؤية','Month start may differ with the sighting announcement')));}
    if(k==='fast'){var a=(c.day(0)||[]).concat(c.day(1)||[]);for(var i=0;i<a.length;i++)if((a[i].k==='fajr'||a[i].k==='maghrib')&&a[i].t>now){r=a[i];break;}return html+(r?'<div class="wx-status">'+esc(c.nm(r.k))+'</div><div class="wx-number wx-time">'+c.countdown(r.t,now)+'</div>'+foot(c.hm(r.t,true)):body(c.L('اختر موقع الصلاة','Choose a prayer location'),c,k,true,'/islam/prayer/',''))+foot(c.L('موعد فقط',size==='S'?'Times only':'Time boundary only'));}
    if(k==='readinggoal'){x=draft.readinggoal;return html+ratio(x.day===localDay(now)?x.done:0,x.target,c)+foot(c.L('صفحات سجلتها بنفسك اليوم','Pages you logged today'));}
    if(k==='hifz'){x=hifz();return (size==='S'?head(c.L('تقدمي في الحفظ','Hifz progress')):html)+ratio(x.count,6236,c)+foot(c.L('آية محفوظة مسجلة',size==='S'?'Logged verses':'Recorded memorized verses'))+foot(c.dig(x.days)+' '+c.L('أيام نشاط مسجلة',size==='S'?'active days':'recorded active days'));}
    if(k==='clock'){r=c.dhikr(now);return html+'<div class="wx-number wx-time">'+(c.hmNow||c.hm)(now,true)+'</div>'+body(r?r[2]:'',c,k,false,'/islam/adhkar/',r?r[c.en?1:0]:'');}
    return html;
  }
  function section(title,bodyText,footText) { return '<section class="j-section wx-options"><h2 class="j-section-header">'+esc(title)+'</h2><div class="wx-fields">'+bodyText+'</div>'+(footText?'<p class="j-section-footer">'+esc(footText)+'</p>':'')+'</section>'; }
  function field(label,control) { return '<label class="wx-field"><span>'+esc(label)+'</span>'+control+'</label>'; }
  function select(id,opts,selected) { return '<select id="'+id+'">'+opts.map(function(v){return '<option value="'+esc(v[0])+'"'+(String(selected)===String(v[0])?' selected':'')+'>'+esc(v[1])+'</option>';}).join('')+'</select>'; }
  function options(k,c) {
    ensureContent(k);
    var h='',x=draft[k],p=draft.personal;
    neededContent(k).forEach(function(id){if(content[id].state==='error')h+='<p class="j-section-footer" role="status">'+esc(c.L('تعذر فتح المحتوى المختار.','Could not open the selected content.'))+' <button type="button" class="wg-chip" style="min-height:44px;font:inherit" data-wx-retry="'+id+'">'+esc(c.L('حاول مجددًا','Try again'))+'</button></p>';});
    if(has(k)&&!c.supported)h+='<p class="j-section-footer wx-availability" role="note">'+esc(c.L('يمكنك حفظ المعاينة الآن. هذه الودجة تحتاج تحديث التطبيق القادم.','You can save this preview now. This widget needs the next app update.'))+'</p>';
    if(k==='ramadan')h+=section(c.L('الموعد التقويمي','Calendar estimate'),esc(c.L('حسب تقويم أم القرى. قد يختلف بدء الشهر حسب إعلان الرؤية.','Uses the Umm al-Qura calendar. Month start may differ with the sighting announcement.')));
    if(k==='fast')h+=section(c.L('الفجر والمغرب','Fajr + Maghrib'),esc(c.L('يعرض وقت الحد القادم فقط، ولا يحدد ما إذا كنت صائمًا.','Shows the next time boundary only; it does not detect whether you are fasting.')));
    if(k==='monthcalendar')h+=section(c.L('التقويم','Calendar'),field(c.L('نوع التقويم','Calendar type'),select('wx-calendar',[['hijri',c.L('هجري · أم القرى','Hijri · Umm al-Qura')],['gregorian',c.L('ميلادي','Gregorian')]],x.system)));
    if(k==='routine')h+=section(c.L('تسجيلي اليوم','My check-in today'),CHECKS.map(function(a){var label=a==='quran'?c.L('القرآن','Quran'):a==='dhikr'?c.L('الأذكار','Dhikr'):c.nm(a);return '<label class="wx-check"><input type="checkbox" data-wx-check="'+a+'"'+(checksToday(new Date())[a]?' checked':'')+'><span>'+esc(label)+'</span></label>';}).join(''),c.L('تسجيل شخصي لليوم، وليس رصدًا آليًا للصلاة أو العبادة.','Your entry for today. Prayer and worship are not detected automatically.'));
    if(k==='wudu')h+=section(c.L('آخر حالة سجلتها','Your last self-report'),field(c.L('الحالة','Status'),select('wx-wudu',[['unknown',c.L('لم أسجل','Not recorded')],['yes',c.L('سجلت: على وضوء','Recorded: wudu')],['no',c.L('سجلت: أحتاج الوضوء','Recorded: needs wudu')]],x.state)),c.L('تذكر الودجة اختيارك ووقته فقط، ولا تحكم على صحة الوضوء.','The widget remembers your choice and time only; it does not determine wudu validity.'));
    if(k==='personal'){
      var controls=field(c.L('المحتوى','Content'),select('wx-personal-type',[['verse',c.L('آية من القرآن','Quran verse')],['dua',c.L('دعاء مسند','Sourced dua')],['text',c.L('تذكير شخصي','Personal reminder')]],p.type));
      if(p.type==='verse'){var parts=p.verse.split(':'),s=+parts[0],q=data.quran&&data.quran.surahs[s-1];controls+=field(c.L('السورة','Surah'),select('wx-surah',data.quran?data.quran.surahs.map(function(v,i){return [i+1,(i+1)+' · '+v.name];}):[[s,String(s)]],s));controls+=field(c.L('الآية','Verse'),select('wx-verse',q?q.verses.map(function(v,i){return [i+1,String(i+1)];}):[[parts[1],parts[1]]],parts[1]));}
      if(p.type==='dua')controls+=field(c.L('الدعاء','Dua'),select('wx-dua',data.duas.map(function(v){return ['h:'+v.n,v.t];}),p.dua));
      if(p.type==='text')controls+=field(c.L('العنوان الشخصي','Personal title'),'<input id="wx-personal-title" maxlength="40" value="'+esc(p.title)+'">')+field(c.L('نص التذكير','Reminder text'),'<textarea id="wx-personal-text" maxlength="280" rows="4">'+esc(p.text)+'</textarea>');
      h+=section(c.L('اختيار المحتوى','Choose content'),controls,c.L('الاختيار والنص الشخصي محفوظان على هذا الجهاز فقط.','Your content choice and personal text stay on this device.'));
    }
    if(k==='names')h+=section(c.L('اختر اسمًا','Choose a name'),field(c.L('الاسم','Name'),select('wx-name',data.names.map(function(v,i){return [i,(i+1)+' · '+v[0]];}),x.index)),c.L('المعاني والمصادر من قائمة التطبيق الحالية.','Meanings and sources come from the app’s existing list.'));
    if(k==='readinggoal')h+=section(c.L('صفحات اليوم','Today’s pages'),field(c.L('الهدف بالصفحات','Target pages'),'<input id="wx-target" type="number" min="1" max="100" value="'+x.target+'">')+field(c.L('صفحات سجلتها اليوم','Pages you logged today'),'<input id="wx-done" type="number" min="0" max="100" value="'+(x.day===localDay()?x.done:0)+'">'),c.L('أدخل العدد بنفسك. موضع القراءة لا يُعدّ عدد صفحات مقروءة.','Enter the count yourself. Reading position is not a count of pages read.'));
    if(k==='dhikr'||k==='clock'||(k==='personal'&&p.type!=='verse')){var val=draft.display[k]&&draft.display[k].showDiacritics;h+=section(c.L('عرض النص','Text display'),field(c.L('الحركات','Diacritics'),select('wx-diacritics',[['inherit',c.L('حسب إعداد الأذكار','Follow Adhkar setting')],['off',c.L('بدون حركات','Without diacritics')],['on',c.L('إظهار الحركات','Show diacritics')]],typeof val==='boolean'?(val?'on':'off'):'inherit')),c.L('تغيير العرض فقط؛ المصدر والنص القرآني الأصلي محفوظان.','Display only. Original sources and Quran text stay intact.'));}
    var full=fullChoice(k,c);if(full&&full.text){var requested=/[?&]full=1(?:&|$)/.test(location.search);h+='<section class="j-section wx-full-source" id="wx-fulltext"><details'+(requested?' open':'')+'><summary>'+esc(c.L('النص المختار كاملًا','Full selected text'))+'</summary><p data-no-i18n dir="auto" aria-label="'+esc(full.text)+'">'+esc(format(full.text,c,k,full.canonical))+'</p><small>'+esc(full.ref||'')+'</small></details></section>';}
    return h;
  }
  function wire(box,k,c,onChange) {
    var wiredRevision=contentRevision;
    box.addEventListener('focusout',function(){if(wiredRevision===contentRevision)return;setTimeout(function(){if(!box.contains(document.activeElement))onChange(true);},0);});
    function changed(rebuild){draft=clean(draft);onChange(!!rebuild);}
    function on(id,event,fn){var e=box.querySelector('#'+id);if(e)e.addEventListener(event,function(){fn(e);changed(true);});}
    on('wx-calendar','change',function(e){draft.monthcalendar.system=e.value;});
    on('wx-wudu','change',function(e){draft.wudu={state:e.value,at:e.value==='unknown'?0:Date.now()};});
    on('wx-personal-type','change',function(e){draft.personal.type=e.value;});
    on('wx-surah','change',function(e){draft.personal.verse=e.value+':1';});on('wx-verse','change',function(e){draft.personal.verse=draft.personal.verse.split(':')[0]+':'+e.value;});
    on('wx-dua','change',function(e){draft.personal.dua=e.value;});on('wx-name','change',function(e){draft.names.index=+e.value;});
    ['title','text'].forEach(function(f){var e=box.querySelector('#wx-personal-'+f);if(e)e.addEventListener('input',function(){draft.personal[f]=text(e.value,f==='title'?40:280);onChange(false);});});
    on('wx-target','change',function(e){draft.readinggoal.target=num(+e.value,1,100,2);});on('wx-done','change',function(e){draft.readinggoal.done=num(+e.value,0,100,0);draft.readinggoal.day=localDay();});
    on('wx-diacritics','change',function(e){if(e.value==='inherit')delete draft.display[k];else draft.display[k]={showDiacritics:e.value==='on'};});
    Array.prototype.forEach.call(box.querySelectorAll('[data-wx-retry]'),function(e){e.addEventListener('click',function(){var id=e.getAttribute('data-wx-retry');if(neededContent(k).indexOf(id)<0||content[id].state!=='error')return;content[id].state='idle';ensureContent(k);onChange(true);});});
    Array.prototype.forEach.call(box.querySelectorAll('[data-wx-check]'),function(e){e.addEventListener('change',function(){if(draft.routine.day!==localDay())draft.routine={day:localDay(),checks:{}};draft.routine.checks[e.getAttribute('data-wx-check')]=e.checked;changed(false);});});
  }
  function fullText(button) {
    var src=button.parentNode.querySelector('[data-wx-full]');if(!src)return;
    var host=button.closest('.wg'),size=host&&host.className,origin=button,openLabel=button.textContent;
    var panel=document.createElement('div');panel.className='wx-full-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',openLabel);
    var box=document.createElement('section'),close=document.createElement('button'),p=document.createElement('p');close.type='button';close.textContent='×';close.setAttribute('aria-label',document.documentElement.lang==='en'?'Close':'إغلاق');p.textContent=src.getAttribute('data-wx-display')||src.getAttribute('data-wx-full');p.setAttribute('aria-label',src.getAttribute('data-wx-full'));p.dir='auto';box.appendChild(close);box.appendChild(p);
    var ref=src.getAttribute('data-wx-ref');if(ref){var f=document.createElement('small');f.textContent=ref;box.appendChild(f);}panel.appendChild(box);document.body.appendChild(panel);
    function dismiss(){panel.remove();var target=origin.isConnected?origin:Array.prototype.find.call(document.querySelectorAll('.wx-open'),function(n){return !n.hidden&&n.closest('.wg')&&n.closest('.wg').className===size;})||document.getElementById('w-apply');if(target)target.focus();}
    close.addEventListener('click',dismiss);panel.addEventListener('click',function(e){if(e.target===panel)dismiss();});panel.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();dismiss();}else if(e.key==='Tab'){e.preventDefault();close.focus();}});close.focus();
  }
  function fit(wall,kind,c) {
    var targets=wall.querySelectorAll('.wx-body'+(kind==='dhikr'?',.body':''));
    Array.prototype.forEach.call(targets,function(b){
      var host=b.closest('.in');if(!host)return;var canonical=b.hasAttribute('data-wx-full'),full=canonical?b.getAttribute('data-wx-full'):b.textContent;if(!canonical){b.setAttribute('aria-label',full);if(!marks(kind))b.textContent=plain(full);}b.setAttribute('data-wx-display',b.textContent);
      b.style.whiteSpace='normal';b.style.overflowWrap='anywhere';b.style.lineHeight=b.classList.contains('quran')?'1.8':'1.5';host.classList.add('wx-wrap');
      var scale=host.getBoundingClientRect().width/host.offsetWidth||1,minPx=14/scale;
      var overflow=function(){return host.scrollHeight>host.clientHeight+1||b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1;};
      if(overflow())host.classList.add('wx-tight');var px=Math.max(minPx,parseFloat(getComputedStyle(b).fontSize)||18);b.style.fontSize=px+'px';
      while(overflow()&&px>minPx){px=Math.max(minPx,px-1);b.style.fontSize=px+'px';}
      if(!overflow())return;
      var btn=host.querySelector('.wx-open');if(!btn){btn=document.createElement('button');btn.type='button';btn.className='wx-open';btn.textContent=c.L('افتح النص كاملًا','Open full text');b.setAttribute('data-wx-full',full);host.appendChild(btn);}btn.hidden=false;btn.style.minHeight=(44/scale)+'px';btn.style.fontSize=(14/scale)+'px';
      var words=b.textContent.trim().split(/\s+/),lo=0,hi=words.length,keep=0;
      while(lo<=hi){var mid=Math.floor((lo+hi)/2);b.textContent=words.slice(0,mid).join(' ')+(mid<words.length?'…':'');if(overflow())hi=mid-1;else{keep=mid;lo=mid+1;}}
      b.textContent=words.slice(0,keep).join(' ')+(keep<words.length?'…':'');if(overflow()){b.textContent='';b.hidden=true;btn.setAttribute('aria-label',btn.textContent+': '+full);}btn.addEventListener('click',function(){fullText(btn);});
    });
  }
   
  var content={quran:{url:'/islam/quran-data/reader-v1.json?v=7f30c647331a61100ebf24a80507dc0fcdd9f2df97f1312b5b2dfcb982a7f326',state:'idle'},collections:{url:'/islam/adhkar/data/collections.json',state:'idle'},adhkar:{url:'/islam/adhkar/data/adhkar.json',state:'idle'}};
  function neededContent(k) {
    if(k==='personal')return draft.personal.type==='verse'?['quran']:draft.personal.type==='dua'?['collections']:[];
    if(k==='names')return ['collections'];
    if(k==='clock'||k==='dhikr'){var q=new URLSearchParams(location.search),ci=q.get('ci'),zi=q.get('zi');if(/^\d{1,3}$/.test(ci||'')&&/^\d{1,3}$/.test(zi||'')&&+ci<=500&&+zi<=500)return ['adhkar'];}
    return [];
  }
  function ensureContent(k) {
    neededContent(k).forEach(function(id){var entry=content[id];if(entry.state!=='idle')return;entry.state='pending';
      Promise.resolve().then(function(){return fetch(entry.url);}).then(function(r){if(!r.ok)throw Error('content');return r.json();}).then(function(a){
        if(id==='quran'){if(!a||!Array.isArray(a.surahs)||a.surahs.length!==114||!a.surahs.every(function(s){return s&&typeof s.name==='string'&&Array.isArray(s.verses)&&s.verses.length&&s.verses.every(function(v){return Array.isArray(v)&&typeof v[0]==='string';});}))throw Error('content');data.quran=a;if(!pickVerse(draft.personal.verse))draft.personal.verse='89:27';}
        if(id==='collections'){if(!a||!Array.isArray(a.names)||a.names.length!==99||!a.names.every(function(n){return Array.isArray(n)&&typeof n[0]==='string'&&typeof n[1]==='string';})||!Array.isArray(obj(a.sunnah).h))throw Error('content');data.names=a.names;data.duas=a.sunnah.h.filter(function(v){return v&&Number.isInteger(v.n)&&typeof v.x==='string'&&typeof v.t==='string';});if(!pickDua(draft.personal.dua)&&data.duas.length)draft.personal.dua='h:'+data.duas[0].n;}
        if(id==='adhkar'){if(!a||!Array.isArray(a.chapters)||!a.chapters.every(function(ch){return ch&&Array.isArray(ch.z);}))throw Error('content');data.adhkar=a;}
        entry.state='ready';contentRevision++;if(redraw)redraw();
        if(/[?&]full=1(?:&|$)/.test(location.search))requestAnimationFrame(function(){var n=document.getElementById('wx-fulltext');if(n)n.scrollIntoView({block:'start'});});
      }).catch(function(){entry.state='error';contentRevision++;if(redraw)redraw();});
    });
  }
  function load(fn) { redraw=fn; }
  window.addEventListener('jawna-adhkar-display',function(){if(redraw)redraw();});window.addEventListener('storage',function(e){if(e.key==='jawna.adhkar.tashkeel'&&redraw)redraw();});
  window.FawzWidgetExtra={kinds:kinds,has:has,clean:clean,read:read,dirty:dirty,persist:persist,render:render,options:options,wire:wire,fit:fit,load:load,marks:marks,hifz:hifz,localKey:KEY};
})();
