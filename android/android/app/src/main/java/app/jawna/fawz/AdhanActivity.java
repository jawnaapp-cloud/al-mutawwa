package app.jawna.fawz;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.util.Date;
import org.json.JSONObject;

 
public class AdhanActivity extends Activity {
    private final Handler handler = new Handler(Looper.getMainLooper());
    private String id;
    private final Runnable watch = new Runnable() {
        @Override public void run() {
            if (id == null || !id.equals(AlarmService.ringingId)) finish();
            else handler.postDelayed(this, 500);
        }
    };
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true); }
        else getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        id = getIntent().getStringExtra(AlarmService.EXTRA_ID);
        if (id == null || !id.equals(AlarmService.ringingId) || !AlarmScheduler.prefs(this).getBoolean("fullScreenAdhan", false)) { finish(); return; }
        JSONObject alarm = AlarmScheduler.find(this, id);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        root.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        root.setPadding(32, 48, 32, 48);
        root.setBackgroundColor(0xFF0D4A37);
        TextView title = new TextView(this);
        title.setText("adhan-test".equals(id) ? "اختبار الأذان · Test adhan" : alarm == null ? "حان وقت الصلاة · Adhan" : alarm.optString("title", "حان وقت الصلاة · Adhan"));
        String prayer = alarm == null ? null : AlarmService.prayerOf(id, alarm);
        if (prayer != null) for (int i = 0; i < AlarmService.PRAYERS.length; i++) {
            if (prayer.equals(AlarmService.PRAYERS[i])) title.setText(AlarmService.PRAYER_NAMES[i]);
        }
        title.setTextColor(0xFFFFFFFF); title.setTextSize(30); title.setGravity(Gravity.CENTER);
        root.addView(title);
        TextView time = new TextView(this);
        time.setText(android.text.format.DateFormat.getTimeFormat(this).format(new Date()));
        time.setTextColor(0xFFFFFFFF); time.setTextSize(24); root.addView(time);
        for (String label : new String[]{"إيقاف / Stop", "كتم / Mute"}) {
            Button button = new Button(this); button.setText(label); button.setTextSize(24);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2); lp.topMargin = 24;
            root.addView(button, lp);
            button.setOnClickListener(v -> { AlarmService.stop(this); finish(); });
        }
        setContentView(root);
        handler.post(watch);
    }
     
    @Override protected void onNewIntent(android.content.Intent intent) {
        super.onNewIntent(intent);
        String next = intent.getStringExtra(AlarmService.EXTRA_ID);
        if (next == null || !next.equals(AlarmService.ringingId)
                || !AlarmScheduler.prefs(this).getBoolean("fullScreenAdhan", false)) { finish(); return; }
        if (!next.equals(id)) { setIntent(intent); recreate(); }
    }
    @Override protected void onDestroy() { handler.removeCallbacksAndMessages(null); super.onDestroy(); }
}
