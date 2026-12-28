import Foundation

 
 
 
 

enum FawzWidgetKeys {
    static let prefs = "fawz.widgets.prefs.v1"
    static let progress = "fawz.widgets.progress.v1"
    static let tasbih = "fawz.widgets.tasbih.v1"
    static let dhikrStep = "fawz.widgets.dhikrStep.v1"
     
    static let photoFile = "fawz-widget-photo.jpg"
}

 
struct WidgetPrefs: Codable, Equatable {
     
    var theme: String = "gold"
     
    var image: String = "night"
     
    var accent: String = "sand"
     
    var digits: String = "latin"
    var photoVersion: Int = 0
     
     
    var kinds: [String: WidgetKindPrefs]? = nil
     
    var accentHex: String? = nil
    var show: [String: Bool]? = nil
    var opacity: Int? = nil
    var list: Int? = nil
     
    var customBg: String? = nil
    var customAccent: String? = nil
     
    var bgHex: String? = nil
    var spot: String? = nil
     
     
    var seeVersion: Int? = nil
    var seeLum: [String: Double]? = nil
    func shows(_ part: String) -> Bool { show?[part] ?? true }
}

 
 
struct WidgetKindPrefs: Codable, Equatable {
    var theme: String? = nil
    var image: String? = nil
    var mode: String? = nil
    var accent: String? = nil
    var hex: String? = nil
    var size: String? = nil
    var digits: String? = nil
    var clock: String? = nil
    var corner: String? = nil
    var opacity: Int? = nil
    var list: Int? = nil
    var dhikr: String? = nil
    var occasion: String? = nil
    var show: [String: Bool]? = nil
     
    var bg: String? = nil
    var spot: String? = nil

    static let spots: Set<String> = ["tl", "tr", "ml", "mr", "bl", "br"]
    static let kindIds: Set<String> = ["next", "day", "date", "ayah", "hadith", "dhikr", "tasbih", "quran", "streak", "mday", "mnext", "mdate", "occasion", "prayercalendar", "monthcalendar", "routine", "wudu", "personal", "names", "ramadan", "fast", "readinggoal", "hifz", "clock"]
    static let parts: [String] = ["city", "hijri", "countdown", "seconds", "arc", "iqama", "star"]  

     
    init?(json o: [String: Any], themes: Set<String>, images: Set<String>, accents: Set<String>) {
        func pick(_ k: String, _ allowed: Set<String>) -> String? { (o[k] as? String).flatMap { allowed.contains($0) ? $0 : nil } }
        theme = pick("theme", themes)
        image = pick("image", images)
        mode = pick("mode", ["auto", "dark", "light", "clear", "blur", "tint"])
        if let a = o["accent"] as? String, a == "custom", let h = o["hex"] as? String, WidgetKindPrefs.isHex(h) {
            accent = "custom"; hex = h.lowercased()
        } else { accent = pick("accent", accents) }
        size = pick("size", ["s", "m", "l", "xl"])
        digits = pick("digits", ["latin", "arabic"])
        clock = pick("clock", ["app", "12", "24"])
        corner = pick("corner", ["round", "soft", "square"])
        if let n = (o["list"] as? NSNumber)?.intValue, n == 5 || n == 6 { list = n }
        dhikr = pick("dhikr", ["auto", "morning", "evening", "sleep", "prayer"])
        occasion = pick("occasion", ["auto", "ramadan", "fitr", "arafah", "adha", "newYear", "ashura", "white", "monThu"])
        if let n = o["opacity"] as? NSNumber { opacity = max(0,min(100,n.intValue)) }
        if let sh = o["show"] as? [String: Any] {
            var m: [String: Bool] = [:]
            for p in WidgetKindPrefs.parts { if let b = sh[p] as? Bool { m[p] = b } }
            show = m
        }
        if let b = o["bg"] as? String, WidgetKindPrefs.isHex(b) { bg = b.lowercased() }
        spot = pick("spot", WidgetKindPrefs.spots)
    }

    static func isHex(_ s: String) -> Bool {
        s.count == 7 && s.hasPrefix("#") && s.dropFirst().allSatisfy { $0.isHexDigit }
    }
}

 
 
struct WidgetProgress: Codable, Equatable {
    var quranSurah: Int?
    var quranAyah: Int?
     
    var quranAt: Double?
     
    var streakDays: [String] = []
    var streakBest: Int = 0
     
