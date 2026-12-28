 
#include <jni.h>
#include <cstdint>
#include <cstring>
#include <string>
#include "fawz_asr.h"

namespace {
fawz_asr * H(jlong h) { return reinterpret_cast<fawz_asr *>(static_cast<intptr_t>(h)); }

std::string str(JNIEnv * env, jstring s) {
    if (!s) return std::string();
    const char * c = env->GetStringUTFChars(s, nullptr);    
    std::string out = c ? c : "";
    if (c) env->ReleaseStringUTFChars(s, c);
    return out;
}

 
 
jstring utf8(JNIEnv * env, const char * s) {
    if (!s) return nullptr;
    size_t n = strlen(s);
    jbyteArray bytes = env->NewByteArray((jsize) n);
    if (!bytes) return nullptr;
    env->SetByteArrayRegion(bytes, 0, (jsize) n, reinterpret_cast<const jbyte *>(s));
    jclass cls = env->FindClass("java/lang/String");
    jmethodID ctor = env->GetMethodID(cls, "<init>", "([BLjava/lang/String;)V");
    jstring enc = env->NewStringUTF("UTF-8");
    jstring out = (jstring) env->NewObject(cls, ctor, bytes, enc);
    env->DeleteLocalRef(enc);
    env->DeleteLocalRef(bytes);
    env->DeleteLocalRef(cls);
    return out;
}
}

extern "C" {

JNIEXPORT jlong JNICALL Java_app_jawna_fawz_FawzAsrNative_open(JNIEnv * env, jclass, jstring path, jboolean gpu, jint threads) {
    std::string p = str(env, path);
    return static_cast<jlong>(reinterpret_cast<intptr_t>(fawz_asr_open(p.c_str(), gpu ? 1 : 0, threads)));
}

JNIEXPORT void JNICALL Java_app_jawna_fawz_FawzAsrNative_close(JNIEnv *, jclass, jlong h) {
    fawz_asr_close(H(h));
}

JNIEXPORT void JNICALL Java_app_jawna_fawz_FawzAsrNative_cancel(JNIEnv *, jclass, jlong h) {
    fawz_asr_cancel(H(h));
}

JNIEXPORT void JNICALL Java_app_jawna_fawz_FawzAsrNative_setFitCtx(JNIEnv *, jclass, jlong h, jint frames) {
    fawz_asr_set_fit_ctx(H(h), frames);
}

JNIEXPORT jstring JNICALL Java_app_jawna_fawz_FawzAsrNative_transcribeWav(JNIEnv * env, jclass, jlong h, jbyteArray wav, jstring prompt, jint flags) {
    if (!wav) return utf8(env, "{\"error\":\"no audio\"}");
    jsize n = env->GetArrayLength(wav);
    jbyte * d = env->GetByteArrayElements(wav, nullptr);
    if (!d) return utf8(env, "{\"error\":\"no memory\"}");
    std::string p = str(env, prompt);
    char * out = fawz_asr_transcribe_wav(H(h), reinterpret_cast<const uint8_t *>(d), (size_t) n, p.empty() ? nullptr : p.c_str(), flags);
    env->ReleaseByteArrayElements(wav, d, JNI_ABORT);
    jstring js = utf8(env, out ? out : "{\"error\":\"transcription failed\"}");
    fawz_asr_free(out);
    return js;
}

}
