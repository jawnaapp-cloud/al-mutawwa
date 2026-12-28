import SwiftUI
import UIKit
import WidgetKit

 
 

extension Color {
    init(hex: UInt32, alpha: Double = 1) {
        self.init(.sRGB, red: Double((hex >> 16) & 0xFF) / 255, green: Double((hex >> 8) & 0xFF) / 255,
                  blue: Double(hex & 0xFF) / 255, opacity: alpha)
    }
}

 
struct WidgetLook {
    enum Theme: String { case green, light, dark, gold, glass, image, frost, custom, see }

    let theme: Theme
    let image: String
    let accentName: String
    let settings: IslamSettings
    let scheme: ColorScheme
    let photoVersion: Int

    var arabic: Bool { settings.isArabic }
    var direction: LayoutDirection { settings.isRTL ? .rightToLeft : .leftToRight }
     
    func t(_ ar: String, _ en: String, _ args: String...) -> String { FawzText.fill(FawzText.pick(settings.lang, ar, en), args) }
    var locale: Locale { settings.locale }
     
    var textScale: CGFloat
     
    let accentHex: String?
    let prefs: WidgetPrefs
     
    let bgHex: String?
    let seeKey: String
    let seeLum: Double?
    let seeVersion: Int

    init(entry: FawzEntry, scheme: ColorScheme) {
        let c = entry.choice, p = entry.prefs
        theme = Theme(rawValue: c.theme == .app ? p.theme : c.theme.rawValue) ?? .green
        image = c.image == .app ? p.image : c.image.rawValue
        accentName = c.accent == .app ? p.accent : c.accent.rawValue
        var s = entry.settings
        if c.language != .app { s.language = c.language.rawValue }
        let digits = c.digits == .app ? p.digits : c.digits.rawValue
        s.digits = digits
        settings = s
        self.scheme = scheme
        photoVersion = p.photoVersion
        textScale = c.textSize.scale
        accentHex = c.accent == .app ? p.accentHex : (c.accent == .custom ? (p.customAccent ?? p.accentHex) : nil)
        prefs = p
        bgHex = p.bgHex ?? p.customBg
        let spot = c.spot != .app ? c.spot.rawValue : (p.spot ?? (s.isRTL ? "tr" : "tl"))
        let key = WidgetLook.cropKey(family: c.family, spot: spot)
        seeKey = key
        seeLum = p.seeLum?[key]
        seeVersion = p.seeVersion ?? 0
    }

     
    static func cropKey(family: WidgetFamily, spot: String) -> String {
        let row = spot.hasPrefix("m") ? "m" : spot.hasPrefix("b") ? "b" : "t"
        let col = spot.hasSuffix("r") ? "r" : "l"
        switch family {
        case .systemMedium: return "m-" + row
        case .systemLarge, .systemExtraLarge: return row == "t" ? "l-t" : "l-m"
        case .systemSmall: return "s-" + row + col
        default: return row == "t" ? "l-t" : "l-m"  
        }
    }

     
    var isNewLook: Bool { theme == .frost || theme == .custom || theme == .see }

     
    static func hexColor(_ hex: String?) -> Color {
        guard let h = hex, h.count == 7, let n = UInt32(h.dropFirst(), radix: 16) else { return Color(hex: 0x0D4A37) }
        return Color(hex: n)
    }

    static func luminance(_ hex: String?) -> Double {
        guard let h = hex, h.count == 7, let n = UInt32(h.dropFirst(), radix: 16) else { return 0.2 }
        let r = Double((n >> 16) & 0xFF), g = Double((n >> 8) & 0xFF), b = Double(n & 0xFF)
        return (0.299 * r + 0.587 * g + 0.114 * b) / 255
    }

     
    func shows(_ part: String) -> Bool { prefs.shows(part) }
     
    func slots(_ day: PrayerDay) -> [PrayerSlot] { prefs.list == 5 ? day.slots.filter { $0.prayer != .sunrise } : day.slots }

     
    var isLightSurface: Bool {
        switch theme {
        case .light, .gold: return true
        case .glass: return scheme == .light
        case .custom: return WidgetLook.luminance(bgHex) > 0.6
        case .see: return (seeLum ?? 0) > 0.62
        case .frost: return seeLum.map { $0 > 0.5 } ?? (scheme == .light)
        default: return false
        }
    }

     
    var textShadow: Bool { theme == .see }

