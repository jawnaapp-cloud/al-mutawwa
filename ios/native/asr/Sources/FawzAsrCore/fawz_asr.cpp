 
 
 
 
 
 
#include "fawz_asr.h"

#if __has_include(<whisper/whisper.h>)
#include <whisper/whisper.h>
#include <whisper/ggml-backend.h>
#else
#include "whisper.h"
#include "ggml-backend.h"
#endif

#include <algorithm>
#include <atomic>
#include <chrono>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <mutex>
#include <string>
#include <thread>
#include <vector>

namespace {

const int RATE = 16000;
const double MAX_SECONDS = 30.0;

struct Word {
    std::string w;
    double start = 0, end = 0;
    float p = 0;
};

 

double round_to(double v, double scale) { return std::round(v * scale) / scale; }

 
std::string clean_utf8(const std::string & s) {
    std::string out;
    out.reserve(s.size());
    size_t i = 0, n = s.size();
    while (i < n) {
        unsigned char c = (unsigned char) s[i];
        int len = c < 0x80 ? 1 : (c >> 5) == 0x6 ? 2 : (c >> 4) == 0xE ? 3 : (c >> 3) == 0x1E ? 4 : 0;
        if (len == 0 || i + len > n) { i++; continue; }
        bool ok = true;
        for (int k = 1; k < len; k++) if ((((unsigned char) s[i + k]) >> 6) != 0x2) { ok = false; break; }
        if (!ok) { i++; continue; }
        out.append(s, i, len);
        i += len;
    }
    return out;
}

std::string trim(const std::string & s) {
    size_t a = 0, b = s.size();
    while (a < b && (s[a] == ' ' || s[a] == '\t' || s[a] == '\n' || s[a] == '\r')) a++;
    while (b > a && (s[b - 1] == ' ' || s[b - 1] == '\t' || s[b - 1] == '\n' || s[b - 1] == '\r')) b--;
    return s.substr(a, b - a);
}

 
std::string tidy_prompt(const char * prompt) {
    if (!prompt) return "";
    std::string out, cur;
    for (const char * p = prompt; ; p++) {
        char c = *p;
        if (c == 0 || c == ' ' || c == '\t' || c == '\n' || c == '\r') {
            if (!cur.empty()) { if (!out.empty()) out += ' '; out += cur; cur.clear(); }
            if (c == 0) break;
        } else cur += c;
    }
    size_t chars = 0, i = 0;
    for (; i < out.size(); i++) {
        if ((((unsigned char) out[i]) & 0xC0) != 0x80) { if (chars == 600) break; chars++; }
    }
    return clean_utf8(out.substr(0, i));
}

void json_str(std::string & o, const std::string & s) {
    o += '"';
    for (unsigned char c : s) {
        switch (c) {
            case '"': o += "\\\""; break;
            case '\\': o += "\\\\"; break;
            case '\n': o += "\\n"; break;
            case '\r': o += "\\r"; break;
            case '\t': o += "\\t"; break;
            default:
                if (c < 0x20) { char b[8]; snprintf(b, sizeof b, "\\u%04x", c); o += b; }
                else o += (char) c;
        }
    }
    o += '"';
}

void json_num(std::string & o, double v, int decimals) {
    char b[32];
    snprintf(b, sizeof b, "%.*f", decimals, v);
     
    std::string s = b;
    if (s.find('.') != std::string::npos) {
        while (s.size() > 1 && s.back() == '0') s.pop_back();
        if (s.back() == '.') s += '0';
    }
    o += s;
}

char * dup(const std::string & s) {
    char * out = (char *) malloc(s.size() + 1);
    if (!out) return nullptr;
    memcpy(out, s.c_str(), s.size() + 1);
    return out;
}

char * error_json(const char * msg) {
    std::string o = "{\"error\":";
    json_str(o, msg);
    o += "}";
    return dup(o);
}

int text_layers_from_file(const char * path) {
     
     
    FILE * f = fopen(path, "rb");
    if (!f) return 0;
    int32_t h[10] = {0};
    size_t got = fread(h, sizeof(int32_t), 10, f);
    fclose(f);
    if (got != 10 || (uint32_t) h[0] != 0x67676d6c) return 0;
    return h[9];
}

}  

struct fawz_asr {
    whisper_context * ctx = nullptr;
    int threads = 4;
    int fit_ctx = 64;                 
    std::string device = "cpu";
    std::mutex mu;
    std::atomic<bool> abort{false};
};

