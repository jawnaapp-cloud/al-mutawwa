package app.jawna.fawz.auto;

import android.content.Context;
import android.content.SharedPreferences;

 
public final class CarPrefs {
    public static final String FILE = "fawz_car";
    public static final String[] KEYS = {"on", "greet", "dua", "resume", "prayers", "voice"};
    private final SharedPreferences p;
    public CarPrefs(Context c) { p = c.getSharedPreferences(FILE, Context.MODE_PRIVATE); }
    public boolean on() { return p.getBoolean("on", false); }
     
    public boolean has(String key) { return on() && p.getBoolean(key, true); }
    public String name() { return p.getString("name", "").trim(); }
    public SharedPreferences raw() { return p; }
}
