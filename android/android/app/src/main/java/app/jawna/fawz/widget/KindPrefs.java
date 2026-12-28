package app.jawna.fawz.widget;

import android.content.Context;
import org.json.JSONObject;



final class KindPrefs {
    private KindPrefs() {}

    static final String[] KINDS = {"board", "next", "sky", "skyd", "day", "date", "ayah", "hadith", "dhikr", "tasbih", "quran", "streak", "mday", "mnext", "mdate", "occasion", "prayercalendar", "monthcalendar", "routine", "wudu", "personal", "names", "ramadan", "fast", "readinggoal", "hifz", "clock"};
    static final String[] MODES = {"auto", "dark", "light", "clear", "blur", "tint"};
    static final String[] SIZES = {"s", "m", "l", "xl"};
    static final String[] CLOCKS = {"app", "12", "24"};
    static final String[] CORNERS = {"round", "soft", "square"};
    static final String[] DHIKRS = {"auto", "morning", "evening", "sleep", "prayer"};
    static final String[] OCCASIONS = {"auto", "ramadan", "fitr", "arafah", "adha", "newYear", "ashura", "white", "monThu"};
    static final String[] PARTS = {"city", "hijri", "countdown", "seconds", "arc", "iqama"};

    private static boolean in(String v, String... list) { for (String x : list) if (x.equals(v)) return true; return false; }

     
    static JSONObject sanitize(JSONObject in) {
        JSONObject out = new JSONObject();
        if (in == null) return out;
        try {
            for (String k : KINDS) {
                JSONObject s = in.optJSONObject(k);
                if (s == null) continue;
                JSONObject o = new JSONObject();
                String v;
                if (in(v = s.optString("theme"), Look.THEMES)) o.put("theme", v);
                if (in(v = s.optString("image"), Look.IMAGES)) o.put("image", v);
                if (in(v = s.optString("mode"), MODES)) o.put("mode", v);
                if (in(v = s.optString("accent"), Look.ACCENTS)) o.put("accent", v);
                if ("custom".equals(s.optString("accent")) && s.optString("hex").matches("#[0-9a-fA-F]{6}")) {
                    o.put("accent", "custom");
                    o.put("hex", s.optString("hex").toLowerCase());
                }
                if (in(v = s.optString("size"), SIZES)) o.put("size", v);
                if (in(v = s.optString("digits"), "latin", "arabic")) o.put("digits", v);
                if (in(v = s.optString("clock"), CLOCKS)) o.put("clock", v);
                if (in(v = s.optString("corner"), CORNERS)) o.put("corner", v);
                if (in(v = s.optString("dhikr"), DHIKRS)) o.put("dhikr", v);
                if (in(v = s.optString("occasion"), OCCASIONS)) o.put("occasion", v);
                if (s.has("opacity")) o.put("opacity", Math.min(100,Math.max(0,s.optInt("opacity",100))));
                int list = s.optInt("list", 0);
                if (list == 5 || list == 6) o.put("list", list);
                JSONObject sh = s.optJSONObject("show");
                if (sh != null) {
                    JSONObject so = new JSONObject();
                    for (String p : PARTS) if (sh.has(p) && sh.opt(p) instanceof Boolean) so.put(p, sh.optBoolean(p));
                    o.put("show", so);
                }
                out.put(k, o);
            }
        } catch (Exception ignored) {}
        return out;
    }

    private static boolean isDefault(JSONObject cfg, String key, String def) {
        String v = cfg.optString(key, def);
        return v.isEmpty() || def.equals(v);
    }

     
    static JSONObject merge(Context c, String kind, JSONObject cfg) {
        JSONObject out;
        try { out = cfg == null ? new JSONObject() : new JSONObject(cfg.toString()); } catch (Exception e) { out = new JSONObject(); }
        try {
            JSONObject all = WData.json(c, WData.K_PREFS).optJSONObject("kinds");
            JSONObject k = all == null ? null : all.optJSONObject(kind);
            if (k == null) return out;
            if (isDefault(out, "theme", "app") && k.has("theme")) out.put("theme", k.optString("theme"));
            if (isDefault(out, "image", "app") && k.has("image")) out.put("image", k.optString("image"));
            if (isDefault(out, "digits", "app") && k.has("digits")) out.put("digits", k.optString("digits"));
            if (isDefault(out, "accent", "app") && k.has("accent")) {
                if ("custom".equals(k.optString("accent"))) out.put("x_hex", k.optString("hex"));
                else out.put("accent", k.optString("accent"));
            }
            if (isDefault(out, "textSize", "m") && k.has("size")) out.put("textSize", k.optString("size"));
            if (isDefault(out, "mode", "auto") && k.has("mode")) out.put("mode", k.optString("mode"));
            if (isDefault(out, "adhkar", "auto") && k.has("dhikr")) out.put("adhkar", k.optString("dhikr"));
            if (isDefault(out, "occasion", "auto") && k.has("occasion")) out.put("occasion", k.optString("occasion"));
            if (k.has("clock")) out.put("x_clock", k.optString("clock"));
            if (k.has("corner")) out.put("x_corner", k.optString("corner"));
            if (k.has("opacity")) out.put("x_opacity",k.optInt("opacity",100));
            if (k.has("list")) out.put("x_list", k.optInt("list", 6));
            JSONObject sh = k.optJSONObject("show");
            if (sh != null) for (String p : PARTS) if (sh.has(p)) out.put("x_" + p, sh.optBoolean(p, true));
        } catch (Exception ignored) {}
        return out;
    }

     
    static boolean show(JSONObject cfg, String part) { return cfg == null || cfg.optBoolean("x_" + part, true); }

     
    static int customBright(int rgb) {
        int r = (rgb >> 16) & 255, g = (rgb >> 8) & 255, b = rgb & 255;
        if (lum(r, g, b) >= 0.35) return 0xFF000000 | (rgb & 0xFFFFFF);
        return 0xFF000000 | (lift(r) << 16) | (lift(g) << 8) | lift(b);
    }

    static int customDeep(int rgb) {
        int r = (rgb >> 16) & 255, g = (rgb >> 8) & 255, b = rgb & 255;
        if (lum(r, g, b) <= 0.5) return 0xFF000000 | (rgb & 0xFFFFFF);
        return 0xFF000000 | (Math.round(r * 0.55f) << 16) | (Math.round(g * 0.55f) << 8) | Math.round(b * 0.55f);
    }

    private static double lum(int r, int g, int b) { return (0.299 * r + 0.587 * g + 0.114 * b) / 255.0; }
    private static int lift(int v) { return Math.min(255, Math.round(v + (255 - v) * 0.45f)); }

     
    static int hex(String s) {
        if (s == null || !s.matches("#[0-9a-fA-F]{6}")) return -1;
        return Integer.parseInt(s.substring(1), 16);
    }
}
