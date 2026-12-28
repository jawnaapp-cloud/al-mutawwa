package app.jawna.fawz;

import android.app.ActivityManager;
import android.content.Context;
import android.util.Base64;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.RandomAccessFile;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;
import org.json.JSONObject;



@CapacitorPlugin(name = "FawzAsr")
public class FawzAsrPlugin extends Plugin {

     
    static final String MODEL_ID = "whisper-base-ar-quran-q5_1";
    static final String MODEL_URL = "https://your-server.example/islam/asr-model/ggml-base-ar-quran-q5_1.bin";
    static final long MODEL_SIZE = 59707625L;
    static final String MODEL_SHA256 = "acc1f03c8b1468b674b4fab50e0b2312cff982ba0001cd16fe36ca23862b6536";
    static final String MANIFEST_URL = "https://your-server.example/islam/asr-model/manifest.json";
    private static final long MIN_RAM = 2_500_000_000L;    
    private static final long IDLE_UNLOAD_MS = 120_000;

    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final ExecutorService downloader = Executors.newSingleThreadExecutor();
    private final ScheduledExecutorService timer = Executors.newSingleThreadScheduledExecutor();
    private final Object handleLock = new Object();
    private long handle;                  
    private String loadedPath;
    private ScheduledFuture<?> idle;

    private static final class Model {
        String id = MODEL_ID, url = MODEL_URL, sha256 = MODEL_SHA256;
        long size = MODEL_SIZE;
    }
    private volatile Model model = new Model();
    private volatile boolean downloading, cancelDownload;
    private volatile long dlDone, dlTotal;

    @Override
    public void load() {
         
        try {
            File f = new File(dir(), "model.json");
            if (f.isFile() && f.length() < 65536) {
                byte[] b = new byte[(int) f.length()];
                try (FileInputStream in = new FileInputStream(f)) { int off = 0, n; while (off < b.length && (n = in.read(b, off, b.length - off)) > 0) off += n; }
                Model m = parseManifest(new JSONObject(new String(b, StandardCharsets.UTF_8)));
                if (m != null) model = m;
            }
        } catch (Exception ignored) {
        }
    }

    private void saveModelInfo(Model m) {
        try {
            JSONObject j = new JSONObject();
            j.put("id", m.id); j.put("url", m.url); j.put("size", m.size); j.put("sha256", m.sha256);
            File tmp = new File(dir(), "model.json.tmp");
            try (FileOutputStream out = new FileOutputStream(tmp)) { out.write(j.toString().getBytes(StandardCharsets.UTF_8)); }
            tmp.renameTo(new File(dir(), "model.json"));
        } catch (Exception ignored) {
        }
    }

     

    private File dir() {
        File d = new File(getContext().getNoBackupFilesDir(), "fawz-asr");
        if (!d.isDirectory()) d.mkdirs();
        return d;
    }
    private static String safeId(String id) { return id.replaceAll("[^A-Za-z0-9._-]", "_"); }
    private File modelFile(Model m) { return new File(dir(), safeId(m.id) + ".bin"); }
    private boolean installed(Model m) { File f = modelFile(m); return f.isFile() && f.length() == m.size; }

    private String unavailableReason() {
        String r = FawzAsrNative.unsupportedReason();
        if (!r.isEmpty()) return r;
        ActivityManager am = (ActivityManager) getContext().getSystemService(Context.ACTIVITY_SERVICE);
        if (am != null) {
            ActivityManager.MemoryInfo mi = new ActivityManager.MemoryInfo();
            am.getMemoryInfo(mi);
            if (mi.totalMem > 0 && mi.totalMem < MIN_RAM) return "ram";
        }
        return "";
    }

    private JSObject status() {
        Model m = model;
        String reason = unavailableReason();
        JSObject o = new JSObject();
        o.put("available", reason.isEmpty());
        if (!reason.isEmpty()) o.put("reason", reason);
        o.put("installed", installed(m));
        o.put("downloading", downloading);
        if (downloading) { o.put("done", dlDone); o.put("total", dlTotal); }
        JSObject mo = new JSObject();
        mo.put("id", m.id);
        mo.put("size", m.size);
        o.put("model", mo);
        o.put("bytes", installed(m) ? modelFile(m).length() : 0);
        o.put("platform", "android");
        return o;
    }

    @PluginMethod
    public void isAvailable(PluginCall call) { call.resolve(status()); }

