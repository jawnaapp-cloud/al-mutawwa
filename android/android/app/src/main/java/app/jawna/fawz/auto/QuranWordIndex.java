package app.jawna.fawz.auto;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.zip.GZIPInputStream;

 
final class QuranWordIndex {
     
    static final String ASSET = "fawz-gharib.idx";
    static final int MAX_TERM_LENGTH = 100;
    private static final int MAX_SPOKEN_LENGTH = 320;
    private static final Pattern MARKS = Pattern.compile("[\\p{M}\\p{Cf}ـ]");
    private static final Pattern WORD_SEPARATORS = Pattern.compile("[^\\p{L}\\p{N}]+");
    private static final Pattern QUERY_SEPARATORS = Pattern.compile("[^\\p{L}\\p{N}'’\\-]+");
    private static final Pattern COMMAND = Pattern.compile(
            "^(?:ما معن[ىي]|معن[ىي]|[اأإآٱ]شرح(?: كلم[ةه])?|تفسير(?: كلم[ةه])?"
                    + "|meaning of|explain(?:(?: the)? word)?) (.+)$", Pattern.CASE_INSENSITIVE);
    private static final Pattern SENTENCE_END = Pattern.compile("(?<=[.!?؟…])\\s+");
    private static final Pattern LATIN_ARTICLE = Pattern.compile("^(?:al|l)[- ]");
    private static final Pattern NON_LATIN = Pattern.compile("[^a-z]");

    static final class Entry {
        final int surah;
        final int ayah;
        final String word;
        final String meaning;

        Entry(int surah, int ayah, String word, String meaning) {
            this.surah = surah;
            this.ayah = ayah;
            this.word = word;
            this.meaning = meaning;
        }

        String spokenMeaning() {
            String[] sentences = SENTENCE_END.split(meaning, 3);
            String text = sentences.length == 1 ? sentences[0] : sentences[0] + " " + sentences[1];
            if (text.length() <= MAX_SPOKEN_LENGTH) return text;
            int space = text.lastIndexOf(' ', MAX_SPOKEN_LENGTH - 1);
            return text.substring(0, space > 0 ? space : MAX_SPOKEN_LENGTH - 1) + "…";
        }
    }

    private final Map<String, List<Entry>> entries = new HashMap<>();
    private final Map<String, List<Entry>> components = new HashMap<>();
    private final Map<String, List<Entry>> withoutPrefixes = new HashMap<>();
    private final Map<String, List<Entry>> transliterations = new HashMap<>();

    static String commandTerm(String query) {
        if (query == null || query.length() > 512) return null;
        String clean = QUERY_SEPARATORS.matcher(stripMarks(query, Normalizer.Form.NFKC)).replaceAll(" ").trim();
        Matcher match = COMMAND.matcher(clean);
        if (!match.matches()) return null;
        String word = match.group(1);
        return word.length() <= MAX_TERM_LENGTH && !normalize(word).isEmpty() ? word : null;
    }

    private static String stripMarks(String text, Normalizer.Form form) {
        return MARKS.matcher(Normalizer.normalize(text, form)).replaceAll("");
    }

    static String normalize(String text) {
        String folded = stripMarks(text, Normalizer.Form.NFKD).toLowerCase(Locale.ROOT)
                .replace('ٱ', 'ا').replace('ى', 'ي').replace('ی', 'ي').replace('ة', 'ه').replace("ء", "");
        return WORD_SEPARATORS.matcher(folded).replaceAll(" ").trim();
    }

     
    private static List<String> variants(String word) {
        List<String> keys = new ArrayList<>(4);
        keys.add(word);
        if (word.length() > 2 && (word.startsWith("و") || word.startsWith("ف"))) {
            word = word.substring(1);
            keys.add(word);
        }
        if (word.length() > 2 && word.startsWith("ب")) {
            word = word.substring(1);
            keys.add(word);
        }
        if (word.length() > 3 && word.startsWith("ال")) keys.add(word.substring(2));
        return keys;
    }

    private static String latinKey(String text) {
        String folded = stripMarks(text, Normalizer.Form.NFKD).toLowerCase(Locale.ROOT);
        return NON_LATIN.matcher(LATIN_ARTICLE.matcher(folded).replaceFirst("")).replaceAll("");
    }

    static QuranWordIndex read(InputStream stream) throws IOException {
        QuranWordIndex index = new QuranWordIndex();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(
                new GZIPInputStream(stream), StandardCharsets.UTF_8))) {
            String line;
            while ((line = reader.readLine()) != null) {
                String[] fields = line.split("\t", -1);
                if (fields.length != 5) throw new IOException("Invalid gharib index row");
                index.add(new Entry(Integer.parseInt(fields[0]), Integer.parseInt(fields[1]), fields[2], fields[3]), fields[4]);
            }
        }
        return index;
    }

    private void add(Entry entry, String aliases) {
        String phrase = normalize(entry.word);
        addHit(entries, phrase, entry);
        for (String word : phrase.split(" ")) {
            if (!word.equals(phrase)) addHit(components, word, entry);
            for (String key : variants(word)) addHit(withoutPrefixes, key, entry);
        }
        for (String alias : aliases.split(",")) {
            String key = latinKey(alias);
            addHit(transliterations, key, entry);
             
            if (key.length() > 3 && "aiu".indexOf(key.charAt(key.length() - 1)) >= 0) {
                addHit(transliterations, key.substring(0, key.length() - 1), entry);
            }
        }
    }

    private static void addHit(Map<String, List<Entry>> index, String key, Entry entry) {
        if (!key.isEmpty()) index.computeIfAbsent(key, unused -> new ArrayList<>()).add(entry);
    }

    private static Entry first(List<Entry> hits, int surah) {
        if (hits != null) {
            for (Entry entry : hits) if (surah == 0 || entry.surah == surah) return entry;
        }
        return null;
    }

    Entry lookup(String word, int currentSurah, int savedSurah) {
        String key = normalize(word);
        if (key.isEmpty()) return null;
        boolean latin = key.matches("[a-z ]+");
        for (int surah : new int[] {currentSurah, savedSurah, 0}) {
             
            if (surah < 0) continue;
            Entry hit = latin ? first(transliterations.get(latinKey(word)), surah) : findArabic(key, surah);
            if (hit != null) return hit;
        }
        return null;
    }

    private Entry findArabic(String key, int surah) {
        Entry hit = first(entries.get(key), surah);
        if (hit != null || key.indexOf(' ') >= 0) return hit;
        hit = first(components.get(key), surah);
        if (hit != null) return hit;
        for (String variant : variants(key)) {
            hit = first(withoutPrefixes.get(variant), surah);
            if (hit != null) return hit;
        }
        return null;
    }
}
