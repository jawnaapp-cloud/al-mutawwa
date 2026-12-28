package app.jawna.fawz.widget;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import app.jawna.fawz.MainActivity;
import app.jawna.fawz.R;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import org.json.JSONObject;



public final class Tools {
    private Tools() {}

     
    static final String[][] ALL = {
            {"quran", "القرآن", "Quran", "/islam/quran/#last"},
            {"adhkar", "الأذكار", "Adhkar", "/islam/adhkar/#auto"},
            {"tasbih", "السبحة", "Tasbih", "/islam/adhkar/#tasbih"},
            {"qibla", "القبلة", "Qibla", "/islam/qibla/"},
            {"prayer", "مواقيت الصلاة", "Prayer times", "/islam/prayer/"},
            {"wird", "وردي اليومي", "My daily wird", "/islam/adhkar/#wird"},
            {"reminders", "التذكيرات", "Reminders", "/islam/reminders/"},
            {"calendar", "التقويم الهجري", "Hijri calendar", "/islam/calendar/"},
            {"alarm", "المنبّه", "Alarm", "/islam/alarm/"},
            {"mosques", "المساجد القريبة", "Nearby mosques", "/islam/mosques/"},
            {"hadith", "الحديث", "Hadith", "/islam/hadith/"},
            {"hadithday", "حديث اليوم", "Hadith of the day", "/islam/today/#hadith-card"},
            {"morning", "أذكار الصباح", "Morning adhkar", "/islam/adhkar/#cat-morning"},
            {"evening", "أذكار المساء", "Evening adhkar", "/islam/adhkar/#cat-evening"},
            {"sleep", "أذكار النوم", "Sleep adhkar", "/islam/adhkar/#cat-sleep"},
            {"today", "يومي", "My day", "/islam/today/"},
            {"hifz", "مساعد الحفظ", "Hifz helper", "/islam/hifz/"},
            {"tasmee", "التسميع", "Recitation check", "/islam/tasmee/"},
            {"zakat", "الزكاة", "Zakat", "/islam/zakat/"},
            {"glass", "إضافة كوب ماء", "Add a glass", "/islam/water/"},
            {"hajj", "الحج والعمرة", "Hajj & Umrah", "/islam/hajj/"},
    };

     
    static final String DEFAULT = "quran,adhkar,tasbih,qibla,prayer,wird,reminders,calendar";
    static final int MAX = 8;

    static String[] find(String id) {
        for (String[] t : ALL) if (t[0].equals(id)) return t;
        return null;
    }

    static String name(String[] t, boolean ar) { return T.tr(ar, t[1], t[2]); }

    @SuppressLint("DiscouragedApi")
    static int icon(Context c, String id) {
        int r = c.getResources().getIdentifier("fawz_sc_" + id, "drawable", c.getPackageName());
        return r != 0 ? r : R.drawable.fawz_sc_quran;
    }

     
    static List<String> chosen(JSONObject cfg) {
        String raw = cfg == null ? "" : cfg.optString("tools", "");
        List<String> out = parse(raw);
        if (out.isEmpty()) out = parse(DEFAULT);
        return out;
    }

    static List<String> parse(String raw) {
        List<String> out = new ArrayList<>();
        for (String s : raw.split(",")) {
            String id = s.trim();
            if (find(id) != null && !out.contains(id) && out.size() < MAX) out.add(id);
        }
        return out;
    }

    static boolean arabic(Context c, JSONObject cfg) {
        String lang = cfg == null ? "app" : cfg.optString("language", "app");
        if ("ar".equals(lang)) return true;
        if ("en".equals(lang)) return false;
        return WData.settings(c).arabic();
    }

     
     
    static String resolve(Context c, String path) {
        if (path == null) return null;
        if (path.endsWith("#auto")) {  
            int h = Calendar.getInstance().get(Calendar.HOUR_OF_DAY);
            return path.substring(0, path.length() - 5) + (h >= 3 && h < 15 ? "#cat-morning" : "#cat-evening");
        }
        if (path.endsWith("#last")) {
            JSONObject p = WData.json(c, WData.K_PROGRESS);
            int s = p.optInt("quranSurah", 0), a = p.optInt("quranAyah", 0);
            String base = path.substring(0, path.length() - 5);
            if (s >= 1 && s <= 114) return base + "#" + s + (a > 0 ? ":" + a : "");
            return base;
        }
        return path;
    }

     
    private static final int[] TILE = {R.id.w_t0, R.id.w_t1, R.id.w_t2, R.id.w_t3, R.id.w_t4, R.id.w_t5, R.id.w_t6, R.id.w_t7};
    private static final int[] ICON = {R.id.w_t0_ic, R.id.w_t1_ic, R.id.w_t2_ic, R.id.w_t3_ic, R.id.w_t4_ic, R.id.w_t5_ic, R.id.w_t6_ic, R.id.w_t7_ic};
    private static final int[] NAME = {R.id.w_t0_name, R.id.w_t1_name, R.id.w_t2_name, R.id.w_t3_name, R.id.w_t4_name, R.id.w_t5_name, R.id.w_t6_name, R.id.w_t7_name};
    private static final int[] ROW = {R.id.w_sc_r0, R.id.w_sc_r1, R.id.w_sc_r2, R.id.w_sc_r3};

