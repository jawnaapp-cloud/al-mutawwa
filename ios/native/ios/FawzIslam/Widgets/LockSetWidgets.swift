import SwiftUI
import WidgetKit

 
 
 
 

enum LockKind: String {
    case mushaf, time, nextShort, nextIcon, fajrDhuhr, asrIsha, allTimes, prevNext, dayDate, dayNumber, previous,
         adhkarToday, variousAdhkar, datePrevNext, dateNext, duas, weekday, times1, times2, moon, ayat, counter,
         prevNextBar, myAdhkar, threeTimes, page, personal
}

 

private func lockConfig(_ kind: String, _ id: LockKind, _ title: String, _ about: String, _ families: [WidgetFamily]) -> some WidgetConfiguration {
    StaticConfiguration(kind: kind, provider: LockSetProvider()) { entry in
        LockSetView(entry: entry, id: id)
    }
    .configurationDisplayName(Text(title))
    .description(Text(about))
    .supportedFamilies(families)
}

private let circleRect: [WidgetFamily] = [.accessoryCircular, .accessoryRectangular]
private let allLock: [WidgetFamily] = [.accessoryCircular, .accessoryRectangular, .accessoryInline]
private let rectOnly: [WidgetFamily] = [.accessoryRectangular]

struct LockMushafWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockMushaf", .mushaf, "المصحف · Mushaf", "آخر صفحة قرأتها والسورة · The last page you read and its surah", circleRect) } }
struct LockTimeWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockTime", .time, "ذكر الوقت · Now", "أذكار الوقت، والضحى وقيام الليل والصلاة القادمة · Adhkar for the time, Duha, night prayer and the next prayer", circleRect) } }
struct LockNextShortWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockNextShort", .nextShort, "الصلاة القادمة · مختصر · Next prayer · short", "اسم الصلاة القادمة ووقتها بسطر واحد · The next prayer and its time on one line", allLock) } }
struct LockNextIconWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockNextIcon", .nextIcon, "الصلاة القادمة · أيقونة · Next prayer · icon", "أيقونة الصلاة القادمة مع الاسم والوقت · The next prayer's icon, name and time", circleRect) } }
struct LockFajrDhuhrWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockFajrDhuhr", .fajrDhuhr, "الفجر والظهر · Fajr to Dhuhr", "الفجر والشروق والظهر · Fajr, sunrise and Dhuhr", rectOnly) } }
struct LockAsrIshaWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockAsrIsha", .asrIsha, "العصر والمغرب والعشاء · Asr to Isha", "العصر والمغرب والعشاء · Asr, Maghrib and Isha", rectOnly) } }
struct LockAllTimesWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockAllTimes", .allTimes, "جميع المواقيت · All times", "الصلوات الخمس والشروق · All five prayers and sunrise", rectOnly) } }
struct LockPrevNextWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockPrevNext", .prevNext, "الصلاة السابقة والقادمة · Previous and next", "الصلاة السابقة والقادمة والعد التنازلي · Previous and next prayer with a countdown", rectOnly) } }
struct LockDayDateWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockDayDate", .dayDate, "اليوم والتاريخ · Day and date", "اسم اليوم والتاريخ الهجري والميلادي · The weekday, Hijri and Gregorian date", allLock) } }
struct LockDayNumberWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockDayNumber", .dayNumber, "رقم اليوم · Day number", "رقم اليوم الهجري مع اسم الشهر · The Hijri day with the month", circleRect) } }

struct LockPreviousWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockPrevious", .previous, "الصلاة السابقة · Previous prayer", "الصلاة السابقة ووقتها والمدة منذ الأذان · The last prayer, its time and time since", allLock) } }
struct LockAdhkarTodayWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockAdhkarToday", .adhkarToday, "أذكار الوقت · Adhkar now", "أذكار الصباح أو المساء أو النوم حسب الوقت · Morning, evening or sleep adhkar by the time", allLock) } }
struct LockVariousAdhkarWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockVariousAdhkar", .variousAdhkar, "أذكار متنوعة · Short adhkar", "ذكر قصير يتغير كل نصف ساعة · A short dhikr that changes every half hour", [.accessoryRectangular, .accessoryInline]) } }
struct LockDatePrevNextWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockDatePrevNext", .datePrevNext, "التاريخ مع السابقة والقادمة · Date, previous and next", "التاريخ الهجري مع الصلاة السابقة والقادمة · Hijri date with the previous and next prayer", rectOnly) } }
struct LockDateNextWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockDateNext", .dateNext, "التاريخ والصلاة القادمة · Date and next prayer", "التاريخ والصلاة القادمة والعد التنازلي · Date, next prayer and countdown", rectOnly) } }
struct LockDuasWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockDuas", .duas, "أدعية بخط جميل · Duas", "دعاء قصير بخط عربي جميل يتغير كل ساعة · A short dua in calligraphy, new every hour", rectOnly) } }
struct LockWeekdayWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockWeekday", .weekday, "اليوم · Today", "اسم اليوم بخط مميز · Today's name in calligraphy", circleRect) } }
struct LockTimes1Widget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockTimes1", .times1, "المواقيت ١ · Prayer times 1", "الفجر والشروق والظهر مع تمييز القادمة · Fajr, sunrise and Dhuhr, next one marked", rectOnly) } }
struct LockTimes2Widget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockTimes2", .times2, "المواقيت ٢ · Prayer times 2", "العصر والمغرب والعشاء مع تمييز القادمة · Asr, Maghrib and Isha, next one marked", rectOnly) } }
struct LockMoonWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockMoon", .moon, "حالة القمر · Moon", "التاريخ الهجري وطور القمر · Hijri date and the moon phase", circleRect) } }

