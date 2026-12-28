import Foundation

 
 
 
 
struct DailyAyah: Codable, Equatable {
    let s: Int
    let a: Int
     
    let to: Int?
    let surahAr: String
    let surahEn: String
    let ar: String
     
    let en: String?

    var ref: String { (to ?? a) > a ? "\(s):\(a)-\(to ?? a)" : "\(s):\(a)" }
    var url: URL? { URL(string: "\(FawzIslamShared.urlScheme)://quran/\(s):\(a)") }
}

struct DailyHadith: Codable, Equatable {
    let n: Int
    let ar: String
    let grade: String
    let gradeEn: String
    let en: String?

    var url: URL? { URL(string: "\(FawzIslamShared.urlScheme)://hadith/\(n)") }
}

struct DhikrItem: Codable, Equatable {
     
    let t: String
     
    let n: Int
    let en: String?
    let ci: Int
    let zi: Int
}

struct DailyContent: Codable {
    let ayat: [DailyAyah]
    let hadith: [DailyHadith]
     
    let adhkar: [String: [DhikrItem]]?
     
    let surahs: [[SurahField]]?

    enum SurahField: Codable, Equatable {
        case text(String), number(Int)
        init(from decoder: Decoder) throws {
            let c = try decoder.singleValueContainer()
            if let n = try? c.decode(Int.self) { self = .number(n) } else { self = .text(try c.decode(String.self)) }
        }
        func encode(to encoder: Encoder) throws {
            var c = encoder.singleValueContainer()
            switch self { case .text(let s): try c.encode(s); case .number(let n): try c.encode(n) }
        }
        var text: String { if case .text(let s) = self { return s }; return "" }
        var number: Int { if case .number(let n) = self { return n }; return 0 }
    }

    static let shared: DailyContent? = {
        guard let url = Bundle.main.url(forResource: "daily-content", withExtension: "json"),
              let data = try? Data(contentsOf: url) else { return nil }
        return try? JSONDecoder().decode(DailyContent.self, from: data)
    }()

     
    static func dayNumber(_ date: Date, timeZone: TimeZone) -> Int {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = timeZone
        let c = calendar.dateComponents([.year, .month, .day], from: date)
        var utc = Calendar(identifier: .gregorian)
        utc.timeZone = TimeZone(identifier: "UTC")!
        let start = utc.date(from: DateComponents(year: c.year, month: c.month, day: c.day)) ?? date
        return Int((start.timeIntervalSince1970 / 86_400).rounded())
    }

    func ayah(for date: Date, timeZone: TimeZone) -> DailyAyah? {
        guard !ayat.isEmpty else { return nil }
        return ayat[((Self.dayNumber(date, timeZone: timeZone) % ayat.count) + ayat.count) % ayat.count]
    }

    func hadith(for date: Date, timeZone: TimeZone) -> DailyHadith? {
        guard !hadith.isEmpty else { return nil }
        return hadith[((Self.dayNumber(date, timeZone: timeZone) % hadith.count) + hadith.count) % hadith.count]
    }

    func dhikrSet(_ key: String) -> [DhikrItem] { adhkar?[key] ?? [] }

    func surahName(_ s: Int, arabic: Bool) -> String {
        guard let row = surahs?[safe: s - 1], row.count >= 2 else { return "\(s)" }
        let en = row[1].text
        return arabic || en.isEmpty ? row[0].text : en
    }

    func ayahCount(_ s: Int) -> Int { surahs?[safe: s - 1]?[safe: 2]?.number ?? 0 }

     
    func index(surah s: Int, ayah a: Int) -> Int {
        guard let surahs, s >= 1, s <= surahs.count else { return 0 }
        var n = 0
        for i in 0..<(s - 1) { n += surahs[i][safe: 2]?.number ?? 0 }
        return n + max(1, min(a, ayahCount(s)))
    }
}

extension Array {
    subscript(safe i: Int) -> Element? { indices.contains(i) ? self[i] : nil }
}
