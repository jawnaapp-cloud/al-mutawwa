package app.jawna.fawz.dream;

import android.app.job.JobParameters;
import android.app.job.JobService;

 
public class ChargeJobService extends JobService {
    @Override public boolean onStartJob(JobParameters params) {
        if (params.getJobId() == FallbackLauncher.UNPLUG_JOB_ID) FallbackLauncher.onUnplugJob(this);
        else if (params.getJobId() == FallbackLauncher.RETRY_JOB_ID) FallbackLauncher.onRetryJob(this);
        else FallbackLauncher.onChargingJob(this);
        return false;
    }
    @Override public boolean onStopJob(JobParameters params) { return false; }
}
