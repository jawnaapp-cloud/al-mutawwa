package app.jawna.fawz;

import android.app.PendingIntent;
import android.content.Intent;
import android.graphics.drawable.Icon;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.service.quicksettings.Tile;
import android.service.quicksettings.TileService;
import app.jawna.fawz.widget.QuickRoutes;

 
public abstract class FawzQuickTiles extends TileService {
    protected abstract int label();
    protected abstract int icon();
    protected abstract String path();
    protected int subtitle() { return 0; }

    @Override public void onStartListening() {
        super.onStartListening();
        refresh();
    }

    protected final void refresh() {
        Tile tile = getQsTile();
        if (tile == null) return;
        tile.setState(FawzQuickPlugin.enabled(this, getClass()) ? Tile.STATE_INACTIVE : Tile.STATE_UNAVAILABLE);
        tile.setLabel(getString(label()));
        tile.setIcon(Icon.createWithResource(this, icon()));
        if (Build.VERSION.SDK_INT >= 29) {
            int sub = subtitle();
            tile.setSubtitle(sub == 0 ? null : getString(sub));
        }
        tile.updateTile();
    }

    @Override public void onClick() {
        super.onClick();
        if (!FawzQuickPlugin.enabled(this, getClass())) return;
        if (isLocked()) unlockAndRun(this::open);
        else open();
    }

    @SuppressWarnings("deprecation")
    private void open() {
         
        if (!FawzQuickPlugin.enabled(this, getClass())) return;
        String route = path();
        Intent intent = QuickRoutes.open(this, route);
        if (Build.VERSION.SDK_INT >= 34) {
            PendingIntent pending = PendingIntent.getActivity(this, route.hashCode(), intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            startActivityAndCollapse(pending);
        } else startActivityAndCollapse(intent);
    }

    public static final class Qibla extends FawzQuickTiles {
        protected int label() { return R.string.fawz_quick_qibla; }
        protected int icon() { return R.drawable.fawz_quick_qibla; }
        protected String path() { return "/islam/qibla/"; }
    }

    public static final class Adhkar extends FawzQuickTiles {
        private final Handler handler = new Handler(Looper.getMainLooper());
        private final Runnable tick = new Runnable() {
            @Override public void run() { refresh(); handler.postDelayed(this, 60_000); }
        };
        protected int label() { return R.string.fawz_quick_adhkar; }
        protected int icon() { return R.drawable.fawz_quick_adhkar; }
        protected String path() { return "/islam/adhkar/#cat-" + period(); }
        private String period() { return QuickRoutes.adhkar(this, System.currentTimeMillis()); }
        protected int subtitle() {
            switch (period()) {
                case "morning": return R.string.fawz_quick_morning;
                case "evening": return R.string.fawz_quick_evening;
                default: return R.string.fawz_quick_sleep;
            }
        }
        @Override public void onStartListening() {
            super.onStartListening();
            handler.removeCallbacks(tick);
            handler.postDelayed(tick, 60_000);
        }
        @Override public void onStopListening() { handler.removeCallbacks(tick); super.onStopListening(); }
        @Override public void onDestroy() { handler.removeCallbacks(tick); super.onDestroy(); }
    }

    public static final class Tasbih extends FawzQuickTiles {
        protected int label() { return R.string.fawz_quick_tasbih; }
        protected int icon() { return R.drawable.fawz_quick_tasbih; }
        protected String path() { return "/islam/adhkar/#tasbih"; }
    }

    public static final class Quran extends FawzQuickTiles {
        protected int label() { return R.string.fawz_quick_quran; }
        protected int icon() { return R.drawable.fawz_quick_quran; }
         
        protected String path() { return "/islam/quran/#last"; }
    }
}