namespace {

bool abort_cb(void * ud) { return ((fawz_asr *) ud)->abort.load(); }

 
bool run_pass(fawz_asr * h, const float * pcm, int n, const std::string & prompt, std::vector<Word> & out) {
    out.clear();
    whisper_full_params wp = whisper_full_default_params(WHISPER_SAMPLING_GREEDY);
    wp.n_threads = h->threads;
    wp.language = "ar";
    wp.detect_language = false;
    wp.translate = false;
    wp.no_context = true;             
    wp.no_timestamps = true;          
    wp.single_segment = true;
    wp.print_special = false;
    wp.print_progress = false;
    wp.print_realtime = false;
    wp.print_timestamps = false;
    wp.token_timestamps = false;      
    wp.suppress_blank = true;
    wp.suppress_nst = true;           
    wp.temperature = 0.0f;
    wp.temperature_inc = 0.0f;        
    wp.greedy.best_of = 1;
    std::string p;
    if (!prompt.empty()) { p = " " + prompt; wp.initial_prompt = p.c_str(); }   
    wp.abort_callback = abort_cb;
    wp.abort_callback_user_data = h;

     
    std::vector<float> padded;
    const float * data = pcm;
    int len = n;
    if (n < RATE + RATE / 20) {
        padded.assign(RATE + RATE / 20, 0.0f);
        memcpy(padded.data(), pcm, sizeof(float) * n);
        data = padded.data();
        len = (int) padded.size();
    }
    if (h->fit_ctx > 0) wp.audio_ctx = std::min(1500, (len + 319) / 320 + h->fit_ctx);
    if (whisper_full(h->ctx, wp, data, len) != 0) return false;
    if (h->abort.load()) return false;
    if (whisper_full_n_segments(h->ctx) < 1) return true;

    const whisper_token eot = whisper_token_eot(h->ctx);
    struct Tok { std::string text; float p; double t; };
    std::vector<std::vector<Tok>> words;
    const int nt = whisper_full_n_tokens(h->ctx, 0);
    int text_tokens = 0;
    double first_t = -1, last_t = 0;
    for (int i = 0; i < nt; i++) {
        whisper_token_data td = whisper_full_get_token_data(h->ctx, 0, i);
        if (td.id >= eot) continue;                        
        const char * s = whisper_token_to_str(h->ctx, td.id);
        std::string text = s ? s : "";
        double t = td.t_dtw >= 0 ? td.t_dtw / 100.0 : 0.0;    
        if (first_t < 0) first_t = t;
        last_t = t;
        text_tokens++;
        bool starts_word = !text.empty() && text[0] == ' ';
        if (words.empty() || starts_word) words.emplace_back();
        words.back().push_back({text, td.p, t});
    }
    const double dur = n / (double) RATE;
     
     
    double avg = text_tokens > 1 ? (last_t - first_t) / (text_tokens - 1) : 0.3;
    avg = std::min(0.5, std::max(0.15, avg));
    for (size_t k = 0; k < words.size(); k++) {
        std::string bytes;
        double sp = 0;
        for (auto & t : words[k]) { bytes += t.text; sp += t.p; }
        std::string w = trim(clean_utf8(bytes));
        if (w.empty()) continue;
        Word o;
        o.w = w;
        o.start = words[k][0].t;
        o.end = k + 1 < words.size() ? words[k + 1][0].t : std::min(dur, words[k].back().t + avg);
        if (o.end < o.start) o.end = o.start;
        o.p = (float) (sp / words[k].size());
        out.push_back(o);
    }
    return true;
}

double percentile75(std::vector<double> v) {
    if (v.empty()) return 0;
    std::sort(v.begin(), v.end());
    double pos = 0.75 * (v.size() - 1);
    size_t lo = (size_t) std::floor(pos), hi = (size_t) std::ceil(pos);
    return v[lo] + (v[hi] - v[lo]) * (pos - lo);
}

std::vector<double> frame_rms(const float * a, int n) {
    std::vector<double> r;
    for (int f = 0; f + 320 <= n; f += 320) {
        double s = 0;
        for (int i = 0; i < 320; i++) s += (double) a[f + i] * a[f + i];
        r.push_back(std::sqrt(s / 320));
    }
    return r;
}

 
 
 
bool covered(fawz_asr * h, const float * audio, int n, const std::string & prompt, int depth, std::vector<Word> & words) {
    if (!run_pass(h, audio, n, prompt, words)) return false;
    double dur = n / (double) RATE;
    if (depth >= 2 || dur < 2.0 || words.empty()) return true;
    const double ref = std::max(0.01, percentile75(frame_rms(audio, n)) * 0.3);
    auto voiced = [&](const float * a, int len) {
        if (len < 3200) return false;
        int cnt = 0;
        for (double r : frame_rms(a, len)) if (r > ref) cnt++;
        return cnt * 0.02 >= 0.6;
    };
    const double head_end = words.front().start, tail_start = words.back().end;
    if (head_end >= 1.2) {
        int len = std::min(n, (int) ((head_end + 0.15) * RATE));
        if (voiced(audio, len)) {
            std::vector<Word> head;
            if (!covered(h, audio, len, "", depth + 1, head)) return false;
            words.insert(words.begin(), head.begin(), head.end());
        }
    }
    if (dur - tail_start >= 1.2) {
        double st = std::max(0.0, tail_start - 0.15);
        int off = std::min(n, (int) (st * RATE));
        if (voiced(audio + off, n - off)) {
            std::vector<Word> tail;
            if (!covered(h, audio + off, n - off, "", depth + 1, tail)) return false;
            for (auto & w : tail) {
                w.start = round_to(w.start + st, 100);
                w.end = round_to(w.end + st, 100);
                words.push_back(w);
            }
        }
    }
    return true;
}

bool parse_wav(const uint8_t * d, size_t len, std::vector<float> & out, std::string & err) {
    auto u16 = [&](size_t o) { return (uint32_t) d[o] | ((uint32_t) d[o + 1] << 8); };
    auto u32 = [&](size_t o) { return u16(o) | (u16(o + 2) << 16); };
    if (len < 44 || memcmp(d, "RIFF", 4) != 0 || memcmp(d + 8, "WAVE", 4) != 0) { err = "invalid WAV"; return false; }
    size_t pos = 12;
    int fmt = 0, ch = 0, bits = 0;
    uint32_t sr = 0;
    const uint8_t * data = nullptr;
    size_t data_len = 0;
    while (pos + 8 <= len) {
        uint32_t sz = u32(pos + 4);
        size_t body = pos + 8;
        if (memcmp(d + pos, "fmt ", 4) == 0 && body + 16 <= len) {
            fmt = (int) u16(body); ch = (int) u16(body + 2); sr = u32(body + 4); bits = (int) u16(body + 14);
            if (fmt == 0xFFFE && sz >= 40 && body + 26 <= len) fmt = (int) u16(body + 24);   
        } else if (memcmp(d + pos, "data", 4) == 0) {
            data = d + body;
            data_len = std::min((size_t) sz, len - body);
            break;
        }
        pos = body + sz + (sz & 1);
    }
    if (!data || fmt != 1) { err = "invalid WAV"; return false; }
    if (bits != 16) { err = "16-bit PCM WAV required"; return false; }
    if ((ch != 1 && ch != 2) || sr < 8000 || sr > 48000) { err = "mono/stereo 8-48 kHz WAV required"; return false; }
    size_t frames = data_len / (2 * ch);
    if (frames / (double) sr > MAX_SECONDS + 0.5) { err = "audio longer than 30 s"; return false; }
    std::vector<float> a(frames);
    for (size_t i = 0; i < frames; i++) {
        if (ch == 1) a[i] = (int16_t) u16(2 * i + (data - d)) / 32768.0f;
        else {
            float l = (int16_t) u16(4 * i + (data - d)) / 32768.0f, r = (int16_t) u16(4 * i + 2 + (data - d)) / 32768.0f;
            a[i] = (l + r) / 2;
        }
    }
    if (sr != RATE && !a.empty()) {
         
        size_t n_out = (size_t) std::llround(a.size() * (double) RATE / sr);
        std::vector<float> b(n_out);
        for (size_t i = 0; i < n_out; i++) {
            double x = n_out > 1 ? i * (double) (a.size() - 1) / (n_out - 1) : 0;
            size_t lo = (size_t) x;
            if (lo >= a.size() - 1) { b[i] = a.back(); continue; }
            double f = x - lo;
            b[i] = (float) (a[lo] * (1 - f) + a[lo + 1] * f);
        }
        a.swap(b);
    }
    out.swap(a);
    return true;
}

void words_json(std::string & o, const std::vector<Word> & ws, bool times) {
    o += '[';
    for (size_t i = 0; i < ws.size(); i++) {
        if (i) o += ',';
        o += "{\"w\":";
        json_str(o, ws[i].w);
        if (times) {
            o += ",\"start\":"; json_num(o, round_to(ws[i].start, 100), 2);
            o += ",\"end\":"; json_num(o, round_to(ws[i].end, 100), 2);
        }
        o += ",\"p\":"; json_num(o, round_to(ws[i].p, 1000), 3);
        o += '}';
    }
    o += ']';
}

}  

