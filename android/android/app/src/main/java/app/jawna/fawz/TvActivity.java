package app.jawna.fawz;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.StateListDrawable;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import app.jawna.fawz.dream.DreamPanel;
import app.jawna.fawz.dream.OledBurnInProtector;

 
public final class TvActivity extends Activity {
    private DreamPanel panel;
    private final OledBurnInProtector protector = new OledBurnInProtector();
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
         
        try {
            android.content.ComponentName dream = new android.content.ComponentName(this, app.jawna.fawz.dream.FawzDream.class);
            android.content.pm.PackageManager pm = getPackageManager();
            if (pm.getComponentEnabledSetting(dream) == android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_DEFAULT)
                pm.setComponentEnabledSetting(dream, android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_ENABLED, android.content.pm.PackageManager.DONT_KILL_APP);
        } catch (Exception ignored) { }
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        LinearLayout root = new LinearLayout(this); root.setOrientation(LinearLayout.VERTICAL); root.setBackgroundColor(0xFF000000);
        panel = new DreamPanel(this, true); root.addView(panel, new LinearLayout.LayoutParams(-1, 0, 1));
        LinearLayout buttons = new LinearLayout(this); buttons.setGravity(Gravity.CENTER); buttons.setPadding(24, 8, 24, 24);
        String[] labels = {"القرآن", "الأذكار", "الإعدادات"}; String[] pages = {"quran", "adhkar", "settings"};
        for (int i = 0; i < labels.length; i++) {
            final String page = pages[i]; Button button = new Button(this); button.setText(labels[i]); button.setTextSize(22); button.setTextColor(0xFFF2B85B); button.setFocusable(true);
            StateListDrawable background = new StateListDrawable();
            for (boolean focused : new boolean[]{true, false}) {
                GradientDrawable shape = new GradientDrawable(); shape.setColor(focused ? 0xFF282015 : 0xFF080808); shape.setCornerRadius(12); shape.setStroke(focused ? 4 : 1, focused ? 0xFFF2B85B : 0xFF50402A);
                background.addState(focused ? new int[]{android.R.attr.state_focused} : new int[]{}, shape);
            }
            button.setBackground(background);
            int density = Math.round(180 * getResources().getDisplayMetrics().density);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(density, Math.round(56 * getResources().getDisplayMetrics().density)); lp.setMargins(12, 0, 12, 0); buttons.addView(button, lp);
            button.setOnClickListener(v -> startActivity(new Intent(this, MainActivity.class).putExtra("tvPage", page)));
        }
        root.addView(buttons); setContentView(root); buttons.getChildAt(0).requestFocus(); protector.attach(panel.content());
    }
    @Override protected void onResume() { super.onResume(); getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); panel.start(); protector.start(); }
    @Override protected void onPause() { protector.stop(); panel.stop(); getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); super.onPause(); }
    @Override protected void onDestroy() { protector.attach(null); super.onDestroy(); }
}
