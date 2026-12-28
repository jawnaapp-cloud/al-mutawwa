import SwiftUI
import WidgetKit

 
 
 
 

extension MinimalIntent: StyledIntent { var dhikrSet: WDhikrSet { .auto } }
extension LockTextIntent: StyledIntent { var dhikrSet: WDhikrSet { .auto } }
extension OccasionIntent: StyledIntent { var dhikrSet: WDhikrSet { .auto } }

struct MinimalWidgetsBundle: WidgetBundle {
    var body: some Widget {
        MinimalDayWidget()
        MinimalNextWidget()
        MinimalDateWidget()
        OccasionWidget()
        LockNextMinimalWidget()
        ShortcutsWidget()  
    }
}

 

struct MinimalDayWidget: Widget {
    let kind = "FawzMinimalDay"
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: kind, intent: MinimalIntent.self, provider: FawzProvider<MinimalIntent>(schedule: .prayer)) { entry in
            MinimalDayView(entry: entry.kind("mday"))  
        }
        .configurationDisplayName("مواقيت اليوم · بسيطة · Today's prayers · minimal")
        .description("المدينة والصلوات الست، والقادمة بلون التمييز · Your city and the six times, the next one in the accent colour.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}

struct MinimalNextWidget: Widget {
    let kind = "FawzMinimalNext"
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: kind, intent: MinimalIntent.self, provider: FawzProvider<MinimalIntent>(schedule: .prayer)) { entry in
            MinimalNextView(entry: entry.kind("mnext"))  
        }
        .configurationDisplayName("الصلاة القادمة · بسيطة · Next prayer · minimal")
        .description("اسم الصلاة القادمة ووقتها بخط كبير · The next prayer and its time in large type.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct MinimalDateWidget: Widget {
    let kind = "FawzMinimalDate"
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: kind, intent: MinimalIntent.self, provider: FawzProvider<MinimalIntent>(schedule: .daily)) { entry in
            MinimalDateView(entry: entry.kind("mdate"))  
        }
        .configurationDisplayName("التاريخ الهجري · بسيط · Hijri date · minimal")
        .description("التاريخ الهجري بخط كبير · The Hijri date in large type.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct OccasionWidget: Widget {
    let kind = "FawzOccasion"
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: kind, intent: OccasionIntent.self, provider: FawzProvider<OccasionIntent>(schedule: .daily)) { entry in
            OccasionView(entry: entry.kind("occasion"))  
        }
        .configurationDisplayName("العد للمناسبة · Occasion countdown")
        .description("رمضان والعيدين وعرفة وعاشوراء والأيام البيض وغيرها · Ramadan, the Eids, Arafah, Ashura, white days and more.")
        .supportedFamilies([.accessoryRectangular, .accessoryInline, .systemSmall])
    }
}

struct LockNextMinimalWidget: Widget {
    let kind = "FawzLockMinimal"
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: kind, intent: LockTextIntent.self, provider: FawzProvider<LockTextIntent>(schedule: .prayer)) { entry in
            LockMinimalView(entry: entry)
        }
        .configurationDisplayName("الصلاة القادمة · نص · Next prayer · text")
        .description("الصلاة القادمة والتي بعدها، بلا خلفية · The next prayer and the one after, no background.")
        .supportedFamilies([.accessoryRectangular, .accessoryInline, .accessoryCircular])
    }
}

 

struct MinimalLook {
    let base: WidgetLook
    let dark: Bool
    let tone: WMode
     
    let schemeDark: Bool
     
     
    let system: Bool

    init(entry: FawzEntry, scheme: ColorScheme, rendering: WidgetRenderingMode = .fullColor, showsBackground: Bool = true) {
        base = WidgetLook(entry: entry, scheme: scheme)
        tone = entry.choice.mode
        schemeDark = scheme == .dark
        system = rendering != .fullColor || !showsBackground
        switch entry.choice.mode {
        case .dark: dark = true
        case .light: dark = false
        case .auto: dark = scheme == .dark
        case .clear, .blur, .tint: dark = true  
        }
    }

