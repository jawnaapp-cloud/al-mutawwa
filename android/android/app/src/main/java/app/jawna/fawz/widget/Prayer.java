package app.jawna.fawz.widget;

import android.content.Context;
import android.icu.text.SimpleDateFormat;
import android.icu.util.ULocale;
import java.util.Calendar;
import java.util.Date;

 
final class Prayer {
    private Prayer() {}

    static final String[] AR = {"الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"};
    static final String[] EN = {"Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"};

    static String name(int i, boolean arabic) { return T.tr(arabic, AR[i], EN[i]); }

     
    static double[] day(WData.Settings s, int y, int m, int d) {
         
        double[] given = s.official.get(String.format(java.util.Locale.US, "%04d-%02d-%02d", y, m, d));
        if (given != null && given.length == 6) return given.clone();
        if (s.authority != null) {
            double[] exact = s.authority.day(y,m,d,s.adjust);
            if (exact != null) return exact;
        }
        FawzAdhan.Params p = FawzAdhan.method(s.method);
        p.rounding = "none";
        p.hanafi = "hanafi".equals(s.madhab);
        p.highLatitudeRule = "auto".equals(s.highLat) ? FawzAdhan.recommendedRule(s.lat) : s.highLat;
        for (int i = 0; i < 6; i++) p.adjustments[i] += s.adjust[i];
        FawzAdhan.Times t = FawzAdhan.compute(s.lat, s.lng, y, m, d, p);
        double[] out = new double[6];
        for (int i = 0; i < 6; i++) {
            out[i] = t.get(i);
            if (Double.isNaN(out[i])) return null;
            out[i] = (i == 1 ? Math.floor(out[i]/60000d) : Math.ceil(out[i]/60000d))*60000d;
        }
        return out;
    }

    static double[] dayOf(WData.Settings s, long ms, int offsetDays) {
        Calendar k = Calendar.getInstance(s.zoneAt(ms));
        k.setTimeInMillis(ms);
        k.add(Calendar.DAY_OF_MONTH, offsetDays);
        return day(s, k.get(Calendar.YEAR), k.get(Calendar.MONTH) + 1, k.get(Calendar.DAY_OF_MONTH));
    }

     
    static final class Moment {
        double[] today;
        int nextIndex;
        long nextAt, prevAt;
         
        long adhanAt;
        boolean jumua;
         
        int iqIndex = -1;
        long iqAt, iqAdhan;
         
        long nextIqAt = -1;

        long target() { return iqIndex >= 0 ? iqAt : nextAt; }
    }

    static Moment moment(WData.Settings s, long now) {
        double[] y = dayOf(s, now, -1), t = dayOf(s, now, 0), tm = dayOf(s, now, 1);
        if (y == null || t == null || tm == null) return null;
        double[] all = new double[18];
        System.arraycopy(y, 0, all, 0, 6);
        System.arraycopy(t, 0, all, 6, 6);
        System.arraycopy(tm, 0, all, 12, 6);
        for (int i = 1; i < 18; i++) {
            long eff = (long) all[i];
            boolean jm = false;
            if (i % 6 == 2) { long j = jumuaAt(s, eff); if (j > eff) { eff = j; jm = true; } }  
            if (eff > now) {
                Moment m = new Moment();
                m.today = t;
                m.nextIndex = i % 6;
                m.nextAt = eff;
                m.adhanAt = (long) all[i];
                m.jumua = jm;
                m.prevAt = (long) all[i - 1];
                long ia = iqamaAt(s, (i - 1) % 6, (long) all[i - 1]);
                if (ia > now) { m.iqIndex = (i - 1) % 6; m.iqAt = ia; m.iqAdhan = (long) all[i - 1]; }
                m.nextIqAt = jm ? -1 : iqamaAt(s, m.nextIndex, m.adhanAt);
                return m;
            }
        }
        return null;
    }

     
    static long nextPrayerAt(WData.Settings s, long now) {
        Moment m = moment(s, now);
        return m == null ? -1 : m.iqIndex >= 0 ? Math.min(m.iqAt, m.nextAt) : m.nextAt;
    }

     
    static boolean friday(long ms) { return friday(ms, java.util.TimeZone.getDefault()); }
    static boolean friday(long ms, java.util.TimeZone zone) { Calendar k = Calendar.getInstance(zone); k.setTimeInMillis(ms); return k.get(Calendar.DAY_OF_WEEK) == Calendar.FRIDAY; }

     
    static long jumuaAt(WData.Settings s, long dhuhr) {
        if (s.jumua < 0 || !friday(dhuhr, s.zoneAt(dhuhr))) return -1;
        return fixedTime(s, dhuhr, s.jumua);
    }

