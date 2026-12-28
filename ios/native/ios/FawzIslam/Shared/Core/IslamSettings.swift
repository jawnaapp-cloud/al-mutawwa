import Foundation

 
 
 
enum FawzIslamShared {
    static let appGroup = "group.app.jawna.fawz"
    static let settingsKey = "fawz.islam.settings.v1"
    static let watchContextKey = "fawzIslamSettings"
     
    static let urlScheme = "fawz"
}

struct IslamSettings: Codable, Equatable {
    var latitude: Double?
    var longitude: Double?
    var placeName: String?
    var timeZoneID: String?
     
    var method: String = "dubai"
     
    var madhab: String = "shafi"
     
    var highLatitude: String?
     
    var adjustments: [String: Int] = [:]
     
    var language: String?
     
    var clock: String?
     
    var digits: String?
     
     
    var authorityProfile: String?
    var hijriAdjust: Int?
    var fixedIqama: [String: String]?

    func hijriDate(_ date: Date) -> Date {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = timeZone
        return calendar.date(byAdding: .day, value: max(-2, min(2, hijriAdjust ?? 0)), to: date) ?? date
    }

    var iqamaOn: Bool?
    var iqama: [String: Int]?
    var jumua: String?
     
     
    var official: [String: [Int]]?
    var updatedAt: Date = Date()

    var hasLocation: Bool { latitude != nil && longitude != nil }

    var timeZone: TimeZone { timeZoneID.flatMap(TimeZone.init(identifier:)) ?? .current }

     
     
    var lang: String { FawzText.code(language ?? Locale.preferredLanguages.first) }

    var isArabic: Bool { lang == "ar" }

     
    var isRTL: Bool { FawzText.rtl(lang) }

     
     
    func t(_ ar: String, _ en: String, _ args: String...) -> String { FawzText.fill(FawzText.pick(lang, ar, en), args) }

    var arabicDigits: Bool { digits == "arabic" }

     
    var locale: Locale { Locale(identifier: (isArabic ? "ar" : lang == "en" ? "en_US" : lang) + (arabicDigits ? "@numbers=arab" : "@numbers=latn")) }

    var uses24h: Bool {
        switch clock {
        case "24": return true
        case "12": return false
        default:
            let format = DateFormatter.dateFormat(fromTemplate: "j", options: 0, locale: Locale.current) ?? "h"
            return !format.contains("a")
        }
    }
}

enum IslamSettingsStore {
    private static var defaults: UserDefaults { UserDefaults(suiteName: FawzIslamShared.appGroup) ?? .standard }

    static func load() -> IslamSettings {
        guard let data = defaults.data(forKey: FawzIslamShared.settingsKey),
              let value = try? JSONDecoder().decode(IslamSettings.self, from: data) else { return IslamSettings() }
        return value
    }

    @discardableResult
    static func save(_ settings: IslamSettings) -> Data? {
        guard let data = try? JSONEncoder().encode(settings) else { return nil }
        defaults.set(data, forKey: FawzIslamShared.settingsKey)
        return data
    }

    static func decode(_ data: Data) -> IslamSettings? { try? JSONDecoder().decode(IslamSettings.self, from: data) }
}

 
 
 
enum FawzText {
    static let stringsKey = "fawz.islam.strings.v1"
    struct Table: Codable { var lang: String; var rtl: Bool?; var strings: [String: String] }
    private static let lock = NSLock()
    private static var cached: Table?
    private static var cachedData: Data?

    static let rtlCodes: Set<String> = ["ar", "ur", "fa", "ps", "ku", "ckb", "sd", "ug", "he", "dv", "yi"]

     
    static let watchKeys: Set<String> = ["الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء", "الجمعة",
        "الإقامة بعد", "خطبة الجمعة بعد", "الصلاة القادمة", "إقامة %1$@ بعد", "%1$@ بعد", "إقامة %1$@", "الإقامة ", "الخطبة ",
        "تحديد الموقع", "إضافة كوب ماء", "بانتظار المزامنة", "مل", "افتح المطوع لتحديد موقعك", "حدد موقعك في المطوع",
        "محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة",
        "%1$@ %2$@ %3$@ هـ", "هـ"]

    static func code(_ raw: String?) -> String {
        guard let raw, !raw.isEmpty else { return "en" }
        let c = raw.lowercased().split(whereSeparator: { $0 == "-" || $0 == "_" }).first.map(String.init) ?? "en"
        return c.isEmpty ? "en" : c
    }

    static func rtl(_ lang: String) -> Bool {
        if rtlCodes.contains(lang) { return true }
        if let t = table(), t.lang == lang, let r = t.rtl { return r }
        return false
    }

    private static var defaults: UserDefaults { UserDefaults(suiteName: FawzIslamShared.appGroup) ?? .standard }

     
    static func table() -> Table? {
        lock.lock(); defer { lock.unlock() }
        let data = defaults.data(forKey: stringsKey)
        if data == cachedData { return cached }
        cachedData = data
        cached = data.flatMap { try? JSONDecoder().decode(Table.self, from: $0) }
        return cached
    }

    @discardableResult
    static func save(_ t: Table) -> Data? {
        guard let data = try? JSONEncoder().encode(t) else { return nil }
        defaults.set(data, forKey: stringsKey)
        return data
    }

    static func pick(_ lang: String, _ ar: String, _ en: String) -> String {
        if lang == "ar" { return ar }
        if lang == "en" { return en }
        if let t = table(), t.lang == lang, let v = t.strings[ar], !v.isEmpty { return v }
        return en
    }

     
    static func tr(_ arabic: Bool, _ ar: String, _ en: String, _ args: String...) -> String {
        if arabic { return fill(ar, args) }
        let app = appLang()
        return fill(pick(app == "ar" ? "en" : app, ar, en), args)
    }

    private static var langData: Data?
    private static var langCached = "en"
     
    static func appLang() -> String {
        let data = defaults.data(forKey: FawzIslamShared.settingsKey)
        lock.lock()
        if data == langData { let l = langCached; lock.unlock(); return l }
        lock.unlock()
        let l = (data.flatMap(IslamSettingsStore.decode) ?? IslamSettings()).lang
        lock.lock(); langData = data; langCached = l; lock.unlock()
        return l
    }

    static func fill(_ s: String, _ args: [String]) -> String {
        guard !args.isEmpty, s.contains("%") else { return s }
        var out = s
        for (i, a) in args.enumerated() { out = out.replacingOccurrences(of: "%\(i + 1)$@", with: a) }
        if out.contains("%@") { for a in args { if let r = out.range(of: "%@") { out.replaceSubrange(r, with: a) } } }
        return out
    }
}
