package app.jawna.fawz.auto;

import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import androidx.media3.common.AudioAttributes;
import androidx.media3.common.C;
import androidx.media3.common.MediaItem;
import androidx.media3.common.ForwardingPlayer;
import androidx.media3.common.PlaybackException;
import androidx.media3.common.Player;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.session.DefaultMediaNotificationProvider;
import androidx.media3.session.LibraryResult;
import androidx.media3.session.MediaLibraryService;
import androidx.media3.session.MediaSession;
import androidx.media3.session.SessionError;
import com.google.common.collect.ImmutableList;
import com.google.common.util.concurrent.Futures;
import com.google.common.util.concurrent.ListenableFuture;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.text.Normalizer;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;
import app.jawna.fawz.FawzOfflineStore;
import app.jawna.fawz.R;
import app.jawna.fawz.widget.DreamData;
import org.json.JSONArray;

 
@UnstableApi
public class QuranLibraryService extends MediaLibraryService {
    private static final String MEANING_ID = "meaning:";
    private ExoPlayer player;
    private ReaderQueue readerQueue;
    private static final java.util.Map<Class<?>, QuranLibraryService> running = new java.util.HashMap<>();
    private String loopId;
    private long loopStart, loopEnd;
    private final Runnable loopCheck = new Runnable() {
        @Override public void run() {
            MediaItem item = player.getCurrentMediaItem();
            if (item == null || !item.mediaId.equals(loopId)) { loopId = null; return; }
            if (player.isPlaying() && player.getCurrentPosition() >= loopEnd - 75) player.seekTo(loopStart);
            if (player.getPlayWhenReady()) handler.postDelayed(this, 80);
        }
    };

     
    public static void setReaderLoop(Class<?> serviceClass, String id, long start, long end) {
        QuranLibraryService service = running.get(serviceClass);
        if (service == null) return;
        service.handler.removeCallbacks(service.loopCheck);
        service.loopId = start >= 0 && end > start ? id : null;
        if (service.loopId != null) {
            service.loopStart = start;
            service.loopEnd = end;
            service.handler.post(service.loopCheck);
        }
    }
    private MediaLibrarySession session;
    private SharedPreferences prefs;
    private final Handler handler = new Handler(Looper.getMainLooper());
     
    private CarPrefs car;
    private CarVoice voice;
    private final ArrayDeque<Runnable> speech = new ArrayDeque<>();
    private MediaItem resumeAfterSpeech;
    private final ExecutorService meaningWorker = Executors.newSingleThreadExecutor();
    private QuranWordIndex meaningIndex;  
    private int carClients;
    private long lastIntro, pendingSeek = -1;
    private JSONArray hadith;
    private final Runnable prayerTick = new Runnable() { @Override public void run() { announcePrayer(); } };
    private final Runnable checkpoint = new Runnable() {
        @Override public void run() {
            if (player != null && player.isPlaying()) save();
            handler.postDelayed(this, 15_000);
        }
    };

