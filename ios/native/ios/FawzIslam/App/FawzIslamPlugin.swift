import Capacitor
import Foundation
import Security
import UIKit
import WatchConnectivity
import WidgetKit

 
 
 
 
@objc(FawzIslamPlugin)
final class FawzIslamPlugin: CAPPlugin, CAPBridgedPlugin {
    let identifier = "FawzIslamPlugin"
    let jsName = "FawzIslam"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getSupportIdentity", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setPrayerSettings", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getPrayerSettings", returnType: CAPPluginReturnPromise),
         
        CAPPluginMethod(name: "setWidgetData", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "takeTasbihTaps", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setWidgetPhoto", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setWidgetSee", returnType: CAPPluginReturnPromise),  
        CAPPluginMethod(name: "reloadWidgets", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setWidgetStrings", returnType: CAPPluginReturnPromise),  
        CAPPluginMethod(name: "getInstalledWidgets", returnType: CAPPluginReturnPromise)
    ]


     
    private static let supportIdentityLock = NSLock()
    @objc func getSupportIdentity(_ call: CAPPluginCall) {
        Self.supportIdentityLock.lock()
        defer { Self.supportIdentityLock.unlock() }
        let query: [String: Any] = [kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: "app.jawna.fawz.support", kSecAttrAccount as String: "device-v1",
            kSecAttrSynchronizable as String: false]
        func read() -> (OSStatus, String?) {
            var q = query
            q[kSecReturnData as String] = true
            q[kSecMatchLimit as String] = kSecMatchLimitOne
            var item: CFTypeRef?
            let status = SecItemCopyMatching(q as CFDictionary, &item)
            return (status, (item as? Data).flatMap { String(data: $0, encoding: .utf8) })
        }
        func valid(_ token: String) -> Bool {
            token.range(of: "^[A-Za-z0-9_-]{43}$", options: .regularExpression) != nil
        }
        let (status, saved) = read()
        if status == errSecSuccess, let saved, valid(saved) { call.resolve(["token": saved]); return }
        guard status == errSecItemNotFound else { call.reject("Support identity could not be read.", "IDENTITY"); return }
        var token = call.getString("token") ?? ""
        if !valid(token) {
            var bytes = [UInt8](repeating: 0, count: 32)
            guard SecRandomCopyBytes(kSecRandomDefault, bytes.count, &bytes) == errSecSuccess else {
                call.reject("Support identity could not be created.", "IDENTITY"); return
            }
            token = Data(bytes).base64EncodedString().replacingOccurrences(of: "+", with: "-")
                .replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
        }
        var insert = query
        insert[kSecValueData as String] = Data(token.utf8)
        insert[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
        let added = SecItemAdd(insert as CFDictionary, nil)
        if added == errSecDuplicateItem, let existing = read().1, valid(existing) { call.resolve(["token": existing]); return }
        guard added == errSecSuccess else { call.reject("Support identity could not be saved.", "IDENTITY"); return }
        call.resolve(["token": token])
    }

     
     
    private static let methods: Set<String> = [
        "muslimWorldLeague", "egyptian", "karachi", "ummAlQura", "dubai", "moonsightingCommittee",
        "northAmerica", "kuwait", "qatar", "singapore", "tehran", "turkey"]
     
    private static let highLatitude: [String: String] = [
        "middleofthenight": "middleOfTheNight", "seventhofthenight": "seventhOfTheNight", "twilightangle": "twilightAngle"]
    private static let prayers = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"]

    override func load() {
        FawzWatchAccount.shared.start()
    }

    static func methodId(_ value: String) -> String? {
        if value == "UAE" { return "dubai" }  
        guard let first = value.first else { return nil }
        let id = first.lowercased() + value.dropFirst()
        return methods.contains(id) ? id : nil
    }

    @objc func setPrayerSettings(_ call: CAPPluginCall) {
        var s = IslamSettingsStore.load()
        let before = s
        if let lat = call.getDouble("latitude"), let lng = call.getDouble("longitude") {
            guard (-90...90).contains(lat), (-180...180).contains(lng) else { call.reject("Invalid location.", "INVALID_REQUEST"); return }
            s.latitude = lat
            s.longitude = lng
        }
        if let rawPlace = call.getString("placeName") {  
            let place = rawPlace.trimmingCharacters(in: .whitespacesAndNewlines)
            s.placeName = place.isEmpty ? nil : String(place.prefix(80))
        }
        if let zone = call.getString("timeZone") {  
            if zone.isEmpty { s.timeZoneID = nil } else {
                guard TimeZone(identifier: zone) != nil else { call.reject("Invalid time zone.", "INVALID_REQUEST"); return }
                s.timeZoneID = zone
            }
        }
        if let method = call.getString("method") {
            guard let id = Self.methodId(method) else { call.reject("Invalid method.", "INVALID_REQUEST"); return }
            s.method = id
        }
        if let madhab = call.getString("madhab") {
            guard madhab == "shafi" || madhab == "hanafi" else { call.reject("Invalid madhab.", "INVALID_REQUEST"); return }
            s.madhab = madhab
        }
        if let rule = call.getString("highLatitude") {
            if rule == "auto" { s.highLatitude = nil } else {
                guard let mapped = Self.highLatitude[rule.lowercased()] else { call.reject("Invalid high-latitude rule.", "INVALID_REQUEST"); return }
                s.highLatitude = mapped
            }
        }
        if let language = call.getString("language") {
             
            guard language == "auto" || language.range(of: "^[a-z]{2,3}$", options: .regularExpression) != nil else { call.reject("Invalid language.", "INVALID_REQUEST"); return }
            s.language = language == "auto" ? nil : language
        }
        if let clock = call.getString("clock") {
            guard ["12", "24", "auto"].contains(clock) else { call.reject("Invalid clock.", "INVALID_REQUEST"); return }
            s.clock = clock == "auto" ? nil : clock
        }
        if let digits = call.getString("digits") {
            guard ["latin", "arabic", "auto"].contains(digits) else { call.reject("Invalid digits.", "INVALID_REQUEST"); return }
            s.digits = digits == "auto" ? nil : digits
        }
        if let adjustments = call.getObject("adjustments") {
            var clean: [String: Int] = [:]
            for key in Self.prayers {
                guard let value = adjustments[key] else { continue }
                guard let minutes = (value as? NSNumber)?.intValue, (-60...60).contains(minutes) else {
                    call.reject("Invalid adjustment.", "INVALID_REQUEST"); return
                }
                if minutes != 0 { clean[key] = minutes }
            }
            s.adjustments = clean
        }
        if let profile = call.getString("authorityProfile"), profile.utf8.count <= 240_000 {
            s.authorityProfile = profile.isEmpty ? nil : profile
        }
        if let days = call.getInt("hijriAdjust") { s.hijriAdjust = max(-2, min(2, days)) }
        if let iq = call.getObject("iqama") {  
            s.iqamaOn = (iq["on"] as? Bool) ?? true
            var mins: [String: Int] = [:]
            for key in ["fajr", "dhuhr", "asr", "maghrib", "isha"] { mins[key] = max(0, min(90, (iq[key] as? NSNumber)?.intValue ?? 0)) }
            s.iqama = mins
            if let fixed = iq["fixed"] as? [String: Any] {
                s.fixedIqama = fixed.reduce(into: [String: String]()) { result, field in
                    if ["fajr", "dhuhr", "asr", "maghrib", "isha", "jumua"].contains(field.key),
                       let value = field.value as? String,
                       value.range(of: "^([01][0-9]|2[0-3]):[0-5][0-9]$", options: .regularExpression) != nil {
                        result[field.key] = value
                    }
                }
            }
            let j = (iq["jumua"] as? String) ?? ""
            s.jumua = j.range(of: "^([01][0-9]|2[0-3]):[0-5][0-9]$", options: .regularExpression) != nil ? j : ""
        }
        if let raw = call.getString("official") {  
            s.official = Self.parseOfficial(raw)
        }
         
        var compareBefore = before, compareAfter = s
        compareBefore.updatedAt = .distantPast
        compareAfter.updatedAt = .distantPast
        guard compareBefore != compareAfter else { call.resolve(["changed": false]); return }
        s.updatedAt = Date()
        guard let data = IslamSettingsStore.save(s) else { call.reject("Could not save.", "UNAVAILABLE"); return }
        WidgetCenter.shared.reloadAllTimelines()
        sendToWatch(data)
        call.resolve(["changed": true])
    }

     
    static func parseOfficial(_ raw: String) -> [String: [Int]]? {
        guard raw.count <= 8000 else { return nil }
        var out: [String: [Int]] = [:]
        for part in raw.split(separator: ";").prefix(40) {
            let kv = part.split(separator: ":", maxSplits: 1).map(String.init)
            guard kv.count == 2, kv[0].range(of: "^[0-9]{4}-[0-9]{2}-[0-9]{2}$", options: .regularExpression) != nil else { continue }
            let mins = kv[1].split(separator: ",").compactMap { Int($0) }
            guard mins.count == 6, mins.allSatisfy({ $0 > 0 }) else { continue }
            out[kv[0]] = mins
        }
        return out.isEmpty ? nil : out
    }

    @objc func getPrayerSettings(_ call: CAPPluginCall) {
        let s = IslamSettingsStore.load()
        var result: [String: Any] = ["method": s.method, "madhab": s.madhab, "adjustments": s.adjustments]
        if let v = s.latitude { result["latitude"] = v }
        if let v = s.longitude { result["longitude"] = v }
        if let v = s.placeName { result["placeName"] = v }
        if let v = s.timeZoneID { result["timeZone"] = v }
        result["highLatitude"] = s.highLatitude ?? "auto"
        result["language"] = s.language ?? "auto"
        result["clock"] = s.clock ?? "auto"
        result["digits"] = s.digits ?? "auto"
        call.resolve(result)
    }

     

    private static let themes: Set<String> = ["green", "light", "dark", "gold", "glass", "image", "frost", "custom", "see"]  
    private static let images: Set<String> = ["night", "dunes", "arabesque", "dawn", "photo"]
    private static let accents: Set<String> = ["gold", "mint", "sky", "rose", "lavender", "sand", "white", "emerald"]  

    private static func cleanText(_ v: Any?, _ max: Int) -> String? {
        guard let s = v as? String else { return nil }
        let t = s.trimmingCharacters(in: .whitespacesAndNewlines)
        return t.isEmpty ? nil : String(t.prefix(max))
    }

    private static func int(_ v: Any?) -> Int? { (v as? NSNumber)?.intValue }

     
    @objc func setWidgetData(_ call: CAPPluginCall) {
        var changed = false
        if let local = call.getObject("local") {
            let clean = WidgetExtraState.sanitize(local)
            if clean != WidgetExtraStore.load() { WidgetExtraStore.save(clean); changed = true }
        }
        if let p = call.getObject("prefs") {
            var prefs = WidgetStore.prefs()
            let before = prefs
            if let v = p["theme"] as? String, Self.themes.contains(v) { prefs.theme = v }
            if let v = p["image"] as? String, Self.images.contains(v) { prefs.image = v }
            if let v = p["accent"] as? String, Self.accents.contains(v) { prefs.accent = v }
            if let v = p["digits"] as? String, ["latin", "arabic"].contains(v) { prefs.digits = v }
             
            if let v = p["customBg"] as? String { prefs.customBg = WidgetKindPrefs.isHex(v) ? v.lowercased() : nil }
            if let v = p["customAccent"] as? String { prefs.customAccent = WidgetKindPrefs.isHex(v) ? v.lowercased() : nil }
             
            if let ks = p["kinds"] as? [String: Any] {
                var out: [String: WidgetKindPrefs] = [:]
                for (k, v) in ks where WidgetKindPrefs.kindIds.contains(k) {
                    if let o = v as? [String: Any], let kp = WidgetKindPrefs(json: o, themes: Self.themes, images: Self.images, accents: Self.accents) { out[k] = kp }
                }
                prefs.kinds = out
            }
            if prefs != before { WidgetStore.savePrefs(prefs); changed = true }
        }
        var progress = WidgetStore.progress()
        let progressBefore = progress
        if let q = call.getObject("quran") {
            if let s = Self.int(q["s"]), (1...114).contains(s), let a = Self.int(q["a"]), (1...286).contains(a) {
                progress.quranSurah = s
                progress.quranAyah = a
            }
            if let at = q["at"] as? NSNumber { progress.quranAt = at.doubleValue }
        }
        if let st = call.getObject("streak") {
            if let days = st["days"] as? [Any] {
                let clean = days.compactMap { $0 as? String }.filter { FawzDay.numberFromKey($0) != nil }
                progress.streakDays = Array(clean.suffix(400))
            }
            if let best = Self.int(st["best"]) { progress.streakBest = max(0, min(best, 100_000)) }
        }
        if let h = call.getObject("hifz") {
            if let days = h["days"] as? [Any] { progress.hifzDays = Array(days.compactMap { Self.int($0) }.suffix(400)) }
            if let v = Self.int(h["ayahs"]) { progress.hifzAyahs = max(0, min(v, 6236)) }
            if let v = Self.int(h["pages"]) { progress.hifzPages = max(0, min(v, 604)) }
        }
        if progress != progressBefore { WidgetStore.saveProgress(progress); changed = true }
        if let t = call.getObject("tasbih") {
            var state = WidgetStore.tasbih()
            let before = state
            if let list = t["items"] as? [[String: Any]] {
                let items = list.prefix(50).compactMap { o -> TasbihState.Item? in
                    guard let id = Self.cleanText(o["id"], 40), let text = Self.cleanText(o["t"], 200) else { return nil }
                    return TasbihState.Item(id: id, t: text, target: max(1, min(Self.int(o["target"]) ?? 33, 100_000)))
                }
                if !items.isEmpty { state.items = items }
            }
            if let sel = Self.cleanText(t["sel"], 40) { state.sel = sel }
            if let cont = t["cont"] as? Bool { state.cont = cont }
            if let cur = t["cur"] as? [String: Any] {
                var clean: [String: [Int]] = [:]
                for (id, v) in cur.prefix(50) {
                    guard let o = v as? [String: Any] else { continue }
                    clean[String(id.prefix(40))] = [max(0, Self.int(o["c"]) ?? 0), max(0, Self.int(o["r"]) ?? 0)]
                }
                state.cur = clean
            }
            if let today = t["today"] as? [String: Any] {
                state.todayKey = FawzDay.key(Date())
                var clean: [String: Int] = [:]
                for (id, v) in today.prefix(50) { if let n = Self.int(v) { clean[String(id.prefix(40))] = max(0, n) } }
                state.today = clean
            }
            state.replayPending()
            if state != before { WidgetStore.saveTasbih(state); changed = true }
        }
        if changed { WidgetCenter.shared.reloadAllTimelines() }
        call.resolve(["changed": changed])
    }

     
    @objc func takeTasbihTaps(_ call: CAPPluginCall) {
        var state = WidgetStore.tasbih()
        var result: [String: Any] = ["taps": state.pending]
        if let sel = state.pendingSel { result["sel"] = sel }
        if !state.pending.isEmpty || state.pendingSel != nil {
            state.pending = [:]
            state.pendingSel = nil
            WidgetStore.saveTasbih(state)
        }
        call.resolve(result)
    }

     
    @objc func setWidgetPhoto(_ call: CAPPluginCall) {
        guard let url = WidgetStore.photoURL else { call.reject("No App Group.", "UNAVAILABLE"); return }
        var prefs = WidgetStore.prefs()
        if call.getBool("clear") == true {
            try? FileManager.default.removeItem(at: url)
        } else {
            let raw = (call.getString("jpeg") ?? "").replacingOccurrences(of: "data:image/jpeg;base64,", with: "")
            guard raw.count < 4_000_000, let data = Data(base64Encoded: raw), data.count > 100,
                  data.starts(with: [0xFF, 0xD8]) else { call.reject("Invalid photo.", "INVALID_REQUEST"); return }
            do { try data.write(to: url, options: .atomic) } catch { call.reject("Could not save.", "UNAVAILABLE"); return }
        }
        prefs.photoVersion += 1
        WidgetStore.savePrefs(prefs)
        WidgetCenter.shared.reloadAllTimelines()
        call.resolve(["saved": true])
    }

     

     
     
     
    private struct SeeFrame {
        let small: CGFloat, medium: CGFloat, large: CGFloat
        let left: CGFloat, right: CGFloat
        let top: CGFloat, middle: CGFloat, bottom: CGFloat
    }

    private static func seeFrame(width w: CGFloat, height h: CGFloat, scale: CGFloat, nativeHeight: CGFloat) -> SeeFrame? {
        switch (Int(w.rounded()), Int(h.rounded())) {
        case (440, 956): return SeeFrame(small: 174, medium: 372, large: 391, left: 34, right: 232, top: 96, middle: 313, bottom: 530)  
        case (430, 932): return SeeFrame(small: 170, medium: 364, large: 382, left: 33, right: 227, top: 94, middle: 306, bottom: 518)
        case (428, 926): return SeeFrame(small: 170, medium: 364, large: 382, left: 32, right: 226, top: 82, middle: 294, bottom: 506)
        case (420, 912): return SeeFrame(small: 166, medium: 356, large: 373, left: 32, right: 222, top: 92, middle: 299, bottom: 506)  
        case (414, 896):
            return w * scale > 1000
                ? SeeFrame(small: 169, medium: 360, large: 379, left: 27, right: 218, top: 76, middle: 286, bottom: 496)
                : SeeFrame(small: 169, medium: 360, large: 379, left: 27, right: 218, top: 80, middle: 290, bottom: 500)
        case (414, 736): return SeeFrame(small: 157, medium: 348, large: 357, left: 33, right: 224, top: 38, middle: 232, bottom: 426)
        case (402, 874): return SeeFrame(small: 162, medium: 346, large: 362, left: 28, right: 212, top: 92, middle: 293, bottom: 494)  
        case (393, 852): return SeeFrame(small: 158, medium: 339, large: 354, left: 27.33, right: 207.33, top: 90, middle: 286, bottom: 482)
        case (390, 844): return SeeFrame(small: 158, medium: 338, large: 354, left: 26, right: 206, top: 77, middle: 273, bottom: 469)
        case (375, 812):
            return nativeHeight == 2340  
                ? SeeFrame(small: 155, medium: 329, large: 345, left: 23, right: 197, top: 77, middle: 267, bottom: 457)
                : SeeFrame(small: 155, medium: 329, large: 345, left: 23, right: 197, top: 71, middle: 261, bottom: 451)
        case (375, 667): return SeeFrame(small: 148, medium: 321, large: 324, left: 27, right: 200, top: 30, middle: 206, bottom: 382)
        default: return nil
        }
    }

     
    private static func seeRect(_ key: String, _ f: SeeFrame) -> CGRect {
        let parts = key.split(separator: "-").map(String.init)
        let size = parts.first ?? "s", spot = parts.count > 1 ? parts[1] : "tl"
        let y: CGFloat = spot.hasPrefix("m") ? f.middle : spot.hasPrefix("b") ? f.bottom : f.top
        switch size {
        case "m": return CGRect(x: f.left, y: y, width: f.medium, height: f.small)
        case "l": return CGRect(x: f.left, y: y, width: f.medium, height: f.large)
        default: return CGRect(x: spot.hasSuffix("r") ? f.right : f.left, y: y, width: f.small, height: f.small)
        }
    }

     
    private static func brightness(_ image: CGImage) -> Double {
        var px = [UInt8](repeating: 0, count: 4)
        let space = CGColorSpaceCreateDeviceRGB()
        let done: Bool = px.withUnsafeMutableBytes { buf -> Bool in
            guard let ctx = CGContext(data: buf.baseAddress, width: 1, height: 1, bitsPerComponent: 8, bytesPerRow: 4,
                                      space: space, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { return false }
            ctx.interpolationQuality = .medium
            ctx.draw(image, in: CGRect(x: 0, y: 0, width: 1, height: 1))
            return true
        }
        guard done else { return 0.3 }
        return (0.299 * Double(px[0]) + 0.587 * Double(px[1]) + 0.114 * Double(px[2])) / 255
    }

     
     
    @objc func setWidgetSee(_ call: CAPPluginCall) {
        guard WidgetStore.seeURL("s-tl") != nil else { call.reject("No App Group.", "UNAVAILABLE"); return }
        var prefs = WidgetStore.prefs()
        if call.getBool("clear") == true {
            for k in WidgetStore.seeKeys { if let u = WidgetStore.seeURL(k) { try? FileManager.default.removeItem(at: u) } }
            prefs.seeLum = nil
            prefs.seeVersion = (prefs.seeVersion ?? 0) + 1
            WidgetStore.savePrefs(prefs)
            WidgetCenter.shared.reloadAllTimelines()
            call.resolve(["saved": true])
            return
        }
        var raw = call.getString("image") ?? ""
        if raw.hasPrefix("data:"), let comma = raw.firstIndex(of: ",") { raw = String(raw[raw.index(after: comma)...]) }
        guard raw.count < 24_000_000, let data = Data(base64Encoded: raw, options: .ignoreUnknownCharacters),
              let ui = UIImage(data: data), let cg = ui.cgImage else { call.reject("Invalid image.", "INVALID_REQUEST"); return }
        DispatchQueue.main.async {
            let screen = UIScreen.main
            let pw = min(screen.bounds.width, screen.bounds.height), ph = max(screen.bounds.width, screen.bounds.height)
            let nativeH = max(screen.nativeBounds.width, screen.nativeBounds.height)
            let iw = CGFloat(cg.width), ih = CGFloat(cg.height)
             
            guard ih > iw, abs(iw / ih - pw / ph) < 0.01 else { call.reject("Not a screenshot of this phone.", "SIZE"); return }
            guard let frame = Self.seeFrame(width: pw, height: ph, scale: screen.scale, nativeHeight: nativeH) else { call.reject("This phone is not supported yet.", "DEVICE"); return }
            let k = iw / pw  
            DispatchQueue.global(qos: .userInitiated).async {
                var lum: [String: Double] = [:]
                for key in WidgetStore.seeKeys {
                    let r = Self.seeRect(key, frame)
                    let px = CGRect(x: (r.minX * k).rounded(), y: (r.minY * k).rounded(), width: (r.width * k).rounded(), height: (r.height * k).rounded())
                    guard px.maxX <= iw + 1, px.maxY <= ih + 1, let part = cg.cropping(to: px), let url = WidgetStore.seeURL(key) else { continue }
                     
                    let out = CGSize(width: min(px.width, r.width * 2).rounded(), height: min(px.height, r.height * 2).rounded())
                    let fmt = UIGraphicsImageRendererFormat()
                    fmt.scale = 1
                    fmt.opaque = true
                    let small = UIGraphicsImageRenderer(size: out, format: fmt).image { _ in
                        UIImage(cgImage: part).draw(in: CGRect(origin: .zero, size: out))
                    }
                    guard let jpeg = small.jpegData(compressionQuality: 0.82) else { continue }
                    do { try jpeg.write(to: url, options: .atomic) } catch { continue }
                    lum[key] = Self.brightness(part)
                }
                DispatchQueue.main.async {
                    guard !lum.isEmpty else { call.reject("Could not save.", "UNAVAILABLE"); return }
                    var p = WidgetStore.prefs()
                    p.seeLum = lum
                    p.seeVersion = (p.seeVersion ?? 0) + 1
                    WidgetStore.savePrefs(p)
                    WidgetCenter.shared.reloadAllTimelines()
                    call.resolve(["saved": true, "count": lum.count])
                }
            }
        }
    }

     
    @objc func setWidgetStrings(_ call: CAPPluginCall) {
        guard let lang = call.getString("lang"), lang.range(of: "^[a-z]{2,3}$", options: .regularExpression) != nil else {
            call.reject("Invalid language.", "INVALID_REQUEST"); return
        }
        var clean: [String: String] = [:]
        for (k, v) in call.getObject("strings") ?? [:] {
            guard let text = v as? String, !text.isEmpty, k.count <= 400, text.count <= 400 else { continue }
            clean[k] = text
            if clean.count >= 3000 { break }
        }
        let table = FawzText.Table(lang: lang, rtl: call.getBool("rtl"), strings: clean)
        let before = FawzText.table()
        if before?.lang != table.lang || before?.rtl != table.rtl || before?.strings != table.strings {
            FawzText.save(table)
            WidgetCenter.shared.reloadAllTimelines()
            FawzWatchAccount.shared.update()
        }
        call.resolve(["count": clean.count])
    }

    @objc func reloadWidgets(_ call: CAPPluginCall) {
        WidgetCenter.shared.reloadAllTimelines()
        call.resolve()
    }

     
    @objc func getInstalledWidgets(_ call: CAPPluginCall) {
        WidgetCenter.shared.getCurrentConfigurations { result in
            let list: [[String: String]] = ((try? result.get()) ?? []).map { ["kind": $0.kind, "family": String(describing: $0.family)] }
            call.resolve(["widgets": list, "platform": "ios", "supportedKinds": WidgetExtraContract.kinds])
        }
    }

    private func sendToWatch(_ data: Data) { FawzWatchAccount.shared.update() }
}
final class FawzWatchAccount: NSObject, WCSessionDelegate {
    static let shared=FawzWatchAccount()
    func start() {
        guard WCSession.isSupported() else{return}
        let session=WCSession.default
        if session.delegate !== self {
            session.delegate=self
            NotificationCenter.default.addObserver(self,selector:#selector(update),name:FawzDeviceClient.changed,object:nil)
            session.activate()
        }
    }
    @objc func update() {
        guard WCSession.isSupported() else{return}
        let session=WCSession.default
        guard session.activationState == .activated,session.isPaired,session.isWatchAppInstalled else{return}
        let scope=FawzCounterJournal.scope() ?? ""
        var context:[String:Any]=["syncMember":scope]
        let s=IslamSettingsStore.load()
        if s.hasLocation,let data=try? JSONEncoder().encode(s){context[FawzIslamShared.watchContextKey]=data}
         
        if let t=FawzText.table(),t.lang==s.lang,let data=try? JSONEncoder().encode(FawzText.Table(lang:t.lang,rtl:t.rtl,strings:t.strings.filter{FawzText.watchKeys.contains($0.key)})){context[FawzText.stringsKey]=data}
        if !scope.isEmpty {
            let key="water:"+FawzCounterJournal.day(Date())
            context["waterDay"]=FawzCounterJournal.day(Date())
            context["waterMl"]=(try? FawzCounterJournal.transaction(scope){ state -> Int64 in
                var actors=[String:[Int64]]()
                for field in ["doc","pending"]{
                    let doc=state[field] as? [String:Any],cnt=doc?["cnt"] as? [String:Any]
                    for (actor,pair) in cnt?[key] as? [String:[Int64]] ?? [:] where pair.count==2 {
                        let old=actors[actor] ?? [0,0]
                        actors[actor]=[max(old[0],pair[0]),max(old[1],pair[1])]
                    }
                }
                return actors.values.reduce(0){$0+$1[0]-$1[1]}
            }) ?? 0
        }
        try? session.updateApplicationContext(context)
    }
    func session(_ session:WCSession,didReceiveUserInfo userInfo:[String:Any]) {
        guard let packet=userInfo["fawzCounter"] as? [String:Any],let scope=packet["scope"] as? String,
              let id=try? FawzCounterJournal.receive(packet) else{return}
        session.transferUserInfo(["fawzAck":["scope":scope,"ack":id]])
        update()
        Task { _=try? await FawzDeviceClient.exchange();self.update() }
    }
    func session(_ session:WCSession,activationDidCompleteWith state:WCSessionActivationState,error:Error?){if state == .activated {update()}}
    func sessionDidBecomeInactive(_ session:WCSession){}
    func sessionDidDeactivate(_ session:WCSession){session.activate()}
}
