package app.jawna.fawz;

import android.content.Intent;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import org.json.JSONObject;

@CapacitorPlugin(name="FawzDeviceAccount")
public final class FawzSyncPlugin extends Plugin {
    @PluginMethod public void configure(PluginCall call) {
        try {
            boolean on=Boolean.TRUE.equals(call.getBoolean("enabled",false));
            FawzSyncStore.enable(getContext(),on);
            FawzSyncJob.configure(getContext(),on);
            call.resolve();
        } catch(Exception e){call.reject("Unable to update device sync");}
    }
    @PluginMethod public void signIn(PluginCall call) {
        try{
            if(!FawzSyncStore.enabled(getContext())){call.reject("Sync is off");return;}
            getActivity().runOnUiThread(()->startActivityForResult(call,
                new Intent(getContext(),FawzAccountActivity.class).putExtra("english",call.getBoolean("english",false)),"accountClosed"));
        } catch(Exception e){call.reject("Unable to open account");}
    }
    @ActivityCallback private void accountClosed(PluginCall call, ActivityResult result) { if(call!=null)call.resolve(); }
    @PluginMethod public void exchange(PluginCall call) {
        JSONObject doc=call.getObject("doc");
        FawzSyncClient.io.execute(()->{
            try { call.resolve(new JSObject(FawzSyncClient.sync(getContext(),call.getString("scope"),doc).toString())); }
            catch(Exception e){call.reject("Unable to sync this account");}
        });
    }
}
