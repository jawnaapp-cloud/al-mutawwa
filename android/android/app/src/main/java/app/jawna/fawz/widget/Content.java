package app.jawna.fawz.widget;

import android.content.Context;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.Calendar;
import org.json.JSONArray;
import org.json.JSONObject;



final class Content {
    private Content() {}

    private static JSONObject data;

    static synchronized JSONObject get(Context c) {
        if (data != null) return data;
        try {
            int id = c.getResources().getIdentifier("fawz_widget_content", "raw", c.getPackageName());
            try (InputStream in = c.getResources().openRawResource(id)) {
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] buf = new byte[16384];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                data = new JSONObject(out.toString("UTF-8"));
            }
        } catch (Exception e) {
            data = new JSONObject();
        }
        return data;
    }

    private static JSONObject daily(Context c, String key, long now) {
        JSONArray a = get(c).optJSONArray(key);
        if (a == null || a.length() == 0) return null;
        long n = WData.dayNumber(now);
        return a.optJSONObject((int) (((n % a.length()) + a.length()) % a.length()));
    }

    static JSONObject ayah(Context c, long now) { return daily(c, "ayat", now); }

    static JSONObject hadith(Context c, long now) { return daily(c, "hadith", now); }

     
    static String setKey(String set, long now) {
        switch (set == null ? "auto" : set) {
            case "morning": return "m";
            case "evening": return "e";
            case "sleep": return "sleep";
            case "prayer": return "prayer";
            default:
                Calendar k = Calendar.getInstance();
                k.setTimeInMillis(now);
                int h = k.get(Calendar.HOUR_OF_DAY);
                return h >= 3 && h < 15 ? "m" : "e";
        }
    }

     
    static JSONArray dhikrList(Context c, String key) {
        JSONObject sets = get(c).optJSONObject("adhkar");
        JSONArray list = sets == null ? null : sets.optJSONArray(key);
        return list == null || list.length() == 0 ? null : list;
    }

     
    static int slot(long now) {
        Calendar k = Calendar.getInstance();
        k.setTimeInMillis(now);
        return (k.get(Calendar.HOUR_OF_DAY) * 60 + k.get(Calendar.MINUTE)) / 30;
    }

     
    static Object[] dhikr(Context c, String key, long now, int step) {
        JSONObject sets = get(c).optJSONObject("adhkar");
        JSONArray list = sets == null ? null : sets.optJSONArray(key);
        if (list == null || list.length() == 0) return null;
        Calendar k = Calendar.getInstance();
        k.setTimeInMillis(now);
        int slot = (k.get(Calendar.HOUR_OF_DAY) * 60 + k.get(Calendar.MINUTE)) / 30;
        int i = (((slot + step) % list.length()) + list.length()) % list.length();
        return new Object[]{list.optJSONObject(i), i, list.length()};
    }

    static String surahName(Context c, int s, boolean arabic) {
        JSONArray all = get(c).optJSONArray("surahs");
        JSONArray row = all == null ? null : all.optJSONArray(s - 1);
        if (row == null) return String.valueOf(s);
        String en = row.optString(1, "");
        return arabic || en.isEmpty() ? row.optString(0) : en;
    }

     
    static int index(Context c, int s, int a) {
        JSONArray all = get(c).optJSONArray("surahs");
        if (all == null || s < 1 || s > all.length()) return 0;
        int n = 0;
        for (int i = 0; i < s - 1; i++) n += all.optJSONArray(i).optInt(2);
        int count = all.optJSONArray(s - 1).optInt(2);
        return n + Math.max(1, Math.min(a, count));
    }
}
