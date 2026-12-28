package app.jawna.fawz.widget;

import java.util.Calendar;
import java.util.Locale;
import java.util.SimpleTimeZone;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONObject;

 
final class AuthorityTimes {
    private final JSONObject profile;
    private final JSONObject uae;
    private final double[] params = new double[13];
    private final double latitude, longitude;
    private final TimeZone timeZone;
    private static boolean modelLoaded;

    private AuthorityTimes(JSONObject model) throws Exception {
        profile = model;
        if (model.getInt("v") != 1) throw new IllegalArgumentException();
        timeZone = TimeZone.getTimeZone(model.getString("zone"));
        model.getJSONObject("offsets"); model.getJSONObject("years");
        latitude = model.getDouble("lat"); longitude = model.getDouble("lon");
        JSONArray p = model.getJSONArray("params");
        uae = model.optJSONObject("uae");
        if (uae == null) {
            if (p.length() != 13) throw new IllegalArgumentException();
            for (int i=0; i<13; i++) params[i]=p.getDouble(i);
        }
    }

    static AuthorityTimes read(String raw) {
        if (raw == null || raw.isEmpty() || raw.length()>240000) return null;
        try { return new AuthorityTimes(new JSONObject(raw)); } catch (Exception e) { return null; }
    }

    private int offset(Calendar date) {
        JSONArray changes=profile.optJSONObject("offsets").optJSONArray(String.valueOf(date.get(Calendar.YEAR)));
        int value = timeZone.getOffset(date.getTimeInMillis());
        if (changes != null) for(int i=0;i<changes.length();i++){
            JSONArray row=changes.optJSONArray(i);
            if(row != null && row.optInt(0, 367)<=date.get(Calendar.DAY_OF_YEAR)-1) value=(int)Math.round(row.optDouble(1)*3600000);
        }
        return value;
    }

    TimeZone zoneAt(long instant) {
        Calendar day=Calendar.getInstance(TimeZone.getTimeZone("UTC"), Locale.US);
        day.setTimeInMillis(instant);
        day.set(Calendar.HOUR_OF_DAY,12);
        return new SimpleTimeZone(offset(day),timeZone.getID());
    }

    private static boolean covers(JSONArray ranges, String date) {
        if(ranges==null)return false;
        for(int i=0;i<ranges.length();i++){
            JSONArray row=ranges.optJSONArray(i);
            if(row!=null && date.compareTo(row.optString(0))>=0 && date.compareTo(row.optString(1))<=0) return true;
        }
        return false;
    }

    private static synchronized boolean loadModel() {
        if(!modelLoaded) try { System.loadLibrary("fawzprayer"); modelLoaded=true; } catch(UnsatisfiedLinkError error){return false;}
        return true;
    }

    double[] day(int yearNumber, int month, int dayNumber, int[] adjust) {
        Calendar date=Calendar.getInstance(TimeZone.getTimeZone("UTC"), Locale.US);
        date.clear(); date.set(yearNumber,month-1,dayNumber,12,0,0);
        if(uae==null && !loadModel())return null;
        int offset=offset(date); String stamp=String.format(Locale.US,"%04d-%02d-%02d",yearNumber,month,dayNumber),year=String.valueOf(date.get(Calendar.YEAR));
        if(uae!=null) {
            int first=uae.optInt("first"),last=uae.optInt("last"),mode=uae.optInt("mode");
            if(last<=first)return null;
            int yearKey=mode==3?first:mode==2?first+Math.floorMod(yearNumber-first,last-first):Math.min(yearNumber,last-1);
            String b64=uae.optJSONObject("schedules").optString(String.valueOf(yearKey),"");
            if(b64.length()!=5952)return null;
            byte[] table=android.util.Base64.decode(b64,android.util.Base64.DEFAULT);
            if(table.length!=4464)return null;
            int index=((month-1)*31+dayNumber-1)*12;
            int[] minutes=new int[6];
            for(int i=0;i<6;i++)minutes[i]=(table[index+i*2]&255)|((table[index+i*2+1]&255)<<8);
            return instants(minutes,adjust,date.getTimeInMillis()-43200000L-offset);
        }
        int[] fit=predict(date.get(Calendar.YEAR),month,dayNumber,latitude,longitude,params,
                offset/3600000d,covers(profile.optJSONArray("ramadan"),stamp));
        if(fit==null)return null;
        int[] minutes=fit.clone();
        JSONObject years=profile.optJSONObject("years");
        JSONObject corrections=years==null?null:years.optJSONObject(year);
        if(corrections!=null && (profile.isNull("ranges") || covers(profile.optJSONArray("ranges"),stamp))) {
            for(int i=0;i<6;i++) {
                int c=corrections.optInt(String.valueOf((date.get(Calendar.DAY_OF_YEAR)-1)*10+i),0);
                if(c>=10000)minutes[i]=c-10000;
                else if(minutes[i]>=0)minutes[i]+=c;
            }
            if(minutes[4]<minutes[3])minutes=fit;
        }
        return instants(minutes,adjust,date.getTimeInMillis()-43200000L-offset);
    }

    private double[] instants(int[] minutes,int[] adjust,long midnight) {
        double[] result=new double[6];
        for(int i=0;i<6;i++) {
            if(minutes[i]<0)return null;
            int nextDay=i==5 && minutes[i]<minutes[4]?1440:0;
            result[i]=midnight+(minutes[i]+adjust[i]+nextDay)*60000L;
        }
        return result;
    }

    static native int[] predict(int year,int month,int day,double lat,double lon,double[] p,double zone,boolean ramadan);
}