    static RemoteViews build(Context c, Bundle o, JSONObject cfg) {
        if (cfg == null) cfg = new JSONObject();
        boolean ar = arabic(c, cfg);
        List<String> tools = chosen(cfg);
        int[] s = Render.sizeDp(o, 160, 160);
        boolean wide = Render.wide(s), tall = Render.tall(s);
        String mode = cfg.optString("mode", "auto");
        boolean dark = "dark".equals(mode), light = "light".equals(mode);
        int ink = dark ? 0xFFF2F2F7 : 0xFF1C1C1E;
        float k = Math.max(0.8f, Math.min(1.5f, Render.userScale(c, cfg) * Render.fitScale(o)));

        RemoteViews v;
        int layout;
        if (!wide && !tall && "one".equals(cfg.optString("small", "four"))) {  
            layout = ar ? R.layout.w_sc_one_rtl : R.layout.w_sc_one_ltr;
            v = new RemoteViews(c.getPackageName(), layout);
            String[] t = find(tools.get(0));
            v.setImageViewResource(R.id.w_t0_ic, icon(c, t[0]));
            v.setTextViewText(R.id.w_t0_name, name(t, ar));
            if (dark || light) v.setTextColor(R.id.w_t0_name, ink);
            v.setContentDescription(R.id.w_root, name(t, ar));
            v.setOnClickPendingIntent(R.id.w_root, ("glass".equals(t[0]) ? app.jawna.fawz.FawzGlassReceiver.action(c) : Render.open(c, t[3])));
        } else if (!wide && !tall) {  
            layout = ar ? R.layout.w_sc_four_rtl : R.layout.w_sc_four_ltr;
            v = new RemoteViews(c.getPackageName(), layout);
            fill(c, v, tools, 4, ar, false, dark, light, ink);
        } else {  
            layout = ar ? R.layout.w_sc_grid_rtl : R.layout.w_sc_grid_ltr;
            v = new RemoteViews(c.getPackageName(), layout);
            int n = tall ? 8 : 4;
            for (int r = 0; r < ROW.length; r++) v.setViewVisibility(ROW[r], r * 2 < n ? View.VISIBLE : View.GONE);
            fill(c, v, tools, n, ar, true, dark, light, ink);
        }
        WSizes.apply(v, layout, k);
        if (dark || light) v.setImageViewResource(R.id.w_bg, dark ? R.drawable.fawz_w_sc_bg_d : R.drawable.fawz_w_sc_bg_l);
        else v.setImageViewResource(R.id.w_bg, R.drawable.fawz_w_sc_bg);  
        return v;
    }

    private static void fill(Context c, RemoteViews v, List<String> tools, int n, boolean ar, boolean names,
                             boolean dark, boolean light, int ink) {
        for (int i = 0; i < n; i++) {
            if (i >= tools.size()) { v.setViewVisibility(TILE[i], View.INVISIBLE); continue; }
            String[] t = find(tools.get(i));
            v.setViewVisibility(TILE[i], View.VISIBLE);
            v.setImageViewResource(ICON[i], icon(c, t[0]));
            v.setContentDescription(TILE[i], name(t, ar));
            if (names) {
                v.setTextViewText(NAME[i], name(t, ar));
                if (dark || light) {
                    v.setTextColor(NAME[i], ink);
                    v.setInt(TILE[i], "setBackgroundResource", dark ? R.drawable.fawz_w_sc_tile_d : R.drawable.fawz_w_sc_tile_l);
                }
            }
            v.setOnClickPendingIntent(TILE[i], ("glass".equals(t[0]) ? app.jawna.fawz.FawzGlassReceiver.action(c) : Render.open(c, t[3])));
        }
    }

     
     
    static void publishAppShortcuts(Context c) {
        if (Build.VERSION.SDK_INT < 25) return;
        try {
            android.content.pm.ShortcutManager sm = c.getSystemService(android.content.pm.ShortcutManager.class);
            if (sm == null) return;
            boolean ar = WData.settings(c).arabic();
            List<android.content.pm.ShortcutInfo> list = new ArrayList<>();
            int rank = 0;
            for (String id : new String[]{"quran", "adhkar", "tasbih", "qibla"}) {
                String[] t = find(id);
                Intent i = new Intent(c, MainActivity.class)
                        .setAction(Render.ACTION_OPEN)
                        .setData(android.net.Uri.parse("fawz-shortcut:" + t[3]))
                        .putExtra(Render.EXTRA_PATH, t[3])
                        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
                list.add(new android.content.pm.ShortcutInfo.Builder(c, "fawz_" + id)
                        .setShortLabel(name(t, ar))
                        .setLongLabel(name(t, ar))
                        .setIcon(android.graphics.drawable.Icon.createWithResource(c, icon(c, id)))
                        .setIntent(i)
                        .setRank(rank++)
                        .build());
            }
            int max = sm.getMaxShortcutCountPerActivity();
            sm.setDynamicShortcuts(list.size() > max ? list.subList(0, max) : list);
        } catch (Throwable e) {
            android.util.Log.w("FawzWidgets", "app shortcuts failed", e);
        }
    }
}
