(function () {
  'use strict';
  const F=window.FawzFamily, juz=[[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
  const $=id=>document.getElementById(id), host=$('content'), title=$('title'), status=$('status');
  let lang=document.documentElement.lang;
  try { lang=JSON.parse(localStorage.getItem('jawna.settings')||'{}').ui?.lang || lang; } catch (_) {}
  const ar=lang==='ar', L=(a,b)=>ar?a:b, num=n=>new Intl.NumberFormat(ar?'ar':'en').format(n);
  document.documentElement.lang=ar?'ar':'en';document.documentElement.dir=ar?'rtl':'ltr';
  const returnKey='fawz.family.reader-return';
  const heading=L('ختمة العائلة','Family khatma'),reader=i=>L('القارئ ','Reader ')+num(i+1);
  const back=$('back');back.innerHTML='<svg class="ji" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-chevron-left"/></svg>';el(back,'span',L('رمضان','Ramadan'));  
  const errors={
    'bad-link':L('تعذر التحقق من هذا الرابط. اطلب رابطًا جديدًا.','This link could not be verified. Ask for a fresh link.'),
    'different-seat':L('هذا الجهاز مسجّل في هذه الختمة لقارئ آخر.','This device already has a different reader in this circle.'),
    'organizer':L('افتح رابط التقدم على الجهاز الذي أنشأ الختمة.','Open this progress link on the device that created the circle.'),
    'older':L('حُفظ تحديث أحدث لهذا القارئ من قبل.','A newer update has already been saved for this reader.'),
    'changed':L('تغيّر التقدم. افتح الختمة مجددًا للاطلاع عليه.','Progress changed. Reopen the circle to see the latest entry.')
  };
  const storageError=L('تعذّر الحفظ على هذا الجهاز. تأكد من السماح بالتخزين في المتصفح ثم أعد المحاولة.','This device could not save the circle. Allow browser storage and try again.');
  function el(parent,tag,text,cls){
    const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;parent.append(e);return e;
  }
  function btn(parent,text,run,id,primary){
    const b=el(parent,'button',text,'j-btn '+(primary?'j-btn--primary':'j-btn--tinted'));b.type='button';if(id)b.id=id;
    b.onclick=async()=>{b.disabled=true;try{await run();}catch(e){status.textContent=errors[e.message]||storageError;status.scrollIntoView({block:'nearest'});}finally{b.disabled=false;}};
    return b;
  }
  function card(name){const c=el(host,'section',undefined,'j-card ram-card');el(c,'h2',name);return c;}
  const note=(p,text)=>el(p,'p',text,'j-section-footer');
  const acts=p=>el(p,'div',undefined,'ram-actions');
  function page(text){
    host.replaceChildren();title.textContent=text;document.title=text+' · '+L('المطوع','Al Mutawwa');status.textContent='';
    title.focus({preventScroll:true});scrollTo(0,0);
  }
  function clearIncoming(){window.fawzIncoming='';try{sessionStorage.removeItem('fawz.family.pending');}catch(_){}}
  function range(n,i){
    const r=F.portion(n,i);
    return r.length===1?L('الجزء ','Part ')+num(r.first):L('الأجزاء ','Parts ')+num(r.first)+'–'+num(r.last);
  }
  const completed=(n,max)=>L('المكتمل ','Completed ')+num(n)+L(' من ',' / ')+num(max);  
  async function share(text,url){
    const data={text};if(url)data.url=url;
    if(navigator.share){try{await navigator.share(data);return;}catch(e){if(e.name==='AbortError')return;}}
    const payload=url?text+'\n'+url:text;
    try{await navigator.clipboard.writeText(payload);status.textContent=L('تم النسخ. يمكنك إرساله الآن.','Copied. You can send it now.');return;}catch(_){}
    $('copy-box')?.remove();const c=card(L('نسخ الرسالة','Copy message'));c.id='copy-box';
    const field=el(c,'label',L('حدد الرسالة وانسخها لإرسالها.','Select and copy the message to send it.'));
    const t=el(field,'textarea');t.value=payload;t.readOnly=true;t.focus();t.select();
  }
  async function home(){
    clearIncoming();try{sessionStorage.removeItem(returnKey);}catch(_){}history.replaceState(null,'',location.pathname+location.search);page(heading);let plans;
    try{plans=await F.all();}catch(_){note(card(heading),storageError);return;}
    if(plans.length){
      const list=card(L('ختماتي على هذا الجهاز','My circles on this device'));
      for(const p of plans.sort((a,b)=>b.created-a.created))btn(acts(list),p.name||heading,()=>detail(p));
    }
    const c=card(L('ختمة جديدة','Start a circle'));
    note(c,L('وزّع الأجزاء الثلاثين بين القرّاء. أرسل لكل قارئ رابطًا خاصًا، ثم افتح روابط تقدمهم لتحديث الختمة على هذا الجهاز.','Divide the 30 parts among your readers. Send each reader a private invitation, then open their progress links to update the circle on this device.'));
    const name=el(el(c,'label',L('اسم الختمة (اختياري)','Circle name (optional)')),'input');name.maxLength=64;name.id='name';name.dir='auto';
    const count=el(el(c,'label',L('عدد القرّاء بمن فيهم أنت','Readers, including you')),'select');count.id='count';
    for(let n=2;n<=30;n++){const opt=el(count,'option',num(n));opt.value=n;}count.value='3';
    btn(acts(c),L('إنشاء الختمة','Create circle'),async()=>detail(await F.create(name.value.trim(),Number(count.value))),'create',true);
  }
  function goHome(){btn(acts(host),L('كل ختماتي','All my circles'),home,'home');}
  function overview(p){
    const c=card(L('تقدم الختمة','Circle progress')), total=p.parts.reduce((a,b)=>a+b,0), label=completed(total,30);
    const meter=el(c,'progress');meter.max=30;meter.value=total;meter.setAttribute('aria-label',label);note(c,label).id='total';
    return c;
  }
  async function detail(p){
    history.replaceState({familyPlan:p.id},'',location.pathname+location.search);
    page(p.name||heading);const c=card(L('وردك','Your reading')), i=p.seat, r=F.portion(p.n,i), done=F.completed(p);
    note(c,reader(i)+' · '+range(p.n,i)+' · '+completed(done,r.length)).id='portion';
    const a=acts(c);
    if(done<r.length){
      const part=r.first+done, pos=juz[part-1];
      const link=el(a,'a',L('قراءة الجزء ','Read part ')+num(part),'j-btn j-btn--primary');link.id='read';link.href='/islam/quran/#'+pos[0]+(pos[1]===1?'':':'+pos[1]);
      link.addEventListener('click',()=>{try{sessionStorage.setItem(returnKey,p.id);}catch(_){}});
      btn(a,L('إتمام الجزء ','Mark part ')+num(part)+L('',' read'),async()=>detail(await F.mark(p,1)),'mark');
    }
    if(done)btn(a,L('تراجع عن آخر جزء','Undo last part'),async()=>detail(await F.mark(p,-1)),'undo');
    if(!p.host){
      note(c,L('بعد تسجيل وردك، أرسل تقدمك إلى المنظّم ليحدّث مجموع الختمة.','After logging your reading, send your progress to the organizer so they can update the circle.'));
      if(p.rev){const url=await F.updateLink(p);btn(acts(c),L('إرسال التقدم إلى المنظّم','Send progress to organizer'),()=>share(reader(i)+' · '+completed(done,r.length),url),'send',true);}
    }else{
      const ov=overview(p);note(ov,L('يتجدد المجموع عند فتح روابط تقدم القرّاء هنا.','The total updates when you open readers’ progress links here.'));
      btn(acts(ov),L('مشاركة ملخص للقراءة فقط','Share read-only summary'),()=>share(p.name||heading,F.summary(p)),'summary');
      const members=card(L('دعوات القرّاء','Reader invitations'));
      note(members,L('أرسل رابط كل قارئ إليه وحده. يتيح الرابط لصاحبه تسجيل التقدم لهذا الورد.','Send each invitation only to its reader. Anyone with that link can report progress for that portion.'));
      for(let s=1;s<p.n;s++){
        const row=el(members,'div',undefined,'fc-row');el(row,'h3',reader(s));note(row,range(p.n,s)+' · '+completed(p.parts[s],F.portion(p.n,s).length));
        const actions=acts(row), inv=F.invite(p,s);
        btn(actions,L('مشاركة الدعوة','Share invitation'),()=>share((p.name||heading)+' · '+reader(s)+' · '+range(p.n,s),inv),'invite-'+s);
        if(p.parts[s]<F.portion(p.n,s).length)btn(actions,L('إرسال تذكير','Send reminder'),()=>share(L('تذكير بوردك في ','A reminder about your reading in ')+(p.name||heading)+' · '+range(p.n,s),inv),'remind-'+s);
      }
    }
    const days=window.JawnaStreak?.get().current;
    if(days>0){const s=card(L('سلسلة الأيام','Daily streak'));
      btn(acts(s),L('مشاركة سلسلة أيامي','Share my streak'),()=>share(L('عدد الأيام المتتالية في المطوع: ','My consecutive days in Al Mutawwa: ')+num(days)),'streak');}
    goHome();
    const options=el(host,'details',undefined,'j-card ram-card');
    el(options,'summary',L('إدارة الختمة على هذا الجهاز','Manage circle on this device'));
    btn(acts(options),L('إزالة الختمة من هذا الجهاز','Remove circle from this device'),()=>{
      const confirmation=el(options,'div');
      options.querySelector('button').hidden=true;
      note(confirmation,p.host?L('سيُحذف سجل المنظّم من هذا الجهاز. لن تتمكن بعد ذلك من جمع روابط التقدم لهذه الختمة هنا.','Removing the organizer record ends this device’s ability to collect progress links for this circle.'):L('ستحتاج إلى دعوة جديدة لاستعادة الورد. أرسل تقدمك إلى المنظّم قبل الإزالة.','You will need an invitation to restore this portion. Send your progress to the organizer before removing it.'));
      const actions=acts(confirmation);btn(actions,L('تأكيد الإزالة','Confirm removal'),async()=>{await F.remove(p.id);await home();},'remove-confirm');
      btn(actions,L('إلغاء','Cancel'),()=>detail(p),'remove-cancel');
    },'remove');
  }
  async function incoming(){
    const v=F.parse(window.fawzIncoming);
    if(!v){
      let id=history.state?.familyPlan;
       
      try{
        const returning=performance.getEntriesByType('navigation')[0]?.type==='back_forward';
        if(!id && returning)id=sessionStorage.getItem(returnKey);
        sessionStorage.removeItem(returnKey);
      }catch(_){}
      if(id){const plan=(await F.all()).find(p=>p.id===id);if(plan)return detail(plan);}
      return home();
    }
    page(v.name||heading);
    if(v.type==='summary'){
      const c=overview(v);note(c,L('ملخص للقراءة فقط وقت مشاركته.','Read-only summary from the time it was shared.'));
      for(let i=0;i<v.n;i++)note(c,reader(i)+' · '+range(v.n,i)+' · '+completed(v.parts[i],F.portion(v.n,i).length));
    }else if(v.type==='invite'){
      const c=card(L('دعوة إلى الختمة','Circle invitation'));note(c,reader(v.seat)+' · '+range(v.n,v.seat));
      note(c,L('احفظ الدعوة على هذا الجهاز، وسجّل الأجزاء التي تقرؤها. أرسل تقدمك إلى المنظّم بعد القراءة.','Save this invitation on this device and log the parts you read. Send your progress to the organizer after reading.'));
      btn(acts(c),L('الانضمام إلى الختمة','Join circle'),async()=>{const p=await F.join(v);clearIncoming();await detail(p);},'join',true);
    }else{
      const plan=(await F.all()).find(p=>p.id===v.id);await F.verifyUpdate(plan,v);
      if(v.rev<plan.revisions[v.seat])throw Error('older');
      const c=card(L('تقدم القارئ','Reader progress'));note(c,(plan.name||heading)+' · '+reader(v.seat)+' · '+range(v.n,v.seat)+' · '+completed(v.done,F.portion(v.n,v.seat).length));
      btn(acts(c),L('حفظ التحديث','Save update'),async()=>{const p=await F.accept(plan,v);clearIncoming();await detail(p);status.textContent=L('تم حفظ التحديث.','Update saved.');},'accept',true);
    }
    goHome();
  }
  function showIncoming(){incoming().catch(err=>{clearIncoming();page(heading);note(card(L('تعذر فتح الرابط','Could not open link')),errors[err.message]||storageError);goHome();});}
  window.addEventListener('hashchange',()=>{
    if(!location.hash)return;
    window.fawzIncoming=location.hash;
    try{sessionStorage.setItem('fawz.family.pending',location.hash);}catch(_){}
    history.replaceState(null,'',location.pathname+location.search);
    showIncoming();
  });
  showIncoming();
})();
