package app.jawna.fawz.dream;

import android.content.*;
import android.os.Build;

 
public class PowerConnectionReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context context, Intent intent) {
        try {
            if (Build.VERSION.SDK_INT < 26 && Intent.ACTION_POWER_CONNECTED.equals(intent.getAction())) FallbackLauncher.onChargingJob(context, true);
        } catch (Exception ignored) { }
    }
}
