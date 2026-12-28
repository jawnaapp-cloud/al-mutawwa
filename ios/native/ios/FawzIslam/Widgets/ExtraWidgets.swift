import SwiftUI
import WidgetKit
#if os(iOS) && canImport(ActivityKit)
import ActivityKit
#endif

 
struct ExtraWidgetsBundle: WidgetBundle {
    var body: some Widget { PrayerCalendarExtraWidget(); MonthCalendarExtraWidget(); RoutineExtraWidget(); WuduExtraWidget(); PersonalExtraWidget(); NamesExtraWidget() }
}
struct MoreExtraWidgetsBundle: WidgetBundle {
    var body: some Widget { RamadanExtraWidget(); FastExtraWidget(); ReadingGoalExtraWidget(); HifzExtraWidget(); ClockExtraWidget()
        #if os(iOS) && canImport(ActivityKit)
        FawzMaghribLiveWidget()
        #endif
    }  
}

private func extraConfiguration(_ kind: String, _ type: String, _ title: String, _ families: [WidgetFamily], _ schedule: FawzSchedule = .daily) -> some WidgetConfiguration {
    AppIntentConfiguration(kind: kind, intent: StyleIntent.self, provider: FawzProvider<StyleIntent>(schedule: schedule)) { entry in
        ExtraWidgetView(entry: entry.kind(type), type: type)
    }.configurationDisplayName(Text(title)).description(Text("خيارات المحتوى داخل التطبيق · Customize content in the app")).supportedFamilies(families)
}
struct PrayerCalendarExtraWidget: Widget { var body: some WidgetConfiguration { extraConfiguration("FawzPrayerCalendar", "prayercalendar", "الصلاة والتاريخ · Prayer and date", [.systemMedium, .systemLarge], .prayer) } }
struct MonthCalendarExtraWidget: Widget { var body: some WidgetConfiguration { extraConfiguration("FawzMonthCalendar", "monthcalendar", "تقويم الشهر · Month calendar", [.systemLarge]) } }
struct RoutineExtraWidget: Widget { var body: some WidgetConfiguration { extraConfiguration("FawzRoutine", "routine", "متابعتي اليومية · My daily log", [.systemMedium, .systemLarge]) } }
struct WuduExtraWidget: Widget { var body: some WidgetConfiguration { extraConfiguration("FawzWudu", "wudu", "سجل الوضوء · Wudu log", [.systemSmall, .systemMedium]) } }
struct PersonalExtraWidget: Widget { var body: some WidgetConfiguration { extraConfiguration("FawzPersonal", "personal", "بطاقتي · My card", [.systemSmall, .systemMedium, .systemLarge]) } }
struct NamesExtraWidget: Widget { var body: some WidgetConfiguration { extraConfiguration("FawzNames", "names", "أسماء الله الحسنى · Names of Allah", [.systemSmall, .systemMedium, .systemLarge]) } }
struct RamadanExtraWidget: Widget { var body: some WidgetConfiguration { extraConfiguration("FawzRamadan", "ramadan", "رمضان والعيد · Ramadan and Eid", [.systemSmall, .systemMedium]) } }
struct FastExtraWidget: Widget { var body: some WidgetConfiguration { extraConfiguration("FawzFast", "fast", "الفجر والمغرب · Fajr and Maghrib", [.systemSmall, .systemMedium, .systemLarge], .prayer) } }
struct ReadingGoalExtraWidget: Widget { var body: some WidgetConfiguration { extraConfiguration("FawzReadingGoal", "readinggoal", "ورد القراءة · Reading goal", [.systemSmall, .systemMedium]) } }
struct HifzExtraWidget: Widget { var body: some WidgetConfiguration { extraConfiguration("FawzHifz", "hifz", "حفظي المسجل · Recorded memorization", [.systemSmall, .systemMedium]) } }
struct ClockExtraWidget: Widget { var body: some WidgetConfiguration { extraConfiguration("FawzClock", "clock", "الوقت والذكر · Time and dhikr", [.systemSmall, .systemMedium, .systemLarge], .minute) } }

