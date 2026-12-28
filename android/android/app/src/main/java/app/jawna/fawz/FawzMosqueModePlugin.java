package app.jawna.fawz;

import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONArray;

 
@CapacitorPlugin(name = "FawzMosqueMode")
public class FawzMosqueModePlugin extends Plugin {
    @Override public void load() { MosqueMode.refresh(getContext()); }
    @Override protected void handleOnResume() { MosqueMode.refresh(getContext()); }
    @PluginMethod public void isSupported(PluginCall call) {
        JSObject r = new JSObject(); r.put("supported", true); call.resolve(r);
    }
    @PluginMethod public void hasAccess(PluginCall call) {
        Context c = getContext(); JSObject r = new JSObject();
        r.put("granted", MosqueMode.access(c)); r.put("exact", MosqueMode.exact(c));
        r.put("notifications", MosqueMode.notifications(c)); call.resolve(r);
    }
    @PluginMethod public void openAccess(PluginCall call) {
        try { getActivity().startActivity(new Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS)); call.resolve(); }
        catch (RuntimeException e) { call.reject("Could not open Do Not Disturb access", e); }
    }
    @PluginMethod public void schedule(PluginCall call) {
        JSONArray windows = call.getArray("windows");
        if (windows == null) { call.reject("windows must be an array"); return; }
        try {
            int count = MosqueMode.replace(getContext(), windows, call.getString("level", "priority"), call.getString("lang", "ar"));
            JSObject r = new JSObject(); r.put("count", count); call.resolve(r);
        } catch (Exception e) { call.reject(e.getMessage(), e); }
    }
    @PluginMethod public void cancelAll(PluginCall call) { MosqueMode.cancelAll(getContext()); call.resolve(); }
    @PluginMethod public void status(PluginCall call) {
        try { MosqueMode.refresh(getContext()); call.resolve(JSObject.fromJSONObject(MosqueMode.status(getContext()))); }
        catch (Exception e) { call.reject("Could not read Mosque mode status", e); }
    }
    @PluginMethod public void endNow(PluginCall call) { MosqueMode.endNow(getContext()); call.resolve(); }
}
