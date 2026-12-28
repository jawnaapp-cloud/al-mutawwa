#include <jni.h>
#include "fawz_solar.h"
JNIEXPORT jintArray JNICALL Java_app_jawna_fawz_widget_AuthorityTimes_predict
  (JNIEnv *env,jclass cls,jint year,jint month,jint day,jdouble lat,jdouble lon,jdoubleArray params,jdouble zone,jboolean ramadan) {
    if (!params || (*env)->GetArrayLength(env,params)!=13) return NULL;
    jdouble p[13]; jint minutes[6];
    (*env)->GetDoubleArrayRegion(env,params,0,13,p);
    if((*env)->ExceptionCheck(env)) return NULL;
    fawz_predict(year,month,day,lat,lon,p,zone,ramadan,minutes);
    jintArray result=(*env)->NewIntArray(env,6);
    if(result) (*env)->SetIntArrayRegion(env,result,0,6,minutes);
    return result;
}
