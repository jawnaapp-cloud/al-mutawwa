/* What this copy of the app has. Loaded first on every page.
   The public source leaves out all content that is not ours to give away (see README.md, "What is not included").
   Add your own content at the paths named in docs/content.md, then set the matching line to true. */
window.FAWZ_OPEN = {
  // Address of your own server for places, mosques, metal prices, contact and account copy. Empty = the app stays on the device.
  api: '',
  content: {
    adhkar: false,        // /islam/adhkar/data/
    aqeeda: false,        // /islam/aqeeda/data/
    audio: false,         // /quran/audio/<reciter>/<surah>.mp3
    books: false,         // /islam/books/data/
    daily: false,         // /islam/today/data/ (verse, hadith and lesson of the day)
    feqh: false,          // /islam/feqh/data/
    hadith: false,        // /hadith/data/
    hajj: false,          // /islam/hajj/hajj-data.js and hajj-refs.js
    inspire: false,       // /islam/inspire/img/ and texts
    mushaf: false,        // /islam/mushaf/ (printed page layout and page fonts)
    recitations: false,   // /islam/mushafs/data/ (other readings)
    tafsir: false,        // /quran/data/muharrar.json (short tafsir under each ayah)
    tajweed: false,       // /quran/data/tajweed/ and /islam/tajweed/data/
    tasmee: false,        // /islam/tasmee/tilawa/ (run scripts/setup-tilawa.mjs)
    translations: false,  // /quran/data/tx/ (run scripts/fetch-quranenc.mjs)
    words: false          // /islam/words/data/ (word meanings)
  }
};