    var primary: Color {
        switch theme {
        case .light: return Color(hex: 0x16241E)
        case .gold: return Color(hex: 0x33240A)
        case .glass: return scheme == .light ? Color(hex: 0x14211C) : .white
        case .frost, .see: return isLightSurface ? Color(hex: 0x14211C) : .white
        case .custom: return isLightSurface ? Color(hex: 0x16241E) : Color(hex: 0xF4F1E8)
        case .dark: return Color(hex: 0xF2F2EE)
        default: return Color(hex: 0xF4F1E8)
        }
    }

    var secondary: Color { primary.opacity(isLightSurface ? 0.66 : 0.72) }
    var faint: Color { primary.opacity(isLightSurface ? 0.10 : 0.14) }
    var pill: Color { isLightSurface ? Color.black.opacity(0.06) : Color.white.opacity(0.11) }

     
    var accent: Color {
        if let h = accentHex { return WidgetLook.customColor(h, light: isLightSurface) }
        let name = theme == .gold && accentName == "gold" ? "emerald" : accentName
        return WidgetLook.accentColor(name, light: isLightSurface)
    }

     
     
    static func customColor(_ hex: String, light: Bool) -> Color {
        guard hex.count == 7, let n = UInt32(hex.dropFirst(), radix: 16) else { return Color(hex: 0xE3BD6B) }
        var r = Double((n >> 16) & 0xFF), g = Double((n >> 8) & 0xFF), b = Double(n & 0xFF)
        let lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
        if light && lum > 0.5 { r *= 0.55; g *= 0.55; b *= 0.55 }
        if !light && lum < 0.35 { r += (255 - r) * 0.45; g += (255 - g) * 0.45; b += (255 - b) * 0.45 }
        return Color(.sRGB, red: r / 255, green: g / 255, blue: b / 255, opacity: 1)
    }

     
    static func accentColor(_ name: String, light isLightSurface: Bool) -> Color {
        let bright: [String: UInt32] = ["gold": 0xE3BD6B, "mint": 0x9FE0C4, "sky": 0x9CC9F0, "rose": 0xF2A7BC,
                                        "lavender": 0xC6B5F2, "sand": 0xEBCB9C, "white": 0xFFFFFF, "emerald": 0x6FD3A8]
        let deep: [String: UInt32] = ["gold": 0xA8771C, "mint": 0x1F7A5C, "sky": 0x2367A6, "rose": 0xB0405F,
                                      "lavender": 0x6449B5, "sand": 0x8E6128, "white": 0x16241E, "emerald": 0x0D4A37]
        return Color(hex: (isLightSurface ? deep[name] : bright[name]) ?? 0xE3BD6B)
    }

     
    var ornament: Color {
        switch theme {
        case .light: return Color(hex: 0x0D4A37).opacity(0.10)
        case .gold: return Color.white.opacity(0.30)
        case .glass: return primary.opacity(0.10)
        case .image: return Color.white.opacity(0.12)
        case .frost, .custom: return primary.opacity(0.10)
        case .see: return Color.clear
        default: return Color(hex: 0xD9B25F).opacity(0.18)
        }
    }

    var background: some View {
        backgroundSurface.opacity(Double(max(0,min(100,prefs.opacity ?? 100))) / 100)
    }

