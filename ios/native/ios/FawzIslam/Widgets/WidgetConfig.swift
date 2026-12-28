import AppIntents
import SwiftUI
import WidgetKit

 
 

enum WTheme: String, AppEnum {
     
     
    case app, green, light, dark, gold, glass, image, frost, custom, see
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "النمط · Style"
    static var caseDisplayRepresentations: [WTheme: DisplayRepresentation] = [
        .app: "كما في التطبيق · As in the app",
        .green: "بطاقة خضراء · Green card",
        .light: "فاتح بسيط · Minimal light",
        .dark: "داكن بسيط · Minimal dark",
        .gold: "ذهبي · Gold",
        .glass: "زجاجي · Glass",
        .image: "صورة · Picture",
        .frost: "زجاج ضبابي · Frosted glass",
        .custom: "لوني · My colour",
        .see: "شفاف · See-through"]
}

 
enum WSpot: String, AppEnum {
    case app, tl, tr, ml, mr, bl, br
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "المكان · Position"
    static var caseDisplayRepresentations: [WSpot: DisplayRepresentation] = [
        .app: "كما في التطبيق · As in the app",
        .tl: "أعلى يسار · Top left", .tr: "أعلى يمين · Top right",
        .ml: "وسط يسار · Middle left", .mr: "وسط يمين · Middle right",
        .bl: "أسفل يسار · Bottom left", .br: "أسفل يمين · Bottom right"]
}

enum WImage: String, AppEnum {
    case app, night, dunes, arabesque, dawn, photo
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "الصورة · Picture"
    static var caseDisplayRepresentations: [WImage: DisplayRepresentation] = [
        .app: "كما في التطبيق · As in the app",
        .night: "سماء الليل · Night sky",
        .dunes: "كثبان · Dunes",
        .arabesque: "زخرفة · Arabesque",
        .dawn: "فجر · Dawn",
        .photo: "صورتي · My photo"]
}

enum WAccent: String, AppEnum {
    case app, gold, mint, sky, rose, lavender, sand, white, custom  
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "لون التمييز · Accent"
    static var caseDisplayRepresentations: [WAccent: DisplayRepresentation] = [
        .app: "كما في التطبيق · As in the app",
        .gold: "ذهبي · Gold", .mint: "نعناعي · Mint", .sky: "سماوي · Sky", .rose: "وردي · Rose",
        .lavender: "بنفسجي · Lavender", .sand: "رملي · Sand", .white: "أبيض · White",
        .custom: "لوني · My colour"]
}

enum WDigits: String, AppEnum {
    case app, latin, arabic
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "الأرقام · Digits"
    static var caseDisplayRepresentations: [WDigits: DisplayRepresentation] = [
        .app: "كما في التطبيق · As in the app", .latin: "123", .arabic: "١٢٣"]
}

 
enum WTextSize: String, AppEnum {
    case s, m, l, xl
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "حجم الخط · Text size"
    static var caseDisplayRepresentations: [WTextSize: DisplayRepresentation] = [
        .s: "صغير · Small", .m: "عادي · Normal", .l: "كبير · Large", .xl: "كبير جدًا · Extra large"]
     
    var scale: CGFloat {
        switch self {
        case .s: return 0.92
        case .m: return 1.06
        case .l: return 1.18
        case .xl: return 1.32
        }
    }
}

enum WLanguage: String, AppEnum {
    case app, ar, en
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "اللغة · Language"
    static var caseDisplayRepresentations: [WLanguage: DisplayRepresentation] = [
        .app: "كما في التطبيق · As in the app", .ar: "العربية", .en: "English"]
}

enum WDhikrSet: String, AppEnum {
    case auto, morning, evening, sleep, prayer
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "الأذكار · Adhkar"
    static var caseDisplayRepresentations: [WDhikrSet: DisplayRepresentation] = [
        .auto: "حسب الوقت · By the time of day",
        .morning: "أذكار الصباح · Morning", .evening: "أذكار المساء · Evening",
        .sleep: "أذكار النوم · Before sleep", .prayer: "بعد الصلاة · After prayer"]
}

 
struct StyleIntent: WidgetConfigurationIntent {
    static var title: LocalizedStringResource = "نمط الودجة · Widget style"
    static var description = IntentDescription("اختر الشكل والألوان · Pick the look and colours.")

    @Parameter(title: "النمط · Style", default: .app) var theme: WTheme
    @Parameter(title: "الصورة · Picture", default: .app) var image: WImage
    @Parameter(title: "لون التمييز · Accent", default: .app) var accent: WAccent
    @Parameter(title: "الأرقام · Digits", default: .app) var digits: WDigits
    @Parameter(title: "حجم الخط · Text size", default: .m) var textSize: WTextSize  
    @Parameter(title: "اللغة · Language", default: .app) var language: WLanguage
    @Parameter(title: "المكان · Position", default: .app) var spot: WSpot  

    init() {}

    var style: WidgetStyleChoice { WidgetStyleChoice(theme: theme, image: image, accent: accent, digits: digits, language: language, textSize: textSize, spot: spot) }
}

 
struct DhikrIntent: WidgetConfigurationIntent {
    static var title: LocalizedStringResource = "ذكر الوقت · Dhikr of the moment"
    static var description = IntentDescription("أذكار الصباح والمساء حسب الوقت · Morning / evening adhkar by the time of day.")

