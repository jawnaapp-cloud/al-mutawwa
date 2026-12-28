import SwiftUI
import WidgetKit

 
 

 
enum FawzTheme {
    static let backgroundTop = Color(red: 0x0E / 255.0, green: 0x5E / 255.0, blue: 0x4A / 255.0)     
    static let backgroundBottom = Color(red: 0x07 / 255.0, green: 0x36 / 255.0, blue: 0x2B / 255.0)  
    static let accent = Color(red: 0xB9 / 255.0, green: 0xE6 / 255.0, blue: 0xD3 / 255.0)           
    static let gold = Color(red: 0xE2 / 255.0, green: 0xC2 / 255.0, blue: 0x75 / 255.0)             
    static let track = Color.white.opacity(0.16)
    static let pill = Color.white.opacity(0.11)
    static let pillActive = Color(red: 0xB9 / 255.0, green: 0xE6 / 255.0, blue: 0xD3 / 255.0).opacity(0.32)
    static let primary = Color.white.opacity(0.95)

    static var background: LinearGradient {
        LinearGradient(colors: [backgroundTop, backgroundBottom], startPoint: .top, endPoint: .bottom)
    }

    static func iconColor(_ prayer: Prayer) -> Color {
        switch prayer {
        case .fajr: return Color(red: 0.62, green: 0.82, blue: 0.95)
        case .sunrise, .dhuhr: return gold
        case .asr, .maghrib: return Color(red: 0.96, green: 0.66, blue: 0.42)
        case .isha: return .white
        }
    }
}

struct NeedsLocationView: View {
    let arabic: Bool
    var body: some View {
        VStack(spacing: 6) {
            Image(systemName: "location.circle")
                .font(.title2)
            Text(IslamText.needsLocation(arabic: arabic))
                .font(.caption)
                .multilineTextAlignment(.center)
        }
        .foregroundStyle(FawzTheme.accent)
        .environment(\.layoutDirection, arabic ? .rightToLeft : .leftToRight)
    }
}

 
struct PrayerAccessoryView: View {
    @Environment(\.widgetFamily) private var family
    let entry: PrayerEntry

    var body: some View {
        Group {
            if let moment = entry.moment {
                #if os(watchOS)
                if family == .accessoryCorner {
                    corner(moment)
                } else {
                    content(moment)
                }
                #else
                content(moment)
                #endif
            } else {
                Image(systemName: "location.slash")
                    .widgetAccentable()
            }
        }
        .environment(\.layoutDirection, entry.settings.isRTL ? .rightToLeft : .leftToRight)
    }

    #if os(watchOS)
    private func corner(_ m: PrayerMoment) -> some View {
        let s = entry.settings
        return Image(systemName: IslamText.symbol(m.next.prayer))
            .font(.title3)
            .widgetAccentable()
            .widgetLabel {
                ProgressView(timerInterval: m.previous.time...m.next.time, countsDown: false) {
                    Text("\(IslamText.name(m.next.prayer, arabic: s.isArabic)) \(IslamText.shortTime(m.next.time, settings: s))")
                }
            }
    }
    #endif

    @ViewBuilder
    private func content(_ m: PrayerMoment) -> some View {
        let s = entry.settings
        let name = IslamText.name(m.next.prayer, arabic: s.isArabic)
        let range = m.previous.time...m.next.time
        switch family {
        case .accessoryCircular:
            ProgressView(timerInterval: range, countsDown: false) {
                Text(name)
            } currentValueLabel: {
                VStack(spacing: 0) {
                    Image(systemName: IslamText.symbol(m.next.prayer))
                        .font(.system(size: 11, weight: .semibold))
                    Text(IslamText.shortTime(m.next.time, settings: s))
                        .font(.system(size: 12, weight: .semibold, design: .rounded))
                        .minimumScaleFactor(0.6)
                }
            }
            .progressViewStyle(.circular)
            .widgetAccentable()
        case .accessoryInline:
            Label("\(name) \(IslamText.time(m.next.time, settings: s))", systemImage: IslamText.symbol(m.next.prayer))
        default:
            VStack(alignment: .leading, spacing: 1) {
                HStack(spacing: 4) {
                    Image(systemName: IslamText.symbol(m.next.prayer))
                    Text(name).font(.headline)
                    Spacer(minLength: 2)
                    Text(IslamText.time(m.next.time, settings: s))
                        .font(.system(.body, design: .rounded).weight(.semibold))
                }
                .widgetAccentable()
                Text(timerInterval: entry.date...max(entry.date, m.next.time), countsDown: true)
                    .font(.system(.body, design: .rounded).monospacedDigit())
                    .foregroundStyle(.secondary)
                ProgressView(timerInterval: range, countsDown: false, label: { EmptyView() }, currentValueLabel: { EmptyView() })
                    .progressViewStyle(.linear)
                    .widgetAccentable()
            }
        }
    }
}
