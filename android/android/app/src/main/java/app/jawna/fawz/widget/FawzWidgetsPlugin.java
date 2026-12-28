package app.jawna.fawz.widget;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.util.Base64;
import android.webkit.WebView;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.util.Iterator;
import org.json.JSONArray;
import org.json.JSONObject;



@CapacitorPlugin(name = "FawzIslam")
public class FawzWidgetsPlugin extends Plugin {

    private static final String[] METHODS = {"Dubai", "UmmAlQura", "MuslimWorldLeague", "Egyptian", "Karachi", "Kuwait", "Qatar",
            "Singapore", "Turkey", "NorthAmerica", "MoonsightingCommittee", "Tehran"};
    private static final String[] HIGH_LAT = {"auto", "middleofthenight", "seventhofthenight", "twilightangle"};

    private static boolean in(String v, String... list) {
        for (String x : list) if (x.equals(v)) return true;
        return false;
    }

    @Override
    public void load() {
        Intent i = getActivity() == null ? null : getActivity().getIntent();
        openFromIntent(i);
        Tools.publishAppShortcuts(getContext());  
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        openFromIntent(intent);
    }

    private void openFromIntent(Intent intent) {
        if (intent == null || !Render.ACTION_OPEN.equals(intent.getAction())) return;
        String path = intent.getStringExtra(Render.EXTRA_PATH);
        intent.removeExtra(Render.EXTRA_PATH);
        if (path == null) return;
        boolean widgetPath = false;
        for (String k : KindPrefs.KINDS) if (ExtraRender.edit(k).equals(path) || ExtraRender.full(k).equals(path)) widgetPath = true;
        java.util.regex.Matcher selected = java.util.regex.Pattern.compile("^/islam/widgets/\\?kind=(clock|dhikr)&full=1&ci=([0-9]{1,4})&zi=([0-9]{1,4})$").matcher(path);
        if (selected.matches() && ExtraRender.dhikrIdentity(getContext(), Integer.parseInt(selected.group(2)), Integer.parseInt(selected.group(3)))) widgetPath = true;
        if (!widgetPath && !path.matches("^/islam/[a-z]+/(#[\\w:-]+)?$")) return;
        path = Tools.resolve(getContext(), path);  
        WebView web = bridge == null ? null : bridge.getWebView();
        if (web == null) return;
        String js = "(function(p){var h=location.pathname+location.search+location.hash;if(h!==p&&location.pathname+'/'!==p)location.href=p})(" + JSONObject.quote(path) + ")";
         
        web.post(() -> web.evaluateJavascript(js, null));
        web.postDelayed(() -> web.evaluateJavascript(js, null), 1500);
    }

     
    @PluginMethod
    public void setPrayerSettings(PluginCall call) {
        Context c = getContext();
        JSONObject s = WData.json(c, WData.K_SETTINGS);
        String before = s.toString();
        try {
            Double lat = call.getDouble("latitude"), lng = call.getDouble("longitude");
            if (lat != null && lng != null) {
                if (lat < -90 || lat > 90 || lng < -180 || lng > 180) { call.reject("Invalid location.", "INVALID_REQUEST"); return; }
                s.put("latitude", lat).put("longitude", lng);
            }
            String place = call.getString("placeName");
            if (place != null) s.put("placeName", place.trim().length() > 80 ? place.trim().substring(0, 80) : place.trim());
            String method = call.getString("method");
            if ("UAE".equals(method)) method = "Dubai";  
            if (method != null) {
                if (!in(method, METHODS)) { call.reject("Invalid method.", "INVALID_REQUEST"); return; }
                s.put("method", method);
            }
            String madhab = call.getString("madhab");
            if (madhab != null) s.put("madhab", "hanafi".equals(madhab) ? "hanafi" : "shafi");
            String hl = call.getString("highLatitude");
            if (hl != null) s.put("highLatitude", in(hl.toLowerCase(), HIGH_LAT) ? hl.toLowerCase() : "auto");
            String clock = call.getString("clock");
            if (clock != null) s.put("clock", in(clock, "12", "24") ? clock : "auto");
            String lang = call.getString("language");
            if (lang != null) s.put("language", lang.matches("[a-z]{2,3}") ? lang : "en");  
            String digits = call.getString("digits");
            if (digits != null) s.put("digits", "arabic".equals(digits) ? "arabic" : "latin");
            String authority = call.getString("authorityProfile");
            if (authority != null && (authority.isEmpty() || AuthorityTimes.read(authority) != null)) s.put("authorityProfile", authority);
            String zone = call.getString("timeZone");
            if (zone != null && (zone.isEmpty() || java.util.Arrays.asList(java.util.TimeZone.getAvailableIDs()).contains(zone))) s.put("timeZone", zone);
            Integer hijri = call.getInt("hijriAdjust");
            if (hijri != null) s.put("hijriAdjust", Math.max(-2, Math.min(2, hijri)));
            JSObject adj = call.getObject("adjustments");
            if (adj != null) {
                JSONObject clean = new JSONObject();
                for (String k : WData.PRAYER_KEYS) clean.put(k, Math.max(-60, Math.min(60, adj.optInt(k, 0))));
                s.put("adjustments", clean);
            }
            JSObject iq = call.getObject("iqama");  
            if (iq != null) {
                JSONObject q = new JSONObject();
                q.put("on", iq.optBoolean("on", true));
                for (String k : new String[]{"fajr", "dhuhr", "asr", "maghrib", "isha"}) q.put(k, Math.max(0, Math.min(90, iq.optInt(k, 0))));
                String j = iq.optString("jumua", "");
                q.put("jumua", j.matches("([01]\\d|2[0-3]):[0-5]\\d") ? j : "");
                JSONObject fixed = iq.optJSONObject("fixed");
                if (fixed != null) {
                    JSONObject clocks = new JSONObject();
                    for (String key : new String[]{"fajr", "dhuhr", "asr", "maghrib", "isha", "jumua"}) {
                        String fixedClock = fixed.optString(key, "");
                        if (fixedClock.matches("([01][0-9]|2[0-3]):[0-5][0-9]")) clocks.put(key, fixedClock);
                    }
                    q.put("fixed", clocks);
                }
                s.put("iqama", q);
            }
            String off = call.getString("official");  
            if (off != null) {
                String clean = WData.cleanOfficial(off);
                if (clean.isEmpty()) s.remove("official"); else s.put("official", clean);
            }
        } catch (Exception e) {
            call.reject("Invalid settings.", "INVALID_REQUEST");
            return;
        }
        boolean changed = !before.equals(s.toString());
        if (changed) {
            WData.put(c, WData.K_SETTINGS, s);
            Widgets.updateAll(c);
            Tools.publishAppShortcuts(c);  
        }
        JSObject r = new JSObject();
        r.put("changed", changed);
        call.resolve(r);
    }