struct LockAyatWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockAyat", .ayat, "آيات قرآنية · Verses", "آية قصيرة تتغير كل ساعة · A short verse, new every hour", rectOnly) } }
struct LockCounterWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockCounter", .counter, "عداد الصلاة · Prayer counter", "عد تنازلي قبل الصلاة وتصاعدي ٣٠ دقيقة بعد الأذان · Counts down to the prayer, then up for 30 minutes", circleRect) } }
struct LockPrevNextBarWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockPrevNextBar", .prevNextBar, "السابقة والقادمة مع شريط · Previous and next with bar", "شريط تقدم مباشر، وبعد الأذان حتى الإقامة · A live bar; after the adhan it runs to the iqama", rectOnly) } }
struct LockMyAdhkarWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockMyAdhkar", .myAdhkar, "أذكاري · My adhkar", "أذكار عدّاد التسبيح في التطبيق بالتناوب · Your tasbih phrases from the app, in turn", rectOnly) } }
struct LockThreeTimesWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockThreeTimes", .threeTimes, "ثلاث مواقيت · Three times", "السابقة والقادمة والتي بعدها · Previous, next and the one after", rectOnly) } }
struct LockPageWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockPage", .page, "صفحة المصحف · Quran page", "رقم صفحة آخر موضع قراءة من ٦٠٤ · Your reading page out of 604", circleRect) } }
struct LockPersonalWidget: Widget { var body: some WidgetConfiguration { lockConfig("FawzLockPersonal", .personal, "اختياري · My pick", "آية أو دعاء أو نص تختاره في صفحة الودجات · A verse, dua or text you pick on the widgets page", rectOnly) } }

struct LockSetBundleA: WidgetBundle {
    var body: some Widget { LockMushafWidget(); LockTimeWidget(); LockNextShortWidget(); LockNextIconWidget(); LockFajrDhuhrWidget(); LockAsrIshaWidget(); LockAllTimesWidget(); LockPrevNextWidget(); LockDayDateWidget(); LockDayNumberWidget() }
}
struct LockSetBundleB: WidgetBundle {
    var body: some Widget { LockPreviousWidget(); LockAdhkarTodayWidget(); LockVariousAdhkarWidget(); LockDatePrevNextWidget(); LockDateNextWidget(); LockDuasWidget(); LockWeekdayWidget(); LockTimes1Widget(); LockTimes2Widget(); LockMoonWidget() }
}
struct LockSetBundleC: WidgetBundle {
    var body: some Widget { LockAyatWidget(); LockCounterWidget(); LockPrevNextBarWidget(); LockMyAdhkarWidget(); LockThreeTimesWidget(); LockPageWidget(); LockPersonalWidget() }
}

 

 
 
struct LockSetProvider: TimelineProvider {
    func placeholder(in context: Context) -> FawzEntry { FawzEntry(date: Date(), choice: WidgetStyleChoice()) }

    func getSnapshot(in context: Context, completion: @escaping (FawzEntry) -> Void) {
        completion(FawzEntry(date: Date(), choice: WidgetStyleChoice()))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<FawzEntry>) -> Void) {
        let now = Date()
        let s = FawzEntry(date: now, choice: WidgetStyleChoice()).settings
        let horizon = now.addingTimeInterval(12 * 3600)
        var dates: Set<Date> = [now]
        var t = (now.timeIntervalSince1970 / 600).rounded(.up) * 600
        while t < horizon.timeIntervalSince1970 { dates.insert(Date(timeIntervalSince1970: t)); t += 600 }
        for slot in PrayerSchedule.upcoming(from: now.addingTimeInterval(-3600), days: 2, settings: s) {
            for d in [slot.time, slot.time.addingTimeInterval(LockKit.afterPrayer)] where d > now && d < horizon { dates.insert(d) }
        }
        for d in Iqama.upcoming(from: now, days: 2, settings: s) where d < horizon { dates.insert(d) }
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = .current
        if let midnight = cal.date(byAdding: .day, value: 1, to: cal.startOfDay(for: now)), midnight < horizon {
            dates.insert(midnight.addingTimeInterval(1))
        }
        let entries = dates.sorted().map { FawzEntry(date: $0, choice: WidgetStyleChoice()) }
        completion(Timeline(entries: entries, policy: .atEnd))
    }
}

 

struct LockSetView: View {
    @Environment(\.widgetFamily) private var family
    let entry: FawzEntry
    let id: LockKind

    var body: some View {
        let look = WidgetLook(entry: entry, scheme: .dark)
        let kit = LockKit(entry: entry, look: look, family: family)
        kit.view(id)
            .environment(\.layoutDirection, look.direction)
            .environment(\.locale, look.locale)
            .containerBackground(for: .widget) {
                if family == .accessoryCircular && !kit.ring(id) { AccessoryWidgetBackground() } else { Color.clear }
            }
            .widgetURL(kit.url(id))
    }
}

struct LockKit {
    static let afterPrayer: TimeInterval = 30 * 60

    let entry: FawzEntry
    let look: WidgetLook
    let family: WidgetFamily

    var s: IslamSettings { look.settings }
    var ar: Bool { look.arabic }
    var now: Date { entry.date }
    var circle: Bool { family == .accessoryCircular }
    var inline: Bool { family == .accessoryInline }

    func l(_ a: String, _ e: String) -> String { s.t(a, e) }  
    func num(_ n: Int) -> String { WText.num(n, look) }
    func t(_ d: Date) -> String { IslamText.shortTime(d, settings: s) }
    func name(_ slot: PrayerSlot) -> String { IslamText.name(slot.prayer, at: slot.time, arabic: ar) }
     
    func short(_ n: String) -> String { ar && n.hasPrefix("ال") ? String(n.dropFirst(2)) : n }
    func same(_ a: PrayerSlot, _ b: PrayerSlot) -> Bool { a.prayer == b.prayer && Calendar.current.isDate(a.time, inSameDayAs: b.time) }

    func countdown(to d: Date) -> Text { Text(timerInterval: now...max(now, d), countsDown: true) }
    func elapsed(_ m: PrayerMoment) -> Text { Text(timerInterval: m.previous.time...max(m.previous.time, m.next.time), countsDown: false) }

     
    func justPrayed(_ m: PrayerMoment) -> Bool { m.previous.prayer != .sunrise && now.timeIntervalSince(m.previous.time) < LockKit.afterPrayer }

    func ring(_ id: LockKind) -> Bool {
        if id == .page { return reading != nil }
        if id == .counter, let m = entry.moment { return !justPrayed(m) }
        return false
    }