struct ExtraWidgetView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) private var scheme
    let entry: FawzEntry
    let type: String
    private var state: WidgetExtraState { WidgetExtraStore.load() }
    private var look: WidgetLook { WidgetLook(entry: entry, scheme: scheme) }
    private func l(_ ar: String, _ en: String, _ args: String...) -> String { FawzText.fill(FawzText.pick(look.settings.lang, ar, en), args) }  
    private var editor: URL? {
        var path = "widgets/" + type + "?full=1"
        if type == "clock", let pick = DhikrPick.item(DhikrPick.setKey(.auto, at: entry.date), at: entry.date, step: entry.dhikrStep) { path += "&ci=\(pick.item.ci)&zi=\(pick.item.zi)" }
        return FawzLink.url(path)
    }
    private var titles: [String: (String, String, String)] { [
        "prayercalendar": ("الصلاة والتاريخ", "Prayer and date", "calendar.badge.clock"), "monthcalendar": ("تقويم الشهر", "Month calendar", "calendar"),
        "routine": ("متابعتي اليومية", "My daily log", "checklist"), "wudu": ("سجل الوضوء", "Wudu log", "drop"), "personal": ("بطاقتي", "My card", "text.alignright"),
        "names": ("أسماء الله الحسنى", "Names of Allah", "sparkles"), "ramadan": ("رمضان والعيد", "Ramadan and Eid", "moon.stars"),
        "fast": ("الفجر والمغرب", "Fajr and Maghrib", "sun.horizon"), "readinggoal": ("ورد القراءة", "Reading goal", "book"), "hifz": ("حفظي المسجل", "Recorded memorization", "book.closed"), "clock": ("الوقت والذكر", "Time and dhikr", "clock") ] }
    private var url: URL? {
        if type == "personal", state.personal.type == "verse" { return FawzLink.url("quran/" + state.personal.verse) }
        return editor
    }
    var body: some View {
        let title = titles[type] ?? ("الودجات", "Widgets", "square.grid.2x2")
        StyledWidget(look: look, ornament: type != "monthcalendar", url: url) {
            VStack(alignment: .leading, spacing: family == .systemLarge ? 10 : 5) {
                WidgetHeader(look: look, title: l(title.0, title.1), symbol: title.2)
                content
            }
        }
    }
    @ViewBuilder private var content: some View {
        switch type {
        case "prayercalendar": prayerCalendar
        case "monthcalendar": monthCalendar
        case "routine": routine
        case "wudu": wudu
        case "personal": personal
        case "names": names
        case "ramadan": ramadan
        case "fast": fast
        case "readinggoal": readingGoal
        case "hifz": hifz
        case "clock": clock
        default: Text(l("افتح التطبيق", "Open the app"))
        }
    }
    private var dateLine: String {
        let f = DateFormatter(); f.calendar = Calendar(identifier: .islamicUmmAlQura); f.locale = look.locale; f.timeZone = look.settings.timeZone; f.dateFormat = "d MMMM yyyy"; return f.string(from: look.settings.hijriDate(entry.date))
    }
    private var prayerCalendar: some View {
        VStack(alignment: .leading, spacing: 5) {
            Text(dateLine).font(.system(size: 15, weight: .semibold)).foregroundStyle(look.accent)
            if let moment = entry.moment {
                HStack { Text(IslamText.name(moment.next.prayer, arabic: look.arabic)).font(.system(size: 22, weight: .bold)); Spacer(); Text(IslamText.time(moment.next.time, settings: look.settings)).font(.system(size: 22, weight: .semibold)) }
                LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible()), GridItem(.flexible())], spacing: 5) {
                    ForEach(moment.today.slots) { slot in VStack(spacing: 1) { Text(IslamText.name(slot.prayer, arabic: look.arabic)); Text(IslamText.time(slot.time, settings: look.settings)).bold() }.font(.system(size: 14)).foregroundStyle(slot.prayer == moment.next.prayer ? look.accent : look.primary) }
                }
            } else { Text(l("حدد المدينة في التطبيق", "Choose a city in the app")).font(.system(size: 14)) }
        }
    }
    private var monthCalendar: some View { ExtraMonthGrid(date: entry.date, system: state.monthSystem, look: look, large: family == .systemLarge) }
    private var routine: some View {
        VStack(alignment: .leading, spacing: 5) {
            Text(l("تسجيل شخصي · اليوم", "Self-reported · today")).font(.system(size: 12)).foregroundStyle(look.secondary)
            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], alignment: .leading, spacing: 7) {
                ForEach(WidgetExtraContract.checks, id: \.self) { key in HStack(spacing: 5) {
                    Image(systemName: state.checks(on: entry.date)[key] == true ? "checkmark.circle.fill" : "circle").foregroundStyle(look.accent)
                    Text(checkTitle(key)).font(.system(size: 14)); Spacer(minLength: 0)
                } }
            }
            Text(l("اضغط لتحديث السجل", "Tap to update your log")).font(.system(size: 12)).foregroundStyle(look.accent)
        }
    }
    private func checkTitle(_ key: String) -> String {
        let names = ["fajr": ("الفجر", "Fajr"), "dhuhr": ("الظهر", "Dhuhr"), "asr": ("العصر", "Asr"), "maghrib": ("المغرب", "Maghrib"), "isha": ("العشاء", "Isha"), "quran": ("القرآن", "Quran"), "dhikr": ("الذكر", "Dhikr")]; let t = names[key] ?? (key, key); return l(t.0, t.1)
    }
    private var wudu: some View {
        VStack(alignment: .leading, spacing: 6) {
            let item = state.wudu
            Text(item.state == "yes" && item.at > 0 ? l("آخر تسجيل: توضأت", "Last report: made wudu") : item.state == "no" && item.at > 0 ? l("آخر تسجيل: لم أتوضأ", "Last report: no wudu") : l("لم يُسجّل شيء", "No report recorded")).font(.system(size: 18, weight: .semibold))
            if item.state != "unknown", item.at > 0 { Text(reportDate(Date(timeIntervalSince1970: item.at / 1000))).font(.system(size: 13)).foregroundStyle(look.secondary) }
            Text(l("تسجيل شخصي سابق", "Previous self-report")).font(.system(size: 14)).fixedSize(horizontal: false, vertical: true)
            Text(l("اضغط لتحديث السجل", "Tap to update your log")).font(.system(size: 12)).foregroundStyle(look.accent)
        }
    }
    @ViewBuilder private var personal: some View {
        let p = state.personal
        if p.type == "verse", let text = WidgetExtraContent.shared?.ayahs[p.verse] {
            ExtraReadable(text: text, look: look, large: family == .systemLarge)
            Text(l("الآية", "Verse") + " " + p.verse).font(.system(size: 12)).foregroundStyle(look.accent)
        } else if p.type == "dua", let dua = WidgetExtraContent.shared?.duas[p.dua] {
            ExtraReadable(text: WidgetExtraContract.dhikrDisplay(dua.text, marks: state.marks(for: "personal")), look: look, large: family == .systemLarge)
            Text(dua.title).font(.system(size: 12)).foregroundStyle(look.accent)
        } else if p.type == "text", !p.text.isEmpty {
            if !p.title.isEmpty { Text(p.title).font(.system(size: 15, weight: .semibold)) }
            ExtraReadable(text: WidgetExtraContract.dhikrDisplay(p.text, marks: state.marks(for: "personal")), look: look, large: family == .systemLarge)
            Text(l("تذكير شخصي", "Personal reminder")).font(.system(size: 12)).foregroundStyle(look.accent)
        } else { Text(l("اختر محتوى البطاقة في التطبيق", "Choose your card's content in the app")).font(.system(size: 14)) }
    }
    @ViewBuilder private var names: some View {
        if let all = WidgetExtraContent.shared?.names, all.indices.contains(state.namesIndex) {
            let item = all[state.namesIndex]
            Text(item.name).font(.system(size: family == .systemSmall ? 30 : 38, weight: .medium)).foregroundStyle(look.accent).frame(maxWidth: .infinity)
            ExtraReadable(text: item.meaning, look: look, large: family == .systemLarge)
            Text("\(WText.num(state.namesIndex + 1, look))/\(WText.num(99, look))").font(.system(size: 12)).foregroundStyle(look.secondary)
        } else { Text(l("افتح الأسماء في التطبيق", "Open the names in the app")).font(.system(size: 14)) }
    }
    @ViewBuilder private var ramadan: some View {
        if let info = Occasions.next(.ramadan, from: entry.date, settings: entry.settings) {
            if let day = info.ramadanDay { Text(l("اليوم %1$@ من رمضان", "Ramadan day %1$@", WText.num(day, look))).font(.system(size: 17, weight: .semibold)) }
            Text(WText.num(info.days, look)).font(.system(size: 38, weight: .bold)).foregroundStyle(look.accent)
            Text(info.ramadanDay == nil ? l("يومًا إلى رمضان", "days until Ramadan") : l("يومًا إلى عيد الفطر", "days until Eid al-Fitr")).font(.system(size: 15))
            Text(l("حسب تقويم أم القرى؛ قد تختلف الرؤية", "Umm al-Qura dates; moon sighting may differ")).font(.system(size: 12)).foregroundStyle(look.secondary)
        } else { Text(l("افتح التقويم", "Open the calendar")).font(.system(size: 14)) }
    }
    private var boundary: PrayerSlot? {
        var c = Calendar(identifier: .gregorian); c.timeZone = entry.settings.timeZone
        let days = (0...1).compactMap { c.date(byAdding: .day, value: $0, to: entry.date) }.compactMap { PrayerSchedule.day(for: $0, settings: entry.settings) }
        return days.flatMap(\.slots).filter { ($0.prayer == .fajr || $0.prayer == .maghrib) && $0.time > entry.date }.min { $0.time < $1.time }
    }
    @ViewBuilder private var fast: some View {
        if let next = boundary {
            Text(IslamText.name(next.prayer, arabic: look.arabic)).font(.system(size: 24, weight: .bold))
            Text(IslamText.time(next.time, settings: look.settings)).font(.system(size: 26, weight: .semibold)).foregroundStyle(look.accent)
            if next.time > entry.date { Text(timerInterval: entry.date...next.time, countsDown: true).font(.system(size: 18, weight: .medium)).monospacedDigit() }
            Text(l("موعد الفجر أو المغرب القادم؛ لا يرصد صيامك", "Next Fajr or Maghrib; no fasting status is tracked")).font(.system(size: 14)).fixedSize(horizontal: false, vertical: true)
        } else { Text(l("حدد المدينة في التطبيق", "Choose a city in the app")).font(.system(size: 14)) }
    }
    private var readingGoal: some View {
        VStack(alignment: .leading, spacing: 6) {
            let pages = state.pages(on: entry.date), target = state.readinggoal.target
            Text("\(WText.num(pages, look)) / \(WText.num(target, look))").font(.system(size: 32, weight: .bold)).foregroundStyle(look.accent)
            ProgressView(value: Double(min(pages, target)), total: Double(target)).tint(look.accent)
            Text(l("صفحات سجلتها اليوم يدويًا", "Pages you logged manually today")).font(.system(size: 14))
            Text(l("اضغط لتحديث العدد", "Tap to update your count")).font(.system(size: 12)).foregroundStyle(look.accent)
        }
    }
    private var hifz: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(WText.num(entry.progress.hifzAyahs, look)).font(.system(size: 36, weight: .bold)).foregroundStyle(look.accent)
            Text(l("آية محفوظة في سجلك", "Memorized ayahs in your record")).font(.system(size: 14))
            ProgressView(value: Double(entry.progress.hifzAyahs), total: 6236).tint(look.accent)
            Text(l("%1$@ يوم نشاط مسجل", "%1$@ recorded active days", WText.num(Set(entry.progress.hifzDays).count, look))).font(.system(size: 12)).foregroundStyle(look.secondary)
        }
    }
    private var clock: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(IslamText.time(entry.date, settings: look.settings)).font(.system(size: family == .systemSmall ? 29 : 38, weight: .semibold)).monospacedDigit().foregroundStyle(look.accent)
             
            Text(l("آخر تحديث", "Updated") + " " + IslamText.time(entry.date, settings: look.settings)).font(.system(size: 11)).foregroundStyle(look.secondary)
            if let pick = DhikrPick.item(DhikrPick.setKey(.auto, at: entry.date), at: entry.date, step: entry.dhikrStep) {
                ExtraReadable(text: WidgetExtraContract.dhikrDisplay(!look.arabic ? (pick.item.en ?? pick.item.t) : pick.item.t, marks: state.marks(for: "clock")), look: look, large: family == .systemLarge)
            }
        }
    }
    private func reportDate(_ date: Date) -> String {
        let f = DateFormatter(); f.calendar = Calendar(identifier: .gregorian); f.locale = look.locale; f.timeZone = look.settings.timeZone; f.dateFormat = "d MMM"; return f.string(from: date) + " · " + IslamText.time(date, settings: look.settings)
    }
}

 
struct ExtraReadable: View {
    let text: String
    let look: WidgetLook
    let large: Bool
    var body: some View {
        let minimum = 14 / max(0.5, look.textScale)
        ViewThatFits(in: .vertical) {
            Text(text).font(.system(size: max(minimum, large ? 20 : 17))).fixedSize(horizontal: false, vertical: true)
            Text(text).font(.system(size: minimum)).fixedSize(horizontal: false, vertical: true)
            VStack(alignment: .leading, spacing: 4) {
                Text(String(text.prefix(large ? 150 : 45)) + "…").font(.system(size: minimum)).lineLimit(large ? 8 : 3)
                Text(look.t("اضغط لفتح النص كاملًا", "Tap to open the full text")).font(.system(size: 12, weight: .semibold)).foregroundStyle(look.accent)
            }.accessibilityElement(children: .ignore).accessibilityLabel(Text(text + (look.t("، افتح النص كاملًا", ", open the full text"))))
        }.frame(maxWidth: .infinity, alignment: .leading)
    }
}

