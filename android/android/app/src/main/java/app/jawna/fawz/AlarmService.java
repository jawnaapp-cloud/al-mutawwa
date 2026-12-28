package app.jawna.fawz;

import android.app.Notification;
import android.app.ActivityOptions;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.location.Location;
import android.location.LocationManager;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;
import androidx.core.app.NotificationCompat;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Scanner;
import org.json.JSONArray;
import org.json.JSONObject;



public class AlarmService extends Service {

    static final String EXTRA_ID = "fawzAlarm";
    static final String ACTION_STOP = "app.jawna.fawz.ALARM_STOP";
    static final String CHANNEL = "fawz_alarm";
     
    static final String[] PRAYERS = { "fajr", "dhuhr", "asr", "maghrib", "isha" };
    static final String[] PRAYER_NAMES = { "أذان الفجر · Fajr", "أذان الظهر · Dhuhr", "أذان العصر · Asr", "أذان المغرب · Maghrib", "أذان العشاء · Isha" };
    static final String REMOTE = "https://your-server.example";
    static final int NOTIFICATION_ID = 7301;
    static volatile String ringingId;
    static final String ACTION_CHANGED = "app.jawna.fawz.ALARM_CHANGED";
    static final String ACTION_SNOOZE = "app.jawna.fawz.ALARM_SNOOZE";

    private final Handler handler = new Handler(Looper.getMainLooper());
    private MediaPlayer player;
    private Vibrator vibrator;
    private PowerManager.WakeLock wakeLock;
    private PowerManager.WakeLock screenWakeLock;  
    private float volume = 1f;
    private boolean ramp = true;
    private final List<int[]> quranParts = new ArrayList<>();
    private int quranIndex = 0;

