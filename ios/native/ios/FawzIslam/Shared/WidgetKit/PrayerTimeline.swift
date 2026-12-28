import Foundation
import WidgetKit

struct PrayerEntry: TimelineEntry {
    let date: Date
    let settings: IslamSettings
    let moment: PrayerMoment?

    init(date: Date, settings: IslamSettings) {
        self.date = date
        self.settings = settings
        moment = PrayerSchedule.moment(at: date, settings: settings)
    }

     
    static var preview: PrayerEntry {
        var s = IslamSettingsStore.load()
        if !s.hasLocation {
            s.latitude = 24.2075; s.longitude = 55.7447
            s.placeName = s.t("الإمارات", "UAE")
        }
        return PrayerEntry(date: Date(), settings: s)
    }
}

 
 
struct PrayerProvider: TimelineProvider {
    func placeholder(in context: Context) -> PrayerEntry { .preview }

    func getSnapshot(in context: Context, completion: @escaping (PrayerEntry) -> Void) {
        let settings = IslamSettingsStore.load()
        completion(!settings.hasLocation && context.isPreview ? .preview : PrayerEntry(date: Date(), settings: settings))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<PrayerEntry>) -> Void) {
        let settings = IslamSettingsStore.load()
        let now = Date()
        guard settings.hasLocation else {
            completion(Timeline(entries: [PrayerEntry(date: now, settings: settings)], policy: .after(now.addingTimeInterval(30 * 60))))
            return
        }
         
         
        let horizon = now.addingTimeInterval(12 * 3600)
        let step: TimeInterval = 600
        let firstStep = (now.timeIntervalSince1970 / step).rounded(.up) * step
        var dates: Set<Date> = [now]
        var t = firstStep
        while t < horizon.timeIntervalSince1970 { dates.insert(Date(timeIntervalSince1970: t)); t += step }
        for slot in PrayerSchedule.upcoming(from: now, days: 2, settings: settings) where slot.time < horizon {
            dates.insert(slot.time)
        }
        let entries = dates.sorted().map { PrayerEntry(date: $0, settings: settings) }
        completion(Timeline(entries: entries, policy: .atEnd))
    }
}

 
struct DailyEntry: TimelineEntry {
    let date: Date
    let settings: IslamSettings
}

struct DailyProvider: TimelineProvider {
    func placeholder(in context: Context) -> DailyEntry { DailyEntry(date: Date(), settings: IslamSettingsStore.load()) }

    func getSnapshot(in context: Context, completion: @escaping (DailyEntry) -> Void) {
        completion(DailyEntry(date: Date(), settings: IslamSettingsStore.load()))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<DailyEntry>) -> Void) {
        let settings = IslamSettingsStore.load()
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = settings.timeZone
        let now = Date()
        let tomorrow = calendar.date(byAdding: .day, value: 1, to: calendar.startOfDay(for: now)) ?? now.addingTimeInterval(86_400)
        completion(Timeline(entries: [DailyEntry(date: now, settings: settings), DailyEntry(date: tomorrow.addingTimeInterval(60), settings: settings)],
                            policy: .after(tomorrow.addingTimeInterval(60))))
    }
}