struct ExtraMonthGrid: View {
    let date: Date
    let system: String
    let look: WidgetLook
    let large: Bool
    private var calendar: Calendar { var c = Calendar(identifier: system == "gregorian" ? .gregorian : .islamicUmmAlQura); c.locale = look.locale; c.timeZone = look.settings.timeZone; return c }
    var body: some View {
        let date = system == "gregorian" ? self.date : look.settings.hijriDate(self.date)
        let c = calendar, start = c.dateInterval(of: .month, for: date)?.start ?? date
        let count = c.range(of: .day, in: .month, for: date)?.count ?? 0
        let shift = system == "gregorian" ? 0 : (look.settings.hijriAdjust ?? 0)
        let offset = (c.component(.weekday, from: start) - shift - c.firstWeekday + 14) % 7
        let today = c.component(.day, from: date)
        let f = DateFormatter(); let _ = { f.calendar = c; f.locale = look.locale; f.timeZone = c.timeZone; f.dateFormat = "MMMM yyyy" }()
        let weekdays = f.veryShortStandaloneWeekdaySymbols ?? ["S", "M", "T", "W", "T", "F", "S"]
        VStack(alignment: .leading, spacing: large ? 7 : 3) {
            Text(f.string(from: date)).font(.system(size: 16, weight: .semibold)).foregroundStyle(look.accent)
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 2), count: 7), spacing: large ? 7 : 3) {
                ForEach(0..<7, id: \.self) { i in Text(weekdays[(c.firstWeekday - 1 + i) % 7]).font(.system(size: 12, weight: .semibold)).foregroundStyle(look.secondary) }
                ForEach(0..<(offset + count), id: \.self) { i in
                    let day = i - offset + 1
                    Text(day < 1 ? "" : WText.num(day, look)).font(.system(size: large ? 18 : 14, weight: day == today ? .bold : .regular))
                        .frame(maxWidth: .infinity, minHeight: large ? 26 : 17).background(day == today ? look.accent.opacity(0.22) : Color.clear, in: RoundedRectangle(cornerRadius: 5))
                        .accessibilityLabel(day < 1 ? "" : WText.num(day, look))
                }
            }
        }
    }
}

 
 
