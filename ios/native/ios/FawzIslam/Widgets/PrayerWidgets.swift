import SwiftUI
import WidgetKit

 

struct NextPrayerWidget: Widget {
    let kind = "FawzNextPrayer"
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: kind, intent: StyleIntent.self, provider: FawzProvider<StyleIntent>(schedule: .prayer)) { entry in
            NextPrayerView(entry: entry.kind("next"))  
        }
        .configurationDisplayName("الصلاة القادمة · Next prayer")
        .description("الصلاة القادمة والعد التنازلي ومسار الشمس · The next prayer, a countdown and the sun path.")
        .supportedFamilies(withPortraitXL([.systemSmall, .systemMedium, .systemLarge, .systemExtraLarge]))  
    }
}

struct PrayerDayWidget: Widget {
    let kind = "FawzPrayerDay"
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: kind, intent: StyleIntent.self, provider: FawzProvider<StyleIntent>(schedule: .prayer)) { entry in
            PrayerDayView(entry: entry.kind("day"))  
        }
        .configurationDisplayName("مواقيت اليوم · Today's prayers")
        .description("مواقيت الصلوات الخمس والشروق · All five prayers and sunrise.")
        .supportedFamilies(withPortraitXL([.systemMedium, .systemLarge, .systemExtraLarge]))  
    }
}

 
struct LockPrayerWidget: Widget {
    let kind = "FawzLockPrayer"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: PrayerProvider()) { entry in
            PrayerAccessoryView(entry: entry)
                .containerBackground(for: .widget) { Color.clear }
                .widgetURL(FawzLink.prayer)
        }
        .configurationDisplayName("الصلاة القادمة · Next prayer")
        .description("للشاشة المقفلة · For the lock screen.")
        .supportedFamilies([.accessoryCircular, .accessoryRectangular, .accessoryInline])
    }
}

 

 
func withPortraitXL(_ base: [WidgetFamily]) -> [WidgetFamily] {
     
     
    #if compiler(>=6.4)
    if #available(iOS 27.0, *) { return base + [.systemExtraLargePortrait] }
    #endif
    return base
}

extension WidgetFamily {
     
    var isPortraitXL: Bool {
        #if compiler(>=6.4)
        if #available(iOS 27.0, *) { return self == .systemExtraLargePortrait }
        #endif
        return false
    }
}

 
struct PortraitVerse: View {
    let look: WidgetLook
    let date: Date
    var body: some View {
        if let ayah = DailyContent.shared?.ayah(for: date, timeZone: .current) {
            VStack(alignment: .leading, spacing: 6) {
                WidgetHeader(look: look, title: look.t("آية اليوم", "Verse of the day"), symbol: "book.closed.fill")
                ArabicBlock(text: ayah.ar, size: 17, look: look)
                Spacer(minLength: 0)
            }
            .padding(12)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .background(RoundedRectangle(cornerRadius: 14, style: .continuous).fill(look.pill))
        }
    }
}

 

struct Countdown: View {
    let from: Date
    let to: Date
     
     
    var seconds = true
    var arabic = true
    var body: some View {
        if seconds {
            Text(timerInterval: from...max(from, to), countsDown: true)
                .monospacedDigit()
                .multilineTextAlignment(.leading)
                .lineLimit(1)
        } else {
            Text(Countdown.minutes(from: from, to: to, arabic: arabic))
                .monospacedDigit()
                .multilineTextAlignment(.leading)
                .lineLimit(1)
        }
    }

    static func minutes(from: Date, to: Date, arabic: Bool) -> String {
        let m = max(0, Int((to.timeIntervalSince(from) / 60).rounded(.up)))
        if m >= 60 { return String(format: "%d:%02d", m / 60, m % 60) }
        return String(max(1, m)) + (FawzText.tr(arabic, " د", " min"))
    }
}

 
struct NoTimesView: View {
    let look: WidgetLook
    var body: some View {
        VStack(spacing: 6) {
            Image(systemName: "sun.horizon").font(.title2).foregroundStyle(look.accent)
            Text(look.t("لا تتوفر مواقيت لهذا المكان اليوم. افتح المطوع لتغيير الإعدادات.", "No prayer times for this place today. Open Al Mutawwa to change the settings."))
                .font(.caption).multilineTextAlignment(.center).foregroundStyle(look.secondary)
        }
    }
}

private func prayerName(_ p: Prayer, _ look: WidgetLook) -> String { IslamText.name(p, arabic: look.arabic) }

private func nextLabel(_ look: WidgetLook) -> String { look.t("الصلاة القادمة", "Next prayer") }
 
private func nextLabel(_ m: PrayerMoment, _ look: WidgetLook) -> String { IslamText.headline(m, arabic: look.arabic) }

 