    @ViewBuilder private var backgroundSurface: some View {
        switch theme {
        case .green:
            ZStack {
                LinearGradient(colors: [Color(hex: 0x0D4A37), Color(hex: 0x06281E)], startPoint: .topLeading, endPoint: .bottomTrailing)
                RadialGradient(colors: [Color(hex: 0x1B6B50), .clear], center: UnitPoint(x: 0.85, y: -0.1), startRadius: 0, endRadius: 260)
            }
        case .light:
            LinearGradient(colors: [Color(hex: 0xFCFBF7), Color(hex: 0xEFEDE5)], startPoint: .top, endPoint: .bottom)
        case .dark:
            ZStack {
                LinearGradient(colors: [Color(hex: 0x151A18), Color(hex: 0x090B0A)], startPoint: .top, endPoint: .bottom)
                RadialGradient(colors: [Color(hex: 0x1F2B26), .clear], center: UnitPoint(x: 0.9, y: 0), startRadius: 0, endRadius: 220)
            }
        case .gold:
            ZStack {
                LinearGradient(colors: [Color(hex: 0xF7E9BE), Color(hex: 0xE2BF6E), Color(hex: 0xC2933A)], startPoint: .topLeading, endPoint: .bottomTrailing)
                RadialGradient(colors: [Color.white.opacity(0.45), .clear], center: UnitPoint(x: 0.2, y: 0), startRadius: 0, endRadius: 200)
            }
        case .glass:
            ZStack {
                (scheme == .light ? Color(hex: 0xE9EFEC) : Color(hex: 0x1A2420))
                Circle().fill(Color(hex: 0x6FD3A8).opacity(scheme == .light ? 0.45 : 0.30)).frame(width: 220).blur(radius: 50).offset(x: -90, y: -70)
                Circle().fill(Color(hex: 0xE3BD6B).opacity(scheme == .light ? 0.40 : 0.25)).frame(width: 200).blur(radius: 55).offset(x: 110, y: 80)
                LinearGradient(colors: [Color.white.opacity(scheme == .light ? 0.55 : 0.10), Color.white.opacity(scheme == .light ? 0.25 : 0.03)],
                               startPoint: .topLeading, endPoint: .bottomTrailing)
                ContainerRelativeShape().strokeBorder(Color.white.opacity(scheme == .light ? 0.8 : 0.22), lineWidth: 1)
            }
        case .image:
            ZStack {
                WidgetPicture(name: image, version: photoVersion)
                LinearGradient(colors: [Color.black.opacity(0.18), Color.black.opacity(0.55)], startPoint: .top, endPoint: .bottom)
            }
        case .frost:
            ZStack {
                if seeLum != nil {
                    SeeThroughPicture(key: seeKey, version: seeVersion).blur(radius: 14, opaque: true)
                    Color.white.opacity(isLightSurface ? 0.30 : 0.08)
                    Color.black.opacity(isLightSurface ? 0 : 0.16)
                } else {
                    LinearGradient(colors: [Color(hex: 0x6FD3A8).opacity(0.35), Color(hex: 0xE3BD6B).opacity(0.30)],
                                   startPoint: .topLeading, endPoint: .bottomTrailing)
                    Rectangle().fill(.ultraThinMaterial)
                }
                ContainerRelativeShape().strokeBorder(Color.white.opacity(isLightSurface ? 0.7 : 0.25), lineWidth: 1)
            }
        case .custom:
            ZStack {
                WidgetLook.hexColor(bgHex)
                LinearGradient(colors: [Color.white.opacity(0.10), Color.black.opacity(0.12)], startPoint: .topLeading, endPoint: .bottomTrailing)
            }
        case .see:
            SeeThroughPicture(key: seeKey, version: seeVersion)
        }
    }
}

 
struct SeeThroughPicture: View {
    let key: String
    let version: Int

    var body: some View {
        if let ui = load() {
            Image(uiImage: ui).resizable().scaledToFill()
        } else {
            LinearGradient(colors: [Color(hex: 0x1A2420), Color(hex: 0x0B100E)], startPoint: .top, endPoint: .bottom)
        }
    }

    private func load() -> UIImage? {
        guard let url = WidgetStore.seeURL(key), let data = try? Data(contentsOf: url) else { return nil }
        return UIImage(data: data)  
    }
}

 
struct LookBackground: View {
    let look: WidgetLook
    @Environment(\.widgetRenderingMode) private var rendering
    @Environment(\.showsWidgetContainerBackground) private var showsBackground

    var body: some View {
        if look.isNewLook && (rendering != .fullColor || !showsBackground) {
            Color.clear
        } else {
            look.background
        }
    }
}

 
struct SeeShadow: ViewModifier {
    let on: Bool
    @ViewBuilder func body(content: Content) -> some View {
        if on {
            content.shadow(color: .black.opacity(0.5), radius: 1.5, x: 0, y: 1)
        } else {
            content
        }
    }
}

 
struct WidgetPicture: View {
    let name: String
    let version: Int

    var body: some View {
        if let ui = load() {
            Image(uiImage: ui).resizable().scaledToFill()
        } else {
            LinearGradient(colors: [Color(hex: 0x13234A), Color(hex: 0x070D22)], startPoint: .top, endPoint: .bottom)
        }
    }

    private func load() -> UIImage? {
        if name == "photo", let url = WidgetStore.photoURL, let data = try? Data(contentsOf: url), let img = UIImage(data: data) {
            return img  
        }
        let file = name == "photo" ? "night" : name
        if let path = Bundle.main.path(forResource: "fawz_bg_\(file)", ofType: "jpg") { return UIImage(contentsOfFile: path) }
        return nil
    }
}

 

