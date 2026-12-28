package app.jawna.fawz.widget;

import android.content.Context;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import org.json.JSONArray;
import org.json.JSONObject;

 
final class ExtraContent {
    private ExtraContent() {}
    private static JSONObject data;
    static synchronized JSONObject get(Context c) {
        if(data!=null) return data;
        try {
            int id=c.getResources().getIdentifier("fawz_extra_content","raw",c.getPackageName());
            try(InputStream in=c.getResources().openRawResource(id)) {
                ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] buf=new byte[16384];int n;
                while((n=in.read(buf))>0) out.write(buf,0,n);
                data=new JSONObject(out.toString("UTF-8"));
                if(data.optInt("v")!=1) data=new JSONObject();
            }
        } catch(Exception e) {data=new JSONObject();}
        return data;
    }
    static JSONObject verse(Context c,String key) {
        JSONObject ayahs=get(c).optJSONObject("ayahs");
        if(key==null||!key.matches("[0-9]{1,3}:[0-9]{1,3}")||ayahs==null||!(ayahs.opt(key) instanceof String)) return null;
        try {return new JSONObject().put("text",ayahs.optString(key)).put("reference",key);} catch(Exception e){return null;}
    }
    static JSONObject dua(Context c,String key) {
        JSONObject duas=get(c).optJSONObject("duas");
        return key!=null&&key.matches("h:[0-9]{1,8}")&&duas!=null?duas.optJSONObject(key):null;
    }
    static JSONObject name(Context c,int index) {
        JSONArray names=get(c).optJSONArray("names");return names!=null&&index>=0&&index<99?names.optJSONObject(index):null;
    }
}
