package app.jawna.fawz.auto;

import android.content.Context;
import android.media.AudioAttributes;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import java.util.Locale;

 
 
final class CarVoice {
    private final Handler main = new Handler(Looper.getMainLooper());
    private TextToSpeech tts;
    private boolean ready, failed;
    private Runnable pendingDone; private String pendingText; private boolean pendingArabic;
    private int seq;

    CarVoice(Context c) {
        tts = new TextToSpeech(c.getApplicationContext(), status -> main.post(() -> {
            ready = status == TextToSpeech.SUCCESS; failed = !ready;
            if (ready) {
                tts.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override public void onStart(String id) { }
                    @Override public void onDone(String id) { finish(id); }
                    @Override public void onError(String id) { finish(id); }
                    @Override public void onStop(String id, boolean interrupted) { finish(id); }
                });
            }
            if (pendingText != null) { String t = pendingText; Runnable d = pendingDone; pendingText = null; pendingDone = null; say(t, pendingArabic, d); }
        }));
    }
    private Runnable done; private String doneId;
    private void finish(String id) { main.post(() -> { if (id != null && id.equals(doneId) && done != null) { Runnable d = done; done = null; d.run(); } }); }

     
    void say(String text, boolean arabic, Runnable after) {
        if (failed || tts == null || text == null || text.isEmpty()) { if (after != null) main.post(after); return; }
        if (!ready) { pendingText = text; pendingArabic = arabic; pendingDone = after; return; }
        Locale want = arabic ? new Locale("ar") : Locale.ENGLISH;
        int ok = tts.isLanguageAvailable(want);
        if (ok < TextToSpeech.LANG_AVAILABLE) { if (after != null) main.post(after); return; }
        tts.setLanguage(want);
        String id = "fawzcar-" + (++seq);
        done = after; doneId = id;
        if (tts.speak(text, TextToSpeech.QUEUE_FLUSH, new Bundle(), id) != TextToSpeech.SUCCESS) { finish(id); return; }
         
        long guard = 4000 + text.length() * 140L;
        main.postDelayed(() -> finish(id), guard);
    }
    void stop() { if (tts != null) tts.stop(); }
    void release() { if (tts != null) { tts.stop(); tts.shutdown(); tts = null; } }
}
