package app.jawna.fawz;

import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.net.ConnectivityManager;
import android.net.LinkProperties;
import android.net.Network;
import android.os.Build;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Locale;



@CapacitorPlugin(name = "FawzBlocker")
public class FawzBlockerPlugin extends Plugin {
     
    static final String[][] FAMILY = {
        {"family.cloudflare-dns.com", "cloudflare"},            
        {"family-filter-dns.cleanbrowsing.org", "cleanbrowsing"},  
        {"adult-filter-dns.cleanbrowsing.org", "cleanbrowsing-adult"},
        {"family.adguard-dns.com", "adguard"},                   
        {"dns-family.adguard.com", "adguard"},                   
    };

    static String filterOf(String host) {
        if (host == null) return "";
        String h = host.trim().toLowerCase(Locale.ROOT);
        if (h.endsWith(".")) h = h.substring(0, h.length() - 1);
        for (String[] f : FAMILY) if (f[0].equals(h)) return f[1];
        return "";
    }

    @PluginMethod
    public void getState(PluginCall call) {
        JSObject out = new JSObject();
        out.put("platform", "android");
        boolean supported = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P;
        out.put("supported", supported);
        out.put("enabled", false);
        out.put("privateDns", false);
        out.put("server", "");
        out.put("filter", "");
        out.put("offline", false);
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) { call.resolve(out); return; }  
        try {
            ConnectivityManager cm = (ConnectivityManager) getContext().getSystemService(Context.CONNECTIVITY_SERVICE);
            Network n = cm == null ? null : cm.getActiveNetwork();
            LinkProperties lp = n == null ? null : cm.getLinkProperties(n);
            if (lp == null) { out.put("offline", true); call.resolve(out); return; }
            boolean active = lp.isPrivateDnsActive();
            String server = lp.getPrivateDnsServerName();  
            String filter = active ? filterOf(server) : "";
            out.put("privateDns", active);
            out.put("server", server == null ? "" : server);
            out.put("filter", filter);
            out.put("enabled", active && !filter.isEmpty());
        } catch (RuntimeException e) {
            out.put("error", e.getClass().getSimpleName());
        }
        call.resolve(out);
    }

    @PluginMethod
    public void copyHost(PluginCall call) {
        String host = call.getString("host", "");
        if (filterOf(host).isEmpty()) { call.reject("unknown host"); return; }
        ClipboardManager cb = (ClipboardManager) getContext().getSystemService(Context.CLIPBOARD_SERVICE);
        if (cb == null) { call.reject("no clipboard"); return; }
        cb.setPrimaryClip(ClipData.newPlainText("Private DNS", host.trim().toLowerCase(Locale.ROOT)));
        JSObject out = new JSObject();
        out.put("copied", true);
         
        out.put("systemToast", Build.VERSION.SDK_INT >= 33);
        call.resolve(out);
    }

    @PluginMethod
    public void openSettings(PluginCall call) {
        JSObject out = new JSObject();
        String[] actions = {Settings.ACTION_WIRELESS_SETTINGS, Settings.ACTION_SETTINGS};
        for (String a : actions) {
            try {
                Intent i = new Intent(a);
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
                out.put("opened", a);
                call.resolve(out);
                return;
            } catch (ActivityNotFoundException | SecurityException ignored) {
                 
            }
        }
        out.put("opened", "");
        call.resolve(out);
    }
}
