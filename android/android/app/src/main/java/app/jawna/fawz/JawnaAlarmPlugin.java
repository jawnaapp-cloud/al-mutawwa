package app.jawna.fawz;

import android.Manifest;
import app.jawna.fawz.dream.*;
import android.app.AlarmManager;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import androidx.core.app.NotificationManagerCompat;
import android.provider.Settings;
import android.webkit.WebView;
import com.getcapacitor.Bridge;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginHandle;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.lang.ref.WeakReference;
import org.json.JSONArray;
import org.json.JSONObject;



@CapacitorPlugin(name = "JawnaAlarm", permissions = { @Permission(strings = { Manifest.permission.POST_NOTIFICATIONS }, alias = "display") })
public class JawnaAlarmPlugin extends Plugin {

    private static WeakReference<JawnaAlarmPlugin> current = new WeakReference<>(null);

    @Override
    public void load() {
        current = new WeakReference<>(this);
         
        FallbackLauncher.restore(getContext());
    }

    @PluginMethod
    public void isTv(PluginCall call) {
        android.app.UiModeManager manager = (android.app.UiModeManager)getContext().getSystemService(android.content.Context.UI_MODE_SERVICE);
        JSObject result = new JSObject();
        result.put("isTv", manager != null && manager.getCurrentModeType() == android.content.res.Configuration.UI_MODE_TYPE_TELEVISION);
        call.resolve(result);
    }

    @PluginMethod
    public void setAlarms(PluginCall call) {
        JSArray list = call.getArray("alarms", new JSArray());
        AlarmScheduler.save(getContext(), list);
        AlarmService.ensureChannels(getContext());  
        resolveScheduled(call);
    }

    @PermissionCallback
    private void afterPermission(PluginCall call) {
        resolveScheduled(call);
    }

    private void resolveScheduled(PluginCall call) {
        int n = AlarmScheduler.scheduleAll(getContext());
        JSObject r = new JSObject();
        r.put("scheduled", n);
        r.put("granted", Build.VERSION.SDK_INT < 33 || getPermissionState("display") == PermissionState.GRANTED);
        r.put("exact", exactAllowed(getContext()));
        r.put("gentle", true);  
        r.put("quiet", true);  
        call.resolve(r);
    }

     
    @PluginMethod
    public void gentle(PluginCall call) {
        JSObject r = new JSObject();
        r.put("gentle", true);
        call.resolve(r);
    }

     
    @PluginMethod
    public void quiet(PluginCall call) {
        JSObject r = new JSObject();
        r.put("quiet", true);
        call.resolve(r);
    }

    @PluginMethod
    public void stopRinging(PluginCall call) {
        String id = call.getString("id", AlarmService.ringingId);
        if (id != null && id.equals(AlarmService.ringingId)) AlarmService.stop(getContext());
        call.resolve();
    }

    @PluginMethod
    public void snooze(PluginCall call) {
        String id = call.getString("id", AlarmService.ringingId);
        AlarmService.snoozeAlarm(getContext(), id);
        JSObject r = new JSObject();
        JSONObject alarm = id == null ? null : AlarmScheduler.find(getContext(), id);
        r.put("at", System.currentTimeMillis() + (alarm == null ? 0 : alarm.optInt("snoozeMinutes", 0)) * 60_000L);
        call.resolve(r);
    }

    @PluginMethod
    public void getRinging(PluginCall call) {
        JSObject r = new JSObject();
        r.put("nativeUi", true);
        if (AlarmService.ringingId != null) r.put("id", AlarmService.ringingId);
        call.resolve(r);
    }

    @PluginMethod
    public void permissionsStatus(PluginCall call) {
        Context c = getContext();
        JSObject r = new JSObject();
        r.put("notifications", NotificationManagerCompat.from(c).areNotificationsEnabled());
        r.put("exact", exactAllowed(c));
        r.put("fullScreen", fullScreenAllowed(c));
        PowerManager pm = (PowerManager)c.getSystemService(Context.POWER_SERVICE);
        r.put("battery", Build.VERSION.SDK_INT < 23 || (pm != null && pm.isIgnoringBatteryOptimizations(c.getPackageName())));
        r.put("sdk", Build.VERSION.SDK_INT);
        call.resolve(r);
    }

    @PluginMethod
    public void openPermission(PluginCall call) {
        String which = call.getString("which", "");
        if ("notifications".equals(which)) {
            if (Build.VERSION.SDK_INT >= 33 && getPermissionState("display") == PermissionState.PROMPT) {
                requestPermissionForAlias("display", call, "permissionOpened");
            } else openAppSettings(call);
            return;
        }
        if ("exact".equals(which)) { openExactAlarmSettings(call); return; }
        if ("fullScreen".equals(which)) { openFullScreenSettings(call); return; }
        if ("battery".equals(which)) { openBatterySettings(call); return; }
        call.resolve();
    }

