package app.jawna.fawz;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import java.util.Calendar;
import java.util.HashSet;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;



final class AlarmScheduler {

    static final String PREFS = "fawz_alarms";
    static final String KEY_ALARMS = "alarms";
    static final String KEY_CODES = "codes";
    static final String ACTION_RING = "app.jawna.fawz.ALARM_RING";

    private AlarmScheduler() {}

     
     
    static SharedPreferences prefs(Context c) {
        if (Build.VERSION.SDK_INT < 24) return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        Context dp = c.createDeviceProtectedStorageContext();
        SharedPreferences p = dp.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        if (!p.getBoolean("dpMoved", false) && unlocked(c)) {
            dp.moveSharedPreferencesFrom(c, PREFS);
            p = dp.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            p.edit().putBoolean("dpMoved", true).commit();
        }
        return p;
    }

    static boolean unlocked(Context c) {
        if (Build.VERSION.SDK_INT < 24) return true;
        android.os.UserManager um = (android.os.UserManager) c.getSystemService(Context.USER_SERVICE);
        return um == null || um.isUserUnlocked();
    }

    static void save(Context c, JSONArray alarms) {
        prefs(c).edit().putString(KEY_ALARMS, alarms.toString()).apply();
    }

    static JSONArray load(Context c) {
        try {
            return new JSONArray(prefs(c).getString(KEY_ALARMS, "[]"));
        } catch (Exception e) {
            return new JSONArray();
        }
    }

    static JSONObject find(Context c, String id) {
         
        if ("adhan-test".equals(id)) {
            try { return new JSONObject(prefs(c).getString("testAlert", "{}")); }
            catch (Exception ignored) { return null; }
        }
        JSONArray list = load(c);
        for (int i = 0; i < list.length(); i++) {
            JSONObject a = list.optJSONObject(i);
            if (a != null && id.equals(a.optString("id"))) return a;
        }
        return null;
    }

     
    static int scheduleAll(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return 0;
        SharedPreferences p = prefs(c);
        for (String code : p.getStringSet(KEY_CODES, new HashSet<>())) {
            am.cancel(ringIntent(c, code, Integer.parseInt(code.substring(0, code.indexOf(':')))));
        }
        Set<String> codes = new HashSet<>();
        JSONArray list = load(c);
        long now = System.currentTimeMillis();
        int count = 0;
        for (int i = 0; i < list.length(); i++) {
            JSONObject a = list.optJSONObject(i);
            if (a == null || !a.optBoolean("enabled", false)) continue;
            String id = a.optString("id", "");
            if (id.isEmpty()) continue;
             
             
             
             
            long rung = p.getLong("rung:" + id, 0);
            if (rung > now) rung = 0;
            long from = Math.max(now, rung + 60_000);
            long at = nextRing(a, from);
             
            if (at == 0 && unlocked(c)) at = app.jawna.fawz.widget.PrayerAlarmTimes.next(c, a, from);
            if (at <= 0) continue;
            String code = id.hashCode() + ":" + id;
            setAlarm(c, am, at, ringIntent(c, code, id.hashCode()));
            codes.add(code);
            count++;
        }
        String snoozeId = p.getString("snoozeId", null);
        long snoozeAt = p.getLong("snoozeAt", 0);
        if (snoozeId != null && snoozeAt > now) {
            String code = (snoozeId.hashCode() ^ 0x5a5a) + ":" + snoozeId;
            setAlarm(c, am, snoozeAt, ringIntent(c, code, snoozeId.hashCode() ^ 0x5a5a));
            codes.add(code);
        }
        p.edit().putStringSet(KEY_CODES, codes).apply();
        return count;
    }

     
    static boolean testAlert(Context c, int seconds) {
        try {
            long at = System.currentTimeMillis() + Math.max(1, Math.min(seconds, 300)) * 1000L;
            JSONObject a = new JSONObject().put("id", "adhan-test").put("title", "اختبار الأذان · Test adhan")
                .put("nextAt", at).put("sound", new JSONObject().put("kind", "adhan").put("length", "short"));
            prefs(c).edit().putString("testAlert", a.toString()).apply();
            AlarmManager am = (AlarmManager)c.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return false;
            setAlarm(c, am, at, ringIntent(c, "7319:adhan-test", 7319));
            return true;
        } catch (Exception ignored) { return false; }
    }

    static void snooze(Context c, String id, int minutes) {
        prefs(c).edit().putString("snoozeId", id).putLong("snoozeAt", System.currentTimeMillis() + minutes * 60_000L).apply();
        scheduleAll(c);
    }

     
    static void markRung(Context c, String id) {
        prefs(c).edit().putLong("rung:" + id, System.currentTimeMillis()).apply();
    }

    static void clearSnooze(Context c, String id) {
        SharedPreferences p = prefs(c);
        if (id.equals(p.getString("snoozeId", null))) p.edit().remove("snoozeId").remove("snoozeAt").apply();
    }

     
    static long nextRing(JSONObject a, long from) {
        String prayer = a.optString("prayer", "");
        JSONArray days = a.optJSONArray("days");
        String time = a.optString("time", "");
        if ((prayer.isEmpty() || "null".equals(prayer)) && days != null && days.length() > 0 && time.matches("\\d{1,2}:\\d{2}")) {
            int h = Integer.parseInt(time.substring(0, time.indexOf(':')));
            int m = Integer.parseInt(time.substring(time.indexOf(':') + 1));
            Calendar cal = Calendar.getInstance();
            cal.setTimeInMillis(from);
            cal.set(Calendar.SECOND, 0);
            cal.set(Calendar.MILLISECOND, 0);
            for (int d = 0; d < 8; d++) {
                Calendar t = (Calendar) cal.clone();
                t.add(Calendar.DAY_OF_YEAR, d);
                t.set(Calendar.HOUR_OF_DAY, h);
                t.set(Calendar.MINUTE, m);
                int dow = t.get(Calendar.DAY_OF_WEEK) - 1;  
                boolean on = false;
                for (int k = 0; k < days.length(); k++) if (days.optInt(k, -1) == dow) on = true;
                if (on && t.getTimeInMillis() > from && !app.jawna.fawz.widget.PrayerAlarmTimes.skipped(a, t.getTimeInMillis())) return t.getTimeInMillis();
            }
            return 0;
        }
        JSONArray upcoming = a.optJSONArray("upcoming");
        if (upcoming != null) {
            for (int k = 0; k < upcoming.length(); k++) {
                long t = upcoming.optLong(k, 0);
                if (t > from && !app.jawna.fawz.widget.PrayerAlarmTimes.skipped(a, t)) return t;
            }
        }
        long next = a.optLong("nextAt", 0);
        return next > from && !app.jawna.fawz.widget.PrayerAlarmTimes.skipped(a, next) ? next : 0;
    }

    private static PendingIntent ringIntent(Context c, String code, int requestCode) {
        Intent i = new Intent(c, AlarmReceiver.class).setAction(ACTION_RING);
        i.putExtra(AlarmService.EXTRA_ID, code.substring(code.indexOf(':') + 1));
        return PendingIntent.getBroadcast(c, requestCode, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void setAlarm(Context c, AlarmManager am, long at, PendingIntent pi) {
        boolean exact = Build.VERSION.SDK_INT < Build.VERSION_CODES.S || am.canScheduleExactAlarms();
        if (exact) {
            Intent show = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            PendingIntent showPi = PendingIntent.getActivity(c, 7, show, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, showPi), pi);
        } else {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        }
    }
}