struct StarOrnament: Shape {
    func path(in rect: CGRect) -> Path {
        let s = min(rect.width, rect.height) / 200, c = CGPoint(x: rect.midX, y: rect.midY)
        func pt(_ r: CGFloat, _ deg: Double) -> CGPoint {
            CGPoint(x: c.x + r * s * CGFloat(cos(deg * .pi / 180)), y: c.y + r * s * CGFloat(sin(deg * .pi / 180)))
        }
        var p = Path()
         
        for i in 0..<16 {
            let point = pt(i % 2 == 0 ? 92 : 58, Double(i) * 22.5 - 90)
            if i == 0 { p.move(to: point) } else { p.addLine(to: point) }
        }
        p.closeSubpath()
         
        for start in [45.0, 0.0] {
            for i in 0..<4 {
                let point = pt(64, start + Double(i) * 90)
                if i == 0 { p.move(to: point) } else { p.addLine(to: point) }
            }
            p.closeSubpath()
        }
        for r: CGFloat in [46, 64, 92] {
            p.addEllipse(in: CGRect(x: c.x - r * s, y: c.y - r * s, width: 2 * r * s, height: 2 * r * s))
        }
        return p
    }
}

struct OrnamentCorner: View {
    let look: WidgetLook
    var size: CGFloat = 170
    var body: some View {
        StarOrnament()
            .stroke(look.ornament, lineWidth: 0.9)
            .frame(width: size, height: size)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topTrailing)
            .offset(x: look.arabic ? -size * 0.32 : size * 0.32, y: -size * 0.34)
            .allowsHitTesting(false)
            .accessibilityHidden(true)
    }
}

 

struct ArcGeometry {
    let rect: CGRect
     
    func point(_ t: Double) -> CGPoint {
        let w = rect.width, h = max(4, rect.height)
        let r = h / 2 + w * w / (8 * h)
        let half = asin(min(1, (w / 2) / r))
        let phi = -half + 2 * half * t
        return CGPoint(x: rect.minX + w / 2 + r * CGFloat(sin(phi)), y: rect.minY + r - r * CGFloat(cos(phi)))
    }

    func path(from a: Double = 0, to b: Double = 1) -> Path {
        var p = Path()
        let steps = 48
        for i in 0...steps {
            let pt = point(a + (b - a) * Double(i) / Double(steps))
            if i == 0 { p.move(to: pt) } else { p.addLine(to: pt) }
        }
        return p
    }
}

 
struct SunPosition {
    let t: Double
    let night: Bool
     
    let nextMarker: Int

    init(day: PrayerDay, at now: Date) {
        let five = day.slots.filter { $0.prayer != .sunrise }.map(\.time)
        guard five.count == 5 else { t = 0; night = true; nextMarker = 0; return }
        if now < five[0] { t = 0; night = true; nextMarker = 0; return }
        if now >= five[4] { t = 1; night = true; nextMarker = -1; return }
        var i = 0
        while i < 3 && now >= five[i + 1] { i += 1 }
        let span = five[i + 1].timeIntervalSince(five[i])
        let frac = span > 0 ? now.timeIntervalSince(five[i]) / span : 0
        t = (Double(i) + min(1, max(0, frac))) / 4
        night = false
        nextMarker = i + 1
    }
}

struct SunArc: View {
    let look: WidgetLook
    let day: PrayerDay
    let now: Date
    var lineWidth: CGFloat = 2.5
    var markerSize: CGFloat = 7
     
    var alignColumns = false

    var body: some View {
        let sun = SunPosition(day: day, at: now)
         
        let rtl = look.arabic
        let m: (Double) -> Double = { rtl ? 1 - $0 : $0 }
        GeometryReader { geo in
            let inset = markerSize
            let xInset = alignColumns ? max(markerSize * 1.9, geo.size.width * 0.1) : markerSize * 1.9  
            let g = ArcGeometry(rect: CGRect(x: xInset, y: inset, width: geo.size.width - 2 * xInset, height: geo.size.height - 2 * inset))
            ZStack {
                g.path().stroke(look.secondary.opacity(0.45), style: StrokeStyle(lineWidth: 1.2, lineCap: .round, dash: [2, 4]))
                g.path(from: m(0), to: m(sun.t)).stroke(
                    LinearGradient(colors: [look.accent.opacity(0.35), look.accent], startPoint: rtl ? .trailing : .leading, endPoint: rtl ? .leading : .trailing),
                    style: StrokeStyle(lineWidth: lineWidth, lineCap: .round))
                let sp = g.point(m(sun.t))
                 
                let shown: [Int] = SunArc.visibleMarkers(g, m, sun: sp, gap: markerSize * 1.6)
                ForEach(shown, id: \.self) { i in
                    let p = g.point(m(Double(i) / 4))
                    let past = sun.nextMarker == -1 || i < sun.nextMarker
                    let next = i == sun.nextMarker
                    Circle()
                        .fill(next ? Color.white : past ? look.accent : look.secondary.opacity(0.35))
                        .overlay(Circle().stroke(next ? look.accent : .clear, lineWidth: 1.5))
                        .frame(width: markerSize * (next ? 1.15 : 0.8), height: markerSize * (next ? 1.15 : 0.8))
                        .position(p)
                }
                Circle()
                    .fill(sun.night ? Color(hex: 0xE8EEFC) : Color(hex: 0xFFE39A))
                    .frame(width: markerSize * 1.7, height: markerSize * 1.7)
                    .shadow(color: (sun.night ? Color(hex: 0xE8EEFC) : Color(hex: 0xFFD36A)).opacity(0.9), radius: markerSize)
                    .position(sp)
            }
        }
        .environment(\.layoutDirection, .leftToRight)
        .accessibilityHidden(true)
    }

     
    static func visibleMarkers(_ g: ArcGeometry, _ m: (Double) -> Double, sun: CGPoint, gap: CGFloat) -> [Int] {
        var out: [Int] = []
        for i in 0..<5 {
            let q: CGPoint = g.point(m(Double(i) / 4))
            let d: CGFloat = hypot(q.x - sun.x, q.y - sun.y)
            if d >= gap { out.append(i) }
        }
        return out
    }
}