extern "C" {

fawz_asr * fawz_asr_open(const char * model_path, int use_gpu, int threads) {
    if (!model_path) return nullptr;
    int layers = text_layers_from_file(model_path);
    if (layers <= 0) return nullptr;
    whisper_context_params cp = whisper_context_default_params();
    cp.use_gpu = use_gpu != 0;
    cp.flash_attn = false;                  
    cp.dtw_token_timestamps = true;
    cp.dtw_aheads_preset = WHISPER_AHEADS_N_TOP_MOST;
    cp.dtw_n_top = std::max(1, layers / 2);   
    whisper_context * ctx = whisper_init_from_file_with_params(model_path, cp);
    if (!ctx) return nullptr;
    fawz_asr * h = new fawz_asr();
    h->ctx = ctx;
    unsigned hc = std::thread::hardware_concurrency();
    h->threads = threads > 0 ? threads : (int) std::max(1u, std::min(4u, hc ? hc : 4u));
    h->device = "cpu";
    if (use_gpu) {
        for (size_t i = 0; i < ggml_backend_dev_count(); i++) {
            ggml_backend_dev_t dev = ggml_backend_dev_get(i);
            if (ggml_backend_dev_type(dev) == GGML_BACKEND_DEVICE_TYPE_GPU) {
#if defined(__APPLE__)
                h->device = "metal";
#else
                h->device = "gpu";
#endif
                break;
            }
        }
    }
    return h;
}

void fawz_asr_close(fawz_asr * h) {
    if (!h) return;
    h->abort.store(true);
    {
        std::lock_guard<std::mutex> lock(h->mu);
        whisper_free(h->ctx);
        h->ctx = nullptr;
    }
    delete h;
}

void fawz_asr_cancel(fawz_asr * h) {
    if (h) h->abort.store(true);
}

const char * fawz_asr_device(fawz_asr * h) { return h ? h->device.c_str() : "none"; }

char * fawz_asr_transcribe(fawz_asr * h, const float * pcm, int n, const char * prompt_c, int flags) {
    if (!h || !h->ctx) return error_json("not loaded");
    if (!pcm || n < 0) return error_json("no audio");
    if (n > (int) ((MAX_SECONDS + 0.5) * RATE)) return error_json("audio longer than 30 s");
    std::lock_guard<std::mutex> lock(h->mu);
    h->abort.store(false);
    const double dur = n / (double) RATE;
    std::string o;
    if (dur < 0.2) {
        o = "{\"text\":\"\",\"words\":[],\"ms\":0,\"device\":";
        json_str(o, h->device);
        o += ",\"duration\":"; json_num(o, round_to(dur, 100), 2);
        o += '}';
        return dup(o);
    }
    const std::string prompt = tidy_prompt(prompt_c);
    auto t0 = std::chrono::steady_clock::now();
    std::vector<Word> words, verify;
     
     
    bool ok = (flags & FAWZ_ASR_FAST) ? run_pass(h, pcm, n, "", words) : covered(h, pcm, n, "", 0, words);
    bool want_verify = ok && !prompt.empty() && !(flags & (FAWZ_ASR_FAST | FAWZ_ASR_NO_VERIFY));
    if (want_verify) ok = run_pass(h, pcm, n, prompt, verify);
    if (!ok) return error_json(h->abort.load() ? "cancelled" : "transcription failed");
    long ms = (long) std::chrono::duration_cast<std::chrono::milliseconds>(std::chrono::steady_clock::now() - t0).count();
    std::string text;
    for (size_t i = 0; i < words.size(); i++) { if (i) text += ' '; text += words[i].w; }
    o = "{\"text\":";
    json_str(o, text);
    o += ",\"words\":";
    words_json(o, words, true);
    o += ",\"ms\":" + std::to_string(ms);
    o += ",\"device\":"; json_str(o, h->device);
    o += ",\"duration\":"; json_num(o, round_to(dur, 100), 2);
    if (want_verify) { o += ",\"verify\":"; words_json(o, verify, false); }
    o += '}';
    return dup(o);
}

char * fawz_asr_transcribe_wav(fawz_asr * h, const uint8_t * wav, size_t len, const char * prompt, int flags) {
    if (!wav || len <= 44) return error_json("invalid WAV");
    std::vector<float> pcm;
    std::string err;
    if (!parse_wav(wav, len, pcm, err)) return error_json(err.c_str());
    return fawz_asr_transcribe(h, pcm.data(), (int) pcm.size(), prompt, flags);
}

void fawz_asr_free(char * s) { free(s); }

void fawz_asr_set_fit_ctx(fawz_asr * h, int extra_frames) { if (h) h->fit_ctx = std::max(0, extra_frames); }

}  
