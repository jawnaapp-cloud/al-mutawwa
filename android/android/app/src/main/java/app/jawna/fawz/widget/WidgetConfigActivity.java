package app.jawna.fawz.widget;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProviderInfo;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.widget.RemoteViews;
import android.widget.ScrollView;
import android.widget.TextView;
import org.json.JSONObject;



public class WidgetConfigActivity extends Activity {
    private int widgetId = AppWidgetManager.INVALID_APPWIDGET_ID;
    private String kind = "next";
    private JSONObject cfg = new JSONObject();
    private boolean ar = true;
    private FrameLayout preview;
    private LinearLayout pictureRow;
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
        AppWidgetProviderInfo info = AppWidgetManager.getInstance(this).getAppWidgetInfo(widgetId);
        if (info != null && info.provider != null) {
            try { kind = Widgets.kindOf(Class.forName(info.provider.getClassName())); } catch (Exception ignored) {}
        }
        else if (getIntent().getStringExtra("fawzKind") != null) kind = getIntent().getStringExtra("fawzKind");  
        cfg = Widgets.config(this, widgetId);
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

    private View buildUi() {
        ScrollView scroll = new ScrollView(this);
        scroll.setBackgroundColor(bg());
        scroll.setFitsSystemWindows(true);
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setPadding(dp(16), dp(20), dp(16), dp(24));
        col.setLayoutDirection(ar ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        scroll.addView(col);

        TextView title = text(T.tr(ar, "تخصيص الودجة", "Customise widget"), 22, true);
        col.addView(title);
        TextView sub = text(T.tr(ar, "«كما في التطبيق» يتبع ما تختاره في الإعدادات › الودجات.", "\"As in the app\" follows Settings › Widgets in Al Mutawwa."), 13, false);
        sub.setAlpha(0.7f);
        col.addView(sub);

        preview = new FrameLayout(this);
        LinearLayout.LayoutParams pl = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(200));
        pl.topMargin = dp(16);
        pl.bottomMargin = dp(8);
        col.addView(preview, pl);

        if ("dhikr".equals(kind)) {
            section(col, T.tr(ar, "الأذكار", "Adhkar"), "adhkar", new String[][]{
                    {"auto", T.tr(ar, "حسب الوقت", "By time")}, {"morning", T.tr(ar, "الصباح", "Morning")}, {"evening", T.tr(ar, "المساء", "Evening")},
                    {"sleep", T.tr(ar, "النوم", "Sleep")}, {"prayer", T.tr(ar, "بعد الصلاة", "After prayer")}}, "auto");
        }
        if (ExtraRender.supports(kind)) {
            TextView choices = text(T.tr(ar, "اختيار المحتوى والسجل اليومي في التطبيق", "Choose content and daily records in the app"), 15, true);
            choices.setPadding(0, dp(12), 0, dp(12));
            choices.setOnClickListener(v -> { startActivity(Render.openIntent(this, ExtraRender.edit(kind))); });
            col.addView(choices);
        }
        boolean minimal = isMinimal();
        if ("occasion".equals(kind)) {
            section(col, T.tr(ar, "المناسبة", "Occasion"), "occasion", new String[][]{
                    {"auto", T.tr(ar, "الأقرب", "Nearest")}, {"ramadan", T.tr(ar, "رمضان", "Ramadan")}, {"fitr", T.tr(ar, "عيد الفطر", "Eid al-Fitr")},
                    {"arafah", T.tr(ar, "يوم عرفة", "Arafah")}, {"adha", T.tr(ar, "عيد الأضحى", "Eid al-Adha")},
                    {"newYear", T.tr(ar, "رأس السنة الهجرية", "New Year")}, {"ashura", T.tr(ar, "عاشوراء", "Ashura")},
                    {"white", T.tr(ar, "الأيام البيض", "White days")}, {"monThu", T.tr(ar, "الاثنين والخميس", "Mon / Thu")}}, "auto");
        }
        if (minimal) {
            section(col, T.tr(ar, "المظهر", "Appearance"), "mode", new String[][]{
                    {"auto", T.tr(ar, "حسب النظام", "Automatic")}, {"dark", T.tr(ar, "داكن", "Dark")}, {"light", T.tr(ar, "فاتح", "Light")},
                    {"clear", T.tr(ar, "شفاف", "Clear")}, {"blur", T.tr(ar, "ضبابي", "Frosted")}, {"tint", T.tr(ar, "ملوّن", "Tinted")}}, "auto");
        }
        if (!minimal) section(col, T.tr(ar, "النمط", "Style"), "theme", new String[][]{
                {"app", T.tr(ar, "كما في التطبيق", "As in the app")}, {"green", T.tr(ar, "بطاقة خضراء", "Green card")},
                {"light", T.tr(ar, "فاتح", "Light")}, {"dark", T.tr(ar, "داكن", "Dark")}, {"gold", T.tr(ar, "ذهبي", "Gold")},
                {"glass", T.tr(ar, "زجاجي", "Glass")}, {"image", T.tr(ar, "صورة", "Picture")}}, "app");
        if (!minimal) pictureRow = section(col, T.tr(ar, "الصورة", "Picture"), "image", new String[][]{
                {"app", T.tr(ar, "كما في التطبيق", "As in the app")}, {"night", T.tr(ar, "سماء الليل", "Night sky")}, {"dunes", T.tr(ar, "كثبان", "Dunes")},
                {"arabesque", T.tr(ar, "زخرفة", "Arabesque")}, {"dawn", T.tr(ar, "فجر", "Dawn")},
                {"mosque", T.tr(ar, "مسجد عند الغروب", "Mosque at dusk")}, {"oasis", T.tr(ar, "واحة النخيل", "Palm oasis")}, {"lanterns", T.tr(ar, "فوانيس رمضان", "Ramadan lanterns")},  
                {"mountain", T.tr(ar, "جبال الحجاز", "Hijaz mountains")}, {"sea", T.tr(ar, "بحر الليل", "Night sea")}, {"zellige", T.tr(ar, "زليج", "Zellige tiles")},
                {"photo", T.tr(ar, "صورتي", "My photo")}}, "app");
        section(col, T.tr(ar, "لون التمييز", "Accent"), "accent", new String[][]{
                {"app", T.tr(ar, "كما في التطبيق", "As in the app")}, {"gold", T.tr(ar, "ذهبي", "Gold")}, {"mint", T.tr(ar, "نعناعي", "Mint")},
                {"sky", T.tr(ar, "سماوي", "Sky")}, {"rose", T.tr(ar, "وردي", "Rose")}, {"lavender", T.tr(ar, "بنفسجي", "Lavender")},
                {"sand", T.tr(ar, "رملي", "Sand")}, {"white", T.tr(ar, "أبيض", "White")}}, "app");
        section(col, T.tr(ar, "حجم الخط", "Text size"), "textSize", new String[][]{  
                {"s", T.tr(ar, "صغير", "Small")}, {"m", T.tr(ar, "عادي", "Normal")}, {"l", T.tr(ar, "كبير", "Large")},
                {"xl", T.tr(ar, "كبير جدًا", "Extra large")}}, "m");
        section(col, T.tr(ar, "الأرقام", "Digits"), "digits", new String[][]{
                {"app", T.tr(ar, "كما في التطبيق", "As in the app")}, {"latin", "123"}, {"arabic", "١٢٣"}}, "app");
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
            WData.put(this, "cfg_" + widgetId, cfg);
            Widgets.draw(this, AppWidgetManager.getInstance(this), kind, widgetId);
            Widgets.schedule(this);
            finish();
        });
        return scroll;
    }

    private TextView text(String s, float sp, boolean bold) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
        t.setTextColor(fg());
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

     
    private LinearLayout section(LinearLayout col, String label, String key, String[][] options, String def) {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        TextView l = text(label, 14, true);
        l.setPadding(0, dp(14), 0, dp(6));
        box.addView(l);
        HorizontalScrollView hs = new HorizontalScrollView(this);
        hs.setHorizontalScrollBarEnabled(false);
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        hs.addView(row);
        box.addView(hs);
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
        col.addView(box);
        return box;
    }

    private void paintChips(LinearLayout row, String key, String def) {
        String cur = cfg.optString(key, def);
        for (int i = 0; i < row.getChildCount(); i++) {
            TextView chip = (TextView) row.getChildAt(i);
            boolean on = cur.equals(chip.getTag());
            GradientDrawable d = new GradientDrawable();
            d.setCornerRadius(dp(20));
            if (on) d.setColor(green); else { d.setColor(0x00000000); d.setStroke(dp(1), (fg() & 0x00FFFFFF) | 0x40000000); }
            if ("accent".equals(key) && !"app".equals(chip.getTag())) {
                int sw = Look.bright(String.valueOf(chip.getTag()));
                chip.setCompoundDrawablePadding(dp(6));
                GradientDrawable dot = new GradientDrawable();
                dot.setShape(GradientDrawable.OVAL);
                dot.setColor(sw);
                dot.setStroke(dp(1), 0x33000000);
                dot.setSize(dp(14), dp(14));
                chip.setCompoundDrawablesRelativeWithIntrinsicBounds(dot, null, null, null);
            }
            chip.setBackground(d);
            chip.setTextColor(on ? Color.WHITE : fg());
        }
    }

    private void refresh() {
        if (pictureRow != null) pictureRow.setVisibility("image".equals(cfg.optString("theme", "app"))
                || ("app".equals(cfg.optString("theme", "app")) && "image".equals(WData.json(this, WData.K_PREFS).optString("theme"))) ? View.VISIBLE : View.GONE);
        try {
            Bundle o = new Bundle(AppWidgetManager.getInstance(this).getAppWidgetOptions(widgetId));
            int[] s = Render.sizeDp(o, defaultW(), defaultH());
             
            int qw = getIntent().getIntExtra("fawzPreviewW", 0), qh = getIntent().getIntExtra("fawzPreviewH", 0);
            if (qw > 0 && qh > 0) s = new int[]{qw, qh};
            o.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, s[0]);
            o.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, s[1]);
            RemoteViews rv = Render.build(this, kind, widgetId, o, cfg, System.currentTimeMillis());
            preview.removeAllViews();
            View v = rv.apply(this, preview);
            int maxW = getResources().getDisplayMetrics().widthPixels - dp(32);
            int w = Math.min(maxW, dp(s[0])), h = dp(s[1]);
            FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(w, h, Gravity.CENTER);
            preview.addView(v, lp);
            View shield = new View(this);  
            shield.setClickable(true);
            preview.addView(shield, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            ViewGroup.LayoutParams pl = preview.getLayoutParams();
            pl.height = h + dp(8);
            preview.setLayoutParams(pl);
        } catch (Throwable e) {
            android.util.Log.w("FawzWidgets", "preview failed", e);
        }
    }

    private boolean isMinimal() {
        return "mday".equals(kind) || "mnext".equals(kind) || "mdate".equals(kind) || "occasion".equals(kind);
    }

    private int defaultW() {
        switch (kind) { case "board": case "day": case "ayah": case "hadith": case "dhikr": case "prayercalendar": case "monthcalendar": case "routine": case "personal": case "fast": case "clock": case "hifz": return 320; default: return 160; }
    }

    private int defaultH() {
        switch(kind) { case "board": return 240; case "monthcalendar": case "prayercalendar": case "routine": return 300;
            case "personal": return 240; case "readinggoal": case "names": case "wudu": return 200; default: return 160; }
    }
}
