import Foundation

struct PrayerSlot: Identifiable, Equatable {
    let prayer: Prayer
    let time: Date
    var id: String { "\(prayer)-\(time.timeIntervalSince1970)" }
}

struct PrayerDay: Equatable {
    let date: Date
    let slots: [PrayerSlot]
}

 
struct PrayerMoment: Equatable {
    let previous: PrayerSlot
    let next: PrayerSlot
    let today: PrayerDay
     
    var iqama: PrayerSlot? = nil
     
    var nextIqama: Date? = nil
     
    var jumua: Bool = false
     
    var target: Date { iqama?.time ?? next.time }

    func progress(at now: Date) -> Double {
        let total = next.time.timeIntervalSince(previous.time)
        guard total > 0 else { return 0 }
        return min(1, max(0, now.timeIntervalSince(previous.time) / total))
    }
}

enum PrayerSchedule {
    static func parameters(for settings: IslamSettings) -> CalculationParameters {
        var params = (CalculationMethod(rawValue: settings.method) ?? .dubai).params
        params.rounding = .none
        params.madhab = settings.madhab == "hanafi" ? .hanafi : .shafi
         
        params.highLatitudeRule = settings.highLatitude.flatMap(HighLatitudeRule.init(rawValue:))
        let a = settings.adjustments
        params.adjustments = PrayerAdjustments(
            fajr: a["fajr"] ?? 0, sunrise: a["sunrise"] ?? 0, dhuhr: a["dhuhr"] ?? 0,
            asr: a["asr"] ?? 0, maghrib: a["maghrib"] ?? 0, isha: a["isha"] ?? 0)
        return params
    }

    static func day(for date: Date, settings: IslamSettings) -> PrayerDay? {
        guard let lat = settings.latitude, let lng = settings.longitude else { return nil }
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = AuthorityTimes.read(settings.authorityProfile)?.zone(at:date) ?? settings.timeZone
        let components = calendar.dateComponents([.year, .month, .day], from: date)
         
        let key = String(format: "%04ld-%02ld-%02ld", components.year ?? 0, components.month ?? 0, components.day ?? 0)
        if let given = settings.official?[key], given.count == 6 {
            let slots = zip(Prayer.allCases, given).map { PrayerSlot(prayer: $0.0, time: Date(timeIntervalSince1970: TimeInterval($0.1) * 60)) }
            return PrayerDay(date: calendar.startOfDay(for: date), slots: slots)
        }
        if let exact = AuthorityTimes.read(settings.authorityProfile)?.times(components, adjustments: settings.adjustments) {
            let slots = zip(Prayer.allCases,exact).map { PrayerSlot(prayer:$0.0,time:$0.1) }
            return PrayerDay(date: calendar.startOfDay(for:date),slots:slots)
        }
        guard let times = PrayerTimes(coordinates: Coordinates(latitude: lat, longitude: lng),
                                      date: components,
                                      calculationParameters: parameters(for: settings)) else { return nil }
        let slots = Prayer.allCases.map { prayer -> PrayerSlot in
            let minute = times.time(for:prayer).timeIntervalSince1970 / 60
            return PrayerSlot(prayer:prayer,time:Date(timeIntervalSince1970:(prayer == .sunrise ? floor(minute) : ceil(minute))*60))
        }
        return PrayerDay(date: calendar.startOfDay(for: date), slots: slots)
    }

    static func moment(at now: Date, settings: IslamSettings) -> PrayerMoment? {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = AuthorityTimes.read(settings.authorityProfile)?.zone(at:now) ?? settings.timeZone
        guard let today = day(for: now, settings: settings),
              let yesterday = calendar.date(byAdding: .day, value: -1, to: now).flatMap({ day(for: $0, settings: settings) }),
              let tomorrow = calendar.date(byAdding: .day, value: 1, to: now).flatMap({ day(for: $0, settings: settings) })
        else { return nil }
        let all = yesterday.slots + today.slots + tomorrow.slots
         
        func effective(_ s: PrayerSlot) -> PrayerSlot {
            if s.prayer == .dhuhr, let j = Iqama.jumuaTime(for: s.time, settings: settings, calendar: calendar), j > s.time { return PrayerSlot(prayer: .dhuhr, time: j) }
            return s
        }
        guard let nextIndex = all.firstIndex(where: { effective($0).time > now }), nextIndex > 0 else { return nil }
        let next = effective(all[nextIndex])
        var m = PrayerMoment(previous: all[nextIndex - 1], next: next, today: today)
        m.jumua = next.time != all[nextIndex].time
        if let t = Iqama.time(after: all[nextIndex - 1], settings: settings, calendar: calendar), t > now { m.iqama = PrayerSlot(prayer: all[nextIndex - 1].prayer, time: t) }
        if !m.jumua { m.nextIqama = Iqama.time(after: all[nextIndex], settings: settings, calendar: calendar) }
        return m
    }

     
    static func upcoming(from start: Date, days: Int, settings: IslamSettings) -> [PrayerSlot] {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = settings.timeZone
        return (0..<days).compactMap { calendar.date(byAdding: .day, value: $0, to: start) }
            .compactMap { day(for: $0, settings: settings) }
            .flatMap(\.slots)
            .filter { $0.time > start }
    }
}

 
enum Iqama {
    static let keys: [Prayer: String] = [.fajr: "fajr", .dhuhr: "dhuhr", .asr: "asr", .maghrib: "maghrib", .isha: "isha"]
    static let uae: [String: Int] = ["fajr": 25, "dhuhr": 20, "asr": 20, "maghrib": 8, "isha": 20]

