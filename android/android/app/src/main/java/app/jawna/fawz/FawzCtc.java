package app.jawna.fawz;

import ai.onnxruntime.OnnxTensor;
import ai.onnxruntime.OrtEnvironment;
import ai.onnxruntime.OrtSession;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.FloatBuffer;
import java.nio.LongBuffer;
import java.util.HashMap;
import java.util.Map;



final class FawzCtc {
    static final int BINS = 80, SUB = 4;
    static final String[] VOCAB = {"", "ء", "ا", "ب", "ت", "ث", "ج", "ح", "خ", "د", "ذ", "ر", "ز", "س", "ش", "ص", "ض", "ط", "ظ", "ع", "غ", "ف", "ق", "ك", "ل", "م", "ن", "ه", "و", "ي", " "};
    static final int SEP = 30;
    static final int MAX_FRAMES = 60 * 100;       

    private final OrtEnvironment env;
    private final OrtSession session;
    private float[] buf = new float[BINS * 1000];
    private int n;                                
    byte[] lastLp; int lastLen, lastV;            

    FawzCtc(byte[] model, int threads) throws Exception {
        env = OrtEnvironment.getEnvironment();
        OrtSession.SessionOptions o = new OrtSession.SessionOptions();
        o.setIntraOpNumThreads(Math.max(1, threads));
        o.setOptimizationLevel(OrtSession.SessionOptions.OptLevel.ALL_OPT);
        session = env.createSession(model, o);
    }

    void close() {
        try { session.close(); } catch (Exception ignored) {}
    }

    void reset() { n = 0; }

    String step(byte[] frames, int at, int from) throws Exception {
        int k = frames == null ? 0 : frames.length / (4 * BINS);
        if (at < 0 || at > n) at = n;             
        int need = (at + k) * BINS;
        if (need > MAX_FRAMES * BINS) { reset(); at = 0; need = k * BINS; from = 0; }
        if (need > buf.length) {
            float[] b = new float[Math.max(need, buf.length * 2)];
            System.arraycopy(buf, 0, b, 0, n * BINS);
            buf = b;
        }
        if (k > 0) ByteBuffer.wrap(frames).order(ByteOrder.LITTLE_ENDIAN).asFloatBuffer().get(buf, at * BINS, k * BINS);
        n = at + k;
        if (from < 0) from = 0;
        int T = n - from;
        StringBuilder sb = new StringBuilder("{\"words\":[");
        lastLp = null; lastLen = 0;
        long t0 = System.nanoTime();
        if (T >= 8) {
            Map<String, OnnxTensor> in = new HashMap<>();
            try (OnnxTensor x = OnnxTensor.createTensor(env, FloatBuffer.wrap(buf, from * BINS, T * BINS).slice(), new long[]{1, T, BINS});
                 OnnxTensor xl = OnnxTensor.createTensor(env, LongBuffer.wrap(new long[]{T}), new long[]{1})) {
                in.put("x", x);
                in.put("x_lens", xl);
                try (OrtSession.Result r = session.run(in)) {
                    float[][][] lp = (float[][][]) r.get("log_probs").get().getValue();
                    int len = lp[0].length;
                    try { len = (int) Math.min(len, ((long[]) r.get("log_probs_len").get().getValue())[0]); } catch (Exception ignored) {}
                    int prev = 0, f0 = -1, f1 = -1;
                    StringBuilder cur = new StringBuilder();
                    boolean first = true;
                    for (int t = 0; t < len; t++) {
                        float[] row = lp[0][t];
                        int best = 0; float bv = row[0];
                        for (int v = 1; v < row.length; v++) if (row[v] > bv) { bv = row[v]; best = v; }
                        if (best != 0 && best != prev) {
                            if (best == SEP) {
                                if (cur.length() > 0) { first = word(sb, first, cur, from + f0 * SUB, from + f1 * SUB); cur.setLength(0); }
                                f0 = -1;
                            } else {
                                if (f0 < 0) f0 = t;
                                cur.append(VOCAB[best]);
                                f1 = t;
                            }
                        }
                        prev = best;
                    }
                    if (cur.length() > 0) word(sb, first, cur, from + f0 * SUB, from + f1 * SUB);
                    int V = lp[0][0].length;
                    ByteBuffer q = ByteBuffer.allocate(len * V * 2).order(ByteOrder.LITTLE_ENDIAN);
                    for (int t = 0; t < len; t++) for (int v = 0; v < V; v++) q.putShort((short) Math.max(-32000, Math.min(32000, Math.round(lp[0][t][v] * 500f))));
                    lastLp = q.array(); lastLen = len; lastV = V;
                }
            }
        }
        sb.append("],\"ms\":").append((System.nanoTime() - t0) / 1_000_000).append('}');
        return sb.toString();
    }

    private static boolean word(StringBuilder sb, boolean first, CharSequence w, int f0, int f1) {
        if (!first) sb.append(',');
        sb.append("{\"w\":\"").append(w).append("\",\"f0\":").append(f0).append(",\"f1\":").append(f1).append('}');
        return false;
    }
}
