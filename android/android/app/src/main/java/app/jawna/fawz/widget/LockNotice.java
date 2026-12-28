package app.jawna.fawz.widget;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import app.jawna.fawz.R;
import org.json.JSONObject;



public final class LockNotice {
    private LockNotice() {}

    static final String K_ON = "lockNotice";
    static final String CHANNEL = "fawz_next_prayer";
    static final int ID = 7402;

    static boolean on(Context c) { return WData.sp(c).getBoolean(K_ON, false); }

    static void set(Context c, boolean on) { WData.sp(c).edit().putBoolean(K_ON, on).apply(); }

    static boolean allowed(Context c) {
        try { return NotificationManagerCompat.from(c).areNotificationsEnabled(); } catch (Throwable e) { return false; }
    }

     
    static void refresh(Context c) {
        try {
            NotificationManagerCompat nm = NotificationManagerCompat.from(c);
            if (!on(c) || !allowed(c)) { nm.cancel(ID); return; }
            long now = System.currentTimeMillis();
            WData.Settings s = WData.settings(c);
            Prayer.Moment m = Prayer.moment(s, now);
            if (m == null) { nm.cancel(ID); return; }
            Look look = new Look(c, new JSONObject());
            boolean ar = look.arabic;
            channel(c, ar);
            String title = Prayer.title(m, ar);
            String text = Prayer.subline(c, look, m, true);
            String head = Prayer.headline(m, ar);
            long target = m.target();
            NotificationCompat.Builder b = new NotificationCompat.Builder(c, CHANNEL)
                    .setSmallIcon(R.drawable.ic_stat_fawz)
                    .setContentTitle(title)
                    .setContentText(text)
                    .setSubText(head)
                    .setWhen(target)
                    .setShowWhen(true)
                    .setUsesChronometer(true)
                    .setChronometerCountDown(true)
                    .setOngoing(true)
                    .setOnlyAlertOnce(true)
                    .setSilent(true)
                    .setLocalOnly(true)
                    .setCategory(NotificationCompat.CATEGORY_REMINDER)
                    .setPriority(NotificationCompat.PRIORITY_LOW)
                    .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                    .setColor(0xFF1F7A5A)
                    .setContentIntent(Render.open(c, "/islam/prayer/"));
            nm.notify(ID, b.build());
        } catch (Throwable e) {
            android.util.Log.w("FawzLockNotice", "refresh failed", e);
        }
    }

    private static void channel(Context c, boolean ar) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
         
        NotificationChannel ch = new NotificationChannel(CHANNEL, T.tr(ar, "الصلاة القادمة على شاشة القفل", "Next prayer on the lock screen"),
                NotificationManager.IMPORTANCE_LOW);
        ch.setDescription(T.tr(ar, "إشعار صامت دائم: الصلاة القادمة والعد التنازلي والإقامة", "Silent ongoing notice: next prayer, countdown and iqama"));
        ch.setSound(null, null);
        ch.enableVibration(false);
        ch.enableLights(false);
        ch.setShowBadge(false);
        ch.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(ch);
    }
}
