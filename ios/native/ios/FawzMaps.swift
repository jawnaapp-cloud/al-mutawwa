 
 
 
 
import Capacitor
import Foundation
import MapKit

public class FawzMapsPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "FawzMapsPlugin"
    public let jsName = "FawzMaps"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "searchMosques", returnType: CAPPluginReturnPromise)
    ]

    @objc func searchMosques(_ call: CAPPluginCall) {
        guard let lat = call.getDouble("lat"), let lon = call.getDouble("lon"),
              lat >= -90, lat <= 90, lon >= -180, lon <= 180 else {
            call.reject("lat/lon missing or out of range")
            return
        }
        let radius = min(max(call.getDouble("radius") ?? 5000, 500), 20000)
        let region = MKCoordinateRegion(center: CLLocationCoordinate2D(latitude: lat, longitude: lon),
                                        latitudinalMeters: radius * 2, longitudinalMeters: radius * 2)
        DispatchQueue.main.async {
            let box = FawzMosqueResults()    
            let group = DispatchGroup()
            for query in ["مسجد", "mosque"] {
                let request = MKLocalSearch.Request()
                request.naturalLanguageQuery = query
                request.region = region
                request.resultTypes = .pointOfInterest
                let search = MKLocalSearch(request: request)
                box.searches.append(search)
                group.enter()
                search.start { response, _ in
                     
                    box.add(response?.mapItems ?? [])
                    group.leave()
                }
            }
            group.notify(queue: .main) {
                call.resolve(["places": box.places()])
                box.searches.removeAll()
            }
        }
    }
}

 
 
 
 
 
public class FawzHeadingPlugin: CAPPlugin, CAPBridgedPlugin, CLLocationManagerDelegate {
    public let identifier = "FawzHeadingPlugin"
    public let jsName = "FawzHeading"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "start", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stop", returnType: CAPPluginReturnPromise)
    ]
    private var manager: CLLocationManager?

    @objc func start(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard CLLocationManager.headingAvailable() else {
                call.resolve(["available": false])
                return
            }
            let m = self.manager ?? CLLocationManager()
            m.delegate = self
            m.headingFilter = 1
            self.manager = m
            m.startUpdatingHeading()
             
            let camera = Bundle.main.object(forInfoDictionaryKey: "NSCameraUsageDescription") != nil
            call.resolve(["available": true, "camera": camera])
        }
    }

    @objc func stop(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.manager?.stopUpdatingHeading()
            call.resolve()
        }
    }

    public func locationManager(_ manager: CLLocationManager, didUpdateHeading newHeading: CLHeading) {
         
        if !hasListeners("heading") { manager.stopUpdatingHeading(); return }
        let value = newHeading.trueHeading >= 0 ? newHeading.trueHeading : newHeading.magneticHeading
         
        notifyListeners("heading", data: ["heading": value, "accuracy": newHeading.headingAccuracy, "trueNorth": newHeading.trueHeading >= 0])
    }

    public func locationManagerShouldDisplayHeadingCalibration(_ manager: CLLocationManager) -> Bool { false }
}

 
final class FawzMosqueResults {
    var searches: [MKLocalSearch] = []
    private var found: [String: [String: Any]] = [:]

    func add(_ items: [MKMapItem]) {
        for item in items {
            let c = item.placemark.coordinate
            guard CLLocationCoordinate2DIsValid(c), let name = item.name, !name.isEmpty else { continue }
            let key = String(format: "%.5f,%.5f", c.latitude, c.longitude)
            if found[key] != nil { continue }
            found[key] = [
                "id": key,
                "name": String(name.prefix(120)),
                "lat": c.latitude,
                "lon": c.longitude,
                "address": String((item.placemark.title ?? "").prefix(160))
            ]
        }
    }

    func places() -> [[String: Any]] { Array(found.values) }
}
