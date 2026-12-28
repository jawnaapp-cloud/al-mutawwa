package app.jawna.fawz.widget;

import android.content.Context;
import org.json.JSONObject;

 
public final class DreamData {
    public final boolean arabic;
    private final Context context;
    private final Look look;
    public DreamData(Context c) { context = c; look = new Look(c, new JSONObject()); arabic = look.arabic; }
    public long previous, next;
    public String prayer = "";
    public void update(long now) {
        previous = 0; next = 0;
        for (int day = -1; day <= 1; day++) {
            double[] times = Prayer.dayOf(look.settings, now, day);
            if (times == null) continue;
            for (int i = 0; i < 6; i++) {
                if (i == 1) continue;
                long at = (long) times[i];
                if (at <= now) previous = Math.max(previous, at);
                else if (next == 0 || at < next) { next = at; prayer = Prayer.name(i, arabic); }
            }
        }
    }
     
    public long[] today(long now) {
        double[] day = Prayer.dayOf(look.settings, now, 0);
        long[] result = new long[5]; int[] indices = {0, 2, 3, 4, 5};
        if (day != null) for (int i = 0; i < 5; i++) result[i] = (long)day[indices[i]];
        return result;
    }
     
    public String date(long now) {
        String hijri = Prayer.hijriLine(look, now);
        if (!arabic) hijri = hijri.replace("Jumada al-Awwal", "Jumada al-Ula");
        return hijri + "\n" + Prayer.gregorian(look, now);
    }
    public String line(long now, int step) {
        if (step % 2 == 0) {
            JSONObject a = Content.ayah(context, now);
            if (a != null) return a.optString("ar");
        }
        Object[] d = Content.dhikr(context, Content.setKey("auto", now), now, step / 2);
        if (d == null || !(d[0] instanceof JSONObject)) return "";
        JSONObject item = (JSONObject) d[0];
        return !arabic && !item.optString("en").isEmpty() ? item.optString("en") : LocalData.display(context, "dhikr", item.optString("t"));
    }
}
