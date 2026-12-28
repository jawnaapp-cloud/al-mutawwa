import SwiftUI
import WidgetKit

 

struct TasbihWidget: Widget {
    let kind = "FawzTasbih"
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: kind, intent: StyleIntent.self, provider: FawzProvider<StyleIntent>(schedule: .daily)) { entry in
            TasbihWidgetView(entry: entry.kind("tasbih"))  
        }
        .configurationDisplayName("السبحة · Tasbih")
        .description("اضغط للتسبيح، ويُحفظ العدد في عدّاد التطبيق · Tap to count; it adds to the app's counter.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct QuranProgressWidget: Widget {
    let kind = "FawzKhatma"
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: kind, intent: StyleIntent.self, provider: FawzProvider<StyleIntent>(schedule: .daily)) { entry in
            QuranProgressView(entry: entry.kind("quran"))  
        }
        .configurationDisplayName("ختمتي · My khatma")
        .description("موضع القراءة ونسبة الختمة · Where you stopped reading and how far through the Quran.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct StreakWidget: Widget {
    let kind = "FawzStreak"
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: kind, intent: StyleIntent.self, provider: FawzProvider<StyleIntent>(schedule: .daily)) { entry in
            StreakWidgetView(entry: entry.kind("streak"))  
        }
        .configurationDisplayName("المواظبة · Streak")
        .description("أيام المواظبة المتتالية والحفظ · Your daily streak and hifz streak.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular])
    }
}

 
struct Ring: View {
    let look: WidgetLook
    let value: Double
    var width: CGFloat = 7
    var body: some View {
        ZStack {
            Circle().stroke(look.faint, lineWidth: width)
            Circle().trim(from: 0, to: min(1, max(0, value)))
                .stroke(look.accent, style: StrokeStyle(lineWidth: width, lineCap: .round))
                .rotationEffect(SwiftUI.Angle.degrees(-90))
                .scaleEffect(x: look.settings.isRTL ? -1 : 1, y: 1)
        }
    }
}

 

