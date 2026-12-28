 
 
 
 
 
 
 
 
 
import Capacitor
import Foundation
import SafariServices
import UIKit

@objc(FawzBlockerPlugin)
public class FawzBlockerPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "FawzBlockerPlugin"
    public let jsName = "FawzBlocker"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getState", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openSettings", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "reload", returnType: CAPPluginReturnPromise),
    ]

    static let extensionId = "app.jawna.fawz.blocker"

    @objc func getState(_ call: CAPPluginCall) {
        SFContentBlockerManager.getStateOfContentBlocker(withIdentifier: Self.extensionId) { state, error in
            if let error = error {
                 
                 
                call.resolve(["supported": false, "platform": "ios", "enabled": false, "error": error.localizedDescription])
                return
            }
            call.resolve(["supported": true, "platform": "ios", "enabled": state?.isEnabled ?? false])
        }
    }

    @objc func openSettings(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let url = URL(string: UIApplication.openSettingsURLString) else {
                call.resolve(["opened": false]); return
            }
            UIApplication.shared.open(url, options: [:]) { ok in call.resolve(["opened": ok]) }
        }
    }

    @objc func reload(_ call: CAPPluginCall) {
        SFContentBlockerManager.reloadContentBlocker(withIdentifier: Self.extensionId) { error in
            call.resolve(["ok": error == nil, "error": error?.localizedDescription ?? ""])
        }
    }
}
