import Foundation
import UIKit
import UserNotifications

 
 
 
 
enum FawzPrayed {
    static let category = "FAWZ_PRAYER"
    static let action = "fawz.prayed"
    static let five = ["fajr", "dhuhr", "asr", "maghrib", "isha"]
    private static let key = "fawz.prayed.pending.v1"

     
     
     
    static func register() {
        let lang = IslamSettingsStore.load().lang
        let prayed = UNNotificationAction(identifier: action, title: FawzText.pick(lang, "صلّيت", "I prayed"), options: [])
        let mine = UNNotificationCategory(identifier: category, actions: [prayed], intentIdentifiers: [], options: [])
        let center = UNUserNotificationCenter.current()
        center.getNotificationCategories { have in
            if let old = have.first(where: { $0.identifier == category }), old.actions.first?.title == prayed.title { return }
            var set = have.filter { $0.identifier != category }
            set.insert(mine)
            center.setNotificationCategories(set)
            NSLog("fawz-prayed: category set (%d in all)", set.count)
        }
    }

     
    @discardableResult
    static func handle(_ response: UNNotificationResponse) -> Bool {
        #if DEBUG
        NSLog("fawz-prayed: response %@ %@", response.actionIdentifier, response.notification.request.identifier)
        #endif
        guard response.actionIdentifier == action else { return false }
        let req = response.notification.request
        let info = req.content.userInfo
        guard let p = info["fawzPrayer"] as? String, five.contains(p) else { return true }
        let at = (info["fawzPrayerAt"] as? NSNumber)?.doubleValue ?? response.notification.date.timeIntervalSince1970 * 1000
        save(p, at: at)
        NSLog("fawz-prayed: saved %@ at %.0f", p, at)
         
        let parts = req.identifier.split(separator: ".")
        let base = parts.count >= 2 ? parts.dropLast().joined(separator: ".") + "." : req.identifier
        let center = UNUserNotificationCenter.current()
        center.getPendingNotificationRequests { pending in
            let ids = pending.map { $0.identifier }.filter { $0.hasPrefix(base) }
            if !ids.isEmpty { center.removePendingNotificationRequests(withIdentifiers: ids) }
        }
        center.getDeliveredNotifications { delivered in
            let ids = delivered.map { $0.request.identifier }.filter { $0.hasPrefix(base) }
            if !ids.isEmpty { center.removeDeliveredNotifications(withIdentifiers: ids) }
        }
        return true
    }

    private static func save(_ p: String, at: Double) {
        var list = pending()
        list.removeAll { ($0["p"] as? String) == p && abs((($0["at"] as? NSNumber)?.doubleValue ?? 0) - at) < 60_000 }
        list.append(["p": p, "at": at, "t": Date().timeIntervalSince1970 * 1000])
        if list.count > 40 { list.removeFirst(list.count - 40) }
        UserDefaults.standard.set(list, forKey: key)
    }

    static func pending() -> [[String: Any]] {
        UserDefaults.standard.array(forKey: key) as? [[String: Any]] ?? []
    }

     
    static func take() -> [[String: Any]] {
        let list = pending()
        UserDefaults.standard.removeObject(forKey: key)
        return list
    }

     
     
     
     
    static func launch() {
        let center = UNUserNotificationCenter.current()
        if center.delegate == nil { center.delegate = FawzEarlyNotifications.shared }
        NSLog("fawz-prayed: launch, background=%d", UIApplication.shared.applicationState == .background ? 1 : 0)
        register()
        #if DEBUG
         
         
        let tv = ProcessInfo.processInfo.environment["FZ_PRAYED_TEST"] ?? UserDefaults.standard.string(forKey: "FZ_PRAYED_TEST")
        NSLog("fawz-prayed: test hook %@", tv ?? "none")
        if let t = tv {
            let f = t.split(whereSeparator: { $0 == "," || $0 == ":" }).map(String.init)
            if f.count == 3, let at = Double(f[1]), let secs = Double(f[2]) {
                let c = UNMutableNotificationContent()
                c.title = "FZTEST \(f[0])"; c.body = "adhan test"; c.categoryIdentifier = category
                c.userInfo = ["fawzAlarm": "adhan-\(f[0])", "fawzPrayer": f[0], "fawzPrayerAt": at]
                let r = UNNotificationRequest(identifier: "fztest.\(f[0]).0", content: c,
                                              trigger: UNTimeIntervalNotificationTrigger(timeInterval: secs, repeats: false))
                center.requestAuthorization(options: [.alert, .sound]) { ok, _ in
                    NSLog("fawz-prayed: test allowed=%d", ok ? 1 : 0)
                    center.add(r) { e in NSLog("fawz-prayed: test notice %@ in %.0f s %@", f[0], secs, e?.localizedDescription ?? "ok") }
                }
            }
        }
        #endif
        NotificationCenter.default.addObserver(forName: UIApplication.didEnterBackgroundNotification, object: nil, queue: .main) { _ in
            register()
        }
    }
}

final class FawzEarlyNotifications: NSObject, UNUserNotificationCenterDelegate {
    static let shared = FawzEarlyNotifications()
     
     
    weak var next: UNUserNotificationCenterDelegate?

     
    static func takeFront() {
        let center = UNUserNotificationCenter.current()
        guard let cur = center.delegate, cur !== shared else { return }
        shared.next = cur
        center.delegate = shared
    }

    private func target(_ center: UNUserNotificationCenter) -> UNUserNotificationCenterDelegate? {
        if let n = next { return n }
        if let other = center.delegate, other !== self { return other }
        return nil
    }

    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification,
                                withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        if let other = target(center) {
            if other.userNotificationCenter?(center, willPresent: notification, withCompletionHandler: completionHandler) == nil {
                completionHandler([.banner, .list, .sound])
            }
            return
        }
        completionHandler([.banner, .list, .sound])
    }

    func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse,
                                withCompletionHandler completionHandler: @escaping () -> Void) {
        if FawzPrayed.handle(response) || FawzReminderAction.handle(response) {
            completionHandler()
            return
        }
        forward(center, response, completionHandler, tries: 0)
    }

     
    private func forward(_ center: UNUserNotificationCenter, _ response: UNNotificationResponse,
                         _ done: @escaping () -> Void, tries: Int) {
        if let other = target(center) {
            if other.userNotificationCenter?(center, didReceive: response, withCompletionHandler: done) == nil { done() }
            return
        }
        guard tries < 60 else { done(); return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) { [weak self] in
            self?.forward(center, response, done, tries: tries + 1)
        }
    }
}
