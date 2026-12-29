 
(function () {
  'use strict';
  var $ = function(id) { return document.getElementById(id); };
  var S = window.JawnaSettings, UI = window.JawnaUI;
  function ar(n) { return String(n).replace(/[0-9]/g, function(d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function ls(k) { try { return localStorage.getItem(k); } catch(e) { return null; } }
  function ic(name) { return UI.icon(name); }
  var en = S.lang() === 'en', title = en ? 'Downloads' : 'التنزيلات';
  document.title = title + ' · ' + (en ? 'Al Mutawwa' : 'المطوع');
  document.querySelectorAll('[data-downloads-title]').forEach(function(n) { n.textContent = title; });
  var note = $('downloads-browser-note');
  if (window.FawzNative && FawzNative.offline && FawzNative.offline.available) note.hidden = true;
  else { note.textContent = en ? 'Download whole sections in the app.' : 'تنزيل أقسام كاملة متاح داخل التطبيق.'; var gl = document.createElement('ul'); gl.className = 'j-list has-icons'; gl.style.marginTop = '12px'; gl.innerHTML = '<li><a class="j-row" href="/islam/download/"><span class="j-row__icon" style="--c:var(--j-c-green)"><svg class="ji" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-download"/></svg></span><span class="j-row__body"><span class="j-row__title"></span></span><svg class="ji j-row__chev" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-chevron-right"/></svg></a></li>'; gl.querySelector('.j-row__title').textContent = en ? 'Get the app' : 'حمّل التطبيق'; gl.setAttribute('data-no-i18n', ''); note.parentNode.insertBefore(gl, note.nextSibling); }    
    if (!window.FawzNative && !window.Capacitor && navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(function (e) {  
      var mb = (e && e.usage || 0) / 1048576, v = mb >= 1024 ? (mb / 1024).toFixed(1) + (en ? ' GB' : ' غيغابايت') : mb >= 10 || mb < 0.05 ? Math.round(mb) + (en ? ' MB' : ' ميغابايت') : mb.toFixed(1)  + (en ? ' MB' : ' ميغابايت');
      var sec = document.createElement('section'); sec.className = 'j-section';
      sec.innerHTML = '<ul class="j-list has-icons"><li><div class="j-row"><span class="j-row__icon" style="--c:var(--j-c-gray)">' + ic('database') + '</span><span class="j-row__body"><span class="j-row__title"></span><span class="j-row__sub"></span></span><span class="j-row__value"></span></div></li></ul><p class="j-section-footer"></p>';
      sec.querySelector('.j-row__title').textContent = en ? 'Estimated site storage' : 'تقدير مساحة تخزين الموقع';
      sec.querySelector('.j-row__sub').textContent = en ? 'All data for this site' : 'كل بيانات هذا الموقع';
      sec.querySelector('.j-row__value').textContent = v;
      sec.querySelector('.j-section-footer').textContent = en ? 'This estimate can include other apps on the same site.' : 'قد يشمل التقدير تطبيقات أخرى على الموقع نفسه.';
      sec.setAttribute('data-no-i18n', '');
      note.parentNode.insertBefore(sec, note);
    }).catch(function () {});
   
   
   
   
  (function () {
    var OFF = window.FawzNative && window.FawzNative.offline;
    var section = $('offline');
    if (!section || !OFF || !OFF.available) return;
    var QKEY = 'fawz.offline.queue';
    var COLORS = { mushaf: 'emerald', hadith: 'brown', mukhtasar: 'teal', tafsir: 'indigo', 'tafsir-extra': 'purple', en: 'blue', tajweed: 'pink' };
    var packs = [], st = {}, prog = {}, rows = {};
    function size(b) {
      var mb = (b || 0) / 1048576;
      if (mb >= 1024) return ar((mb / 1024).toFixed(1)).replace('.', '٫') + ' غيغابايت';
      if (mb >= 10) return ar(Math.round(mb)) + ' ميغابايت';
      if (mb >= 1) return ar(mb.toFixed(1)).replace('.', '٫') + ' ميغابايت';
      return ar(Math.max(1, Math.round(mb * 1024))) + ' كيلوبايت';
    }
    function queue() { try { var q = JSON.parse(ls(QKEY) || '[]'); return Array.isArray(q) ? q : []; } catch (e) { return []; } }
    function setQueue(q) { try { if (q.length) localStorage.setItem(QKEY, JSON.stringify(q)); else localStorage.removeItem(QKEY); } catch (e) {} }
    function complete(id) { var s = st[id]; return !!(s && s.total && s.stored >= s.total); }
    function running(id) { return !!(prog[id] && prog[id].state === 'running') || !!(st[id] && st[id].running); }
    function pct(id) {
      var p = prog[id] && prog[id].state === 'running' ? prog[id] : st[id] && st[id].running ? { done: st[id].done || 0, total: st[id].total } : null;
      if(p && p.percent!=null)return p.percent;
      return p && p.total ? Math.min(99, Math.floor(p.done / p.total * 100)) : 0;
    }
    function btn(act, label, cls) { return '<button class="j-btn j-btn--sm ' + cls + '" type="button" data-act="' + act + '">' + label + '</button>'; }
    function draw(id) {
      var p = packs.filter(function (x) { return x.id === id; })[0], row = rows[id]; if (!p || !row) return;
      var s = st[id] || { stored: 0, total: p.files.length, bytes: 0 }, sub, acts, queued = queue().indexOf(id) >= 0;
      if (running(id)) {
        sub = size(p.bytes) + ' · جارٍ التنزيل';
        acts = '<span class="dl-pct" aria-live="polite">' + ar(pct(id)) + '٪</span>' + btn('cancel', 'إلغاء', 'j-btn--gray');
      } else if (complete(id)) {
        sub = size(s.bytes || p.bytes) + ' · منزّل';
        acts = btn('delete', 'حذف', 'j-btn--destructive');
      } else if (queued) {
        sub = size(p.bytes) + ' · بانتظار الدور';
        acts = btn('cancel', 'إلغاء', 'j-btn--gray');
      } else if (s.stored > 0) {
        sub = size(p.bytes) + ' · منزّل جزئيًا ' + ar(Math.max(1, Math.min(99, Math.floor((s.bytes || 0) / (p.bytes || 1) * 100)))) + '٪';  
        acts = btn('get', 'تنزيل', 'j-btn--secondary') + btn('delete', 'حذف', 'j-btn--destructive');
      } else {
        sub = size(p.bytes) + ' · غير منزّل';
        acts = btn('get', 'تنزيل', 'j-btn--secondary');
      }
      if (prog[id] && prog[id].state === 'error' && !running(id) && !complete(id)) sub = size(p.bytes) + ' · تعذّر التنزيل، تحقق من الاتصال';
      row.querySelector('.dl-state').textContent = sub;
      row.querySelector('.dl-acts').innerHTML = acts;
    }
    function drawAllBtn() {
      var b = $('dl-all'), q = queue();
      var left = packs.filter(function (p) { return !complete(p.id); });
      b.closest("li").hidden = !left.length && !q.length;
      b.textContent = q.length ? 'إيقاف تنزيل الكل' : 'تنزيل الكل';
    }
    function usage() {
      OFF.usage().then(function (u) {
        $('dl-used').textContent = size(u.bytes);
        $('dl-free').textContent = u.free ? 'المتاح على الجهاز: ' + size(u.free) : '';
      }).catch(function () {});
    }
    function refresh(id) {
      return OFF.status(id).then(function (s) { st[id] = s; draw(id); drawAllBtn(); }).catch(function () {});
    }
    function offlineCall(method, id) {
      return Promise.resolve().then(function () { return OFF[method](id); }).then(function (r) {
        if (r === false || (r && (r.error || r.ok === false || r.success === false || r.queued === false || r.removed === false))) throw Error(method);
      });
    }
    function failed() { UI.toast(en ? 'Could not complete the request' : 'تعذّر إكمال الطلب', {icon:'info'}); }
    function start(id, resume) {
      prog[id] = { state: 'running', done: (st[id] && st[id].stored) || 0, total: (st[id] && st[id].total) || 1 };
      draw(id);
      return offlineCall('download', id).catch(function () {
        prog[id] = { state: 'error' };
        setQueue(queue().filter(function (x) { return x !== id; }));
        draw(id); drawAllBtn(); failed();
        if (resume && queue().indexOf(id) < 0) resume();
      });
    }
     
    function nextInQueue() {
      var q = queue().filter(function (id) { return !complete(id); });
      setQueue(q);
      drawAllBtn();
      if (!q.length) return;
      if (packs.some(function (p) { return running(p.id); })) return;
      start(q[0], nextInQueue);
    }
    OFF.onProgress(function (e) {
      if (!e || !e.id) return;
      prog[e.id] = e;
      if (e.state === 'running') { draw(e.id); return; }
       
      setQueue(e.offline ? [] : queue().filter(function (id) { return id !== e.id; }));
      var p = packs.filter(function (x) { return x.id === e.id; })[0];
      refresh(e.id).then(function () {
        if (prog[e.id] !== e) return;
        draw(e.id);
        usage();
        if (e.state === 'done' && p) UI.toast('اكتمل تنزيل ' + p.title, { icon: 'check-circle' });
        if (e.state === 'error') UI.toast('تعذّر التنزيل، تحقق من الاتصال', { icon: 'wifi-off' });
        if (queue().indexOf(e.id) < 0) nextInQueue();
      });
    });
    $('dl-list').addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-act]'); if (!b) return;
      var id = b.closest('[data-pack]').getAttribute('data-pack'), act = b.getAttribute('data-act');
      var p = packs.filter(function (x) { return x.id === id; })[0]; if (!p) return;
      UI.haptic();
      if (act === 'get') {
        if (navigator.onLine === false) { UI.toast('لا يوجد اتصال بالإنترنت', { icon: 'wifi-off' }); return; }
        start(id);
      } else if (act === 'cancel') {
        setQueue(queue().filter(function (x) { return x !== id; }));
        if (running(id)) offlineCall('cancel', id).catch(failed); else { draw(id); drawAllBtn(); }
      } else if (act === 'delete') {
        UI.confirm({ title: 'حذف ' + p.title + '؟', text: 'ستُحذف ملفات هذا القسم من جهازك، ويمكنك تنزيلها مرة أخرى في أي وقت.', ok: 'حذف', destructive: true }).then(function (ok) {
          if (!ok) return;
          setQueue(queue().filter(function (x) { return x !== id; }));
          offlineCall('remove', id).then(function () { delete prog[id]; return refresh(id); }).then(usage).catch(failed);
        });
      }
    });
    $('dl-all').addEventListener('click', function () {
      UI.haptic();
      if (queue().length) {  
        var q = queue(); setQueue([]);
        q.forEach(function (id) { if (running(id)) offlineCall('cancel', id).catch(failed); else draw(id); });
        drawAllBtn();
        return;
      }
      var left = packs.filter(function (p) { return !complete(p.id); });
      if (!left.length) return;
      if (navigator.onLine === false) { UI.toast('لا يوجد اتصال بالإنترنت', { icon: 'wifi-off' }); return; }
      var bytes = left.reduce(function (a, p) { return a + p.bytes - ((st[p.id] && st[p.id].bytes) || 0); }, 0);
      UI.confirm({ title: 'تنزيل الكل؟', text: 'ستُنزَّل كل الأقسام (' + size(Math.max(bytes, 0)) + '). يُفضَّل الاتصال بشبكة Wi-Fi.', ok: 'تنزيل' }).then(function (ok) {
        if (!ok) return;
        setQueue(left.map(function (p) { return p.id; }));
        left.forEach(function (p) { draw(p.id); });
        left.forEach(function(p){start(p.id);});
      });
    });
    OFF.packs().then(function (list) {
      packs = list;
      if (!packs.length) return;
      $('dl-list').innerHTML = packs.map(function (p) {
        return '<li><div class="j-row dl-row" data-pack="' + p.id + '"><span class="j-row__icon" style="--c:var(--j-c-' + (COLORS[p.id] || 'gray') + ')">' + ic(p.icon || 'download') + '</span>' +
          '<span class="j-row__body"><span class="j-row__title"></span><span class="j-row__sub dl-desc"></span><span class="j-row__sub dl-state"></span></span><span class="dl-acts"></span></div></li>';
      }).join('');
      packs.forEach(function (p) {
        rows[p.id] = $('dl-list').querySelector('[data-pack="' + p.id + '"]');
        rows[p.id].querySelector('.j-row__title').textContent = p.title;
        rows[p.id].querySelector('.dl-desc').textContent = p.sub || '';
        draw(p.id);
      });
      section.hidden = false;
      drawAllBtn();
      usage();
      Promise.all(packs.map(function (p) { return refresh(p.id); })).then(nextInQueue);
    }).catch(function () {});
  })();

})();

 
(function(){
 var C=window.Capacitor,P=C&&C.Plugins&&C.Plugins.FawzOffline;if(!P||!P.downloadStatus)return;
 var box=document.createElement('section');box.className='j-section';box.setAttribute('data-no-i18n','');document.querySelector('main').appendChild(box);
 var en=window.JawnaSettings&&JawnaSettings.lang()==='en';
 var label=document.createElement('label');label.className='j-row';var wifi=document.createElement('input');wifi.type='checkbox';try { wifi.checked=localStorage.getItem('fawz.downloads.wifiOnly')==='1'; } catch (_) { wifi.disabled=true; }label.appendChild(document.createTextNode(en?'Wi-Fi only':'Wi-Fi فقط'));label.appendChild(wifi);box.appendChild(label);wifi.onchange=function(){
   try { localStorage.setItem('fawz.downloads.wifiOnly',wifi.checked?'1':'0'); }
   catch(e){ wifi.checked=!wifi.checked; JawnaUI.toast(en?'The change was not saved.':'لم يُحفظ التغيير',{icon:'info'}); }
 };
 var titles={mushaf:en?'Mushaf pages':'صفحات المصحف',hadith:en?'Hadith':'الأحاديث',mukhtasar:en?'Brief tafsir':'التفسير المختصر',tafsir:en?'Tafsir and translations':'التفاسير والترجمات','tafsir-extra':en?'Extended tafsir':'التفاسير المطولة',en:en?'English translation':'الترجمة الإنجليزية',tajweed:en?'Tajweed colors':'ألوان التجويد'};
 function title(id){return titles[id]||(/^audio-/.test(id)?(en?'Saved recitations':'التلاوات المحفوظة'):(en?'Saved files':'الملفات المحفوظة'));}
 var list=document.createElement('ul');list.className='j-list';box.appendChild(list);
 function draw(){P.downloadStatus().then(function(r){list.textContent='';(r.jobs||[]).filter(function(j){return j.state!=='cancelled';}).forEach(function(j){var li=document.createElement('li'),row=document.createElement('div');row.className='j-row';row.style.flexWrap='wrap';row.style.gap='8px';li.appendChild(row);list.appendChild(li);var text=document.createElement('span');text.className='j-row__body';text.textContent=title(j.id)+' · '+j.done+'/'+j.total+(j.percent!=null?' · '+j.percent+'%':'')+' · '+({running:en?'Downloading':'جارٍ التنزيل',paused:en?'Paused':'متوقف مؤقتًا',done:en?'Done':'مكتمل',error:en?'Failed':'تعذّر التنزيل'}[j.state]||j.state)+(j.error?' · '+j.error:'');row.appendChild(text);
 if(j.state!=='done')[(j.state==='running'?'pause':'resume'), 'cancel'].forEach(function(action){var b=document.createElement('button');b.className='j-btn j-btn--gray';b.type='button';b.textContent=action==='pause'?(en?'Pause':'إيقاف مؤقت'):action==='resume'?(en?'Resume':'متابعة'):(en?'Cancel':'إلغاء');b.onclick=function(){Promise.resolve().then(function(){return P.controlDownload({id:j.id,action:action});}).then(function(r){
   if(r===false||r&&(r.error||r.ok===false||r.success===false))throw Error(action);
   draw();
 }).catch(function(){JawnaUI.toast(en?'Could not complete the request':'تعذّر إكمال الطلب',{icon:'info'});});};row.appendChild(b);});});}).catch(function(){});}
 draw();setInterval(draw,2000);
})();