struct PlacePill: View {
    let look: WidgetLook
    var compact = false
    var body: some View {
        if let place = look.settings.placeName, !place.isEmpty {
            HStack(spacing: 3) {
                Image(systemName: "location.fill").font(.system(size: compact ? 7 : 8, weight: .bold))
                Text(place).lineLimit(1)
            }
            .font(.system(size: compact ? 10 : 11, weight: .semibold))
            .foregroundStyle(look.secondary)
            .padding(.horizontal, compact ? 6 : 8)
            .padding(.vertical, compact ? 2 : 3)
            .background(Capsule().fill(look.pill))
        }
    }
}

 
struct WidgetHeader: View {
    let look: WidgetLook
    let title: String
    let symbol: String
    var body: some View {
        HStack(spacing: 5) {
            Image(systemName: symbol).font(.system(size: 11, weight: .bold))
            Text(title).font(.system(size: 12, weight: .bold)).lineLimit(1)
            Spacer(minLength: 0)
        }
        .foregroundStyle(look.accent)
    }
}

 
struct StyledWidget<Content: View>: View {
    let look: WidgetLook
    var ornament = true
    var url: URL?
    @ViewBuilder let content: () -> Content

    var body: some View {
        ZStack {
             
            content().modifier(TextZoom(k: look.textScale)).modifier(SeeShadow(on: look.textShadow))
        }
        .environment(\.layoutDirection, look.direction)
        .environment(\.locale, look.locale)
        .foregroundStyle(look.primary)
        .widgetURL(url)
        .containerBackground(for: .widget) { LookBackground(look: look) }  
    }
}

 
 
struct TextZoom: ViewModifier {
    let k: CGFloat
    @ViewBuilder func body(content: Content) -> some View {
        if abs(k - 1) < 0.01 {
            content
        } else {
            GeometryReader { g in
                content
                    .frame(width: g.size.width / k, height: g.size.height / k)
                    .scaleEffect(k)
                    .frame(width: g.size.width, height: g.size.height)
            }
        }
    }
}

enum FawzLink {
    static func url(_ path: String) -> URL? { URL(string: "\(FawzIslamShared.urlScheme)://\(path)") }
    static let prayer = url("prayer")
    static let adhkar = url("adhkar")
    static let tasbih = url("tasbih")
    static let today = url("today")
    static let hifz = url("hifz")
    static let calendar = url("calendar")
}

enum WText {
     
    static func num(_ n: Int, _ look: WidgetLook) -> String {
        let s = String(n)
        guard look.settings.arabicDigits else { return s }
        let ar = Array("٠١٢٣٤٥٦٧٨٩")
        return String(s.map { c in c.wholeNumberValue.map { ar[$0] } ?? c })
    }

    static func hijriParts(_ original: Date, _ look: WidgetLook) -> (day: String, month: String, year: String) {
        let date = look.settings.hijriDate(original)
        let f = DateFormatter()
        f.calendar = Calendar(identifier: .islamicUmmAlQura)
        f.locale = look.locale
        f.timeZone = look.settings.timeZone
        f.dateFormat = "d"; let d = f.string(from: date)
        f.dateFormat = "MMMM"; var m = f.string(from: date)
        if !look.arabic { var c = Calendar(identifier: .islamicUmmAlQura); c.timeZone = look.settings.timeZone; m = IslamText.hijriMonth(look.settings, month: c.component(.month, from: date)) }  
        f.dateFormat = "y"; let y = f.string(from: date)
        return (d, m, look.arabic ? y + " هـ" : y + " " + look.t("هـ", "AH"))
    }
}