    var settings: IslamSettings { base.settings }
    var arabic: Bool { base.arabic }
     
    var overWallpaper: Bool { tone == .clear || tone == .blur || tone == .tint }
    var shadow: Bool { overWallpaper && !system }
    private var accentRaw: Color {
        if let h = base.accentHex { return WidgetLook.customColor(h, light: !dark) }  
        return WidgetLook.accentColor(base.accentName, light: !dark)
    }
    var ink: Color {
        if system { return .white }
        if tone == .tint { return accentRaw.opacity(0.85) }
        return dark ? .white : .black
    }
    var ink2: Color {
        if system { return Color.white.opacity(0.7) }
        if tone == .tint { return accentRaw.opacity(0.7) }
        if overWallpaper { return Color.white.opacity(0.8) }
        return ink.opacity(dark ? 0.55 : 0.5)
    }
    var accent: Color { system ? .white : accentRaw }
    var place: String { settings.placeName ?? "" }

    @ViewBuilder var background: some View {
        if system {
            Color.clear
        } else {
            switch tone {
            case .clear:
                Color.clear
            case .blur:
                ZStack {
                    Rectangle().fill(.ultraThinMaterial)
                    Color.black.opacity(schemeDark ? 0.22 : 0.08)
                }
            case .tint:
                accentRaw.opacity(0.16)
            default:
                dark ? Color(hex: 0x1C1C1E) : Color.white
            }
        }
    }
}

 
struct MinimalRoot<Content: View>: View {
    let look: MinimalLook
    var url: URL?
    @ViewBuilder let content: () -> Content
    var body: some View {
        content()
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .modifier(TextZoom(k: look.base.textScale))  
            .environment(\.layoutDirection, look.base.direction)
            .environment(\.locale, look.base.locale)
            .foregroundStyle(look.ink)
            .shadow(color: .black.opacity(look.shadow ? 0.55 : 0), radius: look.shadow ? 1.5 : 0, x: 0, y: look.shadow ? 1 : 0)
            .widgetURL(url)
            .containerBackground(for: .widget) { look.background }
    }
}

 
struct MinimalTime: View {
    let date: Date
    let look: MinimalLook
    var size: CGFloat
    var weight: Font.Weight = .semibold
    var color: Color? = nil
    var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: 2) {
            Text(IslamText.shortTime(date, settings: look.settings))
                .font(.system(size: size, weight: weight, design: .rounded)).monospacedDigit()
            let ap = IslamText.meridiem(date, settings: look.settings)
            if !ap.isEmpty {
                Text(ap).font(.system(size: size * 0.6, weight: .semibold)).foregroundStyle(color ?? look.ink2)
            }
        }
        .foregroundStyle(color ?? look.ink)
        .lineLimit(1)
    }
}

private func isNext(_ slot: PrayerSlot, _ m: PrayerMoment) -> Bool {
    slot.prayer == m.next.prayer && Calendar.current.isDate(slot.time, inSameDayAs: m.next.time)
}

 
private func afterNext(_ m: PrayerMoment, _ s: IslamSettings) -> PrayerSlot? {
    PrayerSchedule.upcoming(from: m.next.time.addingTimeInterval(1), days: 2, settings: s).first
}

private func noTimes(_ arabic: Bool) -> some View {
    Text(FawzText.tr(arabic, "لا تتوفر مواقيت لهذا المكان اليوم", "No prayer times here today"))
        .font(.caption).multilineTextAlignment(.center)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
}

 

