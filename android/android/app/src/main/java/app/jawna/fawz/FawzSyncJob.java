package app.jawna.fawz;

import android.app.job.*;
import android.content.*;

public final class FawzSyncJob extends JobService {
    private static final int PERIODIC = 7367, TAP = 7368;
    static void configure(Context c,boolean enabled) {
        JobScheduler jobs=(JobScheduler)c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if(jobs==null)return;
        if(!enabled){jobs.cancel(PERIODIC);jobs.cancel(TAP);return;}
        if(jobs.getPendingJob(PERIODIC)==null)jobs.schedule(base(c,PERIODIC).setPeriodic(15*60_000L).setPersisted(true).build());
    }
    static void wake(Context c){
        JobScheduler jobs=(JobScheduler)c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if(jobs!=null)jobs.schedule(base(c,TAP).setPersisted(true).build());
    }
    private static JobInfo.Builder base(Context c,int id){
        return new JobInfo.Builder(id,new ComponentName(c,FawzSyncJob.class)).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                   .setBackoffCriteria(30_000,JobInfo.BACKOFF_POLICY_EXPONENTIAL);
    }
    @Override public boolean onStartJob(JobParameters params){
        FawzSyncClient.io.execute(()->{
            boolean retry=false;
            try{FawzSyncClient.sync(this,null,null);}catch(Exception e){retry=params.getJobId()==TAP;}
            jobFinished(params,retry);
        });return true;
    }
    @Override public boolean onStopJob(JobParameters params){return params.getJobId()==TAP;}
}
