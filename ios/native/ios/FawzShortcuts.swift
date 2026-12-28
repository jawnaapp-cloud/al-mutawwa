import AppIntents
import Foundation

 
 
 

enum FawzSiri {
    static func open(_ route: String) async {
        ToolLinkStore.setPending(FawzIslamShared.urlScheme + "://" + route)
        await MainActor.run { NotificationCenter.default.post(name: ToolLinkStore.note, object: nil) }
    }

     
    static func nextPrayer(now: Date = Date()) -> (index: Int, at: Date)? {
        let settings = IslamSettingsStore.load()
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = settings.timeZone
        for offset in 0...1 {
            guard let day = calendar.date(byAdding: .day, value: offset, to: now) else { continue }
            let d = calendar.dateComponents([.year, .month, .day], from: day)
            let key = String(format: "%04ld-%02ld-%02ld", d.year ?? 0, d.month ?? 0, d.day ?? 0)
            guard let m = settings.official?[key], m.count == 6, m.allSatisfy({ $0 > 0 }) else { continue }
            let five = [m[0], m[2], m[3], m[4], m[5]]  
            for (i, minute) in five.enumerated() {
                let at = Date(timeIntervalSince1970: Double(minute) * 60)
                if at > now { return (i, at) }
            }
        }
        return nil
    }

    static func nextPrayerLine() -> String? {
        guard let next = nextPrayer() else { return nil }
        let settings = IslamSettingsStore.load()
        let lang = settings.lang
        let ar = ["الفجر", "الظهر", "العصر", "المغرب", "العشاء"], en = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"]
         
        let name = FawzText.pick(lang, ar[next.index], en[next.index])
        let f = DateFormatter()
        f.locale = settings.locale
        f.timeZone = settings.timeZone
        f.dateStyle = .none
        f.timeStyle = .short
        let time = f.string(from: next.at)
        if lang == "ar" { return "الصلاة القادمة \(name) الساعة \(time)" }
        if lang == "en" { return "Next prayer: \(name) at \(time)" }
        return FawzText.pick(lang, "الصلاة القادمة: ", "Next prayer: ") + "\(name) \(time)"
    }
}

struct FawzNextPrayerIntent: AppIntent {
    static var title: LocalizedStringResource = .init("Next prayer", table: "FawzShortcuts")
    static var openAppWhenRun: Bool = true
    func perform() async throws -> some IntentResult & ProvidesDialog {
        await FawzSiri.open("prayer")
        let line = FawzSiri.nextPrayerLine() ?? FawzText.pick(IslamSettingsStore.load().lang, "مواقيت الصلاة", "Prayer times")
        return .result(dialog: IntentDialog(stringLiteral: line))
    }
}

struct FawzContinueQuranIntent: AppIntent {
    static var title: LocalizedStringResource = .init("Continue Quran", table: "FawzShortcuts")
    static var openAppWhenRun: Bool = true
    func perform() async throws -> some IntentResult {
        await FawzSiri.open("quran/last")
        return .result()
    }
}

struct FawzMorningAdhkarIntent: AppIntent {
    static var title: LocalizedStringResource = .init("Morning adhkar", table: "FawzShortcuts")
    static var openAppWhenRun: Bool = true
    func perform() async throws -> some IntentResult {
        await FawzSiri.open("adhkar/morning")
        return .result()
    }
}

struct FawzEveningAdhkarIntent: AppIntent {
    static var title: LocalizedStringResource = .init("Evening adhkar", table: "FawzShortcuts")
    static var openAppWhenRun: Bool = true
    func perform() async throws -> some IntentResult {
        await FawzSiri.open("adhkar/evening")
        return .result()
    }
}

struct FawzTasbihIntent: AppIntent {
    static var title: LocalizedStringResource = .init("Tasbih", table: "FawzShortcuts")
    static var openAppWhenRun: Bool = true
    func perform() async throws -> some IntentResult {
        await FawzSiri.open("tasbih")
        return .result()
    }
}

struct FawzQiblaIntent: AppIntent {
    static var title: LocalizedStringResource = .init("Qibla", table: "FawzShortcuts")
    static var openAppWhenRun: Bool = true
    func perform() async throws -> some IntentResult {
        await FawzSiri.open("qibla")
        return .result()
    }
}

struct FawzAppShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: FawzNextPrayerIntent(), phrases: [
            "Next prayer in \(.applicationName)",
            "When is the next prayer in \(.applicationName)",
        ], shortTitle: LocalizedStringResource("Next prayer", table: "FawzShortcuts"), systemImageName: "clock")
        AppShortcut(intent: FawzContinueQuranIntent(), phrases: [
            "Continue Quran in \(.applicationName)",
            "Continue reading Quran in \(.applicationName)",
        ], shortTitle: LocalizedStringResource("Continue Quran", table: "FawzShortcuts"), systemImageName: "book")
        AppShortcut(intent: FawzMorningAdhkarIntent(), phrases: [
            "Morning adhkar in \(.applicationName)",
        ], shortTitle: LocalizedStringResource("Morning adhkar", table: "FawzShortcuts"), systemImageName: "sunrise")
        AppShortcut(intent: FawzEveningAdhkarIntent(), phrases: [
            "Evening adhkar in \(.applicationName)",
        ], shortTitle: LocalizedStringResource("Evening adhkar", table: "FawzShortcuts"), systemImageName: "sunset")
        AppShortcut(intent: FawzTasbihIntent(), phrases: [
            "Open tasbih in \(.applicationName)",
        ], shortTitle: LocalizedStringResource("Tasbih", table: "FawzShortcuts"), systemImageName: "circle.grid.cross")
        AppShortcut(intent: FawzQiblaIntent(), phrases: [
            "Open qibla in \(.applicationName)",
        ], shortTitle: LocalizedStringResource("Qibla", table: "FawzShortcuts"), systemImageName: "location.north.line")
    }
}
