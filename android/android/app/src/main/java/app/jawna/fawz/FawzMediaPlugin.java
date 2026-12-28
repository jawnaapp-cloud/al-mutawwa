package app.jawna.fawz;

import android.graphics.BitmapFactory;
import android.util.Base64;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.util.UUID;

 
@CapacitorPlugin(name = "FawzMedia")
public class FawzMediaPlugin extends Plugin {
    @PluginMethod
    public synchronized void saveImage(PluginCall call) {
        String encoded = call.getString("base64");
        if (encoded == null || encoded.isEmpty() || encoded.length() > 24 * 1024 * 1024) {
            call.reject("Invalid image", "INVALID_IMAGE"); return;
        }
        try {
            byte[] bytes = Base64.decode(encoded, Base64.NO_WRAP);
            byte[] png = {(byte)137,80,78,71,13,10,26,10};
            if (bytes.length < 24 || bytes.length > 18 * 1024 * 1024) throw new IllegalArgumentException();
            for (int i = 0; i < png.length; i++) if (bytes[i] != png[i]) throw new IllegalArgumentException();
            BitmapFactory.Options bounds = new BitmapFactory.Options(); bounds.inJustDecodeBounds = true;
            BitmapFactory.decodeByteArray(bytes, 0, bytes.length, bounds);
            if (bounds.outWidth < 1 || bounds.outHeight < 1 || bounds.outWidth > 14000 || bounds.outHeight > 14000 || (long)bounds.outWidth * bounds.outHeight > 20000000L) throw new IllegalArgumentException();
            File folder = new File(getContext().getCacheDir(), "fawz-verse-images");
            if (!folder.isDirectory() && !folder.mkdirs()) throw new java.io.IOException();
             
            long cutoff = System.currentTimeMillis() - 24L * 60 * 60 * 1000;
            long total = 0; int count = 0; File[] cached = folder.listFiles();
            if (cached != null) for (File old : cached) {
                if (!old.getName().matches("verse-[0-9a-fA-F-]{36}\\.png") || !old.isFile() || !old.getCanonicalFile().getParentFile().equals(folder.getCanonicalFile())) continue;
                if (old.lastModified() > 0 && old.lastModified() < cutoff && old.delete()) continue;
                count++; total += old.length();
            }
             
            if (count >= 64 || total + bytes.length > 128L * 1024 * 1024) { call.reject("Image cache is full; try again later", "IMAGE_CACHE_FULL"); return; }
            File file = new File(folder, "verse-" + UUID.randomUUID() + ".png");
            try (FileOutputStream output = new FileOutputStream(file)) { output.write(bytes); }
            JSObject result = new JSObject(); result.put("uri", file.toURI().toString()); call.resolve(result);
        } catch (Exception error) { call.reject("Could not save image", "INVALID_IMAGE"); }
    }
}
