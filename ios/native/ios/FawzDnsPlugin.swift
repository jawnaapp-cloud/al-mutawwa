 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
import Capacitor
import Foundation
import NetworkExtension
import UIKit

@objc(FawzDnsPlugin)
public class FawzDnsPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "FawzDnsPlugin"
    public let jsName = "FawzDns"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "install", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "remove", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openSettings", returnType: CAPPluginReturnPromise),
    ]

     
    static let displayName = "حماية التصفح - المطوع"

    struct Provider {
        let id: String
        let doh: String             
        let dot: String             
        let bootstrap: [String]     
    }

     
     
     
     
    static let providers: [Provider] = [
        Provider(id: "adguard",
                 doh: "https://family.adguard-dns.com/dns-query",
                 dot: "family.adguard-dns.com",
                 bootstrap: ["94.140.14.15", "94.140.15.16", "2a10:50c0::bad1:ff", "2a10:50c0::bad2:ff"]),
        Provider(id: "cloudflare",
                 doh: "https://family.cloudflare-dns.com/dns-query",
                 dot: "family.cloudflare-dns.com",
                 bootstrap: ["1.1.1.3", "1.0.0.3", "2606:4700:4700::1113", "2606:4700:4700::1003"]),
        Provider(id: "cleanbrowsing",
                 doh: "https://doh.cleanbrowsing.org/doh/family-filter/",
                 dot: "family-filter-dns.cleanbrowsing.org",
                 bootstrap: ["185.228.168.168", "185.228.169.168", "2a0d:2a00:1::", "2a0d:2a00:2::"]),
    ]
    static let defaultProvider = "adguard"

     
     
     
    private var manager: NEDNSSettingsManager { NEDNSSettingsManager.shared() }

     

    @objc func status(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let m = self.manager
            m.loadFromPreferences { error in
                DispatchQueue.main.async {
                    if let error = error {
                         
                         
                        call.resolve(["supported": false, "platform": "ios", "installed": false, "enabled": false,
                                      "profile": "", "transport": "", "name": "",
                                      "error": Self.describe(error)])
                        return
                    }
                    call.resolve(Self.snapshot(m))
                }
            }
        }
    }

    @objc func install(_ call: CAPPluginCall) {
        let profileId = (call.getString("profile") ?? Self.defaultProvider).lowercased()
        let transport = (call.getString("transport") ?? "doh").lowercased()
        guard let p = Self.providers.first(where: { $0.id == profileId }) else {
            call.reject("Unknown DNS profile \(profileId)", "badProfile"); return
        }
        guard transport == "doh" || transport == "dot" else {
            call.reject("Unknown transport \(transport)", "badProfile"); return
        }
        let settings: NEDNSSettings
        if transport == "dot" {
            let s = NEDNSOverTLSSettings(servers: p.bootstrap)
            s.serverName = p.dot
            settings = s
        } else {
            guard let url = URL(string: p.doh) else { call.reject("Bad DoH URL", "badProfile"); return }
            let s = NEDNSOverHTTPSSettings(servers: p.bootstrap)
            s.serverURL = url
            settings = s
        }
         
         

        DispatchQueue.main.async {
            let m = self.manager
            m.loadFromPreferences { loadError in
                DispatchQueue.main.async {
                    if let loadError = loadError {
                        call.reject("Could not read DNS settings: \(Self.describe(loadError))", Self.code(loadError), loadError)
                        return
                    }
                    m.dnsSettings = settings
                    m.localizedDescription = Self.displayName
                    m.onDemandRules = nil    
                    m.saveToPreferences { saveError in
                        DispatchQueue.main.async {
                            if let saveError = saveError {
                                call.reject("Could not save DNS settings: \(Self.describe(saveError))", Self.code(saveError), saveError)
                                return
                            }
                             
                             
                            m.loadFromPreferences { _ in
                                DispatchQueue.main.async { call.resolve(Self.snapshot(m)) }
                            }
                        }
                    }
                }
            }
        }
    }

    @objc func remove(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let m = self.manager
            m.loadFromPreferences { loadError in
                DispatchQueue.main.async {
                    if let loadError = loadError {
                        call.reject("Could not read DNS settings: \(Self.describe(loadError))", Self.code(loadError), loadError)
                        return
                    }
                    guard m.dnsSettings != nil else { call.resolve(["removed": false]); return }
                    m.removeFromPreferences { removeError in
                        DispatchQueue.main.async {
                            if let removeError = removeError {
                                call.reject("Could not remove DNS settings: \(Self.describe(removeError))", Self.code(removeError), removeError)
                                return
                            }
                             
                            m.loadFromPreferences { _ in DispatchQueue.main.async { call.resolve(["removed": true]) } }
                        }
                    }
                }
            }
        }
    }

     
     
    @objc func openSettings(_ call: CAPPluginCall) {
        var urls: [String] = []
        if call.getBool("dns") ?? false {
            urls.append("App-prefs:General&path=ManagedConfigurationList")
            urls.append("App-prefs:General")
        }
        urls.append(UIApplication.openSettingsURLString)
        DispatchQueue.main.async { Self.openFirst(urls[...], call) }
    }

    private static func openFirst(_ urls: ArraySlice<String>, _ call: CAPPluginCall) {
        guard let s = urls.first else { call.resolve(["opened": false]); return }
        guard let url = URL(string: s) else { openFirst(urls.dropFirst(), call); return }
        UIApplication.shared.open(url, options: [:]) { ok in
            if ok { call.resolve(["opened": true, "url": s]) } else { openFirst(urls.dropFirst(), call) }
        }
    }

     

     
    static func snapshot(_ m: NEDNSSettingsManager) -> [String: Any] {
        var profile = ""
        var transport = ""
        if let doh = m.dnsSettings as? NEDNSOverHTTPSSettings {
            transport = "doh"
            let u = doh.serverURL?.absoluteString.lowercased() ?? ""
            profile = providers.first(where: { $0.doh.lowercased() == u })?.id ?? ""
        } else if let dot = m.dnsSettings as? NEDNSOverTLSSettings {
            transport = "dot"
            let h = dot.serverName?.lowercased() ?? ""
            profile = providers.first(where: { $0.dot == h })?.id ?? ""
        }
        return [
            "supported": true,
            "platform": "ios",
            "installed": m.dnsSettings != nil,
            "enabled": m.dnsSettings != nil && m.isEnabled,
            "profile": profile,
            "transport": transport,
            "name": m.localizedDescription ?? "",
        ]
    }

     
    static func code(_ error: Error) -> String {
        let e = error as NSError
         
         
        if e.domain.contains("NEDNSSettings") {
            switch e.code {
            case 1: return "invalid"
            case 2: return "disabled"
            case 3: return "stale"
            case 4: return "cannotRemove"
            default: return "saveFailed"
            }
        }
         
        let text = (e.localizedDescription + " " + e.domain).lowercased()
        if text.contains("permission") || text.contains("entitle") { return "entitlement" }
        return "saveFailed"
    }

    static func describe(_ error: Error) -> String {
        let e = error as NSError
        return "\(e.domain) \(e.code): \(e.localizedDescription)"
    }
}