struct MinimalDayView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) private var scheme
    @Environment(\.widgetRenderingMode) private var rendering
    @Environment(\.showsWidgetContainerBackground) private var showsBackground
    let entry: FawzEntry

    var body: some View {
        let look = MinimalLook(entry: entry, scheme: scheme, rendering: rendering, showsBackground: showsBackground)
        MinimalRoot(look: look, url: FawzLink.prayer) {
            if let m = entry.moment {
                switch family {
                case .systemSmall: small(m, look)
                case .systemMedium: medium(m, look)
                default: large(m, look)
                }
            } else { noTimes(look.arabic) }
        }
    }

    private func row(_ slot: PrayerSlot, _ m: PrayerMoment, _ look: MinimalLook, size: CGFloat) -> some View {
        let on = isNext(slot, m)
        return HStack(alignment: .firstTextBaseline) {
            Text(IslamText.name(slot.prayer, arabic: look.arabic))
                .font(.system(size: size, weight: on ? .heavy : .semibold))
            Spacer(minLength: 4)
            MinimalTime(date: slot.time, look: look, size: size, weight: on ? .heavy : .semibold, color: on ? look.accent : nil)
        }
        .foregroundStyle(on ? look.accent : look.ink)
        .widgetAccentable(on)
        .lineLimit(1).minimumScaleFactor(0.7)
    }

    private func city(_ look: MinimalLook, size: CGFloat = 12) -> some View {
        Text(look.place).font(.system(size: size, weight: .bold)).foregroundStyle(look.accent).widgetAccentable().lineLimit(1)
    }

    private func small(_ m: PrayerMoment, _ look: MinimalLook) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            city(look)
            Spacer(minLength: 3)
            VStack(spacing: 0) {
                ForEach(look.base.slots(m.today)) { slot in  
                    row(slot, m, look, size: 13)
                    if slot.prayer != .isha { Spacer(minLength: 0) }
                }
            }
        }
    }

    private func medium(_ m: PrayerMoment, _ look: MinimalLook) -> some View {
        let slots = look.base.slots(m.today)  
        let first = Array(slots.prefix(3)), second = Array(slots.dropFirst(3))
        return VStack(alignment: .leading, spacing: 6) {
            HStack {
                city(look)
                Spacer()
                if look.base.shows("hijri") {
                    Text(WText.hijriParts(entry.date, look.base).day + " " + WText.hijriParts(entry.date, look.base).month)
                        .font(.system(size: 12, weight: .semibold)).foregroundStyle(look.ink2).lineLimit(1)
                }
            }
            HStack(alignment: .top, spacing: 26) {
                VStack(spacing: 0) {
                    ForEach(first) { slot in
                        row(slot, m, look, size: 15)
                        if slot.id != first.last?.id { Spacer(minLength: 0) }
                    }
                }
                VStack(spacing: 0) {
                    ForEach(second) { slot in
                        row(slot, m, look, size: 15)
                        if slot.prayer != .isha { Spacer(minLength: 0) }
                    }
                }
            }
        }
    }

    private func large(_ m: PrayerMoment, _ look: MinimalLook) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .firstTextBaseline) {
                city(look, size: 14)
                Spacer()
                Text(IslamText.weekday(entry.date, settings: look.settings) + (look.base.shows("hijri") ? " · " + WText.hijriParts(entry.date, look.base).day + " " + WText.hijriParts(entry.date, look.base).month : ""))
                    .font(.system(size: 12, weight: .semibold)).foregroundStyle(look.ink2).lineLimit(1)
            }
            Spacer(minLength: 8)
            ForEach(look.base.slots(m.today)) { slot in  
                row(slot, m, look, size: 19)
                Spacer(minLength: 0)
            }
            if look.base.shows("countdown") {
                HStack(spacing: 4) {
                    Text(IslamText.inLabel(m, arabic: look.arabic))  
                        .font(.system(size: 12, weight: .semibold)).foregroundStyle(look.ink2)
                    Countdown(from: entry.date, to: m.target, seconds: look.base.shows("seconds"), arabic: look.arabic)
                        .font(.system(size: 12, weight: .bold, design: .rounded)).foregroundStyle(look.accent).widgetAccentable()
                        .frame(maxWidth: 70, alignment: .leading)
                    Spacer(minLength: 0)
                }
            }
        }
    }
}

 

