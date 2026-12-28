import Capacitor
import Foundation
import WidgetKit

 
@objc(FawzQuickPlugin)
final class FawzQuickPlugin: CAPPlugin, CAPBridgedPlugin {
    let identifier = "FawzQuickPlugin"
    let jsName = "FawzQuick"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "isSupported", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setEnabled", returnType: CAPPluginReturnPromise)
    ]

    private static var supported: Bool {
        if #available(iOS 18.0, *) { return true }
        return false
    }

    @objc func isSupported(_ call: CAPPluginCall) {
        call.resolve(["supported": Self.supported, "platform": "ios"])
    }

    @objc func setEnabled(_ call: CAPPluginCall) {
        let on = true  
        #if compiler(>=6.0)
        if #available(iOS 18.0, *) { ControlCenter.shared.reloadAllControls() }
        #endif
        call.resolve(["on": on, "supported": Self.supported, "platform": "ios"])
    }
}
