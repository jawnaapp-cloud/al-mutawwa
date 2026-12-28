<img src="web/islam/icons/icon-192.png" alt="Al Mutawwa icon" width="88">

# Al Mutawwa (Fawz)

An Islamic app for the web, Android and iPhone: Quran reading, prayer times, qibla, tasbih, memorising, zakat, Hijri calendar and alarms, in Arabic and English. No account needed.

[Website](https://jawna.app/en/fawz) · [App Store](https://apps.apple.com/app/id6820670457) · [Google Play](https://play.google.com/store/apps/details?id=app.jawna.fawz) · [العربية](#العربية)

<p>
<img src="screenshots/home-ar.png" alt="Home screen in Arabic" width="250">
<img src="screenshots/quran-en.png" alt="Quran page, Surah Al-Kahf" width="250">
<img src="screenshots/prayer-en.png" alt="Prayer times for Cairo in English" width="250">
</p>

The pictures were taken from this repository.

**Read this first:** the code is complete, but much of the content of the store app belongs to others and is not here. Hadith, adhkar texts, tafsir, recitations and the printed Mushaf are left out. See [What is not included](#what-is-not-included-and-why).

## Run it

You need [Node.js](https://nodejs.org) 20 or newer. There is nothing to install and no build step.

```
npm start
```

Open http://127.0.0.1:8080/ . For another port: `node server.mjs --port 9000`.

The app is the plain files in `web/`, so any static web host works too. Put `web/` at the root of the address. Use https on a real host: browsers allow location, notifications and offline use only there (and on localhost).

## What works

All of this runs with no server and keeps its data on the device:

- **Quran** in the Hafs reading, with Tanzil's Uthmani text and open fonts: index, search, bookmarks, highlights, notes, reading plan, light and dark colours.
- **Prayer times** for any city in the list or your location, with several calculation methods, and a timetable for the week and month.
- **Qibla** by compass and angle, and on a map.
- **Alarms and reminders**, by clock or by prayer, with tasks such as completing a verse before the alarm stops.
- **Memorising**: plan, repeat, tests and progress.
- **Tasbih**, **zakat** calculator, **Hijri calendar**, **Ramadan** page, **water** tracker, and lists of charities and fatwa offices.
- After the first visit the Quran page opens without a connection.

Limits to know about:

- In a browser, an alarm rings only while its page is open. The phone apps use the phone's own alarms.
- Prayer times are calculated. The official tables that the store app has for the UAE are not here, so times can differ from your mosque by some minutes. Check with your local authority.
- Until you choose a city, the app shows times for Al Ain in the UAE.
- Gold and silver prices for zakat are typed in by hand.

## Two optional downloads

**Recitation checking.** This downloads [Tilawa](https://github.com/yazinsai/tilawa) 3.0.0 (MIT) and its speech models, about 60 MB, and switches the tool on:

```
node scripts/setup-tilawa.mjs
```

We ran the script and opened the tool. We did not test it with a real voice in this version.

**Translations and tafsir** from [QuranEnc.com](https://quranenc.com):

```
node scripts/fetch-quranenc.mjs --list en
node scripts/fetch-quranenc.mjs english_saheeh
```

These texts are not under our licence. QuranEnc asks you not to change them, to name the publisher, the source and the version, and to keep up with new versions. Do not commit them to a fork.

## What needs a server

The server we run is private and not in this repository. Without one, these do nothing or say so: account and copy of your data, contact form, mosque list, city search on the map, live metal prices, recitation checking on a server. If you write your own, see [docs/content.md](docs/content.md).

## What is not included, and why

| Left out | Why | What you get instead |
|---|---|---|
| Hadith collections, books, lessons of fiqh and creed, Hajj guide texts | Modern editions, grading and wording belong to their publishers | A short message, and the code |
| Adhkar texts (Hisn al-Muslim) | Rights of the book | A short message. The tasbih counter works |
| Tafsir and translations | Each has its own terms | A script that downloads from QuranEnc |
| Recitations and the Madinah adhan | Rights of the reciters and the mosque | One adhan recording that is free to use, tones and nature sounds |
| Printed Mushaf pages, King Fahd Complex fonts, other readings | Not ours to share | Amiri Quran, Scheherazade New and other open fonts |
| Tajweed colours, word meanings, Quran.com data | Their terms do not allow a public copy | A short message |
| Official prayer tables | No clear permission | Calculated times |
| Reciter photos, logos of charities | Belong to them | Letters and plain icons |
| Server, signing keys, Firebase settings, usage counters, updates over the air | Private, or they talk to our servers | Use your own |
| Comments in the source | They held internal notes | Names in the code, and this file |

How to add your own content: [docs/content.md](docs/content.md).

## Privacy

With no server set, what you enter stays in the browser or phone. We opened every page of this version with the network watched. The only requests outside its own address were for map pictures from Esri. The qibla map asks for them, and so does the small map on the prayer times page once you have chosen a city or your location. **The address of a map picture shows roughly which place you look at**, so Esri can see that. The street map asks OpenStreetMap in the same way. Links you tap and text you share go where you send them. Some browsers send speech typing to their maker.

The store apps and jawna.app contain parts that were removed here, such as counters of picture shares, and have their own privacy policy.

## Build the phone apps

The phone apps are [Capacitor](https://capacitorjs.com) projects that pack `web/`.

### Android

Needs JDK 21, and the Android SDK (platform 36, NDK and CMake). Set `ANDROID_HOME`.

```
cd android
npm install
npm run build:debug
```

The result is `android/android/app/build/outputs/apk/debug/app-debug.apk`. We built it this way on Linux from this repository and opened it in an Android 15 emulator. The build downloads whisper.cpp.

### iPhone

Needs a Mac with Xcode, Python 3, Ruby and the `xcodeproj` gem. **We have not built the iPhone app from this repository**, only from our private one, so expect small gaps.

```
cd ios
npm install
npm run sync
npx cap open ios
```

You need your own team, app IDs and app group.

## Where things are

| Folder | What |
|---|---|
| `web/islam/` | Most pages, one folder for each |
| `web/quran/`, `web/alarm/`, `web/prayer/`, `web/hadith/` | Scripts and styles of those pages |
| `web/islam/open-config.js` | What content and server this copy has |
| `web/islam/ui/` | Shared parts: settings, icons, languages |
| `android/`, `ios/` | The phone projects, with widgets, alarms and car screens |
| `scripts/` | The optional downloads |

## How this repository is made

The app is developed in a private repository and exported here by a script after a release. History starts with the first export. Pull requests are welcome, but we apply them by hand on our side, and they come back with a later export. See [CONTRIBUTING.md](CONTRIBUTING.md).

Much of this code was written with the help of AI tools, with people deciding what to build. Many of the pictures were made with AI too. Expect long lines and some old names.

If you find a mistake in anything religious, please tell us.

## Licence

Our code is under the [MIT licence](LICENSE). Fonts, the Quran text, the city list and other parts have their own licences: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The Quran text is from the [Tanzil Project](https://tanzil.net), CC BY 3.0, and may not be changed. City names are from [GeoNames](https://www.geonames.org), CC BY 4.0. The names and the icon are not covered: [TRADEMARKS.md](TRADEMARKS.md). Security problems: [SECURITY.md](SECURITY.md). Contact: support@jawna.app

---

<div dir="rtl">

## العربية

**المطوع (فوز)** تطبيق إسلامي للمتصفح وأندرويد وآيفون: قراءة القرآن، وأوقات الصلاة، والقبلة، والسبحة، والحفظ، والزكاة، والتقويم الهجري، والمنبهات، بالعربية والإنجليزية، دون الحاجة إلى حساب. الشيفرة مفتوحة المصدر برخصة MIT.

[موقع التطبيق](https://jawna.app/ar/fawz) · [متجر App Store](https://apps.apple.com/app/id6820670457) · [متجر Google Play](https://play.google.com/store/apps/details?id=app.jawna.fawz)

**تنبيه:** الشيفرة كاملة، لكن كثيرًا من محتوى التطبيق الأصلي حقوقه لأصحابه وليس هنا. لا يضم هذا المستودع الحديث ولا نصوص الأذكار ولا التفسير ولا التلاوات ولا المصحف المطبوع.

### التشغيل

تحتاج إلى Node.js الإصدار 20 أو أحدث. لا يوجد شيء لتثبيته ولا خطوة بناء. نفّذ الأمر التالي داخل المجلد:

</div>

```
npm start
```

<div dir="rtl">

ثم افتح العنوان http://127.0.0.1:8080/ في المتصفح.

### ما يعمل دون خادم

- القرآن برواية حفص بنص مشروع تنزيل وخطوط مفتوحة: الفهرس والبحث والعلامات والتظليل والملاحظات وخطة القراءة.
- أوقات الصلاة لمدينتك أو موقعك بعدة طرق حساب، مع جدول الأسبوع والشهر.
- القبلة بالبوصلة والزاوية وعلى الخريطة.
- المنبهات والتذكيرات حسب الساعة أو الصلاة.
- مساعد الحفظ: خطة وتكرار واختبار ومتابعة.
- السبحة، وحاسبة الزكاة، والتقويم الهجري، وصفحة رمضان، ومتابعة شرب الماء، وقوائم الجمعيات الخيرية وجهات الفتوى.

أمور يجب معرفتها:

- في المتصفح لا يرن المنبه إلا والصفحة مفتوحة. أما تطبيقات الهاتف فتستخدم منبهات الهاتف نفسه.
- أوقات الصلاة محسوبة، وليست من الجداول الرسمية، فقد تختلف عن مسجدك بدقائق. راجع الجهة الرسمية في بلدك.
- يعرض التطبيق مواقيت مدينة العين إلى أن تختار مدينتك.
- تُدخل أسعار الذهب والفضة في حاسبة الزكاة يدويًا.

### تنزيلان اختياريان

التسميع يحتاج نموذج [Tilawa](https://github.com/yazinsai/tilawa)، وحجمه نحو 60 ميغابايت. والتراجم والتفاسير تُنزّل من موقع [QuranEnc](https://quranenc.com)، ولها شروطها: لا تُغيَّر، ويُذكر الناشر والمصدر ورقم الإصدار.

</div>

```
node scripts/setup-tilawa.mjs
node scripts/fetch-quranenc.mjs --list ar
```

<div dir="rtl">

شغّلنا الأول وفتحنا الأداة، لكننا لم نجرّبها بصوت حقيقي في هذه النسخة.

### ما لم نضعه هنا

- كتب الحديث والفقه والعقيدة وحصن المسلم، لأن حقوق طبعاتها لناشريها.
- التلاوات وأذان المسجد النبوي وصور القراء.
- خطوط مجمع الملك فهد وصفحات المصحف المطبوع والروايات الأخرى.
- ألوان التجويد ومعاني الكلمات وبيانات Quran.com.
- شيفرة الخادم ومفاتيح التوقيع والعدّادات والتحديثات التلقائية.

كل أداة ينقصها المحتوى تعرض رسالة قصيرة. ولإضافة محتواك اقرأ [docs/content.md](docs/content.md).

### الخصوصية

ما تكتبه يبقى على جهازك ما دمت لم تضف خادمًا. فتحنا كل الصفحات وراقبنا الشبكة، ولم يخرج إلا طلب صور الخريطة من Esri: عند فتح خريطة القبلة، وفي الخريطة الصغيرة بصفحة أوقات الصلاة بعد اختيار مدينتك أو موقعك. عنوان صورة الخريطة يدل على المكان بالتقريب. وخريطة الشوارع تطلب صورها من OpenStreetMap بالطريقة نفسها.

### المشاركة

نطوّر التطبيق في مستودع خاص، ثم يصدّره برنامج إلى هنا بعد الإصدارات. نرحب بالبلاغات والاقتراحات، ونطبّق التعديلات المقبولة يدويًا ثم تظهر في تصدير لاحق. وإذا وجدت خطأ في أي أمر شرعي فأخبرنا.

كُتب جزء كبير من الشيفرة بمساعدة أدوات الذكاء الاصطناعي، وصُنعت بها كثير من الصور. بنينا تطبيق أندرويد من هذا المستودع، ولم نجرّب بناء تطبيق آيفون منه.

الشيفرة برخصة [MIT](LICENSE). نص القرآن من [مشروع تنزيل](https://tanzil.net) برخصة CC BY 3.0 ولا يجوز تغييره. ولبقية الأجزاء رخصها: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). والأسماء والشعار غير مشمولين بالرخصة: [TRADEMARKS.md](TRADEMARKS.md). للتواصل: support@jawna.app

</div>
