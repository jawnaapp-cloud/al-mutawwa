import Foundation

 
 
 

struct OccasionInfo {
    let name: String
     
    let date: Date
     
    let days: Int
     
    let ramadanDay: Int?
}

enum Occasions {
    private static let majors: [WOccasion] = [.ramadan, .fitr, .arafah, .adha, .newYear, .ashura]

    static func name(_ o: WOccasion, weekday: Int = 0, arabic: Bool) -> String {
        switch o {
        case .ramadan: return FawzText.tr(arabic, "رمضان", "Ramadan")
        case .fitr: return FawzText.tr(arabic, "عيد الفطر", "Eid al-Fitr")
        case .arafah: return FawzText.tr(arabic, "يوم عرفة", "Day of Arafah")
        case .adha: return FawzText.tr(arabic, "عيد الأضحى", "Eid al-Adha")
        case .newYear: return FawzText.tr(arabic, "رأس السنة الهجرية", "Islamic New Year")
        case .ashura: return FawzText.tr(arabic, "عاشوراء", "Ashura")
        case .white: return FawzText.tr(arabic, "الأيام البيض", "White days")
        case .monThu:
            if weekday == 5 { return FawzText.tr(arabic, "صيام الخميس", "Thursday fast") }
            return FawzText.tr(arabic, "صيام الاثنين", "Monday fast")
        case .auto: return ""
        }
    }

    private static func matches(_ o: WOccasion, month m: Int, day d: Int, weekday w: Int) -> Bool {
        let forbidden = (m == 10 && d == 1) || (m == 12 && d >= 10 && d <= 13)
        switch o {
        case .ramadan: return m == 9 && d == 1
        case .fitr: return m == 10 && d == 1
        case .arafah: return m == 12 && d == 9
        case .adha: return m == 12 && d == 10
        case .newYear: return m == 1 && d == 1
        case .ashura: return m == 1 && d == 10
        case .white: return d >= 13 && d <= 15 && !forbidden
        case .monThu: return (w == 2 || w == 5) && m != 9 && !forbidden
        case .auto: return false
        }
    }

    static func next(_ choice: WOccasion, from now: Date, settings: IslamSettings) -> OccasionInfo? {
        var greg = Calendar(identifier: .gregorian)
        greg.timeZone = settings.timeZone
        var hijri = Calendar(identifier: .islamicUmmAlQura)
        hijri.timeZone = settings.timeZone
        let today = greg.startOfDay(for: now)
        let todayH = hijri.dateComponents([.month, .day], from: settings.hijriDate(today.addingTimeInterval(12 * 3600)))
        let arabic = settings.isArabic

         
        if (choice == .ramadan || choice == .auto), todayH.month == 9, let rd = todayH.day,
           let eid = next(.fitr, from: now, settings: settings) {
            return OccasionInfo(name: name(.ramadan, arabic: arabic), date: eid.date, days: eid.days, ramadanDay: rd)
        }
        let wanted = choice == .auto ? majors : [choice]
        for i in 0..<400 {
            guard let day = greg.date(byAdding: .day, value: i, to: today) else { continue }
            let h = hijri.dateComponents([.month, .day], from: settings.hijriDate(day.addingTimeInterval(12 * 3600)))
            let w = greg.component(.weekday, from: day)
            guard let m = h.month, let d = h.day else { continue }
            if let hit = wanted.first(where: { matches($0, month: m, day: d, weekday: w) }) {
                return OccasionInfo(name: name(hit, weekday: w, arabic: arabic), date: day, days: i, ramadanDay: nil)
            }
        }
        return nil
    }

     

    static func num(_ n: Int, _ s: IslamSettings) -> String {
        let t = String(n)
        guard s.arabicDigits else { return t }
        let ar = Array("٠١٢٣٤٥٦٧٨٩")
        return String(t.map { c in c.wholeNumberValue.map { ar[$0] } ?? c })
    }

    static func months(_ n: Int, _ s: IslamSettings) -> String {
        guard s.isArabic else { return n == 1 ? s.t("%1$@ شهر", "%1$@ month", num(n, s)) : s.t("%1$@ أشهر", "%1$@ months", num(n, s)) }
        switch n {
        case 1: return "شهر"
        case 2: return "شهرين"
        case 3...10: return "\(num(n, s)) أشهر"
        default: return "\(num(n, s)) شهرًا"
        }
    }

    static func days(_ n: Int, _ s: IslamSettings) -> String {
        guard s.isArabic else { return n == 1 ? s.t("%1$@ يوم", "%1$@ day", num(n, s)) : s.t("%1$@ أيام", "%1$@ days", num(n, s)) }
        switch n {
        case 1: return "يوم"
        case 2: return "يومين"
        case 3...10: return "\(num(n, s)) أيام"
        default: return "\(num(n, s)) يومًا"
        }
    }

     
    static func until(_ info: OccasionInfo, from now: Date, settings s: IslamSettings) -> String {
        if info.days == 0 { return s.t("اليوم", "Today") }
        if info.days == 1 { return s.t("غدًا", "Tomorrow") }
        var greg = Calendar(identifier: .gregorian)
        greg.timeZone = s.timeZone
        let c = greg.dateComponents([.month, .day], from: greg.startOfDay(for: now), to: info.date)
        var parts: [String] = []
        if let m = c.month, m > 0 { parts.append(months(m, s)) }
        if let d = c.day, d > 0 { parts.append(days(d, s)) }
        return s.isArabic ? "بعد " + parts.joined(separator: " و") : s.t("بعد %1$@", "in %1$@", parts.joined(separator: " "))
    }

     
    static func ramadanLine(_ day: Int, settings s: IslamSettings) -> String {
        s.t("اليوم %1$@ من رمضان", "Day %1$@ of Ramadan", "\(num(day, s))")
    }

     
    static func shortDate(_ date: Date, settings s: IslamSettings) -> String {
        let f = DateFormatter()
        f.calendar = Calendar(identifier: .gregorian)
        f.locale = s.locale
        f.timeZone = s.timeZone
        f.dateFormat = "yyyy/MM/dd"
        return f.string(from: date)
    }
}
