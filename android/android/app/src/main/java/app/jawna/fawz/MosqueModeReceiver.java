package app.jawna.fawz;

import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class MosqueModeReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();
        if (MosqueMode.END_NOW.equals(action)) MosqueMode.endNow(c);
        else if (NotificationManager.ACTION_INTERRUPTION_FILTER_CHANGED.equals(action)) MosqueMode.noticeUserChange(c);
        else MosqueMode.refresh(c);
    }
}
