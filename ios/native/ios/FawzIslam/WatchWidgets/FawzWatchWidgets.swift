import SwiftUI
import WidgetKit

@main
struct FawzWatchWidgetsBundle: WidgetBundle {
    var body: some Widget {
        WatchPrayerComplication()
    }
}

struct WatchPrayerComplication: Widget {
    let kind = "FawzWatchPrayer"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: PrayerProvider()) { entry in
            PrayerAccessoryView(entry: entry)
                .containerBackground(for: .widget) { Color.clear }
        }
        .configurationDisplayName("الصلاة القادمة · Next Prayer")
        .description("العد التنازلي للصلاة القادمة · Countdown to the next prayer.")
        .supportedFamilies([.accessoryCircular, .accessoryRectangular, .accessoryInline, .accessoryCorner])
    }
}
