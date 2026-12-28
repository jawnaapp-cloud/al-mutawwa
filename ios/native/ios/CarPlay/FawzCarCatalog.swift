import Foundation

 
enum FawzCarCatalog {
    struct Reciter {
        let id: Int
        let ar: String
        let en: String
        let artworkFile: String?

        var name: String { label(ar, en) }

        var artworkURL: URL? {
            artworkFile.flatMap { URL(string: "https://your-server.example/islam/quran-media/art/\($0)-256.webp") }
        }
    }

     
    static func label(_ ar: String, _ en: String, _ args: String...) -> String {
        FawzText.fill(FawzText.pick(IslamSettingsStore.load().lang, ar, en), args)
    }

    static func surahName(_ number: Int) -> String {
        let (ar, en) = surahs[number - 1]
        return label(ar, en)
    }

    static func reciter(_ id: Int) -> Reciter? {
        reciters.first { $0.id == id }
    }

    static let reciters: [Reciter] = [
        Reciter(id: 7, ar: "مشاري العفاسي", en: "Mishary Alafasy", artworkFile: nil),
        Reciter(id: 97, ar: "ياسر الدوسري", en: "Yasser Al-Dosari", artworkFile: "160423962"),
        Reciter(id: 3, ar: "عبد الرحمن السديس", en: "Abdul Rahman Al-Sudais", artworkFile: "104628847"),
        Reciter(id: 10, ar: "سعود الشريم", en: "Saud Al-Shuraim", artworkFile: "53977966"),
        Reciter(id: 2, ar: "عبد الباسط عبد الصمد (مرتل)", en: "Abdul Basit Abdul Samad (Murattal)", artworkFile: nil),
        Reciter(id: 1, ar: "عبد الباسط عبد الصمد (مجود)", en: "Abdul Basit Abdul Samad (Mujawwad)", artworkFile: nil),
        Reciter(id: 6, ar: "محمود خليل الحصري", en: "Mahmoud Khalil Al-Husary", artworkFile: "5304151"),
        Reciter(id: 9, ar: "محمد صديق المنشاوي", en: "Mohamed Siddiq Al-Minshawi", artworkFile: "2440470"),
        Reciter(id: 4, ar: "أبو بكر الشاطري", en: "Abu Bakr Al-Shatri", artworkFile: nil),
        Reciter(id: 5, ar: "هاني الرفاعي", en: "Hani Al-Rifai", artworkFile: nil),
        Reciter(id: 161, ar: "خليفة الطنيجي", en: "Khalifa Al-Tunaiji", artworkFile: nil),
    ]

