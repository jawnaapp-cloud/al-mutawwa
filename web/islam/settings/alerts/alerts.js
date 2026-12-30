 
(function () {
  'use strict';
  function start() {
    var C = window.Capacitor;
    if (!C || !C.isNativePlatform || !C.isNativePlatform() || !C.getPlatform || C.getPlatform() !== 'android') { offPage(); return; }
    var P = C.Plugins && C.Plugins.JawnaAlarm;
    if (!P && C.registerPlugin) P = C.registerPlugin('JawnaAlarm');
    if (!P) { offPage(); return; }
    function en() { return window.JawnaSettings && JawnaSettings.lang ? JawnaSettings.lang() === 'en' : /^en/.test(document.documentElement.lang); }
    function t(ar, english) { return en() ? english : ar; }
    var entry = document.getElementById('alert-setup-entry'), banner = document.getElementById('alert-setup-banner');
    if (banner) banner.textContent = t('بعض التنبيهات قد لا تصل · اضغط للإعداد', 'Some alerts may not arrive · tap to set up');
    if (entry) { var et = entry.querySelector('.j-row__title'), es = entry.querySelector('.j-row__sub'); if (et) et.textContent = t('إعداد التنبيهات', 'Alert setup'); if (es) es.textContent = t('الأذونات واختبار الأذان', 'Permissions and adhan test'); }
    var panel = document.getElementById('alert-setup-panel'), status = document.getElementById('alert-setup-message');
    function message(ar, english) { if (status) status.textContent = t(ar, english); }
    function row(id, title, sub, method, toggle) {
      var li = document.createElement('li'), button = document.createElement(toggle ? 'label' : 'button');
      button.className = 'j-row';
      if (!toggle) button.type = 'button';
      button.innerHTML = '<span class="j-row__icon" style="--c:var(--j-c-emerald)"><svg class="ji" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-bell"/></svg></span><span class="j-row__body"><span class="j-row__title"></span><span class="j-row__sub"></span></span>';
      button.querySelector('.j-row__title').textContent = title;
      button.querySelector('.j-row__sub').textContent = sub;
      var value = document.createElement(toggle ? 'input' : 'span');
      value.id = 'alert-' + id;
      if (toggle) { value.type = 'checkbox'; value.className = 'j-switch'; value.setAttribute('aria-label', title); }
      else value.className = 'j-row__value';
      button.appendChild(value); li.appendChild(button);
      document.getElementById('alert-setup-list').appendChild(li);
      if (method) button.addEventListener(toggle ? 'change' : 'click', function () {
        var wanted = value.checked;
        if (toggle) value.disabled = true;
        Promise.resolve().then(function () { return toggle ? P.setFullScreenAdhan({ enabled: wanted }) : P[method](); }).then(function (r) {
          if (r === false || r && (r.error || r.ok === false || r.success === false || toggle && r.enabled === !wanted)) throw Error("refused");
          if (r && r.opened === false) message('تعذّر فتح الإعداد. افتحه من إعدادات الهاتف.', 'Could not open settings. Open them from phone settings.');
        }).catch(function () {
          if (toggle) value.checked = !wanted;
          message('تعذّر تغيير الإعداد', 'Could not change setting'); refresh();
        }).finally(function () { if (toggle) value.disabled = false; });
      });
      return li;
    }
    var fullRow, showLast;
    if (panel) {
      panel.hidden = false;
      document.querySelectorAll('[data-alert-title]').forEach(function (e) { e.textContent = t('إعداد التنبيهات', 'Alert setup'); });
      row('notifications', t('الإشعارات', 'Notifications'), t('اسمح بالتنبيهات على شاشة القفل', 'Allow alerts on the lock screen'), 'openNotificationSettings');
      row('exactAlarms', t('التنبيهات الدقيقة', 'Exact alarms'), t('وصول التنبيه في موعد الصلاة', 'Deliver alerts at prayer time'), 'openExactAlarmSettings');
      row('batteryUnrestricted', t('البطارية بلا قيود', 'Unrestricted battery'), t('اختر التطبيق ضمن التطبيقات غير المحسّنة', 'Choose the app in the list of apps without battery optimization'), 'openBatterySettings');
      fullRow = row('fullScreen', t('إذن الشاشة الكاملة', 'Full-screen permission'), t('مطلوب عند تفعيل شاشة الأذان الكاملة', 'Needed when full-screen adhan is enabled'), 'openFullScreenSettings');
      row('autostart', t('التشغيل في الخلفية', 'Background autostart'), '', 'openAutostartSettings');
      document.getElementById('alert-autostart').textContent = '↗';
      row('enabled', t('شاشة الأذان الكاملة', 'Full-screen adhan'), t('اختياري، متوقف افتراضيًا. إيقاف وكتم على شاشة القفل.', 'Optional, off by default. Stop and Mute on the lock screen.'), 'setFullScreenAdhan', true);
      var link = document.getElementById('alert-lock-link');
      link.textContent = t('إشعار الصلاة القادمة على شاشة القفل ←', 'Next-prayer lock-screen notice →');
       
      var lastLi = document.createElement('li'); lastLi.hidden = true; lastLi.innerHTML = '<div class="j-row"><span class="j-row__body" id="alert-last"></span></div>';
      link.closest('ul').appendChild(lastLi);
      showLast = function () { var A = window.JawnaAlarmCore; if (A && A.showLastAdhan) A.showLastAdhan(document.getElementById('alert-last'), lastLi); };
      document.getElementById('alert-test').textContent = t('اختبار التنبيه بعد ١٠ ثوانٍ', 'Test alert in 10 seconds');
      document.getElementById('alert-test').onclick = function () {
        var button = this; button.disabled = true;
        Promise.resolve().then(function () { return P.testAlert({ seconds: 10 }); }).then(function (r) {
          message(r.scheduled ? 'أقفل الشاشة الآن. يحترم الاختبار وضع الكتم وعدم الإزعاج.' : 'تعذّر جدولة الاختبار', r.scheduled ? 'Lock the screen now. The test respects mute and Do Not Disturb.' : 'Could not schedule test');
        }).catch(function () { message('تعذّر جدولة الاختبار', 'Could not schedule test'); }).finally(function () { button.disabled = false; });
      };
    }
    function refresh() {
      if (showLast) showLast();
      if (typeof P.getAlertStatus !== 'function') { if (banner) banner.hidden = true; message('حدّث التطبيق لإعداد التنبيهات', 'Update the app to configure alerts'); return; }
      Promise.resolve().then(function () { return P.getAlertStatus(); }).then(function (s) {
        if (entry) entry.hidden = false;
        if (banner) banner.hidden = !!(s.notifications && s.exactAlarms);  
        if (!panel) return;
        ['notifications', 'exactAlarms', 'batteryUnrestricted', 'fullScreen'].forEach(function (key) {
          var e = document.getElementById('alert-' + key); e.textContent = s[key] ? '✓' : '!'; e.style.color = s[key] ? '#268451' : '#b77900';
          e.setAttribute('aria-label', s[key] ? t('مفعّل', 'Enabled') : t('يحتاج إعدادًا', 'Needs setup'));
        });
        fullRow.hidden = s.sdk < 34;
        var tip = /huawei|honor/.test(s.brand) ? t('إدارة تشغيل التطبيقات: عطّل الإدارة التلقائية واسمح بالتشغيل التلقائي والثانوي والخلفية.', 'App launch: disable automatic management; allow auto-launch, secondary launch and background activity.') : /xiaomi|redmi|poco/.test(s.brand) ? t('فعّل التشغيل التلقائي واختر بلا قيود للبطارية.', 'Enable autostart and choose No restrictions for battery.') : /samsung/.test(s.brand) ? t('أضف التطبيق إلى التطبيقات التي لا تدخل في السكون.', 'Add the app to Never sleeping apps.') : /oppo|realme|oneplus/.test(s.brand) ? t('اسمح بالتشغيل التلقائي ونشاط الخلفية في إعدادات البطارية.', 'Allow autostart and background activity in battery settings.') : /vivo/.test(s.brand) ? t('اسمح بالتشغيل في الخلفية في مدير الأذونات.', 'Allow background startup in Permission manager.') : t('اسمح للتطبيق بالعمل في الخلفية من إعدادات الهاتف.', 'Allow the app to run in the background in phone settings.');
        document.getElementById('alert-autostart').parentNode.querySelector('.j-row__sub').textContent = tip;
        P.getFullScreenAdhan().then(function (r) { document.getElementById('alert-enabled').checked = r.enabled; }).catch(function () {});
      }).catch(function () { if (banner) banner.hidden = true; message('حدّث التطبيق لإعداد التنبيهات', 'Update the app to configure alerts'); });
    }
    refresh();
    document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });
  }
   
  function offPage() {
    var h = document.querySelector('[data-alert-title]'), panel = document.getElementById('alert-setup-panel'); if (!h || !panel) return;
    var e = window.JawnaSettings && JawnaSettings.lang ? JawnaSettings.lang() === 'en' : /^en/.test(document.documentElement.lang);
    function t(a, b) { return e ? b : a; }
    h.textContent = t('إعداد التنبيهات', 'Alert setup'); document.title = h.textContent + t(' · المطوع', ' · Al Mutawwa');   var nt = document.querySelector('.j-nav__title'); if (nt) nt.textContent = h.textContent;
    var bk = document.querySelector('.j-back span'); if (bk) bk.textContent = t('الإعدادات', 'Settings');
    panel.hidden = false; panel.textContent = '';
    var p = document.createElement('p'); p.className = 'j-section-footer'; p.style.cssText = 'font-size:1rem;margin:4px 0 14px';  
    p.textContent = t('إعداد الأذونات واختبار الأذان متاح في تطبيق أندرويد. على هذا الجهاز تُضبط تنبيهات الصلاة من التذكيرات.', 'Permission setup and the adhan test are in the Android app. On this device, set prayer alerts in Reminders.');
    var ul = document.createElement('ul'); ul.className = 'j-list has-icons'; var C2 = window.Capacitor, ios = !!(C2 && C2.getPlatform && C2.getPlatform() === 'ios');  
    [['/islam/reminders/', t('التذكيرات', 'Reminders'), 'bell', 'orange', (ios ? t('تُضبط لـ7 أيام: افتح التطبيق كل أسبوع', 'Set 7 days ahead: open the app weekly') : t('تنبيهات الصلاة على هذا الجهاز', 'Prayer alerts on this device'))], ['/islam/download/', t('حمّل التطبيق', 'Get the app'), 'download', 'green', t('اختبار الأذان والأذونات', 'Adhan test and permissions')]].forEach(function (x) { var li = document.createElement('li'), a = document.createElement('a'); a.className = 'j-row'; a.href = x[0]; var s = document.createElement('span'); s.className = 'j-row__body'; a.insertAdjacentHTML('beforeend', '<span class="j-row__icon" style="--c:var(--j-c-' + x[3] + ')"><svg class="ji" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-' + x[2] + '"/></svg></span>');   var tt = document.createElement('span'); tt.className = 'j-row__title'; tt.textContent = x[1]; s.appendChild(tt); var ss = document.createElement('span'); ss.className = 'j-row__sub'; ss.setAttribute('data-no-i18n', ''); ss.textContent = x[4]; s.appendChild(ss); a.appendChild(s); a.insertAdjacentHTML('beforeend', '<svg class="ji j-row__chev" aria-hidden="true"><use href="/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21#i-chevron-right"/></svg>');   li.appendChild(a); ul.appendChild(li); });
    panel.append(ul);   ul.style.marginTop = '8px';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
}());
