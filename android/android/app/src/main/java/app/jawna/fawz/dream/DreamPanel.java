package app.jawna.fawz.dream;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.os.BatteryManager;
import android.content.Intent;
import android.content.IntentFilter;
import android.graphics.*;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.text.SpannableString;
import android.text.Layout;
import android.text.StaticLayout;
import android.text.TextPaint;
import android.util.TypedValue;
import android.text.Spanned;
import android.text.style.*;
import org.json.JSONObject;
import android.view.Gravity;
import android.view.View;
import android.widget.*;
import java.util.Date;
import java.util.Locale;
import app.jawna.fawz.widget.DreamData;

 
public class DreamPanel extends FrameLayout {
    private final Handler handler = new Handler(Looper.getMainLooper());
    private LinearLayout block;
    private TextView clock, date, hijri, prayer, prayerTime, countdown, iqama, line, battery, footer;
    private static final int GOLD = 0xFFF2B85B, CREAM = 0xFFD8D2C8;
    private DreamData data;
    private boolean active, arabicDigits;
    private long nextPrayer, rotateAt, minute = -1;
    private int step;
    private boolean television;
    private LinearLayout prayerRow;
    private int dp(int value) { return Math.round(value * getResources().getDisplayMetrics().density); }
    private TextView text(int size, int color) {
        TextView t = new TextView(getContext()); t.setTextSize(size); t.setTextColor(color); t.setGravity(Gravity.CENTER);
        block.addView(t, new LinearLayout.LayoutParams(-1, -2)); return t;
    }
    public DreamPanel(Context context) {
        this(context, false);
    }
    public DreamPanel(Context context, boolean tv) {
        super(context);
        television = tv || (context.getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_TYPE_MASK) == android.content.res.Configuration.UI_MODE_TYPE_TELEVISION;
        data = new DreamData(getContext());
        FrameLayout root = this; root.setBackgroundColor(0xFF000000);
        block = new LinearLayout(getContext()); block.setOrientation(LinearLayout.VERTICAL); block.setGravity(Gravity.CENTER);
        block.setPadding(dp(12), dp(16), dp(12), dp(16));
        block.setLayoutDirection(data.arabic ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(-1, -1, Gravity.CENTER);
        lp.setMargins(dp(20), dp(20), dp(20), dp(20)); root.addView(block, lp);
         
        space(1.5f);
        clock = text(72, GOLD); clock.setTypeface(Typeface.DEFAULT, Typeface.BOLD); glow(clock);
        date = text(18, CREAM); hijri = text(16, CREAM);
        space(.8f);
        prayer = text(24, CREAM); prayerTime = text(26, CREAM);
        countdown = text(44, GOLD); countdown.setTypeface(Typeface.DEFAULT, Typeface.BOLD); glow(countdown);
        countdown.setTextDirection(View.TEXT_DIRECTION_LTR);
        iqama = text(15, CREAM); iqama.setVisibility(View.GONE);
        if (television) {
            prayerRow = new LinearLayout(context); prayerRow.setGravity(Gravity.CENTER);
            block.addView(prayerRow, new LinearLayout.LayoutParams(-1, dp(62)));
        }
        space(.8f);
        line = new TextView(context) {
            @Override protected void onMeasure(int widthSpec, int heightSpec) {
                int width = View.MeasureSpec.getSize(widthSpec) - getCompoundPaddingLeft() - getCompoundPaddingRight();
                if (width > 0) {
                    TextPaint paint = new TextPaint(getPaint());
                    int size = 24;
                    for (; size > 14; size--) {
                        paint.setTextSize(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, size, getResources().getDisplayMetrics()));
                        StaticLayout layout = StaticLayout.Builder.obtain(getText(), 0, getText().length(), paint, width)
                                .setAlignment(Layout.Alignment.ALIGN_CENTER)
                                .setTextDirection(android.text.TextDirectionHeuristics.FIRSTSTRONG_RTL)
                                .setIncludePad(getIncludeFontPadding()).build();
                        if (layout.getLineCount() <= 5) break;
                    }
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, size);
                }
                super.onMeasure(widthSpec, heightSpec);
            }
        };
        line.setTextColor(GOLD); line.setGravity(Gravity.CENTER);
        line.setMaxLines(5); line.setMinLines(3); line.setEllipsize(null);
        block.addView(line, new LinearLayout.LayoutParams(-1, -2));
        line.setPadding(dp(14), dp(18), dp(14), dp(18)); line.setBackground(new StarBand());
         
