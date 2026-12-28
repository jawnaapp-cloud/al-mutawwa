# Adding your own content

The code for every tool is here. Much of the content is not, because it belongs to others. A tool without content shows one short message. To switch a tool on:

1. Get content that you are allowed to use, and keep its licence and source with it.
2. Put the files at the path in the table.
3. Set the matching line in `web/islam/open-config.js` to `true`.

There is no written format for every file yet. The script named in the last column reads the file, so that is where to look. If something is unclear, open an issue.

| Line in `open-config.js` | Files | Read by |
|---|---|---|
| `translations` | `web/quran/data/tx/index.json` and `web/quran/data/tx/<id>/NNN.json` (a list of strings, one per ayah). `node scripts/fetch-quranenc.mjs` writes them for you | `web/quran/tafsir-extra.js` |
| `tafsir` | `web/quran/data/muharrar.json`, the short tafsir under each ayah | `web/quran/muharrar.js` |
| `tasmee` | `web/islam/tasmee/tilawa/`. `node scripts/setup-tilawa.mjs` writes it for you | `web/islam/tasmee/tasmee-tilawa.js` |
| `audio` | `web/quran/audio/<reciter number>/<surah>.mp3`, for example `7/001.mp3`. One file per surah | `web/quran/quran.js`, `web/alarm/alarm.js` |
| `mushaf` | `web/islam/mushaf/`, page layout and page fonts of a printed Mushaf | `web/quran/quran.js` |
| `recitations` | `web/islam/mushafs/data/`, other readings such as Warsh | `web/quran/quran.js` |
| `tajweed` | `web/quran/data/tajweed/`, `web/islam/tajweed/data/` | `web/quran/quran.js`, `web/islam/tajweed/tajweed.js` |
| `words` | `web/islam/words/data/NNN.json`, `web/islam/learn/data/` | `web/islam/words/words.js`, `web/islam/learn/meaning.js` |
| `adhkar` | `web/islam/adhkar/data/adhkar.json`, `collections.json` | `web/islam/adhkar/adhkar.js` |
| `hadith` | `web/hadith/data/` | `web/hadith/hadith.js` |
| `daily` | `web/islam/today/data/` | `web/islam/today/today.js` |
| `books` | `web/islam/books/data/` and the empty list `BOOKS` in `books.js` | `web/islam/books/books.js` |
| `feqh`, `aqeeda` | `web/islam/feqh/data/`, `web/islam/aqeeda/data/` | `feqh.js`, `aqeeda.js` in the same folders |
| `hajj` | `web/islam/hajj/hajj-data.js`, `hajj-refs.js` | `web/islam/hajj/index.html` |
| `inspire` | `web/islam/inspire/img/`, `web/islam/inspire/data/` | `web/islam/inspire/` |

Set a line to `true` only when its files are there. Otherwise the tool will say that it could not load.

## Your own server

`api` in the same file is the address of a server that you write. It answers these paths: `/islam/api/place`, `/islam/api/mosques`, `/islam/api/metals`, `/islam/api/support/`, `/islam/api/asr`, `/api/islam/prefs`, `/api/islam/device-prefs`, `/api/islam/xsync`. There is no written description of the answers, and we have tested this repository only without a server.

The phone apps use the made-up address `https://your-server.example`, which never answers. Search for it in `android/` and `ios/` and put in your own.

## Links that still name jawna.app

Shared cards, shared links, calendar entries and the `canonical` lines of the pages use `https://jawna.app`, the address of the original app. The pages do not call it. Search for `jawna.app` in `web/` and put in your own address before you publish a copy.

## Phone apps

- **App IDs.** Change `app.jawna.fawz` and the app groups before you publish anything.
- **Stand-in sound.** `ios/native/sounds/fawz-recitation.wav` is a copy of the soft bell. The store app has a recitation there.
- **Left out of the car screens.** The travel dua recording and the hadith list. Put your recording at `android/android/app/src/main/res/raw/fawz_travel_dua.mp3` and the menu entry comes back.
- **Speech model of the phone apps.** `fawz-ctc.onnx` is not included, because the rights to part of its training recordings are not clear. Without it the phone apps have no on-device recitation check of their own.
- **Push messages.** They need your own Firebase project and `google-services.json`.
- **Widgets.** The verse of the day uses Tanzil's text. Hadith, adhkar and dua widgets are empty.
