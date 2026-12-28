package app.jawna.fawz.dream;

import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.provider.Settings;
import android.net.Uri;
import java.util.Locale;

 
public final class DeviceCompatibilityHelper {
    private DeviceCompatibilityHelper() { }
    private static String prop(String key) {
        try { return (String)Class.forName("android.os.SystemProperties").getMethod("get", String.class).invoke(null, key); }
        catch (Exception | LinkageError ignored) { return ""; }
    }
    private static String device() { return (Build.MANUFACTURER + " " + Build.BRAND).toLowerCase(Locale.ROOT); }
    public static boolean isXiaomi() { String b = device(); return b.contains("xiaomi") || b.contains("redmi") || b.contains("poco") || !prop("ro.mi.os.version.name").isEmpty() || !prop("ro.miui.ui.version.name").isEmpty(); }
    public static boolean isHonorOrHuawei() { String b = device(); return b.contains("honor") || b.contains("huawei") || !prop("ro.build.version.magic").isEmpty() || !prop("ro.build.version.emui").isEmpty(); }
    public static boolean isSamsung() { return device().contains("samsung"); }
    public static String brand() { return isXiaomi() ? "xiaomi" : isHonorOrHuawei() ? "honor" : isSamsung() ? "samsung" : Build.MANUFACTURER.toLowerCase(Locale.ROOT); }
    public static boolean isSystemDreamAvailable(Context context) {
         
        String skin = device();
        if (Build.VERSION.SDK_INT < 17 || isHonorOrHuawei() || isXiaomi()
                || skin.contains("oppo") || skin.contains("realme") || skin.contains("oneplus") || skin.contains("vivo")) return false;
        try { return new Intent(Settings.ACTION_DREAM_SETTINGS).resolveActivity(context.getPackageManager()) != null; }
        catch (Exception ignored) { return false; }
    }

    private static Intent details(Context context) { return new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + context.getPackageName())); }
    private static boolean launch(Context context, Intent intent) {
        try { context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return true; } catch (Exception ignored) { return false; }
    }
    public static boolean openXiaomiPopup(Context context) {
        for (String cls : new String[]{"PermissionsEditorActivity", "AppPermissionsEditorActivity"})
            if (launch(context, new Intent("miui.intent.action.APP_PERM_EDITOR").setClassName("com.miui.securitycenter", "com.miui.permcenter.permissions." + cls).putExtra("extra_pkgname", context.getPackageName()))) return true;
        return launch(context, new Intent("miui.intent.action.APP_PERM_EDITOR").putExtra("extra_pkgname", context.getPackageName()));
    }
    public static boolean openBatterySettings(Context context) { return launch(context, new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)) || launch(context, details(context)); }
    public static boolean openAutostartSettings(Context context) {
        String brand = Build.MANUFACTURER.toLowerCase(java.util.Locale.ROOT);
        String[][] components;
        if (isHonorOrHuawei()) components = new String[][]{
            {"com.huawei.systemmanager", "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity"},
            {"com.hihonor.systemmanager", "com.hihonor.systemmanager.startupmgr.ui.StartupNormalAppListActivity"},
            {"com.huawei.systemmanager", "com.huawei.systemmanager.optimize.process.ProtectActivity"}};
        else if (isXiaomi()) components = new String[][]{{"com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity"}};
        else if (brand.contains("oppo") || brand.contains("realme") || brand.contains("oneplus")) components = new String[][]{
            {"com.coloros.safecenter", "com.coloros.safecenter.permission.startup.StartupAppListActivity"},
            {"com.oplus.safecenter", "com.oplus.safecenter.startupapp.StartupAppListActivity"}};
        else if (brand.contains("vivo")) components = new String[][]{{"com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.BgStartUpManagerActivity"}, {"com.iqoo.secure", "com.iqoo.secure.ui.phoneoptimize.AddWhiteListActivity"}};
        else if (isSamsung()) components = new String[][]{{"com.samsung.android.lool", "com.samsung.android.sm.ui.battery.BatteryActivity"}};
        else components = new String[0][];
         
        for (String[] component : components) if (launch(context, new Intent().setComponent(new android.content.ComponentName(component[0], component[1])))) return true;
        if (isXiaomi() && openXiaomiPopup(context)) return true;
        return launch(context, details(context));
    }
}
