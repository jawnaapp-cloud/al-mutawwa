package app.jawna.fawz.widget;

/**
 * Prayer times for the home-screen widgets: a line-by-line Java port of adhan-js 4.4.6 (MIT License,
 * (c) Batoul Apps, https://github.com/batoulapps/adhan-js), the exact library and version the web app
 * loads (/alarm/adhan.min.js), so the widgets show the same minutes as the app.
 *
 * Times are epoch milliseconds (double, NaN = no time, like an invalid JS Date). The date is a civil
 * y/m/d (the device's local date, as the web app passes local noon). Only what the app uses is ported:
 * the 10 methods, madhab, high-latitude rule (auto = recommended), per-prayer adjustments, rounding,
 * Moonsighting Committee twilight, polar circle resolution (the app keeps Unresolved).
 */
public final class FawzAdhan {
    private FawzAdhan() {}

     
    public static final class Params {
        public String method = "Other";
        public double fajrAngle, ishaAngle, maghribAngle;  
        public int ishaInterval;
        public boolean hanafi;
        public String highLatitudeRule = "middleofthenight";
         
        public final int[] adjustments = new int[6];
        public final int[] methodAdjustments = new int[6];
        public String rounding = "nearest";
        public String shafaq = "general";
        public String polarCircleResolution = "Unresolved";

        Params(String method, double fajr, double isha, int interval, double maghrib) {
            this.method = method; fajrAngle = fajr; ishaAngle = isha; ishaInterval = interval; maghribAngle = maghrib;
        }

        double[] nightPortions() {
            switch (highLatitudeRule) {
                case "seventhofthenight": return new double[]{1.0 / 7, 1.0 / 7};
                case "twilightangle": return new double[]{fajrAngle / 60, ishaAngle / 60};
                default: return new double[]{.5, .5};
            }
        }
    }

     
    public static Params method(String id) {
        Params p;
        switch (id == null ? "" : id) {
            case "MuslimWorldLeague": p = new Params(id, 18, 17, 0, 0); p.methodAdjustments[2] = 1; return p;
            case "Egyptian": p = new Params(id, 19.5, 17.5, 0, 0); p.methodAdjustments[2] = 1; return p;
            case "Karachi": p = new Params(id, 18, 18, 0, 0); p.methodAdjustments[2] = 1; return p;
            case "UmmAlQura": return new Params(id, 18.5, 0, 90, 0);
            case "MoonsightingCommittee": p = new Params(id, 18, 18, 0, 0); p.methodAdjustments[2] = 5; p.methodAdjustments[4] = 3; return p;
            case "NorthAmerica": p = new Params(id, 15, 15, 0, 0); p.methodAdjustments[2] = 1; return p;
            case "Kuwait": return new Params(id, 18, 17.5, 0, 0);
            case "Qatar": return new Params(id, 18, 0, 90, 0);
            case "Singapore": p = new Params(id, 20, 18, 0, 0); p.methodAdjustments[2] = 1; p.rounding = "up"; return p;
            case "Tehran": return new Params(id, 17.7, 14, 0, 4.5);
            case "Turkey":
                p = new Params(id, 18, 17, 0, 0);
                p.methodAdjustments[1] = -7; p.methodAdjustments[2] = 5; p.methodAdjustments[3] = 4; p.methodAdjustments[4] = 7;
                return p;
            default:
                p = new Params("Dubai", 18.2, 18.2, 0, 0);
                p.methodAdjustments[1] = -3; p.methodAdjustments[2] = 3; p.methodAdjustments[3] = 3; p.methodAdjustments[4] = 3;
                return p;
        }
    }

     
    public static String recommendedRule(double latitude) {
        return latitude > 48 ? "seventhofthenight" : "middleofthenight";
    }

     
    public static final class Times {
        public double fajr, sunrise, dhuhr, asr, sunset, maghrib, isha;

        public double get(int i) {
            switch (i) { case 0: return fajr; case 1: return sunrise; case 2: return dhuhr; case 3: return asr; case 4: return maghrib; default: return isha; }
        }
    }

     
     
