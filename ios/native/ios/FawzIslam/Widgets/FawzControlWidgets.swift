#if compiler(>=6.0)
import AppIntents
import SwiftUI
import WidgetKit

@available(iOS 18.0, *)
struct FawzQiblaControl: ControlWidget {
    var body: some ControlWidgetConfiguration {
        StaticControlConfiguration(kind: "app.jawna.fawz.controls.qibla") {
            ControlWidgetButton(action: OpenFawzQuickIntent(.qibla)) {
                Label { Text(LocalizedStringResource("Qibla", table: "QuickControls")) }
                    icon: { Image(systemName: "location.north.line") }
            }
        }
        .displayName(LocalizedStringResource("Qibla", table: "QuickControls"))
        .description(LocalizedStringResource("Open the Qibla compass.", table: "QuickControls"))
    }
}

@available(iOS 18.0, *)
struct FawzAdhkarControl: ControlWidget {
    var body: some ControlWidgetConfiguration {
        StaticControlConfiguration(kind: "app.jawna.fawz.controls.adhkar") {
            ControlWidgetButton(action: OpenFawzQuickIntent(.adhkar)) {
                Label { Text(LocalizedStringResource("Adhkar", table: "QuickControls")) }
                    icon: { Image(systemName: "sparkles") }
            }
        }
        .displayName(LocalizedStringResource("Adhkar", table: "QuickControls"))
        .description(LocalizedStringResource("Open morning, evening or sleep Adhkar for this time.", table: "QuickControls"))
    }
}

@available(iOS 18.0, *)
struct FawzTasbihControl: ControlWidget {
    var body: some ControlWidgetConfiguration {
        StaticControlConfiguration(kind: "app.jawna.fawz.controls.tasbih") {
            ControlWidgetButton(action: OpenFawzQuickIntent(.tasbih)) {
                Label { Text(LocalizedStringResource("Tasbih", table: "QuickControls")) }
                    icon: { Image(systemName: "circle.dotted") }
            }
        }
        .displayName(LocalizedStringResource("Tasbih", table: "QuickControls"))
        .description(LocalizedStringResource("Open the Tasbih counter.", table: "QuickControls"))
    }
}

@available(iOS 18.0, *)
struct FawzQuranControl: ControlWidget {
    var body: some ControlWidgetConfiguration {
        StaticControlConfiguration(kind: "app.jawna.fawz.controls.quran") {
            ControlWidgetButton(action: OpenFawzQuickIntent(.quran)) {
                Label { Text(LocalizedStringResource("Quran", table: "QuickControls")) }
                    icon: { Image(systemName: "book") }
            }
        }
        .displayName(LocalizedStringResource("Quran", table: "QuickControls"))
        .description(LocalizedStringResource("Continue reading the Quran.", table: "QuickControls"))
    }
}

@available(iOS 18.0, *)
struct FawzGlassControl: ControlWidget {
    var body: some ControlWidgetConfiguration {
        StaticControlConfiguration(kind:"app.jawna.fawz.controls.water") {
            ControlWidgetButton(action:FawzAddGlassIntent()) {
                Label { Text(LocalizedStringResource("Add a glass",table:"QuickControls")) } icon:{ Image(systemName:"drop") }
            }
        }.displayName(LocalizedStringResource("Add a glass",table:"QuickControls"))
    }
}
#endif
