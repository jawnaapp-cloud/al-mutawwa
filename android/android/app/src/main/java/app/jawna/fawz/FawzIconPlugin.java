package app.jawna.fawz;

import android.content.ComponentName;
import android.content.pm.PackageManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;



@CapacitorPlugin(name = "FawzIcon")
public class FawzIconPlugin extends Plugin {
    private static final String[] KEYS = {"cream", "dark", "black", "green"};
    private static final String[] ALIASES = {".IconCream", ".IconDark", ".IconBlack", ".IconGreen"};

    private ComponentName component(int i) {
        return new ComponentName(getContext().getPackageName(), "app.jawna.fawz" + ALIASES[i]);
    }

    

    private static final int DEF = 3;

    private boolean enabled(PackageManager pm, int i) {
        int s = pm.getComponentEnabledSetting(component(i));
        if (s == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT) return i == DEF;  
        return s == PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
    }

    private String current(PackageManager pm) {
        for (int i = 0; i < KEYS.length; i++) if (i != DEF && enabled(pm, i)) return KEYS[i];
        return enabled(pm, DEF) ? KEYS[DEF] : "green";
    }

    

    private void migrateDefault() {
        try {
            PackageManager pm = getContext().getPackageManager();
            if (pm.getComponentEnabledSetting(component(DEF)) != PackageManager.COMPONENT_ENABLED_STATE_DEFAULT) return;
            for (int i = 0; i < KEYS.length; i++) {
                if (i != DEF && pm.getComponentEnabledSetting(component(i)) == PackageManager.COMPONENT_ENABLED_STATE_ENABLED) {
                    pm.setComponentEnabledSetting(component(DEF), PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
                    republishShortcuts();
                    return;
                }
            }
        } catch (Exception ignored) { }
    }

    

    private void republishShortcuts() {
        final android.content.Context c = getContext().getApplicationContext();
        new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
            try {
                java.lang.reflect.Method m = Class.forName("app.jawna.fawz.widget.Tools").getDeclaredMethod("publishAppShortcuts", android.content.Context.class);
                m.setAccessible(true);
                m.invoke(null, c);
            } catch (Throwable ignored) { }
        }, 1500);
    }

    

    private static final String PREFS = "fawz_icon", PENDING = "pending";

    private android.content.SharedPreferences prefs() { return getContext().getSharedPreferences(PREFS, android.content.Context.MODE_PRIVATE); }

    private static int index(String key) {
        for (int i = 0; i < KEYS.length; i++) if (KEYS[i].equals(key)) return i;
        return -1;
    }

     
    private synchronized boolean apply(int target) {
        PackageManager pm = getContext().getPackageManager();
        boolean changed = !enabled(pm, target);
        for (int i = 0; i < KEYS.length; i++) if (i != target && enabled(pm, i)) changed = true;
        if (!changed) return false;
        pm.setComponentEnabledSetting(component(target), PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP);
        for (int i = 0; i < KEYS.length; i++) {
            if (i == target) continue;
            pm.setComponentEnabledSetting(component(i), PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
        }
        republishShortcuts();
        return true;
    }

    private void applyPending() {
        try {
            String p = prefs().getString(PENDING, null);
            if (p == null) return;
            prefs().edit().remove(PENDING).apply();
            int t = index(p);
            if (t >= 0) apply(t);
        } catch (Exception ignored) { }
    }

    @Override
    protected void handleOnStop() {
        super.handleOnStop();
        migrateDefault();
        applyPending();
    }

    @PluginMethod
    public void getIcon(PluginCall call) {
        JSObject r = new JSObject();
        try {
            String p = prefs().getString(PENDING, null);
            r.put("icon", p != null && index(p) >= 0 ? p : current(getContext().getPackageManager()));
            r.put("supported", true);
        }
        catch (Exception e) { r.put("icon", "green"); r.put("supported", false); }
        call.resolve(r);
    }

    @PluginMethod
    public void setIcon(PluginCall call) {
        String want = call.getString("icon", "green");
        int target = index(want);
        if (target < 0) { call.reject("Unknown icon", "UNKNOWN_ICON"); return; }
        try {
            PackageManager pm = getContext().getPackageManager();
            boolean changed = !current(pm).equals(want);
            if (changed) prefs().edit().putString(PENDING, want).apply();
            else prefs().edit().remove(PENDING).apply();
            JSObject r = new JSObject(); r.put("icon", want); r.put("changed", changed); r.put("pending", changed); call.resolve(r);
        } catch (Exception e) {
            call.reject("Could not change the icon", "SET_FAILED");
        }
    }
}
