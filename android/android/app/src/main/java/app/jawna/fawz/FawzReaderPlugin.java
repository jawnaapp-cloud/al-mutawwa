package app.jawna.fawz;

import android.content.ComponentName;
import android.os.Handler;
import android.os.Looper;
import android.content.pm.PackageManager;
import app.jawna.fawz.auto.PhoneQuranService;
import androidx.media3.common.MediaItem;
import androidx.media3.common.Player;
import androidx.media3.session.MediaController;
import androidx.media3.session.SessionToken;
import app.jawna.fawz.auto.QuranLibraryService;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.common.util.concurrent.ListenableFuture;
import java.util.ArrayDeque;

@CapacitorPlugin(name = "FawzReader")
public final class FawzReaderPlugin extends Plugin {
    private final Handler main = new Handler(Looper.getMainLooper());
    private final ArrayDeque<PluginCall> pending = new ArrayDeque<>();
    private ListenableFuture<MediaController> connection;
    private MediaController controller;
    private boolean destroyed;
    private Class<?> serviceClass;

    @PluginMethod
    public void command(PluginCall call) {
        main.post(() -> {
            if (destroyed) { call.reject("Reader closed"); return; }
            if (controller != null && controller.isConnected()) { execute(call); return; }
            pending.add(call);
            if (connection != null) return;
            ComponentName auto = new ComponentName(getContext(), QuranLibraryService.class);
            boolean autoEnabled = getContext().getPackageManager().getComponentEnabledSetting(auto) == PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
            serviceClass = autoEnabled ? QuranLibraryService.class : PhoneQuranService.class;
            SessionToken token = new SessionToken(getContext(), new ComponentName(getContext(), serviceClass));
            ListenableFuture<MediaController> future = new MediaController.Builder(getContext(), token)
                    .setApplicationLooper(Looper.getMainLooper())
                    .setListener(new MediaController.Listener() {
                        @Override public void onDisconnected(MediaController disconnected) {
                            if (controller == disconnected) {
                                controller = null;
                                notifyListeners("state", new JSObject().put("id", "").put("active", false));
                            }
                        }
                    }).buildAsync();
            connection = future;
            future.addListener(() -> {
                if (destroyed) return;
                connection = null;
                try {
                    controller = future.get();
                    controller.addListener(new Player.Listener() {
                        @Override public void onEvents(Player player, Player.Events events) {
                            if (controller == player) notifyListeners("state", snapshot());
                        }
                    });
                    while (!pending.isEmpty()) execute(pending.removeFirst());
                } catch (Exception e) {
                    while (!pending.isEmpty()) pending.removeFirst().reject("Quran player unavailable", e);
                }
            }, main::post);
        });
    }

    private JSObject snapshot() {
        JSObject out = new JSObject();
        MediaItem item = controller.getCurrentMediaItem();
        out.put("id", item == null ? "" : item.mediaId);
        out.put("position", Math.max(0L, controller.getCurrentPosition()));
        out.put("duration", Math.max(0L, controller.getDuration()));
        out.put("active", controller.getPlayWhenReady());
        out.put("playing", controller.isPlaying());
        out.put("ready", controller.getPlaybackState() == Player.STATE_READY);
        out.put("ended", controller.getPlaybackState() == Player.STATE_ENDED);
        out.put("error", controller.getPlayerError() != null);
        out.put("rate", controller.getPlaybackParameters().speed);
        return out;
    }

    private void execute(PluginCall call) {
        try {
            String action = call.getString("action", "");
            String id = call.getString("id", "");
            MediaItem current = controller.getCurrentMediaItem();
            long position = Math.max(0L, call.getData().optLong("position", 0));
            if ("start".equals(action)) {
                if (!id.matches("reader:[A-Za-z0-9_-]{1,24}:(?:[1-9]|[1-9][0-9]|10[0-9]|11[0-4])")) {
                    call.reject("Invalid Quran track"); return;
                }
                controller.setMediaItem(new MediaItem.Builder().setMediaId(id).build(), position);
                controller.setPlaybackSpeed(clampRate(call));
                controller.prepare();
                controller.play();
            } else if (!"state".equals(action) && current != null && id.startsWith("reader:") && id.equals(current.mediaId)) {
                switch (action) {
                    case "play": controller.play(); break;
                    case "pause": controller.pause(); break;
                    case "seek": controller.seekTo(position); break;
                    case "rate": controller.setPlaybackSpeed(clampRate(call)); break;
                    case "loop":
                        QuranLibraryService.setReaderLoop(serviceClass, id, call.getData().optLong("from", -1),
                                call.getData().optLong("to", -1)); break;
                    case "stop": controller.stop(); controller.clearMediaItems(); break;
                    default: call.reject("Unknown reader action"); return;
                }
            }
            call.resolve(snapshot());
        } catch (RuntimeException e) {
            call.reject("Unable to control Quran playback", e);
        }
    }

    private float clampRate(PluginCall call) {
        double rate = call.getData().optDouble("rate", 1);
        return Double.isFinite(rate) ? (float) Math.max(0.25, Math.min(4, rate)) : 1;
    }

    @Override protected void handleOnDestroy() {
        main.post(() -> {
            destroyed = true;
            while (!pending.isEmpty()) pending.removeFirst().reject("Reader closed");
            if (connection != null) MediaController.releaseFuture(connection);
            if (controller != null) controller.release();
            connection = null;
            controller = null;
        });
        super.handleOnDestroy();
    }
}
