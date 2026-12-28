 
 
 
 
 
#ifndef FAWZ_ASR_H
#define FAWZ_ASR_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef struct fawz_asr fawz_asr;

 
#define FAWZ_ASR_FAST      1    
#define FAWZ_ASR_NO_VERIFY 2    

 
 
fawz_asr * fawz_asr_open(const char * model_path, int use_gpu, int threads);
void       fawz_asr_close(fawz_asr * h);

 
void       fawz_asr_cancel(fawz_asr * h);

 
 
 
char *     fawz_asr_transcribe(fawz_asr * h, const float * pcm, int n_samples, const char * prompt, int flags);

 
char *     fawz_asr_transcribe_wav(fawz_asr * h, const uint8_t * wav, size_t len, const char * prompt, int flags);

void       fawz_asr_free(char * s);

 
 
void       fawz_asr_set_fit_ctx(fawz_asr * h, int extra_frames);

 
const char * fawz_asr_device(fawz_asr * h);

#ifdef __cplusplus
}
#endif

#endif
