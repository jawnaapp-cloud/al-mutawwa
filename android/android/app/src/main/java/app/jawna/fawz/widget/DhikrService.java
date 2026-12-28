package app.jawna.fawz.widget;

import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.widget.RemoteViews;
import android.widget.RemoteViewsService;
import org.json.JSONArray;
import org.json.JSONObject;



public class DhikrService extends RemoteViewsService {
    @Override
    public RemoteViewsFactory onGetViewFactory(Intent intent) {
        return new Factory(getApplicationContext(), intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, 0));
    }

    static final class Factory implements RemoteViewsFactory {
        private final Context c;
        private final int id;
        private JSONArray list;
        private Look look;
        private float k = 1f;
        private int[] dp = {320, 170};
        private int card;

        Factory(Context c, int id) { this.c = c; this.id = id; }

        @Override public void onCreate() {}

        @Override
        public void onDataSetChanged() {
            try {
                JSONObject cfg = KindPrefs.merge(c, "dhikr", Widgets.config(c, id));
                Bundle o = AppWidgetManager.getInstance(c).getAppWidgetOptions(id);
                look = new Look(c, cfg);
                k = Math.max(0.75f, Math.min(1.8f, Render.userScale(c, cfg) * Render.fitScale(o)));
                int[] w = Render.sizeDp(o, 320, 170);
                dp = new int[]{w[0], Math.max(80, w[1] - 30)};  
                card = Render.cardColor(c, look);
                list = Content.dhikrList(c, Content.setKey(cfg.optString("adhkar", "auto"), System.currentTimeMillis()));
            } catch (Throwable e) {
                android.util.Log.w("FawzWidgets", "dhikr cards", e);
                list = null;
            }
        }

        @Override public void onDestroy() { list = null; }

        @Override public int getCount() { return list == null ? 0 : list.length(); }

        @Override
        public RemoteViews getViewAt(int i) {
            if (list == null || i < 0 || i >= list.length() || look == null) return null;
            JSONObject item = list.optJSONObject(i);
            if (item == null) item = new JSONObject();
            return Render.dhikrCard(c, look, k, dp, item, i, list.length(), card);
        }

        @Override public RemoteViews getLoadingView() { return null; }

        @Override public int getViewTypeCount() { return 2; }  

        @Override public long getItemId(int i) { return i; }

        @Override public boolean hasStableIds() { return true; }
    }
}
