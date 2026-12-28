 
 
 
 
 
 
 
 
 
 
 
 
 
import Capacitor
import CryptoKit
import FawzAsrCore
import Foundation
import Metal
import UIKit

private struct FawzAsrModel {
    var id = "whisper-base-ar-quran-q5_1"
    var url = "https://your-server.example/islam/asr-model/ggml-base-ar-quran-q5_1.bin"
    var size: Int64 = 59_707_625
    var sha256 = "acc1f03c8b1468b674b4fab50e0b2312cff982ba0001cd16fe36ca23862b6536"

    static let manifestURL = URL(string: "https://your-server.example/islam/asr-model/manifest.json")!

     
    static func parse(_ any: Any?) -> FawzAsrModel? {
        guard let j = any as? [String: Any] else { return nil }
        var m = FawzAsrModel()
        m.id = (j["id"] as? String) ?? ""
        m.url = (j["url"] as? String) ?? ""
        m.size = (j["size"] as? NSNumber)?.int64Value ?? 0
        m.sha256 = ((j["sha256"] as? String) ?? "").lowercased()
        guard !m.id.isEmpty, m.url.hasPrefix("https://your-server.example/"), m.size > 1_000_000, m.size < 400_000_000, m.sha256.count == 64 else { return nil }
        return m
    }
}