    @PluginMethod
    public void getPrayerSettings(PluginCall call) {
        try { call.resolve(JSObject.fromJSONObject(WData.json(getContext(), WData.K_SETTINGS))); }
        catch (Exception e) { call.resolve(new JSObject()); }
    }

     
    @PluginMethod
    public void setWidgetData(PluginCall call) {
        Context c = getContext();
        boolean changed = false;
        try {
            JSObject p = call.getObject("prefs");
            if (p != null) {
                JSONObject prefs = WData.json(c, WData.K_PREFS);
                String before = prefs.toString();
                String v;
                if (in(v = p.optString("theme"), Look.THEMES)) prefs.put("theme", v);
                if (in(v = p.optString("image"), Look.IMAGES)) prefs.put("image", v);
                if (in(v = p.optString("accent"), Look.ACCENTS)) prefs.put("accent", v);
                if (in(v = p.optString("digits"), "latin", "arabic")) prefs.put("digits", v);
                 
                if (p.has("kinds")) { try { prefs.put("kinds", KindPrefs.sanitize(p.getJSONObject("kinds"))); } catch (Exception ignored) {} }
                if (!before.equals(prefs.toString())) { WData.put(c, WData.K_PREFS, prefs); changed = true; }
            }
             
            JSObject local = call.getObject("local");
            if (local != null) {
                JSONObject clean = LocalData.sanitize(c, local);
                if (!clean.toString().equals(WData.json(c, WData.K_LOCAL).toString())) {
                    WData.put(c, WData.K_LOCAL, clean); changed = true;
                }
            }
            JSONObject progress = WData.json(c, WData.K_PROGRESS);
            String pb = progress.toString();
            JSObject q = call.getObject("quran");
            if (q != null) {
                int s = q.optInt("s"), a = q.optInt("a");
                if (s >= 1 && s <= 114 && a >= 1 && a <= 286) progress.put("quranSurah", s).put("quranAyah", a);
                if (q.has("at")) progress.put("quranAt", q.optDouble("at"));
            }
            JSObject st = call.getObject("streak");
            if (st != null) {
                JSONArray days = st.optJSONArray("days");
                if (days != null) {
                    JSONArray clean = new JSONArray();
                    for (int i = Math.max(0, days.length() - 400); i < days.length(); i++) {
                        String k = days.optString(i);
                        if (WData.dayNumberOfKey(k) != Long.MIN_VALUE) clean.put(k);
                    }
                    progress.put("streakDays", clean);
                }
                if (st.has("best")) progress.put("streakBest", Math.max(0, Math.min(100000, st.optInt("best"))));
            }
            JSObject h = call.getObject("hifz");
            if (h != null) {
                JSONArray days = h.optJSONArray("days");
                if (days != null) {
                    JSONArray clean = new JSONArray();
                    for (int i = Math.max(0, days.length() - 400); i < days.length(); i++) clean.put(days.optLong(i));
                    progress.put("hifzDays", clean);
                }
                if (h.has("ayahs")) progress.put("hifzAyahs", Math.max(0, Math.min(6236, h.optInt("ayahs"))));
                if (h.has("pages")) progress.put("hifzPages", Math.max(0, Math.min(604, h.optInt("pages"))));
            }
            if (!pb.equals(progress.toString())) { WData.put(c, WData.K_PROGRESS, progress); changed = true; }
            JSObject t = call.getObject("tasbih");
            if (t != null) changed |= setTasbih(c, t);
        } catch (Exception e) {
            call.reject("Invalid data.", "INVALID_REQUEST");
            return;
        }
        if (changed) Widgets.updateAll(c);
        JSObject r = new JSObject();
        r.put("changed", changed);
        call.resolve(r);
    }

