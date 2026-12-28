 
 
 
(function (root) {
  'use strict';
  var d = document, L = root.JawnaQiblaLive, btn = d.getElementById('cam');
  if (!L || !btn) return;
  var md = navigator.mediaDevices;
  if (!md || !md.getUserMedia) return;
  var T = L.T, ar = L.ar, C = root.Capacitor;
  var platform = C && C.isNativePlatform && C.isNativePlatform() && C.getPlatform ? C.getPlatform() : 'web';
  var EN = T('a', 'e') === 'e';

   
   
  function canUse() {
    

    if (platform === 'web') { var pp = d.permissionsPolicy || d.featurePolicy; return Promise.resolve(!!(pp && pp.allowsFeature && pp.allowsFeature('camera'))); }
    var P = C.Plugins && C.Plugins.FawzHeading;
    if (!P || !P.start) return Promise.resolve(false);
    return P.start().then(function (r) { return !!(r && r.camera); }, function () { return false; });
  }
  canUse().then(function (ok) {
    if (!ok) return;
    d.getElementById('cam-l').textContent = T('القبلة بالكاميرا', 'Camera Qibla');
    btn.hidden = false;
    btn.addEventListener('click', open);
  });

  var css = '.qcam{position:fixed;inset:0;z-index:1000;background:#000;color:#fff;overflow:hidden;touch-action:none}' +
    '.qcam video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +
    '.qcam-shade{position:absolute;inset:0;background:linear-gradient(#0009,#0000 22%,#0000 70%,#000a);pointer-events:none}' +
    '.qcam-x{position:absolute;top:calc(env(safe-area-inset-top) + 12px);inset-inline-end:14px;width:44px;height:44px;border-radius:50%;border:0;background:#0008;color:#fff;font-size:26px;line-height:44px;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}' +
    '.qcam-status{position:absolute;top:calc(env(safe-area-inset-top) + 70px);left:0;right:0;text-align:center;font-size:24px;font-weight:800;text-shadow:0 1px 6px #000a}' +
    '.qcam-sub{position:absolute;top:calc(env(safe-area-inset-top) + 106px);left:16px;right:16px;text-align:center;font-size:15px;opacity:.9;text-shadow:0 1px 4px #000a}' +
    '.qcam-line{position:absolute;top:0;bottom:0;left:50%;width:2px;margin-left:-1px;background:#fff6}' +
    '.qcam-mark{position:absolute;top:50%;left:0;width:84px;height:84px;margin:-42px 0 0 -42px;border-radius:50%;display:grid;place-items:center;background:#0006;border:3px solid #f1d58e;box-shadow:0 0 0 0 #34c75900;transition:background .2s,border-color .2s,box-shadow .2s;will-change:transform}' +
    '.qcam.on .qcam-mark{border-color:#34c759;background:#34c75955;box-shadow:0 0 0 10px #34c75944}' +
    '.qcam-mark svg{width:46px;height:46px}' +
    '.qcam-edge{direction:ltr;unicode-bidi:isolate;position:absolute;top:50%;width:56px;height:56px;margin-top:-28px;border-radius:50%;background:#000a;display:none;place-items:center;font-size:30px;font-weight:800}' +
    '.qcam-edge.l{left:12px}.qcam-edge.r{right:12px}.qcam-edge.show{display:grid}' +
    '.qcam-note{position:absolute;bottom:calc(env(safe-area-inset-bottom) + 18px);left:16px;right:16px;text-align:center;font-size:13px;opacity:.85}' +
    '.qcam-err{position:absolute;inset:auto 20px 45% 20px;text-align:center;font-size:17px;line-height:1.6}';
  var KAABA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7 12 4l8 3v11l-8 3-8-3Z" fill="#1c1c1e" stroke="#3a3a3c" stroke-width=".6"/><path d="M4 9.6 12 6.6l8 3" fill="none" stroke="#e2bf6a" stroke-width="1.6"/><rect x="13.3" y="13" width="2.4" height="4.6" rx=".6" fill="#e2bf6a"/></svg>';

  var el, video, stream, raf = 0, shown = null, on = false, own = null, hfov = 53;  
  function sinkStyle() { if (d.getElementById('qcam-css')) return; var s = d.createElement('style'); s.id = 'qcam-css'; s.textContent = css; d.head.appendChild(s); }

  function open() {
    sinkStyle();
    el = d.createElement('div'); el.className = 'qcam'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('data-no-i18n', '');
    el.innerHTML = '<video playsinline muted autoplay></video><div class="qcam-shade"></div><div class="qcam-line"></div>' +
      '<div class="qcam-mark">' + KAABA + '</div><div class="qcam-edge l">‹</div><div class="qcam-edge r">›</div>' +
      '<div class="qcam-status" aria-live="polite"></div><div class="qcam-sub"></div>' +
      '<button class="qcam-x" type="button" aria-label="' + T('إغلاق', 'Close') + '">×</button>' +
      '<p class="qcam-note">' + T('ارفع الجوال أمامك. الكاميرا للعرض فقط: لا تُسجَّل ولا تُحفظ ولا تُرسل.', 'Hold the phone up in front of you. The camera is only shown: nothing is recorded, saved or sent.') + '</p>';
    d.body.appendChild(el); root.FawzQcamOpen = true;
    video = el.querySelector('video');
    el.querySelector('.qcam-x').addEventListener('click', close);
    d.addEventListener('visibilitychange', onVis);
    md.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }).then(function (s) {
      stream = s; video.srcObject = s; var p = video.play(); if (p && p.catch) p.catch(function () {});
    }, function () {
      var e = d.createElement('p'); e.className = 'qcam-err';
      e.textContent = T('تعذّر فتح الكاميرا. اسمح للتطبيق باستخدام الكاميرا من إعدادات الجوال، أو استخدم البوصلة.', 'Could not open the camera. Allow camera access in the phone settings, or use the compass.');
      el.appendChild(e);
    });
     
    if (platform !== 'ios' && 'ondeviceorientationabsolute' in root) { own = null; root.addEventListener('deviceorientationabsolute', onAbs); }
    raf = requestAnimationFrame(tick);
  }
  function onAbs(e) {
    if (e.alpha == null || e.beta == null) return;
    var a = e.alpha * Math.PI / 180, b = e.beta * Math.PI / 180, g = (e.gamma || 0) * Math.PI / 180;
    var rA = -Math.cos(a) * Math.sin(g) - Math.sin(a) * Math.sin(b) * Math.cos(g), rB = -Math.sin(a) * Math.sin(g) + Math.cos(a) * Math.sin(b) * Math.cos(g);
    own = (Math.atan2(rA, rB) * 180 / Math.PI + L.decl() + 720) % 360;  
  }
  function onVis() { if (d.hidden) close(); }
  function close() {
    cancelAnimationFrame(raf); raf = 0;
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null;
    root.removeEventListener('deviceorientationabsolute', onAbs);
    d.removeEventListener('visibilitychange', onVis);
    if (el) el.remove(); el = null; shown = null; on = false; root.FawzQcamOpen = false;
  }
  function haptic() {
    L.buzz([30, 40, 30]);
    try { var H = C && C.Plugins && C.Plugins.Haptics; if (H && H.notification) H.notification({ type: 'SUCCESS' }); } catch (e) {}
  }
  function visibleFov() {
    var W = el.clientWidth, H = el.clientHeight, vw = video.videoWidth, vh = video.videoHeight;
    if (!vw || !vh) return 40;
    var s = Math.max(W / vw, H / vh), frac = Math.min(1, (W / s) / vw), full = vw < vh ? hfov : 2 * Math.atan(Math.tan(hfov * Math.PI / 360) * vw / vh) * 180 / Math.PI;
    return 2 * Math.atan(frac * Math.tan(full * Math.PI / 360)) * 180 / Math.PI;
  }
  function tick() {
    raf = requestAnimationFrame(tick);
    if (!el) return;
    var h = own != null ? own : L.heading(), st = el.querySelector('.qcam-status'), sub = el.querySelector('.qcam-sub');
    if (h == null) { st.textContent = T('جارٍ تشغيل البوصلة…', 'Starting the compass…'); return; }
    shown = shown == null ? h : (shown + (((h - shown + 540) % 360) - 180) * 0.2 + 360) % 360;  
    var off = (((L.qibla() - shown) + 540) % 360) - 180, abs = Math.abs(off), W = el.clientWidth, fov = visibleFov();
    var x = W / 2 + off * (W / fov), mark = el.querySelector('.qcam-mark'), inView = abs < fov / 2;
    mark.style.transform = 'translateX(' + Math.max(-60, Math.min(W + 60, x)).toFixed(1) + 'px)';
    mark.style.opacity = inView ? 1 : 0;
    el.querySelector('.qcam-edge.l').classList.toggle('show', !inView && off < 0);
    el.querySelector('.qcam-edge.r').classList.toggle('show', !inView && off > 0);
    var now = on ? abs <= 5 : abs <= 3;
    if (now && !on) haptic();
    on = now; el.classList.toggle('on', on);
    if (on) { st.textContent = T('أنت باتجاه القبلة', 'You are facing the Qibla'); sub.textContent = ''; }
    else {
      var n = Math.round(abs) + '°';
      st.textContent = off > 0 ? T('استدر يمينًا ', 'Turn right ') + (EN ? n : ar(n)) : T('استدر يسارًا ', 'Turn left ') + (EN ? n : ar(n));
      sub.textContent = T('حتى تصبح الكعبة في منتصف الشاشة', 'until the Kaaba is in the middle of the screen');
    }
  }
})(window);