struct MinimalNextView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) private var scheme
    @Environment(\.widgetRenderingMode) private var rendering
    @Environment(\.showsWidgetContainerBackground) private var showsBackground
    let entry: FawzEntry

    var body: some View {
        let look = MinimalLook(entry: entry, scheme: scheme, rendering: rendering, showsBackground: showsBackground)
        MinimalRoot(look: look, url: FawzLink.prayer) {
            if let m = entry.moment {
                if family == .systemSmall { small(m, look) } else { medium(m, look) }
            } else { noTimes(look.arabic) }
        }
    }

    private func big(_ m: PrayerMoment, _ look: MinimalLook) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(IslamText.waitTitle(m, arabic: look.arabic))
                .font(.system(size: 38, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.5)
            MinimalTime(date: m.target, look: look, size: 32, weight: .bold, color: look.accent).widgetAccentable()
        }
    }

    private func small(_ m: PrayerMoment, _ look: MinimalLook) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(look.place).font(.system(size: 12, weight: .bold)).foregroundStyle(look.accent).widgetAccentable().lineLimit(1)
            Spacer(minLength: 2)
            big(m, look)
            if let after = afterNext(m, look.settings) {
                HStack(spacing: 4) {
                    Text((look.base.t("بعدها ", "Then ")) + IslamText.name(after.prayer, arabic: look.arabic))
                    Text(IslamText.shortTime(after.time, settings: look.settings)).monospacedDigit()
                }
                .font(.system(size: 12, weight: .semibold)).foregroundStyle(look.ink2).lineLimit(1).minimumScaleFactor(0.7)
                .padding(.top, 4)
            }
        }
    }

    private func medium(_ m: PrayerMoment, _ look: MinimalLook) -> some View {
        let later = PrayerSchedule.upcoming(from: m.next.time.addingTimeInterval(1), days: 2, settings: look.settings).prefix(2)
        return VStack(alignment: .leading, spacing: 0) {
            Text(look.place).font(.system(size: 12, weight: .bold)).foregroundStyle(look.accent).widgetAccentable().lineLimit(1)
            Spacer(minLength: 2)
            HStack(spacing: 18) {
                big(m, look).frame(maxWidth: .infinity, alignment: .leading)
                Rectangle().fill(look.ink2.opacity(0.4)).frame(width: 1).padding(.vertical, 6)
                VStack(spacing: 12) {
                    ForEach(Array(later)) { slot in
                        HStack(alignment: .firstTextBaseline) {
                            Text(IslamText.name(slot.prayer, arabic: look.arabic)).font(.system(size: 16, weight: .semibold))
                            Spacer(minLength: 4)
                            MinimalTime(date: slot.time, look: look, size: 16)
                        }
                    }
                }
                .frame(maxWidth: .infinity)
            }
            Spacer(minLength: 0)
        }
    }
}

 