#if os(iOS) && canImport(ActivityKit)

 
 
 
struct FawzMaghribAttributes: ActivityAttributes {
    struct ContentState: Codable, Hashable {
         
        var maghrib: Date
    }
    var title: String    
    var label: String    
    var done: String     
    var time: String     
    var rtl: Bool
}

 
 
struct FawzMaghribLiveWidget: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: FawzMaghribAttributes.self) { context in
            FawzMaghribLockView(attributes: context.attributes, maghrib: context.state.maghrib, stale: context.isStale)
                .activityBackgroundTint(Color(hex: 0x06281E))
                .activitySystemActionForegroundColor(.white)
                .widgetURL(URL(string: FawzIslamShared.urlScheme + "://prayer"))
        } dynamicIsland: { context in
            let done = context.isStale || context.state.maghrib <= Date()
            return DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    Label(context.attributes.title, systemImage: "moon.stars.fill")
                        .font(.headline).foregroundStyle(Color(hex: 0xE8C77A))
                }
                DynamicIslandExpandedRegion(.trailing) {
                    Text(context.attributes.time).font(.headline).foregroundStyle(.white)
                }
                DynamicIslandExpandedRegion(.bottom) {
                    FawzMaghribCount(attributes: context.attributes, maghrib: context.state.maghrib, done: done, size: 30)
                }
            } compactLeading: {
                Image(systemName: "moon.stars.fill").foregroundStyle(Color(hex: 0xE8C77A))
            } compactTrailing: {
                if done {
                    Text(context.attributes.done).font(.caption2)
                } else {
                    Text(timerInterval: Date()...context.state.maghrib, countsDown: true)
                        .monospacedDigit().frame(maxWidth: 48).font(.caption2)
                }
            } minimal: {
                Image(systemName: "moon.stars.fill").foregroundStyle(Color(hex: 0xE8C77A))
            }
            .widgetURL(URL(string: FawzIslamShared.urlScheme + "://prayer"))
        }
    }
}