    static void start(Context c, String id) {
        Intent i = new Intent(c, AlarmService.class).putExtra(EXTRA_ID, id);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) c.startForegroundService(i);
        else c.startService(i);
    }

    static void stop(Context c) {
        if (ringingId == null) return;
        c.startService(new Intent(c, AlarmService.class).setAction(ACTION_STOP).putExtra(EXTRA_ID, ringingId));
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && (ACTION_STOP.equals(intent.getAction()) || ACTION_SNOOZE.equals(intent.getAction()))) {
            String target = intent.getStringExtra(EXTRA_ID);
            if (target != null && !target.equals(ringingId)) return START_NOT_STICKY;
            if (ACTION_SNOOZE.equals(intent.getAction())) { performSnooze(ringingId); return START_NOT_STICKY; }
        }
        if (intent == null || ACTION_STOP.equals(intent.getAction())) {
            stopRinging();
            return START_NOT_STICKY;
        }
        String id = intent.getStringExtra(EXTRA_ID);
        if (id == null) {
            stopRinging();
            return START_NOT_STICKY;
        }
        if (ringingId != null) JawnaAlarmPlugin.action(this, ringingId, "stop", 0, 0);
        stopSound();
        ringingId = id;
        sendBroadcast(new Intent(ACTION_CHANGED).setPackage(getPackageName()));
        MainActivity.refreshAlarmWindow();
        JSONObject alarm = AlarmScheduler.find(this, id);
        if (alarm == null) {
            alarm = new JSONObject();
            try { alarm.put("id", id); } catch (Exception ignored) { }
        }
        if ("adhan-test".equals(id)) AlarmScheduler.prefs(this).edit().remove("testAlert").apply();
        if (id.startsWith("adhan-") && quietNow(alarm)) {
             
             
            ringingId = null;
            Notification q = notification(id, alarm, false, true);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) startForeground(NOTIFICATION_ID, q, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            else startForeground(NOTIFICATION_ID, q);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) stopForeground(STOP_FOREGROUND_DETACH);
            else stopForeground(false);
            NotificationManager qm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (qm != null) qm.notify(NOTIFICATION_ID, q);
            stopSelf();
            return START_NOT_STICKY;
        }
        Notification n = notification(id, alarm);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(NOTIFICATION_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(NOTIFICATION_ID, n);
        }
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        if (pm != null) {
            wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "fawz:alarm");
            wakeLock.acquire(10 * 60_000L);
        }
        if (id.startsWith("adhan-")) {
             
             
             
            ramp = false;
            final JSONObject a = alarm;
            if (playPrayer(id, alarm)) {
                JawnaAlarmPlugin.ringing(id);
                 
                try {
                    if (AlarmScheduler.prefs(this).getBoolean("fullScreenAdhan", false)
                            && Build.VERSION.SDK_INT >= 23 && android.provider.Settings.canDrawOverlays(this)) {
                        startActivity(new Intent(this, AdhanActivity.class).putExtra(EXTRA_ID, id)
                            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP));
                    }
                } catch (Exception ignored) { }
                wakePrayerScreen();  
            }  
            handler.postDelayed(() -> adhanDone(id, a), 6 * 60_000L);
            return START_NOT_STICKY;
        }
        JawnaAlarmPlugin.action(this, id, "ring", 0, 0);
        ramp = alarm.optBoolean("ramp", true);
        play(alarm);
        vibrate();
         
         
        if (JawnaAlarmPlugin.fullScreenAllowed(this)) {
            try {
                PendingIntent pi = ringIntent(id);
                if (Build.VERSION.SDK_INT >= 34) {
                    ActivityOptions opts = ActivityOptions.makeBasic();
                    opts.setPendingIntentBackgroundActivityStartMode(ActivityOptions.MODE_BACKGROUND_ACTIVITY_START_ALLOWED);
                    pi.send(this, 0, null, null, null, null, opts.toBundle());
                } else pi.send();
            } catch (Exception ignored) {   }
        }
        handler.postDelayed(this::stopRinging, 10 * 60_000L);
        return START_NOT_STICKY;
    }

    @Override
    public void onDestroy() {
        JawnaAlarmPlugin.action(this, ringingId, "stop", 0, 0);
        ringingId = null;
        sendBroadcast(new Intent(ACTION_CHANGED).setPackage(getPackageName()));
        MainActivity.refreshAlarmWindow();
        stopSound();
        super.onDestroy();
    }

    private void stopRinging() {
        JawnaAlarmPlugin.action(this, ringingId, "stop", 0, 0);
        ringingId = null;
        sendBroadcast(new Intent(ACTION_CHANGED).setPackage(getPackageName()));
        MainActivity.refreshAlarmWindow();
        stopSound();
        handler.removeCallbacksAndMessages(null);
        stopForeground(STOP_FOREGROUND_REMOVE);
        stopSelf();
    }

     
    @SuppressWarnings("deprecation")
    private void wakePrayerScreen() {
        try {
            PowerManager pm = (PowerManager)getSystemService(POWER_SERVICE);
            if (pm == null || pm.isInteractive()) return;
            screenWakeLock = pm.newWakeLock(PowerManager.SCREEN_BRIGHT_WAKE_LOCK | PowerManager.ACQUIRE_CAUSES_WAKEUP, "fawz:adhan-screen");
            screenWakeLock.acquire(10_000L);
            handler.postDelayed(() -> {
                if (screenWakeLock != null && screenWakeLock.isHeld()) screenWakeLock.release();
                screenWakeLock = null;
            }, 10_000L);
        } catch (Exception ignored) { }
    }

    private void stopSound() {
        dropPrayerFocus();
        if (screenWakeLock != null && screenWakeLock.isHeld()) screenWakeLock.release();
        screenWakeLock = null;
        handler.removeCallbacksAndMessages(null);
        if (player != null) {
            try { player.stop(); } catch (Exception ignored) { }
            player.release();
            player = null;
        }
        if (vibrator != null) vibrator.cancel();
        if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
        wakeLock = null;
    }

    static int snoozeCount(Context c, String id) {
        long at = AlarmScheduler.prefs(c).getLong("snoozeAt", 0);
        return id != null && id.equals(AlarmScheduler.prefs(c).getString("snoozeId", ""))
            && System.currentTimeMillis() - at < 30 * 60_000L ? AlarmScheduler.prefs(c).getInt("snoozeCount", 0) : 0;
    }

    static void snoozeAlarm(Context c, String id) {
        JSONObject a = id == null ? null : AlarmScheduler.find(c, id);
        int count = snoozeCount(c, id), minutes = a == null ? 0 : a.optInt("snoozeMinutes", 0);
        if (minutes <= 0 || count >= 3 || !id.equals(ringingId)) return;
        c.startService(new Intent(c, AlarmService.class).setAction(ACTION_SNOOZE).putExtra(EXTRA_ID, id));
    }

    private void performSnooze(String id) {
        JSONObject a = id == null ? null : AlarmScheduler.find(this, id);
        int count = snoozeCount(this, id), minutes = a == null ? 0 : a.optInt("snoozeMinutes", 0);
        if (minutes <= 0 || count >= 3) return;
        Context c = this;
        stopRinging();
        AlarmScheduler.snooze(c, id, minutes);
        AlarmScheduler.prefs(c).edit().putInt("snoozeCount", count + 1).apply();
        JawnaAlarmPlugin.action(c, id, "snooze", AlarmScheduler.prefs(c).getLong("snoozeAt", 0), count + 1);
    }

     

    static String prayerOf(String id, JSONObject alarm) {
        String p = alarm.optString("prayer", "");
        if (!id.startsWith("adhan-")) return null;
        if (p.isEmpty()) p = id.substring(6);
        for (String x : PRAYERS) if (x.equals(p)) return p;
        return null;
    }

    static String prayerChannel(String prayer) {
        return "fawz_adhan_" + prayer;
    }

    static void ensureChannels(Context c) {
        NotificationManager nm = (NotificationManager) c.getSystemService(NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O || nm == null) return;
        if (nm.getNotificationChannel(CHANNEL) == null) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "المنبّه · Alarms", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("Alarms from the Al Mutawwa alarm page");
            ch.setSound(null, null);  
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(ch);
        }
        for (int i = 0; i < PRAYERS.length; i++) {
            if (nm.getNotificationChannel(prayerChannel(PRAYERS[i])) != null) continue;
            NotificationChannel ch = new NotificationChannel(prayerChannel(PRAYERS[i]), PRAYER_NAMES[i], NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("الأذان من التطبيق، أو اختر نغمة هنا · Adhan from the app, or pick a tone here");
             
            ch.setSound(null, null);
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(ch);
        }
    }

    private Uri userTone(String prayer) {
        if (prayer == null || Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return null;
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        NotificationChannel ch = nm != null ? nm.getNotificationChannel(prayerChannel(prayer)) : null;
        return ch != null ? ch.getSound() : null;
    }

    private Notification notification(String id, JSONObject alarm) {
        return notification(id, alarm, true);
    }

    private Notification notification(String id, JSONObject alarm, boolean ongoing) {
        return notification(id, alarm, ongoing, false);
    }

    private PendingIntent ringIntent(String id) {
        Intent open = new Intent(this, id.startsWith("adhan-") ? (AlarmScheduler.prefs(this).getBoolean("fullScreenAdhan", false) ? AdhanActivity.class : MainActivity.class) : AlarmActivity.class).putExtra(EXTRA_ID, id)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        ActivityOptions opts = ActivityOptions.makeBasic();
        if (Build.VERSION.SDK_INT >= 35) {
            opts.setPendingIntentCreatorBackgroundActivityStartMode(ActivityOptions.MODE_BACKGROUND_ACTIVITY_START_ALLOWED);
        }
        return PendingIntent.getActivity(this, 11, open,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE, opts.toBundle());
    }

    private Notification notification(String id, JSONObject alarm, boolean ongoing, boolean quiet) {
        ensureChannels(this);
        String prayer = prayerOf(id, alarm);
        PendingIntent pi = ringIntent(id);
        String title = alarm.optString("title", "");
        if (title.isEmpty() || "Jawna".equals(title)) title = "المطوع";
        boolean adhan = id.startsWith("adhan-");
        NotificationCompat.Builder b = new NotificationCompat.Builder(this, prayer != null ? prayerChannel(prayer) : CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_fawz)
            .setColor(0xFF0D4A37)
            .setContentTitle(title)
            .setContentText(adhan ? (quiet ? "حان وقت الصلاة · تنبيه صامت" : "حان وقت الصلاة") : "اضغط لإيقاف المنبّه")  
            .setCategory(adhan && !AlarmScheduler.prefs(this).getBoolean("fullScreenAdhan", false) ? NotificationCompat.CATEGORY_REMINDER : NotificationCompat.CATEGORY_ALARM)  
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOngoing(ongoing)
            .setAutoCancel(!ongoing)
            .setSilent(!ongoing)
            .setContentIntent(pi);
         
        if (ongoing && (!adhan || (!quiet && AlarmScheduler.prefs(this).getBoolean("fullScreenAdhan", false)))) b.setFullScreenIntent(pi, true);
        if (ongoing && !adhan) {
            boolean mission = !"none".equals(alarm.optString("mission", "none"));
            PendingIntent stop = mission ? pi : PendingIntent.getService(this, 13,
                new Intent(this, AlarmService.class).setAction(ACTION_STOP).putExtra(EXTRA_ID, id),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            b.addAction(0, mission ? "ابدأ المهمة · Start mission" : "إيقاف · Stop", stop);
            if (alarm.optInt("snoozeMinutes", 0) > 0 && snoozeCount(this, id) < 3) {
                PendingIntent sn = PendingIntent.getService(this, 14,
                    new Intent(this, AlarmService.class).setAction(ACTION_SNOOZE).putExtra(EXTRA_ID, id),
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                b.addAction(0, "غفوة · Snooze", sn);
            }
        }
        if (ongoing && adhan) {
             
            PendingIntent stop = PendingIntent.getService(this, 12, new Intent(this, AlarmService.class).setAction(ACTION_STOP), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            b.addAction(0, "إيقاف · Stop", stop).setDeleteIntent(stop);
        }
        return b.build();
    }

     

    private void play(JSONObject alarm) {
        JSONObject sound = alarm.optJSONObject("sound");
        String kind = sound != null ? sound.optString("kind", "rain") : "rain";
        String id = alarm.optString("id", "");
        Uri tone = userTone(prayerOf(id, alarm));
        if (tone != null && playUri(tone, true)) return;  
        if ("adhan".equals(kind)) {
             
            int res = R.raw.fawz_adhan_adam;
            if (playUri(Uri.parse("android.resource://" + getPackageName() + "/" + res), false)) {
                if (player != null) player.setOnCompletionListener(mp -> adhanDone(id, alarm));
                if ("short".equals(sound.optString("length", ""))) handler.postDelayed(() -> adhanDone(id, alarm), 30_000L);
                return;
            }
        }
        if ("quran".equals(kind) && sound != null) {
            quranParts.clear();
            JSONArray parts = sound.optJSONArray("parts");
            if (parts != null) {
                for (int i = 0; i < parts.length(); i++) {
                    JSONObject p = parts.optJSONObject(i);
                    if (p != null) quranParts.add(new int[] { p.optInt("surah", 1), p.optInt("from", 1), p.optInt("to", p.optInt("from", 1)) });
                }
            }
            if (quranParts.isEmpty()) quranParts.add(new int[] { sound.optInt("surah", 1), sound.optInt("from", 1), sound.optInt("to", sound.optInt("from", 1)) });
            quranIndex = 0;
            playQuranPart(sound.optInt("reciter", 7), kind, true);
            return;
        }
        playRaw(kind);
    }

     
    private AudioManager.OnAudioFocusChangeListener prayerFocus;
    private android.media.AudioFocusRequest prayerRequest;

    private AudioManager.OnModeChangedListener prayerMode;

    private static boolean callMode(int mode) {
        return mode == AudioManager.MODE_RINGTONE || mode == AudioManager.MODE_IN_CALL ||
                mode == AudioManager.MODE_IN_COMMUNICATION ||
                (Build.VERSION.SDK_INT >= 30 && mode == AudioManager.MODE_CALL_SCREENING);
    }

    private boolean requestPrayerFocus(String id, JSONObject alarm) {
        AudioManager audio = (AudioManager) getSystemService(AUDIO_SERVICE);
        if (audio == null) return false;
        if (callMode(audio.getMode())) return false;
        if (Build.VERSION.SDK_INT >= 31) {
            prayerMode = mode -> { if (callMode(mode) && id.equals(ringingId)) adhanDone(id, alarm); };
            audio.addOnModeChangedListener(getMainExecutor(), prayerMode);
            if (callMode(audio.getMode())) return false;
        }
        prayerFocus = change -> {
            if (change == AudioManager.AUDIOFOCUS_LOSS || change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT ||
                    change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK) {
                handler.post(() -> { if (id.equals(ringingId)) adhanDone(id, alarm); });
            }
        };
        if (Build.VERSION.SDK_INT >= 26) {
            prayerRequest = new android.media.AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                    .setAudioAttributes(alarmAudio()).setWillPauseWhenDucked(true)
                    .setOnAudioFocusChangeListener(prayerFocus,handler).build();
            return audio.requestAudioFocus(prayerRequest) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
        }
        return audio.requestAudioFocus(prayerFocus,AudioManager.STREAM_ALARM,AudioManager.AUDIOFOCUS_GAIN_TRANSIENT) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
    }

    private void dropPrayerFocus() {
        AudioManager audio = (AudioManager) getSystemService(AUDIO_SERVICE);
        if (Build.VERSION.SDK_INT >= 31 && audio != null && prayerMode != null) {
            audio.removeOnModeChangedListener(prayerMode);
            prayerMode = null;
        }
        if (audio != null && prayerFocus != null) {
            if (Build.VERSION.SDK_INT >= 26 && prayerRequest != null) audio.abandonAudioFocusRequest(prayerRequest);
            else audio.abandonAudioFocus(prayerFocus);
        }
        prayerFocus = null; prayerRequest = null;
    }

    private boolean playPrayer(String id, JSONObject alarm) {
        if (!requestPrayerFocus(id,alarm)) { handler.post(() -> adhanDone(id,alarm)); return false; }

        JSONObject sound = alarm.optJSONObject("sound");
        String kind = sound != null ? sound.optString("kind", "note") : "note";
        Uri tone = userTone(prayerOf(id, alarm));
        java.io.File own = FawzPrayerSoundPlugin.file(this,prayerOf(id,alarm));
        if ("adhan".equals(kind) && own != null && own.isFile() && playUri(Uri.fromFile(own),false)) {
            vibrateOnce();
            if (player != null) player.setOnCompletionListener(mp -> adhanDone(id,alarm));
            if ("short".equals(sound.optString("length",""))) handler.postDelayed(() -> adhanDone(id,alarm),30_000L);
            return true;
        }
        vibrateOnce();
        if ("adhan".equals(kind) && tone == null) {
            int res = R.raw.fawz_adhan_adam;
            if (playUri(Uri.parse("android.resource://" + getPackageName() + "/" + res), false)) {
                if (player != null) player.setOnCompletionListener(mp -> adhanDone(id, alarm));
                if ("short".equals(sound.optString("length", ""))) handler.postDelayed(() -> adhanDone(id, alarm), 30_000L);
                return true;
            }
        }
         
        Uri u = tone != null ? tone : Uri.parse("android.resource://" + getPackageName() + "/" + ("beeps".equals(kind) ? R.raw.fawz_alarm_beeps : R.raw.fawz_note));
        try {
            MediaPlayer p = new MediaPlayer();
            p.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            p.setDataSource(this, u);
            p.setLooping(false);
            p.prepare();
            p.setOnCompletionListener(mp -> adhanDone(id, alarm));
            startPlayer(p, true);
        } catch (Exception e) {   }
        handler.postDelayed(() -> adhanDone(id, alarm), tone != null ? 30_000L : "beeps".equals(kind) ? 10_000L : 6_000L);
        return false;
    }

     
    private boolean quietNow(JSONObject alarm) {
        JSONObject q = alarm.optJSONObject("quiet");
        if (q != null) {
            if (q.optBoolean("manual", false)) return true;
            if (System.currentTimeMillis() <= q.optLong("until", 0L)) return true;
        }
        if (phoneMuted()) return true;
        return q != null && q.optBoolean("mosque", false) && nearMosque(q);
    }

     
    private boolean phoneMuted() {
        try {
            AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
            if (am != null && am.getRingerMode() != AudioManager.RINGER_MODE_NORMAL) return true;
        } catch (Exception ignored) { }
        try {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                int f = nm.getCurrentInterruptionFilter();
                if (f == NotificationManager.INTERRUPTION_FILTER_NONE || f == NotificationManager.INTERRUPTION_FILTER_ALARMS || f == NotificationManager.INTERRUPTION_FILTER_PRIORITY) return true;
            }
        } catch (Exception ignored) { }
        return false;
    }

     
    private boolean nearMosque(JSONObject q) {
        JSONArray list = q.optJSONArray("mosques");
        if (list == null || list.length() == 0) return false;
        Location best = null;
        try {
            LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
            if (lm == null) return false;
            for (String p : lm.getProviders(true)) {
                Location l;
                try { l = lm.getLastKnownLocation(p); } catch (SecurityException e) { continue; }
                if (l != null && (best == null || l.getTime() > best.getTime())) best = l;
            }
        } catch (Exception e) { return false; }
        if (best == null || System.currentTimeMillis() - best.getTime() > 20 * 60_000L || best.getAccuracy() > 250f) return false;
        double r = q.optDouble("r", 150);
        float[] out = new float[1];
        for (int i = 0; i < list.length(); i++) {
            JSONArray m = list.optJSONArray(i);
            if (m == null || m.length() < 2) continue;
            Location.distanceBetween(best.getLatitude(), best.getLongitude(), m.optDouble(0), m.optDouble(1), out);
            if (out[0] <= r) return true;
        }
        return false;
    }

     
    private void vibrateOnce() {
        vibrator = (Vibrator) getSystemService(VIBRATOR_SERVICE);
        if (vibrator == null || !vibrator.hasVibrator()) return;
        long[] pattern = { 0, 350, 180, 350 };
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) vibrator.vibrate(VibrationEffect.createWaveform(pattern, -1));
        else vibrator.vibrate(pattern, -1);
    }

    static int rawFor(String kind) {
        switch (kind) {
            case "beeps": return R.raw.fawz_alarm_beeps;
            case "rain": return R.raw.fawz_rain;
            case "window": return R.raw.fawz_window;
            case "waves": return R.raw.fawz_waves;
            case "stream": return R.raw.fawz_stream;
            case "wind": return R.raw.fawz_wind;
            case "birds": return R.raw.fawz_birds;
            case "thunder_rain": return R.raw.fawz_thunder_rain;
            case "roof_rain": return R.raw.fawz_roof_rain;
            case "crickets": return R.raw.fawz_crickets;
            case "forest": return R.raw.fawz_forest;
            case "cave": return R.raw.fawz_cave;
            case "fire": return R.raw.fawz_fire;
            default: return R.raw.fawz_rain;
        }
    }

    private AudioAttributes alarmAudio() {
        return new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
    }

    private void playRaw(String kind) {
        boolean ok = playUri(Uri.parse("android.resource://" + getPackageName() + "/" + rawFor(kind)), true);
        if (!ok && rawFor(kind) != R.raw.fawz_rain) {
            playUri(Uri.parse("android.resource://" + getPackageName() + "/" + R.raw.fawz_rain), true);
        }
    }

    private boolean playUri(Uri uri, boolean loop) {
        MediaPlayer p = null;
        try {
            p = new MediaPlayer();
            p.setAudioAttributes(alarmAudio());
            p.setDataSource(this, uri);
            p.setLooping(loop);
            p.prepare();
            startPlayer(p, true);
            return true;
        } catch (Exception e) {
            if (player == p) player = null;
            if (p != null) p.release();
            return false;  
        }
    }

     
    private void adhanDone(String id, JSONObject alarm) {
        if (ringingId == null || !ringingId.equals(id)) return;
        ringingId = null;
        stopSound();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) stopForeground(STOP_FOREGROUND_DETACH);
        else stopForeground(false);
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (nm != null) nm.notify(NOTIFICATION_ID, notification(id, alarm, false));
        stopSelf();
    }

    private void startPlayer(MediaPlayer p, boolean first) {
        if (player != null && player != p) {
            try { player.stop(); } catch (Exception ignored) { }
            player.release();
        }
        player = p;
        if (first) volume = ramp ? 0.4f : 1f;
        p.setVolume(volume, volume);
        p.start();
        if (first && ramp) rampUp();
    }

    private void rampUp() {
        handler.postDelayed(new Runnable() {
            @Override public void run() {
                if (player == null) return;
                volume = Math.min(1f, volume + 0.06f);
                try { player.setVolume(volume, volume); } catch (Exception ignored) { }
                if (volume < 1f) handler.postDelayed(this, 2000);
            }
        }, 2000);
    }

    private void playQuranPart(int reciter, String fallbackKind, boolean first) {
        int[] part = quranParts.get(quranIndex % quranParts.size());
        String base = String.format(Locale.US, "%s/quran/audio/%d/%03d", REMOTE, reciter, part[0]);
        new Thread(() -> {
            long start = 0, end = -1;
            boolean ok = false;
            try {
                HttpURLConnection con = (HttpURLConnection) new URL(base + ".json").openConnection();
                con.setConnectTimeout(8000);
                con.setReadTimeout(8000);
                try (InputStream in = con.getInputStream(); Scanner sc = new Scanner(in, "UTF-8").useDelimiter("\\A")) {
                    JSONArray t = new JSONObject(sc.hasNext() ? sc.next() : "{}").optJSONArray("timings");
                    if (t != null) {
                        JSONArray a = t.optJSONArray(part[1] - 1), b = t.optJSONArray(part[2] - 1);
                        if (a != null) start = a.optLong(0, 0);
                        if (b != null) end = b.optLong(1, -1);
                    }
                    ok = true;
                }
            } catch (Exception ignored) { }
            final long s = start, e = end;
            final boolean online = ok;
            handler.post(() -> {
                if (ringingId == null) return;
                if (!online) { if (player == null) playRaw(fallbackKind.equals("quran") ? "rain" : fallbackKind); return; }
                try {
                    MediaPlayer p = new MediaPlayer();
                    p.setAudioAttributes(alarmAudio());
                    p.setDataSource(base + ".mp3");
                    p.setOnPreparedListener(mp -> {
                        if (ringingId == null) { mp.release(); return; }
                        mp.seekTo((int) s);
                        startPlayer(mp, first);
                        watchEnd(mp, e, reciter, fallbackKind);
                    });
                    p.setOnCompletionListener(mp -> nextPart(reciter, fallbackKind));
                    p.setOnErrorListener((mp, what, extra) -> { if (player == null || player == mp) { player = null; playRaw("rain"); } return true; });
                    p.prepareAsync();
                } catch (Exception ex) {
                    playRaw("rain");
                }
            });
        }).start();
    }

    private void watchEnd(MediaPlayer mp, long end, int reciter, String fallbackKind) {
        if (end <= 0) return;
        handler.postDelayed(new Runnable() {
            @Override public void run() {
                if (player != mp || ringingId == null) return;
                try {
                    if (mp.getCurrentPosition() >= end) { nextPart(reciter, fallbackKind); return; }
                } catch (Exception ignored) { return; }
                handler.postDelayed(this, 250);
            }
        }, 250);
    }

    private void nextPart(int reciter, String fallbackKind) {
        if (ringingId == null) return;
        quranIndex++;
        playQuranPart(reciter, fallbackKind, false);
    }

    private void vibrate() {
        vibrator = (Vibrator) getSystemService(VIBRATOR_SERVICE);
        if (vibrator == null || !vibrator.hasVibrator()) return;
        long[] pattern = { 0, 600, 900 };
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) vibrator.vibrate(VibrationEffect.createWaveform(pattern, 0), alarmAudio());
        else vibrator.vibrate(pattern, 0);
    }
}
