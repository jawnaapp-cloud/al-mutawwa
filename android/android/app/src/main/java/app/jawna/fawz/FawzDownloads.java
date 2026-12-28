package app.jawna.fawz;

import android.app.DownloadManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.File;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

 
public final class FawzDownloads {
    private static String label(String id){
        if(id.startsWith("audio-"))return "التلاوات · Recitations";
        switch(id){case "mushaf":return "صفحات المصحف · Mushaf";case "hadith":return "الأحاديث · Hadith";case "mukhtasar":return "التفسير المختصر · Tafsir";case "tafsir":case "tafsir-extra":return "التفاسير · Tafsir";case "en":return "الترجمة الإنجليزية · English translation";case "tajweed":return "التجويد · Tajweed";default:return "التنزيلات · Downloads";}
    }
    private static JSONObject read(Context c) {
        try { return new JSONObject(c.getSharedPreferences("fawz-downloads-v2",0).getString("jobs","{}")); }
        catch(Exception e){return new JSONObject();}
    }
    private static void write(Context c,JSONObject j){c.getSharedPreferences("fawz-downloads-v2",0).edit().putString("jobs",j.toString()).commit();}
    private static DownloadManager manager(Context c){return (DownloadManager)c.getSystemService(Context.DOWNLOAD_SERVICE);}
    public static synchronized void enqueue(Context c,String id,List<String> paths,boolean wifi) throws Exception {
        JSONObject all=read(c),job=all.optJSONObject(id);
        if(job==null)job=new JSONObject().put("id",id).put("paths",new JSONArray()).put("tasks",new JSONObject());
        JSONArray files=job.getJSONArray("paths");
        for(String path:paths){boolean found=false;for(int i=0;i<files.length();i++)if(path.equals(files.getString(i)))found=true;if(!found)files.put(path);}
        job.put("state","running").put("wifiOnly",wifi).put("error","");
        JSONObject tasks=job.getJSONObject("tasks");
        for(int i=0;i<files.length();i++){
            String path=files.getString(i);if(FawzOfflineStore.stored(c,path)!=null||tasks.has(String.valueOf(i)))continue;
            File tmp=new File(c.getExternalFilesDir("fawz-downloads"),UUID.randomUUID()+".part");
            DownloadManager.Request request=new DownloadManager.Request(Uri.parse(FawzOfflineStore.REMOTE+path));
            request.setDestinationUri(Uri.fromFile(tmp)).setTitle("Fawz · "+id).setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE);
            request.setAllowedNetworkTypes(wifi?DownloadManager.Request.NETWORK_WIFI:DownloadManager.Request.NETWORK_WIFI|DownloadManager.Request.NETWORK_MOBILE);
            long task=manager(c).enqueue(request);
            tasks.put(String.valueOf(i),new JSONObject().put("task",task).put("tmp",tmp.getAbsolutePath()));
            all.put(id,job);write(c,all);  
        }
        all.put(id,job);write(c,all);
    }
    public static synchronized JSONArray status(Context c) throws Exception {
        JSONObject all=read(c);JSONArray out=new JSONArray();
        java.util.Iterator<String> ids=all.keys();
        while(ids.hasNext()){
            String id=ids.next();JSONObject j=all.getJSONObject(id),tasks=j.getJSONObject("tasks");JSONArray paths=j.getJSONArray("paths");int done=0;long got=0,total=0;
            for(int i=0;i<paths.length();i++){
                String path=paths.getString(i);File saved=FawzOfflineStore.stored(c,path);
                if(saved!=null){done++;got+=saved.length();continue;}
                JSONObject t=tasks.optJSONObject(String.valueOf(i));if(t==null)continue;
                try(Cursor cursor=manager(c).query(new DownloadManager.Query().setFilterById(t.getLong("task")))){
                    if(cursor==null||!cursor.moveToFirst())continue;
                    int state=cursor.getInt(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
                    got+=cursor.getLong(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR));
                    total+=Math.max(0,cursor.getLong(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES)));
                    if(state==DownloadManager.STATUS_SUCCESSFUL){
                        File dest=FawzOfflineStore.file(c,path);dest.getParentFile().mkdirs();
                        Files.move(new File(t.getString("tmp")).toPath(),dest.toPath(),StandardCopyOption.REPLACE_EXISTING);done++;tasks.remove(String.valueOf(i));
                    }else if(state==DownloadManager.STATUS_FAILED){j.put("state","error").put("error","DownloadManager "+cursor.getInt(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_REASON)));tasks.remove(String.valueOf(i));manager(c).remove(t.getLong("task"));}
                }
            }
            if(done==paths.length() && !"done".equals(j.optString("state"))){
                j.put("state","done");
                android.app.NotificationManager nm=(android.app.NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);
                try {
                    if(android.os.Build.VERSION.SDK_INT>=26)nm.createNotificationChannel(new android.app.NotificationChannel("fawz-downloads","Downloads",android.app.NotificationManager.IMPORTANCE_DEFAULT));
                    android.app.Notification.Builder b=android.os.Build.VERSION.SDK_INT>=26?new android.app.Notification.Builder(c,"fawz-downloads"):new android.app.Notification.Builder(c);
                    b.setSmallIcon(android.R.drawable.stat_sys_download_done).setContentTitle("اكتمل التنزيل · Download complete").setContentText(label(id)).setAutoCancel(true);
                    nm.notify(id.hashCode(),b.build());
                }catch(SecurityException ignored){}
            }
            j.put("done",done).put("total",paths.length()).put("got",got).put("fileTotal",total).put("running","running".equals(j.optString("state")));

        }
        write(c,all);
        return snapshots(all);
    }
    private static JSONArray snapshots(JSONObject all)throws Exception{
        JSONArray result=new JSONArray();java.util.Iterator<String> it=all.keys();while(it.hasNext()){
            JSONObject copy=new JSONObject(all.getJSONObject(it.next()).toString());copy.remove("tasks");copy.remove("paths");result.put(copy);
        }return result;
    }
    public static synchronized void control(Context c,String id,String action)throws Exception{
        JSONObject all=read(c),j=all.optJSONObject(id);if(j==null)return;
        if("resume".equals(action)){
            JSONArray a=j.getJSONArray("paths");java.util.ArrayList<String> p=new java.util.ArrayList<>();for(int i=0;i<a.length();i++)p.add(a.getString(i));enqueue(c,id,p,j.optBoolean("wifiOnly"));return;
        }
        JSONObject tasks=j.getJSONObject("tasks");java.util.Iterator<String> it=tasks.keys();while(it.hasNext()){JSONObject t=tasks.getJSONObject(it.next());manager(c).remove(t.getLong("task"));new File(t.getString("tmp")).delete();}
        j.put("tasks",new JSONObject()).put("state","pause".equals(action)?"paused":"cancelled");write(c,all);
    }
    public static class Receiver extends BroadcastReceiver {
        @Override public void onReceive(Context c,Intent intent){PendingResult r=goAsync();new Thread(()->{try{status(c.getApplicationContext());}catch(Exception ignored){}finally{r.finish();}},"fawz-download-finish").start();}
    }
}
