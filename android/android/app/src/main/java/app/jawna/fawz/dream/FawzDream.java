package app.jawna.fawz.dream;

import android.service.dreams.DreamService;

 
public class FawzDream extends DreamService {
    private DreamPanel panel;
    private final OledBurnInProtector protector = new OledBurnInProtector();
    @Override public void onAttachedToWindow() {
        super.onAttachedToWindow();
        setInteractive(false); setFullscreen(true);
        setScreenBright(!getSharedPreferences("fawz_dream", MODE_PRIVATE).getBoolean("dim", true));
        panel = new DreamPanel(this); setContentView(panel); protector.attach(panel.content());
    }
    @Override public void onDreamingStarted() {
        super.onDreamingStarted();
        if (panel != null) { panel.start(); protector.start(); }
    }
    private void stop() { protector.stop(); if (panel != null) panel.stop(); }
    @Override public void onDreamingStopped() { stop(); super.onDreamingStopped(); }
    @Override public void onDetachedFromWindow() { stop(); protector.attach(null); panel = null; super.onDetachedFromWindow(); }
}