    static func isFriday(_ d: Date, calendar: Calendar) -> Bool { calendar.component(.weekday, from: d) == 6 }

    static func time(after slot: PrayerSlot, settings: IslamSettings, calendar: Calendar) -> Date? {
        guard settings.iqamaOn ?? true, let key = keys[slot.prayer] else { return nil }
        if slot.prayer == .dhuhr && isFriday(slot.time, calendar: calendar) { return nil }
        if let hm = settings.fixedIqama?[key] {
            let parts = hm.split(separator: ":").compactMap { Int($0) }
            if parts.count == 2 { return calendar.date(bySettingHour: parts[0], minute: parts[1], second: 0, of: slot.time) }
        }
        let minutes = (settings.iqama ?? uae)[key] ?? 0
        guard minutes > 0 else { return nil }
        return slot.time.addingTimeInterval(TimeInterval(minutes * 60))
    }

    static func jumuaTime(for dhuhr: Date, settings: IslamSettings, calendar: Calendar) -> Date? {
        let parts = (settings.fixedIqama?["jumua"] ?? settings.jumua ?? "12:45").split(separator: ":").compactMap { Int($0) }
        guard parts.count == 2, isFriday(dhuhr, calendar: calendar) else { return nil }
        return calendar.date(bySettingHour: parts[0], minute: parts[1], second: 0, of: dhuhr)
    }

     
    static func upcoming(from start: Date, days: Int, settings: IslamSettings) -> [Date] {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = settings.timeZone
        return PrayerSchedule.upcoming(from: start.addingTimeInterval(-3 * 3600), days: days, settings: settings).flatMap { s -> [Date] in
            [time(after: s, settings: settings, calendar: calendar), s.prayer == .dhuhr ? jumuaTime(for: s.time, settings: settings, calendar: calendar) : nil].compactMap { $0 }
        }.filter { $0 > start }
    }
}

enum IslamText {
     
    static func name(_ prayer: Prayer, at time: Date, arabic: Bool) -> String {
        prayer == .dhuhr && Calendar.current.component(.weekday, from: time) == 6 ? (FawzText.tr(arabic, "الجمعة", "Jumuah")) : name(prayer, arabic: arabic)
    }

     
    static func title(_ m: PrayerMoment, arabic: Bool) -> String {
        if let q = m.iqama { return name(q.prayer, at: m.previous.time, arabic: arabic) }
        return name(m.next.prayer, at: m.next.time, arabic: arabic)
    }

     
    static func waitTitle(_ m: PrayerMoment, arabic: Bool) -> String {
        let t = title(m, arabic: arabic)
        guard m.iqama != nil else { return t }
        return FawzText.tr(arabic, "إقامة %1$@", "%1$@ iqama", t)
    }

    static func headline(_ m: PrayerMoment, arabic: Bool) -> String {
        if m.iqama != nil { return FawzText.tr(arabic, "الإقامة بعد", "Iqama in") }
        if m.jumua { return FawzText.tr(arabic, "خطبة الجمعة بعد", "Jumuah khutbah in") }
        return FawzText.tr(arabic, "الصلاة القادمة", "Next prayer")
    }

    static func inLabel(_ m: PrayerMoment, arabic: Bool) -> String {
        if m.iqama != nil { return FawzText.tr(arabic, "إقامة %1$@ بعد", "%1$@ iqama in", title(m, arabic: arabic)) }
        if m.jumua { return FawzText.tr(arabic, "خطبة الجمعة بعد", "Jumuah khutbah in") }
        return FawzText.tr(arabic, "%1$@ بعد", "%1$@ in", title(m, arabic: arabic))
    }

     
    static func subline(_ m: PrayerMoment, settings: IslamSettings, withIqama: Bool = true) -> String {
        let ar = settings.isArabic
        if let q = m.iqama { return (FawzText.tr(ar, "الإقامة ", "Iqama ")) + time(q.time, settings: settings) }
        if m.jumua { return (FawzText.tr(ar, "الخطبة ", "Khutbah ")) + time(m.next.time, settings: settings) }
        let t = time(m.next.time, settings: settings)
        guard withIqama, let q = m.nextIqama else { return t }
        return t + " · " + (FawzText.tr(ar, "الإقامة ", "Iqama ")) + shortTime(q, settings: settings)
    }

