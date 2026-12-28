package app.jawna.fawz;

import android.util.Base64;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;



@CapacitorPlugin(name = "FawzCtc")
public class FawzCtcPlugin extends Plugin {
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private FawzCtc ctc;             
    private String failed;

    private FawzCtc open() throws Exception {
        if (ctc != null) return ctc;
        if (failed != null) throw new IllegalStateException(failed);
        try (InputStream in = getContext().getAssets().open("fawz-ctc.onnx")) {
            ByteArrayOutputStream bo = new ByteArrayOutputStream(20 << 20);
            byte[] b = new byte[1 << 16];
            int n;
            while ((n = in.read(b)) > 0) bo.write(b, 0, n);
            int threads = Math.max(1, Math.min(4, Runtime.getRuntime().availableProcessors() / 2));
            ctc = new FawzCtc(bo.toByteArray(), threads);
            return ctc;
        } catch (Throwable e) {
            failed = String.valueOf(e.getMessage());
            throw e instanceof Exception ? (Exception) e : new Exception(e);
        }
    }

    private boolean hasModel() {
        try (InputStream in = getContext().getAssets().open("fawz-ctc.onnx")) { return true; } catch (Exception e) { return false; }
    }

    @PluginMethod
    public void isAvailable(PluginCall call) {
        JSObject r = new JSObject();
        boolean ok = hasModel() && failed == null && android.os.Build.SUPPORTED_64_BIT_ABIS.length > 0;
        r.put("available", ok);
        if (!ok) r.put("reason", failed != null ? failed : "unsupported");
        call.resolve(r);
    }

    @PluginMethod
    public void step(PluginCall call) {
        String b64 = call.getString("frames", "");
        int at = call.getInt("at", -1), from = call.getInt("from", 0);
        worker.execute(() -> {
            try {
                byte[] f = b64.isEmpty() ? new byte[0] : Base64.decode(b64, Base64.DEFAULT);
                FawzCtc c = open();
                JSObject r = new JSObject(c.step(f, at, from));
                if (c.lastLp != null) { r.put("lp", Base64.encodeToString(c.lastLp, Base64.NO_WRAP)); r.put("lpLen", c.lastLen); r.put("lpV", c.lastV); }  
                call.resolve(r);
            } catch (Throwable e) {
                call.reject(String.valueOf(e.getMessage()), "CTC_FAILED");
            }
        });
    }

    @PluginMethod
    public void reset(PluginCall call) { worker.execute(() -> { if (ctc != null) ctc.reset(); call.resolve(); }); }

    @PluginMethod
    public void unload(PluginCall call) {
        worker.execute(() -> { if (ctc != null) { ctc.close(); ctc = null; } call.resolve(); });
    }

    @Override
    protected void handleOnDestroy() {
        worker.execute(() -> { if (ctc != null) { ctc.close(); ctc = null; } });
        worker.shutdown();
    }
}