    @Override public void onCreate() {
        super.onCreate();
        running.put(getClass(), this);
        prefs = getSharedPreferences("fawz_auto", MODE_PRIVATE);
        car = new CarPrefs(this);
        player = new ExoPlayer.Builder(this).build();
        player.setAudioAttributes(new AudioAttributes.Builder().setUsage(C.USAGE_MEDIA)
                .setContentType(C.AUDIO_CONTENT_TYPE_SPEECH).build(), true);
        player.setHandleAudioBecomingNoisy(true);
        player.setWakeMode(C.WAKE_MODE_NETWORK);
        player.addListener(new Player.Listener() {
            @Override public void onPlayWhenReadyChanged(boolean ready, int reason) {
                handler.removeCallbacks(loopCheck);
                if (ready) {
                    for (QuranLibraryService other : running.values()) {
                        if (other != QuranLibraryService.this && other.player != null && other.player.getPlayWhenReady()) other.player.pause();
                    }
                    if (loopId != null) handler.post(loopCheck);
                }
            }
            @Override public void onEvents(Player p, Player.Events events) {
                if (events.contains(Player.EVENT_PLAY_WHEN_READY_CHANGED)
                        || events.contains(Player.EVENT_PLAYBACK_STATE_CHANGED)
                        || events.contains(Player.EVENT_IS_PLAYING_CHANGED)
                        || events.contains(Player.EVENT_POSITION_DISCONTINUITY)) save();
            }
            @Override public void onMediaItemTransition(MediaItem item, int reason) {
                 
                if (item != null && pendingSeek >= 0 && item.mediaId.startsWith("surah:")) { long at = pendingSeek; pendingSeek = -1; player.seekTo(at); }
            }
            @Override public void onPlayerError(PlaybackException error) {
                save();
                session.sendError(new SessionError(SessionError.ERROR_IO,
                        label("تعذّر تشغيل التلاوة، تحقق من الإنترنت", "Unable to play recitation. Check your internet connection."), android.os.Bundle.EMPTY));
            }
        });
        DefaultMediaNotificationProvider notifications = new DefaultMediaNotificationProvider.Builder(this).build();
        notifications.setSmallIcon(R.drawable.fawz_auto_notification);
        setMediaNotificationProvider(notifications);
         
        Player sessionPlayer = new ForwardingPlayer(player) {
            @Override public void play() { requestPlayback(true); }
            @Override public void pause() { requestPlayback(false); }
            @Override public void setPlayWhenReady(boolean play) { requestPlayback(play); }
            @Override public void stop() {
                resumeAfterSpeech = null;
                super.stop();
            }
            @Override public PlaybackException getPlayerError() {
                PlaybackException error = super.getPlayerError();
                return error == null ? null : new PlaybackException(label(
                        "تعذّر تشغيل التلاوة، تحقق من الإنترنت",
                        "Unable to play recitation. Check your internet connection."), error, error.errorCode);
            }
        };
        session = new MediaLibrarySession.Builder(this, sessionPlayer, new LibraryCallback()).build();
        handler.postDelayed(checkpoint, 15_000);
    }

    @Override public MediaLibrarySession onGetSession(MediaSession.ControllerInfo controller) { return session; }

    @Override public void onDestroy() {
        running.remove(getClass());
        meaningWorker.shutdownNow();
        handler.removeCallbacksAndMessages(null);
        speech.clear();
        if (voice != null) { voice.release(); voice = null; }
        save();
        if (session != null) session.release();
        if (player != null) { player.release(); player = null; }
        super.onDestroy();
    }

    private boolean arabic() {
         
        return "ar".equals(app.jawna.fawz.widget.T.appLang(this));
    }
     