    @PluginMethod
    public void modelStatus(PluginCall call) { call.resolve(status()); }

     

     
    private Model fetchManifest() {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(MANIFEST_URL).openConnection();
            c.setConnectTimeout(6000);
            c.setReadTimeout(6000);
            c.setUseCaches(false);
            if (c.getResponseCode() != 200) return null;
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            try (InputStream in = c.getInputStream()) {
                byte[] b = new byte[8192];
                int n;
                while ((n = in.read(b)) > 0 && bo.size() < 65536) bo.write(b, 0, n);
            }
            JSONObject j = new JSONObject(new String(bo.toByteArray(), StandardCharsets.UTF_8));
            return parseManifest(j);
        } catch (Exception e) {
            return null;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    private static Model parseManifest(JSONObject j) {
        if (j == null) return null;
        Model m = new Model();
        m.id = j.optString("id", "");
        m.url = j.optString("url", "");
        m.size = j.optLong("size", 0);
        m.sha256 = j.optString("sha256", "").toLowerCase(Locale.ROOT);
        if (m.id.isEmpty() || !m.url.startsWith("https://your-server.example/") || m.size <= 1_000_000 || m.size > 400_000_000L || m.sha256.length() != 64) return null;
        return m;
    }

    @PluginMethod
    public void ensureModel(PluginCall call) {
        String reason = unavailableReason();
        if (!reason.isEmpty()) { call.reject("on-device recognition is not supported on this phone (" + reason + ")", "UNSUPPORTED"); return; }
        if (downloading) { call.reject("download already running", "BUSY"); return; }
        downloading = true;
        cancelDownload = false;
        JSObject given = call.getObject("manifest");
        downloader.execute(() -> {
            try {
                Model m = null;
                if (given != null) m = parseManifest(given);
                if (m == null) m = fetchManifest();
                if (m == null) m = new Model();
                model = m;
                if (!installed(m)) download(m);
                deleteOthers(m);
                saveModelInfo(m);
                emit("done", m.size, m.size, null);
                JSObject r = new JSObject();
                r.put("installed", true);
                r.put("bytes", modelFile(m).length());
                r.put("id", m.id);
                call.resolve(r);
            } catch (Cancelled e) {
                emit("cancelled", dlDone, dlTotal, null);
                call.reject("cancelled", "CANCELLED");
            } catch (Exception e) {
                String msg = e.getMessage() != null ? e.getMessage() : e.toString();
                emit("error", dlDone, dlTotal, msg);
                call.reject(msg, e instanceof NoSpace ? "NO_SPACE" : "DOWNLOAD_FAILED");
            } finally {
                downloading = false;
            }
        });
    }

    private static final class Cancelled extends Exception {}
    private static final class NoSpace extends Exception { NoSpace() { super("not enough free space"); } }

    private void download(Model m) throws Exception {
        if (m.sha256 == null || m.sha256.length() != 64) throw new Exception("model checksum not set");
        File part = new File(dir(), safeId(m.id) + ".part");
        long have = part.isFile() ? part.length() : 0;
        if (have > m.size) { part.delete(); have = 0; }
        if (dir().getUsableSpace() < (m.size - have) + 30_000_000L) throw new NoSpace();
        dlTotal = m.size;
        dlDone = have;
        int tries = 0;
        while (dlDone < m.size) {
            if (cancelDownload) throw new Cancelled();
            HttpURLConnection c = (HttpURLConnection) new URL(m.url).openConnection();
            try {
                c.setConnectTimeout(15000);
                c.setReadTimeout(30000);
                c.setInstanceFollowRedirects(true);
                if (dlDone > 0) c.setRequestProperty("Range", "bytes=" + dlDone + "-");
                int code = c.getResponseCode();
                if (code == 200 && dlDone > 0) { dlDone = 0; }           
                else if (code != 200 && code != 206) throw new Exception("HTTP " + code);
                try (InputStream in = c.getInputStream(); RandomAccessFile out = new RandomAccessFile(part, "rw")) {
                    out.setLength(dlDone);
                    out.seek(dlDone);
                    byte[] b = new byte[65536];
                    int n;
                    long lastEmit = 0;
                    while ((n = in.read(b)) > 0) {
                        if (cancelDownload) throw new Cancelled();
                        out.write(b, 0, n);
                        dlDone += n;
                        if (dlDone > m.size) throw new Exception("model larger than expected");
                        long now = System.currentTimeMillis();
                        if (now - lastEmit > 250) { lastEmit = now; emit("running", dlDone, m.size, null); }
                    }
                }
                tries = 0;
            } catch (Cancelled e) {
                throw e;
            } catch (Exception e) {
                if (++tries >= 4) throw e;
                Thread.sleep(1500L * tries);
            } finally {
                c.disconnect();
            }
        }
        emit("running", dlDone, m.size, null);
        if (!sha256(part).equals(m.sha256)) { part.delete(); throw new Exception("checksum mismatch"); }
        File dst = modelFile(m);
        if (dst.exists()) dst.delete();
        if (!part.renameTo(dst)) throw new Exception("could not store the model");
    }

    private void deleteOthers(Model keep) {
        File[] files = dir().listFiles();
        if (files == null) return;
        String name = modelFile(keep).getName();
        for (File f : files) if (!f.getName().equals(name) && f.getName().endsWith(".bin")) f.delete();
    }

    private static String sha256(File f) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        try (InputStream in = new FileInputStream(f)) {
            byte[] b = new byte[1 << 16];
            int n;
            while ((n = in.read(b)) > 0) md.update(b, 0, n);
        }
        StringBuilder sb = new StringBuilder();
        for (byte x : md.digest()) sb.append(String.format(Locale.ROOT, "%02x", x));
        return sb.toString();
    }