    private static synchronized boolean setTasbih(Context c, JSObject t) throws Exception {
        JSONObject state = WData.tasbih(c);
        String before = state.toString();
        JSONArray items = t.optJSONArray("items");
        if (items != null) {
            JSONArray clean = new JSONArray();
            for (int i = 0; i < Math.min(50, items.length()); i++) {
                JSONObject o = items.optJSONObject(i);
                if (o == null) continue;
                String id = o.optString("id").trim(), text = o.optString("t").trim();
                if (id.isEmpty() || text.isEmpty()) continue;
                clean.put(new JSONObject().put("id", id.length() > 40 ? id.substring(0, 40) : id)
                        .put("t", text.length() > 200 ? text.substring(0, 200) : text)
                        .put("target", Math.max(1, Math.min(100000, o.optInt("target", 33)))));
            }
            if (clean.length() > 0) state.put("items", clean);
        }
        if (t.has("sel")) state.put("sel", t.optString("sel"));
        if (t.has("cont")) state.put("cont", t.optBoolean("cont", true));
        JSONObject cur = t.optJSONObject("cur");
        if (cur != null) {
            JSONObject clean = new JSONObject();
            for (Iterator<String> it = cur.keys(); it.hasNext(); ) {
                String id = it.next();
                JSONObject o = cur.optJSONObject(id);
                if (o != null) clean.put(id, new JSONArray().put(Math.max(0, o.optInt("c"))).put(Math.max(0, o.optInt("r"))));
            }
            state.put("cur", clean);
        }
        JSONObject today = t.optJSONObject("today");
        if (today != null) {
            JSONObject clean = new JSONObject();
            for (Iterator<String> it = today.keys(); it.hasNext(); ) {
                String id = it.next();
                clean.put(id, Math.max(0, today.optInt(id)));
            }
            state.put("today", clean);
            state.put("todayKey", WData.dayKey(System.currentTimeMillis()));
        }
        WData.replayPending(state);
        if (before.equals(state.toString())) return false;
        WData.put(c, WData.K_TASBIH, state);
        return true;
    }

    @PluginMethod
    public void takeTasbihTaps(PluginCall call) {
        JSObject r = new JSObject();
        synchronized (FawzWidgetsPlugin.class) {
            Context c = getContext();
            JSONObject t = WData.tasbih(c);
            try {
                r.put("taps", JSObject.fromJSONObject(t.optJSONObject("pending") == null ? new JSONObject() : t.optJSONObject("pending")));
                String ps = t.optString("pendingSel", "");
                if (!ps.isEmpty()) r.put("sel", ps);
                if ((t.optJSONObject("pending") != null && t.optJSONObject("pending").length() > 0) || !ps.isEmpty()) {
                    t.put("pending", new JSONObject());
                    t.remove("pendingSel");
                    WData.put(c, WData.K_TASBIH, t);
                }
            } catch (Exception e) {
                r.put("taps", new JSObject());
            }
        }
        call.resolve(r);
    }