    private String label(String ar, String en) { return app.jawna.fawz.widget.T.pick(app.jawna.fawz.widget.T.appLang(this), ar, en); }
    private int defaultReciter() {
        int r = prefs.getInt("reciter", 7);
        return QuranCatalog.reciterIndex(r) < 0 ? 7 : r;
    }
    private void save() {
        if (player == null || player.getCurrentMediaItem() == null) return;
        int[] id = parse(player.getCurrentMediaItem().mediaId);
        if (id == null) return;
        long position = Math.max(0, player.getCurrentPosition());
         
        if (player.getPlaybackState() == Player.STATE_ENDED) position = 0;
        prefs.edit().putInt("reciter", id[0]).putInt("surah", id[1]).putLong("position", position).apply();
    }
    private int[] parse(String id) {
        try {
            String[] bits = id.split(":");
            if (bits.length != 3 || !"surah".equals(bits[0])) return null;
            int r = Integer.parseInt(bits[1]), s = Integer.parseInt(bits[2]);
            return QuranCatalog.reciterIndex(r) >= 0 && s >= 1 && s <= 114 ? new int[]{r, s} : null;
        } catch (Exception ignored) { return null; }
    }
    private MediaItem folder(String id, String title) {
        return folder(id, title, -1);
    }
    private MediaItem folder(String id, String title, int reciter) {
        return new MediaItem.Builder().setMediaId(id).setMediaMetadata(CarArtworkProvider.metadata(this, reciter)
                .setTitle(title).setIsBrowsable(true).setIsPlayable(false).build()).build();
    }
    private MediaItem surah(int r, int s, boolean resolve) {
        MediaItem.Builder item = new MediaItem.Builder().setMediaId("surah:" + r + ":" + s)
                .setMediaMetadata(CarArtworkProvider.metadata(this, r)
                        .setTitle((arabic() ? QuranCatalog.AR : QuranCatalog.EN)[s - 1])
                        .setArtist((arabic() ? QuranCatalog.RECITERS : QuranCatalog.RECITERS_EN)[QuranCatalog.reciterIndex(r)])
                        .setIsBrowsable(false).setIsPlayable(true).build());
        if (resolve) {
            File local = FawzOfflineStore.storedQuranAudio(this, r, s);
            item.setUri(local != null ? Uri.fromFile(local) : Uri.parse(String.format(Locale.ROOT,
                    "https://your-server.example/quran/audio/%d/%03d.mp3", r, s)));
            item.setMimeType("audio/mpeg");
        }
        return item.build();
    }
    private List<MediaItem> queue(int r, int s) {
        List<MediaItem> items = new ArrayList<>();
        for (int n = s; n <= 114; n++) items.add(surah(r, n, true));
        return items;
    }
    private List<MediaItem> children(String parent) {
        List<MediaItem> items = new ArrayList<>();
        if ("root".equals(parent)) {
            if (prefs.contains("surah")) items.add(folder("resume", label("متابعة الاستماع", "Continue listening")));
            items.add(folder("reciters", label("القرّاء", "Reciters")));
            items.add(folder("surahs", label("السور", "Surahs")));
            if (car.on()) {  
                items.add(folder("adhkar", label("الأذكار", "Adhkar")));
                if (travelDua() != 0) items.add(playable("dua:travel", label("دعاء السفر", "Travel dua")));
                if (car.has("voice")) items.add(playable("hadith:random", label("حديث", "A hadith")));
            }
        } else if ("adhkar".equals(parent) && car.on()) {
            items.add(playable("adhkar:m", label("أذكار الصباح", "Morning adhkar")));
            items.add(playable("adhkar:e", label("أذكار المساء", "Evening adhkar")));
            if (travelDua() != 0) items.add(playable("dua:travel", label("دعاء السفر", "Travel dua")));
        } else if ("resume".equals(parent)) {
            int s = prefs.getInt("surah", 1);
            if (prefs.contains("surah") && s >= 1 && s <= 114) {
                MediaItem saved = surah(defaultReciter(), s, false);
                items.add(saved.buildUpon().setMediaId("resume:play").build());
            }
        } else if ("reciters".equals(parent)) {
            for (int i = 0; i < QuranCatalog.IDS.length; i++) items.add(folder("reciter:" + QuranCatalog.IDS[i],
                    (arabic() ? QuranCatalog.RECITERS : QuranCatalog.RECITERS_EN)[i], QuranCatalog.IDS[i]));
        } else {
            int r = defaultReciter();
            if (!"surahs".equals(parent)) {
                if (!parent.startsWith("reciter:")) return null;
                try { r = Integer.parseInt(parent.substring(8)); } catch (Exception ignored) { return null; }
                if (QuranCatalog.reciterIndex(r) < 0) return null;
            }
            for (int s = 1; s <= 114; s++) items.add(surah(r, s, false));
        }
        return items;
    }
    private String normalize(String value) {
        String s = Normalizer.normalize(value.toLowerCase(Locale.ROOT), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "").replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ى', 'ي');
        StringBuilder digits = new StringBuilder();
        for (char c : s.toCharArray()) {
            int d = Character.digit(c, 10);
            digits.append(d >= 0 ? (char) ('0' + d) : c);
        }
        return digits.toString().replaceAll("[^\\p{L}\\p{N}]", "");
    }
    private List<MediaItem> search(String query) {
        List<MediaItem> found = new ArrayList<>();
        if (query == null || query.trim().isEmpty()) return found;
        if (car.has("voice")) {
            String word = QuranWordIndex.commandTerm(query);
            if (word != null) return Collections.singletonList(meaningItem(word));
        }
        String cleaned = query.toLowerCase(Locale.ROOT).replaceAll("\\b(play|surah|surat|sura|on|fawz)\\b", " ")
                .replace("سورة", " ").replace("شغل", " ").replace("المطوع", " ");
        String q = normalize(cleaned);
        if (q.isEmpty()) return found;
        if (car.has("voice")) {  
            String raw = normalize(query);
            if (raw.contains("حديث") || raw.contains("hadith")) { found.add(playable("hadith:random", label("حديث", "A hadith"))); return found; }
            if (travelDua() != 0 && (raw.contains("سفر") || raw.contains("travel"))) { found.add(playable("dua:travel", label("دعاء السفر", "Travel dua"))); return found; }
            if (raw.contains("صباح") || raw.contains("morning")) { found.add(playable("adhkar:m", label("أذكار الصباح", "Morning adhkar"))); return found; }
            if (raw.contains("مساء") || raw.contains("evening")) { found.add(playable("adhkar:e", label("أذكار المساء", "Evening adhkar"))); return found; }
        }
        for (int s = 1; s <= 114; s++) {
            String ar = normalize(QuranCatalog.AR[s - 1]), en = normalize(QuranCatalog.EN[s - 1]);
            if (q.equals(String.valueOf(s)) || ar.contains(q) || en.contains(q)
                    || (q.length() >= 3 && ((ar.length() >= 3 && q.contains(ar)) || q.contains(en)))) found.add(surah(defaultReciter(), s, false));
        }
        return found;
    }
    private List<MediaItem> page(List<MediaItem> items, int page, int size) {
        long start = (long) page * size;
        if (page < 0 || size < 1 || start >= items.size()) return Collections.emptyList();
        return items.subList((int) start, (int) Math.min((long) items.size(), start + size));
    }
    private int[] requested(MediaItem item) {
        if ("resume:play".equals(item.mediaId) && prefs.contains("surah"))
            return parse("surah:" + defaultReciter() + ":" + prefs.getInt("surah", 1));
        int[] id = parse(item.mediaId);
        if (id != null) return id;
        List<MediaItem> matches = search(item.requestMetadata.searchQuery);
        return matches.isEmpty() ? null : parse(matches.get(0).mediaId);
    }
     
