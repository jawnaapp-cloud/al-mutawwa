package app.jawna.fawz.auto;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.content.res.AssetFileDescriptor;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.Bundle;
import android.provider.OpenableColumns;
import androidx.media3.common.MediaMetadata;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

 
public final class CarArtworkProvider extends ContentProvider {
    private static final String ASSET_DIR = "fawz-car-art/";
    private static final String AUTHORITY_SUFFIX = ".carart";
    private static final String WEB_ART = "https://your-server.example/islam/quran-media/art/";
    private static final String FALLBACK = "fawz-512.png";
    private static final Map<Integer, String> PHOTOS = new HashMap<>();
    static {
    }

    static MediaMetadata.Builder metadata(Context context, int reciter) {
        String file = PHOTOS.getOrDefault(reciter, FALLBACK);
        Bundle extras = new Bundle();
        extras.putString("app.jawna.fawz.auto.ARTWORK_SOURCE_URI", WEB_ART + file);
        Uri uri = new Uri.Builder().scheme("content").authority(context.getPackageName() + AUTHORITY_SUFFIX)
                .appendPath(file).build();
        return new MediaMetadata.Builder().setArtworkUri(uri).setExtras(extras);
    }

    private static String file(Uri uri) {
        if (uri.getPathSegments().size() != 1) return null;
        String name = uri.getLastPathSegment();
        return FALLBACK.equals(name) || PHOTOS.containsValue(name) ? name : null;
    }

    @Override public boolean onCreate() { return true; }

    @Override public String getType(Uri uri) {
        String name = file(uri);
        return name == null ? null : FALLBACK.equals(name) ? "image/png" : "image/webp";
    }

    @Override public AssetFileDescriptor openAssetFile(Uri uri, String mode) throws FileNotFoundException {
        String name = file(uri);
        if (!"r".equals(mode) || name == null) throw new FileNotFoundException(uri.toString());
        try {
            return getContext().getAssets().openFd(ASSET_DIR + name);
        } catch (IOException e) {
            FileNotFoundException failure = new FileNotFoundException(name);
            failure.initCause(e);
            throw failure;
        }
    }

    @Override public Cursor query(Uri uri, String[] projection, String selection, String[] args, String order) {
        String name = file(uri);
        if (name == null) return null;
        String[] columns = projection == null
                ? new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE} : projection;
        MatrixCursor cursor = new MatrixCursor(columns, 1);
        try (AssetFileDescriptor image = openAssetFile(uri, "r")) {
            MatrixCursor.RowBuilder row = cursor.newRow();
            row.add(OpenableColumns.DISPLAY_NAME, name);
            row.add(OpenableColumns.SIZE, image.getLength());
        } catch (IOException ignored) {
             
        }
        return cursor;
    }

    @Override public Uri insert(Uri uri, ContentValues values) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri uri, ContentValues values, String selection, String[] args) { throw new UnsupportedOperationException(); }
    @Override public int delete(Uri uri, String selection, String[] args) { throw new UnsupportedOperationException(); }
}
