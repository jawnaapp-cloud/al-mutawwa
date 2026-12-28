package app.jawna.fawz.widget;

import android.content.Context;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.BitmapShader;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.DashPathEffect;
import android.graphics.LinearGradient;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RadialGradient;
import android.graphics.RectF;
import android.graphics.Shader;
import org.json.JSONObject;



final class Look {
    final String theme, image, accentName;
    final boolean arabic, arabicDigits, night;
     
    final String lang;
    final boolean rtl;
    final WData.Settings settings;
    final int primary, secondary, faint, pill, accent, ornament;
    final int photoVersion;
     
    final int hex;

    static final String[] THEMES = {"green", "light", "dark", "gold", "glass", "image", "sky"};  
     
    double[] skyTimes;
    String skyScene = "fawz_sky_";  
    long skyNow = System.currentTimeMillis();
    static final String[] IMAGES = {"night", "dunes", "arabesque", "dawn", "mosque", "oasis", "lanterns", "mountain", "sea", "zellige", "photo"};  
    static final String[] ACCENTS = {"gold", "mint", "sky", "rose", "lavender", "sand", "white", "emerald"};  

    private final int backgroundOpacity;
    Look(Context c, JSONObject cfg) {
        backgroundOpacity = Math.min(100,Math.max(0,cfg.optInt("x_opacity",100)));
        JSONObject p = WData.json(c, WData.K_PREFS);
        settings = WData.settings(c);
         
        String xc = cfg.optString("x_clock", "app");
        if ("12".equals(xc) || "24".equals(xc)) settings.clock = xc;
        if (!KindPrefs.show(cfg, "iqama")) settings.iqOn = false;
        if (!KindPrefs.show(cfg, "city")) settings.placeName = "";
        hex = KindPrefs.hex(cfg.optString("x_hex", ""));
        theme = pick(cfg.optString("theme", "app"), p.optString("theme", "gold"), THEMES, "gold");
        image = pick(cfg.optString("image", "app"), p.optString("image", "night"), IMAGES, "night");
        accentName = pick(cfg.optString("accent", "app"), p.optString("accent", "sand"), ACCENTS, "sand");
        String digits = cfg.optString("digits", "app");
        if ("app".equals(digits)) digits = p.optString("digits", settings.digits);
        arabicDigits = "arabic".equals(digits);
        String lang = cfg.optString("language", "app");
        if ("app".equals(lang)) lang = settings.language;
        this.lang = T.code(lang);
        arabic = "ar".equals(this.lang);
        rtl = T.rtl(this.lang);
        night = (c.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        photoVersion = p.optInt("photoVersion", 0);

        boolean light = isLightSurface();
        switch (theme) {
            case "light": primary = 0xFF16241E; break;
            case "gold": primary = 0xFF33240A; break;
            case "glass": primary = night ? 0xFFFFFFFF : 0xFF14211C; break;
            case "dark": primary = 0xFFF2F2EE; break;
            default: primary = 0xFFF4F1E8;
        }
        secondary = withAlpha(primary, light ? 0.66f : 0.72f);
        faint = withAlpha(primary, light ? 0.12f : 0.16f);
        pill = light ? 0x0F000000 : 0x1CFFFFFF;
        String a = "gold".equals(theme) && "gold".equals(accentName) ? "emerald" : accentName;
        accent = hex >= 0 ? (light ? KindPrefs.customDeep(hex) : KindPrefs.customBright(hex)) : light ? deep(a) : bright(a);
        switch (theme) {
            case "light": ornament = 0x1A0D4A37; break;
            case "gold": ornament = 0x4DFFFFFF; break;
            case "glass": ornament = withAlpha(primary, 0.10f); break;
            case "image": case "sky": ornament = 0x1FFFFFFF; break;
            default: ornament = 0x2ED9B25F;
        }
    }

    private static String pick(String own, String app, String[] allowed, String fallback) {
        String v = "app".equals(own) ? app : own;
        for (String x : allowed) if (x.equals(v)) return v;
        return fallback;
    }

    boolean isLightSurface() {
        return "light".equals(theme) || "gold".equals(theme) || ("glass".equals(theme) && !night);
    }

    static int withAlpha(int color, float a) { return (Math.round(a * 255) << 24) | (color & 0xFFFFFF); }

     
    int accentBright() { return hex >= 0 ? KindPrefs.customBright(hex) : bright(accentName); }
    int accentDeep() { return hex >= 0 ? KindPrefs.customDeep(hex) : deep(accentName); }

    static int bright(String n) {
        switch (n) {
            case "mint": return 0xFF9FE0C4; case "sky": return 0xFF9CC9F0; case "rose": return 0xFFF2A7BC;
            case "lavender": return 0xFFC6B5F2; case "sand": return 0xFFEBCB9C; case "white": return 0xFFFFFFFF;
            case "emerald": return 0xFF6FD3A8; default: return 0xFFE3BD6B;
        }
    }

    static int deep(String n) {
        switch (n) {
            case "mint": return 0xFF1F7A5C; case "sky": return 0xFF2367A6; case "rose": return 0xFFB0405F;
            case "lavender": return 0xFF6449B5; case "sand": return 0xFF8E6128; case "white": return 0xFF16241E;
            case "emerald": return 0xFF0D4A37; default: return 0xFFA8771C;
        }
    }

     
    int onAccent() { return isLightSurface() ? Color.WHITE : 0xD9000000; }

     
     
    Bitmap background(Context c, int wPx, int hPx, float radiusPx, boolean ornamentOn) {
        Bitmap b = Bitmap.createBitmap(Math.max(8, wPx), Math.max(8, hPx), Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(b);
        RectF r = new RectF(0, 0, b.getWidth(), b.getHeight());
        Path clip = new Path();
        clip.addRoundRect(r, radiusPx, radiusPx, Path.Direction.CW);
        cv.clipPath(clip);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        float w = r.width(), h = r.height(), m = Math.max(w, h);
        switch (theme) {
            case "light":
                p.setShader(new LinearGradient(0, 0, 0, h, 0xFFFCFBF7, 0xFFEFEDE5, Shader.TileMode.CLAMP));
                cv.drawRect(r, p);
                break;
            case "dark":
                p.setShader(new LinearGradient(0, 0, 0, h, 0xFF151A18, 0xFF090B0A, Shader.TileMode.CLAMP));
                cv.drawRect(r, p);
                p.setShader(new RadialGradient(w * 0.9f, 0, m * 0.7f, 0xFF1F2B26, 0x001F2B26, Shader.TileMode.CLAMP));
                cv.drawRect(r, p);
                break;
            case "gold":
                p.setShader(new LinearGradient(0, 0, w, h, new int[]{0xFFF7E9BE, 0xFFE2BF6E, 0xFFC2933A}, null, Shader.TileMode.CLAMP));
                cv.drawRect(r, p);
                p.setShader(new RadialGradient(w * 0.2f, 0, m * 0.6f, 0x73FFFFFF, 0x00FFFFFF, Shader.TileMode.CLAMP));
                cv.drawRect(r, p);
                break;
            case "glass": {
                 
                p.setShader(new LinearGradient(0, 0, w, h, night ? 0x66000000 : 0x8CFFFFFF, night ? 0x40000000 : 0x47FFFFFF, Shader.TileMode.CLAMP));
                cv.drawRect(r, p);
                p.setShader(new RadialGradient(w * 0.15f, h * 0.1f, m * 0.6f, night ? 0x266FD3A8 : 0x336FD3A8, 0x006FD3A8, Shader.TileMode.CLAMP));
                cv.drawRect(r, p);
                p.setShader(null);
                p.setStyle(Paint.Style.STROKE);
                p.setStrokeWidth(Math.max(1.5f, w / 300f));
                p.setColor(night ? 0x47FFFFFF : 0xB3FFFFFF);
                RectF in = new RectF(r);
                in.inset(p.getStrokeWidth() / 2, p.getStrokeWidth() / 2);
                cv.drawRoundRect(in, radiusPx, radiusPx, p);
                p.setStyle(Paint.Style.FILL);
                break;
            }
            case "sky":  
                Sky.draw(c, cv, r, skyTimes, skyNow, skyScene, arabic);
                break;
            case "image": {
                Bitmap src = picture(c);
                if (src != null) {
                    float s = Math.max(w / src.getWidth(), h / src.getHeight());
                    Matrix mx = new Matrix();
                    mx.setScale(s, s);
                    mx.postTranslate((w - src.getWidth() * s) / 2, (h - src.getHeight() * s) / 2);
                    Paint ip = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
                    BitmapShader sh = new BitmapShader(src, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP);
                    sh.setLocalMatrix(mx);
                    ip.setShader(sh);
                    cv.drawRect(r, ip);
                } else {
                    p.setShader(new LinearGradient(0, 0, 0, h, 0xFF13234A, 0xFF070D22, Shader.TileMode.CLAMP));
                    cv.drawRect(r, p);
                }
                p.setShader(new LinearGradient(0, 0, 0, h, 0x2E000000, 0x8C000000, Shader.TileMode.CLAMP));
                cv.drawRect(r, p);
                break;
            }
            default:  
                p.setShader(new LinearGradient(0, 0, w, h, 0xFF0D4A37, 0xFF06281E, Shader.TileMode.CLAMP));
                cv.drawRect(r, p);
                p.setShader(new RadialGradient(w * 0.85f, -h * 0.1f, m * 0.75f, 0xFF1B6B50, 0x001B6B50, Shader.TileMode.CLAMP));
                cv.drawRect(r, p);
                p.setShader(null);
                p.setStyle(Paint.Style.STROKE);
                p.setStrokeWidth(Math.max(1f, w / 400f));
                p.setColor(0x1FFFFFFF);
                RectF in = new RectF(r);
                in.inset(p.getStrokeWidth() / 2, p.getStrokeWidth() / 2);
                cv.drawRoundRect(in, radiusPx, radiusPx, p);
                p.setStyle(Paint.Style.FILL);
        }
        p.setShader(null);
        if (false && ornamentOn) {  
            float size = Math.min(w, h) * 0.85f;
            float cx = arabic ? size * 0.18f : w - size * 0.18f, cy = size * 0.16f;
            drawStar(cv, cx, cy, size, ornament, Math.max(1.2f, size / 220f));
        }
        if (backgroundOpacity < 100) {
            Paint alpha = new Paint();
            alpha.setColor(Color.argb(Math.round(backgroundOpacity*2.55f),255,255,255));
            alpha.setXfermode(new android.graphics.PorterDuffXfermode(android.graphics.PorterDuff.Mode.DST_IN));
            cv.drawRect(0,0,w,h,alpha);
        }
        return b;
    }

    private Bitmap picture(Context c) {
        try {
            if ("photo".equals(image) && WData.photo(c).exists()) {
                BitmapFactory.Options o = new BitmapFactory.Options();
                o.inSampleSize = 1;
                Bitmap b = BitmapFactory.decodeFile(WData.photo(c).getAbsolutePath(), o);
                if (b != null) return b;
            }
            String name = "photo".equals(image) ? "night" : image;
            int id = c.getResources().getIdentifier("fawz_bg_" + name, "drawable", c.getPackageName());
            if (id == 0) return null;
            BitmapFactory.Options o = new BitmapFactory.Options();
            o.inScaled = false;
            return BitmapFactory.decodeResource(c.getResources(), id, o);
        } catch (Throwable e) {
            return null;
        }
    }

     
    static void drawStar(Canvas cv, float cx, float cy, float size, int color, float stroke) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(stroke);
        p.setColor(color);
        float s = size / 200f;
        Path star = new Path();
        for (int i = 0; i < 16; i++) {
            double a = Math.toRadians(i * 22.5 - 90);
            float rr = (i % 2 == 0 ? 92 : 58) * s;
            float x = cx + (float) (rr * Math.cos(a)), y = cy + (float) (rr * Math.sin(a));
            if (i == 0) star.moveTo(x, y); else star.lineTo(x, y);
        }
        star.close();
        cv.drawPath(star, p);
        for (double start : new double[]{45, 0}) {
            Path sq = new Path();
            for (int i = 0; i < 4; i++) {
                double a = Math.toRadians(start + i * 90);
                float x = cx + (float) (64 * s * Math.cos(a)), y = cy + (float) (64 * s * Math.sin(a));
                if (i == 0) sq.moveTo(x, y); else sq.lineTo(x, y);
            }
            sq.close();
            cv.drawPath(sq, p);
        }
        for (float rr : new float[]{46, 64, 92}) cv.drawCircle(cx, cy, rr * s, p);
    }

     
    

    Bitmap arc(int wPx, int hPx, double[] today, long now, float density) { return arc(wPx, hPx, today, now, density, false); }

     
    Bitmap arc(int wPx, int hPx, double[] today, long now, float density, boolean alignColumns) {
        Bitmap b = Bitmap.createBitmap(Math.max(8, wPx), Math.max(8, hPx), Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(b);
         
        float marker = 6 * density, vInset = marker * 1.2f, glowMax = marker * 2.2f;
        float inset = alignColumns ? Math.max(glowMax, b.getWidth() * 0.1f) : glowMax;
        float w = b.getWidth() - 2 * inset, h = b.getHeight() - 2 * vInset;
        vInsetY = vInset;
        double r = h / 2 + w * w / (8 * h), half = Math.asin(Math.min(1, (w / 2) / r));
         
        double[] five = today == null ? null : new double[]{today[0], today[2], today[3], today[4], today[5]};
        double t;
        boolean isNight;
        int next;
        if (five == null || now < five[0]) { t = 0; isNight = true; next = 0; }
        else if (now >= five[4]) { t = 1; isNight = true; next = -1; }
        else {
            int i = 0;
            while (i < 3 && now >= five[i + 1]) i++;
            double span = five[i + 1] - five[i];
            t = (i + Math.min(1, Math.max(0, span > 0 ? (now - five[i]) / span : 0))) / 4;
            isNight = false;
            next = i + 1;
        }
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeCap(Paint.Cap.ROUND);
         
        Path track = arcPath(inset, w, r, half, 0, 1);
        p.setStrokeWidth(1.3f * density);
        p.setColor(withAlpha(secondary, 0.45f * Color.alpha(secondary) / 255f));
        p.setPathEffect(new DashPathEffect(new float[]{2 * density, 4 * density}, 0));
        cv.drawPath(track, p);
        p.setPathEffect(null);
         
        if (t > 0) {
            Path done = arcPath(inset, w, r, half, m(0), m(t));
            p.setStrokeWidth(2.4f * density);
            float[] a0 = point(inset, w, r, half, m(0)), a1 = point(inset, w, r, half, m(t));
            p.setShader(new LinearGradient(a0[0], 0, a1[0] == a0[0] ? a0[0] + 1 : a1[0], 0, withAlpha(accent, 0.35f), accent, Shader.TileMode.CLAMP));
            cv.drawPath(done, p);
            p.setShader(null);
        }
        p.setStyle(Paint.Style.FILL);
        float[] sp = point(inset, w, r, half, m(t));
        for (int i = 0; i < 5; i++) {
            float[] pt = point(inset, w, r, half, m(i / 4.0));
             
            if (Math.hypot(pt[0] - sp[0], pt[1] - sp[1]) < marker * 1.6f) continue;
            boolean past = next == -1 || i < next, isNext = i == next;
            float rad = marker * (isNext ? 0.6f : 0.42f);
            p.setColor(isNext ? Color.WHITE : past ? accent : withAlpha(secondary, 0.35f));
            cv.drawCircle(pt[0], pt[1], rad, p);
            if (isNext) {
                p.setStyle(Paint.Style.STROKE);
                p.setStrokeWidth(1.4f * density);
                p.setColor(accent);
                cv.drawCircle(pt[0], pt[1], rad, p);
                p.setStyle(Paint.Style.FILL);
            }
        }
        int sun = isNight ? 0xFFE8EEFC : 0xFFFFE39A;
        float glow = Math.max(marker, Math.min(glowMax, Math.min(Math.min(sp[0], b.getWidth() - sp[0]), Math.min(sp[1], b.getHeight() - sp[1]))));
        p.setShader(new RadialGradient(sp[0], sp[1], glow, withAlpha(sun, 0.75f), withAlpha(sun, 0f), Shader.TileMode.CLAMP));
        cv.drawCircle(sp[0], sp[1], glow, p);
        p.setShader(null);
        p.setColor(sun);
        cv.drawCircle(sp[0], sp[1], marker * 0.85f, p);
        return b;
    }

    private double m(double t) { return arabic ? 1 - t : t; }

    private float vInsetY;

    private float[] point(float inset, float w, double r, double half, double t) {
        double phi = -half + 2 * half * t;
        return new float[]{(float) (inset + w / 2 + r * Math.sin(phi)), (float) (vInsetY + r - r * Math.cos(phi))};
    }

    private Path arcPath(float inset, float w, double r, double half, double a, double b) {
        Path path = new Path();
        int steps = 48;
        for (int i = 0; i <= steps; i++) {
            float[] pt = point(inset, w, r, half, a + (b - a) * i / steps);
            if (i == 0) path.moveTo(pt[0], pt[1]); else path.lineTo(pt[0], pt[1]);
        }
        return path;
    }

     
    Bitmap ring(int sizePx, double value, float strokePx) {
        Bitmap b = Bitmap.createBitmap(Math.max(8, sizePx), Math.max(8, sizePx), Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(b);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(strokePx);
        p.setStrokeCap(Paint.Cap.ROUND);
        RectF r = new RectF(strokePx, strokePx, sizePx - strokePx, sizePx - strokePx);
        p.setColor(faint);
        cv.drawOval(r, p);
        float sweep = (float) (360 * Math.min(1, Math.max(0, value)));
        if (sweep > 0) {
            p.setColor(accent);
            cv.drawArc(r, -90, arabic ? -sweep : sweep, false, p);
        }
        return b;
    }

    Bitmap dots(boolean[] on, float density) {
        float d = 9 * density, gap = 5 * density;
        int w = (int) (on.length * d + (on.length - 1) * gap + 2 * density), h = (int) (d + 2 * density);
        Bitmap b = Bitmap.createBitmap(Math.max(8, w), Math.max(8, h), Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(b);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        for (int i = 0; i < on.length; i++) {
            int k = arabic ? on.length - 1 - i : i;
            float cx = density + d / 2 + k * (d + gap), cy = h / 2f;
            p.setStyle(Paint.Style.FILL);
            p.setColor(on[i] ? accent : faint);
            cv.drawCircle(cx, cy, d / 2, p);
            if (i == on.length - 1) {
                p.setStyle(Paint.Style.STROKE);
                p.setStrokeWidth(1.2f * density);
                p.setColor(accent);
                cv.drawCircle(cx, cy, d / 2 - 0.6f * density, p);
            }
        }
        return b;
    }
}
