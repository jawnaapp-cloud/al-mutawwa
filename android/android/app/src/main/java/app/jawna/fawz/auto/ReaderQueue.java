package app.jawna.fawz.auto;

import android.content.Context;
import android.net.Uri;
import androidx.media3.common.MediaItem;
import app.jawna.fawz.FawzOfflineStore;
import java.io.File;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Scanner;
import org.json.JSONArray;
import org.json.JSONObject;

 
final class ReaderQueue {
    private final Context context;
    private final JSONObject reciters;

    ReaderQueue(Context context) {
        this.context = context;
        try (InputStream source = context.getAssets().open("fawz-reader-reciters.json");
             Scanner scanner = new Scanner(source, "UTF-8").useDelimiter("\\A")) {
            reciters = new JSONObject(scanner.next());
        } catch (Exception e) {
            throw new IllegalStateException("Missing bundled Quran reader catalog", e);
        }
    }

    List<MediaItem> from(String id, boolean arabic) {
        String[] parts = id.split(":", -1);
        if (parts.length != 3 || !"reader".equals(parts[0])) throw new IllegalArgumentException("Invalid reader ID");
        JSONArray names = reciters.optJSONArray(parts[1]);
        int first = Integer.parseInt(parts[2]);
        if (names == null || first < 1 || first > 114) throw new IllegalArgumentException("Unknown recitation");
        int artId;
        try { artId = Integer.parseInt(parts[1]); } catch (NumberFormatException e) { artId = -1; }
        List<MediaItem> items = new ArrayList<>();
        for (int s = first; s <= 114; s++) {
            String path = String.format(Locale.ROOT, "/quran/audio/%s/%03d.mp3", parts[1], s);
            File local = FawzOfflineStore.readerAudio(context, parts[1], s);
            items.add(new MediaItem.Builder()
                    .setMediaId("reader:" + parts[1] + ":" + s)
                    .setUri(local == null ? Uri.parse("https://your-server.example" + path) : Uri.fromFile(local))
                    .setMimeType("audio/mpeg")
                    .setMediaMetadata(CarArtworkProvider.metadata(context, artId)
                            .setTitle((arabic ? QuranCatalog.AR : QuranCatalog.EN)[s - 1])
                            .setArtist(names.optString(arabic ? 0 : 1))
                            .setIsBrowsable(false).setIsPlayable(true).build())
                    .build());
        }
        return items;
    }
}