    static long epochDay(int y, int m, int d) {
         
        y += Math.floorDiv(m - 1, 12);
        m = Math.floorMod(m - 1, 12) + 1;
        long yy = m <= 2 ? y - 1 : y;
        long era = Math.floorDiv(yy, 400);
        long yoe = yy - era * 400;
        long mp = (m + 9) % 12;
        long doy = (153 * mp + 2) / 5;
        long doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
        return era * 146097 + doe - 719468 + (d - 1);
    }

     
    static int[] civil(long z) {
        z += 719468;
        long era = Math.floorDiv(z, 146097);
        long doe = z - era * 146097;
        long yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
        long y = yoe + era * 400;
        long doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
        long mp = (5 * doy + 2) / 153;
        long d = doy - (153 * mp + 2) / 5 + 1;
        long m = mp < 10 ? mp + 3 : mp - 9;
        return new int[]{(int) (m <= 2 ? y + 1 : y), (int) m, (int) d};
    }

     
    static double clip(double ms) {
        if (Double.isNaN(ms) || Double.isInfinite(ms) || Math.abs(ms) > 8.64e15) return Double.NaN;
        return ms < 0 ? Math.ceil(ms) : Math.floor(ms);
    }

     
    static double addSeconds(double t, double s) { return clip(t + 1000 * s); }

    static double addMinutes(double t, double m) { return addSeconds(t, 60 * m); }

     
    static double utcDate(double hours, int y, int m, int d) {
        if (Double.isNaN(hours) || Double.isInfinite(hours)) return Double.NaN;
        double h = Math.floor(hours);
        double min = Math.floor(60 * (hours - h));
        double sec = Math.floor(60 * (hours - (h + min / 60)) * 60);
        return clip(epochDay(y, m, d) * 86400000.0 + h * 3600000 + min * 60000 + sec * 1000);
    }

     
    static double roundedMinute(double t, String rounding) {
        if (Double.isNaN(t)) return t;
        long secs = (long) Math.floor(t / 1000);
        int n = (int) Math.floorMod(secs, 60L);
        int offset = n >= 30 ? 60 - n : -n;
        if ("up".equals(rounding)) offset = 60 - n;
        else if ("none".equals(rounding)) offset = 0;
        return addSeconds(t, offset);
    }

    static boolean leap(int y) { return y % 4 == 0 && (y % 100 != 0 || y % 400 == 0); }

