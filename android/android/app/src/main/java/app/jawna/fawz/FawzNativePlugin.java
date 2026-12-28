package app.jawna.fawz;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

 
@CapacitorPlugin(name = "FawzNative")
public class FawzNativePlugin extends Plugin {
    @PluginMethod public void keepAwake(PluginCall call) {
        boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        MainActivity.setKeepAwake(on);
        JSObject r = new JSObject(); r.put("on", on); call.resolve(r);
    }
}
