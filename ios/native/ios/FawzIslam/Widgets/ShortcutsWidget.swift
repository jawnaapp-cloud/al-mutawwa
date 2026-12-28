import AppIntents
import SwiftUI
import WidgetKit

 
 
 
 
 

enum WTool: String, AppEnum {
    case none, quran, adhkar, tasbih, qibla, prayer, wird, reminders, calendar, alarm, mosques, hadith, hadithday,
         morning, evening, sleep, today, hifz, tasmee, zakat, hajj, glass

    static var typeDisplayRepresentation: TypeDisplayRepresentation = "الأداة · Tool"
    static var caseDisplayRepresentations: [WTool: DisplayRepresentation] = [
        .none: DisplayRepresentation(title: "— بدون · None"),
        .quran: DisplayRepresentation(title: "القرآن · Quran", image: .init(systemName: "book.fill")),
        .adhkar: DisplayRepresentation(title: "الأذكار · Adhkar", image: .init(systemName: "moon.stars.fill")),
        .tasbih: DisplayRepresentation(title: "السبحة · Tasbih", image: .init(systemName: "circle.dotted")),
        .qibla: DisplayRepresentation(title: "القبلة · Qibla", image: .init(systemName: "location.north.circle.fill")),
        .prayer: DisplayRepresentation(title: "مواقيت الصلاة · Prayer times", image: .init(systemName: "sun.horizon.fill")),
        .wird: DisplayRepresentation(title: "وردي اليومي · My daily wird", image: .init(systemName: "checklist")),
        .reminders: DisplayRepresentation(title: "التذكيرات · Reminders", image: .init(systemName: "bell.fill")),
        .calendar: DisplayRepresentation(title: "التقويم الهجري · Hijri calendar", image: .init(systemName: "calendar")),
        .alarm: DisplayRepresentation(title: "المنبّه · Alarm", image: .init(systemName: "alarm.fill")),
        .mosques: DisplayRepresentation(title: "المساجد القريبة · Nearby mosques", image: .init(systemName: "mappin.and.ellipse")),
        .hadith: DisplayRepresentation(title: "الحديث · Hadith", image: .init(systemName: "text.book.closed.fill")),
        .hadithday: DisplayRepresentation(title: "حديث اليوم · Hadith of the day", image: .init(systemName: "quote.bubble.fill")),
        .morning: DisplayRepresentation(title: "أذكار الصباح · Morning adhkar", image: .init(systemName: "sun.max.fill")),
        .evening: DisplayRepresentation(title: "أذكار المساء · Evening adhkar", image: .init(systemName: "moon.fill")),
        .sleep: DisplayRepresentation(title: "أذكار النوم · Sleep adhkar", image: .init(systemName: "moon.zzz.fill")),
        .today: DisplayRepresentation(title: "يومي · My day", image: .init(systemName: "flame.fill")),
        .hifz: DisplayRepresentation(title: "مساعد الحفظ · Hifz helper", image: .init(systemName: "graduationcap.fill")),
        .tasmee: DisplayRepresentation(title: "التسميع · Recitation check", image: .init(systemName: "mic.fill")),
        .zakat: DisplayRepresentation(title: "الزكاة · Zakat", image: .init(systemName: "banknote.fill")),
        .glass: DisplayRepresentation(title: "إضافة كوب ماء · Add a glass", image:.init(systemName:"drop.fill")),
        .hajj: DisplayRepresentation(title: "الحج والعمرة · Hajj & Umrah", image: .init(systemName: "cube.fill"))]
}

 
struct ToolInfo {
    let ar: String
    let en: String
    let symbol: String
    let color: UInt32
    let link: String