    static int dayOfYear(int y, int m, int d) {
        int[] len = {31, leap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
        int e = 0;
        for (int r = 0; r < m - 1; r++) e += len[r];
        return e + d;
    }

     
    static double rad(double t) { return t * Math.PI / 180; }
    static double deg(double t) { return 180 * t / Math.PI; }
    static double norm(double t, double e) { return t - e * Math.floor(t / e); }
    static double unwind(double t) { return norm(t, 360); }

    static double meanSolarLongitude(double T) { return unwind(280.4664567 + 36000.76983 * T + 3032e-7 * Math.pow(T, 2)); }
    static double meanLunarLongitude(double T) { return unwind(218.3165 + 481267.8813 * T); }
    static double ascendingLunarNodeLongitude(double T) { return unwind(125.04452 - 1934.136261 * T + .0020708 * Math.pow(T, 2) + Math.pow(T, 3) / 45e4); }
    static double meanSolarAnomaly(double T) { return unwind(357.52911 + 35999.05029 * T - 1537e-7 * Math.pow(T, 2)); }

    static double solarEquationOfTheCenter(double T, double M) {
        double r = rad(M);
        return (1.914602 - .004817 * T - 14e-6 * Math.pow(T, 2)) * Math.sin(r) + (.019993 - 101e-6 * T) * Math.sin(2 * r) + 289e-6 * Math.sin(3 * r);
    }

    static double apparentSolarLongitude(double T, double L0) {
        double r = 125.04 - 1934.136 * T;
        return unwind(L0 + solarEquationOfTheCenter(T, meanSolarAnomaly(T)) - .00569 - .00478 * Math.sin(rad(r)));
    }

    static double meanObliquityOfTheEcliptic(double T) { return 23.439291 - .013004167 * T - 1.639e-7 * Math.pow(T, 2) + 5.036e-7 * Math.pow(T, 3); }

    static double apparentObliquityOfTheEcliptic(double T, double e0) {
        double n = 125.04 - 1934.136 * T;
        return e0 + .00256 * Math.cos(rad(n));
    }

    static double meanSiderealTime(double T) {
        return unwind(280.46061837 + 360.98564736629 * (36525 * T + 2451545 - 2451545) + 387933e-9 * Math.pow(T, 2) - Math.pow(T, 3) / 3871e4);
    }

    static double nutationInLongitude(double L0, double Lp, double om) {
        return -17.2 / 3600 * Math.sin(rad(om)) - 1.32 / 3600 * Math.sin(2 * rad(L0)) - .23 / 3600 * Math.sin(2 * rad(Lp)) + .21 / 3600 * Math.sin(2 * rad(om));
    }

    static double nutationInObliquity(double L0, double Lp, double om) {
        return 9.2 / 3600 * Math.cos(rad(om)) + .57 / 3600 * Math.cos(2 * rad(L0)) + .1 / 3600 * Math.cos(2 * rad(Lp)) - .09 / 3600 * Math.cos(2 * rad(om));
    }

    static double altitudeOfCelestialBody(double phi, double delta, double H) {
        double s = Math.sin(rad(phi)) * Math.sin(rad(delta)), o = Math.cos(rad(phi)) * Math.cos(rad(delta)) * Math.cos(rad(H));
        return deg(Math.asin(s + o));
    }

    static double approximateTransit(double L, double theta0, double alpha2) {
        double i = norm((alpha2 + -1 * L - theta0) / 360, 1), a = norm((12 - L / 15) / 24, 1);
        return i - a > .5 ? i - 1 : a - i > .5 ? i + 1 : i;
    }

    static double correctedTransit(double m0, double L, double theta0, double a2, double a1, double a3) {
        double l = -1 * L, c = unwind(theta0 + 360.985647 * m0), d = unwind(interpolateAngles(a2, a1, a3, m0));
        double g = c - l - d;
        double shifted = g >= -180 && g <= 180 ? g : g - 360 * Math.round(g / 360);
        return 24 * (m0 + shifted / -360);
    }

    static double correctedHourAngle(double m0, double h0, double lat, double lng, boolean afterTransit, double theta0,
                                     double a2, double a1, double a3, double d2, double d1, double d3) {
        double v = -1 * lng;
        double y = Math.sin(rad(h0)) - Math.sin(rad(lat)) * Math.sin(rad(d2));
        double D = Math.cos(rad(lat)) * Math.cos(rad(d2));
        double O = deg(Math.acos(y / D));
        double N = afterTransit ? m0 + O / 360 : m0 - O / 360;
        double P = unwind(theta0 + 360.985647 * N);
        double C = unwind(interpolateAngles(a2, a1, a3, N));
        double L = interpolate(d2, d1, d3, N);
        double F = P - v - C;
        return 24 * (N + (altitudeOfCelestialBody(lat, L, F) - h0) / (360 * Math.cos(rad(L)) * Math.cos(rad(lat)) * Math.sin(rad(F))));
    }

    static double interpolate(double y2, double y1, double y3, double n) {
        double i = y2 - y1, a = y3 - y2;
        return y2 + n / 2 * (i + a + n * (a - i));
    }

    static double interpolateAngles(double y2, double y1, double y3, double n) {
        double i = unwind(y2 - y1), a = unwind(y3 - y2);
        return y2 + n / 2 * (i + a + n * (a - i));
    }

    static double julianDay(int year, int month, int day, double hours) {
        int a = month > 2 ? year : year - 1;
        int s = month > 2 ? month : month + 12;
        double o = day + hours / 24;
        int h = a / 100;  
        int u = 2 - h + h / 4;
        return (long) (365.25 * (a + 4716)) + (long) (30.6001 * (s + 1)) + o + u - 1524.5;
    }

    static double julianCentury(double jd) { return (jd - 2451545) / 36525; }

    static double seasonAdjustedMorningTwilight(double lat, int day, int year, double sunrise) {
        double al = Math.abs(lat);
        double i = 75 + 28.65 / 55 * al, a = 75 + 19.44 / 55 * al, s = 75 + 32.74 / 55 * al, o = 75 + 48.1 / 55 * al;
        int r = daysSinceSolstice(day, year, lat);
        double h = r < 91 ? i + (a - i) / 91 * r : r < 137 ? a + (s - a) / 46 * (r - 91) : r < 183 ? s + (o - s) / 46 * (r - 137)
                : r < 229 ? o + (s - o) / 46 * (r - 183) : r < 275 ? s + (a - s) / 46 * (r - 229) : a + (i - a) / 91 * (r - 275);
        return addSeconds(sunrise, Math.round(-60 * h));
    }

    static double seasonAdjustedEveningTwilight(double lat, int day, int year, double sunset, String shafaq) {
        double al = Math.abs(lat), a, s, o, h;
        if ("ahmer".equals(shafaq)) { a = 62 + 17.4 / 55 * al; s = 62 - 7.16 / 55 * al; o = 62 + 5.12 / 55 * al; h = 62 + 19.44 / 55 * al; }
        else if ("abyad".equals(shafaq)) { a = 75 + 25.6 / 55 * al; s = 75 + 7.16 / 55 * al; o = 75 + 36.84 / 55 * al; h = 75 + 1.488 * al; }
        else { a = 75 + 25.6 / 55 * al; s = 75 + 2.05 / 55 * al; o = 75 - 9.21 / 55 * al; h = 75 + 6.14 / 55 * al; }
        int r = daysSinceSolstice(day, year, lat);
        double u = r < 91 ? a + (s - a) / 91 * r : r < 137 ? s + (o - s) / 46 * (r - 91) : r < 183 ? o + (h - o) / 46 * (r - 137)
                : r < 229 ? h + (o - h) / 46 * (r - 183) : r < 275 ? o + (s - o) / 46 * (r - 229) : s + (a - s) / 91 * (r - 275);
        return addSeconds(sunset, Math.round(60 * u));
    }

    static int daysSinceSolstice(int dayOfYear, int year, double lat) {
        int i = leap(year) ? 173 : 172, a = leap(year) ? 366 : 365, r;
        if (lat >= 0) { r = dayOfYear + 10; if (r >= a) r -= a; }
        else { r = dayOfYear - i; if (r < 0) r += a; }
        return r;
    }

    static final class SolarCoordinates {
        final double declination, rightAscension, apparentSiderealTime;

        SolarCoordinates(double jd) {
            double e = julianCentury(jd), n = meanSolarLongitude(e), r = meanLunarLongitude(e), i = ascendingLunarNodeLongitude(e);
            double a = rad(apparentSolarLongitude(e, n)), s = meanSiderealTime(e);
            double o = nutationInLongitude(n, r, i), h = nutationInObliquity(n, r, i);
            double u = meanObliquityOfTheEcliptic(e), l = rad(apparentObliquityOfTheEcliptic(e, u));
            declination = deg(Math.asin(Math.sin(l) * Math.sin(a)));
            rightAscension = unwind(deg(Math.atan2(Math.cos(l) * Math.sin(a), Math.cos(a))));
            apparentSiderealTime = s + 3600 * o * Math.cos(rad(u + h)) / 3600;
        }
    }

    static final class SolarTime {
        final double lat, lng;
        final SolarCoordinates solar, prevSolar, nextSolar;
        final double approxTransit, transit, sunrise, sunset;

        SolarTime(int y, int m, int d, double lat, double lng) {
            this.lat = lat; this.lng = lng;
            double n = julianDay(y, m, d, 0);
            solar = new SolarCoordinates(n);
            prevSolar = new SolarCoordinates(n - 1);
            nextSolar = new SolarCoordinates(n + 1);
            double r = approximateTransit(lng, solar.apparentSiderealTime, solar.rightAscension), i = -50.0 / 60;
            approxTransit = r;
            transit = correctedTransit(r, lng, solar.apparentSiderealTime, solar.rightAscension, prevSolar.rightAscension, nextSolar.rightAscension);
            sunrise = hourAngle(i, false);
            sunset = hourAngle(i, true);
        }

        double hourAngle(double angle, boolean after) {
            return correctedHourAngle(approxTransit, angle, lat, lng, after, solar.apparentSiderealTime, solar.rightAscension,
                    prevSolar.rightAscension, nextSolar.rightAscension, solar.declination, prevSolar.declination, nextSolar.declination);
        }

        double afternoon(double shadow) {
            double e = Math.abs(lat - solar.declination), n = shadow + Math.tan(rad(e)), r = deg(Math.atan(1 / n));
            return hourAngle(r, true);
        }

        boolean valid() { return !Double.isNaN(sunrise) && !Double.isNaN(sunset); }
    }

     
    private static SolarTime[] aqrabYaum(double lat, double lng, long day, int n, int dir) {
        if (n > 183) return null;
        long i = day + (long) dir * n;
        int[] c = civil(i), t = civil(i + 1);
        SolarTime s = new SolarTime(c[0], c[1], c[2], lat, lng), o = new SolarTime(t[0], t[1], t[2], lat, lng);
        if (s.valid() && o.valid()) return new SolarTime[]{s, o};
        return aqrabYaum(lat, lng, day, n + (dir > 0 ? 0 : 1), -dir);
    }

    private static SolarTime[] aqrabBalad(double lng, long day, double lat) {
        int[] c = civil(day), t = civil(day + 1);
        SolarTime i = new SolarTime(c[0], c[1], c[2], lat, lng), o = new SolarTime(t[0], t[1], t[2], lat, lng);
        if (i.valid() && o.valid()) return new SolarTime[]{i, o};
        return Math.abs(lat) >= 65 ? aqrabBalad(lng, day, lat - .5 * Math.signum(lat)) : null;
    }

     
    public static Times compute(double lat, double lng, int y, int m, int d, Params n) {
        long day = epochDay(y, m, d);
        int[] tw = civil(day + 1);
        SolarTime b = new SolarTime(y, m, d, lat, lng);
        double s = utcDate(b.transit, y, m, d), a = utcDate(b.sunrise, y, m, d), dd = utcDate(b.sunset, y, m, d);
        SolarTime j = new SolarTime(tw[0], tw[1], tw[2], lat, lng);
        if ((Double.isNaN(a) || Double.isNaN(dd) || Double.isNaN(j.sunrise)) && !"Unresolved".equals(n.polarCircleResolution)) {
            SolarTime[] r = null;
            if ("AqrabYaum".equals(n.polarCircleResolution)) r = aqrabYaum(lat, lng, day, 1, 1);
            else if ("AqrabBalad".equals(n.polarCircleResolution)) r = aqrabBalad(lng, day, lat - .5 * Math.signum(lat));
            if (r == null) r = new SolarTime[]{new SolarTime(y, m, d, lat, lng), new SolarTime(tw[0], tw[1], tw[2], lat, lng)};
            b = r[0]; j = r[1];
            s = utcDate(b.transit, y, m, d); a = utcDate(b.sunrise, y, m, d); dd = utcDate(b.sunset, y, m, d);
        }
        double o = utcDate(b.afternoon(n.hanafi ? 2 : 1), y, m, d);
        double O = utcDate(j.sunrise, tw[0], tw[1], tw[2]);
        double N = (O - dd) / 1e3;
        boolean mc = "MoonsightingCommittee".equals(n.method);
        double r = utcDate(b.hourAngle(-1 * n.fajrAngle, false), y, m, d);
        if (mc && lat >= 55) r = addSeconds(a, -(N / 7));
        double P = mc ? seasonAdjustedMorningTwilight(lat, dayOfYear(y, m, d), y, a) : addSeconds(a, -(n.nightPortions()[0] * N));
        if (Double.isNaN(r) || P > r) r = P;
        double M;
        if (n.ishaInterval > 0) M = addMinutes(dd, n.ishaInterval);
        else {
            M = utcDate(b.hourAngle(-1 * n.ishaAngle, true), y, m, d);
            if (mc && lat >= 55) M = addSeconds(dd, N / 7);
            double r2 = mc ? seasonAdjustedEveningTwilight(lat, dayOfYear(y, m, d), y, dd, n.shafaq) : addSeconds(dd, n.nightPortions()[1] * N);
            if (Double.isNaN(M) || r2 < M) M = r2;
        }
        double f = dd;
        if (n.maghribAngle != 0) {
            double t = utcDate(b.hourAngle(-1 * n.maghribAngle, true), y, m, d);
            if (dd < t && M > t) f = t;
        }
        int[] ad = n.adjustments, md = n.methodAdjustments;
        Times out = new Times();
        out.fajr = roundedMinute(addMinutes(r, ad[0] + md[0]), n.rounding);
        out.sunrise = roundedMinute(addMinutes(a, ad[1] + md[1]), n.rounding);
        out.dhuhr = roundedMinute(addMinutes(s, ad[2] + md[2]), n.rounding);
        out.asr = roundedMinute(addMinutes(o, ad[3] + md[3]), n.rounding);
        out.sunset = roundedMinute(dd, n.rounding);
        out.maghrib = roundedMinute(addMinutes(f, ad[4] + md[4]), n.rounding);
        out.isha = roundedMinute(addMinutes(M, ad[5] + md[5]), n.rounding);
        return out;
    }
}
