"""Builds the native alarm sounds (16-bit mono LPCM WAV, under iOS's 30 s notification-sound limit).

fawz-alarm-beeps.wav  four soft 880 Hz beeps every 1.4 s (same pattern as alarm.js "beeps"), generated
fawz-alarm-soft.wav   gentle bell arpeggio every 3 s (Quran / adhan / own-file alarms until the app opens), generated
fawz-<nature>.wav     rain / window / waves / stream / wind / birds 29 s loops, from the alarm page's pre-rendered
                      set (folder FAWZ_NATURE_SOUNDS), converted to mono 22.05 kHz (4x smaller). LPCM WAV is a
                      valid iOS notification sound; AAC/m4a is not, so no lossy compression is used.
Copies go to native/sounds/, the iOS bundle and Android res/raw (underscored names).
Android-specific native/android/raw assets take precedence, preserving the 90 s nature loops.
"""
import math, os, pathlib, shutil, struct, wave

RATE, SECONDS = 22050, 28
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'native' / 'sounds'
OUT.mkdir(parents=True, exist_ok=True)
NATURE = ['rain', 'window', 'waves', 'stream', 'wind', 'birds']
NATURE_DIR = pathlib.Path(os.environ.get('FAWZ_NATURE_SOUNDS', str(OUT)))


def write(name, samples):
    peak = max(1e-9, max(abs(s) for s in samples))
    gain = 0.8 / peak
    with wave.open(str(OUT / name), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, s * gain)) * 32767)) for s in samples))


def tone_pattern(starts, notes, length, env_fn):
    n = RATE * SECONDS
    out = [0.0] * n
    for start in starts:
        for k, (f, offset) in enumerate(notes):
            t0 = start + offset
            for i in range(int(length * RATE)):
                t = i / RATE
                j = int(t0 * RATE) + i
                if j < n:
                    out[j] += env_fn(t) * (math.sin(2 * math.pi * f * t) + 0.3 * math.sin(2 * math.pi * f * 2.01 * t))
    return out


def beeps():
    env = lambda t: min(1, t / 0.02) * (1 if t < 0.10 else max(0, 1 - (t - 0.10) / 0.02))
    return tone_pattern([i * 1.4 for i in range(int(SECONDS / 1.4))], [(880, k * 0.18) for k in range(4)], 0.12, env)


def soft():
    env = lambda t: min(1, t / 0.01) * math.exp(-t * 2.2)
    notes = [(523.25, 0), (659.25, 0.22), (783.99, 0.44), (1046.5, 0.66)]
    return tone_pattern([i * 3.0 for i in range(int(SECONDS / 3.0))], notes, 2.2, env)


def convert(src, dst):
    with wave.open(str(src), 'rb') as r:
        ch, width, rate, n = r.getnchannels(), r.getsampwidth(), r.getframerate(), r.getnframes()
        if width != 2:
            raise SystemExit(f'{src}: expects 16-bit PCM')
        frames = r.readframes(n)
    vals = struct.unpack('<%dh' % (len(frames) // 2), frames)
    mono = [sum(vals[i:i + ch]) / ch for i in range(0, len(vals), ch)] if ch > 1 else list(vals)
    step = max(1, rate // 22050)
    out = [sum(mono[i:i + step]) / step for i in range(0, len(mono) - step + 1, step)]
    with wave.open(str(dst), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate // step)
        w.writeframes(struct.pack('<%dh' % len(out), *[int(max(-32768, min(32767, v))) for v in out]))


write('fawz-alarm-beeps.wav', beeps())
write('fawz-alarm-soft.wav', soft())
for name in NATURE:
    src = NATURE_DIR / f'fawz-{name}.wav'
    if src.exists():
        convert(src, OUT / f'fawz-{name}.wav')
    elif not (OUT / f'fawz-{name}.wav').exists():
        print('missing nature sound:', src)

ios = ROOT / 'ios' / 'App' / 'App'
raw = ROOT / 'android' / 'app' / 'src' / 'main' / 'res' / 'raw'
raw.mkdir(parents=True, exist_ok=True)
for f in OUT.glob('*.wav'):
    if ios.exists():
        shutil.copy(f, ios / f.name)
    android_source = ROOT / 'native' / 'android' / 'raw' / f.name.replace('-', '_')
    shutil.copy(android_source if android_source.exists() else f, raw / f.name.replace('-', '_'))
print('sounds:', ', '.join(sorted(p.name for p in OUT.glob('*.wav'))))