struct TasbihWidgetView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) private var scheme
    let entry: FawzEntry

    var body: some View {
        let look = WidgetLook(entry: entry, scheme: scheme)
        let t = entry.tasbih
        let item = t.selected
        let now = t.count(item.id)
        let todayKey = FawzDay.key(entry.date)
        let today = t.items.reduce(0) { $0 + t.todayCount($1.id, key: todayKey) }
        StyledWidget(look: look, ornament: family == .systemMedium, url: FawzLink.tasbih) {
            if family == .systemSmall {
                Button(intent: TasbihTapIntent()) {
                    VStack(spacing: 4) {
                        Text(item.t).font(.system(size: 14, weight: .bold)).lineLimit(1).minimumScaleFactor(0.5)
                            .environment(\.layoutDirection, .rightToLeft)
                        ZStack {
                            Ring(look: look, value: Double(now.c) / Double(max(1, item.target)), width: 6)
                            VStack(spacing: -2) {
                                Text(WText.num(now.c, look)).font(.system(size: 30, weight: .heavy, design: .rounded))
                                    .contentTransition(.numericText()).lineLimit(1).minimumScaleFactor(0.5)
                                Text("/ \(WText.num(item.target, look))").font(.system(size: 11, weight: .semibold)).foregroundStyle(look.secondary)
                            }
                        }
                        .frame(width: 96, height: 96)
                        Text(look.t("اضغط للتسبيح", "Tap to count")).font(.system(size: 10, weight: .semibold)).foregroundStyle(look.secondary)
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
            } else {
                HStack(spacing: 14) {
                    Button(intent: TasbihTapIntent()) {
                        ZStack {
                            Ring(look: look, value: Double(now.c) / Double(max(1, item.target)), width: 8)
                            VStack(spacing: -2) {
                                Text(WText.num(now.c, look)).font(.system(size: 36, weight: .heavy, design: .rounded))
                                    .contentTransition(.numericText()).lineLimit(1).minimumScaleFactor(0.5)
                                Text("/ \(WText.num(item.target, look))").font(.system(size: 12, weight: .semibold)).foregroundStyle(look.secondary)
                            }
                        }
                        .frame(width: 120, height: 120)
                        .contentShape(Circle())
                    }
                    .buttonStyle(.plain)
                    VStack(alignment: .leading, spacing: 6) {
                        Text(item.t).font(.system(size: 18, weight: .heavy)).lineLimit(2).minimumScaleFactor(0.5)
                            .environment(\.layoutDirection, .rightToLeft)
                            .frame(maxWidth: .infinity, alignment: .leading)
                        if now.r > 0 {
                            Text(look.t("الدورات: %1$@", "Rounds: %1$@", "\(WText.num(now.r, look))"))
                                .font(.system(size: 12, weight: .semibold)).foregroundStyle(look.secondary)
                        }
                        Text(look.t("اليوم: %1$@", "Today: %1$@", "\(WText.num(today, look))"))
                            .font(.system(size: 12, weight: .semibold)).foregroundStyle(look.secondary)
                        Spacer(minLength: 0)
                        HStack(spacing: 8) {
                            Button(intent: TasbihTapIntent()) {
                                Text("+1").font(.system(size: 15, weight: .heavy, design: .rounded))
                                    .frame(maxWidth: .infinity).padding(.vertical, 7)
                                    .background(Capsule().fill(look.accent))
                                    .foregroundStyle(look.isLightSurface ? Color.white : Color.black.opacity(0.85))
                            }
                            .buttonStyle(.plain)
                            Button(intent: TasbihNextIntent()) {
                                Image(systemName: "arrow.triangle.2.circlepath")
                                    .font(.system(size: 13, weight: .bold))
                                    .padding(8)
                                    .background(Circle().fill(look.pill))
                            }
                            .buttonStyle(.plain)
                            .accessibilityLabel(look.t("الذكر التالي", "Next phrase"))
                        }
                    }
                }
            }
        }
    }
}

 

struct QuranProgressView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) private var scheme
    let entry: FawzEntry

    var body: some View {
        let look = WidgetLook(entry: entry, scheme: scheme)
        let p = entry.progress
        let content = DailyContent.shared
        let s = p.quranSurah ?? 0, a = p.quranAyah ?? 0
        let index = s > 0 ? (content?.index(surah: s, ayah: a) ?? 0) : 0
        let pct = Double(index) / 6236
        let url = s > 0 ? FawzLink.url("quran/\(s):\(a)") : FawzLink.url("quran")
        StyledWidget(look: look, ornament: family == .systemMedium, url: url) {
            if family == .systemSmall {
                VStack(alignment: .leading, spacing: 4) {
                    WidgetHeader(look: look, title: look.t("ختمتي", "My khatma"), symbol: "book.fill")
                    Spacer(minLength: 0)
                    HStack(alignment: .center, spacing: 8) {
                        ZStack {
                            Ring(look: look, value: pct, width: 6)
                            Text("\(WText.num(Int((pct * 100).rounded(.down)), look))\(look.settings.arabicDigits ? "٪" : "%")")
                                .font(.system(size: 15, weight: .heavy, design: .rounded)).lineLimit(1).minimumScaleFactor(0.5)
                        }
                        .frame(width: 58, height: 58)
                        Spacer(minLength: 0)
                    }
                    Spacer(minLength: 0)
                    if s > 0 {
                        Text(surahLine(s, a, look, content)).font(.system(size: 13, weight: .bold)).lineLimit(1).minimumScaleFactor(0.6)
                    } else {
                        Text(look.t("ابدأ القراءة", "Start reading")).font(.system(size: 13, weight: .bold))
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
            } else {
                HStack(spacing: 16) {
                    ZStack {
                        Ring(look: look, value: pct, width: 9)
                        VStack(spacing: 0) {
                            Text("\(WText.num(Int((pct * 100).rounded(.down)), look))\(look.settings.arabicDigits ? "٪" : "%")")
                                .font(.system(size: 26, weight: .heavy, design: .rounded))
                            Text(look.t("من المصحف", "of the Quran")).font(.system(size: 10, weight: .semibold)).foregroundStyle(look.secondary)
                        }
                    }
                    .frame(width: 112, height: 112)
                    VStack(alignment: .leading, spacing: 5) {
                        WidgetHeader(look: look, title: look.t("ختمتي", "My khatma"), symbol: "book.fill")
                        if s > 0 {
                            Text(look.t("وقفت عند", "You stopped at")).font(.system(size: 11, weight: .semibold)).foregroundStyle(look.secondary)
                            Text(surahLine(s, a, look, content)).font(.system(size: 18, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.6)
                            Text(look.t("الآية %1$@ من %2$@", "Ayah %1$@ of %2$@", "\(WText.num(index, look))", "\(WText.num(6236, look))"))
                                .font(.system(size: 11, weight: .medium)).foregroundStyle(look.secondary)
                        } else {
                            Text(look.t("لم تبدأ القراءة بعد", "No reading yet")).font(.system(size: 16, weight: .bold))
                        }
                        Spacer(minLength: 0)
                        Label(look.t("تابع القراءة", "Continue reading"), systemImage: "play.fill")
                            .font(.system(size: 12, weight: .bold)).foregroundStyle(look.accent)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
            }
        }
    }

    private func surahLine(_ s: Int, _ a: Int, _ look: WidgetLook, _ content: DailyContent?) -> String {
        let name = content?.surahName(s, arabic: look.arabic) ?? "\(s)"
        return look.arabic ? "\(name) · \(WText.num(a, look))" : "\(name) \(WText.num(s, look)):\(WText.num(a, look))"
    }
}

 

struct StreakWidgetView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) private var scheme
    let entry: FawzEntry

    var body: some View {
        let look = WidgetLook(entry: entry, scheme: scheme)
        let p = entry.progress
        let days = p.dailyStreak(at: entry.date)
        let done = p.doneToday(at: entry.date)
        let week = p.week(at: entry.date)
        if family == .accessoryCircular {
            VStack(spacing: -1) {
                Image(systemName: "flame.fill").font(.system(size: 13, weight: .bold))
                Text(WText.num(days, look)).font(.system(size: 20, weight: .heavy, design: .rounded))
            }
            .widgetAccentable()
            .containerBackground(for: .widget) { AccessoryWidgetBackground() }
            .widgetURL(FawzLink.today)
        } else {
            StyledWidget(look: look, ornament: family == .systemMedium, url: FawzLink.today) {
                if family == .systemSmall {
                    VStack(alignment: .leading, spacing: 2) {
                        WidgetHeader(look: look, title: look.t("المواظبة", "Streak"), symbol: "flame.fill")
                        Spacer(minLength: 0)
                        HStack(alignment: .firstTextBaseline, spacing: 4) {
                            Text(WText.num(days, look)).font(.system(size: 44, weight: .heavy, design: .rounded))
                            Text(dayWord(days, look)).font(.system(size: 13, weight: .bold)).foregroundStyle(look.secondary)
                        }
                        Text(done ? (look.t("أنجزت اليوم ✓", "Done today ✓")) : (look.t("لم تُنجز اليوم بعد", "Not done today yet")))
                            .font(.system(size: 11, weight: .semibold)).foregroundStyle(done ? look.accent : look.secondary)
                        WeekDots(look: look, week: week).padding(.top, 4)
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
                } else {
                    HStack(spacing: 14) {
                        VStack(alignment: .leading, spacing: 3) {
                            WidgetHeader(look: look, title: look.t("المواظبة اليومية", "Daily streak"), symbol: "flame.fill")
                            HStack(alignment: .firstTextBaseline, spacing: 4) {
                                Text(WText.num(days, look)).font(.system(size: 40, weight: .heavy, design: .rounded))
                                Text(dayWord(days, look)).font(.system(size: 13, weight: .bold)).foregroundStyle(look.secondary)
                            }
                            Text(look.t("أفضل: %1$@", "Best: %1$@", "\(WText.num(max(p.streakBest, days), look))"))
                                .font(.system(size: 11, weight: .semibold)).foregroundStyle(look.secondary)
                            Spacer(minLength: 0)
                            WeekDots(look: look, week: week)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        Rectangle().fill(look.faint).frame(width: 1)
                        VStack(alignment: .leading, spacing: 3) {
                            WidgetHeader(look: look, title: look.t("الحفظ", "Hifz"), symbol: "brain.head.profile")
                            HStack(alignment: .firstTextBaseline, spacing: 4) {
                                Text(WText.num(p.hifzStreak(at: entry.date), look)).font(.system(size: 30, weight: .heavy, design: .rounded))
                                Text(dayWord(p.hifzStreak(at: entry.date), look)).font(.system(size: 12, weight: .bold)).foregroundStyle(look.secondary)
                            }
                            Spacer(minLength: 0)
                            Text(look.t("%1$@ آية محفوظة", "%1$@ ayat memorised", "\(WText.num(p.hifzAyahs, look))"))
                                .font(.system(size: 12, weight: .bold)).foregroundStyle(look.accent).lineLimit(1).minimumScaleFactor(0.7)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                    }
                }
            }
        }
    }

    private func dayWord(_ n: Int, _ look: WidgetLook) -> String {
        if !look.arabic { return n == 1 ? look.t("يوم", "day") : look.t("أيام", "days") }
        return n == 1 ? "يوم" : n == 2 ? "يومان" : (3...10).contains(n) ? "أيام" : "يومًا"
    }
}

struct WeekDots: View {
    let look: WidgetLook
    let week: [Bool]
    var body: some View {
        HStack(spacing: 5) {
            ForEach(Array(week.enumerated()), id: \.offset) { i, on in
                Circle()
                    .fill(on ? look.accent : look.faint)
                    .overlay(Circle().stroke(i == week.count - 1 ? look.accent : .clear, lineWidth: 1.2))
                    .frame(width: 9, height: 9)
            }
        }
    }
}
