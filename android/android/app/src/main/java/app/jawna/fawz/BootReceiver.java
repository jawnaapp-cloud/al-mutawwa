package app.jawna.fawz;

 
public class BootReceiver extends AlarmReceiver {
    @Override public void onReceive(android.content.Context context, android.content.Intent intent) {
        super.onReceive(context, intent);
         
         
        if (!AlarmScheduler.unlocked(context)) return;
        MosqueMode.refresh(context);  
         
        if (android.content.Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction()) && app.jawna.fawz.dream.FallbackLauncher.enabled(context)) app.jawna.fawz.dream.FallbackLauncher.restore(context);
    }
}
