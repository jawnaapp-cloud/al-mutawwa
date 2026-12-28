 
import Foundation
import CryptoKit
import Capacitor
import UIKit
#if canImport(AlarmKit)
import AlarmKit
import AppIntents
import SwiftUI
import ActivityKit
#endif

enum FawzLoud {
    private static let d = UserDefaults.standard
    private static var observer: Task<Void, Never>?
    private static let retrySlots = 8  
    static var lastError: String { d.string(forKey: "fawz.loud.error") ?? "" }
    static func error(_ e: Error) { d.set(String(describing: e), forKey: "fawz.loud.error") }
    static func isLoud(_ a: [String: Any]) -> Bool {
        guard let id = a["id"] as? String, !id.hasPrefix("adhan-") else { return false }
        return (a["mission"] as? String ?? "none") != "none"
    }
    static func uuid(_ id: String) -> UUID {
        var b = Array(SHA256.hash(data: Data(("fawz-loud:" + id).utf8)).prefix(16))
        b[6] = (b[6] & 15) | 0x50; b[8] = (b[8] & 63) | 0x80
        return UUID(uuid: (b[0],b[1],b[2],b[3],b[4],b[5],b[6],b[7],b[8],b[9],b[10],b[11],b[12],b[13],b[14],b[15]))
    }
    static var available: Bool {
        #if canImport(AlarmKit)
        if #available(iOS 26.0, *) { return AlarmManager.shared.authorizationState == .authorized }
        #endif
        return false
    }
    static var authorization: String {
        #if canImport(AlarmKit)
        if #available(iOS 26.0, *) {
            switch AlarmManager.shared.authorizationState {
            case .authorized: return "authorized"
            case .denied: return "denied"
            default: return "notDetermined"
            }
        }
        #endif
        return "unsupported"
    }
    static func requestAccess(_ done: @escaping (Bool) -> Void) {
        #if canImport(AlarmKit)
        if #available(iOS 26.0, *) {
            Task { do { let s = try await AlarmManager.shared.requestAuthorization(); done(s == .authorized) }
                   catch { self.error(error); done(false) } }
            return
        }
        #endif
        done(false)
    }
    static func authorizeIfNeeded(_ list: [[String: Any]], done: @escaping () -> Void) {
        if authorization == "notDetermined", list.contains(where: { ($0["enabled"] as? Bool) == true && isLoud($0) }) {
            requestAccess { _ in done() }
        } else { done() }
    }
    private static func rows() -> [[String: Any]] {
        guard let data = d.data(forKey: "fawz.alarms") else { return [] }
        return (try? JSONSerialization.jsonObject(with: data) as? [[String: Any]]) ?? []
    }
    static func pending() -> String? { d.string(forKey: "fawz.loud.active") }
    static func noteRing(_ id: String) { d.set(id, forKey: "fawz.loud.active") }
    static func requestOpen(_ id: String) { noteRing(id); d.set(id, forKey: "fawz.loud.open") }
    static func takeOpen() -> String? { d.string(forKey: "fawz.loud.open") ?? pending() }
    static func nextRetry(_ id: String) -> Double {
        let now = Date().timeIntervalSince1970
        return retries(id).values.filter { $0 > now }.min().map { $0 * 1000 } ?? 0
    }
    private static func retries(_ id: String) -> [String: Double] { d.dictionary(forKey: "fawz.loud.retry." + id) as? [String: Double] ?? [:] }
    @discardableResult static func missionDone(_ id: String) -> Bool {
        d.removeObject(forKey:"fawz.loud.error")
        guard cancelChain(id) else {return false}
        #if canImport(AlarmKit)
        if #available(iOS 26.0, *), available {
            do {if try AlarmManager.shared.alarms.contains(where:{$0.id == uuid(id) && $0.state == .alerting}) {try AlarmManager.shared.stop(id:uuid(id))}}
            catch {self.error(error);return false}
        }
        #endif
        d.set(Date().timeIntervalSince1970,forKey:"fawz.loud.completed."+id)
        d.removeObject(forKey:"fawz.loud.due."+id)
        if pending() == id {d.removeObject(forKey:"fawz.loud.active");d.removeObject(forKey:"fawz.loud.open")}
        return true
    }
    @discardableResult static func cancelChain(_ id: String) -> Bool {
        let chain=retries(id)
        var failed=[String:Double]()
        #if canImport(AlarmKit)
        if #available(iOS 26.0, *), available {
            do {
                let scheduled=Set(try AlarmManager.shared.alarms.map{$0.id})
                for (s,t) in chain {
                    guard let u=UUID(uuidString:s),scheduled.contains(u) else {continue}
                    do {try AlarmManager.shared.cancel(id:u)} catch {failed[s]=t;self.error(error)}
                }
            }catch{failed=chain;self.error(error)}
        }
        #endif
        if failed.isEmpty {d.removeObject(forKey:"fawz.loud.retry."+id)}else{d.set(failed,forKey:"fawz.loud.retry."+id)}
        if pending() != id && failed.isEmpty {d.removeObject(forKey:"fawz.loud.due."+id)}
        return failed.isEmpty
    }
     
    static func sync(_ list: [[String: Any]], completion: @escaping (Set<String>) -> Void) {
        #if canImport(AlarmKit)
        guard #available(iOS 26.0, *), available else { completion([]); return }
        Task { @MainActor in
            var handled = Set<String>()
            d.removeObject(forKey: "fawz.loud.error")
            let enabled = list.filter { ($0["enabled"] as? Bool) == true && isLoud($0) }
            let keep = Set(enabled.compactMap { ($0["id"] as? String).map { uuid($0) } })
            let retryIds = Set(rows().flatMap { a -> [UUID] in
                guard let id = a["id"] as? String else { return [] }; return retries(id).keys.compactMap { UUID(uuidString: $0) }
            })
            do {
                for old in try AlarmManager.shared.alarms where !keep.contains(old.id) && !retryIds.contains(old.id) {
                     
                    if let active = pending(), uuid(active) == old.id { continue }
                    try AlarmManager.shared.cancel(id: old.id)
                }
            } catch { self.error(error) }
            for a in enabled {
                guard let id = a["id"] as? String else { continue }
                do {
                    if pending() != id {
                        try await schedule(a)
                        if let ms = nextAt(a), ms > Date().timeIntervalSince1970 * 1000 {
                            d.set(ms/1000,forKey:"fawz.loud.due."+id)
                            await reserve(id, first: Date(timeIntervalSince1970: ms / 1000 + 60))
                        }
                    }
                    handled.insert(id)
                } catch { self.error(error) }
            }
            completion(handled)
        }
        #else
        completion([])
        #endif
    }
    private static func nextAt(_ a: [String: Any]) -> Double? {
        let times = ((a["upcoming"] as? [NSNumber]) ?? []).map { $0.doubleValue } + [(a["nextAt"] as? NSNumber)?.doubleValue ?? 0]
        return times.filter { $0 > Date().timeIntervalSince1970 * 1000 + 500 }.min()
    }
    static func observe(_ ring: @escaping (String) -> Void) {
        #if canImport(AlarmKit)
        guard #available(iOS 26.0, *), observer == nil else { return }
        observer = Task { @MainActor in
            for await alarms in AlarmManager.shared.alarmUpdates {
                for alarm in alarms where alarm.state == .alerting {
                    if let a = rows().first(where: { a in
                        guard let id = a["id"] as? String else { return false }
                        return uuid(id) == alarm.id || retries(id)[alarm.id.uuidString] != nil
                    }), let id = a["id"] as? String {
                        noteRing(id)
                         
                        if UIApplication.shared.applicationState == .active { ring(id) }
                    }
                }
            }
        }
        #endif
    }
    static func foreground(_ ring: @escaping (String) -> Void) {
        #if canImport(AlarmKit)
        guard #available(iOS 26.0, *), available else { return }
        if let id = pending() { ring(id); return }
         
        for a in rows() {
            guard let id=a["id"] as? String, isLoud(a) else {continue}
            let due=d.double(forKey:"fawz.loud.due."+id),completed=d.double(forKey:"fawz.loud.completed."+id),now=Date().timeIntervalSince1970
            if due>completed && due<=now && now-due<48*3600 {noteRing(id);ring(id);return}
        }
        for alarm in (try? AlarmManager.shared.alarms) ?? [] where alarm.state == .alerting {
            if let a = rows().first(where: { a in
                guard let id = a["id"] as? String else { return false }
                return uuid(id) == alarm.id || retries(id)[alarm.id.uuidString] != nil
            }), let id = a["id"] as? String { noteRing(id); ring(id); return }
        }
        #endif
    }
     
    static func handoff(_ id: String) {
        #if canImport(AlarmKit)
        if #available(iOS 26.0, *), available {
            Task { @MainActor in
                await reserve(id, first: Date().addingTimeInterval(60), reset: true)
                for a in (try? AlarmManager.shared.alarms) ?? [] where a.state == .alerting && (a.id == uuid(id) || retries(id)[a.id.uuidString] != nil) {
                    try? AlarmManager.shared.stop(id: a.id)
                }
            }
        }
        #endif
    }
    #if canImport(AlarmKit)
    @available(iOS 26.0, *) private static func schedule(_ a: [String: Any]) async throws {
        guard let id = a["id"] as? String else { return }
        let days = (a["days"] as? [NSNumber] ?? []).map { $0.intValue }.filter { (0...6).contains($0) }
        let time = (a["time"] as? String ?? "").split(separator: ":").compactMap { Int($0) }
        let schedule: Alarm.Schedule
        if (a["prayer"] as? String ?? "").isEmpty, !days.isEmpty, time.count >= 2 {
            let wd: [Locale.Weekday] = [.sunday,.monday,.tuesday,.wednesday,.thursday,.friday,.saturday]
            schedule = .relative(.init(time: .init(hour: time[0], minute: time[1]), repeats: .weekly(Set(days).sorted().map { wd[$0] })))
        } else {
            guard let ms = nextAt(a) else { throw NSError(domain:"FawzAlarm",code:1,userInfo:[NSLocalizedDescriptionKey:"The alarm time passed while preparing its sound. Set a new future time."]) }
            schedule = .fixed(Date(timeIntervalSince1970: ms / 1000))
        }
        try await add(uuid: uuid(id), alarm: a, schedule: schedule)
    }
    @available(iOS 26.0, *) private static func add(uuid: UUID, alarm: [String: Any], schedule: Alarm.Schedule) async throws {
        let id = alarm["id"] as? String ?? "", lg = FawzText.code(alarm["lang"] as? String ?? IslamSettingsStore.load().lang)  
        let mission = AlarmButton(text: LocalizedStringResource(stringLiteral: FawzText.pick(lg, "افتح المهمة", "Open mission")), textColor: .white, systemImageName: "checkmark.circle")
        let later = AlarmButton(text: LocalizedStringResource(stringLiteral: FawzText.pick(lg, "بعد دقيقة", "In 1 minute")), textColor: .black, systemImageName: "arrow.clockwise")
        let title = (alarm["title"] as? String).flatMap { $0.isEmpty ? nil : $0 } ?? "المطوع"
        let alert = AlarmPresentation.Alert(title: LocalizedStringResource(stringLiteral: title), stopButton: mission, secondaryButton: later, secondaryButtonBehavior: .custom)
        let attrs = AlarmAttributes<FawzLoudMeta>(presentation: AlarmPresentation(alert: alert), metadata: FawzLoudMeta(), tintColor: Color(red: 0.83, green: 0.69, blue: 0.42))
        let config = AlarmManager.AlarmConfiguration<FawzLoudMeta>(schedule: schedule, attributes: attrs,
            stopIntent: FawzLoudMissionIntent(alarmId: id), secondaryIntent: FawzLoudStopIntent(alarmId: id),
            sound: .named(JawnaAlarmPlugin.soundFile(JSTypes.coerceDictionaryToJSObject(alarm) ?? [:])))
        _ = try await AlarmManager.shared.schedule(id: uuid, configuration: config)
    }
    @available(iOS 26.0, *) static func reserve(_ id: String, first: Date, reset: Bool = false) async {
        guard let a = rows().first(where: { $0["id"] as? String == id }) else { return }
        if reset { cancelChain(id) }
        var chain = retries(id)
        let now = Date().timeIntervalSince1970
         
        let alerting = Set(((try? AlarmManager.shared.alarms) ?? []).filter { $0.state == .alerting }.map { $0.id.uuidString })
        chain = chain.filter { $0.value > now || alerting.contains($0.key) }
        var at = max(first.timeIntervalSince1970, now + 2)
        for _ in 0..<retrySlots {
            if !chain.values.contains(where: { abs($0 - at) < 20 }) {
                let u = UUID()
                do { try await add(uuid: u, alarm: a, schedule: .fixed(Date(timeIntervalSince1970: at))); chain[u.uuidString] = at }
                catch { self.error(error); break }
            }
            at += 60
        }
        d.set(chain, forKey: "fawz.loud.retry." + id)
    }
    @available(iOS 26.0, *) static func rearm(_ id: String) async {
        noteRing(id)
        await reserve(id, first: Date().addingTimeInterval(60), reset: true)
    }
    #endif
}
#if canImport(AlarmKit)
@available(iOS 26.0, *) struct FawzLoudMeta: AlarmMetadata {}
@available(iOS 26.0, *) struct FawzLoudStopIntent: LiveActivityIntent {
    static let title: LocalizedStringResource = "Ring again in one minute"
    static let isDiscoverable = false
    @Parameter(title: "Alarm") var alarmId: String
    init() { alarmId = "" }; init(alarmId: String) { self.alarmId = alarmId }
    func perform() async throws -> some IntentResult { await FawzLoud.rearm(alarmId); return .result() }
}
@available(iOS 26.0, *) struct FawzLoudMissionIntent: LiveActivityIntent {
    static let title: LocalizedStringResource = "Open alarm mission"
    static let isDiscoverable = false
    static let openAppWhenRun = true
    @Parameter(title: "Alarm") var alarmId: String
    init() { alarmId = "" }; init(alarmId: String) { self.alarmId = alarmId }
    func perform() async throws -> some IntentResult {
        FawzLoud.requestOpen(alarmId)
        await FawzLoud.rearm(alarmId)
        await MainActor.run { NotificationCenter.default.post(name: .fawzLoudOpen, object: alarmId) }
        return .result()
    }
}
#endif
extension Notification.Name { static let fawzLoudOpen = Notification.Name("fawzLoudOpen") }