        space(.6f);
        battery = text(14, 0xFFB8AC95);
        space(.35f);
        LinearLayout foot = new LinearLayout(context); foot.setGravity(Gravity.CENTER);
        ImageView icon = new ImageView(context); icon.setImageResource(app.jawna.fawz.R.mipmap.ic_launcher);
        GradientDrawable round = new GradientDrawable(); round.setColor(0xFF000000); round.setCornerRadius(dp(5));
        icon.setBackground(round); icon.setClipToOutline(true);
        LinearLayout.LayoutParams iconLp = new LinearLayout.LayoutParams(dp(20), dp(20)); iconLp.setMargins(dp(6), 0, dp(6), 0);
        foot.addView(icon, iconLp); footer = new TextView(context); footer.setTextSize(14); footer.setTextColor(0xFF9E978B);
        foot.addView(footer); block.addView(foot, new LinearLayout.LayoutParams(-1, -2));
         
        root.addOnLayoutChangeListener((v, l, t, rr, b, ol, ot, orr, ob) -> {
            int available = Math.max(1, root.getHeight() - dp(40));
            int desired = Math.max(available, dp(television ? 640 : 700));
            if (block.getLayoutParams().height != desired) {
                block.getLayoutParams().height = desired; block.requestLayout();
            }
            float scale = Math.min(1f, available / (float)desired);
            block.setScaleX(scale); block.setScaleY(scale);
            if (television) {
                int width = Math.round((root.getWidth() - dp(40)) / scale);
                if (block.getLayoutParams().width != width) { block.getLayoutParams().width = width; block.requestLayout(); }
            }
        });
    }
    private void space(float weight) { block.addView(new View(getContext()), new LinearLayout.LayoutParams(1, 0, weight)); }
    private void glow(TextView view) { view.setShadowLayer(dp(5), 0, 0, 0x55F2B85B); }
     
    private String digits(String value) {
        StringBuilder out = new StringBuilder();
        for (char c : value.toCharArray()) {
            int n = c >= '0' && c <= '9' ? c - '0' : c >= '٠' && c <= '٩' ? c - '٠' : c >= '۰' && c <= '۹' ? c - '۰' : -1;
            out.append(n < 0 ? c : (char)((arabicDigits ? '٠' : '0') + n));
        }
        return out.toString();
    }
    private CharSequence accent(String value, int start, int end, boolean bold) {
        SpannableString span = new SpannableString(value);
        span.setSpan(new ForegroundColorSpan(GOLD), start, end, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        if (bold) span.setSpan(new StyleSpan(Typeface.BOLD), start, end, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        return span;
    }
     
    private void showIqama(java.text.DateFormat fmt) {
        iqama.setVisibility(View.GONE);
        if (nextPrayer <= 0) return;
        try {
            JSONObject settings = new JSONObject(getContext().getSharedPreferences("fawz_widgets", Context.MODE_PRIVATE).getString("settings", "{}"));
            JSONObject q = settings.optJSONObject("iqama");
            if (q == null || !q.optBoolean("on", true)) return;
            String[] names = new String[5]; { String[] na = {"الفجر", "الظهر", "العصر", "المغرب", "العشاء"}, ne = {"Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"}; for (int k = 0; k < 5; k++) names[k] = app.jawna.fawz.widget.T.tr(data.arabic, na[k], ne[k]); }  
            String[] keys = {"fajr", "dhuhr", "asr", "maghrib", "isha"};
            java.util.Calendar day = java.util.Calendar.getInstance(); day.setTimeInMillis(nextPrayer);
            for (int i = 0; i < names.length; i++) if (names[i].equals(data.prayer)) {
                int offset = q.optInt(keys[i], 0);
                if (offset <= 0 || (i == 1 && day.get(java.util.Calendar.DAY_OF_WEEK) == java.util.Calendar.FRIDAY)) return;
                iqama.setText(digits((app.jawna.fawz.widget.T.tr(data.arabic, "🕌 الإقامة: ", "🕌 Iqama: ")) + fmt.format(new Date(nextPrayer + offset * 60000L))));
                iqama.setVisibility(View.VISIBLE); return;
            }
        } catch (Exception ignored) { }
    }
     
    private final class StarBand extends Drawable {
        private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        @Override public void draw(Canvas canvas) {
            canvas.drawColor(Color.BLACK); paint.setColor(0x1FF2B85B); paint.setStyle(Paint.Style.STROKE); paint.setStrokeWidth(dp(1));
            int cell = dp(48); float radius = cell * .48f;
            int save = canvas.save(); canvas.clipRect(getBounds());
            for (int y = getBounds().top; y < getBounds().bottom + cell; y += cell)
                for (int x = getBounds().left; x < getBounds().right + cell; x += cell) {
                    Path star = new Path();
                    for (int i = 0; i < 16; i++) {
                        double angle = i * Math.PI / 8; float r = i % 2 == 0 ? radius : radius * .54f;
                        float px = x + (float)Math.cos(angle) * r, py = y + (float)Math.sin(angle) * r;
                        if (i == 0) star.moveTo(px, py); else star.lineTo(px, py);
                    }
                    star.close(); canvas.drawPath(star, paint);
                    canvas.drawLine(x + radius, y, x + cell - radius, y, paint);
                    canvas.drawLine(x, y + radius, x, y + cell - radius, paint);
                }
            canvas.restoreToCount(save);
        }
        @Override public void setAlpha(int alpha) { }
        @Override public void setColorFilter(ColorFilter filter) { }
        @Override public int getOpacity() { return PixelFormat.OPAQUE; }
    }

    public View content() { return block; }
    public void start() {
        arabicDigits = "arabic".equals(getContext().getSharedPreferences("fawz_dream", Context.MODE_PRIVATE).getString("digits", "latin"));
        active = true; minute = -1; nextPrayer = 0; rotateAt = 0;
        handler.removeCallbacks(tick); handler.post(tick);
    }
    private final Runnable tick = new Runnable() { public void run() {
        if (!active || block == null) return;
        long now = System.currentTimeMillis(), elapsed = SystemClock.elapsedRealtime();
        if (minute != now / 60000 || (nextPrayer > 0 && nextPrayer <= now)) {
            minute = now / 60000; data = new DreamData(getContext()); data.update(now); nextPrayer = data.next;
            block.setLayoutDirection(data.arabic ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
             
            Locale locale = data.arabic ? new Locale("ar") : Locale.US;
            block.setTextDirection(data.arabic ? View.TEXT_DIRECTION_RTL : View.TEXT_DIRECTION_LTR);
            String pattern = android.text.format.DateFormat.is24HourFormat(getContext()) ? "HH:mm" : "hh:mm a";
            java.text.DateFormat fmt = new java.text.SimpleDateFormat(pattern, locale);
            String clockText = digits(fmt.format(new Date(now)));
            SpannableString clockSpan = new SpannableString(clockText);
            int suffix = clockText.lastIndexOf(' ');
            if (suffix >= 0) clockSpan.setSpan(new RelativeSizeSpan(.42f), suffix, clockText.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
            clock.setText(clockSpan);
            date.setText(digits(new java.text.SimpleDateFormat(data.arabic ? "EEEE، d MMMM yyyy" : "EEEE, d MMMM yyyy", locale).format(new Date(now))));
            String hijriText = "☾ " + digits(data.date(now).split("\n", 2)[0]);
            hijri.setText(accent(hijriText, 0, 1, false));
            String prefix = app.jawna.fawz.widget.T.tr(data.arabic, "الصلاة القادمة: ", "Next prayer: ");
            String title = nextPrayer > 0 ? prefix + data.prayer : (app.jawna.fawz.widget.T.tr(data.arabic, "مواقيت الصلاة غير متاحة", "Prayer times unavailable"));
            prayer.setText(nextPrayer > 0 ? accent(title, prefix.length(), title.length(), true) : title);
            prayerTime.setText(nextPrayer > 0 ? digits(fmt.format(new Date(nextPrayer))) : "");
            showIqama(fmt);
            if (prayerRow != null) {
                prayerRow.removeAllViews();
                long[] times = data.today(now);
                String[] names = new String[5]; { String[] na = {"الفجر", "الظهر", "العصر", "المغرب", "العشاء"}, ne = {"Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"}; for (int k = 0; k < 5; k++) names[k] = app.jawna.fawz.widget.T.tr(data.arabic, na[k], ne[k]); }  
                for (int i = 0; i < names.length; i++) {
                    TextView cell = new TextView(getContext()); cell.setGravity(Gravity.CENTER); cell.setTextSize(19);
                    boolean upcoming = nextPrayer > 0 && names[i].equals(data.prayer);
                    cell.setTextColor(upcoming ? GOLD : CREAM);
                    cell.setTypeface(Typeface.DEFAULT, upcoming ? Typeface.BOLD : Typeface.NORMAL);
                    cell.setText(names[i] + "\n" + (times[i] > 0 ? digits(fmt.format(new Date(times[i]))) : "—"));
                    if (upcoming) { GradientDrawable bg = new GradientDrawable(); bg.setColor(0x22111111); bg.setCornerRadius(dp(8)); bg.setStroke(dp(1), GOLD); cell.setBackground(bg); }
                    prayerRow.addView(cell, new LinearLayout.LayoutParams(0, -1, 1));
                }
            }
            footer.setText(app.jawna.fawz.widget.T.tr(data.arabic, "تطبيق المطوع", "Fawz app"));
            Intent b = getContext().registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
            if (b != null) {
                int level = b.getIntExtra(BatteryManager.EXTRA_LEVEL, -1), scale = b.getIntExtra(BatteryManager.EXTRA_SCALE, 100);
                String batteryText = digits((b.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) != 0 ? "⚡ " : "") + (level >= 0 && scale > 0 ? (level * 100 / scale) + (data.arabic ? "٪" : "%") : ""));
                battery.setText(batteryText.startsWith("⚡") ? accent(batteryText, 0, 1, false) : batteryText);
            }
        }
        long seconds = Math.max(0, (nextPrayer - now + 999) / 1000);
        countdown.setText(nextPrayer > 0 ? digits(String.format(Locale.US, "%02d:%02d:%02d", seconds / 3600, seconds / 60 % 60, seconds % 60)) : "—");
        if (elapsed >= rotateAt) {
            rotateAt = elapsed + 30000;
             
            int currentStep = step++; String raw = data.line(now, currentStep);
            boolean ayah = currentStep % 2 == 0 && !raw.isEmpty() && !raw.equals(data.line(now, currentStep + 1));
            final String content = digits(ayah && !raw.contains("﴿") ? "﴿ " + raw + " ﴾" : raw);
            line.animate().alpha(0).setDuration(500).withEndAction(() -> { if (active) { line.setText(content); line.animate().alpha(1).setDuration(700).start(); } }).start();
        }
        handler.postDelayed(this, 1000 - System.currentTimeMillis() % 1000);
    }};
    public void stop() { active = false; handler.removeCallbacksAndMessages(null); if (line != null) line.animate().cancel(); }
    @Override protected void onDetachedFromWindow() { stop(); super.onDetachedFromWindow(); }
}
