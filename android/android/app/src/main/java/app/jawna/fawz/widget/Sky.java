package app.jawna.fawz.widget;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.LinearGradient;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Shader;
import java.util.Calendar;



final class Sky {
    private Sky() {}

    static final String[] BANDS = {"dawn", "morning", "forenoon", "noon", "afternoon", "sunset", "night"};
    static final long MIN = 60_000L, HOUR = 3_600_000L;

    

    static String band(double[] t, long now) {
        if (t == null || t.length < 5 || t[0] <= 0 || t[4] <= t[0]) {
            Calendar k = Calendar.getInstance();
            k.setTimeInMillis(now);
            int h = k.get(Calendar.HOUR_OF_DAY);
            if (h < 5 || h >= 18) return "night";
            if (h < 6) return "dawn";
            if (h < 9) return "morning";
            if (h < 12) return "forenoon";
            if (h < 15) return "noon";
            if (h < 17) return "afternoon";
            return "sunset";
        }
        long fajr = (long) t[0], sunrise = (long) t[1], dhuhr = (long) t[2], asr = (long) t[3], maghrib = (long) t[4];
        if (now >= maghrib || now < fajr) return "night";
        if (now < sunrise + 30 * MIN) return "dawn";
        if (now < sunrise + 30 * MIN + 3 * HOUR && now < dhuhr - HOUR) return "morning";
        if (now < dhuhr - HOUR) return "forenoon";
        if (now < asr) return "noon";
        if (now < maghrib - HOUR) return "afternoon";
        return "sunset";
    }

     
    static double rnd(long seed, int i) {
        long x = seed * 374761393L + i * 668265263L;
        x = (x ^ (x >>> 13)) * 1274126177L;
        x = x ^ (x >>> 16);
        return (x & 0xFFFFFFL) / (double) 0x1000000;
    }

    private static String cachedName;
    private static Bitmap cached;

    private static Bitmap art(Context c, String name) {
        if (name.equals(cachedName) && cached != null && !cached.isRecycled()) return cached;
        try {
            int id = c.getResources().getIdentifier(name, "drawable", c.getPackageName());
            if (id == 0) return null;
            BitmapFactory.Options o = new BitmapFactory.Options();
            o.inScaled = false;
            Bitmap b = BitmapFactory.decodeResource(c.getResources(), id, o);
            if (b != null && name.startsWith("fawz_sky")) { cachedName = name; cached = b; }  
            return b;
        } catch (Throwable e) {
            return null;
        }
    }

     
    static void draw(Context c, Canvas cv, RectF r, double[] times, long now, String scene, boolean textRight) {  
        float w = r.width(), h = r.height(), m = Math.min(w, h);
        String band = band(times, now);
        boolean wide = w / Math.max(1f, h) >= 1.45f;
        Bitmap pic = art(c, scene + band + (wide ? "_wide" : "_sq"));
        if (pic == null) pic = art(c, scene + band + (wide ? "_sq" : "_wide"));
        if (pic == null) pic = art(c, "fawz_sky_" + band + (wide ? "_wide" : "_sq"));
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
        if (pic != null) {
            float s = Math.max(w / pic.getWidth(), h / pic.getHeight());
            Matrix mx = new Matrix();
            mx.setScale(s, s);
            mx.postTranslate((w - pic.getWidth() * s) / 2f, h - pic.getHeight() * s);  
            cv.drawBitmap(pic, mx, p);
        } else {
            int[] g = fallback(band);
            p.setShader(new LinearGradient(0, 0, 0, h, g[0], g[1], Shader.TileMode.CLAMP));
            cv.drawRect(r, p);
            p.setShader(null);
        }
        long slot = now / 900_000L;  
        long day = now / 86_400_000L;
        sunMoon(c, cv, w, h, m, band, times, now, textRight);
        if ("night".equals(band) || "dawn".equals(band)) stars(c, cv, w, h, m, slot, day, "dawn".equals(band) ? 0.45f : 1f, wide);
        else birds(c, cv, w, h, m, slot, "sunset".equals(band) ? 2 : wide ? 4 : 3);
         
        p.setShader(new LinearGradient(0, 0, 0, h, new int[]{0x99000000, 0x4D000000, wide ? 0x66000000 : 0x14000000}, new float[]{0f, 0.55f, 1f}, Shader.TileMode.CLAMP));
        cv.drawRect(r, p);
        p.setShader(null);
    }

     
    private static void sunMoon(Context c, Canvas cv, float w, float h, float m, String band, double[] t, long now, boolean textRight) {
        if (t == null || t.length < 5 || t[1] <= 0 || t[4] <= t[1]) return;
        long sunrise = (long) t[1], maghrib = (long) t[4], fajr = (long) t[0];
        double pr;
        Bitmap b;
        float size;
        if (now >= sunrise && now < maghrib) {
            pr = (now - sunrise) / (double) (maghrib - sunrise);
            b = art(c, "fawz_sun");
            size = m * 0.17f;
        } else if ("night".equals(band)) {
            long start = now >= maghrib ? maghrib : maghrib - 86_400_000L;
            long end = now >= maghrib ? fajr + 86_400_000L : fajr;
            pr = (now - start) / (double) Math.max(1, end - start);
            b = art(c, "fawz_moon");
            size = m * 0.14f;
        } else return;
        if (b == null) return;
        pr = Math.max(0, Math.min(1, pr));
         
        float cx = (float) (textRight ? 0.40 - 0.30 * pr : 0.60 + 0.30 * pr) * w;
        float cy = (float) (0.50 - 0.30 * Math.sin(Math.PI * pr)) * h;
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
        cv.drawBitmap(b, null, new RectF(cx - size / 2, cy - size / 2, cx + size / 2, cy + size / 2), p);
    }