    static func of(_ t: WTool) -> ToolInfo {
        switch t {
        case .glass: return ToolInfo(ar:"إضافة كوب ماء",en:"Add a glass",symbol:"drop.fill",color:0x007AFF,link:"water")
        case .none, .quran: return ToolInfo(ar: "القرآن", en: "Quran", symbol: "book.fill", color: 0x1E8E6E, link: "quran/last")
        case .adhkar: return ToolInfo(ar: "الأذكار", en: "Adhkar", symbol: "moon.stars.fill", color: 0x0E9F6E, link: "adhkar/auto")
        case .tasbih: return ToolInfo(ar: "السبحة", en: "Tasbih", symbol: "circle.dotted", color: 0x34A853, link: "tasbih")
        case .qibla: return ToolInfo(ar: "القبلة", en: "Qibla", symbol: "location.north.circle.fill", color: 0xC9962C, link: "qibla")
        case .prayer: return ToolInfo(ar: "مواقيت الصلاة", en: "Prayer times", symbol: "sun.horizon.fill", color: 0x34A853, link: "prayer")
        case .wird: return ToolInfo(ar: "وردي اليومي", en: "My daily wird", symbol: "checklist", color: 0x5E5CE6, link: "wird")
        case .reminders: return ToolInfo(ar: "التذكيرات", en: "Reminders", symbol: "bell.fill", color: 0xF04438, link: "reminders")
        case .calendar: return ToolInfo(ar: "التقويم الهجري", en: "Hijri calendar", symbol: "calendar", color: 0x14A3B8, link: "calendar")
        case .alarm: return ToolInfo(ar: "المنبّه", en: "Alarm", symbol: "alarm.fill", color: 0xF2850D, link: "alarm")
        case .mosques: return ToolInfo(ar: "المساجد القريبة", en: "Nearby mosques", symbol: "mappin.and.ellipse", color: 0x2F7CF6, link: "mosques")
        case .hadith: return ToolInfo(ar: "الحديث", en: "Hadith", symbol: "text.book.closed.fill", color: 0xA05BD5, link: "hadith")
        case .hadithday: return ToolInfo(ar: "حديث اليوم", en: "Hadith of the day", symbol: "quote.bubble.fill", color: 0xE6A700, link: "hadith/today")
        case .morning: return ToolInfo(ar: "أذكار الصباح", en: "Morning adhkar", symbol: "sun.max.fill", color: 0xF2850D, link: "adhkar/morning")
        case .evening: return ToolInfo(ar: "أذكار المساء", en: "Evening adhkar", symbol: "moon.fill", color: 0x5E5CE6, link: "adhkar/evening")
        case .sleep: return ToolInfo(ar: "أذكار النوم", en: "Sleep adhkar", symbol: "moon.zzz.fill", color: 0xA05BD5, link: "adhkar/sleep")
        case .today: return ToolInfo(ar: "يومي", en: "My day", symbol: "flame.fill", color: 0xE8467C, link: "today")
        case .hifz: return ToolInfo(ar: "مساعد الحفظ", en: "Hifz helper", symbol: "graduationcap.fill", color: 0x0E9F6E, link: "hifz")
        case .tasmee: return ToolInfo(ar: "التسميع", en: "Recitation check", symbol: "mic.fill", color: 0xF2850D, link: "tasmee")
        case .zakat: return ToolInfo(ar: "الزكاة", en: "Zakat", symbol: "banknote.fill", color: 0xC9962C, link: "zakat")
        case .hajj: return ToolInfo(ar: "الحج والعمرة", en: "Hajj & Umrah", symbol: "cube.fill", color: 0xA2794B, link: "hajj")
        }
    }

    var url: URL? { FawzLink.url(link) }
    var linkString: String { "\(FawzIslamShared.urlScheme)://\(link)" }
}

enum WToolSmall: String, AppEnum {
    case four, one
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "الحجم الصغير · Small size"
    static var caseDisplayRepresentations: [WToolSmall: DisplayRepresentation] = [
        .four: "٤ أيقونات · 4 icons", .one: "أداة واحدة (الأولى) · One tool (the first)"]
}

enum WToolMode: String, AppEnum {
    case auto, dark, light
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "المظهر · Appearance"
    static var caseDisplayRepresentations: [WToolMode: DisplayRepresentation] = [
        .auto: "حسب النظام · Automatic", .dark: "داكن · Dark", .light: "فاتح · Light"]
}

