package app.jawna.fawz.widget;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.text.TextUtils;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.RemoteViews;
import android.widget.ScrollView;
import android.widget.TextView;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONObject;



public class ToolsConfigActivity extends Activity {
    private int widgetId = AppWidgetManager.INVALID_APPWIDGET_ID;
    private JSONObject cfg = new JSONObject();
    private final List<String> tools = new ArrayList<>();
    private boolean ar = true;
    private FrameLayout preview;
    private LinearLayout chosenBox, restBox;
    private TextView countLabel;
    private final int green = 0xFF0D4A37;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        Bundle extras = getIntent().getExtras();
        if (extras != null) widgetId = extras.getInt(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID);
        if (widgetId == AppWidgetManager.INVALID_APPWIDGET_ID) { finish(); return; }
        setResult(RESULT_OK, new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId));
        if (Widgets.addedNow(this, widgetId)) { finish(); return; }  
        getWindow().setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(nightUi() ? 0xFF0B0F0D : 0xFFF4F3EE));  
        cfg = Widgets.config(this, widgetId);
        tools.addAll(Tools.chosen(cfg));
        ar = WData.settings(this).arabic();
        setContentView(buildUi());
        refresh();
    }

    private int dp(float v) { return Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics())); }

    private boolean nightUi() {
        return (getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK) == android.content.res.Configuration.UI_MODE_NIGHT_YES;
    }

    private int fg() { return nightUi() ? 0xFFF2F2EE : 0xFF16241E; }

    private int bg() { return nightUi() ? 0xFF0B0F0D : 0xFFF4F3EE; }

    private int card() { return nightUi() ? 0xFF1C1C1E : 0xFFFFFFFF; }

    private View buildUi() {
        ScrollView scroll = new ScrollView(this);
        scroll.setBackgroundColor(bg());
        scroll.setFitsSystemWindows(true);
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setPadding(dp(16), dp(20), dp(16), dp(24));
        col.setLayoutDirection(ar ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        scroll.addView(col);

        col.addView(text(T.tr(ar, "اختصاراتي", "My shortcuts"), 22, true));
        TextView sub = text(T.tr(ar, "اختر أدواتك ورتّبها. الصغيرة تعرض أداة واحدة أو ٤ أيقونات، المتوسطة ٤، والكبيرة ٨.", "Pick your tools and their order. Small shows 1 tool or 4 icons, medium 4, large 8."), 13, false);
        sub.setAlpha(0.7f);
        col.addView(sub);

        preview = new FrameLayout(this);
        LinearLayout.LayoutParams pl = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(170));
        pl.topMargin = dp(16);
        pl.bottomMargin = dp(8);
        col.addView(preview, pl);

        countLabel = text("", 14, true);
        countLabel.setPadding(0, dp(14), 0, dp(6));
        col.addView(countLabel);
        chosenBox = new LinearLayout(this);
        chosenBox.setOrientation(LinearLayout.VERTICAL);
        col.addView(chosenBox);

        TextView addLabel = text(T.tr(ar, "أضف أداة", "Add a tool"), 14, true);
        addLabel.setPadding(0, dp(18), 0, dp(6));
        col.addView(addLabel);
        restBox = new LinearLayout(this);
        restBox.setOrientation(LinearLayout.VERTICAL);
        col.addView(restBox);

        section(col, T.tr(ar, "الحجم الصغير", "Small size"), "small", new String[][]{
                {"four", T.tr(ar, "٤ أيقونات", "4 icons")}, {"one", T.tr(ar, "أداة واحدة", "One tool")}}, "four");
        section(col, T.tr(ar, "المظهر", "Appearance"), "mode", new String[][]{
                {"auto", T.tr(ar, "حسب النظام", "Automatic")}, {"dark", T.tr(ar, "داكن", "Dark")}, {"light", T.tr(ar, "فاتح", "Light")}}, "auto");
        section(col, T.tr(ar, "حجم الخط", "Text size"), "textSize", new String[][]{
                {"s", T.tr(ar, "صغير", "Small")}, {"m", T.tr(ar, "عادي", "Normal")}, {"l", T.tr(ar, "كبير", "Large")}}, "m");
        section(col, T.tr(ar, "اللغة", "Language"), "language", new String[][]{
                {"app", T.tr(ar, "كما في التطبيق", "As in the app")}, {"ar", "العربية"}, {"en", "English"}}, "app");

        TextView save = text(T.tr(ar, "حفظ", "Save"), 17, true);
        save.setGravity(Gravity.CENTER);
        save.setTextColor(Color.WHITE);
        GradientDrawable sb = new GradientDrawable();
        sb.setColor(green);
        sb.setCornerRadius(dp(14));
        save.setBackground(sb);
        save.setPadding(0, dp(14), 0, dp(14));
        LinearLayout.LayoutParams sl = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        sl.topMargin = dp(20);
        col.addView(save, sl);
        save.setOnClickListener(v -> {
            store();
            WData.put(this, "cfg_" + widgetId, cfg);
            Widgets.draw(this, AppWidgetManager.getInstance(this), "shortcuts", widgetId);
            finish();
        });
        return scroll;
    }

    private void store() {
        try { cfg.put("tools", TextUtils.join(",", tools)); } catch (Exception ignored) {}
    }

    private TextView text(String s, float sp, boolean bold) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
        t.setTextColor(fg());
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

     
    private LinearLayout toolRow(String id, String lead, String[] buttons, Runnable[] actions, Runnable onRow) {
        String[] t = Tools.find(id);
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.CENTER_VERTICAL);
        row.setPadding(dp(10), dp(8), dp(6), dp(8));
        GradientDrawable rb = new GradientDrawable();
        rb.setColor(card());
        rb.setCornerRadius(dp(14));
        row.setBackground(rb);
        if (lead != null) {
            TextView n = text(lead, 14, true);
            n.setAlpha(0.6f);
            n.setMinWidth(dp(22));
            row.addView(n);
        }
        ImageView ic = new ImageView(this);
        ic.setImageResource(Tools.icon(this, id));
        LinearLayout.LayoutParams il = new LinearLayout.LayoutParams(dp(32), dp(32));
        il.setMarginEnd(dp(10));
        row.addView(ic, il);
        TextView name = text(Tools.name(t, ar), 16, false);
        row.addView(name, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        for (int i = 0; i < buttons.length; i++) {
            TextView b = text(buttons[i], 18, true);
            b.setGravity(Gravity.CENTER);
            b.setMinWidth(dp(40));
            b.setPadding(dp(6), dp(4), dp(6), dp(4));
            Runnable a = actions[i];
            if (a == null) b.setAlpha(0.2f);
            else b.setOnClickListener(v -> { a.run(); refresh(); });
            row.addView(b);
        }
        if (onRow != null) row.setOnClickListener(v -> { onRow.run(); refresh(); });
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.bottomMargin = dp(6);
        row.setLayoutParams(lp);
        return row;
    }

    private void drawLists() {
        countLabel.setText((T.tr(ar, "أدواتك (", "Your tools (")) + tools.size() + "/" + Tools.MAX + ")");
        chosenBox.removeAllViews();
        for (int i = 0; i < tools.size(); i++) {
            final int at = i;
            String id = tools.get(i);
             
            Runnable up = i > 0 ? () -> { tools.remove(at); tools.add(at - 1, id); } : null;
            Runnable down = i < tools.size() - 1 ? () -> { tools.remove(at); tools.add(at + 1, id); } : null;
            Runnable remove = tools.size() > 1 ? () -> tools.remove(at) : null;
            chosenBox.addView(toolRow(id, String.valueOf(i + 1), new String[]{"↑", "↓", "✕"}, new Runnable[]{up, down, remove}, null));
        }
        restBox.removeAllViews();
        for (String[] t : Tools.ALL) {
            if (tools.contains(t[0])) continue;
            boolean full = tools.size() >= Tools.MAX;
            LinearLayout row = toolRow(t[0], null, new String[]{"+"}, new Runnable[]{full ? null : () -> tools.add(t[0])},
                    full ? null : () -> tools.add(t[0]));
            if (full) row.setAlpha(0.5f);
            restBox.addView(row);
        }
    }

     
    private void section(LinearLayout col, String label, String key, String[][] options, String def) {
        TextView l = text(label, 14, true);
        l.setPadding(0, dp(16), 0, dp(6));
        col.addView(l);
        HorizontalScrollView hs = new HorizontalScrollView(this);
        hs.setHorizontalScrollBarEnabled(false);
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        hs.addView(row);
        col.addView(hs);
        for (String[] o : options) {
            TextView chip = text(o[1], 14, false);
            chip.setPadding(dp(14), dp(8), dp(14), dp(8));
            chip.setTag(o[0]);
            LinearLayout.LayoutParams cl = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            cl.setMarginEnd(dp(8));
            row.addView(chip, cl);
            chip.setOnClickListener(v -> {
                try { cfg.put(key, o[0]); } catch (Exception ignored) {}
                paintChips(row, key, def);
                refresh();
            });
        }
        paintChips(row, key, def);
    }

    private void paintChips(LinearLayout row, String key, String def) {
        String cur = cfg.optString(key, def);
        for (int i = 0; i < row.getChildCount(); i++) {
            TextView chip = (TextView) row.getChildAt(i);
            boolean on = cur.equals(chip.getTag());
            GradientDrawable d = new GradientDrawable();
            d.setCornerRadius(dp(20));
            if (on) d.setColor(green); else { d.setColor(0x00000000); d.setStroke(dp(1), (fg() & 0x00FFFFFF) | 0x40000000); }
            chip.setBackground(d);
            chip.setTextColor(on ? Color.WHITE : fg());
        }
    }

    private void refresh() {
        drawLists();
        store();
        try {
            Bundle o = new Bundle(AppWidgetManager.getInstance(this).getAppWidgetOptions(widgetId));
            int[] s = Render.sizeDp(o, 300, 150);
            int qw = getIntent().getIntExtra("fawzPreviewW", 0), qh = getIntent().getIntExtra("fawzPreviewH", 0);
            if (qw > 0 && qh > 0) s = new int[]{qw, qh};
            o.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, s[0]);
            o.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, s[1]);
            RemoteViews rv = Tools.build(this, o, cfg);
            preview.removeAllViews();
            View v = rv.apply(this, preview);
            int maxW = getResources().getDisplayMetrics().widthPixels - dp(32);
            int w = Math.min(maxW, dp(s[0])), h = dp(s[1]);
            preview.addView(v, new FrameLayout.LayoutParams(w, h, Gravity.CENTER));
            View shield = new View(this);  
            shield.setClickable(true);
            preview.addView(shield, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            ViewGroup.LayoutParams pl = preview.getLayoutParams();
            pl.height = h + dp(8);
            preview.setLayoutParams(pl);
        } catch (Throwable e) {
            android.util.Log.w("FawzWidgets", "shortcuts preview failed", e);
        }
    }
}
