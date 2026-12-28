 
 
 
 
 
 
 
 
 
 
 
 
 
 
import AVFoundation
import AudioToolbox
import CryptoKit
import Capacitor
import UIKit
import UniformTypeIdentifiers
import UserNotifications
import WebKit

 

struct FawzRouter: Router {
    var basePath: String = ""
     
     
    static var currentBase: String = (Bundle.main.resourcePath ?? "") + "/public"

    static func bundleHas(_ path: String) -> Bool {
        return FileManager.default.fileExists(atPath: currentBase + path)
    }

    func route(for path: String) -> String {
        if !basePath.isEmpty { FawzRouter.currentBase = basePath }
        let clean = path.isEmpty ? "/" : path
        if clean == "/" { return basePath + "/index.html" }
        let ext = URL(fileURLWithPath: clean).pathExtension
        if !ext.isEmpty { return basePath + clean }
         
         
        let folder = clean.hasSuffix("/") ? clean : clean + "/"
        let candidate = basePath + folder + "index.html"
        if FileManager.default.fileExists(atPath: candidate) { return candidate }
        return basePath + "/index.html"
    }
}

 

class FawzBridgeViewController: CAPBridgeViewController {
    static let lightBackground = UIColor(red: 0xF2 / 255.0, green: 0xF2 / 255.0, blue: 0xF7 / 255.0, alpha: 1)
    static let background = UIColor { traits in
        traits.userInterfaceStyle == .dark ? UIColor.black : FawzBridgeViewController.lightBackground
    }

    override func router() -> Router {
        return FawzRouter()
    }

     
    override func webView(with frame: CGRect, configuration: WKWebViewConfiguration) -> WKWebView {
        let c = FawzSchemeHandler.wrap(configuration, scheme: "capacitor")
         
         
         
        c.suppressesIncrementalRendering = true
        let page = super.webView(with: frame, configuration: c)
        FawzCarWebAudio.shared.install(on: page)
        return page
    }

    private var deepLinkTries = 0

    private var deepLinkRetry: DispatchWorkItem?

    override func capacitorDidLoad() {
        super.capacitorDidLoad()
        bridge?.registerPluginInstance(JawnaAlarmPlugin())
        bridge?.registerPluginInstance(FawzIslamPlugin())
        bridge?.registerPluginInstance(FawzQuickPlugin())   
        bridge?.registerPluginInstance(FawzOfflinePlugin())
        bridge?.registerPluginInstance(FawzMediaPlugin())
        bridge?.registerPluginInstance(FawzPrayerSoundPlugin())
        bridge?.registerPluginInstance(FawzDeviceAccountPlugin())
        bridge?.registerPluginInstance(FawzAsrPlugin())    
        bridge?.registerPluginInstance(FawzCtcPlugin())    
        bridge?.registerPluginInstance(FawzMapsPlugin())   
        bridge?.registerPluginInstance(FawzHeadingPlugin())   
        bridge?.registerPluginInstance(FawzIconPlugin())   
        bridge?.registerPluginInstance(FawzBlockerPlugin())   
        bridge?.registerPluginInstance(FawzDnsPlugin())    
        bridge?.registerPluginInstance(FawzNativePlugin())   
        bridge?.registerPluginInstance(FawzReaderPlugin())   
         
        NotificationCenter.default.addObserver(self, selector: #selector(deepLinkArrived), name: FawzDeepLink.notification, object: nil)
         
        NotificationCenter.default.addObserver(self, selector: #selector(pendingToolOpen), name: ToolLinkStore.note, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(pendingToolOpen), name: UIApplication.didBecomeActiveNotification, object: nil)
        pendingToolOpen()
        openPendingDeepLink()
         
         
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio, options: [])
        view.backgroundColor = Self.background
        webView?.isOpaque = false
        webView?.backgroundColor = Self.background
        webView?.scrollView.backgroundColor = Self.background
        FawzPageBackground25.install(on: self)  
         
        loadingWatch = webView?.observe(\.isLoading, options: [.new]) { [weak self] _, change in
            let loading = change.newValue ?? false
            DispatchQueue.main.async { if loading { self?.coverPage() } else { self?.uncoverSoon(); self?.checkSafeArea() } }
        }
    }

     
     
     
    private var safeAreaReloads = 0

    override func viewSafeAreaInsetsDidChange() {
        super.viewSafeAreaInsetsDidChange()
        checkSafeArea()
    }

    private func checkSafeArea() {
        guard safeAreaReloads < 2, let web = webView, web.url != nil, !web.isLoading, view.safeAreaInsets.top > 20 else { return }
        let js = "(function(){var d=document.createElement('div');d.style.cssText='position:fixed;top:0;left:0;width:1px;visibility:hidden;pointer-events:none;height:env(safe-area-inset-top)';(document.body||document.documentElement).appendChild(d);var h=d.getBoundingClientRect().height;d.remove();return h;})()"
        web.evaluateJavaScript(js) { [weak self] value, _ in
            guard let self = self, let h = (value as? NSNumber)?.doubleValue, h < 1,
                  self.view.safeAreaInsets.top > 20, self.safeAreaReloads < 2, self.webView?.isLoading == false else { return }
            self.safeAreaReloads += 1
            self.webView?.reload()
        }
    }

     
     
     
     
    private var loadingWatch: NSKeyValueObservation?
    private var pageCover: UIView?
    private var coverToken = 0

    private func coverPage() {
        guard let web = webView, web.url != nil, web.window != nil else { return }
        if pageCover == nil {
            guard let shot = web.snapshotView(afterScreenUpdates: false) else { return }
            shot.frame = web.bounds
            shot.autoresizingMask = [.flexibleWidth, .flexibleHeight]
            shot.isUserInteractionEnabled = false
            web.addSubview(shot)  
            pageCover = shot
        }
        coverToken += 1  
        let token = coverToken
        DispatchQueue.main.asyncAfter(deadline: .now() + 3) { [weak self] in
            if self?.coverToken == token { self?.uncover() }
        }
    }

    private func uncoverSoon() {
        guard pageCover != nil, let web = webView else { return }
        let token = coverToken
         
         
        let js = "var f = function () { return new Promise(function (r) { requestAnimationFrame(function () { r(); }); }); };" +
            "await f(); await f(); var h = window.fawzHolds;" +
            "if (h && h.length) await Promise.race([Promise.all(h.map(function (p) { return Promise.resolve(p).catch(function () {}); })), new Promise(function (r) { setTimeout(r, 900); })]);" +
            "await f(); return 1;"
        web.callAsyncJavaScript(js,
                                arguments: [:], in: nil, in: .page) { [weak self] _ in
            DispatchQueue.main.async { if self?.coverToken == token { self?.uncover() } }
        }
    }

    private func uncover() {
        guard let shot = pageCover else { return }
        pageCover = nil
        coverToken += 1
         
        shot.removeFromSuperview()
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = Self.background
        openLaunchLink()
    }

     
     
     
     
    private func openLaunchLink() {
        guard FawzDeepLink.pending != nil, let web = webView, let base = bridge?.config.serverURL,
              let target = FawzDeepLink.pending, let url = URL(string: target, relativeTo: base)?.absoluteURL else { return }
        _ = FawzDeepLink.take()
        web.load(URLRequest(url: url))
    }

     
     
     
    private var lastLayoutSize = CGSize.zero

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        let size = view.bounds.size
        guard size != lastLayoutSize else { return }
         
        guard let page = webView else { return }
        for surface in [page.scrollView as UIView] + page.scrollView.subviews {
            for case let tap as UITapGestureRecognizer in surface.gestureRecognizers ?? [] {
                if tap.numberOfTapsRequired == 2 && tap.numberOfTouchesRequired == 1 {
                    tap.isEnabled = false
                }
            }
        }
        let first = lastLayoutSize == .zero
        lastLayoutSize = size
        if !first {
            webView?.evaluateJavaScript("window.dispatchEvent(new Event('resize'))", completionHandler: nil)
        }
    }

     
     
    @objc private func pendingToolOpen() {
        if let link = ToolLinkStore.takePending(), let url = URL(string: link) { FawzDeepLink.handle(url) }
        if let link = FawzQuickStore.takePendingLink(), let url = URL(string: link) { FawzDeepLink.handle(url) }
        FawzQuickActions.install()
    }

    @objc private func deepLinkArrived() {
        deepLinkTries = 0
        openPendingDeepLink()
    }

     
     
    @objc func openPendingDeepLink() {
        guard FawzDeepLink.pending != nil else { return }
        let path = webView?.url?.path ?? "/"
        guard let webView = webView, webView.url != nil, !webView.isLoading, path != "/", path != "/index.html" else {
            deepLinkTries += 1
            if deepLinkTries < 60 {
                deepLinkRetry?.cancel()
                let retry = DispatchWorkItem { [weak self] in self?.openPendingDeepLink() }
                deepLinkRetry = retry
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.25, execute: retry)
            }
            return
        }
        guard let target = FawzDeepLink.take() else { return }
         
        if target == path, webView.url?.query == nil { return }
        guard let data = try? JSONSerialization.data(withJSONObject: [target]),
              let literal = String(data: data, encoding: .utf8) else { return }
        webView.evaluateJavaScript("location.href = \(literal)[0];", completionHandler: nil)
    }
}

 

enum FawzDeepLink {
    static let notification = Notification.Name("FawzDeepLink")
    private(set) static var pending: String?

     
     
     
     
    static func path(for url: URL) -> String? {
        guard url.scheme?.lowercased() == "fawz" else { return nil }
        let rest = url.path.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        switch (url.host ?? "").lowercased() {
        case "hadith":
            if rest == "today" { return "/islam/today/#hadith-card" }  
            guard let n = Int(rest), n > 0 else { return "/islam/hadith/" }
            return "/islam/hadith/#\(n)"
        case "quran":
            if rest == "last" {  
                let p = WidgetStore.progress()
                guard let s = p.quranSurah, (1...114).contains(s) else { return "/islam/quran/" }
                if let a = p.quranAyah, a > 0 { return "/islam/quran/#\(s):\(a)" }
                return "/islam/quran/#\(s)"
            }
            let parts = rest.split(separator: ":").compactMap { Int($0) }
            guard let s = parts.first, (1...114).contains(s) else { return "/islam/quran/" }
            if parts.count > 1, parts[1] > 0 { return "/islam/quran/#\(s):\(parts[1])" }
            return "/islam/quran/#\(s)"
        case "prayer": return "/islam/prayer/"
         
        case "adhkar":
            switch rest { case "auto":  
                              let h = Calendar.current.component(.hour, from: Date())
                              return h >= 3 && h < 15 ? "/islam/adhkar/#cat-morning" : "/islam/adhkar/#cat-evening"
                          case "morning": return "/islam/adhkar/#cat-morning"
                          case "evening": return "/islam/adhkar/#cat-evening"
                          case "sleep": return "/islam/adhkar/#cat-sleep"
                          default: return "/islam/adhkar/" }
        case "tasbih": return "/islam/adhkar/#tasbih"
        case "today": return "/islam/today/"
        case "hifz": return "/islam/hifz/"
        case "calendar": return "/islam/calendar/"
        case "widgets":
            guard WidgetExtraContract.kinds.contains(rest) else { return "/islam/widgets/" }
            var path = "/islam/widgets/?kind=" + rest
            let query = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems ?? []
            if query.first(where: { $0.name == "full" })?.value == "1" { path += "&full=1" }
            if ["clock", "dhikr"].contains(rest),
               let a = query.first(where: { $0.name == "ci" })?.value, let ci = Int(a), (0...500).contains(ci),
               let b = query.first(where: { $0.name == "zi" })?.value, let zi = Int(b), (0...500).contains(zi) { path += "&ci=\(ci)&zi=\(zi)" }
            return path
         
        case "wird": return "/islam/adhkar/#wird"
        case "qibla": return "/islam/qibla/"
        case "mosques": return "/islam/mosques/"
        case "reminders": return "/islam/reminders/"
        case "alarm": return "/islam/alarm/"
        case "zakat": return "/islam/zakat/"
        case "hajj": return "/islam/hajj/"
        case "tasmee": return "/islam/tasmee/"
        case "tools": return "/islam/settings/"  
        case "home", "": return "/islam/quran/"  
        default: return nil
        }
    }

