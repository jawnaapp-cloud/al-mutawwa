package app.jawna.fawz;

import android.content.Intent;
import android.os.Bundle;
import android.os.Build;
import android.view.WindowManager;
import java.lang.ref.WeakReference;
import android.webkit.WebSettings;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private String missionId;
    private static WeakReference<MainActivity> current = new WeakReference<>(null);

    static void refreshAlarmWindow() {
        MainActivity a = current.get();
        if (a != null) a.runOnUiThread(a::updateAlarmWindow);
    }

    private void updateAlarmWindow() {
        String id = AlarmService.ringingId;
        if (missionId != null && !missionId.equals(id)) missionId = null;
        boolean active = id != null && id.equals(missionId);
        if (Build.VERSION.SDK_INT >= 27) {
            setShowWhenLocked(active);
            setTurnScreenOn(active);
        }
        int flags = WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED
            | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
            | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON;
        if (active) getWindow().addFlags(flags);
        else getWindow().clearFlags(flags);
         
        if (keepAwake) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    static volatile boolean keepAwake = false;
    static void setKeepAwake(boolean on) {
        keepAwake = on;
        MainActivity a = current.get();
        if (a != null) a.runOnUiThread(a::updateAlarmWindow);
    }

    @Override
    public void onResume() {
        super.onResume();
        updateAlarmWindow();
        MosqueMode.refresh(this);  
    }

    @Override
    public void onDestroy() {
        if (current.get() == this) current.clear();
        super.onDestroy();
    }


    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(JawnaAlarmPlugin.class);
        registerPlugin(FawzMosqueModePlugin.class);  
        registerPlugin(app.jawna.fawz.widget.FawzWidgetsPlugin.class);  
        registerPlugin(FawzOfflinePlugin.class);
        registerPlugin(FawzMediaPlugin.class);
        registerPlugin(FawzReaderPlugin.class);
        registerPlugin(FawzSyncPlugin.class);
        registerPlugin(FawzPrayerSoundPlugin.class);
        registerPlugin(FawzAsrPlugin.class);
        registerPlugin(FawzCtcPlugin.class);  
        registerPlugin(FawzIconPlugin.class);  
        registerPlugin(FawzBlockerPlugin.class);  
        registerPlugin(FawzQuickPlugin.class);  
        registerPlugin(FawzCarPlugin.class);  
        registerPlugin(FawzNativePlugin.class);  
        super.onCreate(savedInstanceState);
        current = new WeakReference<>(this);
        updateAlarmWindow();
        if (bridge == null) return;
         
        bridge.setWebViewClient(new FawzWebViewClient(bridge));
        WebView web = bridge.getWebView();
        if (web != null) {
            android.app.UiModeManager mode = (android.app.UiModeManager)getSystemService(UI_MODE_SERVICE);
            if (mode != null && mode.getCurrentModeType() == android.content.res.Configuration.UI_MODE_TYPE_TELEVISION) {
                web.setFocusable(true); web.setFocusableInTouchMode(true); web.requestFocus();
            }
            WebSettings s = web.getSettings();
            s.setMediaPlaybackRequiresUserGesture(false);  
            s.setTextZoom(100);  
        }
        handleAlarmIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        handleAlarmIntent(intent);
    }

    private void handleAlarmIntent(Intent intent) {
        if (intent == null || bridge == null) return;
        String page = intent.getStringExtra("tvPage");
        if (page != null) {
            intent.removeExtra("tvPage");
            if ("quran".equals(page) || "adhkar".equals(page) || "settings".equals(page))
                bridge.getWebView().loadUrl("https://localhost/islam/" + page + "/");
        }
        String id = intent.getStringExtra(AlarmService.EXTRA_ID);
        if (intent.getBooleanExtra("mission", false)) missionId = id;
        updateAlarmWindow();
        if (id == null) return;
        intent.removeExtra(AlarmService.EXTRA_ID);
         
        if (id.startsWith("adhan-")) { AlarmService.stop(this); return; }
        if (id.equals(AlarmService.ringingId)) JawnaAlarmPlugin.openRing(bridge, id);
    }
}