struct ShortcutsIntent: WidgetConfigurationIntent {
    static var title: LocalizedStringResource = "اختصاراتي · My shortcuts"
    static var description = IntentDescription("الصغيرة ١ أو ٤، المتوسطة أول ٤، الكبيرة ٨ · Small 1 or 4, medium the first 4, large all 8.")

    @Parameter(title: "الأداة ١ · Tool 1", default: .quran) var t1: WTool
    @Parameter(title: "الأداة ٢ · Tool 2", default: .adhkar) var t2: WTool
    @Parameter(title: "الأداة ٣ · Tool 3", default: .tasbih) var t3: WTool
    @Parameter(title: "الأداة ٤ · Tool 4", default: .qibla) var t4: WTool
    @Parameter(title: "الأداة ٥ (الكبيرة) · Tool 5 (large)", default: .prayer) var t5: WTool
    @Parameter(title: "الأداة ٦ (الكبيرة) · Tool 6 (large)", default: .wird) var t6: WTool
    @Parameter(title: "الأداة ٧ (الكبيرة) · Tool 7 (large)", default: .reminders) var t7: WTool
    @Parameter(title: "الأداة ٨ (الكبيرة) · Tool 8 (large)", default: .calendar) var t8: WTool
    @Parameter(title: "الحجم الصغير · Small size", default: .four) var small: WToolSmall
    @Parameter(title: "المظهر · Appearance", default: .auto) var mode: WToolMode
    @Parameter(title: "اللغة · Language", default: .app) var language: WLanguage

    init() {}
}

struct ToolsEntry: TimelineEntry {
    let date: Date
     
    let slots: [WTool]
    let small: WToolSmall
    let mode: WToolMode
    let arabic: Bool
     
    var forcedEnglish = false

    init(date: Date, intent: ShortcutsIntent?) {
        self.date = date
        let i = intent
        slots = i.map { [$0.t1, $0.t2, $0.t3, $0.t4, $0.t5, $0.t6, $0.t7, $0.t8] }
            ?? [.quran, .adhkar, .tasbih, .qibla, .prayer, .wird, .reminders, .calendar]
        small = i?.small ?? .four
        mode = i?.mode ?? .auto
        switch i?.language ?? .app {
        case .ar: arabic = true
        case .en: arabic = false; forcedEnglish = true
        case .app: arabic = IslamSettingsStore.load().isArabic
        }
    }

     
    var first: WTool { slots.first(where: { $0 != WTool.none }) ?? .quran }
}

struct ToolsProvider: AppIntentTimelineProvider {
    func placeholder(in context: Context) -> ToolsEntry { ToolsEntry(date: Date(), intent: nil) }

    func snapshot(for configuration: ShortcutsIntent, in context: Context) async -> ToolsEntry {
        ToolsEntry(date: Date(), intent: configuration)
    }

     
    func timeline(for configuration: ShortcutsIntent, in context: Context) async -> Timeline<ToolsEntry> {
        Timeline(entries: [ToolsEntry(date: Date(), intent: configuration)], policy: .never)
    }
}

struct ShortcutsWidget: Widget {
    let kind = "FawzShortcuts"
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: kind, intent: ShortcutsIntent.self, provider: ToolsProvider()) { entry in
            ToolsWidgetView(entry: entry)
        }
        .configurationDisplayName("اختصاراتي · My shortcuts")
        .description("أدواتك اليومية بضغطة: القرآن والأذكار والسبحة والقبلة… · Your daily tools in one tap.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
        .contentMarginsDisabled()
    }
}

 

 
struct ToolIcon: View {
    let info: ToolInfo
    let size: CGFloat

    var body: some View {
        RoundedRectangle(cornerRadius: size * 0.26, style: .continuous)
            .fill(Color(hex: info.color))
            .frame(width: size, height: size)
            .overlay(
                Image(systemName: info.symbol)
                    .font(.system(size: size * 0.46, weight: .semibold))
                    .foregroundStyle(.white)
            )
            .widgetAccentable()
    }
}

