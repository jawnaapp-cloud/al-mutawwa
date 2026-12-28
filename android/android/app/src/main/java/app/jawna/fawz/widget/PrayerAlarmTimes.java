package app.jawna.fawz.widget;

import android.content.Context;
import java.util.Arrays;
import java.util.Calendar;
import org.json.JSONArray;
import org.json.JSONObject;

 
public final class PrayerAlarmTimes {
    private PrayerAlarmTimes() {}

    public static long next(Context context, JSONObject alarm, long after) {
        if (!alarm.optBoolean("enabled") || !alarm.optBoolean("nativePrayerRepeat")) return 0;
        String key = alarm.optString("prayer");
        int index = Arrays.asList(WData.PRAYER_KEYS).indexOf(key);
        boolean midpoint = "midnight".equals(key), third = "lastthird".equals(key);
        if (index < 0 && !midpoint && !third) return 0;
        JSONArray days = alarm.optJSONArray("days");
        if (days == null || days.length() == 0) return 0;
        WData.Settings settings = WData.settings(context);
        Calendar civil = Calendar.getInstance(settings.zoneAt(after));
        civil.setTimeInMillis(after);
        civil.set(Calendar.HOUR_OF_DAY,12);
        civil.add(Calendar.DATE,-1);
        int offset = Math.max(-300, Math.min(300,alarm.optInt("offset",0)));
        for(int i=-1;i<=8;i++,civil.add(Calendar.DATE,1)){
            double[] times=day(settings,civil);
            if(times==null)continue;
            long at;
            if(index>=0)at=(long)times[index];
            else{
                Calendar next=(Calendar)civil.clone();next.add(Calendar.DATE,1);
                double[] tomorrow=day(settings,next);
                if(tomorrow==null || tomorrow[0]<=times[4])continue;
                long night=(long)(tomorrow[0]-times[4]);
                at=midpoint?(long)times[4]+Math.round(night/2d):(long)tomorrow[0]-Math.round(night/3d);
            }
            at=(at+offset*60000L)/60000L*60000L;
            if(at<=after || skipped(alarm,at))continue;
            Calendar occurrence=Calendar.getInstance(settings.zoneAt(at));occurrence.setTimeInMillis(at);
            int weekday=occurrence.get(Calendar.DAY_OF_WEEK)-1;
            for(int k=0;k<days.length();k++)if(days.optInt(k,-1)==weekday)return at;
        }
        return 0;
    }

    public static boolean skipped(JSONObject alarm, long at) {
        JSONArray dates = alarm.optJSONArray("skipDates");
        if (dates == null || dates.length() == 0) return false;
         
        Calendar date = Calendar.getInstance();
        date.setTimeInMillis(at);
        String day = String.format(java.util.Locale.ROOT, "%04d-%02d-%02d",
                date.get(Calendar.YEAR), date.get(Calendar.MONTH) + 1, date.get(Calendar.DATE));
        for (int i = 0; i < dates.length(); i++) if (day.equals(dates.optString(i))) return true;
        return false;
    }

    private static double[] day(WData.Settings settings, Calendar day) {
        return Prayer.day(settings,day.get(Calendar.YEAR),day.get(Calendar.MONTH)+1,day.get(Calendar.DATE));
    }
}