    @Parameter(title: "الأذكار · Adhkar", default: .auto) var adhkar: WDhikrSet
    @Parameter(title: "النمط · Style", default: .app) var theme: WTheme
    @Parameter(title: "الصورة · Picture", default: .app) var image: WImage
    @Parameter(title: "لون التمييز · Accent", default: .app) var accent: WAccent
    @Parameter(title: "الأرقام · Digits", default: .app) var digits: WDigits
    @Parameter(title: "حجم الخط · Text size", default: .m) var textSize: WTextSize  
    @Parameter(title: "اللغة · Language", default: .app) var language: WLanguage
    @Parameter(title: "المكان · Position", default: .app) var spot: WSpot  

    init() {}

    var style: WidgetStyleChoice { WidgetStyleChoice(theme: theme, image: image, accent: accent, digits: digits, language: language, textSize: textSize, spot: spot) }
}

struct WidgetStyleChoice {
    var theme: WTheme = .app
    var image: WImage = .app
    var accent: WAccent = .app
    var digits: WDigits = .app
    var language: WLanguage = .app
    var textSize: WTextSize = .m
     
    var mode: WMode = .auto
    var occasion: WOccasion = .auto
     
     
    var spot: WSpot = .app
    var family: WidgetFamily = .systemSmall
}

 

enum WMode: String, AppEnum {
     
     
    case auto, dark, light, clear, blur, tint
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "المظهر · Appearance"
    static var caseDisplayRepresentations: [WMode: DisplayRepresentation] = [
        .auto: "حسب النظام · Automatic", .dark: "داكن · Dark", .light: "فاتح · Light",
        .clear: "شفاف · Clear", .blur: "ضبابي · Frosted", .tint: "ملوّن · Tinted"]
}

enum WOccasion: String, AppEnum {
    case auto, ramadan, fitr, arafah, adha, newYear, ashura, white, monThu
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "المناسبة · Occasion"
    static var caseDisplayRepresentations: [WOccasion: DisplayRepresentation] = [
        .auto: "الأقرب · Nearest",
        .ramadan: "رمضان · Ramadan", .fitr: "عيد الفطر · Eid al-Fitr", .arafah: "يوم عرفة · Day of Arafah",
        .adha: "عيد الأضحى · Eid al-Adha", .newYear: "رأس السنة الهجرية · Islamic New Year", .ashura: "عاشوراء · Ashura",
        .white: "الأيام البيض · White days", .monThu: "صيام الاثنين والخميس · Monday / Thursday fast"]
}

 
struct MinimalIntent: WidgetConfigurationIntent {
    static var title: LocalizedStringResource = "ودجة بسيطة · Minimal widget"
    static var description = IntentDescription("خلفية سادة ولون تمييز · Plain background and an accent colour.")

    @Parameter(title: "المظهر · Appearance", default: .auto) var mode: WMode
    @Parameter(title: "لون التمييز · Accent", default: .app) var accent: WAccent
    @Parameter(title: "الأرقام · Digits", default: .app) var digits: WDigits
    @Parameter(title: "حجم الخط · Text size", default: .m) var textSize: WTextSize  
    @Parameter(title: "اللغة · Language", default: .app) var language: WLanguage

    init() {}

    var style: WidgetStyleChoice { WidgetStyleChoice(accent: accent, digits: digits, language: language, textSize: textSize, mode: mode) }
}

 
struct LockTextIntent: WidgetConfigurationIntent {
    static var title: LocalizedStringResource = "الشاشة المقفلة · Lock screen"
    static var description = IntentDescription("نص فقط بلون النظام · Text only, in the system tint.")

    @Parameter(title: "الأرقام · Digits", default: .app) var digits: WDigits
    @Parameter(title: "حجم الخط · Text size", default: .m) var textSize: WTextSize  
    @Parameter(title: "اللغة · Language", default: .app) var language: WLanguage

    init() {}

    var style: WidgetStyleChoice { WidgetStyleChoice(digits: digits, language: language, textSize: textSize) }
}

 
struct OccasionIntent: WidgetConfigurationIntent {
    static var title: LocalizedStringResource = "المناسبة · Occasion"
    static var description = IntentDescription("العد التنازلي لمناسبة من التقويم الهجري · Countdown to a Hijri occasion.")

    @Parameter(title: "المناسبة · Occasion", default: .auto) var occasion: WOccasion
    @Parameter(title: "المظهر · Appearance", default: .auto) var mode: WMode
    @Parameter(title: "لون التمييز · Accent", default: .app) var accent: WAccent
    @Parameter(title: "الأرقام · Digits", default: .app) var digits: WDigits
    @Parameter(title: "حجم الخط · Text size", default: .m) var textSize: WTextSize  
    @Parameter(title: "اللغة · Language", default: .app) var language: WLanguage

    init() {}

    var style: WidgetStyleChoice { WidgetStyleChoice(accent: accent, digits: digits, language: language, textSize: textSize, mode: mode, occasion: occasion) }
}
