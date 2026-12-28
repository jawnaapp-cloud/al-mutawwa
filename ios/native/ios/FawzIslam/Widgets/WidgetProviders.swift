import AppIntents
import SwiftUI
import WidgetKit

 
 
 

protocol StyledIntent: WidgetConfigurationIntent {
    var style: WidgetStyleChoice { get }
    var dhikrSet: WDhikrSet { get }
}

extension StyleIntent: StyledIntent { var dhikrSet: WDhikrSet { .auto } }
extension DhikrIntent: StyledIntent { var dhikrSet: WDhikrSet { adhkar } }

struct FawzEntry: TimelineEntry {
    let date: Date
    var choice: WidgetStyleChoice
     
    var settings: IslamSettings
    var prefs: WidgetPrefs
    let progress: WidgetProgress
    let tasbih: TasbihState
    var dhikrSet: WDhikrSet
    let dhikrStep: Int
    var moment: PrayerMoment?

    init(date: Date, choice: WidgetStyleChoice, dhikrSet: WDhikrSet = .auto) {
        self.date = date
        self.choice = choice
        var s = IslamSettingsStore.load()
        if !s.hasLocation {
            s.latitude = 24.05
            s.longitude = 55.78
            s.placeName = s.t("الإمارات", "UAE")
        }
        settings = s
        prefs = WidgetStore.prefs()
        progress = WidgetStore.progress()
        tasbih = WidgetStore.tasbih()
        self.dhikrSet = dhikrSet
        dhikrStep = WidgetStore.dhikrStep()
        moment = PrayerSchedule.moment(at: date, settings: s)
    }

     
     
     
    func kind(_ id: String) -> FawzEntry {
        guard let k = prefs.kinds?[id] else { return self }
        var e = self
        if let v = k.theme { e.prefs.theme = v }
        if let v = k.image { e.prefs.image = v }
        if let v = k.digits { e.prefs.digits = v }
        if let v = k.accent {
            if v == "custom" { if e.choice.accent == .app { e.prefs.accentHex = k.hex } }
            else { e.prefs.accent = v }
        }
        if e.choice.textSize == .m, let v = k.size, let t = WTextSize(rawValue: v) { e.choice.textSize = t }
        if e.choice.mode == .auto, let v = k.mode, let t = WMode(rawValue: v) { e.choice.mode = t }
        if e.choice.occasion == .auto, let v = k.occasion, let t = WOccasion(rawValue: v) { e.choice.occasion = t }
        if e.dhikrSet == .auto, let v = k.dhikr, let t = WDhikrSet(rawValue: v) { e.dhikrSet = t }
        e.prefs.show = k.show
        e.prefs.opacity = k.opacity
        e.prefs.list = k.list
        if let v = k.bg { e.prefs.bgHex = v }  
        if let v = k.spot { e.prefs.spot = v }
        var s = e.settings, again = false
        if let c = k.clock, c == "12" || c == "24" { s.clock = c }
        if k.show?["iqama"] == false { s.iqamaOn = false; again = true }
        if k.show?["city"] == false { s.placeName = nil }
        e.settings = s
        if again { e.moment = PrayerSchedule.moment(at: date, settings: s) }
        return e
    }
}

enum FawzSchedule {
     
    case minute
     
    case prayer
     
    case halfHour
     
    case daily
}

struct FawzProvider<I: StyledIntent>: AppIntentTimelineProvider {
    typealias Intent = I
    typealias Entry = FawzEntry
    let schedule: FawzSchedule

    func placeholder(in context: Context) -> FawzEntry {
        var c = WidgetStyleChoice()
        c.family = context.family  
        return FawzEntry(date: Date(), choice: c)
    }

     
    private func style(_ configuration: I, _ context: Context) -> WidgetStyleChoice {
        var c = configuration.style
        c.family = context.family
        return c
    }

    func snapshot(for configuration: I, in context: Context) async -> FawzEntry {
        FawzEntry(date: Date(), choice: style(configuration, context), dhikrSet: configuration.dhikrSet)
    }

    func timeline(for configuration: I, in context: Context) async -> Timeline<FawzEntry> {
        let now = Date()
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = .current
        let midnight = calendar.date(byAdding: .day, value: 1, to: calendar.startOfDay(for: now)) ?? now.addingTimeInterval(86_400)
        var dates: Set<Date> = [now]
        let policy: TimelineReloadPolicy
        switch schedule {
        case .prayer:
            let horizon = now.addingTimeInterval(12 * 3600)
            add(step: 600, from: now, until: horizon, to: &dates)
             
            if (WidgetStore.prefs().kinds ?? [:]).values.contains(where: { $0.show?["seconds"] == false }) {
                add(step: 60, from: now, until: now.addingTimeInterval(3 * 3600), to: &dates)
            }
            for slot in PrayerSchedule.upcoming(from: now, days: 2, settings: FawzEntry(date: now, choice: configuration.style).settings)
            where slot.time < horizon { dates.insert(slot.time) }
            for t in Iqama.upcoming(from: now, days: 2, settings: FawzEntry(date: now, choice: configuration.style).settings) where t < horizon { dates.insert(t) }  
            if midnight < horizon { dates.insert(midnight.addingTimeInterval(1)) }
            policy = .atEnd
        case .minute:
            add(step: 60, from: now, until: now.addingTimeInterval(2 * 3600), to: &dates)
            policy = .atEnd
        case .halfHour:
            let horizon = now.addingTimeInterval(12 * 3600)
            add(step: 1800, from: now, until: horizon, to: &dates)
            policy = .atEnd
        case .daily:
            dates.insert(midnight.addingTimeInterval(1))
            policy = .after(midnight.addingTimeInterval(60))
        }
        let choice = style(configuration, context)
        let entries = dates.sorted().map { FawzEntry(date: $0, choice: choice, dhikrSet: configuration.dhikrSet) }
        return Timeline(entries: entries, policy: policy)
    }

    private func add(step: TimeInterval, from now: Date, until horizon: Date, to dates: inout Set<Date>) {
        var t = (now.timeIntervalSince1970 / step).rounded(.up) * step
        while t < horizon.timeIntervalSince1970 {
            dates.insert(Date(timeIntervalSince1970: t))
            t += step
        }
    }
}

 

struct TasbihTapIntent: AppIntent {
    static var title: LocalizedStringResource = "تسبيحة · Count one"
    static var isDiscoverable: Bool { false }

    func perform() async throws -> some IntentResult {
        var state = WidgetStore.tasbih()
        state.tap()
        WidgetStore.saveTasbih(state)
        return .result()
    }
}

struct TasbihNextIntent: AppIntent {
    static var title: LocalizedStringResource = "الذكر التالي · Next phrase"
    static var isDiscoverable: Bool { false }

    func perform() async throws -> some IntentResult {
        var state = WidgetStore.tasbih()
        state.nextPhrase()
        WidgetStore.saveTasbih(state)
        return .result()
    }
}

struct DhikrNextIntent: AppIntent {
    static var title: LocalizedStringResource = "الذكر التالي · Next dhikr"
    static var isDiscoverable: Bool { false }

    func perform() async throws -> some IntentResult {
        WidgetStore.setDhikrStep(WidgetStore.dhikrStep() + 1)
        return .result()
    }
}