struct MinimalDateView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) private var scheme
    @Environment(\.widgetRenderingMode) private var rendering
    @Environment(\.showsWidgetContainerBackground) private var showsBackground
    let entry: FawzEntry

    var body: some View {
        let look = MinimalLook(entry: entry, scheme: scheme, rendering: rendering, showsBackground: showsBackground)
        let h = WText.hijriParts(entry.date, look.base)
        MinimalRoot(look: look, url: FawzLink.calendar) {
            if family == .systemSmall {
                VStack(alignment: .leading, spacing: 0) {
                    Text(IslamText.weekday(entry.date, settings: look.settings)).font(.system(size: 13, weight: .bold)).foregroundStyle(look.accent).widgetAccentable()
                    Spacer(minLength: 0)
                    Text(h.day).font(.system(size: 52, weight: .heavy, design: .rounded)).lineLimit(1)
                    Text(h.month).font(.system(size: 18, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.6)
                    Text(h.year).font(.system(size: 12, weight: .semibold)).foregroundStyle(look.ink2)
                }
            } else {
                VStack(alignment: .leading, spacing: 0) {
                    HStack {
                        Text(IslamText.weekday(entry.date, settings: look.settings)).font(.system(size: 13, weight: .bold)).foregroundStyle(look.accent).widgetAccentable()
                        Spacer()
                        Text(IslamText.gregorian(entry.date, settings: look.settings)).font(.system(size: 12, weight: .semibold)).foregroundStyle(look.ink2)
                    }
                    Spacer(minLength: 0)
                    HStack(alignment: .firstTextBaseline, spacing: 10) {
                        Text(h.day).font(.system(size: 52, weight: .heavy, design: .rounded))
                        Text("\(h.month) \(h.year)").font(.system(size: 22, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.6)
                    }
                    if let o = Occasions.next(.auto, from: entry.date, settings: look.settings) {
                        HStack(spacing: 5) {
                            Text(o.name).foregroundStyle(look.accent).widgetAccentable()
                            Text(o.ramadanDay != nil ? Occasions.ramadanLine(o.ramadanDay!, settings: look.settings)
                                 : Occasions.until(o, from: entry.date, settings: look.settings)).foregroundStyle(look.ink2)
                        }
                        .font(.system(size: 12, weight: .bold)).lineLimit(1).minimumScaleFactor(0.7)
                        .padding(.top, 6)
                    }
                }
            }
        }
    }
}

 

struct OccasionView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) private var scheme
    @Environment(\.widgetRenderingMode) private var rendering
    @Environment(\.showsWidgetContainerBackground) private var showsBackground
    let entry: FawzEntry

    var body: some View {
        let look = MinimalLook(entry: entry, scheme: scheme, rendering: rendering, showsBackground: showsBackground)
        let s = look.settings
        let info = Occasions.next(entry.choice.occasion, from: entry.date, settings: s)
        switch family {
        case .accessoryInline:
            Group {
                if let o = info { Text("\(o.name) · \(line(o, s))") } else { Text("—") }
            }
            .environment(\.locale, look.base.locale)
            .containerBackground(for: .widget) { Color.clear }
            .widgetURL(FawzLink.calendar)
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 1) {
                if let o = info {
                    Text(o.name).font(.headline).widgetAccentable().lineLimit(1)
                    if let rd = o.ramadanDay {
                        Text(Occasions.ramadanLine(rd, settings: s)).font(.system(size: 14, weight: .semibold))
                        Text((s.t("العيد ", "Eid ")) + Occasions.until(o, from: entry.date, settings: s))
                            .font(.system(size: 13)).foregroundStyle(.secondary)
                    } else {
                        Text(Occasions.shortDate(o.date, settings: s)).font(.system(size: 13)).foregroundStyle(.secondary)
                        Text(Occasions.until(o, from: entry.date, settings: s)).font(.system(size: 14, weight: .semibold))
                    }
                }
            }
            .lineLimit(1).minimumScaleFactor(0.7)
            .frame(maxWidth: .infinity, alignment: .leading)
            .environment(\.layoutDirection, look.base.direction)
            .environment(\.locale, look.base.locale)
            .containerBackground(for: .widget) { Color.clear }
            .widgetURL(FawzLink.calendar)
        default:
            MinimalRoot(look: look, url: FawzLink.calendar) {
                if let o = info {
                    VStack(alignment: .leading, spacing: 0) {
                        Text(o.name).font(.system(size: 13, weight: .bold)).foregroundStyle(look.accent).widgetAccentable().lineLimit(1).minimumScaleFactor(0.7)
                        Spacer(minLength: 0)
                        if let rd = o.ramadanDay {
                            Text(Occasions.num(rd, s)).font(.system(size: 50, weight: .heavy, design: .rounded))
                            Text(s.t("من رمضان", "of Ramadan")).font(.system(size: 14, weight: .bold)).foregroundStyle(look.ink2)
                            Text((s.t("العيد ", "Eid ")) + Occasions.until(o, from: entry.date, settings: s))
                                .font(.system(size: 12, weight: .semibold)).foregroundStyle(look.ink2).padding(.top, 4)
                        } else if o.days <= 1 {
                            Text(Occasions.until(o, from: entry.date, settings: s)).font(.system(size: 34, weight: .heavy))
                            Text(Occasions.shortDate(o.date, settings: s)).font(.system(size: 12, weight: .semibold)).foregroundStyle(look.ink2)
                        } else {
                            HStack(alignment: .firstTextBaseline, spacing: 5) {
                                Text(Occasions.num(o.days, s)).font(.system(size: 50, weight: .heavy, design: .rounded)).lineLimit(1).minimumScaleFactor(0.6)
                                Text(dayUnit(o.days, s)).font(.system(size: 14, weight: .bold)).foregroundStyle(look.ink2)
                            }
                            Text(Occasions.until(o, from: entry.date, settings: s)).font(.system(size: 13, weight: .bold))
                                .lineLimit(1).minimumScaleFactor(0.6).padding(.top, 2)
                            Text(Occasions.shortDate(o.date, settings: s) + " · " + IslamText.weekday(o.date, settings: s))
                                .font(.system(size: 11, weight: .semibold)).foregroundStyle(look.ink2).lineLimit(1).minimumScaleFactor(0.7)
                        }
                    }
                } else { Text("—") }
            }
        }
    }

    private func line(_ o: OccasionInfo, _ s: IslamSettings) -> String {
        if let rd = o.ramadanDay { return Occasions.ramadanLine(rd, settings: s) }
        return Occasions.until(o, from: entry.date, settings: s)
    }

    private func dayUnit(_ n: Int, _ s: IslamSettings) -> String {
        guard s.isArabic else { return n == 1 ? s.t("يوم", "day") : s.t("أيام", "days") }
        return n >= 3 && n <= 10 ? "أيام" : "يومًا"
    }
}

 

