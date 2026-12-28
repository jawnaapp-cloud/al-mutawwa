import Foundation
import FawzPrayerModel

 
final class AuthorityTimes: Decodable {
    let v: Int
    let zone: String
    let lat: Double
    let lon: Double
    let params: [Double]
    let ranges: [[String]]?
    let ramadan: [[String]]
    let offsets: [String: [[Double]]]
    let years: [String: [String: Int]]
    struct Emirates: Decodable { let first: Int; let last: Int; let mode: Int; let schedules: [String:Data] }
    let uae: Emirates?
    private static let models = NSCache<NSString, AuthorityTimes>()

    static func read(_ text: String?) -> AuthorityTimes? {
        guard let text, !text.isEmpty, text.utf8.count <= 240_000 else { return nil }
        if let cached = models.object(forKey: text as NSString) { return cached }
        guard let parsed = try? JSONDecoder().decode(AuthorityTimes.self, from: Data(text.utf8)),
              parsed.v == 1, (parsed.params.count == 13 || parsed.uae != nil), TimeZone(identifier: parsed.zone) != nil else { return nil }
        models.countLimit = 3
        models.setObject(parsed, forKey: text as NSString)
        return parsed
    }

    private static var utc: Calendar {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(secondsFromGMT: 0)!
        return calendar
    }

    func zone(at instant: Date) -> TimeZone {
        let calendar = Self.utc
        let year = calendar.component(.year, from: instant)
        let day = (calendar.ordinality(of: .day, in: .year, for: instant) ?? 1) - 1
        if let changes = offsets[String(year)],
           let change = changes.last(where: { $0.count == 2 && Int($0[0]) <= day }),
           let fixed = TimeZone(secondsFromGMT: Int((change[1] * 3600).rounded())) { return fixed }
        return TimeZone(identifier: zone) ?? calendar.timeZone
    }

    func times(_ parts: DateComponents, adjustments: [String:Int]) -> [Date]? {
        guard let y = parts.year, let m = parts.month, let d = parts.day,
              let midnight = Self.utc.date(from: DateComponents(year:y, month:m, day:d)) else { return nil }
        let date = String(format: "%04d-%02d-%02d", y, m, d)
        let day = (Self.utc.ordinality(of: .day, in: .year, for: midnight) ?? 1) - 1
        let noon = midnight.addingTimeInterval(43200)
        let offset = zone(at:noon).secondsFromGMT(for:noon)
        func containsDate(_ periods: [[String]]) -> Bool {
            periods.contains { $0.count == 2 && $0[0] <= date && date <= $0[1] }
        }
        func instants(_ minutes: [Int]) -> [Date]? {
            guard minutes.count == 6, minutes.allSatisfy({ $0 >= 0 }) else { return nil }
            let keys = ["fajr","sunrise","dhuhr","asr","maghrib","isha"]
            return minutes.enumerated().map { i, minute in
                let next = i == 5 && minute < minutes[4] ? 1440 : 0
                return midnight.addingTimeInterval(TimeInterval((minute + (adjustments[keys[i]] ?? 0) + next)*60 - offset))
            }
        }
        if let uae {
            let span = uae.last - uae.first
            guard span > 0 else { return nil }
            let year = uae.mode == 3 ? uae.first : (uae.mode == 2 ? uae.first + ((y-uae.first)%span + span)%span : min(y,uae.last-1))
            guard let table = uae.schedules[String(year)], table.count == 4464 else { return nil }
            let start = ((m-1)*31 + d-1)*12
            return instants((0..<6).map { Int(table[start + $0*2]) | (Int(table[start + $0*2 + 1]) << 8) })
        }
        var base = [Int32](repeating: -1, count: 6)
        fawz_predict(Int32(y),Int32(m),Int32(d),lat,lon,params,Double(offset)/3600,containsDate(ramadan) ? 1 : 0,&base)
        var minutes = base.map(Int.init)
        if let edits = years[String(y)], ranges.map(containsDate) ?? true {
            for i in minutes.indices {
                let edit = edits[String(day * 10 + i)] ?? 0
                if edit >= 10000 { minutes[i] = edit - 10000 }
                else if minutes[i] >= 0 { minutes[i] += edit }
            }
            if minutes[4] < minutes[3] { minutes = base.map(Int.init) }
        }
        return instants(minutes)
    }
}
