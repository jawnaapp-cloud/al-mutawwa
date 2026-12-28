import Capacitor
import Foundation

 
 
 
@objc(FawzReaderPlugin)
public class FawzReaderPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "FawzReaderPlugin"
    public let jsName = "FawzReader"
    public let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "command", returnType: CAPPluginReturnPromise)]

    override public func load() {
        NotificationCenter.default.addObserver(self, selector: #selector(stateChanged), name: FawzCarPlayback.stateChanged, object: nil)
    }

    @objc private func stateChanged() {
        DispatchQueue.main.async { [weak self] in
             
            guard UIApplication.shared.applicationState != .background else { return }
            MainActor.assumeIsolated { self?.notifyListeners("state", data: FawzCarPlayback.shared.readerState) }
        }
    }

    @objc func command(_ call: CAPPluginCall) {
        DispatchQueue.main.async { MainActor.assumeIsolated { Self.run(call) } }
    }

    @MainActor private static func run(_ call: CAPPluginCall) {
        let engine = FawzCarPlayback.shared
        let action = call.getString("action") ?? "", id = call.getString("id") ?? ""
        let position = max(0, call.getDouble("position") ?? 0) / 1000
        if action == "start" {
            let parts = id.split(separator: ":", omittingEmptySubsequences: false).map(String.init)
            guard parts.count == 3, parts[0] == "reader", FawzAudioStore.validWho(parts[1]),
                  let surah = Int(parts[2]), (1...114).contains(surah) else { call.reject("Invalid Quran track"); return }
            engine.startReader(who: parts[1], surah: surah, position: position, speed: rate(call), labels: labels(call))
        } else if action == "state" {
            engine.restoreAfterRelaunch()    
        } else if action == "sleep" {
            let at = call.getDouble("at") ?? 0
            engine.setSleep(at > 0 ? Date(timeIntervalSince1970: at / 1000) : nil)
        } else if id.hasPrefix("reader:"), id == engine.readerID {
            switch action {
            case "play": engine.readerPlay()
            case "pause": engine.readerPause()
            case "seek": engine.readerSeek(position)
            case "rate": engine.setSpeed(rate(call))
            case "loop": engine.setLoop(from: call.getDouble("from") ?? -1, to: call.getDouble("to") ?? -1)
            case "meta": if let value = labels(call) { engine.setLabels(value) }
            case "stop": engine.stopReader()
            default: call.reject("Unknown reader action"); return
            }
        }
        call.resolve(engine.readerState)
    }

    private static func rate(_ call: CAPPluginCall) -> Float {
        let value = call.getDouble("rate") ?? 1
        return value.isFinite ? Float(max(0.25, min(4, value))) : 1
    }

    private static func labels(_ call: CAPPluginCall) -> FawzCarPlayback.Labels? {
        guard let meta = call.getObject("meta") else { return nil }
        let titles = (meta["titles"] as? [Any] ?? []).compactMap { $0 as? String }
        let picture = (meta["art"] as? String).flatMap { URL(string: $0)?.lastPathComponent } ?? ""
        return FawzCarPlayback.Labels(titles: titles.count == 114 ? titles : [], ayah: meta["ayah"] as? String ?? "",
                                      artist: meta["artist"] as? String ?? "", album: meta["album"] as? String ?? "", picture: picture)
    }
}