struct ToolsWidgetView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) private var scheme
    let entry: ToolsEntry

    private var dark: Bool {
        switch entry.mode {
        case .dark: return true
        case .light: return false
        case .auto: return scheme == .dark
        }
    }

    private var ink: Color { dark ? Color(hex: 0xF2F2F7) : Color(hex: 0x1C1C1E) }
    private var tile: Color { dark ? Color(hex: 0x2C2C2E) : Color(hex: 0xF2F2F7) }
    private var surface: Color { dark ? Color(hex: 0x1C1C1E) : Color.white }

    var body: some View {
        content
            .environment(\.layoutDirection, entry.arabic || (!entry.forcedEnglish && IslamSettingsStore.load().isRTL) ? .rightToLeft : .leftToRight)
            .containerBackground(for: .widget) { surface }
    }

    private func name(_ t: WTool) -> String {
        let i = ToolInfo.of(t)
        return entry.forcedEnglish ? i.en : FawzText.tr(entry.arabic, i.ar, i.en)
    }

    @ViewBuilder private var content: some View {
        switch family {
        case .systemSmall:
            if entry.small == .one && entry.first == .glass { glassButton } else if entry.small == .one { one } else { four }
        case .systemLarge:
            cards(count: 8)
        default:
            cards(count: 4)
        }
    }

     
    private var one: some View {
        let t = entry.first, info = ToolInfo.of(t)
        return VStack(spacing: 10) {
            ToolIcon(info: info, size: 64)
            Text(name(t))
                .font(.system(size: 15, weight: .bold))
                .foregroundStyle(ink)
                .lineLimit(2)
                .multilineTextAlignment(.center)
                .minimumScaleFactor(0.8)
        }
        .padding(12)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .widgetURL(info.url)
    }

     
    private var four: some View {
        let s = Array(entry.slots.prefix(4))
        return VStack(spacing: 10) {
            HStack(spacing: 10) { iconButton(s[0]); iconButton(s[1]) }
            HStack(spacing: 10) { iconButton(s[2]); iconButton(s[3]) }
        }
        .padding(14)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .widgetURL(ToolInfo.of(entry.first).url)
    }

    @ViewBuilder private var glassButton: some View {
        #if compiler(>=6.0)
        Button(intent:FawzAddGlassIntent()) {
            VStack(spacing:4) {
                ToolIcon(info:ToolInfo.of(.glass),size:32)
                Text(name(.glass)).font(.caption).lineLimit(2)
            }.frame(maxWidth:.infinity,maxHeight:.infinity).contentShape(Rectangle())
        }.buttonStyle(.plain).accessibilityLabel(name(.glass))
        #else
        Text(name(.glass))
        #endif
    }

    @ViewBuilder private func iconButton(_ t: WTool) -> some View {
        if t == .glass { glassButton } else if t == WTool.none {
            Color.clear.frame(maxWidth: .infinity, maxHeight: .infinity)
        } else {
            let info = ToolInfo.of(t)
            Button(intent: OpenToolIntent(link: info.linkString)) {
                ToolIcon(info: info, size: 58)
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel(name(t))
        }
    }

     
    private func cards(count: Int) -> some View {
        let s = Array(entry.slots.prefix(count))
        let rows = count / 2
        return VStack(spacing: 8) {
            ForEach(0..<rows, id: \.self) { r in
                HStack(spacing: 8) {
                    card(s[r * 2])
                    card(s[r * 2 + 1])
                }
            }
        }
        .padding(10)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    @ViewBuilder private func card(_ t: WTool) -> some View {
        if t == .glass { glassButton } else if t == WTool.none {
            Color.clear.frame(maxWidth: .infinity, maxHeight: .infinity)
        } else {
            let info = ToolInfo.of(t)
            Link(destination: info.url ?? URL(string: "fawz://prayer")!) {
                HStack(spacing: 8) {
                    ToolIcon(info: info, size: family == .systemLarge ? 36 : 32)
                    Text(name(t))
                        .font(.system(size: 14, weight: .bold))
                        .foregroundStyle(ink)
                        .lineLimit(2)
                        .minimumScaleFactor(0.75)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
                .padding(.horizontal, 9)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .background(RoundedRectangle(cornerRadius: 16, style: .continuous).fill(tile))
            }
            .accessibilityLabel(name(t))
        }
    }
}
