package app.jawna.fawz.dream;

import android.app.Activity;
import android.app.KeyguardManager;
import android.util.Log;
import android.content.*;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import java.lang.ref.WeakReference;

 
public class FallbackDreamActivity extends Activity {
    private static WeakReference<FallbackDreamActivity> current = new WeakReference<>(null);
    private DreamPanel panel;
    private final OledBurnInProtector protector = new OledBurnInProtector();
    private boolean registered, preview, lockedAtStart;
    private KeyguardManager keyguard;
    public static void close() {
        FallbackDreamActivity a = current.get(); if (a != null) a.runOnUiThread(a::finish);
    }
    private final BroadcastReceiver unplug = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent intent) {
            if (Intent.ACTION_USER_PRESENT.equals(intent.getAction())) {
                if (!preview && lockedAtStart) {
                    Log.d("FawzDream", "User unlocked; closing dream");
                    finish();
                }
            } else if (Intent.ACTION_POWER_DISCONNECTED.equals(intent.getAction())) {
                getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                finish(); FallbackLauncher.unplugged(c);
            }
        }
    };
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        preview = getIntent().getBooleanExtra("preview", false);
        keyguard = (KeyguardManager) getSystemService(KEYGUARD_SERVICE);
        lockedAtStart = keyguard != null && keyguard.isKeyguardLocked();
        if (!preview && !FallbackLauncher.stillEligible(this)) { finish(); return; }
        current = new WeakReference<>(this);
        if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true); }
        else getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
        if (FallbackLauncher.charging(this)) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        WindowManager.LayoutParams lp = getWindow().getAttributes();
        lp.screenBrightness = getSharedPreferences("fawz_dream", MODE_PRIVATE).getBoolean("dim", true) ? 0.1f : WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE;
        getWindow().setAttributes(lp);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        panel = new DreamPanel(this); panel.setOnClickListener(v -> dismissFromTap()); setContentView(panel);
        protector.attach(panel.content());
        try {
            IntentFilter filter = new IntentFilter(Intent.ACTION_POWER_DISCONNECTED);
            filter.addAction(Intent.ACTION_USER_PRESENT);
            if (Build.VERSION.SDK_INT >= 33) registerReceiver(unplug, filter, Context.RECEIVER_NOT_EXPORTED);
            else registerReceiver(unplug, filter);
            registered = true;
        } catch (Exception ignored) { if (!preview) finish(); }
         
        if (!preview && !FallbackLauncher.charging(this)) { finish(); FallbackLauncher.unplugged(this); }
    }
    private void finishIfUnlocked() {
        if (!preview && lockedAtStart && keyguard != null && !keyguard.isKeyguardLocked()) {
            Log.d("FawzDream", "Keyguard unlocked; closing dream");
            finish();
        }
    }
    private void dismissFromTap() {
        if (preview) { finish(); return; }
        if (keyguard != null && keyguard.isKeyguardLocked()) {
            if (Build.VERSION.SDK_INT >= 26) {
                keyguard.requestDismissKeyguard(this, new KeyguardManager.KeyguardDismissCallback() {
                    @Override public void onDismissSucceeded() {
                        Log.d("FawzDream", "Keyguard dismissed; closing dream");
                        finish();
                    }
                    @Override public void onDismissCancelled() { Log.d("FawzDream", "Keyguard dismissal cancelled"); }
                    @Override public void onDismissError() { Log.d("FawzDream", "Keyguard dismissal failed"); }
                });
            }
            return;
        }
        finish();
    }
    @Override protected void onResume() { super.onResume(); finishIfUnlocked(); }
    @Override public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        finishIfUnlocked();
    }
    @Override protected void onStart() { super.onStart(); if (panel != null) { panel.start(); protector.start(); } }
    @Override protected void onStop() { protector.stop(); if (panel != null) panel.stop(); super.onStop(); }
    @Override protected void onDestroy() {
        protector.stop(); protector.attach(null); if (panel != null) panel.stop();
        if (registered) try { unregisterReceiver(unplug); } catch (Exception ignored) { }
        if (current.get() == this) current.clear(); super.onDestroy();
    }
}
