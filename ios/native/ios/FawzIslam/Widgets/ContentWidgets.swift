import SwiftUI
import WidgetKit

 

struct DateWidget: Widget {
    let kind = "FawzDate"
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: kind, intent: StyleIntent.self, provider: FawzProvider<StyleIntent>(schedule: .prayer)) { entry in
            DateWidgetView(entry: entry.kind("date"))  
        }
        .configurationDisplayName("التاريخ الهجري · Hijri date")
        .description("التاريخ الهجري والميلادي · Hijri and Gregorian date.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryInline, .accessoryRectangular, .accessoryCircular])
    }
}

struct AyahWidget: Widget {
    let kind = "FawzDailyAyah"
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: kind, intent: StyleIntent.self, provider: FawzProvider<StyleIntent>(schedule: .daily)) { entry in
            AyahWidgetView(entry: entry.kind("ayah"))  
        }
        .configurationDisplayName("آية اليوم · Verse of the day")
        .description("نفس آية اليوم في التطبيق · The same verse as the app's Today page.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}

struct HadithWidget: Widget {
    let kind = "FawzDailyHadith"
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: kind, intent: StyleIntent.self, provider: FawzProvider<StyleIntent>(schedule: .daily)) { entry in
            HadithWidgetView(entry: entry.kind("hadith"))  
        }
        .configurationDisplayName("حديث اليوم · Hadith of the day")
        .description("حديث صحيح من مجموعة المطوع كل يوم · A sahih hadith from the Al Mutawwa collection every day.")
        .supportedFamilies([.systemMedium, .systemLarge])
    }
}

