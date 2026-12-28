package app.jawna.fawz.widget;

import android.content.Context;
import android.content.Intent;
import app.jawna.fawz.quick.AdhkarPeriod;
import java.util.Calendar;

 
public final class QuickRoutes {
    private QuickRoutes() { }

    public static Intent open(Context context, String path) {
        return Render.openIntent(context, path);
    }

    public static String adhkar(Context context, long now) {
        Calendar clock = Calendar.getInstance(); clock.setTimeInMillis(now);
        double[] yesterday = null, today = null;
        try {
             
            if (WData.json(context, WData.K_SETTINGS).length() > 0) {
                WData.Settings settings = WData.settings(context);
                yesterday = Prayer.dayOf(settings, now, -1);
                today = Prayer.dayOf(settings, now, 0);
            }
        } catch (RuntimeException ignored) {   }
        return AdhkarPeriod.choose(now, clock.get(Calendar.HOUR_OF_DAY), yesterday, today);
    }
}