    private static void stars(Context c, Canvas cv, float w, float h, float m, long slot, long day, float alpha, boolean wide) {
        int n = wide ? 22 : 14;
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
        for (int i = 0; i < n; i++) {
            Bitmap s = art(c, "fawz_star_" + (i % 3 + 1));
            if (s == null) continue;
            double x = rnd(day, i * 2), y = rnd(day, i * 2 + 1) * 0.58;
            x += 0.012 * Math.sin(slot * 0.7 + i);  
            y += 0.008 * Math.cos(slot * 0.5 + i * 1.3);
            float size = m * (float) (0.035 + 0.04 * rnd(day + 7, i));
            float a = alpha * (float) (0.45 + 0.55 * rnd(slot, i));  
            p.setAlpha(Math.round(255 * Math.max(0f, Math.min(1f, a))));
            float cx = (float) (x - Math.floor(x)) * w, cy = (float) Math.max(0, y) * h;
            cv.drawBitmap(s, null, new RectF(cx - size / 2, cy - size / 2, cx + size / 2, cy + size / 2), p);
        }
    }

    private static void birds(Context c, Canvas cv, float w, float h, float m, long slot, int n) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
        p.setAlpha(225);
        double lead = rnd(slot / 8, 99) + slot * 0.13;  
        for (int i = 0; i < n; i++) {
            Bitmap b = art(c, "fawz_bird_" + ((int) ((slot + i) % 3) + 1));  
            if (b == null) continue;
            double x = lead - i * 0.09 - rnd(slot / 8, i) * 0.05;
            x = x - Math.floor(x);
            double y = 0.16 + 0.07 * i + 0.03 * Math.sin(slot * 1.1 + i * 2.0);
            float bw = m * (float) (0.075 - 0.008 * i), bh = bw * b.getHeight() / (float) b.getWidth();
            float cx = (float) x * w, cy = (float) y * h;
            cv.drawBitmap(b, null, new RectF(cx - bw / 2, cy - bh / 2, cx + bw / 2, cy + bh / 2), p);
        }
    }

    private static int[] fallback(String band) {
        switch (band) {
            case "dawn": return new int[]{0xFF2B3A6B, 0xFFE7A27A};
            case "morning": return new int[]{0xFF4F8FD0, 0xFFBFDDF3};
            case "forenoon": return new int[]{0xFF3D82C9, 0xFFA9D2F0};
            case "noon": return new int[]{0xFF2F74C0, 0xFF9CCBEE};
            case "afternoon": return new int[]{0xFF3B6EAD, 0xFFE9CF9A};
            case "sunset": return new int[]{0xFF3A2D5C, 0xFFEE8A4F};
            default: return new int[]{0xFF070B22, 0xFF2A1F55};
        }
    }
}