struct DhikrWidget: Widget {
    let kind = "FawzDhikr"
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: kind, intent: DhikrIntent.self, provider: FawzProvider<DhikrIntent>(schedule: .halfHour)) { entry in
            DhikrWidgetView(entry: entry.kind("dhikr"))  
        }
        .configurationDisplayName("ذكر الوقت · Dhikr of the moment")
        .description("أذكار الصباح من ٣ فجرًا إلى ٣ عصرًا ثم أذكار المساء · Morning adhkar 3 am to 3 pm, then evening.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}

 

struct DateWidgetView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) private var scheme
    let entry: FawzEntry

    var body: some View {
        let look = WidgetLook(entry: entry, scheme: scheme)
        let h = WText.hijriParts(entry.date, look)
        switch family {
        case .accessoryInline:
            Text("\(h.day) \(h.month) \(h.year)")
                .environment(\.locale, look.locale)
                .containerBackground(for: .widget) { Color.clear }
                .widgetURL(FawzLink.calendar)
        case .accessoryCircular:
            VStack(spacing: -2) {
                Text(h.day).font(.system(size: 22, weight: .bold, design: .rounded))
                Text(h.month).font(.system(size: 9, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.5)
            }
            .widgetAccentable()
            .containerBackground(for: .widget) { AccessoryWidgetBackground() }
            .widgetURL(FawzLink.calendar)
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 1) {
                Text(IslamText.weekday(entry.date, settings: look.settings)).font(.headline).widgetAccentable()
                Text("\(h.day) \(h.month) \(h.year)").font(.system(size: 14, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.7)
                Text(IslamText.gregorian(entry.date, settings: look.settings)).font(.system(size: 12)).foregroundStyle(.secondary).lineLimit(1)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .environment(\.layoutDirection, look.direction)
            .containerBackground(for: .widget) { Color.clear }
            .widgetURL(FawzLink.calendar)
        case .systemSmall:
            StyledWidget(look: look, url: FawzLink.calendar) {
                VStack(alignment: .leading, spacing: 0) {
                    Text(IslamText.weekday(entry.date, settings: look.settings))
                        .font(.system(size: 14, weight: .bold)).foregroundStyle(look.accent)
                    Spacer(minLength: 0)
                    Text(h.day).font(.system(size: 48, weight: .heavy, design: .rounded)).lineLimit(1)
                    Text(h.month).font(.system(size: 17, weight: .bold)).lineLimit(1).minimumScaleFactor(0.6)
                    Text(h.year).font(.system(size: 12, weight: .semibold)).foregroundStyle(look.secondary)
                    Rectangle().fill(look.faint).frame(height: 1).padding(.vertical, 4)
                    Text(IslamText.gregorian(entry.date, settings: look.settings))
                        .font(.system(size: 11, weight: .semibold)).foregroundStyle(look.secondary).lineLimit(1).minimumScaleFactor(0.7)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
            }
        default:
            StyledWidget(look: look, url: FawzLink.calendar) {
                VStack(spacing: 8) {
                    HStack(alignment: .top, spacing: 12) {
                        VStack(alignment: .leading, spacing: 0) {
                            Text(look.t("هجري", "Hijri")).font(.system(size: 11, weight: .bold)).foregroundStyle(look.accent)
                            Text(h.day).font(.system(size: 40, weight: .heavy, design: .rounded))
                            Text(h.month).font(.system(size: 16, weight: .bold)).lineLimit(1).minimumScaleFactor(0.6)
                            Text(h.year).font(.system(size: 12, weight: .semibold)).foregroundStyle(look.secondary)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        Rectangle().fill(look.faint).frame(width: 1)
                        VStack(alignment: .leading, spacing: 0) {
                            Text(look.t("ميلادي", "Gregorian")).font(.system(size: 11, weight: .bold)).foregroundStyle(look.accent)
                            Text(IslamText.weekday(entry.date, settings: look.settings)).font(.system(size: 18, weight: .heavy))
                            Text(IslamText.gregorian(entry.date, settings: look.settings))
                                .font(.system(size: 14, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.6)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                    }
                    if let m = entry.moment {
                        HStack(spacing: 4) {
                            Image(systemName: IslamText.symbol(m.next.prayer)).foregroundStyle(look.accent)
                            Text(IslamText.name(m.next.prayer, arabic: look.arabic)).font(.system(size: 12, weight: .bold))
                            Text(IslamText.time(m.next.time, settings: look.settings)).font(.system(size: 12, weight: .semibold))
                                .foregroundStyle(look.secondary)
                            Spacer(minLength: 0)
                        }
                        .font(.system(size: 12))
                    }
                }
            }
        }
    }
}

 

 
struct ArabicBlock: View {
    let text: String
    let size: CGFloat
    let look: WidgetLook
    var body: some View {
        Text(text)
            .font(.system(size: size, weight: .medium))
            .lineSpacing(size * 0.28)
            .multilineTextAlignment(.leading)
            .minimumScaleFactor(0.5)
            .frame(maxWidth: .infinity, alignment: .leading)
            .environment(\.layoutDirection, .rightToLeft)
            .foregroundStyle(look.primary)
    }
}

 

struct AyahWidgetView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) private var scheme
    let entry: FawzEntry

    var body: some View {
        let look = WidgetLook(entry: entry, scheme: scheme)
        let ayah = DailyContent.shared?.ayah(for: entry.date, timeZone: .current)
        StyledWidget(look: look, url: ayah?.url ?? FawzLink.today) {
            if let ayah {
                VStack(alignment: .leading, spacing: 6) {
                    WidgetHeader(look: look, title: look.t("آية اليوم", "Verse of the day"), symbol: "book.closed.fill")
                    ArabicBlock(text: ayah.ar, size: family == .systemSmall ? 14 : family == .systemMedium ? 16 : 20, look: look)
                    if let en = ayah.en, !look.arabic, family == .systemLarge {
                        Text(en).font(.system(size: 12)).foregroundStyle(look.secondary).minimumScaleFactor(0.6)
                            .frame(maxWidth: .infinity, alignment: .leading)
                    }
                    Spacer(minLength: 0)
                    Text(reference(ayah, look))
                        .font(.system(size: 11, weight: .bold)).foregroundStyle(look.accent).lineLimit(1)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
            } else {
                Text("—")
            }
        }
    }

    private func reference(_ a: DailyAyah, _ look: WidgetLook) -> String {
        let to = a.to ?? a.a
        let ayat = to > a.a ? "\(WText.num(a.a, look))–\(WText.num(to, look))" : WText.num(a.a, look)
        if look.arabic { return "سورة \(a.surahAr) · \(ayat)" }
        return "\(a.surahEn.isEmpty ? a.surahAr : a.surahEn) \(WText.num(a.s, look)):\(ayat)"
    }
}

 

struct HadithWidgetView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) private var scheme
    let entry: FawzEntry

    var body: some View {
        let look = WidgetLook(entry: entry, scheme: scheme)
        let h = DailyContent.shared?.hadith(for: entry.date, timeZone: .current)
        StyledWidget(look: look, url: h?.url ?? FawzLink.today) {
            if let h {
                VStack(alignment: .leading, spacing: 6) {
                    WidgetHeader(look: look, title: look.t("حديث اليوم", "Hadith of the day"), symbol: "text.book.closed.fill")
                    if let en = h.en, !look.arabic {
                        Text(en).font(.system(size: family == .systemLarge ? 15 : 13, weight: .medium)).minimumScaleFactor(0.5)
                            .frame(maxWidth: .infinity, alignment: .leading)
                        if family == .systemLarge { ArabicBlock(text: h.ar, size: 14, look: look).opacity(0.85) }
                    } else {
                        ArabicBlock(text: h.ar, size: family == .systemLarge ? 18 : 15, look: look)
                    }
                    Spacer(minLength: 0)
                    Text(look.arabic ? "حديث رقم \(WText.num(h.n, look)) · \(h.grade)" : look.t("حديث رقم %1$@", "Hadith %1$@", WText.num(h.n, look)) + " · " + look.t(h.grade, h.gradeEn))
                        .font(.system(size: 11, weight: .bold)).foregroundStyle(look.accent).lineLimit(1)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
            } else {
                Text("—")
            }
        }
    }
}

 

enum DhikrPick {
     
    static func setKey(_ set: WDhikrSet, at date: Date) -> String {
        switch set {
        case .morning: return "m"
        case .evening: return "e"
        case .sleep: return "sleep"
        case .prayer: return "prayer"
        case .auto:
            let h = Calendar.current.component(.hour, from: date)
            return h >= 3 && h < 15 ? "m" : "e"
        }
    }

    static func title(_ key: String, arabic: Bool) -> String {
        switch key {
        case "m": return FawzText.tr(arabic, "أذكار الصباح", "Morning adhkar")
        case "e": return FawzText.tr(arabic, "أذكار المساء", "Evening adhkar")
        case "sleep": return FawzText.tr(arabic, "أذكار النوم", "Before sleep")
        default: return FawzText.tr(arabic, "بعد الصلاة", "After prayer")
        }
    }

    static func symbol(_ key: String) -> String {
        switch key {
        case "m": return "sun.max.fill"
        case "e": return "moon.stars.fill"
        case "sleep": return "bed.double.fill"
        default: return "hands.sparkles.fill"
        }
    }

     
    struct Picked {
        let item: DhikrItem
        let index: Int
        let count: Int
    }

    static func item(_ key: String, at date: Date, step: Int) -> Picked? {
        let list = DailyContent.shared?.dhikrSet(key) ?? []
        guard !list.isEmpty else { return nil }
        let c = Calendar.current.dateComponents([.hour, .minute], from: date)
        let slot = ((c.hour ?? 0) * 60 + (c.minute ?? 0)) / 30
        let i = ((slot + step) % list.count + list.count) % list.count
        return Picked(item: list[i], index: i, count: list.count)
    }
}

struct DhikrWidgetView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) private var scheme
    let entry: FawzEntry

    var body: some View {
        let look = WidgetLook(entry: entry, scheme: scheme)
        let key = DhikrPick.setKey(entry.dhikrSet, at: entry.date)
        let pick = DhikrPick.item(key, at: entry.date, step: entry.dhikrStep)
        StyledWidget(look: look, url: FawzLink.url("widgets/dhikr?full=1" + (pick.map { "&ci=\($0.item.ci)&zi=\($0.item.zi)" } ?? ""))) {
            if let pick {
                let item = pick.item
                VStack(alignment: .leading, spacing: 6) {
                    HStack {
                        WidgetHeader(look: look, title: DhikrPick.title(key, arabic: look.arabic), symbol: DhikrPick.symbol(key))
                        if family != .systemSmall {
                            Text("\(WText.num(pick.index + 1, look))/\(WText.num(pick.count, look))")
                                .font(.system(size: 10, weight: .semibold)).foregroundStyle(look.secondary)
                        }
                    }
                     
                    let source = !look.arabic ? (item.en ?? item.t) : item.t
                    ExtraReadable(text: WidgetExtraContract.dhikrDisplay(source, marks: WidgetExtraStore.load().marks(for: "dhikr")), look: look, large: family == .systemLarge)
                    Spacer(minLength: 0)
                     
                     
                    HStack(spacing: 8) {
                        if family != .systemSmall {
                            Button(intent: DhikrNextIntent()) {
                                Label(look.t("التالي", "Next"), systemImage: look.arabic ? "chevron.left" : "chevron.right")
                                    .font(.system(size: 12, weight: .bold))
                                    .padding(.horizontal, 10).padding(.vertical, 5)
                                    .background(Capsule().fill(look.accent.opacity(0.2)))
                            }
                            .buttonStyle(.plain)
                            .foregroundStyle(look.accent)
                        }
                        if item.n > 1 {
                            Text(look.t("يكرر %1$@ مرات", "%1$@ times", "\(WText.num(item.n, look))"))
                                .font(.system(size: 11, weight: .bold)).foregroundStyle(look.accent)
                        }
                        Spacer(minLength: 0)
                    }
                }
            } else {
                Text("—")
            }
        }
    }
}
