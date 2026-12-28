package app.jawna.fawz;

import android.os.Build;
import java.io.BufferedReader;
import java.io.FileReader;
import java.util.Locale;



final class FawzAsrNative {
    private FawzAsrNative() {}

    private static Boolean loaded;
    private static String reason = "";

    static native long open(String modelPath, boolean gpu, int threads);
    static native void close(long handle);
    static native void cancel(long handle);
    static native void setFitCtx(long handle, int frames);
    static native String transcribeWav(long handle, byte[] wav, String prompt, int flags);

     
    static synchronized String unsupportedReason() {
        load();
        return reason;
    }

    static synchronized boolean load() {
        if (loaded != null) return loaded;
        String abi = Build.SUPPORTED_ABIS.length > 0 ? Build.SUPPORTED_ABIS[0] : "";
        if (abi.equals("arm64-v8a")) {
            String f = cpuFeatures();
            boolean dot = f.contains(" asimddp "), fp16 = f.contains(" fphp ") || f.contains(" asimdhp ");
            if (!dot || !fp16) { reason = "cpu"; loaded = false; return false; }
        } else if (!abi.equals("x86_64")) {
            reason = "abi"; loaded = false; return false;
        }
        try {
            System.loadLibrary("fawzasr");
            loaded = true;
        } catch (Throwable t) {
            reason = "lib";
            loaded = false;
        }
        return loaded;
    }

     
    private static String cpuFeatures() {
        try (BufferedReader r = new BufferedReader(new FileReader("/proc/cpuinfo"))) {
            String line;
            while ((line = r.readLine()) != null) {
                if (line.toLowerCase(Locale.ROOT).startsWith("features")) {
                    int i = line.indexOf(':');
                    return " " + (i >= 0 ? line.substring(i + 1) : line).trim().replaceAll("\\s+", " ") + " ";
                }
            }
        } catch (Exception ignored) {
        }
        return " ";
    }
}
