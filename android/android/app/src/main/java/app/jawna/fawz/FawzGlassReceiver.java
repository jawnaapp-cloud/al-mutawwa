package app.jawna.fawz;

import android.app.PendingIntent;
import android.content.*;
import app.jawna.fawz.widget.QuickRoutes;

 
public final class FawzGlassReceiver extends BroadcastReceiver {
    public static PendingIntent action(Context c) {
        try {
            if(!FawzSyncStore.scope(c,FawzSyncStore.cookie()).isEmpty())
                return PendingIntent.getBroadcast(c,7370,new Intent(c,FawzGlassReceiver.class),
                    PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
        }catch(Exception ignored){}
        return PendingIntent.getActivity(c,7371,QuickRoutes.open(c,"/islam/water/"),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
    }
    @Override public void onReceive(Context c,Intent intent) {
        try { if(FawzSyncStore.glass(c))FawzSyncJob.wake(c); }
        catch(Exception ignored){}
    }
}
