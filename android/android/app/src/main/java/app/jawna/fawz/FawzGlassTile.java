package app.jawna.fawz;

import android.app.PendingIntent;
import android.content.Intent;
import android.os.Build;
import android.service.quicksettings.Tile;
import android.service.quicksettings.TileService;
import app.jawna.fawz.widget.QuickRoutes;

public final class FawzGlassTile extends TileService {
    @Override public void onClick(){
        super.onClick();
        unlockAndRun(()->{
            try {
                if(FawzSyncStore.glass(this)){
                    FawzSyncJob.wake(this);
                    Tile tile=getQsTile();
                    if(tile!=null && Build.VERSION.SDK_INT>=29){tile.setSubtitle("+250 ml");tile.updateTile();}
                    return;
                }
            } catch(Exception ignored) { }
            Intent open=QuickRoutes.open(this,"/islam/water/");
            if(Build.VERSION.SDK_INT>=34)startActivityAndCollapse(PendingIntent.getActivity(this,7369,open,
                    PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE));
            else startActivityAndCollapse(open);
        });
    }
}