    var hifzDays: [Int] = []
    var hifzAyahs: Int = 0
    var hifzPages: Int = 0
}

 
 
struct TasbihState: Codable, Equatable {
    struct Item: Codable, Equatable {
        var id: String
        var t: String
        var target: Int
    }
    var items: [Item] = TasbihState.defaultItems
    var sel: String = "p0"
     
    var cont: Bool = true
     
    var cur: [String: [Int]] = [:]
     
    var todayKey: String = ""
    var today: [String: Int] = [:]
     
    var pending: [String: [String: Int]] = [:]
     
    var pendingSel: String?

    static let defaultItems: [Item] = [
        Item(id: "p0", t: "سبحان الله", target: 33), Item(id: "p1", t: "الحمد لله", target: 33),
        Item(id: "p2", t: "الله أكبر", target: 33), Item(id: "p3", t: "لا إله إلا الله", target: 100),
        Item(id: "p4", t: "أستغفر الله", target: 100)]

    var selected: Item { items.first { $0.id == sel } ?? items.first ?? Self.defaultItems[0] }

    func count(_ id: String) -> (c: Int, r: Int) {
        let v = cur[id] ?? []
        return (v.first ?? 0, v.count > 1 ? v[1] : 0)
    }

    func todayCount(_ id: String, key: String) -> Int { key == todayKey ? (today[id] ?? 0) : 0 }

     
    mutating func tap(now: Date = Date()) {
        let item = selected
        var (c, r) = count(item.id)
        if !cont && c >= item.target { return }
        c += 1
        if c >= item.target && cont { r += 1; c = 0 }
        cur[item.id] = [c, r]
        let key = FawzDay.key(now)
        if todayKey != key { todayKey = key; today = [:] }
        today[item.id, default: 0] += 1
        let dk = FawzDay.adhkarKey(now)
        pending[dk, default: [:]][item.id, default: 0] += 1
    }

     
    mutating func replayPending() {
        if let s = pendingSel, items.contains(where: { $0.id == s }) { sel = s }
        let key = FawzDay.key(Date())
        for (day, perId) in pending {
            for (id, n) in perId {
                guard let item = items.first(where: { $0.id == id }) else { continue }
                var (c, r) = count(id)
                for _ in 0..<max(0, n) {
                    if !cont && c >= item.target { break }
                    c += 1
                    if c >= item.target && cont { r += 1; c = 0 }
                }
                cur[id] = [c, r]
                if day == FawzDay.adhkarKey(Date()) && todayKey == key { today[id, default: 0] += n }
            }
        }
    }

    mutating func nextPhrase() {
        guard !items.isEmpty else { return }
        let i = items.firstIndex { $0.id == sel } ?? -1
        sel = items[(i + 1) % items.count].id
        pendingSel = sel
    }
}

enum FawzDay {
    private static func cal() -> Calendar {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = .current
        return c
    }

     
    static func key(_ d: Date) -> String {
        let c = cal().dateComponents([.year, .month, .day], from: d)
        return String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
    }

     
    static func adhkarKey(_ d: Date) -> String {
        let c = cal().dateComponents([.year, .month, .day], from: d)
        return "\(c.year ?? 0)-\(c.month ?? 0)-\(c.day ?? 0)"
    }

     
    static func number(_ d: Date) -> Int {
        let c = cal().dateComponents([.year, .month, .day], from: d)
        var utc = Calendar(identifier: .gregorian)
        utc.timeZone = TimeZone(identifier: "UTC")!
        let start = utc.date(from: DateComponents(year: c.year, month: c.month, day: c.day)) ?? d
        return Int((start.timeIntervalSince1970 / 86_400).rounded())
    }

    static func key(dayNumber n: Int) -> String {
        var utc = Calendar(identifier: .gregorian)
        utc.timeZone = TimeZone(identifier: "UTC")!
        let c = utc.dateComponents([.year, .month, .day], from: Date(timeIntervalSince1970: Double(n) * 86_400))
        return String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
    }

     
    static func streak(days: Set<Int>, today: Int) -> Int {
        var d = days.contains(today) ? today : today - 1, n = 0
        while days.contains(d) { n += 1; d -= 1 }
        return n
    }
}

extension WidgetProgress {
    func dailyStreak(at now: Date = Date()) -> Int {
        let set = Set(streakDays.compactMap(FawzDay.numberFromKey))
        return FawzDay.streak(days: set, today: FawzDay.number(now))
    }