    func url(_ id: LockKind) -> URL? {
        switch id {
        case .mushaf, .page:
            if let r = reading { return FawzLink.url("quran/\(r.s):\(r.a)") }
            return FawzLink.url("quran")
        case .time, .adhkarToday, .variousAdhkar, .duas: return FawzLink.adhkar
        case .myAdhkar: return FawzLink.tasbih
        case .dayDate, .dayNumber, .weekday, .moon: return FawzLink.calendar
        case .ayat: return shortAyah?.url ?? FawzLink.today
        case .personal:
            let p = WidgetExtraStore.load().personal
            if p.type == "verse" { return FawzLink.url("quran/" + p.verse) }
            return FawzLink.url("widgets/personal?full=1")
        default: return FawzLink.prayer
        }
    }

    func view(_ id: LockKind) -> AnyView {
        let v = raw(id)
        if family == .accessoryRectangular { return AnyView(v.frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)) }
        return v
    }

    private func raw(_ id: LockKind) -> AnyView {
        switch id {
        case .mushaf: return AnyView(mushaf)
        case .time: return AnyView(time)
        case .nextShort: return AnyView(nextShort)
        case .nextIcon: return AnyView(nextIcon)
        case .fajrDhuhr: return AnyView(dayRows([.fajr, .sunrise, .dhuhr]))
        case .asrIsha: return AnyView(dayRows([.asr, .maghrib, .isha]))
        case .allTimes: return AnyView(allTimes)
        case .prevNext: return AnyView(prevNext)
        case .dayDate: return AnyView(dayDate)
        case .dayNumber: return AnyView(dayNumber)
        case .previous: return AnyView(previous)
        case .adhkarToday: return AnyView(adhkarToday)
        case .variousAdhkar: return AnyView(arabicLine(LockText.pick(LockText.adhkar, at: now, minutes: 30), font: .system(size: 17, weight: .semibold)))
        case .datePrevNext: return AnyView(datePrevNext)
        case .dateNext: return AnyView(dateNext)
        case .duas: return AnyView(arabicLine(LockText.pick(LockText.duas, at: now, minutes: 60), font: .custom("DiwanMishafi", size: 21)))
        case .weekday: return AnyView(weekday)
        case .times1: return AnyView(columns([.fajr, .sunrise, .dhuhr]))
        case .times2: return AnyView(columns([.asr, .maghrib, .isha]))
        case .moon: return AnyView(moon)
        case .ayat: return AnyView(ayat)
        case .counter: return AnyView(counter)
        case .prevNextBar: return AnyView(prevNextBar)
        case .myAdhkar: return AnyView(myAdhkar)
        case .threeTimes: return AnyView(threeTimes)
        case .page: return AnyView(page)
        case .personal: return AnyView(personal)
        }
    }

    @ViewBuilder private var noTimes: some View {
        if inline { Text(IslamText.needsLocation(arabic: ar)) } else { Image(systemName: "location.slash").widgetAccentable() }
    }

     

    var reading: (s: Int, a: Int, page: Int)? {
        guard let su = entry.progress.quranSurah, let a = entry.progress.quranAyah, su > 0,
              let g = DailyContent.shared?.index(surah: su, ayah: a), g > 0 else { return nil }
        return (su, a, MushafPage.page(of: g))
    }

    func surahName(_ n: Int) -> String { DailyContent.shared?.surahName(n, arabic: ar) ?? num(n) }

    @ViewBuilder private var mushaf: some View {
        let r = reading
        if circle {
            VStack(spacing: 0) {
                Image(systemName: "book.fill").font(.system(size: 13, weight: .semibold))
                Text(r.map { num($0.page) } ?? "—").font(.system(size: 17, weight: .bold, design: .rounded)).lineLimit(1).minimumScaleFactor(0.6)
            }
            .widgetAccentable()
        } else {
            HStack(spacing: 8) {
                Image(systemName: "book.fill").font(.system(size: 22, weight: .semibold)).widgetAccentable()
                VStack(alignment: .leading, spacing: 0) {
                    Text(l("آخر صفحة", "Last page")).font(.system(size: 12, weight: .semibold)).foregroundStyle(.secondary)
                    if let r {
                        Text(surahName(r.s)).font(.headline).widgetAccentable()
                        Text(l("صفحة ", "Page ") + num(r.page)).font(.system(size: 14, weight: .semibold))
                    } else {
                        Text(l("المصحف", "Mushaf")).font(.headline).widgetAccentable()
                        Text(l("ابدأ القراءة", "Start reading")).font(.system(size: 14, weight: .semibold))
                    }
                }
                Spacer(minLength: 0)
            }
            .lineLimit(1).minimumScaleFactor(0.7)
        }
    }

    @ViewBuilder private var page: some View {
        if let r = reading {
            if circle {
                Gauge(value: Double(r.page), in: 1...Double(MushafPage.count)) {
                    Image(systemName: "book")
                } currentValueLabel: {
                    Text(num(r.page)).font(.system(size: 15, weight: .bold, design: .rounded)).minimumScaleFactor(0.5)
                }
                .gaugeStyle(.accessoryCircularCapacity)
                .widgetAccentable()
            } else {
                VStack(alignment: .leading, spacing: 2) {
                    HStack(alignment: .firstTextBaseline, spacing: 6) {
                        Text(l("صفحة ", "Page ") + num(r.page)).font(.headline).widgetAccentable()
                        Text(l("من ", "of ") + num(MushafPage.count)).font(.system(size: 12, weight: .semibold)).foregroundStyle(.secondary)
                    }
                    Text(surahName(r.s) + " · " + l("آية ", "ayah ") + num(r.a)).font(.system(size: 14, weight: .semibold))
                    ProgressView(value: Double(r.page), total: Double(MushafPage.count)).progressViewStyle(.linear).widgetAccentable()
                }
                .lineLimit(1).minimumScaleFactor(0.7)
            }
        } else {
            mushaf
        }
    }

     

     
    var context: (key: String, note: String)? {
        guard let m = entry.moment else { return nil }
        let since = now.timeIntervalSince(m.previous.time)
        var key = DhikrPick.setKey(.auto, at: now)
        if justPrayed(m) { key = "prayer" } else if m.previous.prayer == .isha && since >= 3600 && key == "e" { key = "sleep" }
        var note = name(m.next) + " " + t(m.next.time)
        if m.previous.prayer == .sunrise && since >= 15 * 60 && m.next.time.timeIntervalSince(now) > 10 * 60 {
            note = l("صلاة الضحى", "Duha prayer")
        }
        if m.next.prayer == .fajr, let maghrib = PrayerSchedule.day(for: m.previous.time, settings: s)?.slots.first(where: { $0.prayer == .maghrib })?.time {
            let lastThird = m.next.time.addingTimeInterval(-m.next.time.timeIntervalSince(maghrib) / 3)
            if now >= lastThird { note = l("قيام الليل والوتر", "Night prayer and witr") }
        }
        return (key, note)
    }

    @ViewBuilder private var time: some View {
        if let c = context {
            if circle {
                VStack(spacing: 1) {
                    Image(systemName: DhikrPick.symbol(c.key)).font(.system(size: 14, weight: .semibold))
                    Text(DhikrPick.title(c.key, arabic: ar)).font(.system(size: 10, weight: .bold))
                        .multilineTextAlignment(.center).lineLimit(2).minimumScaleFactor(0.6)
                }
                .widgetAccentable()
                .padding(4)
            } else {
                VStack(alignment: .leading, spacing: 2) {
                    Label(DhikrPick.title(c.key, arabic: ar), systemImage: DhikrPick.symbol(c.key)).font(.headline).widgetAccentable()
                    Text(c.note).font(.system(size: 15, weight: .semibold))
                }
                .lineLimit(1).minimumScaleFactor(0.7)
            }
        } else { noTimes }
    }

    @ViewBuilder private var adhkarToday: some View {
        if let c = context {
            let key = c.key == "prayer" ? DhikrPick.setKey(.auto, at: now) : c.key
            let title = DhikrPick.title(key, arabic: ar)
            if inline {
                Label(title, systemImage: DhikrPick.symbol(key))
            } else if circle {
                Image(systemName: DhikrPick.symbol(key)).font(.system(size: 24, weight: .semibold)).widgetAccentable()
            } else {
                VStack(alignment: .leading, spacing: 2) {
                    Label(title, systemImage: DhikrPick.symbol(key)).font(.system(size: 19, weight: .heavy)).widgetAccentable()
                    Text(l("اضغط للقراءة", "Tap to read")).font(.system(size: 13, weight: .semibold)).foregroundStyle(.secondary)
                }
                .lineLimit(1).minimumScaleFactor(0.7)
            }
        } else { noTimes }
    }

     

    @ViewBuilder private var nextShort: some View {
        if let m = entry.moment {
            let n = IslamText.waitTitle(m, arabic: ar)
            if inline {
                Text(n + " " + IslamText.time(m.target, settings: s))
            } else if circle {
                VStack(spacing: 0) {
                    Text(short(IslamText.title(m, arabic: ar))).font(.system(size: 13, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.6)
                    Text(t(m.target)).font(.system(size: 15, weight: .bold, design: .rounded)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6)
                }
                .widgetAccentable()
                .padding(3)
            } else {
                VStack(alignment: .leading, spacing: 0) {
                    Text(n + "  " + IslamText.time(m.target, settings: s)).font(.system(size: 20, weight: .heavy)).widgetAccentable()
                    countdown(to: m.target).font(.system(size: 17, weight: .semibold, design: .rounded)).monospacedDigit().foregroundStyle(.secondary)
                }
                .lineLimit(1).minimumScaleFactor(0.6)
            }
        } else { noTimes }
    }

    @ViewBuilder private var nextIcon: some View {
        if let m = entry.moment {
            let p = m.iqama?.prayer ?? m.next.prayer
            if circle {
                VStack(spacing: 1) {
                    Image(systemName: IslamText.symbol(p)).font(.system(size: 15, weight: .semibold))
                    Text(t(m.target)).font(.system(size: 13, weight: .bold, design: .rounded)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6)
                }
                .widgetAccentable()
            } else {
                HStack(spacing: 8) {
                    Image(systemName: IslamText.symbol(p)).font(.system(size: 26, weight: .semibold)).widgetAccentable()
                    VStack(alignment: .leading, spacing: 0) {
                        Text(IslamText.waitTitle(m, arabic: ar)).font(.headline).widgetAccentable()
                        Text(IslamText.time(m.target, settings: s)).font(.system(size: 14, weight: .semibold))
                        countdown(to: m.target).font(.system(size: 14, weight: .medium, design: .rounded)).monospacedDigit().foregroundStyle(.secondary)
                    }
                    Spacer(minLength: 0)
                }
                .lineLimit(1).minimumScaleFactor(0.7)
            }
        } else { noTimes }
    }

    @ViewBuilder private var previous: some View {
        if let m = entry.moment {
            let n = name(m.previous)
            if inline {
                Text(n + " " + IslamText.time(m.previous.time, settings: s))
            } else if circle {
                VStack(spacing: 0) {
                    Text(short(n)).font(.system(size: 11, weight: .heavy)).widgetAccentable()
                    Text(t(m.previous.time)).font(.system(size: 13, weight: .bold, design: .rounded)).monospacedDigit()
                    elapsed(m).font(.system(size: 9, weight: .semibold, design: .rounded)).monospacedDigit().multilineTextAlignment(.center)
                }
                .lineLimit(1).minimumScaleFactor(0.5)
                .padding(4)
            } else {
                VStack(alignment: .leading, spacing: 1) {
                    Text(l("الصلاة السابقة", "Previous prayer")).font(.system(size: 12, weight: .semibold)).foregroundStyle(.secondary)
                    Text(n + "  " + IslamText.time(m.previous.time, settings: s)).font(.headline).widgetAccentable()
                    HStack(spacing: 4) {
                        Text(l("منذ", "Since")).font(.system(size: 14, weight: .semibold))
                        elapsed(m).font(.system(size: 14, weight: .semibold, design: .rounded)).monospacedDigit()
                    }
                }
                .lineLimit(1).minimumScaleFactor(0.7)
            }
        } else { noTimes }
    }

    @ViewBuilder private var prevNext: some View {
        if let m = entry.moment {
            VStack(alignment: .leading, spacing: 1) {
                HStack {
                    Text(name(m.previous)); Spacer(minLength: 4); Text(t(m.previous.time)).monospacedDigit()
                }
                .font(.system(size: 13, weight: .medium)).foregroundStyle(.secondary)
                HStack {
                    Text(IslamText.waitTitle(m, arabic: ar)); Spacer(minLength: 4); Text(t(m.target)).monospacedDigit()
                }
                .font(.system(size: 16, weight: .heavy)).widgetAccentable()
                countdown(to: m.target).font(.system(size: 14, weight: .semibold, design: .rounded)).monospacedDigit()
                    .frame(maxWidth: .infinity)
                    .background(Capsule().fill(Color.white.opacity(0.22)))
            }
            .lineLimit(1).minimumScaleFactor(0.7)
        } else { noTimes }
    }

    @ViewBuilder private var counter: some View {
        if let m = entry.moment {
            let done = justPrayed(m)
            if circle {
                if done {
                    VStack(spacing: 0) {
                        Image(systemName: "checkmark").font(.system(size: 12, weight: .heavy))
                        Text(short(name(m.previous))).font(.system(size: 11, weight: .heavy))
                        elapsed(m).font(.system(size: 10, weight: .semibold, design: .rounded)).monospacedDigit().multilineTextAlignment(.center)
                    }
                    .lineLimit(1).minimumScaleFactor(0.5)
                    .widgetAccentable()
                    .padding(4)
                } else {
                    ProgressView(timerInterval: m.previous.time...max(m.previous.time, m.target), countsDown: false) {
                        Text(IslamText.waitTitle(m, arabic: ar))
                    } currentValueLabel: {
                        VStack(spacing: 0) {
                            Text(short(IslamText.title(m, arabic: ar))).font(.system(size: 10, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.6)
                            Text(t(m.target)).font(.system(size: 12, weight: .semibold, design: .rounded)).minimumScaleFactor(0.6)
                        }
                    }
                    .progressViewStyle(.circular)
                    .widgetAccentable()
                }
            } else {
                VStack(alignment: .leading, spacing: 1) {
                    if done {
                        Label(name(m.previous), systemImage: "checkmark.circle.fill").font(.headline).widgetAccentable()
                        HStack(spacing: 4) {
                            Text(l("منذ الأذان", "Since the adhan")).font(.system(size: 13, weight: .semibold))
                            elapsed(m).font(.system(size: 16, weight: .bold, design: .rounded)).monospacedDigit()
                        }
                        if let q = m.iqama {
                            Text(l("الإقامة ", "Iqama ") + t(q.time)).font(.system(size: 13, weight: .medium)).foregroundStyle(.secondary)
                        }
                    } else {
                        Text(IslamText.waitTitle(m, arabic: ar) + "  " + t(m.target)).font(.headline).widgetAccentable()
                        countdown(to: m.target).font(.system(size: 24, weight: .bold, design: .rounded)).monospacedDigit()
                    }
                }
                .lineLimit(1).minimumScaleFactor(0.7)
            }
        } else { noTimes }
    }

    @ViewBuilder private var prevNextBar: some View {
        if let m = entry.moment {
            VStack(alignment: .leading, spacing: 2) {
                HStack {
                    Text(name(m.previous)).font(.system(size: 13, weight: .medium)).foregroundStyle(.secondary)
                    Spacer(minLength: 4)
                    Text(IslamText.waitTitle(m, arabic: ar)).font(.system(size: 14, weight: .heavy)).widgetAccentable()
                }
                ProgressView(timerInterval: m.previous.time...max(m.previous.time, m.target), countsDown: false, label: { EmptyView() }, currentValueLabel: { EmptyView() })
                    .progressViewStyle(.linear)
                    .widgetAccentable()
                HStack {
                    Text(t(m.previous.time)).foregroundStyle(.secondary)
                    Spacer(minLength: 2)
                    countdown(to: m.target).multilineTextAlignment(.center).frame(maxWidth: 70)
                    Spacer(minLength: 2)
                    Text(t(m.target)).fontWeight(.bold)
                }
                .font(.system(size: 13, weight: .semibold, design: .rounded)).monospacedDigit()
            }
            .lineLimit(1).minimumScaleFactor(0.7)
        } else { noTimes }
    }

     

     
    func listDay(_ m: PrayerMoment) -> PrayerDay {
        if Calendar.current.isDate(m.next.time, inSameDayAs: m.today.date) { return m.today }
        return PrayerSchedule.day(for: m.next.time, settings: s) ?? m.today
    }

    func rows(_ slots: [PrayerSlot], next: PrayerSlot) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            ForEach(slots) { slot in
                let on = same(slot, next)
                HStack(spacing: 5) {
                    Image(systemName: on ? "circle.fill" : "circle").font(.system(size: 7, weight: .bold))
                    Text(name(slot)).font(.system(size: 15, weight: on ? .heavy : .medium))
                    Spacer(minLength: 4)
                    Text(t(slot.time)).font(.system(size: 15, weight: on ? .heavy : .medium, design: .rounded)).monospacedDigit()
                }
                .opacity(on ? 1 : 0.8)
            }
        }
        .lineLimit(1).minimumScaleFactor(0.7)
    }

    @ViewBuilder private func dayRows(_ prayers: [Prayer]) -> some View {
        if let m = entry.moment {
            rows(listDay(m).slots.filter { prayers.contains($0.prayer) }, next: m.next)
        } else { noTimes }
    }

    @ViewBuilder private var threeTimes: some View {
        if let m = entry.moment {
            let after = PrayerSchedule.upcoming(from: m.next.time, days: 2, settings: s).first
            rows([m.previous, m.next] + (after.map { [$0] } ?? []), next: m.next)
        } else { noTimes }
    }

    private func cell(_ slot: PrayerSlot, _ on: Bool) -> some View {
        HStack(spacing: 3) {
            Text(short(name(slot))).font(.system(size: 12, weight: on ? .heavy : .medium))
            Spacer(minLength: 2)
            Text(t(slot.time)).font(.system(size: 12, weight: on ? .heavy : .medium, design: .rounded)).monospacedDigit()
        }
        .lineLimit(1).minimumScaleFactor(0.6)
        .padding(.horizontal, 4).padding(.vertical, 1)
        .background(RoundedRectangle(cornerRadius: 5, style: .continuous).fill(Color.white.opacity(on ? 0.3 : 0)))
    }

    @ViewBuilder private var allTimes: some View {
        if let m = entry.moment {
            let day = listDay(m).slots
            let first: [Prayer] = [.fajr, .sunrise, .dhuhr]
            let second: [Prayer] = [.asr, .maghrib, .isha]
            HStack(spacing: 6) {
                VStack(spacing: 1) { ForEach(day.filter { first.contains($0.prayer) }) { slot in cell(slot, same(slot, m.next)) } }
                VStack(spacing: 1) { ForEach(day.filter { second.contains($0.prayer) }) { slot in cell(slot, same(slot, m.next)) } }
            }
        } else { noTimes }
    }

    @ViewBuilder private func columns(_ prayers: [Prayer]) -> some View {
        if let m = entry.moment {
            HStack(spacing: 4) {
                ForEach(listDay(m).slots.filter { prayers.contains($0.prayer) }) { slot in
                    let on = same(slot, m.next)
                    VStack(spacing: 1) {
                        Text(short(name(slot))).font(.system(size: 13, weight: on ? .heavy : .medium))
                        Text(t(slot.time)).font(.system(size: 14, weight: on ? .heavy : .medium, design: .rounded)).monospacedDigit()
                    }
                    .lineLimit(1).minimumScaleFactor(0.6)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 4)
                    .background(RoundedRectangle(cornerRadius: 7, style: .continuous).fill(Color.white.opacity(on ? 0.3 : 0)))
                }
            }
            .widgetAccentable()
        } else { noTimes }
    }

     

    @ViewBuilder private var dayDate: some View {
        let h = WText.hijriParts(now, look)
        let wd = IslamText.weekday(now, settings: s)
        if inline {
            Text(wd + " " + h.day + " " + h.month)
        } else if circle {
            VStack(spacing: -1) {
                Text(wd).font(.system(size: 10, weight: .bold)).widgetAccentable()
                Text(h.day).font(.system(size: 19, weight: .bold, design: .rounded))
                Text(h.month).font(.system(size: 8, weight: .semibold))
            }
            .lineLimit(1).minimumScaleFactor(0.5)
            .padding(3)
        } else {
            VStack(alignment: .leading, spacing: 1) {
                Text(wd).font(.system(size: 19, weight: .heavy)).widgetAccentable()
                Text(h.day + " " + h.month + " " + h.year).font(.system(size: 14, weight: .semibold))
                Text(IslamText.gregorian(now, settings: s)).font(.system(size: 12)).foregroundStyle(.secondary)
            }
            .lineLimit(1).minimumScaleFactor(0.7)
        }
    }

    @ViewBuilder private var dayNumber: some View {
        let h = WText.hijriParts(now, look)
        if circle {
            VStack(spacing: -3) {
                Text(h.day).font(.system(size: 26, weight: .heavy, design: .rounded))
                Text(h.month).font(.system(size: 9, weight: .semibold))
            }
            .lineLimit(1).minimumScaleFactor(0.5)
            .widgetAccentable()
            .padding(3)
        } else {
            HStack(spacing: 8) {
                Text(h.day).font(.system(size: 40, weight: .heavy, design: .rounded)).widgetAccentable()
                VStack(alignment: .leading, spacing: 0) {
                    Text(h.month).font(.system(size: 18, weight: .bold))
                    Text(h.year).font(.system(size: 13, weight: .medium)).foregroundStyle(.secondary)
                }
                Spacer(minLength: 0)
            }
            .lineLimit(1).minimumScaleFactor(0.6)
        }
    }

    @ViewBuilder private var weekday: some View {
        let wd = IslamText.weekday(now, settings: s)
        let font: Font = ar ? .custom("DiwanMishafi", size: circle ? 17 : 34) : .custom("SnellRoundhand-Bold", size: circle ? 15 : 30)
        if circle {
            Text(wd).font(font).lineLimit(1).minimumScaleFactor(0.4).widgetAccentable().padding(4)
        } else {
            VStack(spacing: 0) {
                Text(wd).font(font).lineLimit(1).minimumScaleFactor(0.5).widgetAccentable()
                Text(IslamText.hijri(now, settings: s)).font(.system(size: 12, weight: .semibold)).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.7)
            }
            .frame(maxWidth: .infinity)
        }
    }

    @ViewBuilder private var datePrevNext: some View {
        if let m = entry.moment {
            VStack(alignment: .leading, spacing: 2) {
                Text(IslamText.hijri(now, settings: s)).font(.system(size: 13, weight: .semibold)).foregroundStyle(.secondary)
                HStack(alignment: .top) {
                    VStack(alignment: .leading, spacing: 0) {
                        Text(name(m.previous)).font(.system(size: 13, weight: .medium)).foregroundStyle(.secondary)
                        Text(t(m.previous.time)).font(.system(size: 16, weight: .semibold, design: .rounded)).monospacedDigit()
                    }
                    Spacer(minLength: 6)
                    VStack(alignment: .trailing, spacing: 0) {
                        Text(IslamText.waitTitle(m, arabic: ar)).font(.system(size: 13, weight: .heavy))
                        Text(t(m.target)).font(.system(size: 16, weight: .heavy, design: .rounded)).monospacedDigit()
                    }
                    .widgetAccentable()
                }
            }
            .lineLimit(1).minimumScaleFactor(0.7)
        } else { noTimes }
    }

    @ViewBuilder private var dateNext: some View {
        if let m = entry.moment {
            VStack(alignment: .leading, spacing: 1) {
                Text(IslamText.hijri(now, settings: s)).font(.system(size: 13, weight: .semibold)).foregroundStyle(.secondary)
                Text(IslamText.waitTitle(m, arabic: ar) + "  " + IslamText.time(m.target, settings: s)).font(.headline).widgetAccentable()
                countdown(to: m.target).font(.system(size: 17, weight: .bold, design: .rounded)).monospacedDigit()
            }
            .lineLimit(1).minimumScaleFactor(0.7)
        } else { noTimes }
    }

    @ViewBuilder private var moon: some View {
        let h = WText.hijriParts(now, look)
        let phase = MoonPhase(date: now)
        if circle {
            VStack(spacing: 0) {
                Image(systemName: phase.symbol).font(.system(size: 19, weight: .regular)).environment(\.layoutDirection, .leftToRight)
                Text(h.day).font(.system(size: 13, weight: .bold, design: .rounded))
            }
            .widgetAccentable()
        } else {
            HStack(spacing: 10) {
                Image(systemName: phase.symbol).font(.system(size: 34, weight: .regular)).environment(\.layoutDirection, .leftToRight).widgetAccentable()
                VStack(alignment: .leading, spacing: 0) {
                    Text(h.day + " " + h.month).font(.headline).widgetAccentable()
                    Text(phase.name(arabic: ar)).font(.system(size: 14, weight: .semibold))
                    Text(l("الإضاءة ", "Lit ") + num(phase.percent) + "%").font(.system(size: 12)).foregroundStyle(.secondary)
                }
                Spacer(minLength: 0)
            }
            .lineLimit(1).minimumScaleFactor(0.7)
        }
    }

     

     
    @ViewBuilder private func arabicLine(_ text: String, font: Font) -> some View {
        if inline {
            Text(text)
        } else {
            Text(text).font(font)
                .multilineTextAlignment(.center).lineLimit(2).minimumScaleFactor(0.5)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .environment(\.layoutDirection, .rightToLeft)
                .widgetAccentable()
        }
    }

    var shortAyah: DailyAyah? {
        let list = (DailyContent.shared?.ayat ?? []).filter { $0.ar.count <= 80 }
        guard !list.isEmpty else { return nil }
        return list[LockText.slot(now, minutes: 60) % list.count]
    }

    @ViewBuilder private var ayat: some View {
        if let a = shortAyah {
            VStack(spacing: 1) {
                Text("﴿" + a.ar + "﴾").font(.system(size: 15, weight: .medium))
                    .multilineTextAlignment(.center).lineLimit(3).minimumScaleFactor(0.5)
                    .environment(\.layoutDirection, .rightToLeft)
                    .widgetAccentable()
                Text(surahName(a.s) + " " + num(a.a)).font(.system(size: 10, weight: .semibold)).foregroundStyle(.secondary).lineLimit(1)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        } else { Text("—") }
    }

    @ViewBuilder private var myAdhkar: some View {
        let items = entry.tasbih.items
        if items.isEmpty {
            Text(l("أضف أذكارك في عدّاد التسبيح", "Add your phrases in the tasbih counter")).font(.system(size: 14, weight: .semibold))
        } else {
            let item = items[LockText.slot(now, minutes: 30) % items.count]
            VStack(spacing: 1) {
                Text(item.t).font(.system(size: 18, weight: .semibold))
                    .multilineTextAlignment(.center).lineLimit(2).minimumScaleFactor(0.5)
                    .environment(\.layoutDirection, .rightToLeft)
                    .widgetAccentable()
                Text("×" + num(item.target)).font(.system(size: 11, weight: .semibold, design: .rounded)).foregroundStyle(.secondary)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
    }

    @ViewBuilder private var personal: some View {
        let state = WidgetExtraStore.load()
        let p = state.personal
        if p.type == "verse", let text = WidgetExtraContent.shared?.ayahs[p.verse] {
            personalText(text, l("الآية", "Verse") + " " + p.verse)
        } else if p.type == "dua", let dua = WidgetExtraContent.shared?.duas[p.dua] {
            personalText(WidgetExtraContract.dhikrDisplay(dua.text, marks: state.marks(for: "personal")), dua.title)
        } else if p.type == "text", !p.text.isEmpty {
            personalText(WidgetExtraContract.dhikrDisplay(p.text, marks: state.marks(for: "personal")), p.title)
        } else {
            Text(l("اختر المحتوى من صفحة الودجات", "Pick it on the widgets page")).font(.system(size: 14, weight: .semibold))
        }
    }

    private func personalText(_ text: String, _ caption: String) -> some View {
        VStack(spacing: 1) {
            Text(text).font(.system(size: 15, weight: .medium))
                .multilineTextAlignment(.center).lineLimit(caption.isEmpty ? 3 : 2).minimumScaleFactor(0.5)
                .environment(\.layoutDirection, .rightToLeft)
                .widgetAccentable()
            if !caption.isEmpty {
                Text(caption).font(.system(size: 10, weight: .semibold)).foregroundStyle(.secondary).lineLimit(1)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}

 

enum LockText {
     
    static func slot(_ date: Date, minutes: Int) -> Int {
        let c = Calendar.current.dateComponents([.hour, .minute], from: date)
        let perDay = 1440 / minutes
        return DailyContent.dayNumber(date, timeZone: .current) * perDay + ((c.hour ?? 0) * 60 + (c.minute ?? 0)) / minutes
    }

    static func pick(_ list: [String], at date: Date, minutes: Int) -> String { list[slot(date, minutes: minutes) % list.count] }

    static let adhkar = [
        "سبحان الله وبحمده", "سبحان الله العظيم", "لا إله إلا الله وحده لا شريك له", "الحمد لله",
        "الله أكبر", "لا حول ولا قوة إلا بالله", "أستغفر الله وأتوب إليه", "اللهم صل وسلم على نبينا محمد",
        "سبحان الله والحمد لله ولا إله إلا الله والله أكبر", "حسبي الله ونعم الوكيل",
        "رضيت بالله ربا وبالإسلام دينا وبمحمد نبيا", "لا إله إلا أنت سبحانك إني كنت من الظالمين"]

    static let duas = [
        "رب زدني علما", "رب اشرح لي صدري", "ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار",
        "رب اجعلني مقيم الصلاة ومن ذريتي", "اللهم إنك عفو تحب العفو فاعف عني", "يا مقلب القلوب ثبت قلبي على دينك",
        "اللهم أعني على ذكرك وشكرك وحسن عبادتك", "اللهم إني أسألك العفو والعافية", "ربنا تقبل منا إنك أنت السميع العليم",
        "رب لا تذرني فردا وأنت خير الوارثين", "اللهم آت نفسي تقواها وزكها أنت خير من زكاها", "ربنا اغفر لي ولوالدي وللمؤمنين"]
}

 
struct MoonPhase {
    let age: Double
    static let synodic = 29.530588853

    init(date: Date) {
        var a = date.timeIntervalSince(Date(timeIntervalSince1970: 947_182_440)) / 86_400
        a = a.truncatingRemainder(dividingBy: MoonPhase.synodic)
        age = a < 0 ? a + MoonPhase.synodic : a
    }

    var index: Int { Int((age / MoonPhase.synodic * 8).rounded()) % 8 }
    var percent: Int { Int(((1 - cos(2 * Double.pi * age / MoonPhase.synodic)) / 2 * 100).rounded()) }

    var symbol: String {
        ["moonphase.new.moon", "moonphase.waxing.crescent", "moonphase.first.quarter", "moonphase.waxing.gibbous",
         "moonphase.full.moon", "moonphase.waning.gibbous", "moonphase.last.quarter", "moonphase.waning.crescent"][index]
    }

    func name(arabic: Bool) -> String {
        let ar = ["محاق", "هلال", "تربيع أول", "أحدب متزايد", "بدر", "أحدب متناقص", "تربيع أخير", "هلال متناقص"]
        let en = ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"]
        return FawzText.tr(arabic, ar[index], en[index])
    }
}

 
 
enum MushafPage {
    static let starts: [Int] = [1,8,13,24,32,37,45,56,65,69,77,84,91,96,101,109,113,120,127,134,142,149,153,161,171,177,184,189,194,198,204,210,218,223,227,232,238,241,245,253,256,260,264,267,272,277,282,289,290,294,303,309,316,323,331,339,346,355,364,371,377,385,394,402,409,415,426,434,442,447,451,459,467,474,480,488,494,500,505,508,513,517,520,527,531,538,545,553,559,568,573,580,585,588,595,599,607,615,621,628,634,641,648,656,664,669,672,675,679,683,687,693,701,706,711,715,720,727,734,740,747,753,760,765,773,778,783,790,798,808,817,825,834,842,849,858,863,871,880,884,891,900,908,914,920,927,932,936,941,947,955,966,977,985,992,998,1006,1012,1022,1028,1036,1042,1050,1059,1075,1085,1092,1098,1104,1110,1114,1118,1125,1133,1142,1150,1161,1169,1177,1186,1194,1201,1206,1213,1222,1230,1236,1242,1249,1256,1262,1267,1272,1276,1283,1290,1297,1304,1308,1315,1322,1329,1335,1342,1347,1353,1358,1365,1371,1379,1385,1390,1398,1407,1418,1426,1435,1443,1453,1462,1471,1479,1486,1493,1502,1511,1519,1527,1536,1545,1555,1562,1571,1582,1591,1601,1611,1619,1627,1634,1640,1649,1660,1666,1675,1683,1692,1700,1708,1713,1721,1726,1736,1742,1750,1756,1761,1769,1775,1784,1793,1803,1818,1834,1854,1873,1893,1908,1916,1928,1936,1944,1956,1966,1974,1981,1989,1995,2004,2012,2020,2030,2037,2047,2057,2068,2079,2088,2096,2105,2116,2126,2134,2145,2156,2161,2168,2175,2186,2194,2202,2215,2224,2238,2251,2262,2276,2289,2302,2315,2327,2346,2361,2386,2400,2413,2425,2436,2447,2462,2474,2484,2494,2508,2519,2528,2541,2556,2565,2574,2585,2596,2601,2611,2619,2626,2634,2642,2651,2660,2668,2674,2691,2701,2716,2733,2748,2763,2778,2792,2802,2812,2819,2823,2828,2835,2845,2850,2853,2858,2867,2876,2888,2899,2911,2923,2933,2952,2972,2993,3016,3044,3069,3092,3116,3139,3160,3173,3182,3195,3204,3215,3223,3236,3248,3258,3266,3274,3281,3288,3296,3303,3312,3323,3330,3337,3347,3355,3364,3371,3379,3386,3393,3404,3415,3425,3434,3442,3451,3460,3470,3481,3489,3498,3504,3515,3524,3534,3540,3549,3556,3564,3569,3577,3584,3588,3596,3607,3614,3621,3629,3638,3646,3655,3664,3672,3679,3691,3699,3705,3718,3733,3746,3760,3776,3789,3813,3840,3865,3891,3915,3942,3971,3987,3997,4013,4032,4054,4064,4069,4080,4090,4099,4106,4115,4126,4133,4141,4150,4159,4167,4174,4183,4192,4200,4211,4219,4230,4239,4248,4257,4265,4273,4283,4288,4295,4304,4317,4324,4336,4348,4359,4373,4386,4399,4415,4433,4454,4474,4487,4496,4506,4516,4525,4531,4539,4546,4557,4565,4575,4584,4593,4599,4607,4612,4617,4624,4631,4646,4666,4682,4706,4727,4750,4767,4785,4811,4829,4853,4874,4896,4920,4943,4971,4996,5030,5056,5079,5087,5094,5100,5105,5111,5116,5126,5130,5136,5143,5151,5156,5162,5169,5178,5186,5193,5200,5209,5218,5223,5230,5237,5242,5254,5268,5288,5314,5332,5359,5386,5416,5430,5448,5461,5476,5495,5514,5543,5571,5597,5617,5642,5673,5703,5729,5759,5799,5830,5853,5882,5909,5932,5959,5990,6016,6042,6068,6093,6119,6136,6152,6177,6194,6208,6222]
    static var count: Int { starts.count }

    static func page(of g: Int) -> Int {
        var lo = 0, hi = starts.count - 1
        while lo < hi {
            let mid = (lo + hi + 1) / 2
            if starts[mid] <= g { lo = mid } else { hi = mid - 1 }
        }
        return lo + 1
    }
}
