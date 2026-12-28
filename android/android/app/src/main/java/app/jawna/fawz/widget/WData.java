package app.jawna.fawz.widget;

import android.content.Context;
import android.content.SharedPreferences;
import java.io.File;
import java.util.Calendar;
import java.util.Iterator;
import java.util.Locale;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONObject;



public final class WData {
    private WData() {}

    static final String PREFS = "fawz_widgets";
    static final String K_SETTINGS = "settings", K_PREFS = "prefs", K_PROGRESS = "progress", K_TASBIH = "tasbih", K_DHIKR_STEP = "dhikrStep";
     
    static final String K_LOCAL = "jawna.widgets.local.v1";
    static final String PHOTO = "fawz-widget-photo.jpg";

    static SharedPreferences sp(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    static JSONObject json(Context c, String key) {
        try { String s = sp(c).getString(key, null); return s == null ? new JSONObject() : new JSONObject(s); }
        catch (Exception e) { return new JSONObject(); }
    }

    static void put(Context c, String key, JSONObject o) { sp(c).edit().putString(key, o.toString()).apply(); }

    static File photo(Context c) { return new File(c.getFilesDir(), PHOTO); }

     
     
    public static final class Settings {
        public double lat = 24.2075, lng = 55.7447;
        public boolean hasPlace;
        public String placeName = "";
        public String method = "Dubai", madhab = "shafi", highLat = "auto", clock = "auto", language = "ar", digits = "latin";
        public final int[] adjust = new int[6];
         
        public int hijriAdjust;
        AuthorityTimes authority;
        TimeZone prayerZone = TimeZone.getDefault();
        TimeZone zoneAt(long time) { return authority == null ? prayerZone : authority.zoneAt(time); }
        public final int[] fixedIqama = {-1, -1, -1, -1, -1, -1};
        public boolean iqOn = true;
        public final int[] iqama = {25, 0, 20, 20, 8, 20};
         
        public int jumua = 12 * 60 + 45;
        

        public final java.util.Map<String, double[]> official = new java.util.HashMap<>();

        boolean arabic() { return "ar".equals(T.code(language)); }
    }

     
    static String cleanOfficial(String raw) {
        if (raw == null || raw.length() > 8000) return "";
        StringBuilder out = new StringBuilder();
        int n = 0;
        for (String part : raw.split(";")) {
            if (n >= 40) break;
            if (!part.matches("\\d{4}-\\d{2}-\\d{2}:\\d{1,12}(,\\d{1,12}){5}")) continue;
            if (out.length() > 0) out.append(';');
            out.append(part);
            n++;
        }
        return out.toString();
    }

    static void parseOfficial(String raw, java.util.Map<String, double[]> into) {
        for (String part : cleanOfficial(raw).split(";")) {
            int c = part.indexOf(':');
            if (c != 10) continue;
            String[] v = part.substring(c + 1).split(",");
            if (v.length != 6) continue;
            double[] t = new double[6];
            try { for (int i = 0; i < 6; i++) t[i] = Long.parseLong(v[i]) * 60_000.0; }
            catch (NumberFormatException e) { continue; }
            into.put(part.substring(0, c), t);
        }
    }

    static final String[] PRAYER_KEYS = {"fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"};

    static Settings settings(Context c) {
        JSONObject o = json(c, K_SETTINGS);
        Settings s = new Settings();
        if (o.has("latitude") && o.has("longitude")) {
            s.lat = o.optDouble("latitude", s.lat);
            s.lng = o.optDouble("longitude", s.lng);
            s.hasPlace = true;
        }
        s.language = o.optString("language", "ar");
        T.load(c); T.app(s.language);  
        s.placeName = o.optString("placeName", "");
        if (s.placeName.isEmpty() && !s.hasPlace) s.placeName = T.tr(s.arabic(), "الإمارات", "UAE");
        s.method = o.optString("method", "Dubai");
        s.madhab = o.optString("madhab", "shafi");
        s.highLat = o.optString("highLatitude", "auto");
        s.clock = o.optString("clock", "auto");
        s.digits = o.optString("digits", "latin");
        JSONObject adj = o.optJSONObject("adjustments");
        if (adj != null) for (int i = 0; i < 6; i++) s.adjust[i] = adj.optInt(PRAYER_KEYS[i], 0);
        s.authority = AuthorityTimes.read(o.optString("authorityProfile", ""));
        if (!o.optString("timeZone", "").isEmpty()) s.prayerZone = TimeZone.getTimeZone(o.optString("timeZone"));
        s.hijriAdjust = Math.max(-2, Math.min(2, o.optInt("hijriAdjust", 0)));
        JSONObject iq = o.optJSONObject("iqama");  
        if (iq != null) {
            s.iqOn = iq.optBoolean("on", true);
            for (int i = 0; i < 6; i++) if (i != 1) s.iqama[i] = Math.max(0, iq.optInt(PRAYER_KEYS[i], 0));
            JSONObject fixed = iq.optJSONObject("fixed");
            if (fixed != null) {
                for (int i = 0; i < 6; i++) {
                    String hm = fixed.optString(PRAYER_KEYS[i], "");
                    if (hm.matches("([01][0-9]|2[0-3]):[0-5][0-9]"))
                        s.fixedIqama[i] = Integer.parseInt(hm.substring(0, 2)) * 60 + Integer.parseInt(hm.substring(3));
                }
            }
            String j = fixed == null ? iq.optString("jumua", "") : fixed.optString("jumua", iq.optString("jumua", ""));
            s.jumua = j.matches("\\d\\d:\\d\\d") ? Integer.parseInt(j.substring(0, 2)) * 60 + Integer.parseInt(j.substring(3)) : -1;
        }
        parseOfficial(o.optString("official", ""), s.official);  
        return s;
    }

     
     
    static String dayKey(long ms) {
        Calendar k = Calendar.getInstance();
        k.setTimeInMillis(ms);
        return String.format(Locale.US, "%04d-%02d-%02d", k.get(Calendar.YEAR), k.get(Calendar.MONTH) + 1, k.get(Calendar.DAY_OF_MONTH));
    }

     
    static String adhkarKey(long ms) {
        Calendar k = Calendar.getInstance();
        k.setTimeInMillis(ms);
        return k.get(Calendar.YEAR) + "-" + (k.get(Calendar.MONTH) + 1) + "-" + k.get(Calendar.DAY_OF_MONTH);
    }

     
    static long dayNumber(long ms) {
        Calendar k = Calendar.getInstance();
        k.setTimeInMillis(ms);
        return FawzAdhan.epochDay(k.get(Calendar.YEAR), k.get(Calendar.MONTH) + 1, k.get(Calendar.DAY_OF_MONTH));
    }

    static long dayNumberOfKey(String key) {
        String[] p = key.split("-");
        if (p.length != 3) return Long.MIN_VALUE;
        try { return FawzAdhan.epochDay(Integer.parseInt(p[0]), Integer.parseInt(p[1]), Integer.parseInt(p[2])); }
        catch (NumberFormatException e) { return Long.MIN_VALUE; }
    }

     
    static int streak(java.util.Set<Long> days, long today) {
        long d = days.contains(today) ? today : today - 1;
        int n = 0;
        while (days.contains(d)) { n++; d--; }
        return n;
    }

     
    static final String[][] DEFAULT_TASBIH = {{"p0", "سبحان الله", "33"}, {"p1", "الحمد لله", "33"}, {"p2", "الله أكبر", "33"},
            {"p3", "لا إله إلا الله", "100"}, {"p4", "أستغفر الله", "100"}};

    static JSONObject tasbih(Context c) {
        JSONObject t = json(c, K_TASBIH);
        try {
            if (t.optJSONArray("items") == null || t.optJSONArray("items").length() == 0) {
                JSONArray items = new JSONArray();
                for (String[] d : DEFAULT_TASBIH) items.put(new JSONObject().put("id", d[0]).put("t", d[1]).put("target", Integer.parseInt(d[2])));
                t.put("items", items);
            }
            if (!t.has("sel")) t.put("sel", "p0");
            if (!t.has("cont")) t.put("cont", true);
            if (t.optJSONObject("cur") == null) t.put("cur", new JSONObject());
            if (t.optJSONObject("today") == null) t.put("today", new JSONObject());
            if (t.optJSONObject("pending") == null) t.put("pending", new JSONObject());
        } catch (Exception ignored) {}
        return t;
    }

    static JSONObject selected(JSONObject t) {
        JSONArray items = t.optJSONArray("items");
        String sel = t.optString("sel", "p0");
        JSONObject first = null;
        for (int i = 0; items != null && i < items.length(); i++) {
            JSONObject o = items.optJSONObject(i);
            if (o == null) continue;
            if (first == null) first = o;
            if (sel.equals(o.optString("id"))) return o;
        }
        return first != null ? first : new JSONObject();
    }

     
    static int[] count(JSONObject t, String id) {
        JSONArray a = t.optJSONObject("cur") == null ? null : t.optJSONObject("cur").optJSONArray(id);
        return new int[]{a == null ? 0 : a.optInt(0), a == null ? 0 : a.optInt(1)};
    }

    static int todayTotal(JSONObject t, long now) {
        if (!dayKey(now).equals(t.optString("todayKey"))) return 0;
        JSONObject d = t.optJSONObject("today");
        int n = 0;
        if (d != null) for (Iterator<String> it = d.keys(); it.hasNext(); ) n += d.optInt(it.next());
        return n;
    }

     
    static synchronized void tasbihTap(Context c) {
        try {
            JSONObject t = tasbih(c), item = selected(t);
            String id = item.optString("id", "p0");
            int target = Math.max(1, item.optInt("target", 33));
            boolean cont = t.optBoolean("cont", true);
            int[] cr = count(t, id);
            if (!cont && cr[0] >= target) return;
            cr[0]++;
            if (cr[0] >= target && cont) { cr[1]++; cr[0] = 0; }
            t.getJSONObject("cur").put(id, new JSONArray().put(cr[0]).put(cr[1]));
            long now = System.currentTimeMillis();
            String key = dayKey(now);
            if (!key.equals(t.optString("todayKey"))) { t.put("todayKey", key); t.put("today", new JSONObject()); }
            JSONObject today = t.getJSONObject("today");
            today.put(id, today.optInt(id) + 1);
            JSONObject pending = t.getJSONObject("pending");
            String dk = adhkarKey(now);
            JSONObject day = pending.optJSONObject(dk);
            if (day == null) { day = new JSONObject(); pending.put(dk, day); }
            day.put(id, day.optInt(id) + 1);
            put(c, K_TASBIH, t);
        } catch (Exception ignored) {}
    }

    static synchronized void tasbihNext(Context c) {
        try {
            JSONObject t = tasbih(c);
            JSONArray items = t.getJSONArray("items");
            String sel = t.optString("sel");
            int i = -1;
            for (int k = 0; k < items.length(); k++) if (sel.equals(items.getJSONObject(k).optString("id"))) i = k;
            String next = items.getJSONObject((i + 1) % items.length()).optString("id");
            t.put("sel", next);
            t.put("pendingSel", next);
            put(c, K_TASBIH, t);
        } catch (Exception ignored) {}
    }

     
    static void replayPending(JSONObject t) {
        try {
            String ps = t.optString("pendingSel", "");
            JSONArray items = t.getJSONArray("items");
            if (!ps.isEmpty()) for (int k = 0; k < items.length(); k++) if (ps.equals(items.getJSONObject(k).optString("id"))) t.put("sel", ps);
            JSONObject pending = t.getJSONObject("pending");
            boolean cont = t.optBoolean("cont", true);
            long now = System.currentTimeMillis();
            String todayAdhkar = adhkarKey(now);
            for (Iterator<String> days = pending.keys(); days.hasNext(); ) {
                String dk = days.next();
                JSONObject per = pending.getJSONObject(dk);
                for (Iterator<String> ids = per.keys(); ids.hasNext(); ) {
                    String id = ids.next();
                    int n = per.optInt(id), target = 0;
                    for (int k = 0; k < items.length(); k++) if (id.equals(items.getJSONObject(k).optString("id"))) target = Math.max(1, items.getJSONObject(k).optInt("target", 33));
                    if (target == 0) continue;
                    int[] cr = count(t, id);
                    for (int i = 0; i < n; i++) {
                        if (!cont && cr[0] >= target) break;
                        cr[0]++;
                        if (cr[0] >= target && cont) { cr[1]++; cr[0] = 0; }
                    }
                    t.getJSONObject("cur").put(id, new JSONArray().put(cr[0]).put(cr[1]));
                    if (dk.equals(todayAdhkar) && dayKey(now).equals(t.optString("todayKey"))) {
                        JSONObject today = t.getJSONObject("today");
                        today.put(id, today.optInt(id) + n);
                    }
                }
            }
        } catch (Exception ignored) {}
    }

    static TimeZone tz() { return TimeZone.getDefault(); }
     
    static android.icu.util.TimeZone icuTz() { return android.icu.util.TimeZone.getTimeZone(TimeZone.getDefault().getID()); }
}
