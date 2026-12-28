package app.jawna.fawz;

import android.Manifest;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;
import java.text.DateFormat;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Date;
import java.util.Locale;



public final class MosqueMode {
    static final String END_NOW = "app.jawna.fawz.MOSQUE_END_NOW";
    private static final String TICK = "app.jawna.fawz.MOSQUE_TICK", PREFS = "fawz.mosquemode.v1", CHANNEL = "fawz-mosque-mode";
    private static final int NOTICE = 864231;
    private static final long DAY = 86400000L;
    private MosqueMode() {}
    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }
    private static NotificationManager nm(Context c) { return (NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE); }
    private static AudioManager audio(Context c) { return (AudioManager)c.getSystemService(Context.AUDIO_SERVICE); }
    private static AlarmManager alarm(Context c) { return (AlarmManager)c.getSystemService(Context.ALARM_SERVICE); }
    static boolean access(Context c) { return nm(c) != null && nm(c).isNotificationPolicyAccessGranted(); }
    static boolean exact(Context c) { return alarm(c) != null && (Build.VERSION.SDK_INT < 31 || alarm(c).canScheduleExactAlarms()); }
    static boolean notifications(Context c) {
        return (Build.VERSION.SDK_INT < 33 || c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED)
            && nm(c) != null && nm(c).areNotificationsEnabled();
    }
    private static boolean scoped(Context c) { return Build.VERSION.SDK_INT >= 35 && c.getApplicationInfo().targetSdkVersion >= 35; }
    private static JSONArray windows(Context c) { try { return new JSONArray(prefs(c).getString("windows", "[]")); } catch (Exception e) { return new JSONArray(); } }
    private static JSONObject active(Context c) { try { return new JSONObject(prefs(c).getString("active", "")); } catch (Exception e) { return null; } }
    private static void keep(Context c, JSONObject a) { prefs(c).edit().putString("active", a.toString()).commit(); }
    private static void put(JSONObject o, String k, Object v) { try { o.put(k, v); } catch (Exception ignored) {} }

    static synchronized int replace(Context c, JSONArray incoming, String level, String lang) throws Exception {
        if (incoming.length() > 100) throw new IllegalArgumentException("Too many Mosque mode windows");
        if (incoming.length() > 0 && !access(c)) throw new SecurityException("DND_ACCESS");
        if (incoming.length() > 0 && !exact(c)) throw new SecurityException("EXACT_ALARMS");
        if (incoming.length() > 0 && !notifications(c)) throw new SecurityException("NOTIFICATIONS_DISABLED");
        long now = System.currentTimeMillis(); ArrayList<JSONObject> sorted = new ArrayList<>();
        for (int i=0; i<incoming.length(); i++) {
            JSONObject w = incoming.getJSONObject(i); String id = w.optString("id"), prayer = w.optString("prayer");
            long start = w.optLong("start"), end = w.optLong("end");
            if (!id.matches("[a-z0-9-]{1,100}") || !prayer.matches("fajr|dhuhr|asr|maghrib|isha|jumuah")
                || start <= 0 || end <= start || end-start > 90*60000L || end > now+8*DAY) throw new IllegalArgumentException("Invalid Mosque mode window");
            if (end <= now) continue;
            JSONObject clean = new JSONObject(); clean.put("id",id); clean.put("prayer",prayer);clean.put("start",start);clean.put("end",end);sorted.add(clean);
        }
        sorted.sort(Comparator.comparingLong(w -> w.optLong("start")));
        JSONArray clean = new JSONArray(); for (JSONObject w:sorted) clean.put(w);
        JSONArray previous = windows(c);
        if (!prefs(c).edit().putString("windows",clean.toString()).putString("level", "total".equals(level)?"total":"priority")
            .putString("lang","en".equals(lang)?"en":"ar").commit()) throw new IllegalStateException("Could not save Mosque mode windows");
        cancelAlarms(c, previous);
        refresh(c); return clean.length();
    }
    private static PendingIntent pi(Context c, JSONObject w, String edge) {
        String id = w.optString("id"); Intent i = new Intent(c, MosqueModeReceiver.class).setAction(TICK)
            .setData(Uri.parse("fawz-mosque://"+edge+"/"+id));
        return PendingIntent.getBroadcast(c, (edge+id).hashCode(), i, PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
    }
    private static void cancelAlarms(Context c, JSONArray list) {
        AlarmManager am=alarm(c); if(am==null)return;
        for(int i=0;i<list.length();i++){JSONObject w=list.optJSONObject(i);if(w==null)continue;for(String edge:new String[]{"start","end","backup"})am.cancel(pi(c,w,edge));}
    }
     
     
    private static boolean arm(Context c, JSONArray list) {
        if(!exact(c))return false;AlarmManager am=alarm(c);long now=System.currentTimeMillis();
        try {
            for(int i=0;i<list.length();i++){JSONObject w=list.optJSONObject(i);if(w==null||w.optLong("end")<=now)continue;
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,w.optLong("end"),pi(c,w,"end"));
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,w.optLong("end")+60000,pi(c,w,"backup"));
                if(w.optLong("start")>now)am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,w.optLong("start"),pi(c,w,"start"));
            } return true;
        } catch(RuntimeException e){return false;}
    }
    private static JSONObject current(Context c, long now) {
        JSONArray list=windows(c);JSONObject found=null;long skip=prefs(c).getLong("skipUntil",0);
        for(int i=0;i<list.length();i++){JSONObject w=list.optJSONObject(i);if(w==null||w.optLong("start")>now||w.optLong("end")<=now||w.optLong("start")<skip)continue;
            if(found==null){try{found=new JSONObject(w.toString());}catch(Exception ignored){}}else put(found,"end",Math.max(found.optLong("end"),w.optLong("end")));
        }return found;
    }
    static synchronized void refresh(Context c) {
        if(c==null)return;JSONArray list=windows(c);boolean armed=arm(c,list);long now=System.currentTimeMillis();
        JSONObject w=current(c,now),a=active(c);
        if(w==null||!armed||!access(c)||!notifications(c)){restore(c,a);return;}
        if(a!=null&&a.optLong("end")<=now&&w.optLong("start")>a.optLong("end")){restore(c,a);a=active(c);if(a!=null)return;}
        if(a==null){
            int before=nm(c).getCurrentInterruptionFilter(),target="total".equals(prefs(c).getString("level","priority"))?NotificationManager.INTERRUPTION_FILTER_NONE:NotificationManager.INTERRUPTION_FILTER_PRIORITY;
            if(!scoped(c)&&(before==NotificationManager.INTERRUPTION_FILTER_NONE||before==NotificationManager.INTERRUPTION_FILTER_ALARMS))target=before;
            a=new JSONObject();put(a,"savedFilter",before);put(a,"savedRinger",audio(c).getRingerMode());put(a,"setFilter",target);put(a,"scoped",scoped(c));put(a,"window",w);put(a,"end",w.optLong("end"));
             
            if(!prefs(c).edit().putString("active",a.toString()).commit())return;
            try { nm(c).setInterruptionFilter(target);put(a,"setRinger",audio(c).getRingerMode());keep(c,a); }
            catch(RuntimeException e){restore(c,a);return;}
        }else{
            put(a,"end",w.optLong("end"));put(a,"window",w);keep(c,a);
            if(!a.optBoolean("scoped")&&nm(c).getCurrentInterruptionFilter()!=a.optInt("setFilter")){put(a,"overridden",true);keep(c,a);}
        }
        show(c,a);
    }
    static synchronized void noticeUserChange(Context c) {
        JSONObject a=active(c);if(a==null)return;
        if(!a.optBoolean("scoped")&&nm(c).getCurrentInterruptionFilter()!=a.optInt("setFilter")){put(a,"overridden",true);keep(c,a);}
    }
    private static void restore(Context c, JSONObject a) {
        if(a==null){if(nm(c)!=null)nm(c).cancel(NOTICE);return;}
        try {
            if(access(c)){
                if(a.optBoolean("scoped")){
                     
                    nm(c).setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_ALL);
                }else if(!a.optBoolean("overridden")&&nm(c).getCurrentInterruptionFilter()==a.optInt("setFilter")){
                    int ringer=audio(c).getRingerMode();nm(c).setInterruptionFilter(a.optInt("savedFilter",NotificationManager.INTERRUPTION_FILTER_ALL));
                    if(ringer==a.optInt("setRinger",-1)&&ringer!=a.optInt("savedRinger"))audio(c).setRingerMode(a.optInt("savedRinger"));
                }
            }else { return; }  
            prefs(c).edit().remove("active").commit();nm(c).cancel(NOTICE);
        }catch(RuntimeException ignored){   }
    }
    static synchronized void endNow(Context c) {
        long until=System.currentTimeMillis();JSONArray list=windows(c);
        for(int i=0;i<list.length();i++){JSONObject w=list.optJSONObject(i);if(w!=null&&w.optLong("start")<=until&&w.optLong("end")>until)until=Math.max(until,w.optLong("end"));}
        prefs(c).edit().putLong("skipUntil",until).commit();restore(c,active(c));
    }
    static synchronized void cancelAll(Context c) {
        cancelAlarms(c,windows(c));prefs(c).edit().putString("windows","[]").putLong("skipUntil",0).commit();restore(c,active(c));
    }
    static synchronized JSONObject status(Context c) {
        JSONObject out=new JSONObject(),a=active(c),next=null;JSONArray list=windows(c);long now=System.currentTimeMillis();
        for(int i=0;i<list.length();i++){JSONObject w=list.optJSONObject(i);if(w!=null&&w.optLong("start")>now&&(next==null||w.optLong("start")<next.optLong("start")))next=w;}
        put(out,"active",a==null?JSONObject.NULL:a.optJSONObject("window"));put(out,"next",next==null?JSONObject.NULL:next);put(out,"overridden",a!=null&&a.optBoolean("overridden"));return out;
    }
    private static void show(Context c, JSONObject a) {
        try {
            boolean en="en".equals(prefs(c).getString("lang","ar"));Locale locale=en?Locale.US:Locale.forLanguageTag("ar-u-nu-arab");
            String time=DateFormat.getTimeInstance(DateFormat.SHORT,locale).format(new Date(a.optLong("end")));
            if(!en)for(int i=0;i<10;i++)time=time.replace((char)('0'+i),"٠١٢٣٤٥٦٧٨٩".charAt(i));
            String end=en?"End now":"إنهاء الآن",title=(en?"Mosque mode until ":"وضع المسجد حتى ")+time+" · "+end;
            NotificationManager manager=nm(c);
            if(Build.VERSION.SDK_INT>=26){NotificationChannel ch=new NotificationChannel(CHANNEL,en?"Mosque mode":"وضع المسجد",NotificationManager.IMPORTANCE_LOW);ch.setSound(null,null);ch.enableVibration(false);manager.createNotificationChannel(ch);}
            PendingIntent stop=PendingIntent.getBroadcast(c,NOTICE,new Intent(c,MosqueModeReceiver.class).setAction(END_NOW),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
            PendingIntent open=PendingIntent.getActivity(c,NOTICE,new Intent(c,MainActivity.class).putExtra("mosqueMode",true),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
            Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(c,CHANNEL):new Notification.Builder(c);
            b.setSmallIcon(R.drawable.ic_stat_fawz).setContentTitle(title).setContentText(en?"Tap End now to restore your previous sound setting.":"اضغط إنهاء الآن لاستعادة إعداد الصوت السابق.")
                .setContentIntent(open).setOngoing(true).setOnlyAlertOnce(true).setCategory(Notification.CATEGORY_STATUS).addAction(new Notification.Action.Builder(null,end,stop).build());
            manager.notify(NOTICE,b.build());
        }catch(RuntimeException ignored){}
    }
}
