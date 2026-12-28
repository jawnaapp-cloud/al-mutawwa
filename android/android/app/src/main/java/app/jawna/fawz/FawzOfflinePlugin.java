package app.jawna.fawz;

import android.content.Context;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;



@CapacitorPlugin(name = "FawzOffline")
public class FawzOfflinePlugin extends Plugin {


     
    @PluginMethod
    public synchronized void getSupportIdentity(PluginCall call) {
        android.util.AtomicFile file = new android.util.AtomicFile(new File(getContext().getNoBackupFilesDir(), "fawz-support-token.v1"));
        String token;
        try {
            token = new String(file.readFully(), java.nio.charset.StandardCharsets.UTF_8);
            if (!token.matches("^[A-Za-z0-9_-]{43}$")) { call.reject("Support identity could not be read."); return; }
        } catch (java.io.FileNotFoundException missing) {
            token = call.getString("token", "");
            if (!token.matches("^[A-Za-z0-9_-]{43}$")) {
                byte[] bytes = new byte[32]; new java.security.SecureRandom().nextBytes(bytes);
                token = android.util.Base64.encodeToString(bytes, android.util.Base64.URL_SAFE | android.util.Base64.NO_WRAP | android.util.Base64.NO_PADDING);
            }
            java.io.FileOutputStream stream = null;
            try {
                stream = file.startWrite(); stream.write(token.getBytes(java.nio.charset.StandardCharsets.UTF_8)); file.finishWrite(stream);
            } catch (java.io.IOException failure) {
                if (stream != null) file.failWrite(stream);
                call.reject("Support identity could not be saved."); return;
            }
        } catch (java.io.IOException failure) { call.reject("Support identity could not be read."); return; }
        JSObject out = new JSObject(); out.put("token", token); call.resolve(out);
    }

    private static final int WORKERS = 4;
    private final Map<String, Job> jobs = new ConcurrentHashMap<>();

    private static final class Job {
        final String id;
        final List<String> paths;
        final AtomicInteger done = new AtomicInteger();
        final AtomicInteger failed = new AtomicInteger();
        final AtomicInteger streak = new AtomicInteger();
        volatile boolean cancelled;
        volatile boolean offline;
        volatile long lastEmit;

        Job(String id, List<String> paths) {
            this.id = id;
            this.paths = paths;
        }
    }

    private static List<String> paths(PluginCall call) {
        JSArray arr = call.getArray("urls");
        if (arr == null) arr = call.getArray("paths");
        LinkedHashSet<String> out = new LinkedHashSet<>();
        if (arr != null) {
            for (int i = 0; i < arr.length(); i++) {
                String p = FawzOfflineStore.normalize(arr.optString(i, null));
                if (p != null) out.add(p);
            }
        }
        return new ArrayList<>(out);
    }

    @PluginMethod
    public void downloadPack(PluginCall call) {
        String id = call.getString("id");
        if (id == null || id.isEmpty()) {
            call.reject("id is required", "INVALID_REQUEST");
            return;
        }
        List<String> list = paths(call);
        new Thread(() -> {
            try { FawzDownloads.enqueue(getContext().getApplicationContext(), id, list, call.getBoolean("wifiOnly", false)); JSObject r=new JSObject();r.put("started",true);r.put("total",list.size());call.resolve(r); }
            catch(Exception e){call.reject(e.getMessage());}
        }, "fawz-enqueue").start();
    }