struct NextPrayerView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) private var scheme
    let entry: FawzEntry

    var body: some View {
        let look = WidgetLook(entry: entry, scheme: scheme)
        StyledWidget(look: look, url: FawzLink.prayer) {
            if let m = entry.moment {
                switch family {
                case .systemSmall: small(m, look)
                case .systemMedium: medium(m, look)
                default:
                    if family.isPortraitXL {
                        VStack(spacing: 12) { large(m, look); PortraitVerse(look: look, date: entry.date) }  
                    } else {
                        large(m, look)
                    }
                }
            } else {
                NoTimesView(look: look)
            }
        }
    }

    private func small(_ m: PrayerMoment, _ look: WidgetLook) -> some View {
        VStack(alignment: .leading, spacing: 1) {
            PlacePill(look: look, compact: true)
            Spacer(minLength: 2)
            Text(IslamText.title(m, arabic: look.arabic))
                .font(.system(size: 28, weight: .heavy))
                .lineLimit(1).minimumScaleFactor(0.6)
            Text(IslamText.subline(m, settings: look.settings, withIqama: false))
                .font(.system(size: 13, weight: .semibold)).foregroundStyle(look.secondary).lineLimit(1).minimumScaleFactor(0.7)
            if look.shows("countdown") {
                Countdown(from: entry.date, to: m.target, seconds: look.shows("seconds"), arabic: look.arabic)
                    .font(.system(size: 21, weight: .bold, design: .rounded))
                    .foregroundStyle(look.accent)
            }
            if look.shows("arc") {
                SunArc(look: look, day: m.today, now: entry.date, lineWidth: 2, markerSize: 5)
                    .frame(height: 22)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    }

    private func medium(_ m: PrayerMoment, _ look: WidgetLook) -> some View {
        VStack(spacing: 4) {
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 0) {
                    Text(nextLabel(m, look)).font(.system(size: 11, weight: .semibold)).foregroundStyle(look.secondary)
                    Text(IslamText.title(m, arabic: look.arabic))
                        .font(.system(size: 30, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.6)
                    Text(IslamText.subline(m, settings: look.settings))
                        .font(.system(size: 13, weight: .semibold)).foregroundStyle(look.secondary).lineLimit(1).minimumScaleFactor(0.7)
                }
                Spacer(minLength: 6)
                VStack(alignment: .trailing, spacing: 6) {
                    PlacePill(look: look, compact: true)
                    if look.shows("countdown") {
                        Countdown(from: entry.date, to: m.target, seconds: look.shows("seconds"), arabic: look.arabic)
                            .font(.system(size: 24, weight: .bold, design: .rounded))
                            .foregroundStyle(look.accent)
                            .frame(maxWidth: 120, alignment: .trailing)
                            .multilineTextAlignment(.trailing)
                    }
                }
            }
            if look.shows("arc") {
                SunArc(look: look, day: m.today, now: entry.date, lineWidth: 2.2, markerSize: 6, alignColumns: true)
                    .frame(height: 30)
            } else {
                Spacer(minLength: 0)
            }
            FivePrayerLabels(look: look, day: m.today, next: m.next.prayer)
        }
    }

    private func large(_ m: PrayerMoment, _ look: WidgetLook) -> some View {
        VStack(spacing: 8) {
            HStack {
                PlacePill(look: look)
                Spacer()
                if look.shows("hijri") {
                    Text(IslamText.hijri(entry.date, settings: look.settings))
                        .font(.system(size: 11, weight: .semibold)).foregroundStyle(look.secondary).lineLimit(1)
                }
            }
            HStack(alignment: .lastTextBaseline) {
                VStack(alignment: .leading, spacing: 0) {
                    Text(nextLabel(m, look)).font(.system(size: 12, weight: .semibold)).foregroundStyle(look.secondary)
                    Text(IslamText.title(m, arabic: look.arabic)).font(.system(size: 36, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.6)
                }
                Spacer(minLength: 6)
                if look.shows("countdown") {
                    Countdown(from: entry.date, to: m.target, seconds: look.shows("seconds"), arabic: look.arabic)
                        .font(.system(size: 28, weight: .bold, design: .rounded))
                        .foregroundStyle(look.accent)
                        .frame(maxWidth: 150, alignment: .trailing)
                        .multilineTextAlignment(.trailing)
                }
            }
            if look.shows("arc") {
                SunArc(look: look, day: m.today, now: entry.date, lineWidth: 2.6, markerSize: 7)
                    .frame(height: 40)
            }
            VStack(spacing: 3) {
                ForEach(look.slots(m.today)) { slot in
                    PrayerRow(look: look, slot: slot, active: slot.prayer == m.next.prayer && Calendar.current.isDate(slot.time, inSameDayAs: m.next.time))
                }
            }
        }
    }
}

struct FivePrayerLabels: View {
    let look: WidgetLook
    let day: PrayerDay
    let next: Prayer
    var body: some View {
        HStack(spacing: 0) {
            ForEach(day.slots.filter { $0.prayer != .sunrise }) { slot in
                VStack(spacing: 0) {
                    Text(prayerName(slot.prayer, look)).font(.system(size: 10, weight: .bold))
                        .foregroundStyle(slot.prayer == next ? look.accent : look.secondary)
                    Text(IslamText.shortTime(slot.time, settings: look.settings))
                        .font(.system(size: 11, weight: .semibold, design: .rounded)).monospacedDigit()
                }
                .lineLimit(1).minimumScaleFactor(0.7)
                .frame(maxWidth: .infinity)
            }
        }
    }
}

struct PrayerRow: View {
    let look: WidgetLook
    let slot: PrayerSlot
    let active: Bool
    var big = false

    var body: some View {
        HStack(spacing: 8) {
            Image(systemName: IslamText.symbol(slot.prayer))
                .font(.system(size: big ? 15 : 13, weight: .semibold))
                .foregroundStyle(active ? look.accent : look.secondary)
                .frame(width: 20)
            Text(prayerName(slot.prayer, look)).font(.system(size: big ? 17 : 15, weight: active ? .heavy : .semibold))
            Spacer(minLength: 4)
            Text(IslamText.time(slot.time, settings: look.settings))
                .font(.system(size: big ? 17 : 15, weight: active ? .heavy : .semibold, design: .rounded)).monospacedDigit()
        }
        .foregroundStyle(active ? look.accent : look.primary)
        .padding(.horizontal, 10)
        .padding(.vertical, big ? 6 : 4)
        .background(RoundedRectangle(cornerRadius: 10, style: .continuous).fill(active ? look.accent.opacity(0.16) : look.pill.opacity(0.6)))
    }
}

 

struct PrayerDayView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) private var scheme
    let entry: FawzEntry

    var body: some View {
        let look = WidgetLook(entry: entry, scheme: scheme)
        StyledWidget(look: look, ornament: family == .systemLarge, url: FawzLink.prayer) {
            if let m = entry.moment {
                if family == .systemMedium { medium(m, look) }
                else if family.isPortraitXL { VStack(spacing: 12) { large(m, look); PortraitVerse(look: look, date: entry.date) } }  
                else { large(m, look) }
            } else {
                NoTimesView(look: look)
            }
        }
    }

    private func isNext(_ slot: PrayerSlot, _ m: PrayerMoment) -> Bool {
        slot.prayer == m.next.prayer && Calendar.current.isDate(slot.time, inSameDayAs: m.next.time)
    }

    private func medium(_ m: PrayerMoment, _ look: WidgetLook) -> some View {
        VStack(spacing: 8) {
            HStack(spacing: 6) {
                Text(look.t("مواقيت اليوم", "Today's prayers")).font(.system(size: 13, weight: .heavy))
                if look.shows("hijri") {
                    Text(IslamText.hijri(entry.date, settings: look.settings))
                        .font(.system(size: 11, weight: .semibold)).foregroundStyle(look.secondary).lineLimit(1).minimumScaleFactor(0.7)
                }
                Spacer(minLength: 2)
                PlacePill(look: look, compact: true)
            }
            HStack(spacing: 4) {
                ForEach(look.slots(m.today)) { slot in
                    let next = isNext(slot, m)
                    VStack(spacing: 4) {
                        Image(systemName: IslamText.symbol(slot.prayer)).font(.system(size: 13, weight: .semibold))
                            .foregroundStyle(next ? look.accent : look.secondary)
                        Text(prayerName(slot.prayer, look)).font(.system(size: 11, weight: .bold))
                        Text(IslamText.shortTime(slot.time, settings: look.settings))
                            .font(.system(size: 13, weight: .bold, design: .rounded)).monospacedDigit()
                    }
                    .lineLimit(1).minimumScaleFactor(0.6)
                    .foregroundStyle(next ? look.accent : look.primary)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 8)
                    .background(RoundedRectangle(cornerRadius: 12, style: .continuous).fill(next ? look.accent.opacity(0.18) : look.pill))
                }
            }
        }
    }

    private func large(_ m: PrayerMoment, _ look: WidgetLook) -> some View {
        VStack(spacing: 7) {
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 1) {
                    Text(IslamText.weekday(entry.date, settings: look.settings)).font(.system(size: 17, weight: .heavy))
                    if look.shows("hijri") {
                        Text(IslamText.hijri(entry.date, settings: look.settings)).font(.system(size: 12, weight: .semibold)).foregroundStyle(look.accent)
                    }
                    Text(IslamText.gregorian(entry.date, settings: look.settings)).font(.system(size: 11, weight: .medium)).foregroundStyle(look.secondary)
                }
                Spacer()
                PlacePill(look: look)
            }
            VStack(spacing: 4) {
                ForEach(look.slots(m.today)) { slot in
                    PrayerRow(look: look, slot: slot, active: isNext(slot, m), big: true)
                }
            }
            if look.shows("countdown") {
                HStack(spacing: 4) {
                    Text(IslamText.inLabel(m, arabic: look.arabic))
                        .font(.system(size: 13, weight: .semibold)).foregroundStyle(look.secondary)
                    Countdown(from: entry.date, to: m.target, seconds: look.shows("seconds"), arabic: look.arabic)
                        .font(.system(size: 15, weight: .bold, design: .rounded)).foregroundStyle(look.accent)
                        .frame(maxWidth: 90, alignment: .leading)
                    Spacer(minLength: 0)
                }
            }
        }
    }
}