    @PluginMethod
    public void setWidgetPhoto(PluginCall call) {
        Context c = getContext();
        File f = WData.photo(c);
        if (call.getBoolean("clear", false)) {
             
            f.delete();
        } else {
            String raw = call.getString("jpeg", "");
            raw = raw.replace("data:image/jpeg;base64,", "");
            byte[] data;
            try { data = raw.length() < 4_000_000 ? Base64.decode(raw, Base64.DEFAULT) : null; } catch (Exception e) { data = null; }
            if (data == null || data.length < 100 || (data[0] & 0xFF) != 0xFF || (data[1] & 0xFF) != 0xD8) { call.reject("Invalid photo.", "INVALID_REQUEST"); return; }
            File tmp = new File(f.getPath() + ".tmp");
            try (FileOutputStream out = new FileOutputStream(tmp)) { out.write(data); }
            catch (Exception e) { call.reject("Could not save.", "UNAVAILABLE"); return; }
            if (!tmp.renameTo(f)) { call.reject("Could not save.", "UNAVAILABLE"); return; }
        }
        try {
            JSONObject prefs = WData.json(c, WData.K_PREFS);
            prefs.put("photoVersion", prefs.optInt("photoVersion") + 1);
            WData.put(c, WData.K_PREFS, prefs);
        } catch (Exception ignored) {}
        Widgets.updateAll(c);
        JSObject r = new JSObject();
        r.put("saved", true);
        call.resolve(r);
    }

     
    @PluginMethod
    public void setWidgetStrings(PluginCall call) {
        String lang = call.getString("lang");
        if (lang == null || !lang.matches("[a-z]{2,3}")) { call.reject("Invalid language.", "INVALID_REQUEST"); return; }
        JSObject in = call.getObject("strings");
        org.json.JSONObject clean = new org.json.JSONObject();
        int n = 0;
        try {
            if (in != null) for (java.util.Iterator<String> it = in.keys(); it.hasNext() && n < 3000; ) {
                String k = it.next(); Object v = in.opt(k);
                if (!(v instanceof String) || ((String) v).isEmpty() || k.length() > 400 || ((String) v).length() > 400) continue;
                clean.put(k, v); n++;
            }
        } catch (Exception ignored) {}
        Context c = getContext();
        if (T.save(c, lang, Boolean.TRUE.equals(call.getBoolean("rtl", false)), clean)) {
            Widgets.updateAll(c);
            Tools.publishAppShortcuts(c);
        }
        JSObject r = new JSObject();
        r.put("count", n);
        call.resolve(r);
    }

    @PluginMethod
    public void reloadWidgets(PluginCall call) {
        Widgets.updateAll(getContext());
        call.resolve();
    }

    

    @PluginMethod
    public void setLockNotice(PluginCall call) {
        Context c = getContext();
        LockNotice.set(c, Boolean.TRUE.equals(call.getBoolean("on", false)));
        LockNotice.refresh(c);
        Widgets.schedule(c);
        getLockNotice(call);
    }

    @PluginMethod
    public void getLockNotice(PluginCall call) {
        Context c = getContext();
        JSObject r = new JSObject();
        r.put("supported", true);
        r.put("on", LockNotice.on(c));
        r.put("allowed", LockNotice.allowed(c));
        call.resolve(r);
    }

    @PluginMethod
    public void getInstalledWidgets(PluginCall call) {
        Context c = getContext();
        JSArray list = new JSArray();
        for (Class<?> cls : Widgets.ALL) {
            for (int id : Widgets.ids(c, cls)) {
                JSObject o = new JSObject();
                o.put("kind", Widgets.kindOf(cls));
                o.put("id", id);
                list.put(o);
            }
        }
        JSObject r = new JSObject();
        r.put("widgets", list);
        r.put("platform", "android");
        JSArray supported = new JSArray();
        for (String kind : KindPrefs.KINDS) supported.put(kind);
        r.put("supportedKinds", supported);
        r.put("canPin", Build.VERSION.SDK_INT >= 26 && AppWidgetManager.getInstance(c).isRequestPinAppWidgetSupported());
        call.resolve(r);
    }

     
    @PluginMethod
    public void pinWidget(PluginCall call) {
        Context c = getContext();
        String kind = call.getString("kind", "next");
        if (Build.VERSION.SDK_INT < 26) { call.reject("Not supported.", "UNAVAILABLE"); return; }
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (!m.isRequestPinAppWidgetSupported()) { call.reject("Not supported.", "UNAVAILABLE"); return; }
        boolean known = "shortcuts".equals(kind);
        for (String k : KindPrefs.KINDS) if (k.equals(kind)) known = true;
        if (!known) { call.reject("Unknown widget kind.", "INVALID_REQUEST"); return; }
        boolean ok = m.requestPinAppWidget(new ComponentName(c, Widgets.classOf(kind)), null, null);
        JSObject r = new JSObject();
        r.put("requested", ok);
        call.resolve(r);
    }
}