    static func name(_ prayer: Prayer, arabic: Bool) -> String {
        switch prayer {
        case .fajr: return FawzText.tr(arabic, "الفجر", "Fajr")
        case .sunrise: return FawzText.tr(arabic, "الشروق", "Sunrise")
        case .dhuhr: return FawzText.tr(arabic, "الظهر", "Dhuhr")
        case .asr: return FawzText.tr(arabic, "العصر", "Asr")
        case .maghrib: return FawzText.tr(arabic, "المغرب", "Maghrib")
        case .isha: return FawzText.tr(arabic, "العشاء", "Isha")
        }
    }

    static func symbol(_ prayer: Prayer) -> String {
        switch prayer {
        case .fajr: return "sun.haze"
        case .sunrise: return "sunrise"
        case .dhuhr: return "sun.max"
        case .asr: return "sun.min"
        case .maghrib: return "sunset"
        case .isha: return "moon.stars"
        }
    }

     
    static func time(_ date: Date, settings: IslamSettings) -> String {
        let f = DateFormatter()
        f.locale = settings.locale
        f.timeZone = AuthorityTimes.read(settings.authorityProfile)?.zone(at:date) ?? settings.timeZone
        f.dateFormat = settings.uses24h ? "HH:mm" : "h:mm a"
        return f.string(from: date)
    }

     
    static func shortTime(_ date: Date, settings: IslamSettings) -> String {
        let f = DateFormatter()
        f.locale = settings.locale
        f.timeZone = AuthorityTimes.read(settings.authorityProfile)?.zone(at:date) ?? settings.timeZone
        f.dateFormat = settings.uses24h ? "HH:mm" : "h:mm"
        return f.string(from: date)
    }

     
    static func meridiem(_ date: Date, settings: IslamSettings) -> String {
        guard !settings.uses24h else { return "" }
        let f = DateFormatter()
        f.locale = settings.locale
        f.timeZone = settings.timeZone
        f.dateFormat = "a"
        return f.string(from: date).lowercased()
    }

    static func hijri(_ original: Date, settings: IslamSettings) -> String {
        let date = settings.hijriDate(original)
        let f = DateFormatter()
        f.calendar = Calendar(identifier: .islamicUmmAlQura)
        f.locale = settings.locale
        f.timeZone = settings.timeZone
        guard settings.isArabic else {
             
            var c = Calendar(identifier: .islamicUmmAlQura); c.timeZone = settings.timeZone
            let p = c.dateComponents([.day, .month, .year], from: date)
            f.dateFormat = "d"; let d = f.string(from: date)
            f.dateFormat = "y"; let y = f.string(from: date)
            return settings.t("%1$@ %2$@ %3$@ هـ", "%1$@ %2$@ %3$@ AH", d, hijriMonth(settings, month: p.month), y)
        }
        f.dateFormat = "d MMMM y هـ"
        return f.string(from: date)
    }

    static let hijriMonthsEn = ["Muharram", "Safar", "Rabi al-Awwal", "Rabi al-Thani", "Jumada al-Awwal", "Jumada al-Thani", "Rajab", "Shaban", "Ramadan", "Shawwal", "Dhu al-Qadah", "Dhu al-Hijjah"]

    static let hijriMonthsAr = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"]

     
    static func hijriMonth(_ s: IslamSettings, month: Int?) -> String {
        let i = max(0, min(11, (month ?? 1) - 1))
        return s.t(hijriMonthsAr[i], hijriMonthsEn[i])
    }

    static func hijriMonthEn(_ date: Date, timeZone: TimeZone, month: Int? = nil) -> String {
        var c = Calendar(identifier: .islamicUmmAlQura); c.timeZone = timeZone
        let m = month ?? c.component(.month, from: date)
        return hijriMonthsEn[max(0, min(11, m - 1))]
    }

    static func gregorian(_ date: Date, settings: IslamSettings) -> String {
        let f = DateFormatter()
        f.calendar = Calendar(identifier: .gregorian)
        f.locale = settings.locale
        f.timeZone = settings.timeZone
        f.dateFormat = "d MMMM y"
        return f.string(from: date)
    }

    static func weekday(_ date: Date, settings: IslamSettings) -> String {
        let f = DateFormatter()
        f.locale = settings.locale
        f.timeZone = settings.timeZone
        f.dateFormat = "EEEE"
        return f.string(from: date)
    }

    static func needsLocation(arabic: Bool) -> String {
        FawzText.tr(arabic, "افتح المطوع لتحديد موقعك", "Open Al Mutawwa to set your location")
    }
}