    private static long fixedTime(WData.Settings s, long adhan, int minutes) {
        Calendar k = Calendar.getInstance(s.zoneAt(adhan)); k.setTimeInMillis(adhan);
        k.set(Calendar.HOUR_OF_DAY, minutes / 60); k.set(Calendar.MINUTE, minutes % 60); k.set(Calendar.SECOND, 0); k.set(Calendar.MILLISECOND, 0);
        return k.getTimeInMillis();
    }

     
    static long iqamaAt(WData.Settings s, int i, long adhan) {
        if (!s.iqOn || i == 1 || (i == 2 && friday(adhan, s.zoneAt(adhan)))) return -1;
        if (s.fixedIqama[i] >= 0) return fixedTime(s, adhan, s.fixedIqama[i]);
        if (s.iqama[i] <= 0) return -1;
        return adhan + s.iqama[i] * 60_000L;
    }

     
    static String pname(int i, long at, boolean arabic) { return i == 2 && friday(at) ? (T.tr(arabic, "الجمعة", "Jumuah")) : name(i, arabic); }

     
    static String title(Moment m, boolean arabic) { return m.iqIndex >= 0 ? pname(m.iqIndex, m.iqAdhan, arabic) : pname(m.nextIndex, m.adhanAt, arabic); }

     
    static String headline(Moment m, boolean arabic) {
        if (m.iqIndex >= 0) return T.tr(arabic, "الإقامة بعد", "Iqama in");
        if (m.jumua) return T.tr(arabic, "خطبة الجمعة بعد", "Jumuah khutbah in");
        return T.tr(arabic, "الصلاة القادمة", "Next prayer");
    }

     
    static String inLabel(Moment m, boolean arabic) {
        if (m.iqIndex >= 0) return T.tr(arabic, "إقامة %1$s بعد ", "%1$s iqama in ", title(m, arabic));
        if (m.jumua) return T.tr(arabic, "خطبة الجمعة بعد ", "Jumuah khutbah in ");
        String n = title(m, arabic);
        return T.tr(arabic, "%1$s بعد ", "%1$s in ", n);
    }

     
    static String subline(Context c, Look look, Moment m, boolean withIqama) {
        if (m.iqIndex >= 0) return (T.t(look, "الإقامة ", "Iqama ")) + time(c, look, m.iqAt);
        if (m.jumua) return (T.t(look, "الخطبة ", "Khutbah ")) + time(c, look, m.nextAt);
        String t = time(c, look, m.nextAt);
        return withIqama && m.nextIqAt > 0 ? t + " · " + (T.t(look, "الإقامة ", "Iqama ")) + shortTime(c, look, m.nextIqAt) : t;
    }

     
    static ULocale locale(Look look) {
        return new ULocale(look.lang + "@numbers=" + (look.arabicDigits ? "arab" : "latn"));  
    }

    static boolean uses24h(Context c, WData.Settings s) {
        if ("24".equals(s.clock)) return true;
        if ("12".equals(s.clock)) return false;
        return android.text.format.DateFormat.is24HourFormat(c);
    }

    static String fmt(String pattern, ULocale loc, long ms) {
        SimpleDateFormat f = new SimpleDateFormat(pattern, loc);
        f.setTimeZone(WData.icuTz());
        return f.format(new Date(ms));
    }

    private static String prayerClock(Look look, String pattern, ULocale loc, long ms) {
        SimpleDateFormat f = new SimpleDateFormat(pattern, loc);
         
        f.setTimeZone(android.icu.util.TimeZone.getTimeZone("UTC"));
        ms += look.settings.zoneAt(ms).getOffset(ms);
        return f.format(new Date(ms));
    }

    static String time(Context c, Look look, long ms) {
        return prayerClock(look, uses24h(c, look.settings) ? "HH:mm" : "h:mm a", locale(look), ms);
    }

    static String shortTime(Context c, Look look, long ms) {
        return prayerClock(look, uses24h(c, look.settings) ? "HH:mm" : "h:mm", locale(look), ms);
    }

    static String weekday(Look look, long ms) { return fmt("EEEE", locale(look), ms); }

    static String gregorian(Look look, long ms) { return fmt("d MMMM y", locale(look), ms); }

    static final String[] HIJRI_AR = {"محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"};
    static final String[] HIJRI_EN = {"Muharram", "Safar", "Rabi al-Awwal", "Rabi al-Thani", "Jumada al-Awwal", "Jumada al-Thani", "Rajab", "Shaban", "Ramadan", "Shawwal", "Dhu al-Qadah", "Dhu al-Hijjah"};

     
    static long hijriDate(long ms, int adjustment) {
        Calendar day = Calendar.getInstance();
        day.setTimeInMillis(ms);
        day.add(Calendar.DATE, adjustment);
        return day.getTimeInMillis();
    }

    static String[] hijri(Look look, long ms) {
        ms = hijriDate(ms, look.settings.hijriAdjust);
        ULocale loc = new ULocale((look.arabic ? "ar" : "en") + "@calendar=islamic-umalqura;numbers=" + (look.arabicDigits ? "arab" : "latn"));
        String y = fmt("y", loc, ms);
         
        int mi = Math.max(0, Math.min(11, Integer.parseInt(fmt("M", new ULocale("en@calendar=islamic-umalqura;numbers=latn"), ms).replaceAll("[^0-9]", "")) - 1));
        String m = look.arabic ? fmt("MMMM", loc, ms) : T.t(look, HIJRI_AR[mi], HIJRI_EN[mi]);  
        return new String[]{fmt("d", loc, ms), m, look.arabic ? y + " هـ" : y + " " + T.t(look, "هـ", "AH")};
    }

    static String hijriLine(Look look, long ms) {
        String[] h = hijri(look, ms);
        return h[0] + " " + h[1] + " " + h[2];
    }

    static String num(long n, Look look) {
        String s = String.valueOf(n);
        if (!look.arabicDigits) return s;
        StringBuilder b = new StringBuilder();
        for (char ch : s.toCharArray()) b.append(ch >= '0' && ch <= '9' ? (char) ('٠' + (ch - '0')) : ch);
        return b.toString();
    }
}