    private void emit(String state, long done, long total, String error) {
        JSObject e = new JSObject();
        e.put("state", state);
        e.put("done", done);
        e.put("total", total);
        if (error != null) e.put("error", error);
        notifyListeners("modelProgress", e);
    }

    @PluginMethod
    public void cancelDownload(PluginCall call) {
        cancelDownload = true;
        JSObject r = new JSObject();
        r.put("cancelled", downloading);
        call.resolve(r);
    }

    @PluginMethod
    public void deleteModel(PluginCall call) {
        cancelDownload = true;
        worker.execute(() -> {
            closeHandle();
            int deleted = 0;
            File[] files = dir().listFiles();
            if (files != null) for (File f : files) if (f.delete()) deleted++;
            JSObject r = new JSObject();
            r.put("deleted", deleted);
            call.resolve(r);
        });
    }

     

    private void closeHandle() {
        synchronized (handleLock) {
            if (handle != 0) { FawzAsrNative.close(handle); handle = 0; loadedPath = null; }
        }
    }

     
    private long ensureLoaded() throws Exception {
        Model m = model;
        if (!installed(m)) throw new Exception("model not downloaded");
        String path = modelFile(m).getAbsolutePath();
        synchronized (handleLock) {
            if (handle != 0 && path.equals(loadedPath)) return handle;
        }
        closeHandle();
        int cores = Runtime.getRuntime().availableProcessors();
        long h = FawzAsrNative.open(path, false, Math.max(1, Math.min(4, cores)));
        if (h == 0) throw new Exception("model failed to load");
        synchronized (handleLock) { handle = h; loadedPath = path; }
        return h;
    }

    private void scheduleIdleUnload() {
        if (idle != null) idle.cancel(false);
        idle = timer.schedule(() -> worker.execute(this::closeHandle), IDLE_UNLOAD_MS, TimeUnit.MILLISECONDS);
    }

    @PluginMethod
    public void transcribe(PluginCall call) {
        if (!FawzAsrNative.load()) { call.reject("on-device recognition is not supported on this phone", "UNSUPPORTED"); return; }
        String b64 = call.getString("wav");
        if (b64 == null || b64.isEmpty()) { call.reject("wav is required", "INVALID_REQUEST"); return; }
        final String prompt = call.getString("prompt", "");
        final int flags = (Boolean.TRUE.equals(call.getBoolean("fast", false)) ? 1 : 0) | (Boolean.TRUE.equals(call.getBoolean("noVerify", false)) ? 2 : 0);
        worker.execute(() -> {
            try {
                byte[] wav = Base64.decode(b64, Base64.DEFAULT);
                if (wav.length > 2 * 1024 * 1024) { call.reject("body too large", "INVALID_REQUEST"); return; }
                long h = ensureLoaded();
                String json = FawzAsrNative.transcribeWav(h, wav, prompt, flags);
                scheduleIdleUnload();
                JSObject r = new JSObject(json);
                if (r.has("error")) { call.reject(r.getString("error"), "cancelled".equals(r.getString("error")) ? "CANCELLED" : "FAILED"); return; }
                r.put("engine", "device");
                call.resolve(r);
            } catch (Exception e) {
                call.reject(e.getMessage() != null ? e.getMessage() : e.toString(), "FAILED");
            }
        });
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        synchronized (handleLock) { if (handle != 0) FawzAsrNative.cancel(handle); }
        call.resolve();
    }

    @PluginMethod
    public void unload(PluginCall call) {
        worker.execute(() -> { closeHandle(); call.resolve(); });
    }

    @Override
    protected void handleOnDestroy() {
        cancelDownload = true;
        worker.execute(this::closeHandle);
        worker.shutdown();
        downloader.shutdown();
        timer.shutdownNow();
        super.handleOnDestroy();
    }
}
