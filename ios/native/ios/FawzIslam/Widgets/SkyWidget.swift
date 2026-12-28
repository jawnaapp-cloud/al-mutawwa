import SwiftUI
import UIKit
import WidgetKit

 
 
 
 
 
 

struct SkyPrayerWidget: Widget {
    let kind = "FawzSkyPrayer"
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: kind, intent: StyleIntent.self, provider: FawzProvider<StyleIntent>(schedule: .prayer)) { entry in
            SkyPrayerView(entry: entry.kind("sky"))
        }
        .configurationDisplayName("سماء الصلاة · Prayer sky")
        .description("الصلاة القادمة على سماء تتبدل مع الوقت · The next prayer on a sky that changes through the day.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}

struct SkyPrayerBundle: WidgetBundle {
    var body: some Widget { SkyPrayerWidget() }
}

enum SkyArt {
    static let minute: TimeInterval = 60, hour: TimeInterval = 3600

    static func time(_ day: PrayerDay?, _ p: Prayer) -> Date? { day?.slots.first(where: { $0.prayer == p })?.time }

     
     
    static func band(_ day: PrayerDay?, _ now: Date) -> String {
        guard let fajr = time(day, .fajr), let sunrise = time(day, .sunrise), let dhuhr = time(day, .dhuhr),
              let asr = time(day, .asr), let maghrib = time(day, .maghrib), maghrib > fajr else {
            let h = Calendar.current.component(.hour, from: now)
            if h < 5 || h >= 18 { return "night" }
            if h < 6 { return "dawn" }
            if h < 9 { return "morning" }
            if h < 12 { return "forenoon" }
            if h < 15 { return "noon" }
            if h < 17 { return "afternoon" }
            return "sunset"
        }
        if now >= maghrib || now < fajr { return "night" }
        let dawnEnd = sunrise.addingTimeInterval(30 * minute)
        if now < dawnEnd { return "dawn" }
        if now < dawnEnd.addingTimeInterval(3 * hour) && now < dhuhr.addingTimeInterval(-hour) { return "morning" }
        if now < dhuhr.addingTimeInterval(-hour) { return "forenoon" }
        if now < asr { return "noon" }
        if now < maghrib.addingTimeInterval(-hour) { return "afternoon" }
        return "sunset"
    }

     
    static func rnd(_ seed: Int64, _ i: Int) -> Double {
        var x = UInt64(bitPattern: seed) &* 374761393 &+ UInt64(bitPattern: Int64(i)) &* 668265263
        x = (x ^ (x >> 13)) &* 1274126177
        x = x ^ (x >> 16)
        return Double(x & 0xFFFFFF) / Double(0x1000000)
    }

    static func image(_ name: String) -> UIImage? {
        for ext in ["png", "jpg", "jpeg"] {
            if let path = Bundle.main.path(forResource: name, ofType: ext), let img = UIImage(contentsOfFile: path) { return img }
        }
        return nil
    }

    struct Sprite: Identifiable {
        let id: Int
        let image: UIImage
        let x: CGFloat, y: CGFloat, w: CGFloat, h: CGFloat
        let alpha: Double
    }

    static func sprites(band: String, day: PrayerDay?, now: Date, size: CGSize) -> [Sprite] {
        let w = size.width, h = size.height, m = min(w, h)
        let wide = w / max(1, h) >= 1.45
        let ms = Int64(now.timeIntervalSince1970 * 1000)
        let slot = ms / 900_000, dayN = ms / 86_400_000
        var out: [Sprite] = []
         
        if let sunrise = time(day, .sunrise), let maghrib = time(day, .maghrib), let fajr = time(day, .fajr), maghrib > sunrise {
            var pr: Double? = nil
            var name = "fawz_sun", k: CGFloat = 0.17
            if now >= sunrise && now < maghrib {
                pr = now.timeIntervalSince(sunrise) / maghrib.timeIntervalSince(sunrise)
            } else if band == "night" {
                let start = now >= maghrib ? maghrib : maghrib.addingTimeInterval(-86_400)
                let end = now >= maghrib ? fajr.addingTimeInterval(86_400) : fajr
                pr = now.timeIntervalSince(start) / max(1, end.timeIntervalSince(start))
                name = "fawz_moon"; k = 0.14
            }
            if let p0 = pr, let img = image(name) {
                let p = max(0, min(1, p0)), s = m * k
                out.append(Sprite(id: 1000, image: img, x: CGFloat(0.1 + 0.8 * p) * w, y: CGFloat(0.56 - 0.38 * sin(Double.pi * p)) * h, w: s, h: s, alpha: 1))
            }
        }
        if band == "night" || band == "dawn" {
            let base = band == "dawn" ? 0.45 : 1.0
            for i in 0..<(wide ? 22 : 14) {
                guard let img = image("fawz_star_\(i % 3 + 1)") else { continue }
                var x = rnd(dayN, i * 2) + 0.012 * sin(Double(slot) * 0.7 + Double(i))
                let y = rnd(dayN, i * 2 + 1) * 0.58 + 0.008 * cos(Double(slot) * 0.5 + Double(i) * 1.3)
                x -= floor(x)
                let s = m * CGFloat(0.035 + 0.04 * rnd(dayN + 7, i))
                let a = base * (0.45 + 0.55 * rnd(slot, i))
                out.append(Sprite(id: i, image: img, x: CGFloat(x) * w, y: CGFloat(max(0, y)) * h, w: s, h: s, alpha: max(0, min(1, a))))
            }
        } else {
            let n = band == "sunset" ? 2 : (wide ? 4 : 3)
            let lead = rnd(slot / 8, 99) + Double(slot) * 0.13
            for i in 0..<n {
                guard let img = image("fawz_bird_\(Int((slot + Int64(i)) % 3) + 1)") else { continue }
                var x = lead - Double(i) * 0.09 - rnd(slot / 8, i) * 0.05
                x -= floor(x)
                let y = 0.16 + 0.07 * Double(i) + 0.03 * sin(Double(slot) * 1.1 + Double(i) * 2.0)
                let bw = m * CGFloat(0.075 - 0.008 * Double(i))
                let bh = bw * img.size.height / max(1, img.size.width)
                out.append(Sprite(id: 100 + i, image: img, x: CGFloat(x) * w, y: CGFloat(y) * h, w: bw, h: bh, alpha: 225.0 / 255))
            }
        }
        return out
    }

    static func fallback(_ band: String) -> [Color] {
        func c(_ v: UInt32) -> Color { Color(red: Double((v >> 16) & 255) / 255, green: Double((v >> 8) & 255) / 255, blue: Double(v & 255) / 255) }
        switch band {
        case "dawn": return [c(0x2B3A6B), c(0xE7A27A)]
        case "morning": return [c(0x4F8FD0), c(0xBFDDF3)]
        case "forenoon": return [c(0x3D82C9), c(0xA9D2F0)]
        case "noon": return [c(0x2F74C0), c(0x9CCBEE)]
        case "afternoon": return [c(0x3B6EAD), c(0xE9CF9A)]
        case "sunset": return [c(0x3A2D5C), c(0xEE8A4F)]
        default: return [c(0x070B22), c(0x2A1F55)]
        }
    }
}

struct SkyBackground: View {
    let day: PrayerDay?
    let now: Date
    var body: some View {
        GeometryReader { g in
            let w = g.size.width, h = g.size.height
            let band = SkyArt.band(day, now)
            let wide = w / max(1, h) >= 1.45
            ZStack(alignment: .topLeading) {
                LinearGradient(colors: SkyArt.fallback(band), startPoint: .top, endPoint: .bottom)
                if let img = SkyArt.image("fawz_sky_\(band)_\(wide ? "wide" : "sq")") ?? SkyArt.image("fawz_sky_\(band)_\(wide ? "sq" : "wide")") {
                    Image(uiImage: img).resizable().scaledToFill()
                        .frame(width: w, height: h, alignment: .bottom)  
                        .clipped()
                }
                ForEach(SkyArt.sprites(band: band, day: day, now: now, size: g.size)) { s in
                    Image(uiImage: s.image).resizable().frame(width: s.w, height: s.h).opacity(s.alpha).position(x: s.x, y: s.y)
                }
                 
                LinearGradient(stops: [.init(color: .black.opacity(0.6), location: 0), .init(color: .black.opacity(0.3), location: 0.55),
                                       .init(color: .black.opacity(wide ? 0.4 : 0.08), location: 1)], startPoint: .top, endPoint: .bottom)
            }
            .frame(width: w, height: h)
        }
    }
}

struct SkyPrayerView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) private var scheme
    let entry: FawzEntry
    private let ink = Color(red: 0.957, green: 0.945, blue: 0.91)
    private let gold = Color(red: 0.92, green: 0.8, blue: 0.61)

    var body: some View {
        let look = WidgetLook(entry: entry, scheme: scheme)
        Group {
            if let m = entry.moment {
                VStack(alignment: .leading, spacing: 2) {
                    HStack {
                        Spacer(minLength: 0)
                        pill(look)
                    }
                    Text(IslamText.title(m, arabic: look.arabic))
                        .font(.system(size: family == .systemSmall ? 28 : 32, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.6)
                    Text(IslamText.subline(m, settings: look.settings, withIqama: family != .systemSmall))
                        .font(.system(size: 13, weight: .semibold)).foregroundStyle(ink.opacity(0.78)).lineLimit(1).minimumScaleFactor(0.7)
                    if look.shows("countdown") {
                        Countdown(from: entry.date, to: m.target, seconds: look.shows("seconds"), arabic: look.arabic)
                            .font(.system(size: 22, weight: .bold, design: .rounded)).foregroundStyle(gold)
                    }
                    Spacer(minLength: 0)
                    if family == .systemLarge { rows(m, look) }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            } else {
                NoTimesView(look: look)
            }
        }
        .foregroundStyle(ink)
        .environment(\.layoutDirection, look.direction)
        .environment(\.locale, look.locale)
        .widgetURL(FawzLink.prayer)
        .containerBackground(for: .widget) { SkyBackground(day: entry.moment?.today, now: entry.date) }
    }

    @ViewBuilder private func pill(_ look: WidgetLook) -> some View {
        if let place = look.settings.placeName, !place.isEmpty {
            Text(place).font(.system(size: 10, weight: .semibold)).lineLimit(1).foregroundStyle(ink.opacity(0.85))
                .padding(.horizontal, 7).padding(.vertical, 2).background(Capsule().fill(Color.white.opacity(0.16)))
        }
    }

    private func rows(_ m: PrayerMoment, _ look: WidgetLook) -> some View {
        VStack(spacing: 4) {
            ForEach(m.today.slots) { s in
                let on = s.prayer == m.next.prayer && s.time == m.next.time
                HStack {
                    Text(IslamText.name(s.prayer, arabic: look.arabic)).font(.system(size: 13, weight: .semibold))
                    Spacer()
                    Text(s.time, style: .time).font(.system(size: 13, weight: .semibold)).monospacedDigit()
                }
                .foregroundStyle(on ? gold : ink)
                .padding(.horizontal, 10).padding(.vertical, 4)
                .background(RoundedRectangle(cornerRadius: 9).fill(Color.white.opacity(on ? 0.2 : 0.08)))
            }
        }
    }
}
