package app.jawna.fawz.widget;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.widget.RemoteViews;
import java.util.Calendar;
import org.json.JSONObject;



public final class Widgets {
    private Widgets() {}

    static final String ACTION_TASBIH_TAP = "app.jawna.fawz.widget.TASBIH_TAP";
    static final String ACTION_TASBIH_NEXT = "app.jawna.fawz.widget.TASBIH_NEXT";
    static final String ACTION_DHIKR_NEXT = "app.jawna.fawz.widget.DHIKR_NEXT";
     
    static final String ACTION_DHIKR_GO = "app.jawna.fawz.widget.DHIKR_GO";
    static final String EXTRA_DHIKR_OPEN = "fawzDhikrOpen";
    static final String EXTRA_DHIKR_GO = "fawzDhikrGo";
    static final String ACTION_TICK = "app.jawna.fawz.widget.TICK";

     
    public abstract static class Base extends AppWidgetProvider {
        abstract String kind();

        @Override
        public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
            for (int id : ids) draw(c, m, kind(), id);
            schedule(c);
        }

        @Override
        public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle newOptions) {
            draw(c, m, kind(), id);
        }

        @Override
        public void onDeleted(Context c, int[] ids) {
            for (int id : ids) WData.sp(c).edit().remove("cfg_" + id).remove(DRAWN + id).apply();
        }

        @Override
        public void onEnabled(Context c) { schedule(c); }

        @Override
        public void onReceive(Context c, Intent intent) {
            String a = intent.getAction();
            if (ACTION_TASBIH_TAP.equals(a)) {
                WData.tasbihTap(c);
                buzz(c);
                updateKind(c, "tasbih");
                return;
            }
            if (ACTION_TASBIH_NEXT.equals(a)) {
                WData.tasbihNext(c);
                updateKind(c, "tasbih");
                return;
            }
            if (ACTION_DHIKR_GO.equals(a) && intent.getBooleanExtra(EXTRA_DHIKR_OPEN, false)) {
                int ci = intent.getIntExtra("ci", -1), zi = intent.getIntExtra("zi", -1);
                String path = ExtraRender.full("dhikr");
                if (ExtraRender.dhikrIdentity(c, ci, zi)) path += "&ci=" + ci + "&zi=" + zi;
                c.startActivity(Render.openIntent(c, path)); return;
            }
            if (ACTION_DHIKR_GO.equals(a)) {  
                int go = intent.getIntExtra(EXTRA_DHIKR_GO, -1);
                if (go >= 0) {
                    WData.sp(c).edit().putInt(WData.K_DHIKR_STEP, go - Content.slot(System.currentTimeMillis())).apply();
                    updateKind(c, "dhikr");
                }
                return;
            }
            if (ACTION_DHIKR_NEXT.equals(a)) {
                WData.sp(c).edit().putInt(WData.K_DHIKR_STEP, WData.sp(c).getInt(WData.K_DHIKR_STEP, 0) + 1).apply();
                updateKind(c, "dhikr");
                return;
            }
            super.onReceive(c, intent);
        }
    }

    public static final class Board extends Base { @Override String kind() { return "board"; } }
    public static final class NextPrayer extends Base { @Override String kind() { return "next"; } }
     
    public static final class SkyPrayer extends Base { @Override String kind() { return "sky"; } }
    public static final class SkyDunes extends Base { @Override String kind() { return "skyd"; } }  
    public static final class PrayerDay extends Base { @Override String kind() { return "day"; } }
    public static final class HijriDate extends Base { @Override String kind() { return "date"; } }
    public static final class Ayah extends Base { @Override String kind() { return "ayah"; } }
    public static final class Hadith extends Base { @Override String kind() { return "hadith"; } }
    public static final class Dhikr extends Base { @Override String kind() { return "dhikr"; } }
    public static final class Tasbih extends Base { @Override String kind() { return "tasbih"; } }
    public static final class Quran extends Base { @Override String kind() { return "quran"; } }
    public static final class Streak extends Base { @Override String kind() { return "streak"; } }
    public static final class MinimalDay extends Base { @Override String kind() { return "mday"; } }
    public static final class MinimalNext extends Base { @Override String kind() { return "mnext"; } }
    public static final class MinimalDate extends Base { @Override String kind() { return "mdate"; } }
    public static final class Occasion extends Base { @Override String kind() { return "occasion"; } }
     
    public static final class ShortcutsWidget extends Base { @Override String kind() { return "shortcuts"; } }

    public static final class PrayerCalendar extends Base { @Override String kind() { return "prayercalendar"; } }
    public static final class MonthCalendar extends Base { @Override String kind() { return "monthcalendar"; } }
    public static final class Routine extends Base { @Override String kind() { return "routine"; } }
    public static final class Wudu extends Base { @Override String kind() { return "wudu"; } }
    public static final class Personal extends Base { @Override String kind() { return "personal"; } }
    public static final class Names extends Base { @Override String kind() { return "names"; } }
    public static final class Ramadan extends Base { @Override String kind() { return "ramadan"; } }
    public static final class Fast extends Base { @Override String kind() { return "fast"; } }
    public static final class ReadingGoal extends Base { @Override String kind() { return "readinggoal"; } }
    public static final class Hifz extends Base { @Override String kind() { return "hifz"; } }
    public static final class Clock extends Base { @Override String kind() { return "clock"; } }

    static final Class<?>[] ALL = {Board.class, NextPrayer.class, SkyPrayer.class, SkyDunes.class, PrayerDay.class, HijriDate.class, Ayah.class, Hadith.class, Dhikr.class,
            Tasbih.class, Quran.class, Streak.class, MinimalDay.class, MinimalNext.class, MinimalDate.class, Occasion.class, ShortcutsWidget.class, PrayerCalendar.class, MonthCalendar.class, Routine.class, Wudu.class, Personal.class, Names.class, Ramadan.class, Fast.class, ReadingGoal.class, Hifz.class, Clock.class};

    static String kindOf(Class<?> cls) {
        String n = cls.getSimpleName();
        switch (n) {
            case "Board": return "board";
            case "SkyPrayer": return "sky";  
            case "SkyDunes": return "skyd";  
            case "PrayerDay": return "day";
            case "HijriDate": return "date";
            case "Ayah": return "ayah";
            case "Hadith": return "hadith";
            case "Dhikr": return "dhikr";
            case "Tasbih": return "tasbih";
            case "Quran": return "quran";
            case "Streak": return "streak";
            case "MinimalDay": return "mday";
            case "MinimalNext": return "mnext";
            case "MinimalDate": return "mdate";
            case "Occasion": return "occasion";
            case "ShortcutsWidget": return "shortcuts";  
            case "PrayerCalendar": return "prayercalendar";
            case "MonthCalendar": return "monthcalendar";
            case "Routine": return "routine";
            case "Wudu": return "wudu";
            case "Personal": return "personal";
            case "Names": return "names";
            case "Ramadan": return "ramadan";
            case "Fast": return "fast";
            case "ReadingGoal": return "readinggoal";
            case "Hifz": return "hifz";
            case "Clock": return "clock";
            default: return "next";
        }
    }

    static Class<?> classOf(String kind) {
        for (Class<?> c : ALL) if (kindOf(c).equals(kind)) return c;
        return NextPrayer.class;
    }

    static JSONObject config(Context c, int id) { return WData.json(c, "cfg_" + id); }

    static void draw(Context c, AppWidgetManager m, String kind, int id) {
        try {
            RemoteViews v = Render.build(c, kind, id, m.getAppWidgetOptions(id), config(c, id), System.currentTimeMillis());
            m.updateAppWidget(id, v);
            markDrawn(c, id);  
            if ("dhikr".equals(kind)) m.notifyAppWidgetViewDataChanged(id, app.jawna.fawz.R.id.w_stack);  
        } catch (Throwable e) {
            android.util.Log.w("FawzWidgets", "draw " + kind + " failed", e);
        }
    }

     
    

    static final String DRAWN = "drawn_";

    static void markDrawn(Context c, int id) {
        if (!WData.sp(c).getBoolean(DRAWN + id, false)) WData.sp(c).edit().putBoolean(DRAWN + id, true).apply();
    }

     
    static boolean addedNow(Context c, int id) {
        if (WData.sp(c).getBoolean(DRAWN + id, false)) return false;
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            android.appwidget.AppWidgetProviderInfo info = m.getAppWidgetInfo(id);
            String kind = "next";
            if (info != null && info.provider != null) kind = kindOf(Class.forName(info.provider.getClassName()));
            draw(c, m, kind, id);
            schedule(c);
        } catch (Throwable e) {
            android.util.Log.w("FawzWidgets", "instant add failed", e);
        }
        return true;
    }

    static int[] ids(Context c, Class<?> cls) {
        return AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, cls));
    }

    static void updateKind(Context c, String kind) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (int id : ids(c, classOf(kind))) draw(c, m, kind, id);
    }

     
    public static void updateAll(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (Class<?> cls : ALL) for (int id : ids(c, cls)) draw(c, m, kindOf(cls), id);
        LockNotice.refresh(c);  
        schedule(c);
    }

    static boolean any(Context c, Class<?>... classes) {
        for (Class<?> cls : classes) if (ids(c, cls).length > 0) return true;
        return false;
    }

    private static void buzz(Context c) {
        try {
            Vibrator vib = (Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE);
            if (vib == null || !vib.hasVibrator()) return;
            if (Build.VERSION.SDK_INT >= 29) vib.vibrate(VibrationEffect.createPredefined(VibrationEffect.EFFECT_TICK));
            else if (Build.VERSION.SDK_INT >= 26) vib.vibrate(VibrationEffect.createOneShot(12, VibrationEffect.DEFAULT_AMPLITUDE));
            else vib.vibrate(12);
        } catch (Throwable ignored) {}
    }

     
    static void schedule(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent i = new Intent(c, Tick.class).setAction(ACTION_TICK);
        PendingIntent pi = PendingIntent.getBroadcast(c, 7301, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        boolean prayers = any(c, Board.class, NextPrayer.class, SkyPrayer.class, SkyDunes.class, PrayerDay.class, HijriDate.class, MinimalDay.class, MinimalNext.class, PrayerCalendar.class, Fast.class);
        boolean notice = LockNotice.on(c);  
        boolean anyWidget = prayers || any(c, Ayah.class, Hadith.class, Dhikr.class, Tasbih.class, Quran.class, Streak.class,
                MinimalDate.class, Occasion.class, ShortcutsWidget.class, MonthCalendar.class, Routine.class, Wudu.class, Personal.class, Names.class, Ramadan.class, ReadingGoal.class, Hifz.class, Clock.class);
         
        PendingIntent boundary = PendingIntent.getBroadcast(c, 7302, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        if (!anyWidget && !notice) { am.cancel(pi); am.cancel(boundary); return; }
        long prayerAt = (prayers || notice) ? Prayer.nextPrayerAt(WData.settings(c), System.currentTimeMillis()) : -1;
        if (prayerAt > System.currentTimeMillis()) {
            try {
                if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms())
                    am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, prayerAt, boundary);
                else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, prayerAt, boundary);
            } catch (SecurityException e) {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, prayerAt, boundary);
            }
        } else am.cancel(boundary);
        long now = System.currentTimeMillis();
        Calendar k = Calendar.getInstance();
        k.setTimeInMillis(now);
        k.add(Calendar.DAY_OF_MONTH, 1);
        k.set(Calendar.HOUR_OF_DAY, 0); k.set(Calendar.MINUTE, 0); k.set(Calendar.SECOND, 1); k.set(Calendar.MILLISECOND, 0);
        long at = k.getTimeInMillis();
        if (prayers) {
            long arc = (now / 900_000 + 1) * 900_000;  
            if (arc < at) { at = arc; }
        }
         
        if (any(c, Dhikr.class, Clock.class)) {
            long half = (now / 1_800_000 + 1) * 1_800_000;
            if (half < at) { at = half; }
        }
        try {
             
            am.setWindow(AlarmManager.RTC, at, 60_000, pi);
        } catch (Throwable e) {
            am.set(AlarmManager.RTC, at, pi);
        }
    }

     
    public static final class Tick extends BroadcastReceiver {
        @Override
        public void onReceive(Context c, Intent intent) {
            if (Intent.ACTION_TIMEZONE_CHANGED.equals(intent.getAction())) {
                 
                String id = intent.getStringExtra(Intent.EXTRA_TIMEZONE);
                java.util.TimeZone.setDefault(id == null ? null : java.util.TimeZone.getTimeZone(id));
            }
            PendingResult r = goAsync();
            new Thread(() -> {
                try { updateAll(c); } finally { r.finish(); }
            }, "fawz-widgets").start();
        }
    }
}
