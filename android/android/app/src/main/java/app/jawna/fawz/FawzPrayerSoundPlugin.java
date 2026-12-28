package app.jawna.fawz;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@CapacitorPlugin(name="FawzPrayerSound")
public final class FawzPrayerSoundPlugin extends Plugin {
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    static File file(Context context,String prayer) {
        if(prayer==null || !prayer.matches("fajr|dhuhr|asr|maghrib|isha"))return null;
        return new File(new File(context.getFilesDir(),"prayer-sounds"),prayer+".audio");
    }
    private File target(PluginCall call) {
        File result=file(getContext(),call.getString("prayer"));
        if(result==null)call.reject("Unknown prayer");
        return result;
    }
    @PluginMethod public void status(PluginCall call) {
        File dest=target(call);
        if(dest!=null)call.resolve(new JSObject().put("selected",dest.isFile()));
    }
    @PluginMethod public void clear(PluginCall call) {
        File dest=target(call);
        if(dest!=null)worker.execute(()->{
            if(dest.exists()&&!dest.delete())call.reject("Unable to clear adhan");
            else call.resolve(new JSObject().put("selected",false));
        });
    }
    @PluginMethod public void pick(PluginCall call) {
        if(target(call)==null)return;
        Intent picker=new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("audio/*").addCategory(Intent.CATEGORY_OPENABLE);
        try{startActivityForResult(call,picker,"selected");}
        catch(RuntimeException e){call.reject("Audio picker unavailable",e);}
    }
    @ActivityCallback private void selected(PluginCall call,ActivityResult result) {
        if(call==null)return;
        File dest=target(call);
        if(dest==null)return;
        Intent data=result.getData();
        if(result.getResultCode()!=Activity.RESULT_OK || data==null || data.getData()==null) {
            call.resolve(new JSObject().put("cancelled",true).put("selected",dest.isFile()));return;
        }
        Uri uri=data.getData();
        worker.execute(()->{
            File temp=null;
            try{
                File folder=dest.getParentFile();
                if(!folder.isDirectory()&&!folder.mkdirs())throw new IOException("Cannot create audio directory");
                temp=File.createTempFile("import-",".audio",folder);
                try(InputStream in=getContext().getContentResolver().openInputStream(uri); FileOutputStream out=new FileOutputStream(temp)) {
                    if(in==null)throw new IOException("Cannot open audio");
                    byte[] buffer=new byte[16384];int n;long size=0;
                    while((n=in.read(buffer))!=-1) {
                        size+=n;if(size>64L*1024*1024)throw new IOException("Audio file exceeds 64 MB");
                        out.write(buffer,0,n);
                    }
                    out.getFD().sync();
                }
                MediaExtractor media=new MediaExtractor();
                boolean audio=false;
                try{
                    media.setDataSource(temp.getAbsolutePath());
                    for(int i=0;i<media.getTrackCount();i++) {
                        String type=media.getTrackFormat(i).getString(MediaFormat.KEY_MIME);
                        if(type!=null && type.startsWith("audio/"))audio=true;
                    }
                }finally{media.release();}
                if(!audio)throw new IOException("No audio track");
                android.system.Os.rename(temp.getAbsolutePath(),dest.getAbsolutePath());
                call.resolve(new JSObject().put("selected",true));
            }catch(Exception e){call.reject("Unable to import audio",e);}
            finally{if(temp!=null&&temp.exists())temp.delete();}
        });
    }
    @Override protected void handleOnDestroy(){worker.shutdown();super.handleOnDestroy();}
}
