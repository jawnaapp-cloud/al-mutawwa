package app.jawna.fawz;

import android.content.Context;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

 
final class FawzSyncClient {
    static final ExecutorService io = Executors.newSingleThreadExecutor();
    private static JSONObject request(String path,String cookie,String csrf,JSONObject doc) throws Exception {
        HttpsURLConnection connection=(HttpsURLConnection)new URL(FawzSyncStore.BASE+path).openConnection();
        connection.setInstanceFollowRedirects(false);
        connection.setUseCaches(false); connection.setConnectTimeout(9000); connection.setReadTimeout(12000);
        connection.setRequestProperty("Cookie",cookie); connection.setRequestProperty("X-Requested-With","FawzApp");
        connection.setRequestProperty("Accept","application/json");
        try {
            if(doc!=null){
                byte[] data=new JSONObject().put("doc",doc).toString().getBytes(StandardCharsets.UTF_8);
                if(data.length>524288)throw new IOException("Document too large");
                connection.setRequestMethod("PUT"); connection.setDoOutput(true);
                connection.setRequestProperty("Content-Type","application/json");
                connection.setRequestProperty("X-CSRF-Token",csrf); connection.setFixedLengthStreamingMode(data.length);
                try(OutputStream out=connection.getOutputStream()){out.write(data);}
            }
            if(connection.getResponseCode()!=200)throw new IOException("Sync HTTP "+connection.getResponseCode());
            try(InputStream in=connection.getInputStream()){return new JSONObject(FawzSyncStore.readText(in,2*1024*1024));}
        } finally { connection.disconnect(); }
    }
    static JSONObject sync(Context c,String expected,JSONObject fromPage) throws Exception {
        JSONObject off=new JSONObject().put("signedIn",false);
        if(!FawzSyncStore.enabled(c)) return off;
        String cookie=FawzSyncStore.cookie();
        if(cookie.isEmpty()) return off;
        JSONObject remote=request("/api/islam/xsync",cookie,"",null);
        if(!remote.optBoolean("signedIn")) return off;
        String csrf=remote.getString("csrf");
        String scope=FawzSyncStore.scope(c,cookie);
        if(scope.isEmpty()){
            JSONObject user=request("/api/bootstrap",cookie,"",null).optJSONObject("me");
            if(user==null || user.optString("id").isEmpty()) return off;
            scope=FawzSyncStore.hash("fawz.member."+user.getString("id"));
            if(!FawzSyncStore.bind(c,cookie,scope))return off;
        }
        if(fromPage!=null && !scope.equals(expected))throw new IOException("Account changed");
        if(!scope.equals(FawzSyncStore.scope(c,FawzSyncStore.cookie())))return off;
        JSONObject pending=FawzSyncStore.pending(c,scope);
        if(pending.getJSONObject("cnt").length()+pending.getJSONObject("items").length()+pending.getJSONObject("acks").length()>0){
            remote=request("/api/islam/xsync",cookie,csrf,pending);
            FawzSyncStore.received(c,scope,remote,pending);
        }
        if(fromPage!=null){
            if(!scope.equals(FawzSyncStore.scope(c,FawzSyncStore.cookie())))throw new IOException("Account changed");
            remote=request("/api/islam/xsync",cookie,csrf,fromPage);
        }
        if(!scope.equals(FawzSyncStore.scope(c,FawzSyncStore.cookie())))return off;
        FawzSyncStore.received(c,scope,remote,null);
        return new JSONObject().put("signedIn",true).put("scope",scope).put("rev",remote.getLong("rev")).put("doc",remote.getJSONObject("doc"));
    }
}
