package app.jawna.fawz;

import android.content.ComponentName;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import app.jawna.fawz.auto.CarPrefs;

 
@CapacitorPlugin(name = "FawzCar")
public class FawzCarPlugin extends Plugin {
    private ComponentName auto() { return new ComponentName(getContext(), "app.jawna.fawz.auto.QuranLibraryService"); }
    private JSObject state() {
        SharedPreferences p = new CarPrefs(getContext()).raw();
        JSObject r = new JSObject();
        r.put("supported", true);
        r.put("name", p.getString("name", ""));
        for (String k : CarPrefs.KEYS) r.put(k, k.equals("on") ? p.getBoolean(k, false) : p.getBoolean(k, true));
        boolean autoOn = false;
        try { autoOn = getContext().getPackageManager().getComponentEnabledSetting(auto()) == PackageManager.COMPONENT_ENABLED_STATE_ENABLED; } catch (Exception ignored) { }
        r.put("autoEnabled", autoOn);
        return r;
    }
    @PluginMethod public void get(PluginCall call) { call.resolve(state()); }
    @PluginMethod public void set(PluginCall call) {
        SharedPreferences.Editor e = new CarPrefs(getContext()).raw().edit();
        String name = call.getString("name");
        if (name != null) e.putString("name", name.length() > 40 ? name.substring(0, 40) : name);
        for (String k : CarPrefs.KEYS) { Boolean v = call.getBoolean(k); if (v != null) e.putBoolean(k, v); }
        e.apply();
        Boolean on = call.getBoolean("on");
        if (Boolean.TRUE.equals(on)) {
            try { getContext().getPackageManager().setComponentEnabledSetting(auto(), PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP); } catch (Exception ignored) { }
        }
        call.resolve(state());
    }
}