    private static let surahs = [
        ("الفاتحة", "Al-Fatihah"),
        ("البقرة", "Al-Baqarah"),
        ("آل عمران", "Ali Imran"),
        ("النساء", "An-Nisa"),
        ("المائدة", "Al-Maidah"),
        ("الأنعام", "Al-Anam"),
        ("الأعراف", "Al-Araf"),
        ("الأنفال", "Al-Anfal"),
        ("التوبة", "At-Tawbah"),
        ("يونس", "Yunus"),
        ("هود", "Hud"),
        ("يوسف", "Yusuf"),
        ("الرعد", "Ar-Rad"),
        ("إبراهيم", "Ibrahim"),
        ("الحجر", "Al-Hijr"),
        ("النحل", "An-Nahl"),
        ("الإسراء", "Al-Isra"),
        ("الكهف", "Al-Kahf"),
        ("مريم", "Maryam"),
        ("طه", "Ta-Ha"),
        ("الأنبياء", "Al-Anbiya"),
        ("الحج", "Al-Hajj"),
        ("المؤمنون", "Al-Muminun"),
        ("النور", "An-Nur"),
        ("الفرقان", "Al-Furqan"),
        ("الشعراء", "Ash-Shuara"),
        ("النمل", "An-Naml"),
        ("القصص", "Al-Qasas"),
        ("العنكبوت", "Al-Ankabut"),
        ("الروم", "Ar-Rum"),
        ("لقمان", "Luqman"),
        ("السجدة", "As-Sajdah"),
        ("الأحزاب", "Al-Ahzab"),
        ("سبأ", "Saba"),
        ("فاطر", "Fatir"),
        ("يس", "Ya-Sin"),
        ("الصافات", "As-Saffat"),
        ("ص", "Sad"),
        ("الزمر", "Az-Zumar"),
        ("غافر", "Ghafir"),
        ("فصلت", "Fussilat"),
        ("الشورى", "Ash-Shura"),
        ("الزخرف", "Az-Zukhruf"),
        ("الدخان", "Ad-Dukhan"),
        ("الجاثية", "Al-Jathiyah"),
        ("الأحقاف", "Al-Ahqaf"),
        ("محمد", "Muhammad"),
        ("الفتح", "Al-Fath"),
        ("الحجرات", "Al-Hujurat"),
        ("ق", "Qaf"),
        ("الذاريات", "Adh-Dhariyat"),
        ("الطور", "At-Tur"),
        ("النجم", "An-Najm"),
        ("القمر", "Al-Qamar"),
        ("الرحمن", "Ar-Rahman"),
        ("الواقعة", "Al-Waqiah"),
        ("الحديد", "Al-Hadid"),
        ("المجادلة", "Al-Mujadilah"),
        ("الحشر", "Al-Hashr"),
        ("الممتحنة", "Al-Mumtahanah"),
        ("الصف", "As-Saff"),
        ("الجمعة", "Al-Jumuah"),
        ("المنافقون", "Al-Munafiqun"),
        ("التغابن", "At-Taghabun"),
        ("الطلاق", "At-Talaq"),
        ("التحريم", "At-Tahrim"),
        ("الملك", "Al-Mulk"),
        ("القلم", "Al-Qalam"),
        ("الحاقة", "Al-Haqqah"),
        ("المعارج", "Al-Maarij"),
        ("نوح", "Nuh"),
        ("الجن", "Al-Jinn"),
        ("المزمل", "Al-Muzzammil"),
        ("المدثر", "Al-Muddaththir"),
        ("القيامة", "Al-Qiyamah"),
        ("الإنسان", "Al-Insan"),
        ("المرسلات", "Al-Mursalat"),
        ("النبأ", "An-Naba"),
        ("النازعات", "An-Naziat"),
        ("عبس", "Abasa"),
        ("التكوير", "At-Takwir"),
        ("الانفطار", "Al-Infitar"),
        ("المطففين", "Al-Mutaffifin"),
        ("الانشقاق", "Al-Inshiqaq"),
        ("البروج", "Al-Buruj"),
        ("الطارق", "At-Tariq"),
        ("الأعلى", "Al-Ala"),
        ("الغاشية", "Al-Ghashiyah"),
        ("الفجر", "Al-Fajr"),
        ("البلد", "Al-Balad"),
        ("الشمس", "Ash-Shams"),
        ("الليل", "Al-Layl"),
        ("الضحى", "Ad-Duha"),
        ("الشرح", "Ash-Sharh"),
        ("التين", "At-Tin"),
        ("العلق", "Al-Alaq"),
        ("القدر", "Al-Qadr"),
        ("البينة", "Al-Bayyinah"),
        ("الزلزلة", "Az-Zalzalah"),
        ("العاديات", "Al-Adiyat"),
        ("القارعة", "Al-Qariah"),
        ("التكاثر", "At-Takathur"),
        ("العصر", "Al-Asr"),
        ("الهمزة", "Al-Humazah"),
        ("الفيل", "Al-Fil"),
        ("قريش", "Quraysh"),
        ("الماعون", "Al-Maun"),
        ("الكوثر", "Al-Kawthar"),
        ("الكافرون", "Al-Kafirun"),
        ("النصر", "An-Nasr"),
        ("المسد", "Al-Masad"),
        ("الإخلاص", "Al-Ikhlas"),
        ("الفلق", "Al-Falaq"),
        ("الناس", "An-Nas"),
    ]

    static var surahCount: Int { surahs.count }

    static let morning = [
        "h75", "h76", "h77m", "h78m", "h79", "h80m", "h81m", "h82",
        "h83", "h84", "h85", "h86", "h87", "h88", "h89m", "h90m",
        "h91", "h92", "h93", "h94", "h95", "h96", "h97", "h98",
    ]
    static let evening = [
        "h75", "h76", "h78e", "h79", "h82", "h83", "h84", "h85",
        "h86", "h87", "h88", "h91", "h92", "h93", "h94", "h95",
        "h96", "h97", "h98",
    ]
}