    private static final String[] MORNING = {"h75", "h76", "h77m", "h78m", "h79", "h80m", "h81m", "h82", "h83", "h84", "h85", "h86", "h87", "h88", "h89m", "h90m", "h91", "h92", "h93", "h94", "h95", "h96", "h97", "h98"};
    private static final String[] EVENING = {"h75", "h76", "h78e", "h79", "h82", "h83", "h84", "h85", "h86", "h87", "h88", "h91", "h92", "h93", "h94", "h95", "h96", "h97", "h98"};
    private MediaItem playable(String id, String title) {
        return new MediaItem.Builder().setMediaId(id).setMediaMetadata(CarArtworkProvider.metadata(this, -1)
                .setTitle(title).setArtist(label("المطوع", "Fawz")).setIsBrowsable(false).setIsPlayable(true).build()).build();
    }
    private MediaItem meaningItem(String word) {
        return playable(MEANING_ID + word, label("معنى ", "Meaning of ") + word);
    }
    private String meaningTerm(String id) {
        if (!car.has("voice") || !id.startsWith(MEANING_ID)) return null;
        String word = id.substring(MEANING_ID.length());
        return word.length() <= QuranWordIndex.MAX_TERM_LENGTH && !QuranWordIndex.normalize(word).isEmpty() ? word : null;
    }
    private String specialId(MediaItem item) {
        String id = item.mediaId;
        if (meaningTerm(id) != null) return id;
        if (id != null && (id.equals("dua:travel") || id.equals("adhkar:m") || id.equals("adhkar:e") || id.equals("hadith:random"))) return car.on() ? id : null;
        if (car.has("voice") && item.requestMetadata.searchQuery != null) {
            List<MediaItem> m = search(item.requestMetadata.searchQuery);
            if (!m.isEmpty() && !m.get(0).mediaId.startsWith("surah:")) return m.get(0).mediaId;
        }
        return null;
    }
    private int travelDua() { return getResources().getIdentifier("fawz_travel_dua", "raw", getPackageName()); }
    private MediaItem duaItem() {
        return playable("dua:travel", label("دعاء السفر", "Travel dua")).buildUpon()
                .setUri(Uri.parse("android.resource://" + getPackageName() + "/" + travelDua())).setMimeType("audio/mpeg").build();
    }
    private List<MediaItem> specialQueue(String id) {
        List<MediaItem> q = new ArrayList<>();
        if ("dua:travel".equals(id)) q.add(duaItem());
        else if ("adhkar:m".equals(id) || "adhkar:e".equals(id)) {
            boolean m = "adhkar:m".equals(id);
            String title = m ? label("أذكار الصباح", "Morning adhkar") : label("أذكار المساء", "Evening adhkar");
            String[] files = m ? MORNING : EVENING;
            for (int i = 0; i < files.length; i++) q.add(new MediaItem.Builder().setMediaId("adhkar:" + (m ? "m" : "e") + ":" + i)
                    .setUri(Uri.parse("https://your-server.example/islam/adhkar/audio/" + files[i] + ".mp3?v=1")).setMimeType("audio/mpeg")
                    .setMediaMetadata(CarArtworkProvider.metadata(this, -1).setTitle(title).setArtist((i + 1) + " / " + files.length)
                            .setIsBrowsable(false).setIsPlayable(true).build()).build());
        }
        return q;
    }
    private static boolean isCar(MediaSession.ControllerInfo c) {
        String p = c == null ? "" : c.getPackageName();
        return "com.google.android.projection.gearhead".equals(p) || "com.google.android.carassistant".equals(p) || "com.android.car.media".equals(p);
    }
    private CarVoice voice() { if (voice == null) voice = new CarVoice(this); return voice; }

