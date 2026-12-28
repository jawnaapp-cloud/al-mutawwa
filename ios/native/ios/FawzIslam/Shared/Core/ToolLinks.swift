import Foundation
#if os(iOS)
import AppIntents
#endif

 
 
 
 
 
 

enum ToolLinkStore {
    private static let key = "fawz.widgets.pendingOpen.v1"
    private static var defaults: UserDefaults { UserDefaults(suiteName: FawzIslamShared.appGroup) ?? .standard }
     
    static let note = Notification.Name("FawzToolOpen")

    static func setPending(_ link: String) {
        defaults.set(["link": link, "at": Date().timeIntervalSince1970], forKey: key)
    }

     
    static func takePending() -> String? {
        guard let d = defaults.dictionary(forKey: key) else { return nil }
        defaults.removeObject(forKey: key)
        guard let link = d["link"] as? String, let at = d["at"] as? Double,
              Date().timeIntervalSince1970 - at < 60, link.hasPrefix(FawzIslamShared.urlScheme + "://") else { return nil }
        return link
    }
}

#if os(iOS)
struct OpenToolIntent: AppIntent {
    static var title: LocalizedStringResource = "افتح الأداة · Open tool"
    static var openAppWhenRun: Bool = true

    @Parameter(title: "Link") var link: String

    init() {}

    init(link: String) {
        self.link = link
    }

    func perform() async throws -> some IntentResult {
        ToolLinkStore.setPending(link)
        await MainActor.run { NotificationCenter.default.post(name: ToolLinkStore.note, object: nil) }
        return .result()
    }
}
#endif
