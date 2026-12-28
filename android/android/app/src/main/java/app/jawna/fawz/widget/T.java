package app.jawna.fawz.widget;

import android.content.Context;
import java.util.Collections;
import java.util.HashMap;
import java.util.Iterator;
import java.util.Map;
import org.json.JSONObject;



public final class T {
    private T() {}

    static final String K_STRINGS = "fawz.islam.strings.v1";
    private static final java.util.Set<String> RTL = new java.util.HashSet<>(java.util.Arrays.asList(
            "ar", "ur", "fa", "ps", "ku", "ckb", "sd", "ug", "he", "dv", "yi"));
    private static volatile String raw;
    private static volatile String tableLang = "";
    private static volatile boolean tableRtl;
    private static volatile Map<String, String> table = Collections.emptyMap();
    private static volatile String appLang = "ar";

    public static String code(String lang) {
        if (lang == null || lang.isEmpty()) return "en";
        String c = lang.toLowerCase(java.util.Locale.ROOT).split("[-_]")[0];
        return c.isEmpty() ? "en" : c;
    }

     
    public static void load(Context c) {
        String r = WData.sp(c).getString(K_STRINGS, null);
        if (r == null ? raw == null : r.equals(raw)) return;
        Map<String, String> m = new HashMap<>();
        String lang = "";
        boolean rtl = false;
        if (r != null) {
            try {
                JSONObject o = new JSONObject(r);
                lang = o.optString("lang", "");
                rtl = o.optBoolean("rtl", false);
                JSONObject s = o.optJSONObject("strings");
                if (s != null) for (Iterator<String> it = s.keys(); it.hasNext(); ) { String k = it.next(); String v = s.optString(k, ""); if (!v.isEmpty()) m.put(k, v); }
            } catch (Exception ignored) {}
        }
        table = m; tableLang = lang; tableRtl = rtl; raw = r;
    }

    static void app(String lang) { appLang = code(lang); }

     
    public static String appLang(Context c) {
        try { String l = code(new JSONObject(WData.sp(c).getString(WData.K_SETTINGS, "{}")).optString("language", "ar")); load(c); app(l); return l; }
        catch (Exception e) { return "ar"; }
    }

    public static boolean rtl(String lang) { return RTL.contains(lang) || (lang.equals(tableLang) && tableRtl); }

    public static String pick(String lang, String ar, String en) {
        if ("ar".equals(lang)) return ar;
        if ("en".equals(lang)) return en;
        if (lang.equals(tableLang)) {
             
            String v = table.get(ar.indexOf('%') >= 0 ? ar.replace("$s", "$@") : ar);
            if (v != null && !v.isEmpty()) return v.indexOf('%') >= 0 ? v.replace("$@", "$s") : v;
        }
        return en;
    }

    static String t(Look l, String ar, String en, String... args) { return fill(pick(l.lang, ar, en), args); }

     
    public static String tr(boolean arabic, String ar, String en, String... args) {
        if (arabic) return fill(ar, args);
        return fill(pick("ar".equals(appLang) ? "en" : appLang, ar, en), args);
    }

    static String fill(String s, String[] args) {
        if (args == null || args.length == 0 || s.indexOf('%') < 0) return s;
        String out = s;
        for (int i = 0; i < args.length; i++) out = out.replace("%" + (i + 1) + "$s", args[i] == null ? "" : args[i]);
        for (String a : args) { int k = out.indexOf("%s"); if (k < 0) break; out = out.substring(0, k) + a + out.substring(k + 2); }
        return out;
    }

     
    static boolean save(Context c, String lang, boolean rtl, JSONObject strings) {
        try {
            JSONObject o = new JSONObject();
            o.put("lang", lang); o.put("rtl", rtl); o.put("strings", strings);
            String s = o.toString();
            if (s.equals(WData.sp(c).getString(K_STRINGS, null))) return false;
            WData.sp(c).edit().putString(K_STRINGS, s).apply();
            load(c);
            return true;
        } catch (Exception e) { return false; }
    }
}
