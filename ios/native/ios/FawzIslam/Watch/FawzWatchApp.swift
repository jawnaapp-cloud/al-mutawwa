import SwiftUI

@main
struct FawzWatchApp: App {
    @StateObject private var model = WatchPrayerModel()

    var body: some Scene {
        WindowGroup {
            WatchPrayerView()
                .environmentObject(model)
        }
    }
}
