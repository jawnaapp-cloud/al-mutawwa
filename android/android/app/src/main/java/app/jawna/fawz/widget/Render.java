package app.jawna.fawz.widget;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;
import app.jawna.fawz.MainActivity;
import app.jawna.fawz.R;
import java.util.HashSet;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

 
final class Render {
    private Render() {}

    static final String ACTION_OPEN = "app.jawna.fawz.WIDGET_OPEN";
    static final String EXTRA_PATH = "fawzPath";

     
     
    static int[] sizeDp(Bundle o, int defW, int defH) {
        int w = o == null ? 0 : o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH);
        int h = o == null ? 0 : o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
        return new int[]{w > 40 ? w : defW, h > 40 ? h : defH};
    }

    static boolean wide(int[] s) { return s[0] >= 220; }

    static boolean tall(int[] s) { return s[1] >= 230; }

     
     
     
    static float K = 1f;

     
    static float userScale(Context c, JSONObject cfg) {
        String t = cfg == null ? "m" : cfg.optString("textSize", "m");
        switch (t) {
            case "s": return 0.9f;
            case "l": return 1.25f;
            case "xl": return 1.45f;
            default: return 1.1f;
        }
    }

     
    static float fitScale(Bundle o) {
        if (o == null) return 1f;
        int w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH), h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
        if (w <= 40 || h <= 40) return 1f;
        float rw = w >= 220 ? 300f : 150f, rh = h >= 230 ? 320f : 160f;
        return Math.max(0.85f, Math.min(1.3f, Math.min(w / rw, h / rh)));
    }

     
    static String CORNER = "round";
     
    static JSONObject CFG = new JSONObject();
    static boolean show(String part) { return KindPrefs.show(CFG, part); }
    static boolean five() { return CFG.optInt("x_list", 6) == 5; }

    static RemoteViews build(Context c, String kind, int id, Bundle options, JSONObject cfg, long now) {
        if ("shortcuts".equals(kind)) return Tools.build(c, options, cfg);  
        cfg = KindPrefs.merge(c, kind, cfg);  
        if ("sky".equals(kind) || "skyd".equals(kind)) {  
            try { cfg = new JSONObject(cfg.toString()); cfg.put("theme", "sky"); cfg.put("x_scene", "skyd".equals(kind) ? "fawz_skyd_" : "fawz_sky_");   if (!cfg.has("x_arc")) cfg.put("x_arc", false); } catch (Exception ignored) {}
        }
        CFG = cfg;
        CORNER = cfg.optString("x_corner", "round");
        K = Math.max(0.75f, Math.min(1.8f, userScale(c, cfg) * fitScale(options)));
        Look look = new Look(c, cfg);
        if (ExtraRender.supports(kind)) return ExtraRender.build(c, look, kind, options, cfg, now);
        switch (kind) {
            case "board": return BoardRender.build(c, look, options, cfg, now);
            case "day": return day(c, look, id, options, now);
            case "date": return date(c, look, id, options, now);
            case "ayah": case "hadith": case "dhikr": return text(c, look, kind, id, options, cfg, now);
            case "tasbih": return tasbih(c, look, id, options, now);
            case "quran": return quran(c, look, id, options);
            case "streak": return streak(c, look, id, options, now);
            case "mday": return minDay(c, new Min(look, cfg), options, now);
            case "mnext": return minNext(c, new Min(look, cfg), options, now);
            case "mdate": return minDate(c, new Min(look, cfg), options, now);
            case "occasion": return occasion(c, new Min(look, cfg), options, cfg, now);
            default: return next(c, look, id, options, now);
        }
    }

     
    static RemoteViews views(Context c, Look look, int ltr, int rtl) {
        int layout = look.rtl ? rtl : ltr;
        RemoteViews v = new RemoteViews(c.getPackageName(), layout);
        WSizes.apply(v, layout, K);  
        return v;
    }

    private static float density(Context c) { return c.getResources().getDisplayMetrics().density; }

    private static float radiusPx(Context c) {
        float d = density(c);
        if ("soft".equals(CORNER)) return 14 * d;  
        if ("square".equals(CORNER)) return 6 * d;
        if (Build.VERSION.SDK_INT >= 31) {
            try { return c.getResources().getDimension(android.R.dimen.system_app_widget_background_radius); } catch (Exception ignored) {}
        }
        return 22 * d;
    }

     
    static void background(Context c, RemoteViews v, Look look, int[] dp, boolean ornament) {
        float scale = Math.min(2f, density(c));
        Bitmap bg = look.background(c, Math.round(dp[0] * scale), Math.round(dp[1] * scale), radiusPx(c) * scale / density(c), ornament);
        v.setImageViewBitmap(R.id.w_bg, bg);
    }

    static void color(RemoteViews v, int color, int... ids) { for (int id : ids) v.setTextColor(id, color); }

    static void size(RemoteViews v, int id, float sp) { v.setTextViewTextSize(id, TypedValue.COMPLEX_UNIT_SP, sp * K); }

    private static void pillBg(RemoteViews v, Look look, int id) {
        v.setInt(id, "setBackgroundResource", look.isLightSurface() ? R.drawable.fawz_w_pill_l : R.drawable.fawz_w_pill);
    }

    private static void btnBg(RemoteViews v, Look look, int id) {
        v.setInt(id, "setBackgroundResource", look.isLightSurface() ? R.drawable.fawz_w_btn_l : R.drawable.fawz_w_btn);
    }

    private static void rowBg(RemoteViews v, Look look, int id, boolean on) {
        int res = look.isLightSurface() ? (on ? R.drawable.fawz_w_row_on_l : R.drawable.fawz_w_row_l) : (on ? R.drawable.fawz_w_row_on : R.drawable.fawz_w_row);
        v.setInt(id, "setBackgroundResource", res);
    }

    static Intent openIntent(Context c, String path) {
        Intent i = new Intent(c, MainActivity.class);
        i.setAction(ACTION_OPEN);
        i.setData(Uri.parse("fawz-widget:" + path));  
        i.putExtra(EXTRA_PATH, path);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return i;
    }

    static PendingIntent open(Context c, String path) {
        Intent i = openIntent(c, path);
        return PendingIntent.getActivity(c, path.hashCode(), i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    static PendingIntent broadcast(Context c, Class<?> cls, String action, int id) {
        Intent i = new Intent(c, cls);
        i.setAction(action);
        i.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
        return PendingIntent.getBroadcast(c, action.hashCode() * 31 + id, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    private static void setPlace(RemoteViews v, Look look) {
        String place = look.settings.placeName;
        if (place == null || place.isEmpty()) { v.setViewVisibility(R.id.w_place, View.GONE); return; }
        v.setTextViewText(R.id.w_place, "⌖ " + place);
        v.setTextColor(R.id.w_place, look.secondary);
        pillBg(v, look, R.id.w_place);
    }

    private static void countdown(RemoteViews v, int id, long target, long now, int color) {
        long base = SystemClock.elapsedRealtime() + Math.max(0, target - now);
        v.setChronometer(id, base, null, true);
        v.setChronometerCountDown(id, true);
        v.setTextColor(id, color);
    }

    private static RemoteViews noTimes(Context c, Look look, int id, Bundle o, long now) {
        RemoteViews v = views(c, look, R.layout.w_text_ltr, R.layout.w_text_rtl);
        background(c, v, look, sizeDp(o, 160, 160), false);
        v.setTextViewText(R.id.w_title, T.t(look, "مواقيت الصلاة", "Prayer times"));
        v.setTextViewText(R.id.w_body, T.t(look, "لا تتوفر مواقيت لهذا المكان اليوم. افتح المطوع لتغيير الإعدادات.", "No prayer times for this place today. Open Al Mutawwa to change the settings."));
        for (int g : new int[]{R.id.w_counter, R.id.w_en, R.id.w_ref, R.id.w_next}) v.setViewVisibility(g, View.GONE);
        color(v, look.accent, R.id.w_title);
        color(v, look.primary, R.id.w_body);
        size(v, R.id.w_body, 13);
        v.setOnClickPendingIntent(R.id.w_root, open(c, "/islam/settings/"));
        return v;
    }

     
    private static RemoteViews next(Context c, Look look, int id, Bundle o, long now) {
        Prayer.Moment m = Prayer.moment(look.settings, now);
        if (m == null) return noTimes(c, look, id, o, now);
        int[] dp = sizeDp(o, 160, 160);
        boolean wide = wide(dp), tall = tall(dp);
        RemoteViews v;
        float d = density(c), scale = Math.min(2f, d);
        if (!wide) {
             
             
            K = Math.max(0.75f, Math.min(K, (dp[1] - 28 - 26) / (look.arabic ? 106f : 92f)));
            v = views(c, look, R.layout.w_next_small_ltr, R.layout.w_next_small_rtl);
            v.setImageViewBitmap(R.id.w_arc, look.arc(Math.round((dp[0] - 28) * scale), Math.round(22 * scale), m.today, now, scale));
        } else if (!tall) {
            v = views(c, look, R.layout.w_next_medium_ltr, R.layout.w_next_medium_rtl);
            v.setImageViewBitmap(R.id.w_arc, look.arc(Math.round((dp[0] - 26) * scale), Math.round(28 * scale), m.today, now, scale, true));
            v.setTextViewText(R.id.w_label, Prayer.headline(m, look.arabic));
            color(v, look.secondary, R.id.w_label);
            int[][] ids = {{R.id.w_p0_name, R.id.w_p0_time}, {R.id.w_p1_name, R.id.w_p1_time}, {R.id.w_p2_name, R.id.w_p2_time},
                    {R.id.w_p3_name, R.id.w_p3_time}, {R.id.w_p4_name, R.id.w_p4_time}};
            int[] five = {0, 2, 3, 4, 5};
            for (int i = 0; i < 5; i++) {
                boolean on = five[i] == m.nextIndex;
                v.setTextViewText(ids[i][0], Prayer.name(five[i], look.arabic));
                v.setTextViewText(ids[i][1], Prayer.shortTime(c, look, (long) m.today[five[i]]));
                v.setTextColor(ids[i][0], on ? look.accent : look.secondary);
                v.setTextColor(ids[i][1], on ? look.accent : look.primary);
            }
        } else {
            v = views(c, look, R.layout.w_next_large_ltr, R.layout.w_next_large_rtl);
            v.setImageViewBitmap(R.id.w_arc, look.arc(Math.round((dp[0] - 28) * scale), Math.round(38 * scale), m.today, now, scale));
            v.setTextViewText(R.id.w_label, Prayer.headline(m, look.arabic));
            v.setTextViewText(R.id.w_hijri, Prayer.hijriLine(look, now));
            color(v, look.secondary, R.id.w_label, R.id.w_hijri);
            rows(c, v, look, m);
        }
        look.skyTimes = m.today; look.skyNow = now; look.skyScene = CFG.optString("x_scene", "fawz_sky_");  
        background(c, v, look, dp, true);
        setPlace(v, look);
        v.setTextViewText(R.id.w_name, Prayer.title(m, look.arabic));
        v.setTextColor(R.id.w_name, look.primary);
        if (!wide || !tall) {
            v.setTextViewText(R.id.w_time, Prayer.subline(c, look, m, wide));
            v.setTextColor(R.id.w_time, look.secondary);
        }
        countdown(v, R.id.w_count, m.target(), now, look.accent);
         
        if (!show("countdown")) v.setViewVisibility(R.id.w_count, View.GONE);
        if (!show("arc")) v.setViewVisibility(R.id.w_arc, View.GONE);
        if (wide && tall && !show("hijri")) v.setViewVisibility(R.id.w_hijri, View.GONE);
        v.setOnClickPendingIntent(R.id.w_root, open(c, "/islam/prayer/"));
        return v;
    }

    private static final int[][] ROWS = {{R.id.w_r0, R.id.w_r0_name, R.id.w_r0_time}, {R.id.w_r1, R.id.w_r1_name, R.id.w_r1_time},
            {R.id.w_r2, R.id.w_r2_name, R.id.w_r2_time}, {R.id.w_r3, R.id.w_r3_name, R.id.w_r3_time},
            {R.id.w_r4, R.id.w_r4_name, R.id.w_r4_time}, {R.id.w_r5, R.id.w_r5_name, R.id.w_r5_time}};

    private static void rows(Context c, RemoteViews v, Look look, Prayer.Moment m) {
        boolean nextIsToday = m.adhanAt == (long) m.today[m.nextIndex]  ;
        for (int i = 0; i < 6; i++) {
            boolean on = nextIsToday && i == m.nextIndex;
            v.setTextViewText(ROWS[i][1], Prayer.name(i, look.arabic));
            v.setTextViewText(ROWS[i][2], Prayer.time(c, look, (long) m.today[i]));
            color(v, on ? look.accent : look.primary, ROWS[i][1], ROWS[i][2]);
            rowBg(v, look, ROWS[i][0], on);
        }
        v.setViewVisibility(ROWS[1][0], five() ? View.GONE : View.VISIBLE);  
    }

     
    private static RemoteViews day(Context c, Look look, int id, Bundle o, long now) {
        Prayer.Moment m = Prayer.moment(look.settings, now);
        if (m == null) return noTimes(c, look, id, o, now);
        int[] dp = sizeDp(o, 320, 160);
        RemoteViews v;
        if (!tall(dp)) {
            v = views(c, look, R.layout.w_day_medium_ltr, R.layout.w_day_medium_rtl);
            v.setTextViewText(R.id.w_title, T.t(look, "مواقيت اليوم", "Today's prayers"));
            v.setTextViewText(R.id.w_hijri, Prayer.hijriLine(look, now));
            color(v, look.primary, R.id.w_title);
            color(v, look.secondary, R.id.w_hijri);
            int[][] cols = {{R.id.w_c0, R.id.w_c0_name, R.id.w_c0_time}, {R.id.w_c1, R.id.w_c1_name, R.id.w_c1_time},
                    {R.id.w_c2, R.id.w_c2_name, R.id.w_c2_time}, {R.id.w_c3, R.id.w_c3_name, R.id.w_c3_time},
                    {R.id.w_c4, R.id.w_c4_name, R.id.w_c4_time}, {R.id.w_c5, R.id.w_c5_name, R.id.w_c5_time}};
            boolean nextIsToday = m.adhanAt == (long) m.today[m.nextIndex]  ;
            for (int i = 0; i < 6; i++) {
                boolean on = nextIsToday && i == m.nextIndex;
                v.setTextViewText(cols[i][1], Prayer.name(i, look.arabic));
                v.setTextViewText(cols[i][2], Prayer.shortTime(c, look, (long) m.today[i]));
                color(v, on ? look.accent : look.primary, cols[i][1], cols[i][2]);
                rowBg(v, look, cols[i][0], on);
            }
            if (five()) v.setViewVisibility(cols[1][0], View.GONE);  
            if (!show("hijri")) v.setViewVisibility(R.id.w_hijri, View.GONE);
            background(c, v, look, dp, false);
        } else {
            v = views(c, look, R.layout.w_day_large_ltr, R.layout.w_day_large_rtl);
            v.setTextViewText(R.id.w_weekday, Prayer.weekday(look, now));
            v.setTextViewText(R.id.w_hijri, Prayer.hijriLine(look, now));
            v.setTextViewText(R.id.w_greg, Prayer.gregorian(look, now));
            color(v, look.primary, R.id.w_weekday);
            color(v, look.accent, R.id.w_hijri);
            color(v, look.secondary, R.id.w_greg);
            rows(c, v, look, m);
            v.setTextViewText(R.id.w_label, Prayer.inLabel(m, look.arabic));
            color(v, look.secondary, R.id.w_label);
            countdown(v, R.id.w_count, m.target(), now, look.accent);
            if (!show("hijri")) v.setViewVisibility(R.id.w_hijri, View.GONE);  
            if (!show("countdown")) { v.setViewVisibility(R.id.w_count, View.GONE); v.setViewVisibility(R.id.w_label, View.GONE); }
            background(c, v, look, dp, true);
        }
        setPlace(v, look);
        v.setOnClickPendingIntent(R.id.w_root, open(c, "/islam/prayer/"));
        return v;
    }

     
    private static RemoteViews date(Context c, Look look, int id, Bundle o, long now) {
        int[] dp = sizeDp(o, 160, 160);
        String[] h = Prayer.hijri(look, now);
        RemoteViews v;
        if (!wide(dp)) {
            v = views(c, look, R.layout.w_date_small_ltr, R.layout.w_date_small_rtl);
        } else {
            v = views(c, look, R.layout.w_date_medium_ltr, R.layout.w_date_medium_rtl);
            v.setTextViewText(R.id.w_hlabel, T.t(look, "هجري", "Hijri"));
            v.setTextViewText(R.id.w_glabel, T.t(look, "ميلادي", "Gregorian"));
            color(v, look.accent, R.id.w_hlabel, R.id.w_glabel);
            Prayer.Moment m = Prayer.moment(look.settings, now);
            if (m != null) {
                v.setTextViewText(R.id.w_next, (T.t(look, "الصلاة القادمة: ", "Next: ")) + Prayer.name(m.nextIndex, look.arabic) + " · " + Prayer.time(c, look, m.nextAt));
                color(v, look.secondary, R.id.w_next);
            } else v.setViewVisibility(R.id.w_next, View.GONE);
        }
        v.setTextViewText(R.id.w_weekday, Prayer.weekday(look, now));
        v.setTextViewText(R.id.w_hday, h[0]);
        v.setTextViewText(R.id.w_hmonth, h[1]);
        v.setTextViewText(R.id.w_hyear, h[2]);
        v.setTextViewText(R.id.w_greg, Prayer.gregorian(look, now));
        color(v, wide(dp) ? look.primary : look.accent, R.id.w_weekday);
        color(v, look.primary, R.id.w_hday, R.id.w_hmonth);
        color(v, look.secondary, R.id.w_hyear, R.id.w_greg);
        v.setInt(R.id.w_line, "setBackgroundColor", look.faint);
        background(c, v, look, dp, true);
        v.setOnClickPendingIntent(R.id.w_root, open(c, "/islam/calendar/"));
        return v;
    }

     
    private static RemoteViews text(Context c, Look look, String kind, int id, Bundle o, JSONObject cfg, long now) {
        int[] dp = sizeDp(o, 320, 160);
        boolean small = !wide(dp), large = tall(dp) && wide(dp);
        RemoteViews v = views(c, look, R.layout.w_text_ltr, R.layout.w_text_rtl);
        background(c, v, look, dp, !small);
        String title, body, en = null, ref = "", path;
        String counter = null;
        boolean nextButton = false;
        if ("ayah".equals(kind)) {
            JSONObject a = Content.ayah(c, now);
            title = T.t(look, "آية اليوم", "Verse of the day");
            if (a == null) { body = "—"; path = "/islam/today/"; }
            else {
                body = a.optString("ar");
                en = a.isNull("en") ? null : a.optString("en", null);
                int s = a.optInt("s"), from = a.optInt("a"), to = a.optInt("to", from);
                String ayat = to > from ? Prayer.num(from, look) + "–" + Prayer.num(to, look) : Prayer.num(from, look);
                String en_name = a.optString("surahEn", "");
                ref = look.arabic ? "سورة " + a.optString("surahAr") + " · " + ayat
                        : (en_name.isEmpty() ? a.optString("surahAr") : en_name) + " " + Prayer.num(s, look) + ":" + ayat;
                path = "/islam/quran/#" + s + ":" + from;
            }
        } else if ("hadith".equals(kind)) {
            JSONObject h = Content.hadith(c, now);
            title = T.t(look, "حديث اليوم", "Hadith of the day");
            if (h == null) { body = "—"; path = "/islam/today/"; }
            else {
                String hen = h.isNull("en") ? null : h.optString("en", null);
                if (!look.arabic && hen != null) { body = hen; en = large ? h.optString("ar") : null; }
                else body = h.optString("ar");
                int n = h.optInt("n");
                ref = look.arabic ? "حديث رقم " + Prayer.num(n, look) + " · " + h.optString("grade")
                        : T.t(look, "حديث رقم %1$s", "Hadith %1$s", Prayer.num(n, look)) + " · " + T.t(look, h.optString("grade"), h.optString("gradeEn"));
                path = "/islam/hadith/#" + n;
            }
        } else {
            String key = Content.setKey(cfg.optString("adhkar", "auto"), now);
            if (!small && Content.dhikrList(c, key) != null) return dhikrStack(c, look, id, dp, key, now);  
            Object[] pick = Content.dhikr(c, key, now, WData.sp(c).getInt(WData.K_DHIKR_STEP, 0));
            title = dhikrTitle(key, look.arabic);
            path = "m".equals(key) ? "/islam/adhkar/#cat-morning" : "e".equals(key) ? "/islam/adhkar/#cat-evening" : "sleep".equals(key) ? "/islam/adhkar/#cat-sleep" : "/islam/adhkar/";
            if (pick == null) body = "—";
            else {
                JSONObject item = (JSONObject) pick[0];
                body = LocalData.display(c, "dhikr", item.optString("t"));
                path = ExtraRender.fullDhikr(c, "dhikr", item);
                en = item.isNull("en") ? null : item.optString("en", null);
                int times = item.optInt("n", 1);
                ref = times > 1 ? (look.arabic ? "يكرر " + Prayer.num(times, look) + " مرات" : T.t(look, "يكرر %1$s مرات", "%1$s times", Prayer.num(times, look))) : "";
                counter = Prayer.num((Integer) pick[1] + 1, look) + "/" + Prayer.num((Integer) pick[2], look);
                nextButton = !small;
            }
        }
        v.setTextViewText(R.id.w_title, title);
        v.setTextViewText(R.id.w_body, body);
        float bodySp = small ? 13 : large ? 19 : 15;
        size(v, R.id.w_body, bodySp);
        boolean showEn = en != null && !look.arabic && large;
         
        float availDp = dp[1] - 34 - 20 * K - (showEn ? 70 * K : 0);
        int lines = Math.max(1, Math.min(14, (int) (availDp / (bodySp * K * 2.18f))));
        v.setInt(R.id.w_body, "setMaxLines", lines);
        if (showEn) {
            v.setTextViewText(R.id.w_en, en);
        }
        v.setViewVisibility(R.id.w_en, showEn ? View.VISIBLE : View.GONE);
        v.setTextViewText(R.id.w_ref, ref);
        if (counter != null && !small) v.setTextViewText(R.id.w_counter, counter);
        else v.setViewVisibility(R.id.w_counter, View.GONE);
        if (nextButton) {
            v.setTextViewText(R.id.w_next, T.t(look, "التالي ←", "Next →"));
            v.setTextColor(R.id.w_next, look.accent);
            btnBg(v, look, R.id.w_next);
            v.setOnClickPendingIntent(R.id.w_next, broadcast(c, Widgets.Dhikr.class, Widgets.ACTION_DHIKR_NEXT, id));
        } else v.setViewVisibility(R.id.w_next, View.GONE);
        color(v, look.accent, R.id.w_title, R.id.w_ref);
        color(v, look.primary, R.id.w_body);
        color(v, look.secondary, R.id.w_en, R.id.w_counter);
        boolean clipped = WidgetText.fit(c, v, R.id.w_body, R.id.w_root, body, bodySp * K,
                dp[0] - 32, Math.max(20, Math.round(availDp)), 14, look.arabic);
        if (showEn) {
            clipped |= WidgetText.fit(c, v, R.id.w_en, R.id.w_root, en, 14 * K, dp[0] - 32, Math.round(66 * K), 5, false);
            v.setContentDescription(R.id.w_root, body + "\n" + en);
        }
        if (clipped) v.setTextViewText(R.id.w_ref, T.t(look, "افتح النص الكامل", "Open full text"));
        v.setOnClickPendingIntent(R.id.w_root, open(c, path));
        return v;
    }

     
    

    private static RemoteViews dhikrStack(Context c, Look look, int id, int[] dp, String key, long now) {
        RemoteViews v = views(c, look, R.layout.w_dhikr_ltr, R.layout.w_dhikr_rtl);
        background(c, v, look, dp, true);
        v.setTextViewText(R.id.w_title, dhikrTitle(key, look.arabic));
        v.setTextViewText(R.id.w_hint, T.t(look, "اسحب ↕", "Swipe ↕"));
        color(v, look.accent, R.id.w_title);
        color(v, look.secondary, R.id.w_hint);
        Intent svc = new Intent(c, DhikrService.class);
        svc.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
        svc.setData(Uri.parse("fawz-dhikr://w/" + id + "/" + key + "/" + (look.arabic ? "ar" : "en")));
        v.setRemoteAdapter(R.id.w_stack, svc);
        v.setEmptyView(R.id.w_stack, R.id.w_empty);
        v.setTextViewText(R.id.w_empty, "—");
        Intent go = new Intent(c, Widgets.Dhikr.class);
        go.setAction(Widgets.ACTION_DHIKR_GO);
        go.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
        v.setPendingIntentTemplate(R.id.w_stack, PendingIntent.getBroadcast(c, Widgets.ACTION_DHIKR_GO.hashCode() * 31 + id, go, flags));
        Object[] pick = Content.dhikr(c, key, now, WData.sp(c).getInt(WData.K_DHIKR_STEP, 0));
        if (pick != null) v.setDisplayedChild(R.id.w_stack, (Integer) pick[1]);
        String path = "m".equals(key) ? "/islam/adhkar/#cat-morning" : "e".equals(key) ? "/islam/adhkar/#cat-evening" : "sleep".equals(key) ? "/islam/adhkar/#cat-sleep" : "/islam/adhkar/";
        if (pick != null) path = ExtraRender.fullDhikr(c, "dhikr", (JSONObject) pick[0]);
        v.setOnClickPendingIntent(R.id.w_root, open(c, path));
        return v;
    }

     
    static int cardColor(Context c, Look look) {
        boolean light = look.isLightSurface();
        if ("glass".equals(look.theme) || "image".equals(look.theme)) return light ? 0xFFF7F6F1 : 0xFF1B2220;
        android.graphics.Bitmap b = look.background(c, 24, 24, 0, false);
        int px = b.getPixel(12, 12) | 0xFF000000;
        int t = light ? 0xFFFFFFFF : 0xFFFFFFFF;
        float f = light ? 0.55f : 0.07f;
        int r = (int) (((px >> 16) & 255) * (1 - f) + ((t >> 16) & 255) * f), g = (int) (((px >> 8) & 255) * (1 - f) + ((t >> 8) & 255) * f),
                bl = (int) ((px & 255) * (1 - f) + (t & 255) * f);
        return 0xFF000000 | (r << 16) | (g << 8) | bl;
    }

     
    static RemoteViews dhikrCard(Context c, Look look, float k, int[] dp, JSONObject item, int i, int n, int cardColor) {
        int layout = look.rtl ? R.layout.w_dhikr_item_rtl : R.layout.w_dhikr_item_ltr;
        RemoteViews v = new RemoteViews(c.getPackageName(), layout);
        WSizes.apply(v, layout, k);
        v.setInt(R.id.w_card, "setColorFilter", cardColor);
        String en = item.isNull("en") ? null : item.optString("en", null);
        boolean large = tall(dp);
        boolean showEn = en != null && !look.arabic && large;
        float bodySp = large ? 19 : 15;
        v.setTextViewText(R.id.w_body, item.optString("t"));
        v.setTextViewTextSize(R.id.w_body, TypedValue.COMPLEX_UNIT_SP, bodySp * k);
        float availDp = dp[1] - 24 - 22 * k - 6 - 22 - 30 * k - 12 - (showEn ? 60 * k : 0);  
        v.setInt(R.id.w_body, "setMaxLines", Math.max(1, Math.min(14, (int) (availDp / (bodySp * k * 1.8f)))));
        if (showEn) v.setTextViewText(R.id.w_en, en);
        v.setViewVisibility(R.id.w_en, showEn ? View.VISIBLE : View.GONE);
        int times = item.optInt("n", 1);
        v.setTextViewText(R.id.w_ref, times > 1 ? (look.arabic ? "يكرر " + Prayer.num(times, look) + " مرات" : T.t(look, "يكرر %1$s مرات", "%1$s times", Prayer.num(times, look))) : "");
        v.setTextViewText(R.id.w_counter, Prayer.num(i + 1, look) + "/" + Prayer.num(n, look));
        v.setTextViewText(R.id.w_next, T.t(look, "التالي ←", "Next →"));
        v.setTextColor(R.id.w_next, look.accent);
        btnBg(v, look, R.id.w_next);
        v.setTextColor(R.id.w_ref, look.accent);
        v.setTextColor(R.id.w_body, look.primary);
        v.setTextColor(R.id.w_en, look.secondary);
        v.setTextColor(R.id.w_counter, look.secondary);
        Intent fill = new Intent().putExtra(Widgets.EXTRA_DHIKR_GO, (i + 1) % n);
        v.setOnClickFillInIntent(R.id.w_next, fill);
        v.setOnClickFillInIntent(R.id.w_item, new Intent().putExtra(Widgets.EXTRA_DHIKR_GO, (i + 1) % n));
        String full = LocalData.display(c, "dhikr", item.optString("t"));
        boolean clipped = WidgetText.fit(c, v, R.id.w_body, R.id.w_item, full, bodySp * k,
                dp[0] - 52, Math.max(20, Math.round(availDp)), 14, look.arabic);
        if (showEn) {
            clipped |= WidgetText.fit(c, v, R.id.w_en, R.id.w_item, en, 14 * k, dp[0] - 52, Math.round(56 * k), 4, false);
            v.setContentDescription(R.id.w_item, full + "\n" + en);
        }
        if (clipped) {
            v.setTextViewText(R.id.w_ref, T.t(look, "افتح النص الكامل", "Open full text"));
            v.setOnClickFillInIntent(R.id.w_ref, new Intent().putExtra(Widgets.EXTRA_DHIKR_OPEN, true)
                    .putExtra("ci", item.optInt("ci", -1)).putExtra("zi", item.optInt("zi", -1)));
        }
        return v;
    }

    static String dhikrTitle(String key, boolean arabic) {
        switch (key) {
            case "m": return T.tr(arabic, "أذكار الصباح", "Morning adhkar");
            case "e": return T.tr(arabic, "أذكار المساء", "Evening adhkar");
            case "sleep": return T.tr(arabic, "أذكار النوم", "Before sleep");
            default: return T.tr(arabic, "بعد الصلاة", "After prayer");
        }
    }

    private static boolean isArabic(String s) {
        for (int i = 0; i < Math.min(s.length(), 40); i++) {
            char ch = s.charAt(i);
            if (ch >= 0x0600 && ch <= 0x06FF) return true;
        }
        return false;
    }

     
    private static RemoteViews tasbih(Context c, Look look, int id, Bundle o, long now) {
        int[] dp = sizeDp(o, 160, 160);
        JSONObject t = WData.tasbih(c), item = WData.selected(t);
        String itemId = item.optString("id", "p0");
        int target = Math.max(1, item.optInt("target", 33));
        int[] cr = WData.count(t, itemId);
        float scale = Math.min(2f, density(c));
        RemoteViews v;
        PendingIntent tap = broadcast(c, Widgets.Tasbih.class, Widgets.ACTION_TASBIH_TAP, id);
        if (!wide(dp)) {
            v = views(c, look, R.layout.w_tasbih_small_ltr, R.layout.w_tasbih_small_rtl);
            v.setImageViewBitmap(R.id.w_ring, look.ring(Math.round(92 * scale), (double) cr[0] / target, 6 * scale));
            v.setTextViewText(R.id.w_hint, T.t(look, "اضغط للتسبيح", "Tap to count"));
            color(v, look.secondary, R.id.w_hint);
            background(c, v, look, dp, false);
            v.setOnClickPendingIntent(R.id.w_root, tap);
        } else {
            v = views(c, look, R.layout.w_tasbih_medium_ltr, R.layout.w_tasbih_medium_rtl);
            v.setImageViewBitmap(R.id.w_ring, look.ring(Math.round(116 * scale), (double) cr[0] / target, 8 * scale));
            if (cr[1] > 0) v.setTextViewText(R.id.w_rounds, (T.t(look, "الدورات: ", "Rounds: ")) + Prayer.num(cr[1], look));
            else v.setViewVisibility(R.id.w_rounds, View.GONE);
            v.setTextViewText(R.id.w_today, (T.t(look, "اليوم: ", "Today: ")) + Prayer.num(WData.todayTotal(t, now), look));
            v.setTextViewText(R.id.w_plus, "+1");
            v.setTextViewText(R.id.w_nextp, "⟳");
            v.setContentDescription(R.id.w_nextp, T.t(look, "الذكر التالي", "Next phrase"));
            color(v, look.secondary, R.id.w_rounds, R.id.w_today);
            color(v, look.accent, R.id.w_plus, R.id.w_nextp);
            btnBg(v, look, R.id.w_plus);
            btnBg(v, look, R.id.w_nextp);
            background(c, v, look, dp, true);
            v.setOnClickPendingIntent(R.id.w_tap, tap);
            v.setOnClickPendingIntent(R.id.w_plus, tap);
            v.setOnClickPendingIntent(R.id.w_nextp, broadcast(c, Widgets.Tasbih.class, Widgets.ACTION_TASBIH_NEXT, id));
            v.setOnClickPendingIntent(R.id.w_root, open(c, "/islam/adhkar/#tasbih"));
        }
        v.setTextViewText(R.id.w_phrase, item.optString("t"));
        v.setTextViewText(R.id.w_count, Prayer.num(cr[0], look));
        v.setTextViewText(R.id.w_target, "/ " + Prayer.num(target, look));
        color(v, look.primary, R.id.w_phrase, R.id.w_count);
        color(v, look.secondary, R.id.w_target);
        return v;
    }

     
    private static RemoteViews quran(Context c, Look look, int id, Bundle o) {
        int[] dp = sizeDp(o, 160, 160);
        JSONObject p = WData.json(c, WData.K_PROGRESS);
        int s = p.optInt("quranSurah", 0), a = p.optInt("quranAyah", 0);
        int index = s > 0 ? Content.index(c, s, a) : 0;
        double pct = index / 6236.0;
        String pctText = Prayer.num((long) Math.floor(pct * 100), look) + (look.arabicDigits ? "٪" : "%");
        String line = s > 0 ? (look.arabic ? Content.surahName(c, s, true) + " · " + Prayer.num(a, look)
                : Content.surahName(c, s, false) + " " + Prayer.num(s, look) + ":" + Prayer.num(a, look))
                : (T.t(look, "ابدأ القراءة", "Start reading"));
        float scale = Math.min(2f, density(c));
        RemoteViews v;
        if (!wide(dp)) {
            v = views(c, look, R.layout.w_quran_small_ltr, R.layout.w_quran_small_rtl);
            v.setImageViewBitmap(R.id.w_ring, look.ring(Math.round(60 * scale), pct, 6 * scale));
            background(c, v, look, dp, false);
        } else {
            v = views(c, look, R.layout.w_quran_medium_ltr, R.layout.w_quran_medium_rtl);
            v.setImageViewBitmap(R.id.w_ring, look.ring(Math.round(110 * scale), pct, 9 * scale));
            v.setTextViewText(R.id.w_pctlabel, T.t(look, "من المصحف", "of the Quran"));
            v.setTextViewText(R.id.w_label, s > 0 ? (T.t(look, "وقفت عند", "You stopped at")) : "");
            v.setTextViewText(R.id.w_sub, s > 0 ? (look.arabic ? "الآية " + Prayer.num(index, look) + " من " + Prayer.num(6236, look)
                    : T.t(look, "الآية %1$s من %2$s", "Ayah %1$s of %2$s", Prayer.num(index, look), Prayer.num(6236, look))) : "");
            v.setTextViewText(R.id.w_go, T.t(look, "▶ تابع القراءة", "▶ Continue reading"));
            color(v, look.secondary, R.id.w_pctlabel, R.id.w_label, R.id.w_sub);
            color(v, look.accent, R.id.w_go);
            background(c, v, look, dp, true);
        }
        v.setTextViewText(R.id.w_title, T.t(look, "ختمتي", "My khatma"));
        v.setTextViewText(R.id.w_pct, pctText);
        v.setTextViewText(R.id.w_line, line);
        color(v, look.accent, R.id.w_title);
        color(v, look.primary, R.id.w_pct, R.id.w_line);
        v.setOnClickPendingIntent(R.id.w_root, open(c, s > 0 ? "/islam/quran/#" + s + ":" + a : "/islam/quran/"));
        return v;
    }

     
    private static RemoteViews streak(Context c, Look look, int id, Bundle o, long now) {
        int[] dp = sizeDp(o, 160, 160);
        JSONObject p = WData.json(c, WData.K_PROGRESS);
        Set<Long> days = new HashSet<>();
        JSONArray list = p.optJSONArray("streakDays");
        for (int i = 0; list != null && i < list.length(); i++) {
            long n = WData.dayNumberOfKey(list.optString(i));
            if (n != Long.MIN_VALUE) days.add(n);
        }
        long today = WData.dayNumber(now);
        int cur = WData.streak(days, today);
        boolean[] week = new boolean[7];
        for (int i = 0; i < 7; i++) week[i] = days.contains(today - 6 + i);
        float scale = Math.min(2f, density(c));
        RemoteViews v;
        if (!wide(dp)) {
            v = views(c, look, R.layout.w_streak_small_ltr, R.layout.w_streak_small_rtl);
            boolean done = days.contains(today);
            v.setTextViewText(R.id.w_state, done ? (T.t(look, "أنجزت اليوم ✓", "Done today ✓")) : (T.t(look, "لم تُنجز اليوم بعد", "Not done today yet")));
            color(v, done ? look.accent : look.secondary, R.id.w_state);
            background(c, v, look, dp, false);
            v.setTextViewText(R.id.w_title, T.t(look, "المواظبة", "Streak"));
        } else {
            v = views(c, look, R.layout.w_streak_medium_ltr, R.layout.w_streak_medium_rtl);
            v.setTextViewText(R.id.w_title, T.t(look, "المواظبة اليومية", "Daily streak"));
            int best = Math.max(p.optInt("streakBest", 0), cur);
            v.setTextViewText(R.id.w_best, (T.t(look, "أفضل: ", "Best: ")) + Prayer.num(best, look));
            Set<Long> hifz = new HashSet<>();
            JSONArray hd = p.optJSONArray("hifzDays");
            for (int i = 0; hd != null && i < hd.length(); i++) hifz.add(hd.optLong(i));
            int hs = WData.streak(hifz, today);
            v.setTextViewText(R.id.w_htitle, T.t(look, "الحفظ", "Hifz"));
            v.setTextViewText(R.id.w_hdays, Prayer.num(hs, look));
            v.setTextViewText(R.id.w_hunit, dayWord(hs, look.arabic));
            int ayahs = p.optInt("hifzAyahs", 0);
            v.setTextViewText(R.id.w_hayahs, look.arabic ? Prayer.num(ayahs, look) + " آية محفوظة" : T.t(look, "%1$s آية محفوظة", "%1$s ayat memorised", Prayer.num(ayahs, look)));
            v.setInt(R.id.w_line, "setBackgroundColor", look.faint);
            color(v, look.accent, R.id.w_htitle, R.id.w_hayahs);
            color(v, look.primary, R.id.w_hdays);
            color(v, look.secondary, R.id.w_best, R.id.w_hunit);
            background(c, v, look, dp, true);
        }
        v.setTextViewText(R.id.w_days, Prayer.num(cur, look));
        v.setTextViewText(R.id.w_unit, dayWord(cur, look.arabic));
        v.setImageViewBitmap(R.id.w_dots, look.dots(week, scale));
        color(v, look.accent, R.id.w_title);
        color(v, look.primary, R.id.w_days);
        color(v, look.secondary, R.id.w_unit);
        v.setOnClickPendingIntent(R.id.w_root, open(c, "/islam/today/"));
        return v;
    }

    static String dayWord(int n, boolean arabic) {
        if (!arabic) return n == 1 ? T.tr(false, "يوم", "day") : T.tr(false, "أيام", "days");
        return n == 1 ? "يوم" : n == 2 ? "يومان" : (n >= 3 && n <= 10) ? "أيام" : "يومًا";
    }

     
    

    static final class Min {
        final Look look;
        final boolean dark, shadow;
        final int bg, ink, ink2, accent, stroke;

        Min(Look look, JSONObject cfg) {
            this.look = look;
            String mode = cfg.optString("mode", "auto");
            boolean clear = "clear".equals(mode), blur = "blur".equals(mode), tint = "tint".equals(mode);
            shadow = clear || blur || tint;
            dark = shadow || "dark".equals(mode) || (!"light".equals(mode) && look.night);
            int acc = look.accentBright();  
            if (clear) { bg = 0x00000000; stroke = 0; ink = 0xFFFFFFFF; ink2 = 0xCCFFFFFF; accent = acc; }
            else if (blur) { bg = look.night ? 0x66000000 : 0x47000000; stroke = 0x40FFFFFF; ink = 0xFFFFFFFF; ink2 = 0xCCFFFFFF; accent = acc; }
            else if (tint) { bg = Look.withAlpha(acc, 0.18f); stroke = Look.withAlpha(acc, 0.30f); ink = Look.withAlpha(acc, 0.85f); ink2 = Look.withAlpha(acc, 0.70f); accent = acc; }
            else {
                bg = dark ? 0xFF1C1C1E : 0xFFFFFFFF;
                stroke = 0;
                ink = dark ? 0xFFFFFFFF : 0xFF000000;
                ink2 = dark ? 0x8CFFFFFF : 0x80000000;
                accent = dark ? acc : look.accentDeep();
            }
        }
    }

     
    private static RemoteViews mviews(Context c, Min mn, int ltr, int rtl, int ltrSh, int rtlSh) {
        return mn.shadow ? views(c, mn.look, ltrSh, rtlSh) : views(c, mn.look, ltr, rtl);
    }

    private static void plain(Context c, RemoteViews v, Min mn, int[] dp) {
        float d = density(c), scale = Math.min(2f, d);
        int w = Math.max(8, Math.round(dp[0] * scale)), h = Math.max(8, Math.round(dp[1] * scale));
        float r = radiusPx(c) * scale / d;
        Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        android.graphics.Canvas cv = new android.graphics.Canvas(b);
        android.graphics.Paint p = new android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG);
        if ((mn.bg >>> 24) != 0) {
            p.setColor(mn.bg);
            cv.drawRoundRect(new android.graphics.RectF(0, 0, w, h), r, r, p);
        }
        if (mn.stroke != 0) {
            float sw = Math.max(1f, scale);
            p.setStyle(android.graphics.Paint.Style.STROKE);
            p.setStrokeWidth(sw);
            p.setColor(mn.stroke);
            cv.drawRoundRect(new android.graphics.RectF(sw / 2, sw / 2, w - sw / 2, h - sw / 2), r, r, p);
        }
        v.setImageViewBitmap(R.id.w_bg, b);
    }

    private static final int[] MROW_BOX = {R.id.w_m0, R.id.w_m1, R.id.w_m2, R.id.w_m3, R.id.w_m4, R.id.w_m5};  
    private static final int[][] MROWS = {{R.id.w_m0_name, R.id.w_m0_time, R.id.w_m0_ap}, {R.id.w_m1_name, R.id.w_m1_time, R.id.w_m1_ap},
            {R.id.w_m2_name, R.id.w_m2_time, R.id.w_m2_ap}, {R.id.w_m3_name, R.id.w_m3_time, R.id.w_m3_ap},
            {R.id.w_m4_name, R.id.w_m4_time, R.id.w_m4_ap}, {R.id.w_m5_name, R.id.w_m5_time, R.id.w_m5_ap}};

     
    static String meridiem(Context c, Look look, long ms) {
        if (Prayer.uses24h(c, look.settings)) return "";
        return Prayer.fmt("a", Prayer.locale(look), ms);
    }

    private static void mrow(Context c, RemoteViews v, Min mn, int row, int prayer, long ms, boolean on) {
        v.setTextViewText(MROWS[row][0], Prayer.name(prayer, mn.look.arabic));
        v.setTextViewText(MROWS[row][1], Prayer.shortTime(c, mn.look, ms));
        String ap = meridiem(c, mn.look, ms);
        v.setTextViewText(MROWS[row][2], ap);
        v.setViewVisibility(MROWS[row][2], ap.isEmpty() ? View.GONE : View.VISIBLE);
        color(v, on ? mn.accent : mn.ink, MROWS[row][0], MROWS[row][1]);
        color(v, on ? mn.accent : mn.ink2, MROWS[row][2]);
    }

    private static String place(Min mn) {
        String p = mn.look.settings.placeName;
        return p == null ? "" : p;
    }

    private static RemoteViews minNoTimes(Context c, Min mn, Bundle o) {
        RemoteViews v = mviews(c, mn, R.layout.w_min_date_small_ltr, R.layout.w_min_date_small_rtl, R.layout.w_min_date_small_sh_ltr, R.layout.w_min_date_small_sh_rtl);
        plain(c, v, mn, sizeDp(o, 160, 160));
        v.setTextViewText(R.id.w_weekday, T.t(mn.look, "مواقيت الصلاة", "Prayer times"));
        v.setTextViewText(R.id.w_hmonth, T.t(mn.look, "لا تتوفر مواقيت لهذا المكان اليوم", "No prayer times here today"));
        v.setViewVisibility(R.id.w_hday, View.GONE);
        v.setViewVisibility(R.id.w_hyear, View.GONE);
        size(v, R.id.w_hmonth, 13);
        color(v, mn.accent, R.id.w_weekday);
        color(v, mn.ink, R.id.w_hmonth);
        v.setOnClickPendingIntent(R.id.w_root, open(c, "/islam/settings/"));
        return v;
    }

    private static String hijriShort(Look look, long now) {
        String[] h = Prayer.hijri(look, now);
        return h[0] + " " + h[1];
    }

     
    private static RemoteViews minDay(Context c, Min mn, Bundle o, long now) {
        Prayer.Moment m = Prayer.moment(mn.look.settings, now);
        if (m == null) return minNoTimes(c, mn, o);
        int[] dp = sizeDp(o, 160, 160);
        RemoteViews v;
        if (!wide(dp)) v = mviews(c, mn, R.layout.w_min_list_small_ltr, R.layout.w_min_list_small_rtl, R.layout.w_min_list_small_sh_ltr, R.layout.w_min_list_small_sh_rtl);
        else if (!tall(dp)) {
            v = mviews(c, mn, R.layout.w_min_list_medium_ltr, R.layout.w_min_list_medium_rtl, R.layout.w_min_list_medium_sh_ltr, R.layout.w_min_list_medium_sh_rtl);
            v.setTextViewText(R.id.w_sub, show("hijri") ? hijriShort(mn.look, now) : "");  
            color(v, mn.ink2, R.id.w_sub);
        } else {
            v = mviews(c, mn, R.layout.w_min_list_large_ltr, R.layout.w_min_list_large_rtl, R.layout.w_min_list_large_sh_ltr, R.layout.w_min_list_large_sh_rtl);
            v.setTextViewText(R.id.w_sub, Prayer.weekday(mn.look, now) + (show("hijri") ? " · " + hijriShort(mn.look, now) : ""));  
            v.setTextViewText(R.id.w_label, Prayer.inLabel(m, mn.look.arabic));
            color(v, mn.ink2, R.id.w_sub, R.id.w_label);
            countdown(v, R.id.w_count, m.target(), now, mn.accent);
            if (!show("countdown")) { v.setViewVisibility(R.id.w_count, View.GONE); v.setViewVisibility(R.id.w_label, View.GONE); }  
        }
        boolean nextIsToday = m.adhanAt == (long) m.today[m.nextIndex]  ;
         
        int row = 0;
        for (int i = 0; i < 6; i++) {
            if (i == 1 && five()) continue;
            mrow(c, v, mn, row++, i, (long) m.today[i], nextIsToday && i == m.nextIndex);
        }
        v.setViewVisibility(MROW_BOX[5], row < 6 ? View.GONE : View.VISIBLE);
        if (place(mn).isEmpty()) v.setViewVisibility(R.id.w_city, View.GONE);
        v.setTextViewText(R.id.w_city, place(mn));
        color(v, mn.accent, R.id.w_city);
        plain(c, v, mn, dp);
        v.setOnClickPendingIntent(R.id.w_root, open(c, "/islam/prayer/"));
        return v;
    }

     
    private static RemoteViews minNext(Context c, Min mn, Bundle o, long now) {
        Prayer.Moment m = Prayer.moment(mn.look.settings, now);
        if (m == null) return minNoTimes(c, mn, o);
        int[] dp = sizeDp(o, 160, 160);
        Prayer.Moment after = Prayer.moment(mn.look.settings, m.nextAt + 1000);
        RemoteViews v;
        if (!wide(dp)) {
            v = mviews(c, mn, R.layout.w_min_next_small_ltr, R.layout.w_min_next_small_rtl, R.layout.w_min_next_small_sh_ltr, R.layout.w_min_next_small_sh_rtl);
            if (after != null) {
                v.setTextViewText(R.id.w_after, (T.t(mn.look, "بعدها ", "Then ")) + Prayer.name(after.nextIndex, mn.look.arabic) + " " + Prayer.shortTime(c, mn.look, after.nextAt));
                color(v, mn.ink2, R.id.w_after);
            } else v.setViewVisibility(R.id.w_after, View.GONE);
        } else {
            v = mviews(c, mn, R.layout.w_min_next_medium_ltr, R.layout.w_min_next_medium_rtl, R.layout.w_min_next_medium_sh_ltr, R.layout.w_min_next_medium_sh_rtl);
            Prayer.Moment a2 = after == null ? null : Prayer.moment(mn.look.settings, after.nextAt + 1000);
            if (after != null) mrow(c, v, mn, 0, after.nextIndex, after.nextAt, false);
            if (a2 != null) mrow(c, v, mn, 1, a2.nextIndex, a2.nextAt, false);
            v.setInt(R.id.w_line, "setBackgroundColor", Look.withAlpha(mn.ink, 0.2f));
        }
        if (place(mn).isEmpty()) v.setViewVisibility(R.id.w_city, View.GONE);  
        v.setTextViewText(R.id.w_city, place(mn));
        v.setTextViewText(R.id.w_name, m.iqIndex >= 0 ? T.t(mn.look, "إقامة %1$s", "%1$s iqama", Prayer.title(m, mn.look.arabic)) : Prayer.title(m, mn.look.arabic));
        v.setTextViewText(R.id.w_time, Prayer.shortTime(c, mn.look, m.target()));
        String ap = meridiem(c, mn.look, m.target());
        v.setTextViewText(R.id.w_ap, ap);
        if (ap.isEmpty()) v.setViewVisibility(R.id.w_ap, View.GONE);
        color(v, mn.accent, R.id.w_city, R.id.w_time, R.id.w_ap);
        color(v, mn.ink, R.id.w_name);
        plain(c, v, mn, dp);
        v.setOnClickPendingIntent(R.id.w_root, open(c, "/islam/prayer/"));
        return v;
    }

     
    private static RemoteViews minDate(Context c, Min mn, Bundle o, long now) {
        int[] dp = sizeDp(o, 160, 160);
        String[] h = Prayer.hijri(mn.look, now);
        RemoteViews v;
        if (!wide(dp)) {
            v = mviews(c, mn, R.layout.w_min_date_small_ltr, R.layout.w_min_date_small_rtl, R.layout.w_min_date_small_sh_ltr, R.layout.w_min_date_small_sh_rtl);
            v.setTextViewText(R.id.w_hmonth, h[1]);
            v.setTextViewText(R.id.w_hyear, h[2]);
            color(v, mn.ink2, R.id.w_hyear);
        } else {
            v = mviews(c, mn, R.layout.w_min_date_medium_ltr, R.layout.w_min_date_medium_rtl, R.layout.w_min_date_medium_sh_ltr, R.layout.w_min_date_medium_sh_rtl);
            v.setTextViewText(R.id.w_hmonth, h[1] + " " + h[2]);
            v.setTextViewText(R.id.w_greg, Prayer.gregorian(mn.look, now));
            color(v, mn.ink2, R.id.w_greg);
            Occasions.Info oc = Occasions.next("auto", now, mn.look.arabic, mn.look.settings.hijriAdjust);
            if (oc != null) {
                v.setTextViewText(R.id.w_occ, oc.name);
                v.setTextViewText(R.id.w_occ2, oc.ramadanDay > 0 ? Occasions.ramadanLine(oc.ramadanDay, mn.look) : Occasions.until(oc, now, mn.look));
                color(v, mn.accent, R.id.w_occ);
                color(v, mn.ink2, R.id.w_occ2);
            } else { v.setViewVisibility(R.id.w_occ, View.GONE); v.setViewVisibility(R.id.w_occ2, View.GONE); }
        }
        v.setTextViewText(R.id.w_weekday, Prayer.weekday(mn.look, now));
        v.setTextViewText(R.id.w_hday, h[0]);
        color(v, mn.accent, R.id.w_weekday);
        color(v, mn.ink, R.id.w_hday, R.id.w_hmonth);
        plain(c, v, mn, dp);
        v.setOnClickPendingIntent(R.id.w_root, open(c, "/islam/calendar/"));
        return v;
    }

     
    private static RemoteViews occasion(Context c, Min mn, Bundle o, JSONObject cfg, long now) {
        int[] dp = sizeDp(o, 160, 160);
        Look look = mn.look;
        RemoteViews v = mviews(c, mn, R.layout.w_occasion_small_ltr, R.layout.w_occasion_small_rtl, R.layout.w_occasion_small_sh_ltr, R.layout.w_occasion_small_sh_rtl);
        String key = cfg.optString("occasion", "auto");
        boolean known = false;
        for (String k : Occasions.KEYS) if (k.equals(key)) known = true;
        Occasions.Info oc = Occasions.next(known ? key : "auto", now, look.arabic, look.settings.hijriAdjust);
        if (oc == null) {
            v.setTextViewText(R.id.w_title, "—");
            for (int g : new int[]{R.id.w_days, R.id.w_unit, R.id.w_until, R.id.w_date}) v.setViewVisibility(g, View.GONE);
        } else if (oc.ramadanDay > 0) {
            v.setTextViewText(R.id.w_title, oc.name);
            v.setTextViewText(R.id.w_days, Prayer.num(oc.ramadanDay, look));
            v.setTextViewText(R.id.w_unit, T.t(look, "من رمضان", "of Ramadan"));
            v.setTextViewText(R.id.w_until, (T.t(look, "العيد ", "Eid ")) + Occasions.until(oc, now, look));
            v.setViewVisibility(R.id.w_date, View.GONE);
        } else if (oc.days <= 1) {
            v.setTextViewText(R.id.w_title, oc.name);
            v.setTextViewText(R.id.w_days, Occasions.until(oc, now, look));
            size(v, R.id.w_days, 34);
            v.setViewVisibility(R.id.w_unit, View.GONE);
            v.setViewVisibility(R.id.w_until, View.GONE);
            v.setTextViewText(R.id.w_date, Occasions.shortDate(oc.date, look));
        } else {
            v.setTextViewText(R.id.w_title, oc.name);
            v.setTextViewText(R.id.w_days, Prayer.num(oc.days, look));
            v.setTextViewText(R.id.w_unit, Occasions.dayUnit(oc.days, look.arabic));
            v.setTextViewText(R.id.w_until, Occasions.until(oc, now, look));
            v.setTextViewText(R.id.w_date, Occasions.shortDate(oc.date, look) + " · " + Prayer.weekday(look, oc.date));
        }
        color(v, mn.accent, R.id.w_title);
        color(v, mn.ink, R.id.w_days, R.id.w_until);
        color(v, mn.ink2, R.id.w_unit, R.id.w_date);
        plain(c, v, mn, dp);
        v.setOnClickPendingIntent(R.id.w_root, open(c, "/islam/calendar/"));
        return v;
    }
}