struct FawzMaghribCount: View {
    let attributes: FawzMaghribAttributes
    let maghrib: Date
    let done: Bool
    let size: CGFloat
    var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: 8) {
            if done {
                Text(attributes.done).font(.system(size: size, weight: .semibold))
                Text(attributes.time).font(.system(size: size * 0.6)).foregroundStyle(.white.opacity(0.75))
            } else {
                Text(attributes.label).font(.system(size: size * 0.55)).foregroundStyle(.white.opacity(0.8))
                Text(timerInterval: Date()...maghrib, countsDown: true)
                    .font(.system(size: size, weight: .semibold)).monospacedDigit()
            }
        }
        .foregroundStyle(.white)
        .frame(maxWidth: .infinity)
        .environment(\.layoutDirection, attributes.rtl ? .rightToLeft : .leftToRight)
    }
}

struct FawzMaghribLockView: View {
    let attributes: FawzMaghribAttributes
    let maghrib: Date
    let stale: Bool
    var body: some View {
        let done = stale || maghrib <= Date()
        VStack(spacing: 6) {
            HStack {
                Label(attributes.title, systemImage: "moon.stars.fill").font(.subheadline.weight(.semibold))
                    .foregroundStyle(Color(hex: 0xE8C77A))
                Spacer()
                Text(attributes.done + " " + attributes.time).font(.subheadline).foregroundStyle(.white.opacity(0.8))
            }
            FawzMaghribCount(attributes: attributes, maghrib: maghrib, done: done, size: 34)
        }
        .padding(14)
        .environment(\.layoutDirection, attributes.rtl ? .rightToLeft : .leftToRight)
    }
}
#endif