    func doneToday(at now: Date = Date()) -> Bool { streakDays.contains(FawzDay.key(now)) }

    func hifzStreak(at now: Date = Date()) -> Int { FawzDay.streak(days: Set(hifzDays), today: FawzDay.number(now)) }

     
    func week(at now: Date = Date()) -> [Bool] {
        let set = Set(streakDays.compactMap(FawzDay.numberFromKey)), t = FawzDay.number(now)
        return (0..<7).map { set.contains(t - 6 + $0) }
    }
}

extension FawzDay {
    static func numberFromKey(_ k: String) -> Int? {
        let p = k.split(separator: "-").compactMap { Int($0) }
        guard p.count == 3 else { return nil }
        var utc = Calendar(identifier: .gregorian)
        utc.timeZone = TimeZone(identifier: "UTC")!
        guard let d = utc.date(from: DateComponents(year: p[0], month: p[1], day: p[2])) else { return nil }
        return Int((d.timeIntervalSince1970 / 86_400).rounded())
    }
}

enum WidgetStore {
    private static var defaults: UserDefaults { UserDefaults(suiteName: FawzIslamShared.appGroup) ?? .standard }

    private static func read<T: Decodable>(_ key: String, _ fallback: T) -> T {
        guard let data = defaults.data(forKey: key), let v = try? JSONDecoder().decode(T.self, from: data) else { return fallback }
        return v
    }

    private static func write<T: Encodable>(_ key: String, _ value: T) {
        if let data = try? JSONEncoder().encode(value) { defaults.set(data, forKey: key) }
    }

    static func prefs() -> WidgetPrefs { read(FawzWidgetKeys.prefs, WidgetPrefs()) }
    static func savePrefs(_ p: WidgetPrefs) { write(FawzWidgetKeys.prefs, p) }

    static func progress() -> WidgetProgress { read(FawzWidgetKeys.progress, WidgetProgress()) }
    static func saveProgress(_ p: WidgetProgress) { write(FawzWidgetKeys.progress, p) }

    static func tasbih() -> TasbihState { read(FawzWidgetKeys.tasbih, TasbihState()) }
    static func saveTasbih(_ t: TasbihState) { write(FawzWidgetKeys.tasbih, t) }

     
    static func dhikrStep() -> Int { defaults.integer(forKey: FawzWidgetKeys.dhikrStep) }
    static func setDhikrStep(_ n: Int) { defaults.set(n, forKey: FawzWidgetKeys.dhikrStep) }

    static var photoURL: URL? {
        FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: FawzIslamShared.appGroup)?
            .appendingPathComponent(FawzWidgetKeys.photoFile)
    }

     
    static let seeKeys: [String] = ["s-tl", "s-tr", "s-ml", "s-mr", "s-bl", "s-br", "m-t", "m-m", "m-b", "l-t", "l-m"]
    static func seeURL(_ key: String) -> URL? {
        FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: FawzIslamShared.appGroup)?
            .appendingPathComponent("fawz-see-\(key).jpg")
    }
}

import Foundation
import CoreFoundation

 
enum WidgetExtraContract {
    static let kinds = ["next", "day", "date", "ayah", "hadith", "dhikr", "tasbih", "quran", "streak", "mday", "mnext", "mdate", "occasion", "prayercalendar", "monthcalendar", "routine", "wudu", "personal", "names", "ramadan", "fast", "readinggoal", "hifz", "clock"]
    static let checks = ["fajr", "dhuhr", "asr", "maghrib", "isha", "quran", "dhikr"]
    static func bool(_ value: Any?) -> Bool? {
        guard let n = value as? NSNumber, CFGetTypeID(n) == CFBooleanGetTypeID() else { return nil }
        return n.boolValue
    }
    static func integer(_ value: Any?, minimum: Int, maximum: Int, fallback: Int) -> Int {
        guard let n = value as? NSNumber, CFGetTypeID(n) != CFBooleanGetTypeID() else { return fallback }
        let v = n.doubleValue
        guard v.isFinite, v.rounded() == v, v >= Double(minimum), v <= Double(maximum) else { return fallback }
        return Int(v)
    }
     
