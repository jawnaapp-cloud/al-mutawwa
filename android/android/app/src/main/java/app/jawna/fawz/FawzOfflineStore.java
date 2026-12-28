package app.jawna.fawz;

import android.content.Context;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;



public final class FawzOfflineStore {

    static final String REMOTE = "https://your-server.example";

    private static final Pattern[] PATTERNS = {
        Pattern.compile("^/quran/audio/[0-9A-Za-z_-]{1,24}/[0-9]{3}\\.(mp3|json)$"),
        Pattern.compile("^/islam/mushaf/(fonts/[A-Za-z0-9_-]+\\.woff2|p[0-9]{3}\\.json)$"),
        Pattern.compile("^/hadith/data/[A-Za-z0-9_/-]+\\.json$"),
        Pattern.compile("^/quran/data/muharrar\\.json$"),
        Pattern.compile("^/quran/data/tajweed/[0-9]{3}\\.json$"),
        Pattern.compile("^/quran/data/dorar-tr/[A-Za-z0-9_/-]+\\.json$"),
        Pattern.compile("^/quran/data/tx/[a-z0-9-]+/[0-9]{3}\\.json$")
    };

    private static final ConcurrentHashMap<String, Object> LOCKS = new ConcurrentHashMap<>();
    private static File root;

    private FawzOfflineStore() {}

    static boolean isOnDemand(String path) {
        if (path == null || !path.startsWith("/") || path.contains("..") || path.length() >= 200) return false;
        for (Pattern p : PATTERNS) if (p.matcher(path).matches()) return true;
        return false;
    }

     
    static String normalize(String value) {
        if (value == null) return null;
        String path = value.startsWith(REMOTE) ? value.substring(REMOTE.length()) : value;
        int q = path.indexOf('?');
        if (q >= 0) path = path.substring(0, q);
        int h = path.indexOf('#');
        if (h >= 0) path = path.substring(0, h);
        return isOnDemand(path) ? path : null;
    }

     
    static synchronized File root(Context context) {
        if (root == null) {
            root = new File(context.getNoBackupFilesDir(), "fawz-offline");
             
            root.mkdirs();
        }
        return root;
    }

    static File file(Context context, String path) {
        return new File(root(context), path.substring(1));
    }

    static File stored(Context context, String path) {
        File f = file(context, path);
         
        return f.isFile() && f.length() > 0 ? f : null;
    }

     
    public static File storedQuranAudio(Context context, int reciter, int surah) {
        if (surah < 1 || surah > 114 || !java.util.Arrays.asList(7,97,3,10,2,1,6,9,4,5,161).contains(reciter)) return null;
        return stored(context, String.format(java.util.Locale.ROOT, "/quran/audio/%d/%03d.mp3", reciter, surah));
    }

    public static File readerAudio(Context context, String reciter, int surah) {
        if (!reciter.matches("[A-Za-z0-9_-]{1,24}") || surah < 1 || surah > 114) return null;
        return stored(context, String.format(java.util.Locale.ROOT, "/quran/audio/%s/%03d.mp3", reciter, surah));
    }

    static String mimeType(String path) {
        if (path.endsWith(".mp3")) return "audio/mpeg";
        if (path.endsWith(".json")) return "application/json";
        if (path.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }

    

    static File fetch(Context context, String path, int readTimeoutMs) {
        if (!isOnDemand(path)) return null;
        File hit = stored(context, path);
        if (hit != null) return hit;
        Object fresh = new Object();
        Object lock = LOCKS.putIfAbsent(path, fresh);
        if (lock == null) lock = fresh;
        synchronized (lock) {
            hit = stored(context, path);
            if (hit != null) return hit;
            HttpURLConnection con = null;
            File tmp = null;
            try {
                con = (HttpURLConnection) new URL(REMOTE + path + (path.matches("/quran/audio/[^/]+/\\d{3}\\.json") ? "?w=1" : "")).openConnection();  
                con.setConnectTimeout(10000);
                con.setReadTimeout(readTimeoutMs);
                con.setUseCaches(false);
                con.setInstanceFollowRedirects(true);
                con.setRequestProperty("User-Agent", "Fawz-Android");
                if (con.getResponseCode() != 200) return null;
                File dest = file(context, path);
                File dir = dest.getParentFile();
                if (dir != null && !dir.isDirectory() && !dir.mkdirs() && !dir.isDirectory()) return null;
                 
                tmp = new File(dir, dest.getName() + ".part" + System.nanoTime());
                try (InputStream in = con.getInputStream(); OutputStream out = new FileOutputStream(tmp)) {
                    byte[] buf = new byte[64 * 1024];
                    int n;
                    while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                }
                if (tmp.length() == 0) return null;
                 
                if (!tmp.renameTo(dest)) return stored(context, path);
                tmp = null;
                return dest;
            } catch (Exception e) {
                return null;
            } finally {
                if (con != null) con.disconnect();
                if (tmp != null)  
                    tmp.delete();
            }
        }
    }

    static long sizeOf(File dir) {
        long total = 0;
        File[] list = dir.listFiles();
        if (list == null) return 0;
        for (File f : list) total += f.isDirectory() ? sizeOf(f) : f.length();
        return total;
    }

    static int countFiles(File dir) {
        int total = 0;
        File[] list = dir.listFiles();
        if (list == null) return 0;
        for (File f : list) total += f.isDirectory() ? countFiles(f) : 1;
        return total;
    }
}