    @discardableResult
    static func handle(_ url: URL?) -> Bool {
        guard let url, let target = path(for: url) else { return false }
        pending = target
        NotificationCenter.default.post(name: notification, object: nil)
        return true
    }

    static func take() -> String? {
        defer { pending = nil }
        return pending
    }
}

 

 
 
enum FawzQuickActions {
    static func install() {
        let lang = IslamSettingsStore.load().lang  
        let items: [(link: String, ar: String, en: String, symbol: String)] = [
            ("quran/last", "القرآن", "Quran", "book.fill"),
            ("adhkar/auto", "الأذكار", "Adhkar", "moon.stars.fill"),
            ("tasbih", "السبحة", "Tasbih", "circle.dotted"),
            ("qibla", "القبلة", "Qibla", "location.north.circle.fill")]
        UIApplication.shared.shortcutItems = items.map {
            UIApplicationShortcutItem(type: "\(FawzIslamShared.urlScheme)://\($0.link)", localizedTitle: FawzText.pick(lang, $0.ar, $0.en),
                                      localizedSubtitle: nil, icon: UIApplicationShortcutIcon(systemImageName: $0.symbol), userInfo: nil)
        }
    }

    @discardableResult
    static func handle(_ item: UIApplicationShortcutItem?) -> Bool {
        guard let item, let url = URL(string: item.type) else { return false }
        return FawzDeepLink.handle(url)
    }
}

 