    static func epochMilliseconds(_ value: Any?) -> Double {
        guard let n = value as? NSNumber, CFGetTypeID(n) != CFBooleanGetTypeID() else { return 0 }
        let v = n.doubleValue
        guard v.isFinite, v.rounded() == v, v >= 0, v <= 4_102_444_800_000.0 else { return 0 }
        return v
    }
    static func text(_ value: Any?, limit: Int) -> String {
        guard let s = value as? String, !s.contains("<"), !s.contains(">") else { return "" }
        return String(String.UnicodeScalarView(s.unicodeScalars.filter { !CharacterSet.controlCharacters.contains($0) || $0.value == 10 }.prefix(limit)))
    }
    static func day(_ value: Any?) -> String {
        guard let s = value as? String, s.range(of: "^[0-9]{4}-[0-9]{2}-[0-9]{2}$", options: .regularExpression) != nil else { return "" }
        let f = DateFormatter(); f.calendar = Calendar(identifier: .gregorian); f.locale = Locale(identifier: "en_US_POSIX"); f.timeZone = .current; f.dateFormat = "yyyy-MM-dd"; f.isLenient = false
        guard let d = f.date(from: s), f.string(from: d) == s else { return "" }; return s
    }
    static func dayKey(_ date: Date) -> String {
        let f = DateFormatter(); f.calendar = Calendar(identifier: .gregorian); f.locale = Locale(identifier: "en_US_POSIX"); f.timeZone = .current; f.dateFormat = "yyyy-MM-dd"; return f.string(from: date)
    }
    static func dhikrDisplay(_ text: String, marks: Bool) -> String {
        guard !marks else { return text }
        func strip(_ part: String) -> String {
            String(String.UnicodeScalarView(part.precomposedStringWithCanonicalMapping.unicodeScalars.filter { scalar in
                !((0x0610...0x061A).contains(scalar.value) || (0x064B...0x065F).contains(scalar.value) || scalar.value == 0x0670 || (0x06D6...0x06ED).contains(scalar.value) || (0x08D3...0x08FF).contains(scalar.value))
            }))
        }
        var inQuran = false, output = "", outside = ""
        for scalar in text.unicodeScalars {
            if scalar.value == 0xFD3F { output += strip(outside); outside = ""; inQuran = true; output.unicodeScalars.append(scalar) }
            else if inQuran { output.unicodeScalars.append(scalar); if scalar.value == 0xFD3E { inQuran = false } }
            else { outside.unicodeScalars.append(scalar) }
        }
        return output + strip(outside)
    }
}

struct ExtraPersonal: Codable, Equatable { var type = "verse", verse = "89:27", dua = "h:11015", text = "", title = "" }
struct ExtraRoutine: Codable, Equatable { var day = ""; var checks: [String: Bool] = [:] }
struct ExtraWudu: Codable, Equatable { var state = "unknown"; var at: Double = 0 }
struct ExtraReadingGoal: Codable, Equatable { var day = ""; var target = 2; var done = 0 }
struct WidgetExtraState: Codable, Equatable {
    var v = 1, namesIndex = 0
    var monthSystem = "hijri"
    var personal = ExtraPersonal()
    var routine = ExtraRoutine()
    var wudu = ExtraWudu()
    var readinggoal = ExtraReadingGoal()
    var showDiacritics = false
    var display: [String: Bool] = [:]
    func marks(for kind: String) -> Bool { display[kind] ?? showDiacritics }
    func checks(on date: Date) -> [String: Bool] { routine.day == WidgetExtraContract.dayKey(date) ? routine.checks : [:] }
    func pages(on date: Date) -> Int { readinggoal.day == WidgetExtraContract.dayKey(date) ? readinggoal.done : 0 }
    static func sanitize(_ object: [String: Any]) -> WidgetExtraState {
        var out = WidgetExtraState()
        if let o = object["monthcalendar"] as? [String: Any], let s = o["system"] as? String, ["hijri", "gregorian"].contains(s) { out.monthSystem = s }
        if let o = object["names"] as? [String: Any] { out.namesIndex = WidgetExtraContract.integer(o["index"], minimum: 0, maximum: 98, fallback: 0) }
        if let o = object["personal"] as? [String: Any] {
            if let type = o["type"] as? String, ["verse", "dua", "text"].contains(type) { out.personal.type = type }
            let verse = WidgetExtraContract.text(o["verse"], limit: 7)
            if WidgetExtraContent.shared?.ayahs[verse] != nil { out.personal.verse = verse }
            let dua = WidgetExtraContract.text(o["dua"], limit: 32)
            if WidgetExtraContent.shared?.duas[dua] != nil { out.personal.dua = dua }
            if out.personal.type == "text" { out.personal.text = WidgetExtraContract.text(o["text"], limit: 280); out.personal.title = WidgetExtraContract.text(o["title"], limit: 40) }
        }
        if let o = object["routine"] as? [String: Any] {
            out.routine.day = WidgetExtraContract.day(o["day"])
            if let checks = o["checks"] as? [String: Any] { for key in WidgetExtraContract.checks { out.routine.checks[key] = WidgetExtraContract.bool(checks[key]) ?? false } }
        }
        if let o = object["wudu"] as? [String: Any] {
            let at = WidgetExtraContract.epochMilliseconds(o["at"])
            if let state = o["state"] as? String, ["unknown", "yes", "no"].contains(state), state == "unknown" || at > 0 { out.wudu = ExtraWudu(state: state, at: at) }
        }
        if let o = object["readinggoal"] as? [String: Any] {
            out.readinggoal.day = WidgetExtraContract.day(o["day"])
            out.readinggoal.target = WidgetExtraContract.integer(o["target"], minimum: 1, maximum: 100, fallback: 2)
            out.readinggoal.done = WidgetExtraContract.integer(o["done"], minimum: 0, maximum: 100, fallback: 0)
        }
        out.showDiacritics = WidgetExtraContract.bool(object["showDiacritics"]) ?? false
        if let display = object["display"] as? [String: Any] {
            for kind in WidgetExtraContract.kinds { if let o = display[kind] as? [String: Any], let b = WidgetExtraContract.bool(o["showDiacritics"]) { out.display[kind] = b } }
        }
        return out
    }
}

