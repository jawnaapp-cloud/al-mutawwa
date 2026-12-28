import CoreLocation
import Foundation
import WatchConnectivity
import WidgetKit

 
 
 
@MainActor
final class WatchPrayerModel: NSObject, ObservableObject {
    @Published private(set) var settings = IslamSettingsStore.load()
    @Published private(set) var locating = false

    @Published private(set) var syncLinked = FawzCounterJournal.scope() != nil
    @Published private(set) var pendingGlasses = 0
    @Published private(set) var waterMl = 0

    private let manager = CLLocationManager()
    private static let fromPhoneKey = "fawz.islam.fromPhone"
    private var fromPhone: Bool {
        get { UserDefaults(suiteName: FawzIslamShared.appGroup)?.bool(forKey: Self.fromPhoneKey) ?? false }
        set { UserDefaults(suiteName: FawzIslamShared.appGroup)?.set(newValue, forKey: Self.fromPhoneKey) }
    }

    override init() {
        super.init()
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyKilometer
        if WCSession.isSupported() {
            WCSession.default.delegate = self
            WCSession.default.activate()
        }
        if !settings.hasLocation { requestLocation() }
    }

    func requestLocation() {
        locating = true
        switch manager.authorizationStatus {
        case .notDetermined: manager.requestWhenInUseAuthorization()
        case .denied, .restricted: locating = false
        default: manager.requestLocation()
        }
    }

    fileprivate func apply(_ new: IslamSettings) {
        guard new != settings else { return }
        settings = new
        IslamSettingsStore.save(new)
        WidgetCenter.shared.reloadAllTimelines()
    }

    fileprivate func applyLocation(_ location: CLLocation) {
        locating = false
        guard !fromPhone else { return }  
        var new = settings
        new.latitude = location.coordinate.latitude
        new.longitude = location.coordinate.longitude
        new.timeZoneID = nil  
        new.placeName = nil
        new.updatedAt = Date()
        apply(new)
    }

    func glass() {
        guard let scope=FawzCounterJournal.scope(), (try? FawzCounterJournal.addGlass(scope,watch:true)) != nil else{return}
        flushCounters()
    }
    fileprivate func flushCounters() {
        guard let scope=FawzCounterJournal.scope(),WCSession.isSupported(),WCSession.default.activationState == .activated else{return}
        let session=WCSession.default
        let outgoing=(try? FawzCounterJournal.transaction(scope){$0["outgoing"] as? [String:[String:Any]] ?? [:]}) ?? [:]
        pendingGlasses=outgoing.count
        let inflight=Set(session.outstandingUserInfoTransfers.compactMap{$0.userInfo["fawzCounterID"] as? String})
        for (id,packet) in outgoing where !inflight.contains(id) {
            session.transferUserInfo(["fawzCounterID":id,"fawzCounter":packet])
        }
    }
    fileprivate func receive(_ context: [String: Any]) {
        if let scope=context["syncMember"] as? String {
            let linked=FawzCounterJournal.valid(scope,"^[a-f0-9]{64}$")
            try? FawzCounterJournal.transaction("device"){$0["scope"]=scope;$0["enabled"]=linked}
            syncLinked=linked
            pendingGlasses=0
            waterMl=context["waterDay"] as? String == FawzCounterJournal.day(Date()) ? context["waterMl"] as? Int ?? 0 : 0
            flushCounters()
        }
        if let sd = context[FawzText.stringsKey] as? Data, let t = try? JSONDecoder().decode(FawzText.Table.self, from: sd) { let old = FawzText.table(); if old?.lang != t.lang || old?.strings != t.strings || old?.rtl != t.rtl { FawzText.save(t); WidgetCenter.shared.reloadAllTimelines() } }  
        guard let data = context[FawzIslamShared.watchContextKey] as? Data,
              let incoming = IslamSettingsStore.decode(data) else { return }
        fromPhone = incoming.hasLocation || fromPhone
        apply(incoming)
    }
}

extension WatchPrayerModel: CLLocationManagerDelegate {
    nonisolated func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        let status = manager.authorizationStatus
        Task { @MainActor in
            switch status {
            case .authorizedWhenInUse, .authorizedAlways: self.manager.requestLocation()
            case .denied, .restricted: self.locating = false
            default: break
            }
        }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let location = locations.last else { return }
        Task { @MainActor in self.applyLocation(location) }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        Task { @MainActor in self.locating = false }
    }
}

extension WatchPrayerModel: WCSessionDelegate {
    nonisolated func session(_ session: WCSession, activationDidCompleteWith state: WCSessionActivationState, error: Error?) {
        let context = session.receivedApplicationContext
        Task { @MainActor in self.receive(context) }
    }

    nonisolated func session(_ session: WCSession, didReceiveUserInfo userInfo: [String:Any]) {
        guard let ack=userInfo["fawzAck"] as? [String:Any] else{return}
        try? FawzCounterJournal.finish(ack)
        Task { @MainActor in self.flushCounters() }
    }
    nonisolated func session(_ session: WCSession, didReceiveApplicationContext context: [String: Any]) {
        Task { @MainActor in self.receive(context) }
    }
}