    private void requestPlayback(boolean play) {
        if (!speech.isEmpty()) {
            resumeAfterSpeech = play ? player.getCurrentMediaItem() : null;
            if (play) return;
        }
        player.setPlayWhenReady(play);
    }

    private void pauseForSpeech() {
        if (player.getPlayWhenReady() && player.getPlaybackState() != Player.STATE_ENDED) {
            resumeAfterSpeech = player.getCurrentMediaItem();
            player.pause();
        }
    }

    private void speakCarLine(String text, boolean ar, Runnable after) {
        boolean idle = speech.isEmpty();
        speech.addLast(() -> voice().say(text, ar, () -> {
            if (player == null) return;
            speech.removeFirst();
            if (after != null) after.run();
            if (!speech.isEmpty()) {
                pauseForSpeech();
                speech.getFirst().run();
            } else {
                MediaItem resume = resumeAfterSpeech;
                resumeAfterSpeech = null;
                if (resume != null && resume == player.getCurrentMediaItem()) player.play();
            }
        }));
        if (idle) {
            pauseForSpeech();
            speech.getFirst().run();
        }
    }

    private void speakMeaning(String word) {
        MediaItem current = player.getCurrentMediaItem();
        int[] id = current == null ? null : parse(current.mediaId);
        int currentSurah = id == null ? -1 : id[1];
        int savedSurah = prefs.getInt("surah", -1);
        meaningWorker.execute(() -> {
            QuranWordIndex.Entry entry = null;
            try {
                if (meaningIndex == null) {
                    try (InputStream input = getAssets().open(QuranWordIndex.ASSET)) {
                        meaningIndex = QuranWordIndex.read(input);
                    }
                }
                entry = meaningIndex.lookup(word, currentSurah, savedSurah);
            } catch (IOException | NumberFormatException error) {
                Log.w("FawzCar", "Unable to load Quran word meanings", error);
            }
            String explanation = entry == null ? null : entry.word + ": " + entry.spokenMeaning();
            handler.post(() -> {
                if (player == null || !car.has("voice")) return;
                if (explanation != null) speakCarLine(explanation, true, null);
                else speakCarLine(label("لم أجد معنى هذه الكلمة", "I could not find that word"), arabic(), null);
            });
        });
    }

