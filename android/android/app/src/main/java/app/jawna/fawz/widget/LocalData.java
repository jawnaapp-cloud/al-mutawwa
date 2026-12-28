package app.jawna.fawz.widget;

import android.content.Context;
import java.util.Calendar;
import org.json.JSONObject;

 
final class LocalData {
    private LocalData() {}
    static final String[] CHECKS = {"fajr", "dhuhr", "asr", "maghrib", "isha", "quran", "dhikr"};

    static boolean integer(JSONObject o, String k, long lo, long hi) {
        Object v = o.opt(k);
        if (!(v instanceof Number)) return false;
        double n = ((Number) v).doubleValue();
        return !Double.isNaN(n) && !Double.isInfinite(n) && n == Math.floor(n) && n >= lo && n <= hi;
    }

    static boolean day(String s) {
        if (s == null || !s.matches("[12][0-9]{3}-[01][0-9]-[0-3][0-9]")) return false;
        try {
            Calendar c = Calendar.getInstance(); c.clear(); c.setLenient(false);
            c.set(Integer.parseInt(s.substring(0,4)), Integer.parseInt(s.substring(5,7))-1, Integer.parseInt(s.substring(8,10)));
            c.getTimeInMillis(); return true;
        } catch (Exception e) { return false; }
    }

    static JSONObject object(JSONObject in, String key) {
        JSONObject o = in.optJSONObject(key); return o == null ? new JSONObject() : o;
    }

     
    static JSONObject sanitize(Context c, JSONObject in) {
        JSONObject out = new JSONObject();
        try {
            out.put("v", 1);
            if (in.opt("showDiacritics") instanceof Boolean) out.put("showDiacritics", in.optBoolean("showDiacritics"));
            JSONObject display = in.optJSONObject("display"), cleanDisplay = new JSONObject();
            for (String kind : KindPrefs.KINDS) {
                JSONObject pref = display == null ? null : display.optJSONObject(kind);
                if (pref != null && pref.opt("showDiacritics") instanceof Boolean)
                    cleanDisplay.put(kind, new JSONObject().put("showDiacritics", pref.optBoolean("showDiacritics")));
            }
            out.put("display", cleanDisplay);
            JSONObject s = in.optJSONObject("personal");
            if (s != null) {
                String type = s.optString("type", "");
                String key = s.optString("verse", "");
                if ("verse".equals(type) && ExtraContent.verse(c, key) != null)
                    out.put("personal", new JSONObject().put("type", "verse").put("verse", key));
                key = s.optString("dua", "");
                if ("dua".equals(type) && ExtraContent.dua(c, key) != null)
                    out.put("personal", new JSONObject().put("type", "dua").put("dua", key));
                if ("text".equals(type)) {
                    String text = plain(s.opt("text"), 280), title = plain(s.opt("title"), 40);
                    out.put("personal", new JSONObject().put("type", "text").put("text", text).put("title", title));
                }
            }
            s = in.optJSONObject("names");
            if (s != null && integer(s, "index", 0, 98)) out.put("names", new JSONObject().put("index", s.optInt("index")));
            s = in.optJSONObject("monthcalendar");
            if (s != null && ("hijri".equals(s.optString("system")) || "gregorian".equals(s.optString("system"))))
                out.put("monthcalendar", new JSONObject().put("system", s.optString("system")));
            s = in.optJSONObject("routine");
            if (s != null && (s.optString("day").isEmpty() || day(s.optString("day")))) {
                JSONObject checks = new JSONObject(), raw = s.optJSONObject("checks");
                for (String k : CHECKS) checks.put(k, raw != null && raw.opt(k) instanceof Boolean && raw.optBoolean(k));
                out.put("routine", new JSONObject().put("day", s.optString("day")).put("checks", checks));
            }
            s = in.optJSONObject("wudu");
            if (s != null) {
                String state = s.optString("state", "");
                if (("unknown".equals(state) || "yes".equals(state) || "no".equals(state)) && integer(s,"at",0,4102444800000L)) {
                    if (s.optLong("at") == 0) state = "unknown";
                    JSONObject w = new JSONObject().put("state", state);
                    if (integer(s,"at",0,4102444800000L)) w.put("at", s.optLong("at"));
                    out.put("wudu", w);
                }
            }
            s = in.optJSONObject("readinggoal");
            if (s != null && (s.optString("day").isEmpty() || day(s.optString("day"))) && integer(s,"target",1,100) && integer(s,"done",0,100))
                out.put("readinggoal", new JSONObject().put("day", s.optString("day")).put("target", s.optInt("target")).put("done", s.optInt("done")));
        } catch (Exception ignored) {}
        return out;
    }

    static String plain(Object in, int limit) {
        if (!(in instanceof String)) return "";
        String s = ((String) in).replaceAll("[\\p{Cc}&&[^\\n\\t]]", "").trim();
        int count = s.codePointCount(0,s.length());
        return count > limit ? s.substring(0,s.offsetByCodePoints(0,limit)) : s;
    }
    static String display(Context c,String kind,String text) {
        JSONObject local = WData.json(c,WData.K_LOCAL), all = local.optJSONObject("display");
        JSONObject pref = all == null ? null : all.optJSONObject(kind);
        boolean marks = pref != null && pref.opt("showDiacritics") instanceof Boolean ? pref.optBoolean("showDiacritics") : local.optBoolean("showDiacritics",false);
        if (marks) return text;
         
        java.util.regex.Matcher quran = java.util.regex.Pattern.compile("﴿[\\s\\S]*?﴾").matcher(text);
        StringBuilder out = new StringBuilder(); int at = 0;
        while (quran.find()) {
            out.append(stripMarks(text.substring(at, quran.start())));
            out.append(quran.group()); at = quran.end();
        }
        out.append(stripMarks(text.substring(at)));
        return out.toString();
    }
    static String stripMarks(String text) {
         
        String normalized = java.text.Normalizer.normalize(text, java.text.Normalizer.Form.NFC);
        return normalized.replaceAll("[\\u0610-\\u061A\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u08D3-\\u08FF]", "");
    }
}