@objc(JawnaAlarmPlugin)
public class JawnaAlarmPlugin: CAPPlugin, CAPBridgedPlugin, NotificationHandlerProtocol, AVAudioPlayerDelegate {
    public let identifier = "JawnaAlarmPlugin"
    public let jsName = "JawnaAlarm"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "planReminders", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setAlarms", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stopRinging", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "snooze", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getRinging", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "checkPermissions", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "requestPermissions", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openAppSettings", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "gentle", returnType: CAPPluginReturnPromise),  
        CAPPluginMethod(name: "quiet", returnType: CAPPluginReturnPromise),  
        CAPPluginMethod(name: "ringStatus", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "loudStatus", returnType: CAPPluginReturnPromise),  
        CAPPluginMethod(name: "loudAccess", returnType: CAPPluginReturnPromise),  
        CAPPluginMethod(name: "takePrayed", returnType: CAPPluginReturnPromise),  
        CAPPluginMethod(name: "iftarLive", returnType: CAPPluginReturnPromise)  
    ]

    static let prefix = "fawz-alarm."
    static let remote = "https://your-server.example"
     
    static let burst = 3
    private let storeKey = "fawz.alarms"
    private var vibrationTimer: Timer?
    private var foregroundTimer: Timer?
    private var previousHandler: NotificationHandlerProtocol?
    private var ringingId: String?
    private var player: AVAudioPlayer?
    private var streamPlayer: AVPlayer?
    private var prayerRings = false
    private var partLoading = false    
    private var ring = 0               
    private var rampTimer: Timer?
    private var boundaryObserver: Any?
    private var endObserver: NSObjectProtocol?

    override public func load() {
         
         
        if let router = bridge?.notificationRouter {
            previousHandler = router.localNotificationHandler
            router.localNotificationHandler = self
        }
         
        NotificationCenter.default.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { _ in
            Self.tidyDelivered()
        }
        NotificationCenter.default.addObserver(self, selector: #selector(adhanCutOff(_:)), name: UIApplication.didEnterBackgroundNotification, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(adhanCutOff(_:)), name: AVAudioSession.interruptionNotification, object: nil)
        MainActor.assumeIsolated { FawzCarPlayback.shared.endSilentAlarm = { [weak self] in self?.endSilentAlarm() } }
        Self.tidyDelivered()
        FawzPrayed.register()  
        FawzEarlyNotifications.takeFront()  
        FawzLoud.observe { [weak self] id in self?.startRinging(id, systemAlert: true) }
        DispatchQueue.main.async { [weak self] in FawzLoud.foreground { id in self?.startRinging(id) } }
        NotificationCenter.default.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { [weak self] _ in
            FawzLoud.foreground { id in self?.startRinging(id) }
        }
         
        foregroundTimer = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak self] _ in
            guard UIApplication.shared.applicationState == .active else { return }
            FawzLoud.foreground { id in self?.startRinging(id) }
        }
         
        NotificationCenter.default.addObserver(forName: .fawzLoudOpen, object: nil, queue: .main) { [weak self] n in
            if let id = n.object as? String { self?.startRinging(id) }
        }
    }

     
     
    @objc func takePrayed(_ call: CAPPluginCall) {
        FawzPrayed.register()
        call.resolve(["items": FawzPrayed.take()])
    }

     
     
    @objc func iftarLive(_ call: CAPPluginCall) {
        if let on = call.getBool("on") { FawzLive.on = on }
        DispatchQueue.main.async { FawzLive.check() }
        call.resolve(["on": FawzLive.on, "supported": FawzLive.supported])
    }

     
    @objc func loudStatus(_ call: CAPPluginCall) {
        var ios26 = false
        if #available(iOS 26.0, *) { ios26 = true }
        call.resolve(["supported": true, "alarmKit": ios26, "authorized": FawzLoud.available, "authorization": FawzLoud.authorization, "error": FawzLoud.lastError])
    }
    @objc func loudAccess(_ call: CAPPluginCall) {
        FawzLoud.requestAccess { ok in
            if ok { self.rescheduleStored() }
            var ios26 = false
            if #available(iOS 26.0, *) { ios26 = true }
            call.resolve(["supported": true, "alarmKit": ios26, "authorized": ok])
        }
    }

     
     
    static func tidyDelivered() {
        let center = UNUserNotificationCenter.current()
        center.getDeliveredNotifications { delivered in
            let old = delivered.filter { Date().timeIntervalSince($0.date) > 10 * 60 || alarmId($0.request) == nil }
                .map { $0.request.identifier }
            if !old.isEmpty { center.removeDeliveredNotifications(withIdentifiers: old) }
        }
         
        center.getPendingNotificationRequests { pending in
            let now = Date().timeIntervalSince1970
            let done = pending.map { $0.identifier }.filter { ident in
                guard ident.hasPrefix(Self.prefix + "adhan-") else { return false }
                let parts = ident.split(separator: ".")
                guard parts.count >= 2, let n = Int(parts[parts.count - 1]), n > 0,
                      parts[parts.count - 2].hasPrefix("t"), let base = Double(parts[parts.count - 2].dropFirst()) else { return false }
                return base <= now
            }
            if !done.isEmpty { center.removePendingNotificationRequests(withIdentifiers: done) }
        }
        DispatchQueue.main.async {
            if #available(iOS 16.0, *) { center.setBadgeCount(0) } else { UIApplication.shared.applicationIconBadgeNumber = 0 }
        }
    }

     
    private func rescheduleStored() {
        guard let data = UserDefaults.standard.data(forKey: storeKey),
              let list = try? JSONSerialization.jsonObject(with: data) as? [[String: Any]] else { return }
        FawzLoud.sync(list) { loud in
            FawzNotificationPlan.shared.apply(self.alarmRequests(list, excluding: loud), replacing: .alarms) { _ in }
        }
    }

    @objc func openAppSettings(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            var s = UIApplication.openSettingsURLString
            if #available(iOS 16.0, *), call.getBool("alarms") != true { s = UIApplication.openNotificationSettingsURLString }
            if let url = URL(string: s) { UIApplication.shared.open(url) }
            call.resolve()
        }
    }

     

    public func willPresent(notification: UNNotification) -> UNNotificationPresentationOptions {
        guard let id = Self.alarmId(notification.request) else {
            return previousHandler?.willPresent(notification: notification) ?? [.banner, .list, .sound]
        }
         
        if (notification.request.content.userInfo["fawzQuiet"] as? Bool) == true { return [.banner, .list] }
         
        if isGentle(id) { return [.banner, .list, .sound] }
         
        DispatchQueue.main.async { self.startRinging(id, navigate: !id.hasPrefix("adhan-")) }
        return [.banner, .list]  
    }

    public func didReceive(response: UNNotificationResponse) {
        if FawzPrayed.handle(response) { return }  
        if FawzReminderAction.handle(response) { return }
        guard let id = Self.alarmId(response.notification.request) else {
            previousHandler?.didReceive(response: response)
            return
        }
        if (response.notification.request.content.userInfo["fawzQuiet"] as? Bool) == true {  
            DispatchQueue.main.async { Self.clearDelivered(id) }
            return
        }
         
         
        if id.hasPrefix("adhan-"), isGentle(id) || Date().timeIntervalSince(response.notification.date) > 5 * 60 {
            DispatchQueue.main.async {
                if self.ringingId == id { self.stopSound(); self.ringingId = nil }
                Self.clearDelivered(id)
            }
            return
        }
        DispatchQueue.main.async { self.startRinging(id) }
    }

     
    private func isGentle(_ id: String) -> Bool {
        guard id.hasPrefix("adhan-") else { return false }
        let kind = (storedAlarm(id)?["sound"] as? JSObject)?["kind"] as? String
        return kind != "adhan"
    }

    @objc func quiet(_ call: CAPPluginCall) {
        call.resolve(["quiet": true])  
    }

     
    static func quietRing(_ alarm: JSObject, at ms: Double) -> Bool {
        let q = alarm["quiet"] as? JSObject
        if (q?["manual"] as? Bool) == true { return true }
        let until = (q?["until"] as? NSNumber)?.doubleValue ?? 0
        return until > 0 && ms <= until
    }

    @objc func gentle(_ call: CAPPluginCall) {
        call.resolve(["gentle": true])  
    }

    static func alarmId(_ request: UNNotificationRequest) -> String? {
        if let id = request.content.userInfo["fawzAlarm"] as? String { return id }
        return nil
    }

     

    private var syncGeneration = 0
    @objc func setAlarms(_ call: CAPPluginCall) {
        FawzPrayed.register()  
        let list = call.getArray("alarms", JSObject.self) ?? []
        let plainList = list.map { Self.plain($0) }
        DispatchQueue.main.async {
            self.syncGeneration += 1
            let generation = self.syncGeneration
             
             
            FawzAlarmAudio.prepare(plainList) { prepared, warnings in
                guard generation == self.syncGeneration else { call.resolve(["superseded": true]); return }
                if let oldData = UserDefaults.standard.data(forKey:self.storeKey), let old = try? JSONSerialization.jsonObject(with:oldData) as? [[String:Any]] {
                    for a in old {
                        guard let id=a["id"] as? String, FawzLoud.pending() != id else {continue}
                        if !prepared.contains(where:{$0["id"] as? String == id && $0["enabled"] as? Bool == true}) {FawzLoud.cancelChain(id)}
                    }
                }
                if let data = try? JSONSerialization.data(withJSONObject: prepared) { UserDefaults.standard.set(data, forKey: self.storeKey) }
                let center = UNUserNotificationCenter.current()
                FawzLoud.authorizeIfNeeded(prepared) {
                    center.requestAuthorization(options: [.alert, .sound, .badge]) { granted, _ in
                        FawzLoud.sync(prepared) { loud in
                            let fresh = granted ? self.alarmRequests(prepared, excluding: loud) : []
                            FawzNotificationPlan.shared.apply(fresh, replacing: .alarms) { actual in
                                let installed = actual.filter { $0.identifier.hasPrefix(Self.prefix) }.count
                                call.resolve(["scheduled": installed + loud.count, "pending": actual.count,
                                              "granted": granted, "gentle": true, "quiet": true,
                                              "authorized": FawzLoud.available, "error": FawzLoud.lastError, "soundWarnings": warnings])
                            }
                        }
                    }
                }
            }
        }
    }
    @objc func ringStatus(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? ringingId ?? FawzLoud.pending() ?? ""
        call.resolve(["id": id, "nextRetryAt": FawzLoud.nextRetry(id), "error": FawzLoud.lastError,
                      "audioStartMs": UserDefaults.standard.double(forKey: "fawz.alarm.audioStartMs")])
    }

    @objc func stopRinging(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? ringingId ?? ""
        if call.getBool("missionDone") == true {  
            guard FawzLoud.missionDone(id) else {call.reject("Could not cancel the alarm retries. Try again.");return}
            let center = UNUserNotificationCenter.current()
            center.getPendingNotificationRequests { pending in
                let soon = pending.filter { req in
                    guard Self.alarmId(req) == id, let t = req.trigger as? UNCalendarNotificationTrigger, !t.repeats, let next = t.nextTriggerDate() else { return false }
                    return next.timeIntervalSinceNow < 25 * 60
                }
                center.removePendingNotificationRequests(withIdentifiers: soon.map { $0.identifier })
            }
        }
        DispatchQueue.main.async {
            self.stopSound()
            if self.ringingId == id { self.ringingId = nil }
            Self.clearDelivered(id)
            call.resolve()
        }
    }

    @objc func snooze(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? ringingId ?? ""
        let minutes = max(1, call.getInt("minutes") ?? 9)
        DispatchQueue.main.async {
            self.stopSound()
            if self.ringingId == id { self.ringingId = nil }
            Self.clearDelivered(id)
            let alarm = self.storedAlarm(id) ?? ["id": id, "title": "المطوع"]
            let at = Date().addingTimeInterval(TimeInterval(minutes * 60))
            let requests = self.burstRequests(alarm, firstAt: at, tag: "snooze.\(Int(at.timeIntervalSince1970))")
            FawzNotificationPlan.shared.apply(requests, replacing: .none) { actual in
                call.resolve(["at": at.timeIntervalSince1970 * 1000, "pending": actual.count])
            }
        }
    }

    @objc func getRinging(_ call: CAPPluginCall) {
        FawzLoud.foreground { id in DispatchQueue.main.async { self.startRinging(id, navigate: false) } }
        if let id = ringingId { call.resolve(["id": id]); return }
        if let id = FawzLoud.takeOpen() {  
            DispatchQueue.main.async { self.startRinging(id, navigate: false); call.resolve(["id": id]) }
            return
        }
         
        UNUserNotificationCenter.current().getDeliveredNotifications { delivered in
            let recent = delivered.filter { n in
                guard let id = Self.alarmId(n.request), !self.isGentle(id), (n.request.content.userInfo["fawzQuiet"] as? Bool) != true else { return false }  
                return Date().timeIntervalSince(n.date) < (id.hasPrefix("adhan-") ? 5 * 60 : 10 * 60)
            }
                .sorted { $0.date > $1.date }.first
            if let n = recent, let id = Self.alarmId(n.request) {
                DispatchQueue.main.async {
                    self.startRinging(id, navigate: false)
                    call.resolve(["id": id])
                }
            } else {
                call.resolve([:])
            }
        }
    }

    @objc override public func checkPermissions(_ call: CAPPluginCall) {
        UNUserNotificationCenter.current().getNotificationSettings { s in
            call.resolve(["display": Self.permission(s.authorizationStatus)])
        }
    }

    @objc override public func requestPermissions(_ call: CAPPluginCall) {
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { granted, _ in
            if granted { self.rescheduleStored() }
            UNUserNotificationCenter.current().getNotificationSettings { s in
                call.resolve(["display": Self.permission(s.authorizationStatus)])
            }
        }
    }

    static func permission(_ status: UNAuthorizationStatus) -> String {
        switch status {
        case .authorized, .provisional, .ephemeral: return "granted"
        case .denied: return "denied"
        default: return "prompt"
        }
    }

     

    @objc func planReminders(_ call: CAPPluginCall) {
        let rows = call.getArray("notifications", JSObject.self) ?? []
        let requests = rows.compactMap(FawzNotificationPlan.reminder)
        let ids = Set(requests.map(\.identifier))
        FawzNotificationPlan.shared.apply(requests, replacing: .reminders) { actual in
            call.resolve(["ids": actual.compactMap { ids.contains($0.identifier) ? Int($0.identifier) : nil },
                          "pending": actual.count])
        }
    }

    private func alarmRequests(_ list: [[String: Any]], excluding loud: Set<String>) -> [UNNotificationRequest] {
        return list.flatMap { raw -> [UNNotificationRequest] in
            let a = JSTypes.coerceDictionaryToJSObject(raw) ?? [:]
            guard a["enabled"] as? Bool == true, !loud.contains(a["id"] as? String ?? "") else { return [] }
            return schedule(a)
        }
    }
    private func schedule(_ alarm: JSObject) -> [UNNotificationRequest] {
        guard let id = alarm["id"] as? String else { return [] }
        let days = (alarm["days"] as? [Any])?.compactMap { ($0 as? NSNumber)?.intValue } ?? []
        let isPrayer = (alarm["prayer"] as? String)?.isEmpty == false
        let time = (alarm["time"] as? String ?? "").split(separator: ":").compactMap { Int($0) }
        var requests = [UNNotificationRequest]()
        if !isPrayer, !days.isEmpty, time.count >= 2 {
             
             
            if Set(days.filter { (0...6).contains($0) }).count == 7 {
                for n in 0..<Self.burst {
                    let c = FawzRingTime.daily(hour: time[0], minute: time[1], ring: n)
                    let trigger = UNCalendarNotificationTrigger(dateMatching: c, repeats: true)
                    requests.append(request(alarm, id: "\(Self.prefix)\(id).d.\(n)", trigger: trigger))
                }
                return requests
            }
             
            for day in Set(days) where (0...6).contains(day) {
                for n in 0..<Self.burst {
                    var c = DateComponents()
                    let minute = time[0] * 60 + time[1] + (n * 30) / 60
                    c.weekday = (day + minute / 1440) % 7 + 1
                    c.hour = (minute / 60) % 24
                    c.minute = minute % 60
                    c.second = (n * 30) % 60
                    let trigger = UNCalendarNotificationTrigger(dateMatching: c, repeats: true)
                    requests.append(request(alarm, id: "\(Self.prefix)\(id).w\(day).\(n)", trigger: trigger))
                }
            }
            return requests
        }
         
        var times: [Double] = (alarm["upcoming"] as? [Any])?.compactMap { ($0 as? NSNumber)?.doubleValue } ?? []
        if times.isEmpty, let next = (alarm["nextAt"] as? NSNumber)?.doubleValue { times = [next] }
         
        let bodies = (alarm["bodies"] as? [Any])?.compactMap { $0 as? String } ?? []
        for (i, ms) in times.prefix(7).enumerated() {
            let at = Date(timeIntervalSince1970: ms / 1000)
            if at.timeIntervalSinceNow < 1 { continue }
            var one = alarm
            if i < bodies.count { one["body"] = bodies[i] }
            one["prayerAt"] = ms  
            if id.hasPrefix("adhan-"), Self.quietRing(alarm, at: ms) { one["silentRing"] = true }  
            if i == 0, FawzLoud.isLoud(Self.plain(alarm)) { one["loudChain"] = true }  
            requests += burstRequests(one, firstAt: at, tag: "t\(Int(ms / 1000))")
        }
        return requests
    }

    @discardableResult
    private func burstRequests(_ alarm: JSObject, firstAt: Date, tag: String) -> [UNNotificationRequest] {
        guard let id = alarm["id"] as? String else { return [] }
         
         
         
        var gaps: [TimeInterval] = (0..<Self.burst).map { TimeInterval($0 * 30) }
        if (alarm["loudChain"] as? Bool) == true { gaps = (0..<20).map { TimeInterval($0 * 30) } }  
        if id.hasPrefix("adhan-") {
            gaps = [0]
            if (alarm["silentRing"] as? Bool) != true, let r = alarm["repeat"] as? JSObject, let every = (r["every"] as? NSNumber)?.intValue, let times = (r["times"] as? NSNumber)?.intValue {
                let e = min(max(every, 5), 60), t = min(max(times, 0), 5)
                if t > 0 { for k in 1...t { gaps.append(TimeInterval(k * e * 60)) } }
            }
        }
        return gaps.indices.map { n in
            let at = firstAt.addingTimeInterval(gaps[n])
             
             
            let pinned = id.hasPrefix("adhan-") || (alarm["prayer"] as? String)?.isEmpty == false
            let c = FawzRingTime.once(at, pinned: pinned)
            let trigger = UNCalendarNotificationTrigger(dateMatching: c, repeats: false)
            return request(alarm, id: "\(Self.prefix)\(id).\(tag).\(n)", trigger: trigger)
        }
    }

    private func request(_ alarm: JSObject, id requestId: String, trigger: UNNotificationTrigger) -> UNNotificationRequest {
        let id = alarm["id"] as? String ?? ""
        let content = UNMutableNotificationContent()
        let title = (alarm["title"] as? String).flatMap { $0.isEmpty ? nil : $0 } ?? "المطوع"
        let isAdhan = id.hasPrefix("adhan-")
        content.title = title == "Jawna" ? "المطوع" : title
        let body = (alarm["body"] as? String).flatMap { $0.isEmpty ? nil : $0 }
        content.body = body ?? FawzText.pick(IslamSettingsStore.load().lang, isAdhan ? "حان وقت الصلاة" : "اضغط لإيقاف المنبّه", isAdhan ? "It is time for prayer" : "Tap to stop the alarm")
        let silent = (alarm["silentRing"] as? Bool) == true  
        content.sound = silent ? nil : UNNotificationSound(named: UNNotificationSoundName(Self.soundFile(alarm)))
        content.categoryIdentifier = "FAWZ_ALARM"
        var info: [String: Any] = ["fawzAlarm": id, "fawzQuiet": silent, "cap_extra": ["url": "/islam/alarm/?ring=\(id)"]]
         
        if isAdhan, let p = alarm["prayer"] as? String, id == "adhan-" + p, FawzPrayed.five.contains(p),
           let at = (alarm["prayerAt"] as? NSNumber)?.doubleValue {
            content.categoryIdentifier = FawzPrayed.category
            info["fawzPrayer"] = p
            info["fawzPrayerAt"] = at
        }
         
        if isAdhan, let t = trigger as? UNCalendarNotificationTrigger, let at = t.nextTriggerDate() {
            let d = Calendar.current.dateComponents([.year, .month, .day], from: at)
            content.threadIdentifier = String(format: "fawz-adhan-%04d%02d%02d", d.year ?? 0, d.month ?? 0, d.day ?? 0)
        } else {
            content.threadIdentifier = "fawz-alarm"
        }
        content.userInfo = info
        if #available(iOS 15.0, *) { content.interruptionLevel = silent ? .passive : .active }  
        return UNNotificationRequest(identifier: requestId, content: content, trigger: trigger)
    }

    static func soundFile(_ alarm: JSObject) -> String {
        if (alarm["sound"] as? JSObject)?["kind"] as? String == "adhan",
           let id=alarm["id"] as? String, id.hasPrefix("adhan-"),
           let own=FawzPrayerSoundPlugin.name(String(id.dropFirst(6))), FawzAlarmAudio.url(own) != nil { return own }

        if let prepared = alarm["localSound"] as? String, FawzAlarmAudio.url(prepared) != nil { return prepared }
        let kind = (alarm["sound"] as? JSObject)?["kind"] as? String ?? "beeps"
        switch kind {
        case "note": return "fawz-note.wav"  
        case "beeps": return "fawz-alarm-beeps.wav"
        case "rain", "window", "waves", "stream", "wind", "birds", "thunder_rain", "roof_rain", "crickets", "forest", "cave", "fire": return "fawz-\(kind).wav"
        default: return FawzLoud.isLoud(Self.plain(alarm)) ? "fawz-recitation.wav" : "fawz-alarm-soft.wav"  
        }
    }

    static func clearDelivered(_ id: String) {
        let center = UNUserNotificationCenter.current()
        center.getDeliveredNotifications { delivered in
            center.removeDeliveredNotifications(withIdentifiers: delivered.filter { alarmId($0.request) == id }.map { $0.request.identifier })
        }
        center.getPendingNotificationRequests { pending in
             
            let soon = pending.filter { req in
                guard alarmId(req) == id, let t = req.trigger as? UNCalendarNotificationTrigger, !t.repeats, let next = t.nextTriggerDate() else { return false }
                return next.timeIntervalSinceNow < 120
            }
            center.removePendingNotificationRequests(withIdentifiers: soon.map { $0.identifier })
        }
    }

    private func storedAlarm(_ id: String) -> JSObject? {
        guard let data = UserDefaults.standard.data(forKey: storeKey),
              let list = try? JSONSerialization.jsonObject(with: data) as? [[String: Any]] else { return nil }
        guard let found = list.first(where: { ($0["id"] as? String) == id }) else { return nil }
        return JSTypes.coerceDictionaryToJSObject(found)
    }

    static func plain(_ object: JSObject) -> [String: Any] {
        var out: [String: Any] = [:]
        for (k, v) in object {
            if let o = v as? JSObject { out[k] = plain(o) } else if v is NSNull { continue } else { out[k] = v }
        }
        return out
    }

     

    private func startRinging(_ id: String, navigate: Bool = true, systemAlert: Bool = false) {
        if isGentle(id) { Self.clearDelivered(id); return }  
        if ringingId == id, player != nil || streamPlayer != nil { if systemAlert { FawzLoud.handoff(id) }; return }
        ringingId = id
        Self.clearDelivered(id)
        var alarm = storedAlarm(id) ?? ["id": id]
        if FawzLoud.isLoud(Self.plain(alarm)) { alarm["ramp"] = false; FawzLoud.noteRing(id) }  
        let began = CFAbsoluteTimeGetCurrent()
        playSound(alarm)
        UserDefaults.standard.set((CFAbsoluteTimeGetCurrent() - began) * 1000, forKey: "fawz.alarm.audioStartMs")
        if FawzLoud.isLoud(Self.plain(alarm)) {
            if player?.isPlaying == true { FawzLoud.handoff(id) }
            UIApplication.shared.isIdleTimerDisabled = true
            vibrationTimer?.invalidate()
            AudioServicesPlaySystemSound(kSystemSoundID_Vibrate)
            vibrationTimer = Timer.scheduledTimer(withTimeInterval: 1.2, repeats: true) { [weak self] _ in
                if self?.ringingId == id && UIApplication.shared.applicationState == .active { AudioServicesPlaySystemSound(kSystemSoundID_Vibrate) }
            }
        }
        notifyListeners("alarmRing", data: ["id": id], retainUntilConsumed: true)
        guard navigate, let webView = bridge?.webView else { return }
        let js = "if(!/^\\/islam\\/alarm\\//.test(location.pathname)){location.href='/islam/alarm/?ring='+encodeURIComponent(\(Self.jsString(id)))}"
        webView.evaluateJavaScript(js, completionHandler: nil)
         
         
        for delay in [1.5, 4.0] {
            DispatchQueue.main.asyncAfter(deadline: .now() + delay) { [weak webView] in
                webView?.evaluateJavaScript(js, completionHandler: nil)
            }
        }
    }

    static func jsString(_ s: String) -> String {
        let data = (try? JSONSerialization.data(withJSONObject: [s])) ?? Data("[\"\"]".utf8)
        let arr = String(data: data, encoding: .utf8) ?? "[\"\"]"
        return String(arr.dropFirst().dropLast())
    }

    private func playSound(_ alarm: JSObject) {
        stopSound(over: false)
         
        let prayer = ((alarm["id"] as? String) ?? "").hasPrefix("adhan-")
         
        MainActor.assumeIsolated {
            FawzCarPlayback.shared.alarmStarts()
            if prayer { FawzCarWebAudio.shared.holdForAdhan(true) }
        }
        prayerRings = prayer
        try? AVAudioSession.sharedInstance().setCategory(prayer ? .soloAmbient : .playback, mode: .default, options: [])
        try? AVAudioSession.sharedInstance().setActive(true)
        if prayer, UIApplication.shared.applicationState == .active, let id = alarm["id"] as? String { endAdhanIfMuted(id) }
        let ramp = (alarm["ramp"] as? Bool) ?? true
         
        if FawzLoud.isLoud(Self.plain(alarm)) { playFile(Self.soundFile(alarm), ramp: false); return }
        let sound = alarm["sound"] as? JSObject
        if (sound?["kind"] as? String) == "quran",
           let reciter = (sound?["reciter"] as? NSNumber)?.intValue,
           let surah = (sound?["surah"] as? NSNumber)?.intValue {
             
            var parts: [QuranPart] = ((sound?["parts"] as? [Any]) ?? []).compactMap { p in
                guard let o = p as? JSObject, let s = (o["surah"] as? NSNumber)?.intValue else { return nil }
                let f = (o["from"] as? NSNumber)?.intValue ?? 1
                return QuranPart(surah: s, from: f, to: (o["to"] as? NSNumber)?.intValue ?? f)
            }
            if parts.isEmpty {
                let from = (sound?["from"] as? NSNumber)?.intValue ?? 1
                parts = [QuranPart(surah: surah, from: from, to: (sound?["to"] as? NSNumber)?.intValue ?? from)]
            }
            quranParts = parts
            quranIndex = 0
            playQuranPart(reciter: reciter, ramp: ramp, fallback: alarm, first: true)
            return
        }
        if (sound?["kind"] as? String) == "adhan" {
            if let id = alarm["id"] as? String, id.hasPrefix("adhan-"),
               let own = FawzPrayerSoundPlugin.name(String(id.dropFirst(6))), FawzAlarmAudio.url(own) != nil {
                playFile(own, ramp: ramp, loops: 0)
                return
            }
            if playAdhan(sound, ramp: ramp) { return }
        }
        playFile(Self.soundFile(alarm), ramp: ramp)
    }

     
     
    private var adhanStopWork: DispatchWorkItem?
    private func playAdhan(_ sound: JSObject?, ramp: Bool) -> Bool {
        let rel = (sound?["voice"] as? String) == "madinah" ? "/alarm/adhan.mp3" : "/alarm/adhan.mp3"
        let bases = [FawzRouter.currentBase, (Bundle.main.resourcePath ?? "") + "/public"]
        guard let path = bases.map({ $0 + rel }).first(where: { FileManager.default.fileExists(atPath: $0) }),
              let p = try? AVAudioPlayer(contentsOf: URL(fileURLWithPath: path)) else { return false }
        p.numberOfLoops = 0
        p.delegate = self
        p.volume = ramp ? 0.15 : 1
        p.prepareToPlay()
        p.play()
        player = p
        if ramp { startRamp { [weak self] v in self?.player?.volume = v } }
        if (sound?["length"] as? String) == "short" {
            let work = DispatchWorkItem { [weak self] in
                guard let self = self, let current = self.player, current === p else { return }
                self.stopSound()
            }
            adhanStopWork = work
            DispatchQueue.main.asyncAfter(deadline: .now() + 30, execute: work)
        }
        return true
    }

    private func playFile(_ name: String, ramp: Bool, loops: Int = -1) {
        guard let url = FawzAlarmAudio.url(name),
              let p = try? AVAudioPlayer(contentsOf: url) else { stopSound(); return }    
        p.numberOfLoops = loops
        p.delegate = self
        p.volume = ramp ? 0.15 : 1
        p.prepareToPlay()
        p.play()
        player = p
        if ramp { startRamp { [weak self] v in self?.player?.volume = v } }
    }

    struct QuranPart { let surah: Int; let from: Int; let to: Int }
    private var quranParts: [QuranPart] = []
    private var quranIndex = 0

    private func playQuranPart(reciter: Int, ramp: Bool, fallback: JSObject, first: Bool) {
        guard !quranParts.isEmpty else { return }
        let part = quranParts[quranIndex % quranParts.count]
        let base = String(format: "%@/quran/audio/%d/%03d", Self.remote, reciter, part.surah)
        guard let timingsURL = URL(string: base + ".json"), let audioURL = URL(string: base + ".mp3") else { return }
        var req = URLRequest(url: timingsURL)
        req.timeoutInterval = 8
        partLoading = true
        let ring = self.ring
        URLSession.shared.dataTask(with: req) { data, _, _ in
            var start: Double = 0, end: Double?
            if let data = data, let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
               let timings = json["timings"] as? [[Double]] {
                if part.from - 1 < timings.count, timings[part.from - 1].count > 0 { start = timings[part.from - 1][0] / 1000 }
                if part.to - 1 < timings.count, timings[part.to - 1].count > 1 { end = timings[part.to - 1][1] / 1000 }
            }
            DispatchQueue.main.async {
                guard self.ring == ring else { return }
                self.partLoading = false
                guard self.ringingId != nil else { return }
                if data == nil {  
                    if self.player == nil { self.playFile(Self.soundFile(fallback), ramp: ramp) }
                    return
                }
                if let o = self.boundaryObserver { self.streamPlayer?.removeTimeObserver(o); self.boundaryObserver = nil }
                if let o = self.endObserver { NotificationCenter.default.removeObserver(o); self.endObserver = nil }
                let volume = self.streamPlayer?.volume ?? (ramp ? 0.15 : 1)
                self.streamPlayer?.pause()
                let p = AVPlayer(playerItem: AVPlayerItem(url: audioURL))
                p.volume = first ? (ramp ? 0.15 : 1) : volume
                p.seek(to: CMTime(seconds: start, preferredTimescale: 600))
                let next = { [weak self] in
                    guard let self = self, self.ringingId != nil else { return }
                    self.quranIndex += 1
                    self.playQuranPart(reciter: reciter, ramp: ramp, fallback: fallback, first: false)
                }
                if let end = end {
                    self.boundaryObserver = p.addBoundaryTimeObserver(forTimes: [NSValue(time: CMTime(seconds: end, preferredTimescale: 600))], queue: .main) { next() }
                } else {
                    self.endObserver = NotificationCenter.default.addObserver(forName: .AVPlayerItemDidPlayToEndTime, object: p.currentItem, queue: .main) { _ in next() }
                }
                p.play()
                self.streamPlayer = p
                if first && ramp { self.startRamp { [weak self] v in self?.streamPlayer?.volume = v } }
            }
        }.resume()
    }

    private func startRamp(_ set: @escaping (Float) -> Void) {
        var v: Float = 0.15
        rampTimer?.invalidate()
        rampTimer = Timer.scheduledTimer(withTimeInterval: 2, repeats: true) { [weak self] t in
            v = min(1, v + 0.06)
            set(v)
            if v >= 1 { t.invalidate(); self?.rampTimer = nil }
        }
    }

     
    public func audioPlayerDidFinishPlaying(_ ended: AVAudioPlayer, successfully flag: Bool) {
        DispatchQueue.main.async { if self.player === ended { self.stopSound() } }
    }

     
     
    @objc private func adhanCutOff(_ note: Notification) {
        if note.name == AVAudioSession.interruptionNotification,
           (note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt) != AVAudioSession.InterruptionType.ended.rawValue { return }
        DispatchQueue.main.async {
            guard self.prayerRings, self.player != nil || self.streamPlayer != nil else { return }
            self.stopSound()
        }
    }

     
    private func endSilentAlarm() {
        let sounds = player?.isPlaying ?? streamPlayer.map { $0.timeControlStatus != .paused } ?? false
        guard !sounds, !partLoading else { return }
        stopSound()
    }

    private func stopSound(over: Bool = true) {
        vibrationTimer?.invalidate(); vibrationTimer = nil
        UIApplication.shared.isIdleTimerDisabled = FawzNativePlugin.keepAwake  
        adhanStopWork?.cancel(); adhanStopWork = nil
        rampTimer?.invalidate(); rampTimer = nil
        player?.stop(); player = nil
        if let o = boundaryObserver { streamPlayer?.removeTimeObserver(o); boundaryObserver = nil }
        if let o = endObserver { NotificationCenter.default.removeObserver(o); endObserver = nil }
        streamPlayer?.pause(); streamPlayer = nil
        ring += 1; partLoading = false
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio, options: [])
        guard over else { return }
         
        if prayerRings { notifyListeners("alarmEnd", data: ["id": ringingId ?? ""]) }
        prayerRings = false
        MainActor.assumeIsolated {
            FawzCarWebAudio.shared.holdForAdhan(false)
            FawzCarPlayback.shared.alarmEnded()
        }
    }

     
     
     
    private func endAdhanIfMuted(_ id: String, again: Bool = false) {
        guard let url = Self.muteProbe() else { return }
        var sid: SystemSoundID = 0
        guard AudioServicesCreateSystemSoundID(url as CFURL, &sid) == noErr else { return }
        let start = CACurrentMediaTime()
        AudioServicesPlaySystemSoundWithCompletion(sid) {
            let took = CACurrentMediaTime() - start
            AudioServicesDisposeSystemSoundID(sid)
            DispatchQueue.main.async {
                guard took < 0.1, self.prayerRings, self.ringingId == id else { return }
                 
                guard again else {
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) { [weak self] in self?.endAdhanIfMuted(id, again: true) }
                    return
                }
                AudioServicesPlaySystemSound(kSystemSoundID_Vibrate)
                self.stopSound()
            }
        }
    }

     
    private static func muteProbe() -> URL? {
        guard let dir = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first else { return nil }
        let url = dir.appendingPathComponent("fawz-mute-probe.wav")
        if FileManager.default.fileExists(atPath: url.path) { return url }
        let rate: UInt32 = 8000, bytes: UInt32 = rate  
        var d = Data()
        func u32(_ v: UInt32) { var x = v.littleEndian; d.append(Data(bytes: &x, count: 4)) }
        func u16(_ v: UInt16) { var x = v.littleEndian; d.append(Data(bytes: &x, count: 2)) }
        d.append(contentsOf: Array("RIFF".utf8)); u32(36 + bytes); d.append(contentsOf: Array("WAVEfmt ".utf8))
        u32(16); u16(1); u16(1); u32(rate); u32(rate * 2); u16(2); u16(16)
        d.append(contentsOf: Array("data".utf8)); u32(bytes); d.append(Data(count: Int(bytes)))
        return (try? d.write(to: url)) != nil ? url : nil
    }
}

 
@objc(FawzMediaPlugin)
public class FawzMediaPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "FawzMediaPlugin"
    public let jsName = "FawzMedia"
    public let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "saveImage", returnType: CAPPluginReturnPromise)]

    @objc func saveImage(_ call: CAPPluginCall) {
        guard let encoded = call.getString("base64"), !encoded.isEmpty, encoded.utf8.count <= 24 * 1024 * 1024,
              let data = Data(base64Encoded: encoded), data.count >= 24, data.count <= 18 * 1024 * 1024,
              data.prefix(8) == Data([137, 80, 78, 71, 13, 10, 26, 10]) else {
            call.reject("Invalid image", "INVALID_IMAGE"); return
        }
         
        let bytes = [UInt8](data.prefix(24))
        let width = bytes[16...19].reduce(UInt64(0)) { ($0 << 8) | UInt64($1) }
        let height = bytes[20...23].reduce(UInt64(0)) { ($0 << 8) | UInt64($1) }
        guard width > 0, height > 0, width <= 14000, height <= 14000, width * height <= 20000000,
              UIImage(data: data) != nil else { call.reject("Invalid image", "INVALID_IMAGE"); return }
        do {
            let root = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]
                .appendingPathComponent("fawz-verse-images", isDirectory: true)
            try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
            let keys: Set<URLResourceKey> = [.isRegularFileKey, .isSymbolicLinkKey, .contentModificationDateKey, .fileSizeKey]
            let cached = try FileManager.default.contentsOfDirectory(at: root, includingPropertiesForKeys: Array(keys), options: [.skipsHiddenFiles])
            let cutoff = Date().addingTimeInterval(-24 * 60 * 60)
            var count = 0, total = 0
            for old in cached {
                guard old.lastPathComponent.range(of: "^verse-[0-9a-fA-F-]{36}\\.png$", options: .regularExpression) != nil,
                      let info = try? old.resourceValues(forKeys: keys), info.isRegularFile == true, info.isSymbolicLink != true else { continue }
                if let modified = info.contentModificationDate, modified < cutoff {
                    do { try FileManager.default.removeItem(at: old); continue } catch {   }
                }
                count += 1; total += info.fileSize ?? 0
            }
             
            guard count < 64, total + data.count <= 128 * 1024 * 1024 else {
                call.reject("Image cache is full; try again later", "IMAGE_CACHE_FULL"); return
            }
            let file = root.appendingPathComponent("verse-\(UUID().uuidString).png")
            try data.write(to: file, options: .atomic)
            call.resolve(["uri": file.absoluteString])
        } catch { call.reject("Could not save image", "SAVE_FAILED") }
    }
}
 

 
 
 
 
 
@objc(FawzIconPlugin)
public class FawzIconPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "FawzIconPlugin"
    public let jsName = "FawzIcon"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getIcon", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setIcon", returnType: CAPPluginReturnPromise)
    ]
     
     
    static let names: [String: String] = ["dark": "FawzIconDark", "black": "FawzIconBlack", "cream": "FawzIconCream"]

    static func key(for name: String?) -> String {
        guard let name = name, name != "FawzIconGreen" else { return "green" }
        return names.first(where: { $0.value == name })?.key ?? "green"
    }

    @objc func getIcon(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let app = UIApplication.shared
            call.resolve(["icon": FawzIconPlugin.key(for: app.alternateIconName), "supported": app.supportsAlternateIcons])
        }
    }

    @objc func setIcon(_ call: CAPPluginCall) {
        let want = call.getString("icon") ?? "green"
        guard want == "green" || FawzIconPlugin.names[want] != nil else { call.reject("Unknown icon", "UNKNOWN_ICON"); return }
        DispatchQueue.main.async {
            let app = UIApplication.shared
            guard app.supportsAlternateIcons else { call.reject("Alternate icons not supported", "UNSUPPORTED"); return }
            let target: String? = want == "green" ? nil : FawzIconPlugin.names[want]
            if app.alternateIconName == target || (want == "green" && app.alternateIconName == "FawzIconGreen") {
                call.resolve(["icon": want, "changed": false]); return
            }
             
            guard app.applicationState == .active else { call.reject("App not active", "NOT_ACTIVE"); return }
            app.setAlternateIconName(target) { error in
                DispatchQueue.main.async {
                    if let error = error { call.reject(error.localizedDescription, "SET_FAILED"); return }
                    call.resolve(["icon": want, "changed": true])
                }
            }
        }
    }
}
 

 
 
 
 
