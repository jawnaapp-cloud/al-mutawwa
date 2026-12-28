package app.jawna.fawz;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

 
public class AlarmReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent.getAction();
        if (AlarmScheduler.ACTION_RING.equals(action)) {
            String id = intent.getStringExtra(AlarmService.EXTRA_ID);
            if (id != null) {
                 
                AlarmScheduler.markRung(context, id);
                AlarmService.start(context, id);
            }
        }
         
        AlarmScheduler.scheduleAll(context);
    }
}
