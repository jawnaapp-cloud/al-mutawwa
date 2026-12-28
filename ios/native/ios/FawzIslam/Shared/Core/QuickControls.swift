import Foundation

 
enum FawzQuickStore {
    private static let pendingKey = "fawz.quick.pending.v1"
    static var defaults: UserDefaults? { UserDefaults(suiteName: FawzIslamShared.appGroup) }

    static func setPending(_ target: String) {
        defaults?.set(["target": target, "at": Date().timeIntervalSince1970], forKey: pendingKey)
    }

     
    static func takePendingLink(now: Date = Date()) -> String? {
        guard let defaults, let pending = defaults.dictionary(forKey: pendingKey) else { return nil }
        defaults.removeObject(forKey: pendingKey)
        guard let target = pending["target"] as? String, let at = pending["at"] as? Double,
              (0..<60).contains(now.timeIntervalSince1970 - at) else { return nil }
        let route: String
        switch target {
        case "qibla", "tasbih": route = target
        case "quran": route = "quran/last"  
        case "adhkar": route = "adhkar/" + adhkarPeriod(at: now, settings: IslamSettingsStore.load())
        default: return nil
        }
        return FawzIslamShared.urlScheme + "://" + route
    }

     
     
    static func adhkarPeriod(at now: Date, settings: IslamSettings) -> String {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = settings.timeZone

        func boundaries(for day: Date) -> (fajr: Date, asr: Date, isha: Date)? {
            let parts = calendar.dateComponents([.year, .month, .day], from: day)
            let key = String(format: "%04ld-%02ld-%02ld", parts.year ?? 0, parts.month ?? 0, parts.day ?? 0)
            guard let minutes = settings.official?[key], minutes.count == 6,
                  minutes.allSatisfy({ $0 > 0 }),
                  zip(minutes, minutes.dropFirst()).allSatisfy({ $0.0 < $0.1 }) else { return nil }
            let fajr = Date(timeIntervalSince1970: Double(minutes[0]) * 60)
            let asr = Date(timeIntervalSince1970: Double(minutes[3]) * 60)
            let isha = Date(timeIntervalSince1970: Double(minutes[5]) * 60)
            guard calendar.isDate(fajr, inSameDayAs: day), isha.timeIntervalSince(fajr) < 24 * 3600 else { return nil }
            return (fajr, asr, isha)
        }

        if let today = boundaries(for: now) {
            if now >= today.fajr {
                if now < today.asr { return "morning" }
                return now < today.isha.addingTimeInterval(3600) ? "evening" : "sleep"
            }
             
            if let yesterday = calendar.date(byAdding: .day, value: -1, to: now),
               let previous = boundaries(for: yesterday) {
                return now < previous.isha.addingTimeInterval(3600) ? "evening" : "sleep"
            }
            return "sleep"  
        }
         
         
        let hour = calendar.component(.hour, from: now)
        if hour >= 3 && hour < 15 { return "morning" }
        return hour >= 15 && hour < 22 ? "evening" : "sleep"
    }
}

 
#if os(iOS) && compiler(>=6.0)
import AppIntents

@available(iOS 18.0, *)
enum FawzQuickTarget: String, AppEnum {
    case qibla, adhkar, tasbih, quran

    static var typeDisplayRepresentation: TypeDisplayRepresentation = .init(
        name: LocalizedStringResource("Quick control", table: "QuickControls"))
    static var caseDisplayRepresentations: [Self: DisplayRepresentation] = [
        .qibla: .init(title: LocalizedStringResource("Qibla", table: "QuickControls")),
        .adhkar: .init(title: LocalizedStringResource("Adhkar", table: "QuickControls")),
        .tasbih: .init(title: LocalizedStringResource("Tasbih", table: "QuickControls")),
        .quran: .init(title: LocalizedStringResource("Quran", table: "QuickControls"))
    ]
}

@available(iOS 18.0, *)
struct OpenFawzQuickIntent: OpenIntent {
    static var title: LocalizedStringResource = .init("Open quick control", table: "QuickControls")
    static var openAppWhenRun: Bool = true

    @Parameter(title: LocalizedStringResource("Quick control", table: "QuickControls"))
    var target: FawzQuickTarget

    init() {}
    init(_ target: FawzQuickTarget) { self.target = target }

    func perform() async throws -> some IntentResult {
        FawzQuickStore.setPending(target.rawValue)
        await MainActor.run { NotificationCenter.default.post(name: ToolLinkStore.note, object: nil) }
        return .result()
    }
}

@available(iOS 17.0, *)
struct FawzAddGlassIntent: AppIntent {
    static var title: LocalizedStringResource = .init("Add a glass", table:"QuickControls")
    static var openAppWhenRun: Bool = false
    func perform() async throws -> some IntentResult & ProvidesDialog {
        guard let scope=FawzCounterJournal.scope() else {
            return .result(dialog: IntentDialog(LocalizedStringResource("Sign in to device sync first.",table:"QuickControls")))
        }
        _=try FawzCounterJournal.addGlass(scope,watch:false)
        return .result(dialog: IntentDialog(LocalizedStringResource("Added 250 ml.",table:"QuickControls")))
    }
}
#endif
