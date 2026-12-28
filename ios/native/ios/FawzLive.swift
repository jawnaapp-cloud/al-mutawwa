import Foundation
import UIKit
#if canImport(ActivityKit)
import ActivityKit
#endif

 
 
 
 
 
 
enum FawzLive {
    static let onKey = "fawz.iftar.live.on"
    static let window: TimeInterval = 3600
    private static var defaults: UserDefaults { UserDefaults(suiteName: FawzIslamShared.appGroup) ?? .standard }

    static var on: Bool {
        get { defaults.bool(forKey: onKey) }
        set { defaults.set(newValue, forKey: onKey) }
    }

    static var supported: Bool {
        #if canImport(ActivityKit)
        if #available(iOS 16.2, *) { return ActivityAuthorizationInfo().areActivitiesEnabled }
        #endif
        return false
    }

     
    static func launch() {
        NotificationCenter.default.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { _ in
            check()
        }
    }

     
    static func ramadanMaghrib(now: Date = Date()) -> Date? {
        let settings = IslamSettingsStore.load()
        var hijri = Calendar(identifier: .islamicUmmAlQura)
        hijri.timeZone = settings.timeZone
        guard hijri.component(.month, from: settings.hijriDate(now)) == 9 else { return nil }
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = settings.timeZone
        let d = calendar.dateComponents([.year, .month, .day], from: now)
        let key = String(format: "%04ld-%02ld-%02ld", d.year ?? 0, d.month ?? 0, d.day ?? 0)
        guard let m = settings.official?[key], m.count == 6, m[4] > 0 else { return nil }
        return Date(timeIntervalSince1970: Double(m[4]) * 60)
    }

    static func check(now: Date = Date()) {
        #if canImport(ActivityKit)
        guard #available(iOS 16.2, *) else { return }
        let running = Activity<FawzMaghribAttributes>.activities
        var maghrib = on ? ramadanMaghrib(now: now) : nil
        #if DEBUG
         
        if let s = ProcessInfo.processInfo.environment["FZ_IFTAR_TEST"], let ms = Double(s) { maghrib = Date(timeIntervalSince1970: ms / 1000) }
        #endif
         
        for a in running where maghrib == nil || a.content.state.maghrib != maghrib || a.content.state.maghrib <= now {
            Task { await a.end(nil, dismissalPolicy: .immediate) }
        }
        guard let maghrib, maghrib > now, maghrib.timeIntervalSince(now) <= window,
              ActivityAuthorizationInfo().areActivitiesEnabled,
              !running.contains(where: { $0.content.state.maghrib == maghrib }) else { return }
        let settings = IslamSettingsStore.load()
        let f = DateFormatter()
        f.locale = settings.locale
        f.timeZone = settings.timeZone
        f.dateStyle = .none
        f.timeStyle = .short
        let attributes = FawzMaghribAttributes(title: settings.t("رمضان", "Ramadan"), label: settings.t("المغرب بعد", "Maghrib in"),
                                               done: settings.t("المغرب", "Maghrib"), time: f.string(from: maghrib), rtl: settings.isRTL)
        do {
            _ = try Activity.request(attributes: attributes, content: .init(state: .init(maghrib: maghrib), staleDate: maghrib), pushType: nil)
            NSLog("fawz-iftar: started for %.0f", maghrib.timeIntervalSince1970 * 1000)
        } catch {
            NSLog("fawz-iftar: start failed %@", error.localizedDescription)
        }
        #endif
    }
}
