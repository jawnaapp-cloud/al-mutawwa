package app.jawna.fawz;

import android.content.Context;
import android.util.AtomicFile;
import android.webkit.CookieManager;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.text.SimpleDateFormat;
import java.util.*;
import org.json.*;

 
final class FawzSyncStore {
    static final String BASE = "https://your-server.example";
    static final String ENDPOINT = BASE + "/api/islam/xsync";
    static final long MAX_SAFE = 9007199254740991L;

    static AtomicFile file(Context c, String name) {
        return new AtomicFile(new File(c.getNoBackupFilesDir(), "fawz-sync-" + name + ".json"));
    }
    static JSONObject read(AtomicFile file) throws Exception {
        try (InputStream in = file.openRead()) {
            return new JSONObject(readText(in, 4 * 1024 * 1024));
        } catch (FileNotFoundException missing) { return new JSONObject(); }
    }
    static String readText(InputStream in, int limit) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) != -1) {
            if (out.size() + n > limit) throw new IOException("Response too large");
            out.write(buf, 0, n);
        }
        return out.toString("UTF-8");
    }
    static void save(AtomicFile file, JSONObject data) throws Exception {
        FileOutputStream out = file.startWrite();
        try {
            out.write(data.toString().getBytes(StandardCharsets.UTF_8));
            file.finishWrite(out);
        } catch (Exception error) { file.failWrite(out); throw error; }
    }
    static JSONObject child(JSONObject parent, String key) throws JSONException {
        JSONObject value = parent.optJSONObject(key);
        if (value == null) { value = new JSONObject(); parent.put(key, value); }
        return value;
    }
    static String hash(String text) throws Exception {
        byte[] bytes = MessageDigest.getInstance("SHA-256").digest(text.getBytes(StandardCharsets.UTF_8));
        StringBuilder output = new StringBuilder();
        for (byte b : bytes) output.append(String.format(Locale.ROOT, "%02x", b & 255));
        return output.toString();
    }
    static String cookie() {
        String all = CookieManager.getInstance().getCookie(ENDPOINT);
        if (all != null) for (String part : all.split(";")) {
            String value = part.trim();
            if (value.startsWith("im_session=") && value.length() > 11 && !value.contains("\n") && !value.contains("\r")) return value;
        }
        return "";
    }
    static synchronized boolean enabled(Context c) throws Exception { return read(file(c,"device")).optBoolean("enabled"); }
    static synchronized void enable(Context c, boolean on) throws Exception {
        AtomicFile f = file(c,"device"); JSONObject d = read(f);
        if (d.optBoolean("enabled") == on) return;
        d.put("enabled", on); save(f,d);
    }
    static synchronized String scope(Context c, String cookie) throws Exception {
        JSONObject d = read(file(c,"device"));
        if (!d.optBoolean("enabled") || cookie.isEmpty() || !hash(cookie).equals(d.optString("session"))) return "";
        return d.optString("scope");
    }
    static synchronized boolean bind(Context c, String cookie, String key) throws Exception {
        AtomicFile f = file(c,"device"); JSONObject d = read(f);
        if (!d.optBoolean("enabled") || !cookie.equals(cookie())) return false;
        d.put("scope",key).put("session",hash(cookie)); save(f,d); return true;
    }
    static JSONObject empty() throws JSONException {
        return new JSONObject().put("v",1).put("items",new JSONObject()).put("cnt",new JSONObject())
            .put("max",new JSONObject()).put("acks",new JSONObject());
    }
    static synchronized JSONObject pending(Context c, String scope) throws Exception {
        JSONObject doc=read(file(c,scope)).optJSONObject("pending");
        return doc == null ? empty() : doc;
    }
    static synchronized void received(Context c, String scope, JSONObject response, JSONObject sent) throws Exception {
        AtomicFile f=file(c,scope); JSONObject d=read(f);
        JSONObject remote=response.optJSONObject("doc");
        if (remote != null) d.put("doc",remote).put("rev",response.optLong("rev"));
        if (sent != null && d.has("pending") && sent.toString().equals(d.getJSONObject("pending").toString())) d.remove("pending");
        save(f,d);
    }
    static synchronized boolean glass(Context c) throws Exception {
        String scope=scope(c,cookie());
        if(scope.isEmpty()) return false;
        AtomicFile f=file(c,scope); JSONObject d=read(f);
        String actor=d.optString("actor");
        if(actor.isEmpty()){actor="at."+UUID.randomUUID().toString().replace("-","");d.put("actor",actor);}
        long at=System.currentTimeMillis();
        String day=new SimpleDateFormat("yyyy-MM-dd",Locale.ROOT).format(new Date(at));
        String key="water:"+day;
        JSONObject counts=child(d,"counts");
        long count=counts.optLong(key)+250;
        if(count>MAX_SAFE) return false;
        counts.put(key,count);
         
        String id=actor+"."+day+"."+count;
        JSONObject value=new JSONObject().put("id",id).put("day",day).put("ml",250).put("slot","").put("at",at);
        JSONObject pending=d.optJSONObject("pending");
        if(pending==null){pending=empty();d.put("pending",pending);}
        child(pending.getJSONObject("cnt"),key).put(actor,new JSONArray().put(count).put(0));
        pending.getJSONObject("items").put("waterentry:"+id,new JSONObject().put("t",at).put("d",actor).put("del",false).put("val",value));
        save(f,d); return true;
    }
}
