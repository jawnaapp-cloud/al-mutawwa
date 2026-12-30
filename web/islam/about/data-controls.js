 
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var S = window.JawnaSettings, UI = window.JawnaUI;
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  if (!$('h-data') || !S || !UI) return;
   
   
  var records = ('settings tabs widgets streak streak.seen streak.seen1 content.tr content.tr.auto ' +
    'inspire.favs inspire.filter today.quiz today.read today.hadithDay tools.filter qibla.vibrate qibla.place qmap.src qmap.layer ' +
    'mosques.radius mosques.last mosquemode.v1 fatwa.cc charity.cc adhan.options reminders ' +
    'prayer.log prayer.qada prayer.salahMig prayer.look prayer.atMosque prayer.mute prayer.mosqueMute ' +
    'water.v1 water.lastCustom ayahnotes.v1 ayahlists.v1 ramadan.v1 lab.water lab.athkar2 lab.fontplus lab.mosquemode ' +
    'font fontsections textscale textsections textlegacy pinchfont custompal blackdef quick onboard home.now ' +
    'place.area place.at place.autoUpd place.manual tasbih.session widgets.local.v1 tabs.look tabs.keep').split(' ');
  function owned(k) {
    return /^jawna-(adhan(-repeat|-sound)?|alarms|alarm-place|alarm-snooze|place|place-hint|adhkar-display|tafsir-selection)$/.test(k) ||
      (k.indexOf('jawna.') === 0 && records.indexOf(k.slice(6)) >= 0) ||
      (/^jawna\.(quran|hadith|adhkar|tasmee|hifz|zakat|books|hajj|words)\.[A-Za-z0-9_.:-]+$/.test(k) &&
       !/\.(micOk|native|nativeSync|fired|cache|audio|recordings?|bootc|datac)$/.test(k));
  }
  function myKeys(strict) {
    var out = [];
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (owned(k)) out.push(k); } } catch (e) { if (strict) throw e; }
    return out.sort();
  }
  $('r-export').addEventListener('click', function () {
    function failed(e) { if (!e || e.name !== 'AbortError') UI.toast(S.lang() === 'en' ? 'Could not export' : 'تعذّر التصدير', {icon:'warning'}); }
    try {
      var data = {}, keys = myKeys(true);
      if (!keys.length) return failed();
      keys.forEach(function (k) { data[k] = localStorage.getItem(k); if (data[k] == null) throw Error('missing'); });
      var file = { app: 'jawna-islam', format: 1, exportedAt: new Date().toISOString(), data: data };
      var blob = new Blob([JSON.stringify(file, null, 1)], { type: 'application/json' });
      var d = new Date(), name = 'jawna-islam-' + d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2) + '.json';
      if (navigator.canShare && navigator.share && window.File) {
        var f = new File([blob], name, { type: 'application/json' });
        if (navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: name }).then(function (r) { if (r === false || r && (r.error || r.ok === false || r.success === false)) failed(); }, failed); return; }
      }
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      UI.toast('تم تصدير ' + ar(Object.keys(data).length) + ' عنصرًا', { icon: 'download' });
    } catch (e) { failed(e); }
  });
  $('f-import').addEventListener('change', function () {
    var file = this.files && this.files[0]; this.value = '';
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) { UI.toast('الملف كبير جدًا', { icon: 'warning' }); return; }
    file.text().then(function (txt) {
      var j = JSON.parse(txt);
      if (!j || j.app !== 'jawna-islam' || !j.data || typeof j.data !== 'object') throw new Error('bad');
      var keys = Object.keys(j.data).filter(function (k) { return owned(k) && typeof j.data[k] === 'string'; });
      if (!keys.length) throw new Error('empty');
      return UI.confirm({ title: 'استيراد البيانات', text: 'سيُستبدل ' + ar(keys.length) + ' عنصرًا من إعداداتك وتقدّمك بما في الملف.', ok: 'استيراد' }).then(function (ok) {
        if (!ok) return;
        var written = 0, failed = false;
        keys.forEach(function (k) {
           
          if (k === 'jawna.ayahnotes.v1' || k === 'jawna.ayahlists.v1') { try { var inc = JSON.parse(j.data[k]), cur = JSON.parse(localStorage.getItem(k) || '[]'), by = {}; if (!Array.isArray(inc)) { failed = true; return; } if (!Array.isArray(cur)) cur = [];
            cur.concat(inc).forEach(function (r) { if (r && typeof r.id === 'string' && (!by[r.id] || (r.u || 0) > (by[r.id].u || 0))) by[r.id] = r; });
            var out = Object.keys(by).map(function (id) { return by[id]; }), text = JSON.stringify(out), old = localStorage.getItem(k);
            if (old) localStorage.setItem(k + '.bak', old); localStorage.setItem(k, text); written++; } catch (e) { failed = true; } return; }
          try { localStorage.setItem(k, j.data[k]); written++; } catch (e) { failed = true; } });
        if (failed || !written) {
          UI.toast(S.lang() === 'en' ? 'Import incomplete. Check the file and device storage.' : 'لم يكتمل الاستيراد. تحقق من الملف ومساحة الجهاز.', {icon:'warning'});
          return;
        }
        UI.toast('تم الاستيراد'); setTimeout(function () { location.reload(); }, 900);
      });
    }).catch(function () { UI.toast('هذا الملف ليس نسخة من بيانات التطبيق', { icon: 'warning' }); });
  });
  $('r-cache').addEventListener('click', function () {
    var done = function () { UI.toast('تم مسح الذاكرة المؤقتة', { icon: 'refresh' }); estimate(); };
    function failed() { UI.toast(S.lang() === 'en' ? 'Could not clear cache' : 'تعذّر مسح الذاكرة المؤقتة', {icon:'warning'}); }
    if (window.JawnaSW && JawnaSW.clearCaches) Promise.resolve().then(function () { return JawnaSW.clearCaches(); }).then(function (r) { if (r === false || r && (r.error || r.ok === false || r.success === false)) failed(); else done(); }, failed);
    else failed();
  });
  function estimate() {
    if (!navigator.storage || !navigator.storage.estimate) return;
    navigator.storage.estimate().then(function (e) { if (e && e.usage) $('v-cache').textContent = 'المساحة المستخدمة: ' + ar((e.usage / 1048576).toFixed(1)).replace('.', '٫') + ' ميغابايت'; }).catch(function () {});
  }
  estimate();
  $('r-wipe').addEventListener('click', function () {
    UI.confirm({ title: 'حذف كل البيانات؟', text: 'سيُحذف تقدّمك في القرآن والحفظ والأذكار والسلسلة والإعدادات من هذا الجهاز. لا يمكن التراجع، فصدّر نسخة أولًا إن أردت.', ok: 'حذف كل البيانات', destructive: true }).then(function (ok) {
      if (!ok) return;
      var erase = window.JawnaDeviceSave ? JawnaDeviceSave.erase() : Promise.resolve();
      return erase.then(function () {  
       
       
      try { localStorage.removeItem('jawna.lab.xsync'); } catch (_) {}
      var state = []; for (var i = 0; i < localStorage.length; i++) { var sk = localStorage.key(i); if (/^jawna\.(xsync|islam)\./.test(sk)) state.push(sk); }
      state.concat(myKeys()).forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
       
      ['jawna.ayahnotes.draft','jawna.ayahnotes.persist','jawna.alarm.nativeSrc','jawna.today.cache','jawna.place.fail','jawna.home.nomore','jawna.ayahnotes.v1.bak','jawna.ayahlists.v1.bak','jawna.alarm.newDraft','jawna.rem.newDraft','jawna.qmap.last','jawna.qmap.me','jawna.mosques.near'].forEach(function (k) { try { localStorage.removeItem(k); } catch (_) {} });
      var after = function () { location.href = '/islam/prayer/'; };
      if (window.JawnaSW) window.JawnaSW.clearCaches().then(after, after); else after();
      }, function () { UI.toast(window.JawnaSettings && JawnaSettings.lang() === 'en' ? 'Connect to delete the saved account first.' : 'اتصل بالإنترنت لحذف الحساب المحفوظ أولًا.'); });
    });
  });

})();

 
(function () {
  function run() {
    if ((document.documentElement.lang || '').slice(0, 2) !== 'ar') return;
    document.querySelectorAll('.ab-credits .j-row__sub').forEach(function (sub) {
      var w = document.createTreeWalker(sub, NodeFilter.SHOW_TEXT), list = [], n;
      while ((n = w.nextNode())) { if (!n.parentNode.closest('bdi') && /[A-Za-z]/.test(n.nodeValue)) list.push(n); }
      list.forEach(function (t) {
        var re = /\(?[A-Za-z][A-Za-z0-9.+\-\/]*(?: [A-Za-z0-9][A-Za-z0-9.+\-\/]*)*\)?/g, s = t.nodeValue, m, last = 0, f = document.createDocumentFragment();
        while ((m = re.exec(s))) {
          var v = m[0]; if (v[0] === '(' && v[v.length - 1] !== ')') { v = v.slice(1); m.index++; } if (v[v.length - 1] === ')' && v[0] !== '(') v = v.slice(0, -1); v = v.replace(/\.$/, '');  
          if (m.index > last) f.appendChild(document.createTextNode(s.slice(last, m.index)));
          var b = document.createElement('bdi'); b.dir = 'ltr'; b.textContent = v; if (v.length < 24) b.style.whiteSpace = 'nowrap'; f.appendChild(b); last = m.index + v.length;
        }
        if (!last) return; if (last < s.length) f.appendChild(document.createTextNode(s.slice(last))); t.parentNode.replaceChild(f, t);
      });
      sub.querySelectorAll('a').forEach(function (a) { if (!/[\u0600-\u06FF]/.test(a.textContent)) { a.dir = 'ltr'; a.style.unicodeBidi = 'isolate'; } });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