    @PluginMethod public void audioEnqueue(PluginCall call) {
        String who=call.getString("who","");
        if(!who.matches("[0-9A-Za-z_-]{1,24}")){call.reject("Invalid reciter");return;}
        JSArray numbers=call.getArray("list",new JSArray());java.util.ArrayList<String> paths=new java.util.ArrayList<>();
        for(int i=0;i<numbers.length();i++){int n=numbers.optInt(i);if(n>=1&&n<=114){String base=String.format(java.util.Locale.ROOT,"/quran/audio/%s/%03d",who,n);paths.add(base+".mp3");paths.add(base+".json");}}
        new Thread(()->{try{FawzDownloads.enqueue(getContext(),"audio-"+who,paths,call.getBoolean("wifiOnly",false));JSObject r=new JSObject();r.put("queued",true);r.put("id","audio-"+who);call.resolve(r);}catch(Exception e){call.reject(e.getMessage());}},"fawz-audio-enqueue").start();
    }
    @PluginMethod public void audioDelete(PluginCall call) {
        String who=call.getString("who","");if(!who.matches("[0-9A-Za-z_-]{1,24}")){call.reject("Invalid reciter");return;}
        JSArray list=call.getArray("list",new JSArray());
        new Thread(()->{try{FawzDownloads.control(getContext(),"audio-"+who,"cancel");for(int i=0;i<list.length();i++){int n=list.optInt(i);if(n<1||n>114)continue;String base=String.format(java.util.Locale.ROOT,"/quran/audio/%s/%03d",who,n);FawzOfflineStore.file(getContext(),base+".mp3").delete();FawzOfflineStore.file(getContext(),base+".json").delete();}call.resolve();}catch(Exception e){call.reject(e.getMessage());}},"fawz-audio-delete").start();
    }
    @PluginMethod public void audioList(PluginCall call) {
        new Thread(()->{try{
            FawzDownloads.status(getContext());
            JSObject saved=new JSObject();File dir=new File(FawzOfflineStore.root(getContext()),"quran/audio");File[] readers=dir.listFiles();
            if(readers!=null)for(File reader:readers){if(!reader.isDirectory())continue;JSObject surahs=new JSObject();for(int n=1;n<=114;n++){String base=String.format(java.util.Locale.ROOT,"%03d",n);File mp3=new File(reader,base+".mp3");if(mp3.isFile()&&new File(reader,base+".json").isFile())surahs.put(String.valueOf(n),mp3.length());}saved.put(reader.getName(),surahs);}
            JSObject result=new JSObject();result.put("saved",saved);call.resolve(result);
        }catch(Exception e){call.reject(e.getMessage());}},"fawz-audio-list").start();
    }
    @PluginMethod public void downloadStatus(PluginCall call) {
        new Thread(()->{try{JSObject r=new JSObject();r.put("jobs",new JSArray(FawzDownloads.status(getContext()).toString()));call.resolve(r);}catch(Exception e){call.reject(e.getMessage());}},"fawz-status").start();
    }
    @PluginMethod public void controlDownload(PluginCall call) {
        new Thread(()->{try{FawzDownloads.control(getContext(),call.getString("id",""),call.getString("action","pause"));call.resolve();}catch(Exception e){call.reject(e.getMessage());}},"fawz-control").start();
    }

    @PluginMethod
    public void cancelPack(PluginCall call) {
        try { FawzDownloads.control(getContext(), call.getString("id", ""), "cancel"); } catch(Exception ignored) {}
        Job job = jobs.get(call.getString("id", ""));
        if (job != null) job.cancelled = true;
        JSObject r = new JSObject();
        r.put("cancelled", job != null);
        call.resolve(r);
    }

    @PluginMethod
    public void packStatus(PluginCall call) {
        String id = call.getString("id", "");
        List<String> list = paths(call);
        Context context = getContext();
        int stored = 0;
        long bytes = 0;
        for (String path : list) {
            File f = FawzOfflineStore.stored(context, path);
            if (f != null) {
                stored++;
                bytes += f.length();
            }
        }
        JSObject r = new JSObject();
        r.put("id", id);
        r.put("stored", stored);
        r.put("total", list.size());
        r.put("bytes", bytes);
        Job job = jobs.get(id);
        r.put("running", job != null);
        try { org.json.JSONArray all=FawzDownloads.status(context);for(int i=0;i<all.length();i++){org.json.JSONObject j=all.getJSONObject(i);if(id.equals(j.optString("id"))){r.put("running",j.optBoolean("running"));r.put("state",j.optString("state"));}}}catch(Exception ignored){}
        if (job != null) {
            r.put("done", job.done.get());
            r.put("failed", job.failed.get());
        }
        call.resolve(r);
    }

    @PluginMethod
    public void deletePack(PluginCall call) {
        String id = call.getString("id", "");
        try {FawzDownloads.control(getContext(),id,"cancel");}catch(Exception ignored){}
        Job job = jobs.get(id);
        if (job != null) job.cancelled = true;
        Context context = getContext();
        int deleted = 0;
        for (String path : paths(call)) {
            File f = FawzOfflineStore.stored(context, path);
            if (f != null && f.delete()) deleted++;
        }
        JSObject r = new JSObject();
        r.put("deleted", deleted);
        call.resolve(r);
    }

    @PluginMethod
    public void storageUsage(PluginCall call) {
        File root = FawzOfflineStore.root(getContext());
        JSObject r = new JSObject();
        r.put("bytes", FawzOfflineStore.sizeOf(root));
        r.put("files", FawzOfflineStore.countFiles(root));
        r.put("free", root.getUsableSpace());
        call.resolve(r);
    }

    private void emit(Job job, String state, boolean force) {
        long now = System.currentTimeMillis();
        if (!force && now - job.lastEmit < 250) return;
        job.lastEmit = now;
        JSObject data = new JSObject();
        data.put("id", job.id);
        data.put("state", state);
        data.put("done", job.done.get());
        data.put("failed", job.failed.get());
        data.put("total", job.paths.size());
        data.put("offline", job.offline);
        notifyListeners("packProgress", data);
    }
}