    @PermissionCallback
    private void permissionOpened(PluginCall call) { call.resolve(); }

    @PluginMethod
    public void pendingActions(PluginCall call) {
        JSObject r = new JSObject();
        try { r.put("actions", new JSONArray(AlarmScheduler.prefs(getContext()).getString("actions", "[]"))); }
        catch (Exception ignored) { r.put("actions", new JSONArray()); }
        call.resolve(r);
    }

    static void action(Context c, String id, String kind, long at, int count) {
        if (id == null || id.startsWith("adhan-")) return;
        try {
            JSONArray list = new JSONArray(AlarmScheduler.prefs(c).getString("actions", "[]"));
            JSONObject a = new JSONObject().put("id", id).put("kind", kind).put("at", at).put("count", count)
                .put("token", java.util.UUID.randomUUID().toString());
            list.put(a);
            while (list.length() > 100) list.remove(0);
            AlarmScheduler.prefs(c).edit().putString("actions", list.toString()).apply();
            JawnaAlarmPlugin p = current.get();
            if (p != null) p.notifyListeners("alarmAction", new JSObject(a.toString()), true);
        } catch (Exception ignored) { }
    }

    static boolean fullScreenAllowed(Context c) {
        if (Build.VERSION.SDK_INT < 34) return true;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        return nm != null && nm.canUseFullScreenIntent();
    }

