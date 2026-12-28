package app.jawna.fawz.widget;

import android.icu.util.IslamicCalendar;
import android.icu.util.ULocale;
import java.util.Calendar;



final class Occasions {
    private Occasions() {}

    static final String[] KEYS = {"auto", "ramadan", "fitr", "arafah", "adha", "newYear", "ashura", "white", "monThu"};
    private static final String[] MAJORS = {"ramadan", "fitr", "arafah", "adha", "newYear", "ashura"};

    static final class Info {
        String name;
        long date;       
        int days;        
        int ramadanDay;  
    }

    static String name(String key, int weekday, boolean ar) {
        switch (key) {
            case "ramadan": return T.tr(ar, "رمضان", "Ramadan");
            case "fitr": return T.tr(ar, "عيد الفطر", "Eid al-Fitr");
            case "arafah": return T.tr(ar, "يوم عرفة", "Day of Arafah");
            case "adha": return T.tr(ar, "عيد الأضحى", "Eid al-Adha");
            case "newYear": return T.tr(ar, "رأس السنة الهجرية", "Islamic New Year");
            case "ashura": return T.tr(ar, "عاشوراء", "Ashura");
            case "white": return T.tr(ar, "الأيام البيض", "White days");
            case "monThu": return weekday == Calendar.THURSDAY ? (T.tr(ar, "صيام الخميس", "Thursday fast")) : (T.tr(ar, "صيام الاثنين", "Monday fast"));
            default: return "";
        }
    }

     
    private static boolean matches(String key, int m, int d, int w) {
        boolean forbidden = (m == 10 && d == 1) || (m == 12 && d >= 10 && d <= 13);
        switch (key) {
            case "ramadan": return m == 9 && d == 1;
            case "fitr": return m == 10 && d == 1;
            case "arafah": return m == 12 && d == 9;
            case "adha": return m == 12 && d == 10;
            case "newYear": return m == 1 && d == 1;
            case "ashura": return m == 1 && d == 10;
            case "white": return d >= 13 && d <= 15 && !forbidden;
            case "monThu": return (w == Calendar.MONDAY || w == Calendar.THURSDAY) && m != 9 && !forbidden;
            default: return false;
        }
    }

    private static int[] hijri(IslamicCalendar h, long ms) {
        h.setTimeInMillis(ms);
        return new int[]{h.get(IslamicCalendar.MONTH) + 1, h.get(IslamicCalendar.DAY_OF_MONTH)};
    }

    static long startOfDay(long ms) {
        Calendar k = Calendar.getInstance();
        k.setTimeInMillis(ms);
        k.set(Calendar.HOUR_OF_DAY, 0); k.set(Calendar.MINUTE, 0); k.set(Calendar.SECOND, 0); k.set(Calendar.MILLISECOND, 0);
        return k.getTimeInMillis();
    }

    static Info next(String choice, long now, boolean ar, int adjustment) {
        IslamicCalendar h = new IslamicCalendar(WData.icuTz(), ULocale.ENGLISH);
        h.setCalculationType(IslamicCalendar.CalculationType.ISLAMIC_UMALQURA);
        long today = startOfDay(now);
        int[] th = hijri(h, Prayer.hijriDate(today + 12 * 3600_000L, adjustment));
        if (("ramadan".equals(choice) || "auto".equals(choice)) && th[0] == 9) {
            Info eid = next("fitr", now, ar, adjustment);
            if (eid != null) { eid.name = name("ramadan", 0, ar); eid.ramadanDay = th[1]; return eid; }
        }
        String[] wanted = "auto".equals(choice) ? MAJORS : new String[]{choice};
        Calendar k = Calendar.getInstance();
        k.setTimeInMillis(today);
        for (int i = 0; i < 400; i++) {
            long day = k.getTimeInMillis();
            int[] hd = hijri(h, Prayer.hijriDate(day + 12 * 3600_000L, adjustment));
            int w = k.get(Calendar.DAY_OF_WEEK);
            for (String key : wanted) {
                if (matches(key, hd[0], hd[1], w)) {
                    Info o = new Info();
                    o.name = name(key, w, ar);
                    o.date = day;
                    o.days = i;
                    return o;
                }
            }
            k.add(Calendar.DAY_OF_MONTH, 1);
        }
        return null;
    }

     
    static String months(int n, Look look) {
        if (!look.arabic) return n == 1 ? T.t(look, "%1$s شهر", "%1$s month", Prayer.num(n, look)) : T.t(look, "%1$s أشهر", "%1$s months", Prayer.num(n, look));
        if (n == 1) return "شهر";
        if (n == 2) return "شهرين";
        return Prayer.num(n, look) + (n <= 10 ? " أشهر" : " شهرًا");
    }

    static String days(int n, Look look) {
        if (!look.arabic) return n == 1 ? T.t(look, "%1$s يوم", "%1$s day", Prayer.num(n, look)) : T.t(look, "%1$s أيام", "%1$s days", Prayer.num(n, look));
        if (n == 1) return "يوم";
        if (n == 2) return "يومين";
        return Prayer.num(n, look) + (n <= 10 ? " أيام" : " يومًا");
    }

    static String dayUnit(int n, boolean ar) {
        if (!ar) return n == 1 ? T.tr(false, "يوم", "day") : T.tr(false, "أيام", "days");
        return n >= 3 && n <= 10 ? "أيام" : "يومًا";
    }

     
    static String until(Info o, long now, Look look) {
        if (o.days == 0) return T.t(look, "اليوم", "Today");
        if (o.days == 1) return T.t(look, "غدًا", "Tomorrow");
        Calendar a = Calendar.getInstance();
        a.setTimeInMillis(startOfDay(now));
        int mo = 0;
        while (true) {
            Calendar b = (Calendar) a.clone();
            b.add(Calendar.MONTH, mo + 1);
            if (b.getTimeInMillis() > o.date) break;
            mo++;
        }
        Calendar base = (Calendar) a.clone();
        base.add(Calendar.MONTH, mo);
        int dd = (int) Math.round((o.date - base.getTimeInMillis()) / 86_400_000.0);
        StringBuilder s = new StringBuilder(T.t(look, "بعد ", "in "));
        if (mo > 0) s.append(months(mo, look));
        if (dd > 0) { if (mo > 0) s.append(T.t(look, " و", " ")); s.append(days(dd, look)); }
        return s.toString();
    }

    static String ramadanLine(int day, Look look) {
        return look.arabic ? "اليوم " + Prayer.num(day, look) + " من رمضان" : T.t(look, "اليوم %1$s من رمضان", "Day %1$s of Ramadan", Prayer.num(day, look));
    }

     
    static String shortDate(long ms, Look look) {
        return Prayer.fmt("yyyy/MM/dd", Prayer.locale(look), ms);
    }
}