struct LockMinimalView: View {
    @Environment(\.widgetFamily) private var family
    let entry: FawzEntry

    var body: some View {
        let look = MinimalLook(entry: entry, scheme: .dark)
        let s = look.settings
        Group {
            if let m = entry.moment {
                let name = IslamText.waitTitle(m, arabic: s.isArabic)
                switch family {
                case .accessoryInline:
                    Text("\(name) \(IslamText.time(m.target, settings: s))")
                case .accessoryCircular:
                    ProgressView(timerInterval: m.previous.time...m.next.time, countsDown: false) {
                        Text(name)
                    } currentValueLabel: {
                        VStack(spacing: 0) {
                            Text(shortName(m.next.prayer, s.isArabic)).font(.system(size: 11, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.6)
                            Text(IslamText.shortTime(m.next.time, settings: s))
                                .font(.system(size: 12, weight: .semibold, design: .rounded)).minimumScaleFactor(0.6)
                        }
                    }
                    .progressViewStyle(.circular)
                    .widgetAccentable()
                default:
                    VStack(alignment: .leading, spacing: 0) {
                        HStack(alignment: .firstTextBaseline, spacing: 8) {
                            Text(name).font(.system(size: 22, weight: .heavy))
                            Text(IslamText.shortTime(m.target, settings: s)).font(.system(size: 22, weight: .bold, design: .rounded)).monospacedDigit()
                        }
                        .lineLimit(1).minimumScaleFactor(0.6)
                        .widgetAccentable()
                        if let after = afterNext(m, s) {
                            Text("\(IslamText.name(after.prayer, arabic: s.isArabic)) \(IslamText.shortTime(after.time, settings: s))")
                                .font(.system(size: 14, weight: .semibold)).foregroundStyle(.secondary).lineLimit(1)
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
            } else {
                Image(systemName: "location.slash")
            }
        }
        .environment(\.layoutDirection, look.base.direction)
        .environment(\.locale, look.base.locale)
        .containerBackground(for: .widget) { Color.clear }
        .widgetURL(FawzLink.prayer)
    }

     
    private func shortName(_ p: Prayer, _ arabic: Bool) -> String {
        let n = IslamText.name(p, arabic: arabic)
        return arabic && n.hasPrefix("ال") ? String(n.dropFirst(2)) : n
    }
}
