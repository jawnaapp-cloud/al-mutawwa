package app.jawna.fawz.dream;

import android.app.KeyguardManager;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.*;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.provider.Settings;
import android.util.Log;

 
public final class FallbackLauncher {
    private static final int JOB_ID = 0xFA02;
    private static BroadcastReceiver unplugObserver;
     
    static final int RETRY_JOB_ID = 0xFA04;
    private static final long RETRY_DELAY = 2 * 60 * 1000L;
    private static final Handler handler = new Handler(Looper.getMainLooper());
    private static BroadcastReceiver screenObserver;
    private static Runnable screenRetry;
     
    static final int UNPLUG_JOB_ID = 0xFA03;
    private FallbackLauncher() { }
    private static android.content.SharedPreferences prefs(Context c) { return c.getSharedPreferences("fawz_dream", Context.MODE_PRIVATE); }
    public static boolean enabled(Context c) { try { return prefs(c).getBoolean("dreamFallback", false); } catch (Exception ignored) { return false; } }
    public static boolean charging(Context c) {
        try { Intent b = c.registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED)); return b != null && b.getIntExtra(android.os.BatteryManager.EXTRA_PLUGGED, 0) != 0; }
        catch (Exception ignored) { return false; }
    }
    public static boolean overlayGranted(Context c) {
        try { return Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(c); } catch (Exception ignored) { return false; }
    }
     
    private static boolean decision(String reason, boolean allowed) {
        Log.i("FawzDream", "eligible=" + allowed + " reason=" + reason);
        return allowed;
    }
    private static boolean eligible(Context c) { return eligible(c, false, false); }
    private static boolean eligible(Context c, boolean powerConnected, boolean defer) {
        if (!enabled(c)) return decision("disabled", false);
        if (!powerConnected && !charging(c)) return decision("not-charging", false);
        if (Build.VERSION.SDK_INT >= 29 && !overlayGranted(c)) return decision("no-overlay", false);
        PowerManager power = (PowerManager)c.getSystemService(Context.POWER_SERVICE);
        KeyguardManager keyguard = (KeyguardManager)c.getSystemService(Context.KEYGUARD_SERVICE);
        if ((power == null || power.isInteractive()) && (keyguard == null || !keyguard.isKeyguardLocked())) {
            if (defer) { observeScreenOff(c); scheduleRetry(c); }
            return decision("screen-on", false);
        }
        if (DeviceCompatibilityHelper.isSystemDreamAvailable(c) && !prefs(c).getBoolean("forceFallback", false)) return decision("system-dream", false);
        return decision("ready", true);
    }
     
    public static boolean stillEligible(Context c) {
        try {
            if (!enabled(c)) return decision("disabled", false);
            if (!charging(c)) return decision("not-charging", false);
            return decision("still-ok", true);
        } catch (Exception ignored) { return false; }
    }
    public static boolean maybeLaunch(Context c) { return maybeLaunch(c, false); }
    private static synchronized boolean maybeLaunch(Context c, boolean powerConnected) {
        try {
            if (prefs(c).getBoolean("chargeConsumed", false)) return decision("charge-consumed", false);
            if (!eligible(c, powerConnected, true)) return false;
            c.startActivity(new Intent(c, FallbackDreamActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            prefs(c).edit().putBoolean("chargeConsumed", true).commit();
            try { cancelRetry(c); }
            catch (Exception e) { Log.w("FawzDream", "launch retry cleanup failed", e); }
            Log.i("FawzDream", "launch requested; charge consumed");
            return true;
        } catch (Exception e) { Log.w("FawzDream", "launch failed", e); return false; }
    }
    private static void scheduleRetry(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        int tries = prefs(c).getInt("chargeRetryTries", 0);
        if (tries >= 30) { Log.i("FawzDream", "retry cap reached: " + tries); return; }
        JobScheduler jobs = (JobScheduler)c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (jobs != null && jobs.getPendingJob(RETRY_JOB_ID) == null) {
            int result = jobs.schedule(new JobInfo.Builder(RETRY_JOB_ID, new ComponentName(c, ChargeJobService.class))
                .setMinimumLatency(RETRY_DELAY).setPersisted(true).build());
            Log.i("FawzDream", "retry scheduled result=" + result + " tries=" + tries);
        }
    }
    private static void observeScreenOff(Context context) {
        if (screenObserver != null) return;
        Context app = context.getApplicationContext();
        BroadcastReceiver observer = new BroadcastReceiver() {
            @Override public void onReceive(Context c, Intent i) {
                synchronized (FallbackLauncher.class) {
                    if (!Intent.ACTION_SCREEN_OFF.equals(i.getAction())) return;
                    if (screenRetry != null) handler.removeCallbacks(screenRetry);
                    screenRetry = () -> {
                        synchronized (FallbackLauncher.class) {
                            screenRetry = null;
                            Log.i("FawzDream", "screen-off delayed retry");
                            onChargingJob(app);
                        }
                    };
                    handler.postDelayed(screenRetry, 1500L);
                    Log.i("FawzDream", "screen-off retry in 1500ms");
                }
            }
        };
        try {
            if (Build.VERSION.SDK_INT >= 33) app.registerReceiver(observer, new IntentFilter(Intent.ACTION_SCREEN_OFF), Context.RECEIVER_NOT_EXPORTED);
            else app.registerReceiver(observer, new IntentFilter(Intent.ACTION_SCREEN_OFF));
            screenObserver = observer;
            Log.i("FawzDream", "screen-off observer registered");
        } catch (Exception e) { Log.w("FawzDream", "screen-off observer failed", e); }
    }
    private static void cancelRetry(Context c) {
        JobScheduler jobs = (JobScheduler)c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (jobs != null) jobs.cancel(RETRY_JOB_ID);
        if (screenRetry != null) { handler.removeCallbacks(screenRetry); screenRetry = null; }
        if (screenObserver != null) {
            c.getApplicationContext().unregisterReceiver(screenObserver);
            screenObserver = null;
        }
        Log.i("FawzDream", "pending retries cleared");
    }
    public static synchronized void onRetryJob(Context c) {
        try {
            if (!enabled(c)) { cancelRetry(c); decision("disabled", false); return; }
            if (!charging(c)) { unplugged(c); return; }
            if (prefs(c).getBoolean("chargeConsumed", false)) { cancelRetry(c); decision("charge-consumed", false); return; }
            int tries = prefs(c).getInt("chargeRetryTries", 0);
            if (tries >= 30) { Log.i("FawzDream", "retry cap reached: " + tries); return; }
            prefs(c).edit().putInt("chargeRetryTries", tries + 1).commit();
            Log.i("FawzDream", "cold retry attempt=" + (tries + 1));
             
            JobScheduler jobs = (JobScheduler)c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (jobs != null) jobs.cancel(RETRY_JOB_ID);
            onChargingJob(c);
        } catch (Exception e) { Log.w("FawzDream", "retry failed", e); }
    }
    public static void schedule(Context c) { schedule(c, false); }
    private static void schedule(Context c, boolean replace) {
        try {
            if (Build.VERSION.SDK_INT < 26 || !enabled(c)) return;
            JobScheduler jobs = (JobScheduler)c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (jobs != null && (replace || jobs.getPendingJob(JOB_ID) == null))
                jobs.schedule(new JobInfo.Builder(JOB_ID, new ComponentName(c, ChargeJobService.class)).setRequiresCharging(true).setPersisted(true).build());
        } catch (Exception ignored) { }
    }
    private static void watchUnplug(Context c, boolean replace) {
        if (Build.VERSION.SDK_INT < 26 || !enabled(c)) return;
        JobScheduler jobs = (JobScheduler)c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (jobs != null && (replace || jobs.getPendingJob(UNPLUG_JOB_ID) == null))
            jobs.schedule(new JobInfo.Builder(UNPLUG_JOB_ID, new ComponentName(c, ChargeJobService.class))
                .setMinimumLatency(15 * 60 * 1000L).setPersisted(true).build());
    }
    public static synchronized void unplugged(Context c) {
        try {
            prefs(c).edit().putBoolean("chargeConsumed", false).putInt("chargeRetryTries", 0).commit();
            cancelRetry(c);
            Log.i("FawzDream", "unplugged; charge session reset");
            JobScheduler jobs = (JobScheduler)c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (jobs != null) jobs.cancel(UNPLUG_JOB_ID);
            schedule(c, true);
        } catch (Exception ignored) { }
    }
    public static synchronized void onUnplugJob(Context c) {
        try {
            if (!enabled(c)) return;
            if (charging(c)) watchUnplug(c, true);
            else unplugged(c);
        } catch (Exception ignored) { }
    }
    public static void onChargingJob(Context c) { onChargingJob(c, false); }
    public static synchronized void onChargingJob(Context c, boolean powerConnected) {
        try {
            if (!enabled(c)) { decision("disabled", false); return; }
            observeUnplug(c);
            if (!powerConnected && !charging(c)) { unplugged(c); return; }
            if (prefs(c).getBoolean("chargeConsumed", false)) { decision("charge-consumed", false); watchUnplug(c, false); return; }
            watchUnplug(c, false);
            Log.i("FawzDream", "charging trigger powerConnected=" + powerConnected);
            maybeLaunch(c, powerConnected);
        } catch (Exception e) { Log.w("FawzDream", "charging trigger failed", e); }
    }
    private static void observeUnplug(Context context) {
        if (unplugObserver != null) return;
        Context app = context.getApplicationContext();
        BroadcastReceiver observer = new BroadcastReceiver() {
             
            @Override public void onReceive(Context c, Intent i) {
                if (Intent.ACTION_POWER_DISCONNECTED.equals(i.getAction())) unplugged(c);
                else if (Intent.ACTION_POWER_CONNECTED.equals(i.getAction())) onChargingJob(c, true);
            }
        };
        try {
            IntentFilter filter = new IntentFilter(Intent.ACTION_POWER_DISCONNECTED);
            filter.addAction(Intent.ACTION_POWER_CONNECTED);
            if (Build.VERSION.SDK_INT >= 33) app.registerReceiver(observer, filter, Context.RECEIVER_NOT_EXPORTED);
            else app.registerReceiver(observer, filter);
            unplugObserver = observer;
        } catch (Exception ignored) { }
    }
    public static synchronized void restore(Context c) {
        try {
            if (!enabled(c)) return;
            observeUnplug(c);
            if (!charging(c)) unplugged(c);
            else {
                schedule(c);
                if (prefs(c).getBoolean("chargeConsumed", false)) watchUnplug(c, false);
            }
        } catch (Exception ignored) { }
    }
    public static synchronized void setEnabled(Context c, boolean value) {
        try {
            prefs(c).edit().putBoolean("dreamFallback", value).putBoolean("chargeConsumed", false).putInt("chargeRetryTries", 0).commit();
            int state = value ? android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_ENABLED : android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
            for (Class<?> cls : new Class<?>[]{PowerConnectionReceiver.class, ChargeJobService.class})
                c.getPackageManager().setComponentEnabledSetting(new ComponentName(c, cls), state, android.content.pm.PackageManager.DONT_KILL_APP);
            if (value) restore(c);
            else {
                cancelRetry(c);
                JobScheduler jobs = (JobScheduler)c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
                if (jobs != null) { jobs.cancel(JOB_ID); jobs.cancel(UNPLUG_JOB_ID); }
                if (unplugObserver != null) { c.getApplicationContext().unregisterReceiver(unplugObserver); unplugObserver = null; }
                FallbackDreamActivity.close();
            }
        } catch (Exception ignored) { }
    }
}