    @PluginMethod
    public void fullScreenStatus(PluginCall call) {
        JSObject r = new JSObject();
        r.put("allowed", fullScreenAllowed(getContext()));
        call.resolve(r);
    }

     
    private boolean launch(Intent intent) {
        try { getContext().startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return true; }
        catch (Exception ignored) { return false; }
    }
    private Intent details() { return new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName())); }
    private Intent notifications() {
        return Build.VERSION.SDK_INT >= 26 ? new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName()) : details();
    }
    private void opened(PluginCall call, boolean ok) { JSObject r = new JSObject(); r.put("opened", ok); call.resolve(r); }

     
    private android.content.ComponentName autoComponent() { return new android.content.ComponentName(getContext(), "app.jawna.fawz.auto.QuranLibraryService"); }
    @PluginMethod public void getAutoStatus(PluginCall call) {
        boolean enabled = false;
        try { enabled = getContext().getPackageManager().getComponentEnabledSetting(autoComponent()) == android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_ENABLED; } catch (Exception ignored) { }
        JSObject r = new JSObject(); r.put("enabled", enabled); call.resolve(r);
    }
    @PluginMethod public void setAutoEnabled(PluginCall call) {
        try {
            boolean enabled = Boolean.TRUE.equals(call.getBoolean("enabled", false));
            getContext().getPackageManager().setComponentEnabledSetting(autoComponent(), enabled ? android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_ENABLED : android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_DISABLED, android.content.pm.PackageManager.DONT_KILL_APP);
            if (!enabled) getContext().stopService(new Intent().setComponent(autoComponent()));
        } catch (Exception ignored) { }
        getAutoStatus(call);
    }

     
     
    @PluginMethod public void getDreamDigits(PluginCall call) {
        String digits = "latin";
        try { if ("arabic".equals(getContext().getSharedPreferences("fawz_dream", android.content.Context.MODE_PRIVATE).getString("digits", "latin"))) digits = "arabic"; } catch (Exception ignored) { }
        JSObject r = new JSObject(); r.put("digits", digits); call.resolve(r);
    }
    @PluginMethod public void setDreamDigits(PluginCall call) {
        try { getContext().getSharedPreferences("fawz_dream", android.content.Context.MODE_PRIVATE).edit().putString("digits", "arabic".equals(call.getString("digits")) ? "arabic" : "latin").apply(); } catch (Exception ignored) { }
        getDreamDigits(call);
    }
    @PluginMethod public void installSource(PluginCall call) {
        boolean fromPlay = false;
        try {
            android.content.pm.PackageManager pm = getContext().getPackageManager();
            String pkg = getContext().getPackageName();
            String installer = Build.VERSION.SDK_INT >= 30 ? pm.getInstallSourceInfo(pkg).getInstallingPackageName() : pm.getInstallerPackageName(pkg);
            fromPlay = "com.android.vending".equals(installer);
        } catch (Exception ignored) { }
        JSObject r = new JSObject(); r.put("fromPlay", fromPlay); r.put("sdk", Build.VERSION.SDK_INT); call.resolve(r);
    }
    private android.content.ComponentName dreamComponent() { return new android.content.ComponentName(getContext(), "app.jawna.fawz.dream.FawzDream"); }
    @PluginMethod public void getDreamStatus(PluginCall call) {
        boolean enabled = false;
        try { enabled = getContext().getPackageManager().getServiceInfo(dreamComponent(), android.content.pm.PackageManager.MATCH_DISABLED_COMPONENTS).enabled; } catch (Exception ignored) { }
        JSObject r = new JSObject(); r.put("enabled", enabled); call.resolve(r);
    }
    @PluginMethod public void setDreamEnabled(PluginCall call) {
        try { getContext().getPackageManager().setComponentEnabledSetting(dreamComponent(), Boolean.TRUE.equals(call.getBoolean("enabled", false)) ? android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_ENABLED : android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_DISABLED, android.content.pm.PackageManager.DONT_KILL_APP); } catch (Exception ignored) { }
        getDreamStatus(call);
    }
    @PluginMethod public void openDreamSettings(PluginCall call) { opened(call, launch(new Intent(Settings.ACTION_DREAM_SETTINGS)) || launch(new Intent(Settings.ACTION_DISPLAY_SETTINGS))); }
     
    @PluginMethod public void getDreamFallbackStatus(PluginCall call) {
        JSObject r = new JSObject();
        r.put("enabled", FallbackLauncher.enabled(getContext()));
         
        boolean force = false, battery = Build.VERSION.SDK_INT < 23;
        try { force = getContext().getSharedPreferences("fawz_dream", android.content.Context.MODE_PRIVATE).getBoolean("forceFallback", false); } catch (Exception ignored) { }
        try { PowerManager pm = (PowerManager)getContext().getSystemService(Context.POWER_SERVICE); battery = battery || (pm != null && pm.isIgnoringBatteryOptimizations(getContext().getPackageName())); } catch (Exception ignored) { }
        r.put("force", force); r.put("batteryExempt", battery);
        r.put("systemDreamAvailable", DeviceCompatibilityHelper.isSystemDreamAvailable(getContext()));
        r.put("overlayGranted", FallbackLauncher.overlayGranted(getContext()));
        r.put("brand", DeviceCompatibilityHelper.brand()); call.resolve(r);
    }
     
    @PluginMethod public void setDreamForceFallback(PluginCall call) {
        try { getContext().getSharedPreferences("fawz_dream", android.content.Context.MODE_PRIVATE).edit().putBoolean("forceFallback", Boolean.TRUE.equals(call.getBoolean("enabled", false))).apply(); } catch (Exception ignored) { }
        getDreamFallbackStatus(call);
    }
    @PluginMethod public void setDreamFallbackEnabled(PluginCall call) {
        FallbackLauncher.setEnabled(getContext(), Boolean.TRUE.equals(call.getBoolean("enabled", false)));
        getDreamFallbackStatus(call);
    }
    @PluginMethod public void openDreamFallbackOptions(PluginCall call) { opened(call, launch(new Intent(getContext(), DreamSettingsActivity.class))); }
    @PluginMethod public void testDreamFallback(PluginCall call) {
        boolean ok = false;
        try {
            if (getActivity() != null) {
                getActivity().startActivity(new Intent(getActivity(), FallbackDreamActivity.class).putExtra("preview", true)); ok = true;
            }
        } catch (Exception ignored) { }
        opened(call, ok);
    }
    @PluginMethod public void requestBatteryExemption(PluginCall call) {
        try {
            PowerManager pm = (PowerManager)getContext().getSystemService(Context.POWER_SERVICE);
            if (Build.VERSION.SDK_INT < 23 || (pm != null && pm.isIgnoringBatteryOptimizations(getContext().getPackageName()))) { JSObject r = new JSObject(); r.put("opened", false); r.put("granted", true); call.resolve(r); return; }
            if (launch(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getContext().getPackageName())))) { opened(call, true); return; }
        } catch (Exception ignored) { }
        openBatterySettings(call);
    }
    @PluginMethod public void getOverlayStatus(PluginCall call) {
        boolean granted = false;
        try { granted = Build.VERSION.SDK_INT >= 23 && Settings.canDrawOverlays(getContext()); } catch (Exception ignored) { }
        JSObject r = new JSObject(); r.put("granted", granted); call.resolve(r);
    }
    @PluginMethod public void openOverlaySettings(PluginCall call) { opened(call, (Build.VERSION.SDK_INT >= 23 && launch(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getContext().getPackageName())))) || launch(details())); }
    @PluginMethod public void openXiaomiPopupSettings(PluginCall call) { opened(call, DeviceCompatibilityHelper.openXiaomiPopup(getContext()) || launch(details())); }

    @PluginMethod public void openNotificationSettings(PluginCall call) { opened(call, launch(notifications()) || launch(details())); }
    @PluginMethod public void openBatterySettings(PluginCall call) {
        opened(call, DeviceCompatibilityHelper.openBatterySettings(getContext()));
    }
    @PluginMethod public void openFullScreenSettings(PluginCall call) {
        boolean ok = Build.VERSION.SDK_INT >= 34 && launch(new Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, Uri.parse("package:" + getContext().getPackageName())));
        opened(call, ok || launch(notifications()) || launch(details()));
    }
    @PluginMethod public void getAlertStatus(PluginCall call) {
        JSObject r = new JSObject();
        boolean notifications = false, exact = false, battery = false, full = false;
        try { notifications = NotificationManagerCompat.from(getContext()).areNotificationsEnabled(); } catch (Exception ignored) { }
        try { exact = exactAllowed(getContext()); } catch (Exception ignored) { }
        try { PowerManager pm = (PowerManager)getContext().getSystemService(Context.POWER_SERVICE); battery = pm != null && pm.isIgnoringBatteryOptimizations(getContext().getPackageName()); } catch (Exception ignored) { }
        try { full = fullScreenAllowed(getContext()); } catch (Exception ignored) { }
        r.put("notifications", notifications); r.put("exactAlarms", exact); r.put("batteryUnrestricted", battery); r.put("fullScreen", full);
        r.put("sdk", Build.VERSION.SDK_INT); r.put("brand", Build.MANUFACTURER.toLowerCase(java.util.Locale.ROOT));
        call.resolve(r);
    }
    @PluginMethod public void getFullScreenAdhan(PluginCall call) {
        JSObject r = new JSObject(); r.put("enabled", AlarmScheduler.prefs(getContext()).getBoolean("fullScreenAdhan", false)); call.resolve(r);
    }
    @PluginMethod public void setFullScreenAdhan(PluginCall call) {
        AlarmScheduler.prefs(getContext()).edit().putBoolean("fullScreenAdhan", Boolean.TRUE.equals(call.getBoolean("enabled", false))).apply(); getFullScreenAdhan(call);
    }
    @PluginMethod public void testAlert(PluginCall call) {
        JSObject r = new JSObject(); r.put("scheduled", AlarmScheduler.testAlert(getContext(), call.getInt("seconds", 10))); call.resolve(r);
    }
    @PluginMethod public void openAutostartSettings(PluginCall call) {
        opened(call, DeviceCompatibilityHelper.openAutostartSettings(getContext()));
    }

    @PluginMethod
    public void canScheduleExact(PluginCall call) {
        JSObject r = new JSObject();
        r.put("exact", exactAllowed(getContext()));
        call.resolve(r);
    }

    @PluginMethod
    public void openExactAlarmSettings(PluginCall call) {
        boolean ok = Build.VERSION.SDK_INT >= 31 && launch(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + getContext().getPackageName())));
        opened(call, ok || launch(details()));
    }

     
    @PluginMethod
    public void openChannelSettings(PluginCall call) {
        Context c = getContext();
        String prayer = call.getString("prayer", "");
        AlarmService.ensureChannels(c);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && prayer != null && !prayer.isEmpty()) {
            Intent i = new Intent(Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS)
                .putExtra(Settings.EXTRA_APP_PACKAGE, c.getPackageName())
                .putExtra(Settings.EXTRA_CHANNEL_ID, AlarmService.prayerChannel(prayer));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            try { c.startActivity(i); call.resolve(); return; } catch (Exception e) {   }
        }
        openAppSettings(call);
    }

     
    @PluginMethod
    public void openAppSettings(PluginCall call) {
        Context c = getContext();
        Intent i;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, c.getPackageName());
        } else {
            i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + c.getPackageName()));
        }
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try { c.startActivity(i); } catch (Exception e) {
            Intent d = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + c.getPackageName()));
            d.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            c.startActivity(d);
        }
        call.resolve();
    }

    static boolean exactAllowed(Context c) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return true;
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        return am != null && am.canScheduleExactAlarms();
    }

     
    static void ringing(String id) {
        JawnaAlarmPlugin p = current.get();
        if (p == null || p.getBridge() == null) return;
        JSObject data = new JSObject();
        data.put("id", id);
        p.notifyListeners("alarmRing", data, true);
    }

     
    static void openRing(Bridge bridge, String id) {
        WebView web = bridge.getWebView();
        if (web == null) return;
        String js = "if(!/^\\/islam\\/alarm\\//.test(location.pathname)){location.href='/islam/alarm/?ring='+encodeURIComponent(" + JSONObject.quote(id) + ")}";
         
         
        web.post(() -> web.evaluateJavascript(js, null));
        web.postDelayed(() -> web.evaluateJavascript(js, null), 1500);
        web.postDelayed(() -> web.evaluateJavascript(js, null), 4000);
        ringing(id);
    }
}
