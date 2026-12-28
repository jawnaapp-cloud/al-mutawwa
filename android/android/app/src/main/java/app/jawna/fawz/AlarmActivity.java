package app.jawna.fawz;

import android.app.Activity;
import android.content.*;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.view.*;
import android.widget.*;
import android.animation.ObjectAnimator;
import android.animation.ValueAnimator;
import java.text.SimpleDateFormat;
import java.util.*;
import org.json.JSONObject;

 
public class AlarmActivity extends Activity {
    private String id;
    private ObjectAnimator pulse;
    private boolean registered;
    private final BroadcastReceiver changed = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) {
            if (id == null || !id.equals(AlarmService.ringingId)) finish();
        }
    };
    private int dp(float n) { return (int)(n * getResources().getDisplayMetrics().density + .5f); }
    private TextView text(String value, int size, int color) {
        TextView v = new TextView(this); v.setText(value); v.setTextSize(size);
        v.setTextColor(color); v.setGravity(Gravity.CENTER); return v;
    }
    private GradientDrawable circle(int fill, int stroke) {
        GradientDrawable d = new GradientDrawable(); d.setShape(GradientDrawable.OVAL);
        d.setColor(fill); d.setStroke(dp(1), stroke); return d;
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
            android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, () -> { });
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true); }
        else getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        getWindow().setStatusBarColor(0xff0d1b2a); getWindow().setNavigationBarColor(0xff06281e);
        IntentFilter f = new IntentFilter(AlarmService.ACTION_CHANGED);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(changed, f, Context.RECEIVER_NOT_EXPORTED);
        else registerReceiver(changed, f);
        registered = true;
        show(getIntent());
    }
    @Override protected void onNewIntent(Intent intent) { super.onNewIntent(intent); setIntent(intent); show(intent); }
    @Override protected void onResume() { super.onResume(); if (id == null || !id.equals(AlarmService.ringingId)) finish(); }
    private void show(Intent intent) {
        id = intent.getStringExtra(AlarmService.EXTRA_ID);
        if (id == null || !id.equals(AlarmService.ringingId) || id.startsWith("adhan-")) { finish(); return; }
        if (pulse != null) pulse.cancel();
        JSONObject a = AlarmScheduler.find(this, id);
        if (a == null) { finish(); return; }
        String lg = app.jawna.fawz.widget.T.code(a.optString("lang", app.jawna.fawz.widget.T.appLang(this))); boolean en = !"ar".equals(lg);  
        boolean mission = !"none".equals(a.optString("mission", "none"));
        int gold = 0xffd9bd78, white = 0xfff5f4ee;
        LinearLayout root = new LinearLayout(this); root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER_HORIZONTAL); root.setPadding(dp(24), dp(28), dp(24), dp(28));
        root.setLayoutDirection(app.jawna.fawz.widget.T.rtl(lg) ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        root.setBackground(new GradientDrawable(GradientDrawable.Orientation.TL_BR, new int[]{0xff0d1b2a, 0xff06281e}));
        root.addView(text(app.jawna.fawz.widget.T.pick(lg, "فــوز  ·  المنبّه", "F A W Z  ·  A L A R M"), 15, gold));
        Space top = new Space(this); root.addView(top, new LinearLayout.LayoutParams(1, 0, .7f));
        TextClock clock = new TextClock(this); clock.setFormat12Hour("hh:mm"); clock.setFormat24Hour("HH:mm");
        clock.setTextLocale(en ? Locale.ENGLISH : new Locale("ar"));   clock.setTextSize(76); clock.setTextColor(white);
        clock.setTypeface(Typeface.create("sans-serif-light", Typeface.NORMAL)); clock.setGravity(Gravity.CENTER);
        root.addView(clock, new LinearLayout.LayoutParams(-1, -2));
        root.addView(text(a.optString("title", app.jawna.fawz.widget.T.pick(lg, "حان وقت الاستيقاظ", "Time to wake up")), 24, white));
        TextView date = text(new SimpleDateFormat(en ? "EEEE, d MMMM yyyy" : "EEEE، d MMMM yyyy", "en".equals(lg) ? Locale.ENGLISH : new Locale(lg)).format(new Date()), 14, 0xffa6bdb3);
        date.setPadding(0, dp(16), 0, dp(24)); root.addView(date);
        FrameLayout orb = new FrameLayout(this);
        View halo = new View(this); halo.setBackground(circle(0x123caa88, 0x557ec4a0));
        orb.addView(halo, new FrameLayout.LayoutParams(-1, -1));
        TextView mark = text("☾", 62, gold); mark.setBackground(circle(0xff103c32, gold));
        FrameLayout.LayoutParams mp = new FrameLayout.LayoutParams(dp(112), dp(112), Gravity.CENTER); orb.addView(mark, mp);
        root.addView(orb, new LinearLayout.LayoutParams(dp(168), dp(168)));
        pulse = ObjectAnimator.ofFloat(halo, View.ALPHA, .25f, 1f); pulse.setDuration(1800);
        pulse.setRepeatCount(ValueAnimator.INFINITE); pulse.setRepeatMode(ValueAnimator.REVERSE); pulse.start();
        TextView hint = text(app.jawna.fawz.widget.T.pick(lg, "بداية جديدة تنتظرك", "A fresh beginning awaits"), 15, 0xffa6bdb3);
        hint.setPadding(0, dp(24), 0, 0); root.addView(hint);
        root.addView(new Space(this), new LinearLayout.LayoutParams(1, 0, 1f));
        LinearLayout actions = new LinearLayout(this); actions.setGravity(Gravity.CENTER); actions.setOrientation(LinearLayout.HORIZONTAL);
        int minutes = a.optInt("snoozeMinutes", 0);
        if (minutes > 0 && AlarmService.snoozeCount(this, id) < 3) {
            Button sn = button(app.jawna.fawz.widget.T.pick(lg, "غفوة\n%1$s دقائق", "Snooze\n%1$s min").replace("%1$s", String.valueOf(minutes)), 0xff164c40, gold);
            sn.setOnClickListener(v -> AlarmService.snoozeAlarm(this, id)); actions.addView(sn, buttonParams());
        }
        Button stop = button(mission ? (app.jawna.fawz.widget.T.pick(lg, "ابدأ المهمة", "Start\nmission")) : (app.jawna.fawz.widget.T.pick(lg, "إيقاف", "Stop")), mission ? 0xff18775b : 0xffa54448, white);
        stop.setOnClickListener(v -> {
            if (!id.equals(AlarmService.ringingId)) { finish(); return; }
            if (mission) {
                startActivity(new Intent(this, MainActivity.class).putExtra(AlarmService.EXTRA_ID, id)
                    .putExtra("mission", true).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP));
                finish();
            } else AlarmService.stop(this);
        });
        actions.addView(stop, buttonParams()); root.addView(actions);
        setContentView(root);
    }
    private LinearLayout.LayoutParams buttonParams() {
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(dp(116), dp(116)); p.setMargins(dp(12), dp(8), dp(12), dp(8)); return p;
    }
    private Button button(String title, int color, int ink) {
        Button b = new Button(this); b.setText(title); b.setAllCaps(false); b.setTextSize(18); b.setTextColor(ink);
        b.setPadding(dp(8), 0, dp(8), 0); b.setBackground(circle(color, 0x44ffffff)); b.setElevation(dp(4)); return b;
    }
    @Override public boolean onKeyDown(int key, KeyEvent event) {
        if (key == KeyEvent.KEYCODE_VOLUME_UP || key == KeyEvent.KEYCODE_VOLUME_DOWN || key == KeyEvent.KEYCODE_VOLUME_MUTE) return true;
        return super.onKeyDown(key, event);
    }
    @Override public boolean onKeyUp(int key, KeyEvent event) {
        if (key == KeyEvent.KEYCODE_VOLUME_UP || key == KeyEvent.KEYCODE_VOLUME_DOWN || key == KeyEvent.KEYCODE_VOLUME_MUTE) return true;
        return super.onKeyUp(key, event);
    }
    @Override public void onBackPressed() {   }
    @Override protected void onDestroy() {
        if (registered) unregisterReceiver(changed);
        if (pulse != null) pulse.cancel(); super.onDestroy();
    }
}