private final class FawzPageBackground25: NSObject, WKScriptMessageHandler {
    private static let key = "fawz.pageBackground25"
    private weak var controller: UIViewController?
    private weak var page: WKWebView?

    private init(controller: UIViewController, page: WKWebView) {
        self.controller = controller
        self.page = page
    }

    static func install(on controller: CAPBridgeViewController) {
        guard let page = controller.webView else { return }
        if let saved = UserDefaults.standard.array(forKey: key) as? [Double], saved.count == 3 {
            apply(saved, controller: controller, page: page)
        }
        let messages = page.configuration.userContentController
        messages.add(FawzPageBackground25(controller: controller, page: page), name: "fawzPageBackground25")
        messages.addUserScript(WKUserScript(source: script, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        page.evaluateJavaScript(script, completionHandler: nil)
    }

    private static func apply(_ c: [Double], controller: UIViewController?, page: WKWebView?) {
        guard c.count == 3, c.allSatisfy({ $0.isFinite && $0 >= 0 && $0 <= 255 }) else { return }
        let colour = UIColor(red: CGFloat(c[0] / 255), green: CGFloat(c[1] / 255), blue: CGFloat(c[2] / 255), alpha: 1)
        controller?.view.backgroundColor = colour
        page?.backgroundColor = colour
        page?.scrollView.backgroundColor = colour
        page?.underPageBackgroundColor = colour
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame,
              message.frameInfo.securityOrigin.protocol == "capacitor",
              message.frameInfo.securityOrigin.host == "localhost",
              let values = message.body as? [String: Any],
              let r = values["r"] as? NSNumber,
              let g = values["g"] as? NSNumber,
              let b = values["b"] as? NSNumber else { return }
        let c = [r.doubleValue, g.doubleValue, b.doubleValue]
        guard c.allSatisfy({ $0.isFinite && $0 >= 0 && $0 <= 255 }) else { return }
        Self.apply(c, controller: controller, page: page)
        UserDefaults.standard.set(c, forKey: Self.key)
    }

    private static let script = #"""
    (function () {
      if (window.__fawzPageBackground25) return;
      window.__fawzPageBackground25 = true;
      var last = '', scheduled = false;
      function refresh() {
        scheduled = false;
        var d = document.documentElement, nodes = [document.body, d], colour = '';
        for (var i = 0; i < nodes.length; i++) {
          if (!nodes[i]) continue;
          var c = getComputedStyle(nodes[i]).backgroundColor;
          if (/^rgb\(/.test(c)) { colour = c; break; }
          if (/^rgba\(/.test(c) && /,\s*1\s*\)$/.test(c)) { colour = c; break; }
        }
        if (!colour || colour === last) return;
        var m = colour.match(/[\d.]+/g); if (!m || m.length < 3) return;
        try {
          window.webkit.messageHandlers.fawzPageBackground25.postMessage({r: +m[0], g: +m[1], b: +m[2]});
          last = colour;
        } catch (_) {}
      }
      function schedule() { if (!scheduled) { scheduled = true; requestAnimationFrame(refresh); } }
      function watch() {
        if (!document.documentElement) return;
        new MutationObserver(schedule).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme','data-qtheme','data-oled','class','style']});
        schedule();
      }
      if (document.documentElement) watch(); else document.addEventListener('DOMContentLoaded', watch, {once:true});
      document.addEventListener('DOMContentLoaded', schedule, {once:true});
      document.addEventListener('load', schedule, true);
      addEventListener('pageshow', schedule);
      var media = matchMedia('(prefers-color-scheme: dark)');
      if (media.addEventListener) media.addEventListener('change', schedule);
    })();
    """#
}

 
 
enum FawzAlarmAudio {
    private static let work = DispatchQueue(label: "app.jawna.fawz.alarm-audio", qos: .userInitiated)
    static var directory: URL {
        let u = FileManager.default.urls(for: .libraryDirectory, in: .userDomainMask)[0].appendingPathComponent("Sounds", isDirectory: true)
        try? FileManager.default.createDirectory(at: u, withIntermediateDirectories: true)
        return u
    }
    static func url(_ name: String) -> URL? {
        guard !name.contains("/"), !name.contains("..") else { return nil }
        let local = directory.appendingPathComponent(name)
        if FileManager.default.fileExists(atPath: local.path) { return local }
        return Bundle.main.url(forResource: name, withExtension: nil)
    }
    static func prepare(_ list: [[String: Any]], done: @escaping ([[String: Any]], [String]) -> Void) {
        work.async {
            var output = [[String: Any]](), warnings = [String]()
            for var a in list {
                guard FawzLoud.isLoud(a), let sound = a["sound"] as? [String: Any] else { output.append(a); continue }
                if a["enabled"] as? Bool != true {
                    if let previous=UserDefaults.standard.data(forKey:"fawz.alarms"), let old=try? JSONSerialization.jsonObject(with:previous) as? [[String:Any]], let found=old.first(where:{$0["id"] as? String == a["id"] as? String}) { a["localSound"]=found["localSound"] }
                    output.append(a);continue
                }
                if sound["kind"] as? String == "own", sound["data"] == nil,
                   let saved=UserDefaults.standard.data(forKey:"fawz.alarms"), let old=try? JSONSerialization.jsonObject(with:saved) as? [[String:Any]],
                   let name=old.first(where:{$0["id"] as? String == a["id"] as? String})?["localSound"] as? String, url(name) != nil {
                    a["localSound"]=name;output.append(a);continue
                }
                do { a["localSound"] = try prepareOne(sound) }
                catch {
                    a["localSound"] = "fawz-recitation.wav"
                    warnings.append((a["id"] as? String ?? "") + ": " + error.localizedDescription)
                }
                if var snd = a["sound"] as? [String: Any] { snd.removeValue(forKey: "data"); a["sound"] = snd }
                output.append(a)
            }
            DispatchQueue.main.async { done(output, warnings) }
        }
    }
    private static func fail(_ text: String) -> NSError { NSError(domain: "FawzAlarmAudio", code: 1, userInfo: [NSLocalizedDescriptionKey: text]) }
    private static func fetch(_ url: URL) throws -> URL {
        let sem = DispatchSemaphore(value: 0)
        var result: URL?, problem: Error?
        let task = URLSession.shared.downloadTask(with: URLRequest(url: url, timeoutInterval: 90)) { tmp, response, error in
            defer { sem.signal() }
            guard let tmp = tmp, error == nil, (response as? HTTPURLResponse)?.statusCode == 200 else { problem = error ?? fail("Sound download failed"); return }
            let dest = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString + "." + url.pathExtension)
            do { try FileManager.default.moveItem(at: tmp, to: dest); result = dest } catch { problem = error }
        }
        task.resume(); sem.wait()
        if let result = result { return result }
        throw problem ?? fail("Sound unavailable")
    }
    private static func prepareOne(_ sound: [String: Any]) throws -> String {
        let kind = sound["kind"] as? String ?? "beeps"
        let builtin = "fawz-" + kind + ".wav"
        if kind == "beeps" { return "fawz-alarm-beeps.wav" }
        if url(builtin) != nil { return builtin }
        let data = try JSONSerialization.data(withJSONObject: sound, options: [.sortedKeys])
        let hash = SHA256.hash(data: data).prefix(12).map { String(format: "%02x", $0) }.joined()
        let name = "fawz-selected-" + hash + ".caf"
        if url(name) != nil { return name }
        var source: URL, start = 0.0, length = 29.0, temporary = [URL]()
        defer { for f in temporary { try? FileManager.default.removeItem(at: f) } }
        if kind == "quran" {
            let part = (sound["parts"] as? [[String: Any]])?.first ?? sound
            guard let surah = (part["surah"] as? NSNumber)?.intValue else { throw fail("Missing Quran passage") }
            let who = (sound["reciter"] as? NSNumber)?.intValue ?? 7
            let from = (part["from"] as? NSNumber)?.intValue ?? 1, to = (part["to"] as? NSNumber)?.intValue ?? from
            let base = String(format: "https://your-server.example/quran/audio/%d/%03d", who, surah)
            let timingFile: URL
            let cached = FawzAudioStore.file(String(who), surah, "json")
            if FileManager.default.fileExists(atPath: cached.path) { timingFile = cached }
            else { timingFile = try fetch(URL(string: base + ".json")!); temporary.append(timingFile) }
            guard let info = try JSONSerialization.jsonObject(with: Data(contentsOf: timingFile)) as? [String: Any],
                  let times = info["timings"] as? [[Double]], from > 0, from <= times.count, to >= from, to <= times.count,
                  times[from-1].count >= 2, times[to-1].count >= 2 else { throw fail("Passage timings unavailable") }
            start = times[from-1][0] / 1000
            length = min(29, (times[to-1][1] / 1000) - start)
            let saved = FawzAudioStore.file(String(who), surah, "mp3")
            if FileManager.default.fileExists(atPath: saved.path) { source = saved }
            else { source = try fetch(URL(string: base + ".mp3")!); temporary.append(source) }
        } else if kind == "adhan" {
            let rel = sound["voice"] as? String == "madinah" ? "/alarm/adhan.mp3" : "/alarm/adhan.mp3"
            source = URL(fileURLWithPath: FawzRouter.currentBase + rel)
        } else if kind == "own", let b64 = sound["data"] as? String, b64.count < 20_000_000, let raw = Data(base64Encoded: b64) {
            source = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString + ".audio")
            try raw.write(to: source); temporary.append(source)
        } else { throw fail("Selected sound unavailable; bundled recitation prepared") }
        return try writeClip(source,start:start,length:length,name:name)
    }

    static func writeClip(_ source: URL,start:Double,length:Double,name:String) throws -> String {
        guard length > 0 else { throw fail("Empty audio passage") }
        let input = try AVAudioFile(forReading: source)
        let format = input.processingFormat
        input.framePosition = min(input.length, AVAudioFramePosition(start * format.sampleRate))
        let count = min(input.length - input.framePosition, AVAudioFramePosition(length * format.sampleRate))
        guard count > 0 else { throw fail("Empty audio clip") }
        let tmp = directory.appendingPathComponent(UUID().uuidString + ".caf")
        defer { try? FileManager.default.removeItem(at: tmp) }
        let settings: [String: Any] = [AVFormatIDKey: kAudioFormatLinearPCM, AVSampleRateKey: format.sampleRate,
            AVNumberOfChannelsKey: format.channelCount, AVLinearPCMBitDepthKey: 16,
            AVLinearPCMIsFloatKey: false, AVLinearPCMIsBigEndianKey: false]
        let out = try AVAudioFile(forWriting: tmp, settings: settings, commonFormat: format.commonFormat, interleaved: format.isInterleaved)
        guard let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: 8192) else { throw fail("Audio buffer unavailable") }
        var left = count
        while left > 0 {
            try input.read(into: buffer, frameCount: AVAudioFrameCount(min(left, 8192)))
            if buffer.frameLength == 0 { break }
            try out.write(from: buffer); left -= AVAudioFramePosition(buffer.frameLength)
        }
        guard left == 0 else { throw fail("Incomplete audio clip") }
        let destination=directory.appendingPathComponent(name)
        if FileManager.default.fileExists(atPath:destination.path) {
            _ = try FileManager.default.replaceItemAt(destination,withItemAt:tmp)
        } else {
            try FileManager.default.moveItem(at:tmp,to:destination)
        }
        return name
    }
}

@objc(FawzPrayerSoundPlugin)
public class FawzPrayerSoundPlugin: CAPPlugin, CAPBridgedPlugin, UIDocumentPickerDelegate {
    public let identifier = "FawzPrayerSoundPlugin"
    public let jsName = "FawzPrayerSound"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name:"status",returnType:CAPPluginReturnPromise),
        CAPPluginMethod(name:"pick",returnType:CAPPluginReturnPromise),
        CAPPluginMethod(name:"clear",returnType:CAPPluginReturnPromise)
    ]
    private var pending: CAPPluginCall?
    private let io = DispatchQueue(label:"app.jawna.fawz.prayer-file",qos:.userInitiated)

    static func name(_ prayer: String?) -> String? {
        guard let prayer, ["fajr","dhuhr","asr","maghrib","isha"].contains(prayer) else { return nil }
        return "fawz-prayer-" + prayer + ".caf"
    }
    @objc func status(_ call: CAPPluginCall) {
        guard let name=Self.name(call.getString("prayer")) else { call.reject("Unknown prayer"); return }
        call.resolve(["selected":FawzAlarmAudio.url(name) != nil])
    }
    @objc func clear(_ call: CAPPluginCall) {
        guard let name=Self.name(call.getString("prayer")) else { call.reject("Unknown prayer"); return }
        io.async {
            let dest=FawzAlarmAudio.directory.appendingPathComponent(name)
            do {
                if FileManager.default.fileExists(atPath:dest.path) { try FileManager.default.removeItem(at:dest) }
                call.resolve(["selected":false])
            } catch { call.reject("Unable to clear adhan") }
        }
    }
    @objc func pick(_ call: CAPPluginCall) {
        guard Self.name(call.getString("prayer")) != nil else { call.reject("Unknown prayer"); return }
        DispatchQueue.main.async {
            guard self.pending == nil, let presenter=self.bridge?.viewController else { call.reject("Audio picker unavailable"); return }
            let picker=UIDocumentPickerViewController(forOpeningContentTypes:[.audio],asCopy:false)
            picker.allowsMultipleSelection=false
            picker.delegate=self
            self.pending=call
            presenter.present(picker,animated:true)
        }
    }
    public func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
        pending?.resolve(["cancelled":true]); pending=nil
    }
    public func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        guard let call=pending else { return }
        pending=nil
        guard let source=urls.first, let name=Self.name(call.getString("prayer")) else { call.reject("No audio selected"); return }
        io.async {
            let access=source.startAccessingSecurityScopedResource()
            defer { if access { source.stopAccessingSecurityScopedResource() } }
            var err:NSError?
            var conversion:Error?
            NSFileCoordinator().coordinate(readingItemAt:source,options:[],error:&err) { local in
                do { _ = try FawzAlarmAudio.writeClip(local,start:0,length:29,name:name) } catch { conversion=error }
            }
            if err != nil || conversion != nil { call.reject("Unable to import audio"); return }
            call.resolve(["selected":true])
        }
    }
}

 
enum FawzRingTime {
     
     
     
     
    static func once(_ at: Date, pinned: Bool, current: Calendar = .current) -> DateComponents {
        let fields: Set<Calendar.Component> = [.year, .month, .day, .hour, .minute, .second]
        return current.dateComponents(pinned ? fields.union([.timeZone]) : fields, from: at)
    }

     
    static func daily(hour: Int, minute: Int, ring n: Int) -> DateComponents {
        let total = hour * 60 + minute + (n * 30) / 60
        var c = DateComponents()
        c.hour = (total / 60) % 24
        c.minute = total % 60
        c.second = (n * 30) % 60
        return c
    }
}

struct FawzNotificationSlot {
    let id: String
    let priority: Int
    let next: Double

     
     
     
    static func tier(alarm: Bool, snooze: Bool, id: String) -> Int {
        if snooze { return 0 }
        return alarm && id.hasSuffix(".0") ? 1 : 2
    }

    static func selected(_ candidates: [Self], protected: Int) -> Set<String> {
        let sorted = candidates.sorted {
            if $0.priority != $1.priority { return $0.priority < $1.priority }
            if $0.next != $1.next { return $0.next < $1.next }
            return $0.id < $1.id
        }
        return Set(sorted.prefix(max(0, 64 - protected)).map(\.id))
    }
}
 

 
private final class FawzNotificationPlan {
    static let shared = FawzNotificationPlan()
    private let queue = DispatchQueue(label: "app.jawna.fawz.notifications")
    private var waiting = [() -> Void]()
    private var running = false
    private let center = UNUserNotificationCenter.current()

    enum Replacement { case alarms, reminders, none }

    private func priority(_ r: UNNotificationRequest) -> Int? {
        if r.identifier.hasPrefix(JawnaAlarmPlugin.prefix) { return r.identifier.contains(".snooze.") ? 0 : 1 }
        if let extra = r.content.userInfo["cap_extra"] as? [String: Any], extra["rid"] is String {
            return extra["fawzSnooze"] as? Bool == true ? 0 : 2
        }
        return nil
    }

    func apply(_ fresh: [UNNotificationRequest], replacing: Replacement, completion: @escaping ([UNNotificationRequest]) -> Void) {
        queue.async {
            self.waiting.append {
                self.center.getPendingNotificationRequests { pending in
                    var pool = [String: UNNotificationRequest]()
                    var protected = 0
                    for r in pending {
                        guard let priority = self.priority(r) else { protected += 1; continue }
                        if (replacing == .alarms && priority == 1) || (replacing == .reminders && priority == 2) { continue }
                        pool[r.identifier] = r
                    }
                    for r in fresh { pool[r.identifier] = r }
                    let slots = pool.values.compactMap { r -> FawzNotificationSlot? in
                        guard let p = self.priority(r) else { return nil }
                        let schedule = r.content.userInfo["cap_schedule"] as? [String:Any]
                        let date = (schedule?["at"] as? Date) ?? (r.trigger as? UNCalendarNotificationTrigger)?.nextTriggerDate() ??
                            (r.trigger as? UNTimeIntervalNotificationTrigger)?.nextTriggerDate()
                        guard let next = date else { return nil }
                        let tier = FawzNotificationSlot.tier(alarm: p == 1, snooze: p == 0, id: r.identifier)
                        return FawzNotificationSlot(id: r.identifier, priority: tier, next: next.timeIntervalSince1970)
                    }
                    let keep = FawzNotificationSlot.selected(slots, protected: protected)
                    let drop = pending.filter { self.priority($0) != nil && !keep.contains($0.identifier) }.map(\.identifier)
                    if !drop.isEmpty { self.center.removePendingNotificationRequests(withIdentifiers: drop) }
                    let group = DispatchGroup()
                    for r in fresh where keep.contains(r.identifier) {
                        group.enter()
                        self.center.add(r) { _ in group.leave() }
                    }
                    group.notify(queue: self.queue) {
                        self.center.getPendingNotificationRequests { actual in
                            completion(actual)
                            self.queue.async { self.running = false; self.advance() }
                        }
                    }
                }
            }
            self.advance()
        }
    }

    private func advance() {
        guard !running, !waiting.isEmpty else { return }
        running = true
        waiting.removeFirst()()
    }

    static func reminder(_ row: JSObject) -> UNNotificationRequest? {
        guard let id = row["id"] as? NSNumber, let extra = row["extra"] as? JSObject,
              let rid = extra["rid"] as? String, !rid.isEmpty,
              let ms = row["at"] as? NSNumber, ms.doubleValue.isFinite else { return nil }
        let at = Date(timeIntervalSince1970: ms.doubleValue / 1000)
        guard at > Date() else { return nil }
        let content = UNMutableNotificationContent()
        content.title = row["title"] as? String ?? ""
        content.body = row["body"] as? String ?? ""
        if let sound = row["sound"] as? String, sound.hasPrefix("fawz-"), !sound.contains("/") {
            content.sound = UNNotificationSound(named: UNNotificationSoundName(sound))
        } else { content.sound = .default }
        content.categoryIdentifier = row["actionTypeId"] as? String == "XSYNC_REMINDER" ? "XSYNC_REMINDER" : ""
        let scope=FawzCounterJournal.scope() ?? FawzReminderAction.guest
        if FawzReminderAction.wasHandled(rid,scope:scope) { return nil }
        var info:[String:Any]=extra;info["fawzMember"]=scope
        content.userInfo = ["cap_extra": info, "cap_schedule": ["at": at]]
        let trigger = UNTimeIntervalNotificationTrigger(timeInterval: max(1, at.timeIntervalSinceNow), repeats: false)
        return UNNotificationRequest(identifier: id.stringValue, content: content, trigger: trigger)
    }
}

import BackgroundTasks

private final class FawzNoRedirect: NSObject, URLSessionTaskDelegate {
    func urlSession(_ session: URLSession, task: URLSessionTask, willPerformHTTPRedirection response: HTTPURLResponse,
                    newRequest request: URLRequest, completionHandler: @escaping (URLRequest?) -> Void) { completionHandler(nil) }
}

enum FawzDeviceClient {
    typealias Map = [String:Any]
    static let refreshID = "app.jawna.fawz.device-sync"
    static let changed = Notification.Name("FawzDeviceAccountChanged")
    static let transport: URLSession = {
        let conf = URLSessionConfiguration.ephemeral
        conf.httpCookieStorage=nil; conf.httpShouldSetCookies=false; conf.urlCache=nil
        conf.timeoutIntervalForRequest=10;conf.timeoutIntervalForResource=20
        return URLSession(configuration:conf,delegate:FawzNoRedirect(),delegateQueue:nil)
    }()
    static func hash(_ text:String) -> String {
        SHA256.hash(data:Data(text.utf8)).map{String(format:"%02x",$0)}.joined()
    }
    static var enabled:Bool { (try? FawzCounterJournal.transaction("device"){ $0["enabled"] as? Bool == true }) == true }
    static func configure(_ on:Bool) throws {
        try FawzCounterJournal.transaction("device"){$0["enabled"]=on}
        if !on { BGTaskScheduler.shared.cancel(taskRequestWithIdentifier:refreshID) }
        else { scheduleRefresh() }
        NotificationCenter.default.post(name:changed,object:nil)
    }
    static func scheduleRefresh() {
        guard enabled else{return}
        BGTaskScheduler.shared.getPendingTaskRequests { requests in
            guard !requests.contains(where:{$0.identifier==refreshID}),enabled else{return}
            let r=BGAppRefreshTaskRequest(identifier:refreshID);r.earliestBeginDate=Date(timeIntervalSinceNow:15*60)
            try? BGTaskScheduler.shared.submit(r)
        }
    }
    static func register() {
        BGTaskScheduler.shared.register(forTaskWithIdentifier:refreshID,using:nil){ task in
            scheduleRefresh()
            let work=Task {
                do { _=try await exchange();task.setTaskCompleted(success:!Task.isCancelled) }
                catch { task.setTaskCompleted(success:false) }
            }
            task.expirationHandler={work.cancel()}
        }
    }
    @MainActor static func cookie() async -> String {
        let all=await WKWebsiteDataStore.default().httpCookieStore.allCookies()
        guard let c=all.first(where:{
            $0.name=="im_session" && ["your-server.example",".your-server.example"].contains($0.domain.lowercased()) && $0.isSecure &&
            ($0.expiresDate ?? .distantFuture)>Date() && "/api/islam/xsync".hasPrefix($0.path) &&
            !$0.value.contains("\r") && !$0.value.contains("\n")
        }) else{return ""}
        return "im_session="+c.value
    }
    static func request(_ path:String,_ cookie:String,_ csrf:String="",_ doc:Map?=nil) async throws -> Map {
        guard ["/api/islam/xsync","/api/bootstrap"].contains(path),let url=URL(string:"https://your-server.example"+path) else {throw FawzCounterJournal.Failure.invalid}
        var req=URLRequest(url:url);req.cachePolicy = .reloadIgnoringLocalCacheData
        req.setValue(cookie,forHTTPHeaderField:"Cookie");req.setValue("FawzApp",forHTTPHeaderField:"X-Requested-With")
        if let doc=doc {
            let body=try JSONSerialization.data(withJSONObject:["doc":doc])
            guard body.count<=524288 else {throw FawzCounterJournal.Failure.invalid}
            req.httpMethod="PUT";req.httpBody=body
            req.setValue("application/json",forHTTPHeaderField:"Content-Type");req.setValue(csrf,forHTTPHeaderField:"X-CSRF-Token")
        }
        try Task.checkCancellation()
        let (data,response)=try await transport.data(for:req)
        guard let http=response as? HTTPURLResponse,http.statusCode==200,data.count<=2*1024*1024,
              let json=try JSONSerialization.jsonObject(with:data) as? Map else {throw FawzCounterJournal.Failure.unavailable}
        return json
    }
    static func exchange(scope expected:String?=nil,doc:Map?=nil) async throws -> Map {
        let signedOut:Map=["signedIn":false]
        guard enabled else{return signedOut}
        let cookie=await cookie()
        var response = cookie.isEmpty ? signedOut : try await request("/api/islam/xsync",cookie)
        guard response["signedIn"] as? Bool == true,let csrf=response["csrf"] as? String else{
            let removed=try FawzCounterJournal.transaction("device"){ d -> Bool in
                let had=d.removeValue(forKey:"scope") != nil;d.removeValue(forKey:"session");return had
            }
            if removed { NotificationCenter.default.post(name:changed,object:nil) }
            return signedOut
        }
        var scope=try FawzCounterJournal.transaction("device"){ d in
            d["session"] as? String == hash(cookie) ? d["scope"] as? String : nil
        }
        if scope==nil {
            let bootstrap=try await request("/api/bootstrap",cookie)
            guard let user=bootstrap["me"] as? Map,let id=user["id"] as? String,!id.isEmpty else {return signedOut}
            let key=hash("fawz.member."+id)
            guard await self.cookie()==cookie, enabled else{return signedOut}
            try FawzCounterJournal.transaction("device"){$0["session"]=hash(cookie);$0["scope"]=key}
            scope=key;NotificationCenter.default.post(name:changed,object:nil)
        }
        guard let key=scope,(doc==nil || expected==key),enabled, await self.cookie()==cookie else{throw FawzCounterJournal.Failure.invalid}
        let pending=try FawzCounterJournal.transaction(key){$0["pending"] as? Map}
        if let delta=pending {
            response=try await request("/api/islam/xsync",cookie,csrf,delta)
            try FawzCounterJournal.transaction(key){ state in
                if let current=state["pending"] as? NSDictionary,current.isEqual(to:delta){state.removeValue(forKey:"pending")}
            }
        }
        if let doc=doc {
            guard enabled,await self.cookie()==cookie,FawzCounterJournal.scope()==key else {throw FawzCounterJournal.Failure.invalid}
            response=try await request("/api/islam/xsync",cookie,csrf,doc)
        }
        guard enabled,await self.cookie()==cookie,FawzCounterJournal.scope()==key,
              let rev=response["rev"] as? Int, let remote=response["doc"] as? Map else {return signedOut}
        let newer=try FawzCounterJournal.transaction(key){ s -> Bool in
            guard rev > (s["rev"] as? Int ?? -1) else{return false}
            s["rev"]=rev;s["doc"]=remote;return true
        }
        if newer { NotificationCenter.default.post(name:changed,object:nil) }
        return ["signedIn":true,"scope":key,"rev":rev,"doc":remote]
    }
}

private final class FawzAccountSheet:UIViewController, WKNavigationDelegate, UIAdaptivePresentationControllerDelegate {
    var finished:(()->Void)?
    var english=false
    private let page=WKWebView(frame:.zero,configuration:WKWebViewConfiguration())
    override func loadView(){view=page}
    override func viewDidLoad(){
        super.viewDidLoad();title="your-server.example";page.navigationDelegate=self
        navigationItem.rightBarButtonItem=UIBarButtonItem(title:english ? "Done":"تم",style:.done,target:self,action:#selector(close))
        page.load(URLRequest(url:URL(string:"https://your-server.example/")!))
    }
    @objc private func close(){dismiss(animated:true){self.finish()}}
    func presentationControllerDidDismiss(_ presentationController:UIPresentationController){finish()}
    private func finish(){let done=finished;finished=nil;done?()}
    func webView(_ webView:WKWebView,decidePolicyFor action:WKNavigationAction,decisionHandler:@escaping(WKNavigationActionPolicy)->Void){
        guard action.targetFrame?.isMainFrame != false else {decisionHandler(.allow);return}
        let url=action.request.url
        let valid=url?.scheme=="https" && url?.host?.lowercased()=="your-server.example" && (url?.port==nil || url?.port==443) && url?.user==nil
        decisionHandler(valid ? .allow:.cancel)
    }
}

@objc(FawzDeviceAccountPlugin)
final class FawzDeviceAccountPlugin:CAPPlugin,CAPBridgedPlugin {
    let identifier="FawzDeviceAccountPlugin",jsName="FawzDeviceAccount"
    let pluginMethods:[CAPPluginMethod]=[CAPPluginMethod(name:"configure",returnType:CAPPluginReturnPromise),
                       CAPPluginMethod(name:"exchange",returnType:CAPPluginReturnPromise),
                       CAPPluginMethod(name:"signIn",returnType:CAPPluginReturnPromise)]
    @objc func configure(_ call:CAPPluginCall){
        do{let on=call.getBool("enabled") ?? false;if FawzDeviceClient.enabled != on {try FawzDeviceClient.configure(on)};call.resolve()}
        catch{call.reject("Could not update device sync")}
    }
    @objc func exchange(_ call:CAPPluginCall){
        let scope=call.getString("scope"),doc=call.options["doc"] as? [String:Any]
        Task{
            do{call.resolve(try await FawzDeviceClient.exchange(scope:scope,doc:doc))}
            catch{call.reject("Unable to sync this account")}
        }
    }
    @objc func signIn(_ call:CAPPluginCall){
        DispatchQueue.main.async{
            guard FawzDeviceClient.enabled,let host=self.bridge?.viewController,host.presentedViewController==nil else{call.reject("Unable to open account");return}
            let sheet=FawzAccountSheet();sheet.english=call.getBool("english") ?? false
            sheet.finished={call.resolve()};let nav=UINavigationController(rootViewController:sheet)
            host.present(nav,animated:true);nav.presentationController?.delegate=sheet
        }
    }
}

enum FawzReminderAction {
    static let guest=String(repeating:"0",count:64)
    static func numericHash(_ text:String) -> Int64 {
        var h:Int32=0
        for u in text.utf16 { h=h &* 31 &+ Int32(u) }
        return abs(Int64(h))
    }
    static func wasHandled(_ rid:String,scope:String) -> Bool {
        (try? FawzCounterJournal.transaction(scope) { state in
            let records=state["handled"] as? [String:Int64] ?? [:]
            return (records[rid] ?? 0)>Int64(Date().timeIntervalSince1970*1000)-3*86400000
        }) == true
    }
    static func handle(_ response:UNNotificationResponse) -> Bool {
        let r=response.notification.request, action=response.actionIdentifier
        guard r.content.categoryIdentifier=="XSYNC_REMINDER",action=="snooze" || action=="skip",
              let extra=r.content.userInfo["cap_extra"] as? [String:Any],let rid=extra["rid"] as? String,
              FawzCounterJournal.valid(rid,"^[A-Za-z0-9_.:-]{1,80}$") else{return false}
        let scope=extra["fawzMember"] as? String ?? guest
        guard scope==(FawzCounterJournal.scope() ?? guest) else{return true}
        let now=Int64(Date().timeIntervalSince1970*1000),sid="snooze-"+String(numericHash(rid),radix:36)
        let url=(extra["url"] as? String).flatMap{ v -> String? in
            guard v.hasPrefix("/islam/"), !v.contains("\\"), !v.contains("\n") else{return nil};return v
        } ?? "/islam/reminders/"
        let savedAt:Int64
        do {
            savedAt=try FawzCounterJournal.transaction(scope) { state in
                var handled=(state["handled"] as? [String:Int64] ?? [:]).filter{$0.value>now-3*86400000}
                if let t=handled[rid]{return t}
                handled[rid]=now;state["handled"]=handled
                if scope != guest && FawzDeviceClient.enabled {
                    var pending=state["pending"] as? [String:Any] ?? FawzCounterJournal.empty()
                    var acks=pending["acks"] as? [String:Int64] ?? [:];acks[rid]=now;pending["acks"]=acks
                    if action=="snooze" {
                        let actor=state["actor"] as? String ?? "ip."+UUID().uuidString.replacingOccurrences(of:"-",with:"").lowercased()
                        state["actor"]=actor
                        let value:[String:Any]=["id":sid,"kind":"custom","at":now+600000,"title":r.content.title,"body":r.content.body,"url":url]
                        var items=pending["items"] as? [String:Any] ?? [:]
                        items["snooze:"+sid]=["d":actor,"t":now,"del":false,"val":value] as [String:Any]
                        pending["items"]=items
                    }
                    state["pending"]=pending
                }
                return now
            }
        }catch{return false}
        let center=UNUserNotificationCenter.current()
        center.removePendingNotificationRequests(withIdentifiers:[r.identifier])
        center.removeDeliveredNotifications(withIdentifiers:[r.identifier])
        if action=="snooze",savedAt+600000>now,!wasHandled(sid,scope:scope),
           let content=r.content.mutableCopy() as? UNMutableNotificationContent {
            let at=Date(timeIntervalSince1970:Double(savedAt+600000)/1000)
            content.userInfo=["cap_extra":["rid":sid,"url":url,"fawzSnooze":true,"fawzMember":scope] as [String:Any],"cap_schedule":["at":at]]
            let trigger=UNTimeIntervalNotificationTrigger(timeInterval:max(1,at.timeIntervalSinceNow),repeats:false)
            let request=UNNotificationRequest(identifier:String(numericHash(sid)%2000000000+1),content:content,trigger:trigger)
            FawzNotificationPlan.shared.apply([request],replacing:.none){_ in}
        }
        if scope != guest { Task { _=try? await FawzDeviceClient.exchange() } }
        return true
    }
}


 

 
 
public class FawzNativePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "FawzNativePlugin"
    public let jsName = "FawzNative"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "keepAwake", returnType: CAPPluginReturnPromise),
    ]
    static var keepAwake = false

    @objc func keepAwake(_ call: CAPPluginCall) {
        let on = call.getBool("on") ?? false
        DispatchQueue.main.async {
            FawzNativePlugin.keepAwake = on
            UIApplication.shared.isIdleTimerDisabled = on
            call.resolve(["on": on])
        }
    }
}