enum WidgetExtraStore {
    private static let key = "fawz.widgets.local.v1"
    private static var defaults: UserDefaults { UserDefaults(suiteName: FawzIslamShared.appGroup) ?? .standard }
    static func load() -> WidgetExtraState {
        guard let data = defaults.data(forKey: key), let state = try? JSONDecoder().decode(WidgetExtraState.self, from: data) else { return WidgetExtraState() }; return state
    }
    static func save(_ state: WidgetExtraState) { if let data = try? JSONEncoder().encode(state) { defaults.set(data, forKey: key) } }
}

struct WidgetExtraContent: Decodable {
    struct Name: Decodable { let name: String; let meaning: String }
    struct Dua: Decodable { let text: String; let title: String; let href: String }
    let v: Int; let ayahs: [String: String]; let names: [Name]; let duas: [String: Dua]
    static let shared: WidgetExtraContent? = {
        guard let url = Bundle.main.url(forResource: "extra-content", withExtension: "json"), let data = try? Data(contentsOf: url) else { return nil }
        return try? JSONDecoder().decode(WidgetExtraContent.self, from: data)
    }()
}

import Foundation
#if os(Linux)
import Glibc
#else
import Darwin
#endif

enum FawzCounterJournal {
    typealias Map = [String: Any]
    static let maxSafe: Int64 = 9007199254740991
    enum Failure: Error { case invalid, unavailable }
    static func valid(_ value: String, _ pattern: String) -> Bool {
        value.range(of: pattern, options: .regularExpression) != nil
    }
    static func fileRoot() throws -> URL {
        #if os(Linux)
        guard let root = ProcessInfo.processInfo.environment["FAWZ_TEST_STORE"] else { throw Failure.unavailable }
        let parent = URL(fileURLWithPath: root)
        #else
        guard let parent = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: FawzIslamShared.appGroup) else { throw Failure.unavailable }
        #endif
        var dir = parent.appendingPathComponent("DeviceSync", isDirectory:true)
        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories:true)
        #if !os(Linux)
        var values = URLResourceValues(); values.isExcludedFromBackup = true; try dir.setResourceValues(values)
        #endif
        return dir
    }
    static func transaction<T>(_ name: String, _ body: (inout Map) throws -> T) throws -> T {
        guard name == "device" || valid(name,"^[a-f0-9]{64}$") else { throw Failure.invalid }
        let base = try fileRoot()
        let fd = open(base.appendingPathComponent(name+".lock").path, O_CREAT | O_RDWR, 0o600)
        guard fd >= 0 else { throw Failure.unavailable }
        defer { close(fd) }
        guard flock(fd, LOCK_EX) == 0 else { throw Failure.unavailable }
        defer { flock(fd, LOCK_UN) }
        let url = base.appendingPathComponent(name+".json")
        let exists = FileManager.default.fileExists(atPath:url.path)
        var current = Map()
        if exists {
            guard let decoded = try JSONSerialization.jsonObject(with:Data(contentsOf:url)) as? Map else { throw Failure.invalid }
            current = decoded
        }
        let old = current as NSDictionary
        let result = try body(&current)
        if !old.isEqual(to:current) {
            let data = try JSONSerialization.data(withJSONObject:current,options:[.sortedKeys])
            #if os(Linux)
            try data.write(to:url,options:.atomic)
            #else
            try data.write(to:url,options:[.atomic,.completeFileProtectionUntilFirstUserAuthentication])
            #endif
        }
        return result
    }
    static func scope() -> String? {
        try? transaction("device") { d in d["enabled"] as? Bool == true ? d["scope"] as? String : nil }
    }
    static func empty() -> Map { ["v":1,"items":Map(),"cnt":Map(),"max":Map(),"acks":Map()] }
    static func day(_ date: Date) -> String {
        let parts=Calendar(identifier:.gregorian).dateComponents(in:.current,from:date)
        return String(format:"%04d-%02d-%02d",parts.year ?? 0,parts.month ?? 0,parts.day ?? 0)
    }
    @discardableResult
    static func addGlass(_ scope: String, watch: Bool, now: Date = Date()) throws -> Map {
        guard self.scope() == scope else { throw Failure.invalid }
        return try transaction(scope) { state in
            let actor = state["actor"] as? String ?? (watch ? "aw." : "iw.") + UUID().uuidString.replacingOccurrences(of:"-",with:"").lowercased()
            state["actor"]=actor
            let date=day(now), key="water:"+date
            var counts=state["counts"] as? [String:Int64] ?? [:]
            let inc=(counts[key] ?? 0)+250
            guard inc<=maxSafe else { throw Failure.invalid }
            counts[key]=inc; state["counts"]=counts
            let packet:Map=["scope":scope,"actor":actor,"day":date,"inc":inc,"dec":Int64(0),"at":Int64(now.timeIntervalSince1970*1000)]
            if watch {
                var outgoing=state["outgoing"] as? [String:Map] ?? [:]
                outgoing[actor+"."+date+"."+String(inc)]=packet;state["outgoing"]=outgoing
            } else { _=try accept(packet,state:&state) }
            return packet
        }
    }
    static func accept(_ packet: Map, state: inout Map) throws -> String {
        guard let actor=packet["actor"] as? String, valid(actor,"^[A-Za-z0-9_.:-]{1,40}$"),
              let day=packet["day"] as? String,valid(day,"^[0-9]{4}-[0-9]{2}-[0-9]{2}$"),
              let inc=packet["inc"] as? Int64, inc>=250,inc<=maxSafe,inc%250==0,
              (packet["dec"] as? Int64)==0,let at=packet["at"] as? Int64,at>0,at<=maxSafe else { throw Failure.invalid }
        let id=actor+"."+day+"."+String(inc), key="water:"+day
        var pending=state["pending"] as? Map ?? empty(), items=pending["items"] as? Map ?? [:], cnt=pending["cnt"] as? Map ?? [:]
        var components=cnt[key] as? [String:[Int64]] ?? [:]
        let previous=components[actor]?.first ?? 0
        components[actor]=[max(previous,inc),0];cnt[key]=components
        let entry:Map=["id":id,"day":day,"ml":250,"slot":"","at":at]
        items["waterentry:"+id]=["d":actor,"t":at,"del":false,"val":entry] as Map
        pending["items"]=items;pending["cnt"]=cnt;state["pending"]=pending
        return id
    }
    static func receive(_ packet: Map) throws -> String {
        guard let scope=packet["scope"] as? String,self.scope()==scope else {throw Failure.invalid}
        return try transaction(scope){try accept(packet,state:&$0)}
    }
    static func finish(_ packet: Map) throws {
        guard let scope=packet["scope"] as? String,let id=packet["ack"] as? String else {throw Failure.invalid}
        try transaction(scope){state in
            var outgoing=state["outgoing"] as? [String:Map] ?? [:]
            outgoing.removeValue(forKey:id);state["outgoing"]=outgoing
        }
    }
}
