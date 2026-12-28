import Foundation
import UIKit
import Capacitor
import OnnxRuntimeBindings

 
 
 
 
 
 
 
 
 
@objc(FawzCtcPlugin)
public class FawzCtcPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "FawzCtcPlugin"
    public let jsName = "FawzCtc"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "isAvailable", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "step", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "reset", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "unload", returnType: CAPPluginReturnPromise)
    ]

    static let bins = 80, sub = 4, sep = 30, maxFrames = 60 * 100
    static let vocab = ["", "ء", "ا", "ب", "ت", "ث", "ج", "ح", "خ", "د", "ذ", "ر", "ز", "س", "ش", "ص", "ض", "ط", "ظ", "ع", "غ",
                        "ف", "ق", "ك", "ل", "م", "ن", "ه", "و", "ي", " "]

     
    private let work = DispatchQueue(label: "app.jawna.fawz.ctc", qos: .userInteractive)
    private var env: ORTEnv?
    private var session: ORTSession?
    private var buf = [Float]()
    private var n = 0           
    private var failed: String?

    private func modelURL() -> URL? { return Bundle.main.url(forResource: "fawz-ctc", withExtension: "onnx") }

    override public func load() {
        NotificationCenter.default.addObserver(self, selector: #selector(memoryWarning),
                                               name: UIApplication.didReceiveMemoryWarningNotification, object: nil)
    }

    @objc private func memoryWarning() { work.async { self.session = nil; self.buf = []; self.n = 0 } }

     
    private func open() throws -> ORTSession {
        if let s = session { return s }
        if let f = failed { throw NSError(domain: "FawzCtc", code: 1, userInfo: [NSLocalizedDescriptionKey: f]) }
        guard let url = modelURL() else { failed = "model missing"; throw NSError(domain: "FawzCtc", code: 1, userInfo: [NSLocalizedDescriptionKey: "model missing"]) }
        do {
            let e = try env ?? ORTEnv(loggingLevel: .warning)
            env = e
            let o = try ORTSessionOptions()
            try o.setIntraOpNumThreads(Int32(max(1, min(4, ProcessInfo.processInfo.activeProcessorCount / 2))))
            try o.setGraphOptimizationLevel(.all)
            let s = try ORTSession(env: e, modelPath: url.path, sessionOptions: o)
            session = s
            return s
        } catch {
            failed = error.localizedDescription
            throw error
        }
    }

    @objc func isAvailable(_ call: CAPPluginCall) {
        call.resolve(modelURL() == nil ? ["available": false, "reason": "model missing"] : ["available": failed == nil, "model":"quran-asr-tiny-int8", "bundled":true])
    }

    @objc func reset(_ call: CAPPluginCall) { work.async { self.n = 0; call.resolve() } }

    @objc func unload(_ call: CAPPluginCall) { work.async { self.session = nil; self.buf = []; self.n = 0; call.resolve() } }

    @objc func step(_ call: CAPPluginCall) {
        let b64 = call.getString("frames") ?? ""
        let atIn = call.getInt("at") ?? -1
        let fromIn = call.getInt("from") ?? 0
        work.async {
            do {
                let json = try self.run(Data(base64Encoded: b64) ?? Data(), atIn, fromIn)
                call.resolve(json)
            } catch {
                call.reject(error.localizedDescription, "CTC_FAILED")
            }
        }
    }

    private func run(_ frames: Data, _ atIn: Int, _ fromIn: Int) throws -> [String: Any] {
        let B = Self.bins
        let k = frames.count / (4 * B)
        var at = (atIn < 0 || atIn > n) ? n : atIn           
        var from = max(0, fromIn)
        if at + k > Self.maxFrames { n = 0; at = 0; from = 0 }
        let need = (at + k) * B
        if need > buf.count { buf.append(contentsOf: [Float](repeating: 0, count: max(need - buf.count, buf.count))) }
        if k > 0 {
            frames.withUnsafeBytes { raw in
                let src = raw.bindMemory(to: Float.self)             
                for q in 0..<(k * B) { buf[at * B + q] = src[q] }
            }
        }
        n = at + k
        let T = n - from
        var words = [[String: Any]]()
        var lpB64 = "", lpLen = 0, lpV = 0    
        let t0 = Date()
        if T >= 8 {
            let s = try open()
            let x = NSMutableData(length: T * B * 4)!
            buf.withUnsafeBufferPointer { p in memcpy(x.mutableBytes, p.baseAddress! + from * B, T * B * 4) }
            var len64 = Int64(T)
            let xl = NSMutableData(bytes: &len64, length: 8)
            let xv = try ORTValue(tensorData: x, elementType: .float, shape: [1, NSNumber(value: T), NSNumber(value: B)])
            let lv = try ORTValue(tensorData: xl, elementType: .int64, shape: [1])
            let out = try s.run(withInputs: ["x": xv, "x_lens": lv], outputNames: Set(["log_probs", "log_probs_len"]), runOptions: nil)
            guard let lp = out["log_probs"] else { throw NSError(domain: "FawzCtc", code: 2, userInfo: [NSLocalizedDescriptionKey: "no output"]) }
            let shape = try lp.tensorTypeAndShapeInfo().shape.map { $0.intValue }
            var len = shape[1]
            let V = shape[2]
            if let lv2 = out["log_probs_len"], let ldm = try? lv2.tensorData(), case let ld = Data(referencing: ldm), ld.count >= 8 {
                len = min(len, Int(ld.withUnsafeBytes { $0.load(as: Int64.self) }))
            }
            let d = try Data(referencing: lp.tensorData())
            d.withUnsafeBytes { raw in
                let p = raw.bindMemory(to: Float.self)
                var prev = 0, f0 = -1, f1 = -1
                var cur = ""
                for t in 0..<len {
                    var best = 0
                    var bv = p[t * V]
                    for v in 1..<V where p[t * V + v] > bv { bv = p[t * V + v]; best = v }
                    if best != 0 && best != prev {
                        if best == Self.sep {
                            if !cur.isEmpty { words.append(["w": cur, "f0": from + f0 * Self.sub, "f1": from + f1 * Self.sub]); cur = "" }
                            f0 = -1
                        } else {
                            if f0 < 0 { f0 = t }
                            cur += Self.vocab[best]
                            f1 = t
                        }
                    }
                    prev = best
                }
                if !cur.isEmpty { words.append(["w": cur, "f0": from + f0 * Self.sub, "f1": from + f1 * Self.sub]) }
                var q = [Int16](repeating: 0, count: len * V)
                for i in 0..<(len * V) { let v: Float = (p[i] * 500).rounded(); q[i] = Int16(Swift.max(Float(-32000), Swift.min(Float(32000), v))) }
                lpB64 = q.withUnsafeBufferPointer { Data(buffer: $0) }.base64EncodedString()
                lpLen = len
                lpV = V
            }
        }
        var res: [String: Any] = ["words": words, "ms": Int(Date().timeIntervalSince(t0) * 1000)]
        if lpLen > 0 { res["lp"] = lpB64; res["lpLen"] = lpLen; res["lpV"] = lpV }
        return res
    }
}