    private void carConnected() {
        carClients++;
        if (!car.on()) return;
        schedulePrayer();
        long now = System.currentTimeMillis();
        if (now - lastIntro < 20 * 60_000L || player.isPlaying()) return;  
        lastIntro = now;
        Runnable start = () -> {
            List<MediaItem> q = new ArrayList<>();
            boolean dua = travelDua() != 0 && car.has("dua"), resume = car.has("resume") && prefs.contains("surah");
            if (dua) q.add(duaItem());
            long at = 0;
            if (resume) {
                int s = prefs.getInt("surah", 1); if (s < 1 || s > 114) s = 1;
                q.addAll(queue(defaultReciter(), s));
                at = Math.max(0, prefs.getLong("position", 0));
            }
            if (q.isEmpty()) return;
            pendingSeek = dua && resume ? at : -1;
            player.setMediaItems(q, 0, dua ? 0 : at);
            player.prepare(); player.play();
        };
        if (car.has("greet")) {
            String n = car.name();
            String line = arabic() ? (n.isEmpty() ? "السلام عليكم، رحلة موفقة بإذن الله" : "السلام عليكم يا " + n + "، رحلة موفقة بإذن الله")
                    : (n.isEmpty() ? "Peace be upon you. Have a safe trip." : "Peace be upon you, " + n + ". Have a safe trip.");
            speakCarLine(line, arabic(), start);
        } else start.run();
    }
    private void schedulePrayer() {
        handler.removeCallbacks(prayerTick);
        if (carClients <= 0 || !car.has("prayers")) return;
        try {
            DreamData d = new DreamData(this); long now = System.currentTimeMillis(); d.update(now);
            if (d.next > now) handler.postDelayed(prayerTick, Math.min(d.next - now + 1500, 6 * 3600_000L));
        } catch (Exception ignored) { }
    }
    private void announcePrayer() {
        if (carClients <= 0 || !car.has("prayers")) return;
        String name = "";
        try { DreamData d = new DreamData(this); d.update(System.currentTimeMillis() - 60_000L); name = d.prayer; } catch (Exception ignored) { }
        if (name == null || name.isEmpty()) { schedulePrayer(); return; }
        String line = arabic() ? "حان الآن موعد صلاة " + name.replace("صلاة ", "") : "It is now time for " + name + " prayer";
        speakCarLine(line, arabic(), this::schedulePrayer);
    }
    private void speakHadith() {
        try {
            if (hadith == null) {
                java.io.InputStream in = getResources().openRawResource(R.raw.fawz_car_hadith);
                hadith = new JSONArray(new String(readAll(in), java.nio.charset.StandardCharsets.UTF_8));
            }
            JSONObject h = hadith.getJSONObject(new java.util.Random().nextInt(hadith.length()));
            String text = h.optString("t").replace("-ﷺ-", "صلى الله عليه وسلم").replace("ﷺ", "صلى الله عليه وسلم").replace("\"", "");
            speakCarLine(text + "، " + h.optString("g"), true, null);
        } catch (Exception ignored) { }
    }
    private static byte[] readAll(java.io.InputStream in) throws java.io.IOException {
        try (java.io.InputStream i = in; java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream()) {
            byte[] b = new byte[8192]; int n; while ((n = i.read(b)) > 0) o.write(b, 0, n); return o.toByteArray();
        }
    }

