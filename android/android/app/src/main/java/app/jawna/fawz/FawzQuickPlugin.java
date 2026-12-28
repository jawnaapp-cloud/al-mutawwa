package app.jawna.fawz;

import android.app.StatusBarManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;
import android.graphics.drawable.Icon;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

 
@CapacitorPlugin(name = "FawzQuick")
public class FawzQuickPlugin extends Plugin {
    private static final Class<?>[] TILES = {
        FawzQuickTiles.Qibla.class, FawzQuickTiles.Adhkar.class,
        FawzQuickTiles.Tasbih.class, FawzQuickTiles.Quran.class, FawzGlassTile.class
    };

    static boolean enabled(Context c, Class<?> tile) {
         
        return c.getPackageManager().getComponentEnabledSetting(new ComponentName(c, tile))
            == PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
    }

    @PluginMethod
    public void isSupported(PluginCall call) {
        JSObject result = new JSObject();
        result.put("supported", Build.VERSION.SDK_INT >= 24);
        result.put("platform", "android");
        call.resolve(result);
    }

    @PluginMethod
    public void setEnabled(PluginCall call) {
        Boolean on = call.getBoolean("on");
        if (on == null) { call.reject("on must be a boolean"); return; }
        boolean ask = Boolean.TRUE.equals(call.getBoolean("ask", false));
        getActivity().runOnUiThread(() -> {
            Context c = getContext();
            PackageManager pm = c.getPackageManager();
            int state = on ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED : PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
            try {
                for (Class<?> tile : TILES) {
                    ComponentName component = new ComponentName(c, tile);
                     
                    if (enabled(c, tile) != on) pm.setComponentEnabledSetting(component, state, PackageManager.DONT_KILL_APP);
                }
            } catch (RuntimeException e) {
                call.reject("Could not change Quick Settings tiles", e);
                return;
            }
            JSObject result = new JSObject(); result.put("on", on); call.resolve(result);
             
            if (on && ask && Build.VERSION.SDK_INT >= 33) {
                try {
                    StatusBarManager bar = c.getSystemService(StatusBarManager.class);
                    if (bar != null) bar.requestAddTileService(new ComponentName(c, FawzQuickTiles.Qibla.class),
                        c.getString(R.string.fawz_quick_qibla), Icon.createWithResource(c, R.drawable.fawz_quick_qibla),
                        c.getMainExecutor(), ignored -> { });
                } catch (RuntimeException ignored) {   }
            }
        });
    }
}