@objc(FawzAsrPlugin)
public class FawzAsrPlugin: CAPPlugin, CAPBridgedPlugin, URLSessionDataDelegate {
    public let identifier = "FawzAsrPlugin"
    public let jsName = "FawzAsr"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "isAvailable", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "modelStatus", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "ensureModel", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cancelDownload", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "deleteModel", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "transcribe", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cancel", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "unload", returnType: CAPPluginReturnPromise)
    ]

    private static let minRAM: UInt64 = 2_800_000_000    
    private static let idleUnload: TimeInterval = 120

     
    private let work = DispatchQueue(label: "app.jawna.fawz.asr", qos: .userInitiated)
    private let handleLock = NSLock()
    private var handle: OpaquePointer?
    private var loadedPath: String?
    private var idleItem: DispatchWorkItem?

     
    private var model = FawzAsrModel()
    private var downloadCall: CAPPluginCall?
    private var session: URLSession?
    private var task: URLSessionDataTask?
    private var out: FileHandle?
    private var dlDone: Int64 = 0
    private var dlTries = 0
    private var lastEmit = Date.distantPast
    private var background: UIBackgroundTaskIdentifier = .invalid

    override public func load() {
        if let saved = Self.loadModelInfo() { model = saved }
        let nc = NotificationCenter.default
        nc.addObserver(self, selector: #selector(appBackground), name: UIApplication.didEnterBackgroundNotification, object: nil)
        nc.addObserver(self, selector: #selector(memoryWarning), name: UIApplication.didReceiveMemoryWarningNotification, object: nil)
    }

    @objc private func appBackground() {
         
        cancelRunning()
        work.async { self.closeHandle() }
    }

    @objc private func memoryWarning() {
        cancelRunning()
        work.async { self.closeHandle() }
    }

     

    private static var dir: URL {
        let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        var d = base.appendingPathComponent("FawzAsr", isDirectory: true)
        if !FileManager.default.fileExists(atPath: d.path) {
            try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
            var v = URLResourceValues()
            v.isExcludedFromBackup = true
            try? d.setResourceValues(v)
        }
        return d
    }

    private static func safe(_ id: String) -> String {
        return String(id.map { $0.isLetter || $0.isNumber || $0 == "." || $0 == "_" || $0 == "-" ? $0 : "_" })
    }
    private static func file(_ m: FawzAsrModel) -> URL { return dir.appendingPathComponent(safe(m.id) + ".bin") }
    private static func part(_ m: FawzAsrModel) -> URL { return dir.appendingPathComponent(safe(m.id) + ".part") }
    private static func size(_ url: URL) -> Int64 {
        return ((try? FileManager.default.attributesOfItem(atPath: url.path))?[.size] as? NSNumber)?.int64Value ?? -1
    }
    private static func installed(_ m: FawzAsrModel) -> Bool { return size(file(m)) == m.size }

    private func unavailableReason() -> String {
        if ProcessInfo.processInfo.physicalMemory < Self.minRAM { return "ram" }
        if MTLCreateSystemDefaultDevice() == nil { return "gpu" }
        return ""
    }

    private func status() -> [String: Any] {
        let m = model
        let reason = unavailableReason()
        let inst = Self.installed(m)
        var o: [String: Any] = [
            "available": reason.isEmpty, "installed": inst, "downloading": downloadCall != nil,
            "model": ["id": m.id, "size": NSNumber(value: m.size)] as [String: Any],
            "bytes": NSNumber(value: inst ? Self.size(Self.file(m)) : 0), "platform": "ios"
        ]
        if !reason.isEmpty { o["reason"] = reason }
        if downloadCall != nil { o["done"] = NSNumber(value: dlDone); o["total"] = NSNumber(value: m.size) }
        return o
    }

    @objc func isAvailable(_ call: CAPPluginCall) { DispatchQueue.main.async { call.resolve(self.status()) } }
    @objc func modelStatus(_ call: CAPPluginCall) { DispatchQueue.main.async { call.resolve(self.status()) } }

     

    @objc func ensureModel(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let reason = self.unavailableReason()
            if !reason.isEmpty { call.reject("on-device recognition is not supported on this phone (\(reason))", "UNSUPPORTED"); return }
            if self.downloadCall != nil { call.reject("download already running", "BUSY"); return }
            self.downloadCall = call
            if let given = FawzAsrModel.parse(call.getObject("manifest")) {
                self.start(given)
                return
            }
            var req = URLRequest(url: FawzAsrModel.manifestURL, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 6)
            req.httpMethod = "GET"
            URLSession.shared.dataTask(with: req) { data, resp, _ in
                var m: FawzAsrModel?
                if let data = data, (resp as? HTTPURLResponse)?.statusCode == 200 {
                    m = FawzAsrModel.parse(try? JSONSerialization.jsonObject(with: data))
                }
                DispatchQueue.main.async { self.start(m ?? FawzAsrModel()) }
            }.resume()
        }
    }

     
    private func start(_ m: FawzAsrModel) {
        model = m
        if Self.installed(m) { finishDownload(error: nil); return }
        guard m.sha256.count == 64 else { finishDownload(error: ("model checksum not set", "DOWNLOAD_FAILED")); return }
        let part = Self.part(m)
        var have = max(0, Self.size(part))
        if have > m.size { try? FileManager.default.removeItem(at: part); have = 0 }
        if let v = try? Self.dir.resourceValues(forKeys: [.volumeAvailableCapacityForImportantUsageKey]),
           let free = v.volumeAvailableCapacityForImportantUsage, free < (m.size - have) + 30_000_000 {
            finishDownload(error: ("not enough free space", "NO_SPACE"))
            return
        }
        if !FileManager.default.fileExists(atPath: part.path) { FileManager.default.createFile(atPath: part.path, contents: nil) }
        dlDone = have
        dlTries = 0
        background = UIApplication.shared.beginBackgroundTask(withName: "fawz-asr-model") { [weak self] in
            self?.task?.cancel()
            self?.endBackground()
        }
        request()
    }

     
    private func request() {
        guard let url = URL(string: model.url) else { finishDownload(error: ("bad model url", "DOWNLOAD_FAILED")); return }
        do {
            let h = try FileHandle(forWritingTo: Self.part(model))
            h.truncateFile(atOffset: UInt64(dlDone))
            h.seek(toFileOffset: UInt64(dlDone))
            out = h
        } catch {
            finishDownload(error: ("could not store the model", "DOWNLOAD_FAILED"))
            return
        }
        var req = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 30)
        if dlDone > 0 { req.setValue("bytes=\(dlDone)-", forHTTPHeaderField: "Range") }
        if session == nil { session = URLSession(configuration: .default, delegate: self, delegateQueue: OperationQueue.main) }
        task = session?.dataTask(with: req)
        task?.resume()
    }

    public func urlSession(_ session: URLSession, dataTask: URLSessionDataTask, didReceive response: URLResponse,
                           completionHandler: @escaping (URLSession.ResponseDisposition) -> Void) {
        let code = (response as? HTTPURLResponse)?.statusCode ?? 0
        if code == 200 && dlDone > 0 {
             
            dlDone = 0
            out?.truncateFile(atOffset: 0)
            out?.seek(toFileOffset: 0)
        } else if code != 200 && code != 206 {
            completionHandler(.cancel)
            retryOrFail("HTTP \(code)")
            return
        }
        completionHandler(.allow)
    }

    public func urlSession(_ session: URLSession, dataTask: URLSessionDataTask, didReceive data: Data) {
        guard dataTask === task, let out = out else { return }
        out.write(data)
        dlDone += Int64(data.count)
        if dlDone > model.size { dataTask.cancel(); retryOrFail("model larger than expected", final: true); return }
        let now = Date()
        if now.timeIntervalSince(lastEmit) >= 0.25 { lastEmit = now; emit("running", nil) }
    }

    public func urlSession(_ session: URLSession, task t: URLSessionTask, didCompleteWithError error: Error?) {
        guard t === task else { return }
        task = nil
        try? out?.close()
        out = nil
        if downloadCall == nil { return }
        if let e = error as NSError? {
            if e.code == NSURLErrorCancelled && cancelled { finishDownload(error: ("cancelled", "CANCELLED")); return }
            retryOrFail(e.localizedDescription)
            return
        }
        if dlDone < model.size { retryOrFail("download cut short"); return }
        emit("running", nil)
        let m = model
        DispatchQueue.global(qos: .utility).async {
            let ok = Self.sha256(Self.part(m)) == m.sha256
            DispatchQueue.main.async {
                if !ok {
                    try? FileManager.default.removeItem(at: Self.part(m))
                    self.finishDownload(error: ("checksum mismatch", "DOWNLOAD_FAILED"))
                    return
                }
                try? FileManager.default.removeItem(at: Self.file(m))
                do { try FileManager.default.moveItem(at: Self.part(m), to: Self.file(m)) } catch {
                    self.finishDownload(error: ("could not store the model", "DOWNLOAD_FAILED"))
                    return
                }
                self.deleteOthers(keep: m)
                self.finishDownload(error: nil)
            }
        }
    }

    private var cancelled = false

    private func retryOrFail(_ message: String, final: Bool = false) {
        task?.cancel()
        task = nil
        try? out?.close()
        out = nil
        dlTries += 1
        if final || dlTries >= 4 || cancelled {
            finishDownload(error: cancelled ? ("cancelled", "CANCELLED") : (message, "DOWNLOAD_FAILED"))
            return
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5 * Double(dlTries)) { [weak self] in
            guard let self = self, self.downloadCall != nil, !self.cancelled else { return }
            self.request()
        }
    }

     
    private func finishDownload(error: (String, String)?) {
        guard let call = downloadCall else { return }
        downloadCall = nil
        cancelled = false
        endBackground()
        if let e = error {
            let msg = e.0, code = e.1
            emit(code == "CANCELLED" ? "cancelled" : "error", code == "CANCELLED" ? nil : msg)
            call.reject(msg, code)
            return
        }
        saveModelInfo(model)
        emit("done", nil)
        call.resolve(["installed": true, "bytes": NSNumber(value: Self.size(Self.file(model))), "id": model.id])
    }

    private func endBackground() {
        guard background != .invalid else { return }
        UIApplication.shared.endBackgroundTask(background)
        background = .invalid
    }

    private func emit(_ state: String, _ error: String?) {
        var e: [String: Any] = ["state": state, "done": NSNumber(value: state == "done" ? model.size : dlDone), "total": NSNumber(value: model.size)]
        if let error = error { e["error"] = error }
        notifyListeners("modelProgress", data: e)
    }

    private func deleteOthers(keep: FawzAsrModel) {
        let name = Self.file(keep).lastPathComponent
        let files = (try? FileManager.default.contentsOfDirectory(at: Self.dir, includingPropertiesForKeys: nil)) ?? []
        for f in files where f.lastPathComponent != name && f.pathExtension == "bin" { try? FileManager.default.removeItem(at: f) }
    }

     
     
    private static var infoURL: URL { return dir.appendingPathComponent("model.json") }
    private static func loadModelInfo() -> FawzAsrModel? {
        guard let data = try? Data(contentsOf: infoURL) else { return nil }
        return FawzAsrModel.parse(try? JSONSerialization.jsonObject(with: data))
    }
    private func saveModelInfo(_ m: FawzAsrModel) {
        let j: [String: Any] = ["id": m.id, "url": m.url, "size": NSNumber(value: m.size), "sha256": m.sha256]
        if let data = try? JSONSerialization.data(withJSONObject: j) { try? data.write(to: Self.infoURL, options: .atomic) }
    }

    private static func sha256(_ url: URL) -> String {
        guard let h = try? FileHandle(forReadingFrom: url) else { return "" }
        defer { try? h.close() }
        var hasher = SHA256()
        while true {
            let chunk = h.readData(ofLength: 1 << 20)
            if chunk.isEmpty { break }
            hasher.update(data: chunk)
        }
        return hasher.finalize().map { String(format: "%02x", $0) }.joined()
    }

    @objc func cancelDownload(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let running = self.downloadCall != nil
            if running { self.cancelled = true; self.task?.cancel() }
            call.resolve(["cancelled": running])
        }
    }

    @objc func deleteModel(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if self.downloadCall != nil { self.cancelled = true; self.task?.cancel() }
            self.work.async {
                self.closeHandle()
                var deleted = 0
                let files = (try? FileManager.default.contentsOfDirectory(at: Self.dir, includingPropertiesForKeys: nil)) ?? []
                for f in files where (try? FileManager.default.removeItem(at: f)) != nil { deleted += 1 }
                call.resolve(["deleted": deleted])
            }
        }
    }

     

    private func closeHandle() {
        handleLock.lock()
        let h = handle
        handle = nil
        loadedPath = nil
        handleLock.unlock()
        if let h = h { fawz_asr_close(h) }
    }

    private func cancelRunning() {
        handleLock.lock()
        if let h = handle { fawz_asr_cancel(h) }
        handleLock.unlock()
    }

    private func ensureLoaded(_ m: FawzAsrModel) -> OpaquePointer? {
        let path = Self.file(m).path
        handleLock.lock()
        if let h = handle, loadedPath == path { handleLock.unlock(); return h }
        handleLock.unlock()
        closeHandle()
        guard Self.installed(m) else { return nil }
        let cores = ProcessInfo.processInfo.activeProcessorCount
        guard let h = fawz_asr_open(path, 1, Int32(max(1, min(4, cores)))) else { return nil }
        handleLock.lock()
        handle = h
        loadedPath = path
        handleLock.unlock()
        return h
    }

    private func scheduleIdleUnload() {
        idleItem?.cancel()
        let item = DispatchWorkItem { [weak self] in self?.closeHandle() }
        idleItem = item
        work.asyncAfter(deadline: .now() + Self.idleUnload, execute: item)
    }

    @objc func transcribe(_ call: CAPPluginCall) {
        guard let b64 = call.getString("wav"), let wav = Data(base64Encoded: b64, options: .ignoreUnknownCharacters), wav.count > 44 else {
            call.reject("wav is required", "INVALID_REQUEST")
            return
        }
        if wav.count > 2 * 1024 * 1024 { call.reject("body too large", "INVALID_REQUEST"); return }
        let prompt = call.getString("prompt") ?? ""
        var flags: Int32 = 0
        if call.getBool("fast") ?? false { flags |= 1 }
        if call.getBool("noVerify") ?? false { flags |= 2 }
        DispatchQueue.main.async {
            if UIApplication.shared.applicationState == .background { call.reject("app in background", "CANCELLED"); return }
            let m = self.model
            self.work.async {
                guard let h = self.ensureLoaded(m) else {
                    call.reject(Self.installed(m) ? "model failed to load" : "model not downloaded", "FAILED")
                    return
                }
                let raw: UnsafeMutablePointer<CChar>? = wav.withUnsafeBytes { (buf: UnsafeRawBufferPointer) -> UnsafeMutablePointer<CChar>? in
                    guard let base = buf.bindMemory(to: UInt8.self).baseAddress else { return nil }
                    if prompt.isEmpty { return fawz_asr_transcribe_wav(h, base, buf.count, nil, flags) }
                    return prompt.withCString { p in fawz_asr_transcribe_wav(h, base, buf.count, p, flags) }
                }
                self.scheduleIdleUnload()
                guard let raw = raw else { call.reject("transcription failed", "FAILED"); return }
                let json = String(cString: raw)
                fawz_asr_free(raw)
                guard let data = json.data(using: .utf8),
                      var obj = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] else {
                    call.reject("bad result", "FAILED")
                    return
                }
                if let err = obj["error"] as? String { call.reject(err, err == "cancelled" ? "CANCELLED" : "FAILED"); return }
                obj["engine"] = "device"
                call.resolve(obj)
            }
        }
    }

    @objc func cancel(_ call: CAPPluginCall) {
        cancelRunning()
        call.resolve()
    }

    @objc func unload(_ call: CAPPluginCall) {
        work.async {
            self.closeHandle()
            call.resolve()
        }
    }
}
