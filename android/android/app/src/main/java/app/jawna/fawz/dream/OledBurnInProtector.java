package app.jawna.fawz.dream;

import android.os.Handler;
import android.os.Looper;
import android.view.View;
import java.lang.ref.WeakReference;
import java.util.Random;

 
public final class OledBurnInProtector {
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Random random = new Random();
    private WeakReference<View> target = new WeakReference<>(null);
    private boolean running;
    public void attach(View view) { stop(); target = new WeakReference<>(view); }
    public void start() { stop(); running = true; handler.postDelayed(shift, 45000); }
    public void stop() { running = false; handler.removeCallbacksAndMessages(null); }
    private float clamp(float value, float low, float high) { return Math.max(low, Math.min(high, value)); }
    private final Runnable shift = new Runnable() { public void run() {
        View v = target.get();
        if (!running || v == null || !v.isAttachedToWindow()) { stop(); return; }
        if (v.getParent() instanceof View) {
            View parent = (View)v.getParent();
            float insetX = v.getWidth() * (1 - v.getScaleX()) / 2f;
            float insetY = v.getHeight() * (1 - v.getScaleY()) / 2f;
            float minX = -v.getLeft() - insetX, maxX = parent.getWidth() - v.getRight() + insetX;
            float minY = -v.getTop() - insetY, maxY = parent.getHeight() - v.getBottom() + insetY;
             
            int first = random.nextInt(484);
            for (int i = 0; i < 484; i++) {
                int n = (first + i) % 484, a = n % 22, b = n / 22;
                float x = clamp((a < 11 ? -1 : 1) * (5 + a % 11), minX, maxX);
                float y = clamp((b < 11 ? -1 : 1) * (5 + b % 11), minY, maxY);
                if (x != v.getTranslationX() || y != v.getTranslationY()) { v.setTranslationX(x); v.setTranslationY(y); break; }
            }
        }
        handler.postDelayed(this, 45000);
    }};
}
