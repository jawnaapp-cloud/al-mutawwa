 
(function (root) {
  'use strict';
  var KEY = 'jawna.adhan.options', active = null, feedback = null, previewButton = null;
  var voices = [
    { id: 'adam', ar: 'الأذان · تسجيل آدم', en: 'Adhan · Adam recording', src: '/alarm/adhan.mp3', short: 30, credit: 'Adam-synagda · CC0', url: 'https://commons.wikimedia.org/wiki/File:Beautiful_adhan.ogg' },
  ];
   
  function field(id, ar, en, author, number, title, version) {
    voices.push({ id: id, ar: ar, en: en, src: '/islam/alarm/audio/' + id + '.mp3', short: 30,
      credit: author + ' · ' + title, url: 'https://freesound.org/people/' + author + '/sounds/' + number + '/',
      license: version ? 'CC BY ' + version : 'CC0',
      terms: 'https://creativecommons.org/' + (version ? 'licenses/by/' + version : 'publicdomain/zero/1.0') + '/' });
  }
  field('kaga', 'كاغا · اليابان', 'Kaga · Japan', 'bagustris', 508441, 'adzan-forest.mp3');
  field('colombo', 'كولومبو · سريلانكا', 'Colombo · Sri Lanka', '3bagbrew', 345029, 'evening call to prayer');
  field('hamtramck', 'هامترامك · أمريكا', 'Hamtramck · USA', 'RJStefanski', 255231, 'Islamic Call to Prayer (Dhuhr Adhan Audiophile Field Recording from Hamtramck, MI 96 kHz 24 Bit Stereo).wav', '3.0');
  function en() { return root.JawnaSettings && root.JawnaSettings.lang() === 'en'; }
  function T(ar, eng) { return en() ? eng : ar; }
  function get() {
    var s; try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { s = {}; }
    return { voice: voices.some(function (v) { return v.id === s.voice; }) ? s.voice : 'adam', length: s.length === 'short' ? 'short' : 'full', vibrate: s.vibrate === true };
  }
  function selected() { var s = get(); return voices.filter(function (v) { return v.id === s.voice; })[0]; }
  function save(s) {
    stop();
    try { localStorage.setItem(KEY, JSON.stringify(s)); return true; }
    catch (_) {
      if (root.JawnaUI) root.JawnaUI.toast(T('لم يُحفظ التغيير', 'The change was not saved.'), {icon:'info'});
      return false;
    }
  }
  function pulse() {
    var P = root.Capacitor && root.Capacitor.Plugins, H = P && P.Haptics;
    try { if (H && H.vibrate) { Promise.resolve(H.vibrate({ duration: 350 })).catch(function () {}); } else if (navigator.vibrate) navigator.vibrate([350, 150, 350]); } catch (_) {}
  }
  function startFeedback() {
    if (!get().vibrate) return function () {};
    pulse(); var timer = setInterval(function () { if (!document.hidden) pulse(); }, 2500), ended = false;
    return function () { if (ended) return; ended = true; clearInterval(timer); try { if (navigator.vibrate) navigator.vibrate(0); } catch (_) {} };
  }
  function stop() { if (active) { var a = active; active = null; a.onended = a.onerror = a.ontimeupdate = null; a.pause(); a.removeAttribute('src'); a.load(); } if (feedback) { feedback(); feedback = null; } if (previewButton) { previewButton.textContent = T('تجربة الصوت', 'Preview sound'); previewButton = null; } }
  function preview(button) {
    if (active) { stop(); button.textContent = T('تجربة الصوت', 'Preview sound'); return; }
    var opts = get(), v = selected(), a = new Audio(v.src); if(root.FawzAudioFocus)root.FawzAudioFocus.acquire(a,stop); active = a; previewButton = button;
    var reset = function () { if (active !== a) return; stop(); button.textContent = T('تجربة الصوت', 'Preview sound'); };
    a.onended = reset; a.onerror = function () { if (active !== a) return; reset(); if (root.JawnaUI) root.JawnaUI.toast(T('تعذر تشغيل التسجيل. حاول مرة أخرى.', 'Could not play this recording. Try again.'), { icon: 'info' }); };
    a.ontimeupdate = function () { if (opts.length === 'short' && a.currentTime >= v.short) reset(); };
    button.textContent = T('إيقاف التجربة', 'Stop preview'); feedback = startFeedback();
    var failed = a.onerror;
    try { var p = a.play(); if (p && p.catch) p.catch(failed); } catch (_) { failed(); }
  }
  function mount() {
    var host = document.getElementById('adhan-options'); if (!host) return;
    host.setAttribute('data-no-i18n', '');
     
    if (!document.getElementById('adhan-opt-css')) { var st = document.createElement('style'); st.id = 'adhan-opt-css'; st.textContent = '#adhan-options .j-row{gap:12px}#adhan-options .j-row>select{flex:0 1 auto;field-sizing:content;min-width:0;max-width:62%;font:inherit;color:var(--j-label-2,#aaa);background:transparent no-repeat right center/12px url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 12 12\' fill=\'none\' stroke=\'%238e8e93\' stroke-width=\'1.6\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M3 4.5 6 2l3 2.5M3 7.5 6 10l3-2.5\'/%3E%3C/svg%3E");border:0;border-radius:0;-webkit-appearance:none;appearance:none;padding:6px 18px 6px 0;text-align:end;text-align-last:end;text-overflow:ellipsis;white-space:nowrap;overflow:hidden}[dir=rtl] #adhan-options .j-row>select{background-position:left center;padding:6px 0 6px 18px}#adhan-options .j-row>select option{color:initial;background:initial}#adhan-options details>summary{list-style:none;display:inline-flex;align-items:center;gap:8px;cursor:pointer;min-height:32px}#adhan-options details>summary::-webkit-details-marker{display:none}#adhan-options details>summary::after{content:\'\';width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);margin-top:-4px;transition:transform .2s}#adhan-options details[open]>summary::after{transform:rotate(-135deg);margin-top:3px}'; document.head.appendChild(st); }
    var s = get();
    host.innerHTML = '<h3 class="j-section-header">' + T('صوت الأذان داخل التطبيق', 'In-app adhan sound') + '</h3>' +
      '<div class="j-list"><label class="j-row"><span class="j-row__body">' + T('التسجيل', 'Recording') + '</span><select id="adhan-voice"></select></label>' +
      '<label class="j-row"><span class="j-row__body">' + T('المدة', 'Length') + '</span><select id="adhan-length"><option value="full">' + T('كامل', 'Full') + '</option><option value="short">' + T('قصير · 30 ثانية', 'Short · 30 seconds') + '</option></select></label>' +
      '<label class="j-row"><span class="j-row__body">' + T('اهتزاز داخل التطبيق', 'In-app vibration') + '</span><input id="adhan-vibration" class="j-switch is-tinted" type="checkbox" role="switch"></label>' +
      '<button id="adhan-preview" class="j-row" type="button">' + T('تجربة الصوت', 'Preview sound') + '</button></div>' +
      '<p class="j-section-footer">' + T('هذه الخيارات للأذان والتجربة داخل التطبيق. تنبيه التطبيق المغلق واهتزازه يتبعان إعدادات الهاتف.', 'These choices apply to the in-app adhan and preview. Closed-app alerts and vibration follow phone settings.') + '</p>' +
      '<details class="j-section-footer"><summary>' + T('مصادر التسجيلات', 'Recording credits') + '</summary><p><a href="' + voices[0].url + '">Adam-synagda · Beautiful adhan</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></p><p>' + T('حُوّلت التسجيلات إلى MP3 أحادي القناة. الخيار القصير يوقفها عند 30 ثانية.', 'Converted to mono MP3. The Short option stops at 30 seconds.') + '</p></details>';
    var voice = document.getElementById('adhan-voice'), length = document.getElementById('adhan-length'), vib = document.getElementById('adhan-vibration'), button = document.getElementById('adhan-preview');
    voices.forEach(function (v) { var option = document.createElement('option'); option.value = v.id; option.textContent = en() ? v.en : v.ar; voice.appendChild(option); });
    var credits = host.querySelector('details');
    voices.slice(2).forEach(function (v) {
      var row = document.createElement('p'), link = document.createElement('a'), license = document.createElement('a');
      row.dir = 'ltr'; link.href = v.url; link.textContent = v.credit;
      license.href = v.terms; license.textContent = v.license;
      row.append(link, ' · ', license); credits.appendChild(row);
    });
    var edit = document.createElement('p');
    edit.textContent = T('تسجيلات ميدانية مع أصوات المحيط. عُدّل مستوى الصوت ورُشّحت الترددات المنخفضة وقُصّت بداية تسجيل هامترامك.', 'Field recordings include ambient sounds. Levels adjusted and bass filtered. Opening ambience trimmed in Hamtramck.');
    credits.appendChild(edit);
    voice.value = s.voice; length.value = s.length; vib.checked = s.vibrate;
    function changed(e) {
      var fresh = get();
      if (e.target === voice) fresh.voice = voice.value;
      if (e.target === length) fresh.length = length.value;
      if (e.target === vib) fresh.vibrate = vib.checked;
      if (!save(fresh)) {
        var old = get(); voice.value = old.voice; length.value = old.length; vib.checked = old.vibrate;
        e.stopPropagation();
      } else {
        voice.value = fresh.voice; length.value = fresh.length; vib.checked = fresh.vibrate;
      }
      button.textContent = T('تجربة الصوت', 'Preview sound'); }
    voice.addEventListener('change', changed); length.addEventListener('change', changed); vib.addEventListener('change', changed); button.addEventListener('click', function () { preview(button); });
  }
  root.JawnaAdhan = { get: get, selected: selected, startFeedback: startFeedback, stopPreview: stop, mount: mount };
  root.addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})(window);