    private final class LibraryCallback implements MediaLibrarySession.Callback {
        @Override public ListenableFuture<LibraryResult<MediaItem>> onGetLibraryRoot(MediaLibrarySession s, MediaSession.ControllerInfo c, LibraryParams p) {
            return Futures.immediateFuture(LibraryResult.ofItem(folder("root", label("المطوع", "Fawz")), p));
        }
        @Override public ListenableFuture<LibraryResult<ImmutableList<MediaItem>>> onGetChildren(MediaLibrarySession s, MediaSession.ControllerInfo c, String parent, int page, int size, LibraryParams p) {
            List<MediaItem> items = children(parent);
            return Futures.immediateFuture(items == null ? LibraryResult.ofError(SessionError.ERROR_BAD_VALUE) : LibraryResult.ofItemList(page(items, page, size), p));
        }
        @Override public ListenableFuture<LibraryResult<MediaItem>> onGetItem(MediaLibrarySession s, MediaSession.ControllerInfo c, String id) {
            String word = meaningTerm(id);
            if (word != null) return Futures.immediateFuture(LibraryResult.ofItem(meaningItem(word), null));
            int[] parsed = parse(id);
            if (parsed != null) return Futures.immediateFuture(LibraryResult.ofItem(surah(parsed[0], parsed[1], false), null));
            if ("resume:play".equals(id) && prefs.contains("surah")) {
                List<MediaItem> items = children("resume");
                if (!items.isEmpty()) return Futures.immediateFuture(LibraryResult.ofItem(items.get(0), null));
            }
            if ("root".equals(id)) return Futures.immediateFuture(LibraryResult.ofItem(folder("root", label("المطوع", "Fawz")), null));
            for (String parent : new String[]{"root", "reciters"}) {
                for (MediaItem item : children(parent)) {
                    if (item.mediaId.equals(id)) return Futures.immediateFuture(LibraryResult.ofItem(item, null));
                }
            }
            return Futures.immediateFuture(LibraryResult.ofError(SessionError.ERROR_BAD_VALUE));
        }
        @Override public MediaSession.ConnectionResult onConnect(MediaSession s, MediaSession.ControllerInfo c) {
            if (isCar(c)) handler.post(() -> carConnected());  
            return MediaLibrarySession.Callback.super.onConnect(s, c);
        }
        @Override public void onDisconnected(MediaSession s, MediaSession.ControllerInfo c) {
            if (isCar(c)) handler.post(() -> { carClients = Math.max(0, carClients - 1); if (carClients == 0) handler.removeCallbacks(prayerTick); });
        }
        @Override public ListenableFuture<List<MediaItem>> onAddMediaItems(MediaSession s, MediaSession.ControllerInfo c, List<MediaItem> items) {
            String special = items.isEmpty() ? null : specialId(items.get(0));
            if (special != null && !"hadith:random".equals(special)) { List<MediaItem> q = specialQueue(special); if (!q.isEmpty()) return Futures.immediateFuture(q); }
            int[] id = items.isEmpty() ? null : requested(items.get(0));
            return id == null ? Futures.immediateFailedFuture(new IllegalArgumentException("Unknown surah"))
                    : Futures.immediateFuture(queue(id[0], id[1]));
        }
        @Override public ListenableFuture<MediaSession.MediaItemsWithStartPosition> onSetMediaItems(MediaSession s, MediaSession.ControllerInfo c, List<MediaItem> items, int startIndex, long position) {
            int index = startIndex == C.INDEX_UNSET ? 0 : startIndex;
            MediaItem item = index >= 0 && index < items.size() ? items.get(index) : null;
            if (item != null && item.mediaId.startsWith("reader:") && c.getUid() == android.os.Process.myUid()) {
                try {
                    if (readerQueue == null) readerQueue = new ReaderQueue(QuranLibraryService.this);
                    return Futures.immediateFuture(new MediaSession.MediaItemsWithStartPosition(
                            readerQueue.from(item.mediaId, arabic()), 0, Math.max(0, position)));
                } catch (IllegalArgumentException e) {
                    return Futures.immediateFailedFuture(e);
                }
            }
            String special = item == null ? null : specialId(item);
            if (special != null) {  
                String word = meaningTerm(special);
                if (word != null) {
                    speakMeaning(word);
                     
                    return Futures.immediateCancelledFuture();
                }
                if ("hadith:random".equals(special)) {
                    speakHadith();
                    return Futures.immediateCancelledFuture();
                }
                List<MediaItem> q = specialQueue(special);
                if (!q.isEmpty()) return Futures.immediateFuture(new MediaSession.MediaItemsWithStartPosition(q, 0, 0));
            }
            int[] id = item == null ? null : requested(item);
            if (id == null) return Futures.immediateFailedFuture(new IllegalArgumentException("Unknown surah"));
            long at = "resume:play".equals(item.mediaId) ? Math.max(0, prefs.getLong("position", 0)) : position;
            return Futures.immediateFuture(new MediaSession.MediaItemsWithStartPosition(queue(id[0], id[1]), 0, at));
        }
        @Override public ListenableFuture<MediaSession.MediaItemsWithStartPosition> onPlaybackResumption(MediaSession s, MediaSession.ControllerInfo c) {
            int surah = prefs.getInt("surah", 1);
            if (surah < 1 || surah > 114) surah = 1;
            return Futures.immediateFuture(new MediaSession.MediaItemsWithStartPosition(queue(defaultReciter(), surah), 0, Math.max(0, prefs.getLong("position", 0))));
        }
        @Override public ListenableFuture<LibraryResult<Void>> onSearch(MediaLibrarySession s, MediaSession.ControllerInfo c, String query, LibraryParams p) {
            s.notifySearchResultChanged(c, query, search(query).size(), p);
            return Futures.immediateFuture(LibraryResult.ofVoid(p));
        }
        @Override public ListenableFuture<LibraryResult<ImmutableList<MediaItem>>> onGetSearchResult(MediaLibrarySession s, MediaSession.ControllerInfo c, String query, int page, int size, LibraryParams p) {
            return Futures.immediateFuture(LibraryResult.ofItemList(page(search(query), page, size), p));
        }
    }
}
