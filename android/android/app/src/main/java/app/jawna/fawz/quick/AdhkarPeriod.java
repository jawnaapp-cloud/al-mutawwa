package app.jawna.fawz.quick;

 
public final class AdhkarPeriod {
    private AdhkarPeriod() { }

    public static String choose(long now, int hour, double[] yesterday, double[] today) {
        String result = null;
        double latest = Double.NEGATIVE_INFINITY;
        for (double[] day : valid(today) ? new double[][] {yesterday, today} : new double[0][]) {
            if (!valid(day)) continue;
            double[] boundaries = {day[0], day[3], day[5] + 3_600_000};
            String[] periods = {"morning", "evening", "sleep"};
            for (int i = 0; i < boundaries.length; i++) {
                if (boundaries[i] <= now && boundaries[i] > latest) {
                    latest = boundaries[i]; result = periods[i];
                }
            }
        }
        if (result != null) return result;
         
        return hour >= 5 && hour < 15 ? "morning" : hour >= 15 && hour < 22 ? "evening" : "sleep";
    }

    private static boolean valid(double[] day) {
        if (day == null || day.length < 6) return false;
        return Double.isFinite(day[0]) && Double.isFinite(day[3]) && Double.isFinite(day[5])
            && day[0] > 0 && day[0] < day[3] && day[3] < day[5];
    }
}
