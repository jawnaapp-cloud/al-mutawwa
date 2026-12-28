 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
import Capacitor
import Foundation
import UIKit
import UserNotifications
import WebKit

 

enum FawzOfflineStore {
    static let remote = "https://your-server.example"

    private static let patterns: [NSRegularExpression] = [
        "^/islam/mushaf/(fonts/[A-Za-z0-9_-]+\\.woff2|p[0-9]{3}\\.json)$",
        "^/hadith/data/[A-Za-z0-9_/-]+\\.json$",
        "^/quran/data/muharrar\\.json$",
        "^/quran/data/tajweed/[0-9]{3}\\.json$",
        "^/quran/data/dorar-tr/[A-Za-z0-9_/-]+\\.json$",
        "^/quran/data/tx/[a-z0-9-]+/[0-9]{3}\\.json$"
    ].compactMap { try? NSRegularExpression(pattern: $0) }

    static func isOnDemand(_ path: String) -> Bool {
        guard path.hasPrefix("/"), !path.contains(".."), path.count < 200 else { return false }
        let range = NSRange(path.startIndex..., in: path)
        return patterns.contains { $0.firstMatch(in: path, options: [], range: range) != nil }
    }

     
    static func normalize(_ value: String) -> String? {
        var path = value
        if path.hasPrefix(remote) { path = String(path.dropFirst(remote.count)) }
        if let q = path.firstIndex(where: { $0 == "?" || $0 == "#" }) { path = String(path[..<q]) }
        return isOnDemand(path) ? path : nil
    }

     
     
    static let root: URL = {
        let fm = FileManager.default
        let base = (try? fm.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true))
            ?? URL(fileURLWithPath: NSTemporaryDirectory())
        var dir = base.appendingPathComponent("FawzOffline", isDirectory: true)
        try? fm.createDirectory(at: dir, withIntermediateDirectories: true)
        var values = URLResourceValues()
        values.isExcludedFromBackup = true
        try? dir.setResourceValues(values)
        return dir
    }()

    static func file(for path: String) -> URL {
        return root.appendingPathComponent(String(path.dropFirst()), isDirectory: false)
    }

    static func stored(_ path: String) -> URL? {
        let url = file(for: path)
        return FileManager.default.fileExists(atPath: url.path) ? url : nil
    }

    private static let session: URLSession = {
        let config = URLSessionConfiguration.default
        config.requestCachePolicy = .reloadIgnoringLocalCacheData
        config.urlCache = nil
        config.waitsForConnectivity = false
        config.httpMaximumConnectionsPerHost = 6
        config.timeoutIntervalForResource = 300
        return URLSession(configuration: config)
    }()
    private static let lock = NSLock()
    private static var waiting: [String: [(URL?) -> Void]] = [:]

     
     
    static func fetch(_ path: String, timeout: TimeInterval, completion: @escaping (URL?) -> Void) {
        guard isOnDemand(path) else { completion(nil); return }
        if let hit = stored(path) { completion(hit); return }
        lock.lock()
        if waiting[path] != nil {
            waiting[path]?.append(completion)
            lock.unlock()
            return
        }
        waiting[path] = [completion]
        lock.unlock()
        guard let url = URL(string: remote + path) else { finish(path, nil); return }
        let request = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: timeout)
        session.downloadTask(with: request) { tmp, response, error in
            var result: URL?
            if error == nil, let tmp = tmp, let http = response as? HTTPURLResponse, http.statusCode == 200 {
                let dest = file(for: path)
                let fm = FileManager.default
                do {
                    try fm.createDirectory(at: dest.deletingLastPathComponent(), withIntermediateDirectories: true)
                    if fm.fileExists(atPath: dest.path) { try fm.removeItem(at: dest) }
                    try fm.moveItem(at: tmp, to: dest)  
                    result = dest
                } catch {
                    result = stored(path)
                }
            }
            finish(path, result)
        }.resume()
    }

    private static func finish(_ path: String, _ result: URL?) {
        lock.lock()
        let callbacks = waiting.removeValue(forKey: path) ?? []
        lock.unlock()
        callbacks.forEach { $0(result) }
    }

    static func size(of url: URL) -> Int64 {
        let attrs = try? FileManager.default.attributesOfItem(atPath: url.path)
        return (attrs?[.size] as? NSNumber)?.int64Value ?? 0
    }

    static func mimeType(_ path: String) -> String {
        if path.hasSuffix(".json") { return "application/json; charset=utf-8" }
        if path.hasSuffix(".woff2") { return "font/woff2" }
        return "application/octet-stream"
    }
}

 

 
 
 
 
 
final class FawzCacheableTask: NSObject, WKURLSchemeTask {
    private let task: WKURLSchemeTask

    init(_ task: WKURLSchemeTask) {
        self.task = task
        super.init()
    }

     
     
     
    var isStopped = false

    var request: URLRequest { task.request }
    func didReceive(_ response: URLResponse) { if !isStopped { task.didReceive(Self.cacheable(response)) } }
    func didReceive(_ data: Data) { if !isStopped { task.didReceive(data) } }
    func didFinish() { if !isStopped { task.didFinish() } }
    func didFailWithError(_ error: Error) { if !isStopped { task.didFailWithError(error) } }

    static func cacheable(_ response: URLResponse) -> URLResponse {
        guard let http = response as? HTTPURLResponse, http.statusCode == 200, let url = http.url else { return response }
        var headers: [String: String] = [:]
        for (k, v) in http.allHeaderFields { if let k = k as? String, let v = v as? String { headers[k] = v } }
        let type = headers.first { $0.key.lowercased() == "content-type" }?.value ?? ""
        if type.hasPrefix("text/html") || headers.keys.contains(where: { $0.lowercased() == "content-range" }) { return response }
        headers = headers.filter { $0.key.lowercased() != "cache-control" }
        headers["Cache-Control"] = "max-age=31536000"
        return HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers) ?? response
    }
}

final class FawzSchemeHandler: NSObject, WKURLSchemeHandler {
    private let inner: WKURLSchemeHandler
     
    private var own: [ObjectIdentifier: WKURLSchemeTask] = [:]
     
    private let wrappers = NSMapTable<AnyObject, FawzCacheableTask>.weakToWeakObjects()

    init(inner: WKURLSchemeHandler) {
        self.inner = inner
        super.init()
    }

     
     
     
    static func wrap(_ c: WKWebViewConfiguration, scheme: String) -> WKWebViewConfiguration {
        guard let inner = c.urlSchemeHandler(forURLScheme: scheme) else { return c }
        let n = WKWebViewConfiguration()
        n.websiteDataStore = c.websiteDataStore
        n.userContentController = c.userContentController
        n.preferences = c.preferences
        n.defaultWebpagePreferences = c.defaultWebpagePreferences
        n.allowsInlineMediaPlayback = c.allowsInlineMediaPlayback
        n.allowsAirPlayForMediaPlayback = c.allowsAirPlayForMediaPlayback
        n.allowsPictureInPictureMediaPlayback = c.allowsPictureInPictureMediaPlayback
        n.mediaTypesRequiringUserActionForPlayback = c.mediaTypesRequiringUserActionForPlayback
        n.suppressesIncrementalRendering = c.suppressesIncrementalRendering
        n.applicationNameForUserAgent = c.applicationNameForUserAgent
        n.limitsNavigationsToAppBoundDomains = c.limitsNavigationsToAppBoundDomains
        n.dataDetectorTypes = c.dataDetectorTypes
        n.ignoresViewportScaleLimits = c.ignoresViewportScaleLimits
        n.selectionGranularity = c.selectionGranularity
        n.setURLSchemeHandler(FawzSchemeHandler(inner: inner), forURLScheme: scheme)
        return n
    }

    func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        let method = urlSchemeTask.request.httpMethod ?? "GET"
        if let url = urlSchemeTask.request.url, let a = FawzAudioStore.parse(url.path) {  
            serveAudio(urlSchemeTask, url: url, file: FawzAudioStore.file(a.who, a.s, a.ext), json: a.ext == "json", head: method == "HEAD")
            return
        }
        guard let url = urlSchemeTask.request.url, method == "GET" || method == "HEAD",
              FawzOfflineStore.isOnDemand(url.path), !FawzRouter.bundleHas(url.path) else {
            let wrapped = FawzCacheableTask(urlSchemeTask)  
            wrappers.setObject(wrapped, forKey: urlSchemeTask)
            inner.webView(webView, start: wrapped)
            return
        }
        let key = ObjectIdentifier(urlSchemeTask)
        own[key] = urlSchemeTask
        let path = url.path
        FawzOfflineStore.fetch(path, timeout: 25) { file in
            DispatchQueue.global(qos: .userInitiated).async {
                let data = file.flatMap { try? Data(contentsOf: $0, options: .mappedIfSafe) }
                DispatchQueue.main.async {
                    guard let task = self.own.removeValue(forKey: key) else { return }  
                    Self.respond(task, url: url, path: path, data: data)
                }
            }
        }
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {
        if own.removeValue(forKey: ObjectIdentifier(urlSchemeTask)) == nil {
            if let wrapped = wrappers.object(forKey: urlSchemeTask) {
                wrapped.isStopped = true
                wrappers.removeObject(forKey: urlSchemeTask)
                inner.webView(webView, stop: wrapped)
            } else {
                inner.webView(webView, stop: urlSchemeTask)
            }
        }
    }

    private static func respond(_ task: WKURLSchemeTask, url: URL, path: String, data: Data?) {
        let body = data ?? Data()
        let headers = [
            "Content-Type": data == nil ? "text/plain; charset=utf-8" : FawzOfflineStore.mimeType(path),
            "Content-Length": String(body.count),
            "Cache-Control": data == nil ? "no-cache" : "max-age=31536000"  
        ]
        guard let response = HTTPURLResponse(url: url, statusCode: data == nil ? 404 : 200, httpVersion: "HTTP/1.1", headerFields: headers) else {
            task.didFailWithError(URLError(.cannotParseResponse))
            return
        }
        task.didReceive(response)
        if !body.isEmpty { task.didReceive(body) }
        task.didFinish()
    }

     
     
    private func serveAudio(_ task: WKURLSchemeTask, url: URL, file: URL, json: Bool, head: Bool) {
        let key = ObjectIdentifier(task)
        own[key] = task
        let range = task.request.value(forHTTPHeaderField: "Range")
        DispatchQueue.global(qos: .userInitiated).async {
            let exists = FileManager.default.fileExists(atPath: file.path)
            let size = exists ? FawzOfflineStore.size(of: file) : 0
            var start: Int64 = 0, end: Int64 = max(0, size - 1), partial = false
            if size > 0, let r = range, let m = Self.byteRange(r, size: size) { start = m.0; end = m.1; partial = true }
            let length: Int64 = size > 0 ? end - start + 1 : 0
            var headers = ["Content-Type": json ? "application/json; charset=utf-8" : "audio/mpeg", "Accept-Ranges": "bytes",
                           "Content-Length": String(length), "Cache-Control": "no-cache"]
            if partial { headers["Content-Range"] = "bytes \(start)-\(end)/\(size)" }
            let status = !exists ? 404 : partial ? 206 : 200
            var go = DispatchQueue.main.sync { () -> Bool in
                guard let t = self.own[key] else { return false }
                guard let response = HTTPURLResponse(url: url, statusCode: status, httpVersion: "HTTP/1.1", headerFields: headers) else {
                    self.own.removeValue(forKey: key); t.didFailWithError(URLError(.cannotParseResponse)); return false
                }
                t.didReceive(response)
                if length == 0 || head { self.own.removeValue(forKey: key); t.didFinish(); return false }
                return true
            }
            guard go else { return }
            var left = length
            if let fh = try? FileHandle(forReadingFrom: file) {
                fh.seek(toFileOffset: UInt64(start))
                while go && left > 0 {
                    let chunk = fh.readData(ofLength: Int(min(left, 512 * 1024)))
                    if chunk.isEmpty { break }
                    left -= Int64(chunk.count)
                    go = DispatchQueue.main.sync { () -> Bool in
                        guard let t = self.own[key] else { return false }
                        t.didReceive(chunk); return true
                    }
                }
                fh.closeFile()
            }
            DispatchQueue.main.sync {
                guard let t = self.own.removeValue(forKey: key) else { return }
                if left == 0 { t.didFinish() } else { t.didFailWithError(URLError(.cannotDecodeContentData)) }
            }
        }
    }

     
    static func byteRange(_ h: String, size: Int64) -> (Int64, Int64)? {
        guard h.hasPrefix("bytes="), !h.contains(",") else { return nil }
        let parts = h.dropFirst(6).split(separator: "-", omittingEmptySubsequences: false)
        guard parts.count == 2 else { return nil }
        let a = parts[0].trimmingCharacters(in: .whitespaces), b = parts[1].trimmingCharacters(in: .whitespaces)
        if a.isEmpty { guard let n = Int64(b), n > 0 else { return nil }; return (max(0, size - n), size - 1) }
        guard let from = Int64(a), from < size else { return nil }
        let to = b.isEmpty ? size - 1 : min(Int64(b) ?? (size - 1), size - 1)
        return to >= from ? (from, to) : nil
    }
}

 
 
 
 
 

enum FawzAudioStore {
    static let root: URL = {
        let fm = FileManager.default
        let base = (try? fm.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true))
            ?? URL(fileURLWithPath: NSTemporaryDirectory())
        var dir = base.appendingPathComponent("FawzAudio", isDirectory: true)
        try? fm.createDirectory(at: dir, withIntermediateDirectories: true)
        var values = URLResourceValues()
        values.isExcludedFromBackup = true
        try? dir.setResourceValues(values)
        return dir
    }()
    private static let rx = try? NSRegularExpression(pattern: "^/fawz-audio/([0-9A-Za-z_-]{1,24})/([0-9]{3})\\.(mp3|json)$")

    static func validWho(_ w: String) -> Bool {
        return !w.isEmpty && w.count <= 24 && w.unicodeScalars.allSatisfy { CharacterSet.alphanumerics.contains($0) && $0.isASCII || $0 == "_" || $0 == "-" }
    }

    static func parse(_ path: String) -> (who: String, s: Int, ext: String)? {
        guard let rx = rx, let m = rx.firstMatch(in: path, options: [], range: NSRange(path.startIndex..., in: path)),
              let r1 = Range(m.range(at: 1), in: path), let r2 = Range(m.range(at: 2), in: path), let r3 = Range(m.range(at: 3), in: path),
              let s = Int(path[r2]), (1...114).contains(s) else { return nil }
        return (String(path[r1]), s, String(path[r3]))
    }

    static func name(_ s: Int) -> String { return String(format: "%03d", s) }

    static func file(_ who: String, _ s: Int, _ ext: String) -> URL {
        return root.appendingPathComponent(who, isDirectory: true).appendingPathComponent(name(s) + "." + ext, isDirectory: false)
    }

    static func remoteURL(_ who: String, _ s: Int, _ ext: String) -> URL? {
        return URL(string: FawzOfflineStore.remote + "/quran/audio/" + who + "/" + name(s) + "." + ext)
    }

     
    static func list() -> [String: Any] {
        let fm = FileManager.default
        var out: [String: Any] = [:]
        for who in (try? fm.contentsOfDirectory(atPath: root.path)) ?? [] where validWho(who) {
            var one: [String: Any] = [:]
            for s in 1...114 {
                let mp3 = file(who, s, "mp3")
                if fm.fileExists(atPath: mp3.path), fm.fileExists(atPath: file(who, s, "json").path) { one[String(s)] = NSNumber(value: FawzOfflineStore.size(of: mp3)) }
            }
            if !one.isEmpty { out[who] = one }
        }
        return out
    }
}

final class FawzAudioDownloader: NSObject, URLSessionDownloadDelegate {
    struct Failure: Error { let code: String; let message: String }
    static let shared = FawzAudioDownloader()

     
    private final class Job {
        let who: String, s: Int
        var pending: Set<String> = ["json", "mp3"]
        var got: Int64 = 0, total: Int64 = 0
        var lastEmit = Date.distantPast
        var progress: [(Int64, Int64) -> Void] = []
        var done: [(Result<Int64, Failure>) -> Void] = []
        var tasks: [URLSessionTask] = []
        init(who: String, s: Int) { self.who = who; self.s = s }
    }
    var backgroundCompletion: (() -> Void)?
    private var jobs: [String: Job] = [:]
    private var badTasks: [Int: String] = [:]

    private lazy var session: URLSession = {
        let c = URLSessionConfiguration.background(withIdentifier: "app.jawna.fawz.audio")
        c.isDiscretionary = false
        c.sessionSendsLaunchEvents = true
        c.allowsCellularAccess = true
        return URLSession(configuration: c, delegate: self, delegateQueue: OperationQueue.main)
    }()

    func wake() { DispatchQueue.main.async { _ = self.session } }

    func start(who: String, s: Int, progress: @escaping (Int64, Int64) -> Void, done: @escaping (Result<Int64, Failure>) -> Void) {
        DispatchQueue.main.async {
            let key = who + "/" + String(s), fm = FileManager.default
            let mp3 = FawzAudioStore.file(who, s, "mp3")
            if fm.fileExists(atPath: mp3.path), fm.fileExists(atPath: FawzAudioStore.file(who, s, "json").path) {
                done(.success(FawzOfflineStore.size(of: mp3))); return
            }
            if let job = self.jobs[key] { job.progress.append(progress); job.done.append(done); return }
            let job = Job(who: who, s: s)
            job.progress = [progress]; job.done = [done]
            self.jobs[key] = job
            self.session.getAllTasks { tasks in
                DispatchQueue.main.async {
                    guard self.jobs[key] === job else { return }  
                    var running = Set<String>()
                    for t in tasks where t.state == .running || t.state == .suspended {
                        if let p = self.parts(t), p.key == key { running.insert(p.ext); job.tasks.append(t) }
                    }
                    for ext in ["json", "mp3"] {
                        if fm.fileExists(atPath: FawzAudioStore.file(who, s, ext).path) { job.pending.remove(ext); continue }
                        if running.contains(ext) { continue }  
                        guard let url = FawzAudioStore.remoteURL(who, s, ext) else { continue }
                        let t = self.session.downloadTask(with: url)
                        t.taskDescription = key + "/" + ext
                        job.tasks.append(t)
                        t.resume()
                    }
                    if job.pending.isEmpty { self.finish(key, nil) }
                }
            }
        }
    }

    func cancel(who: String, s: Int) {
        DispatchQueue.main.async {
            let key = who + "/" + String(s)
            guard let job = self.jobs[key] else { return }
            job.tasks.forEach { $0.cancel() }
            self.finish(key, Failure(code: "CANCELLED", message: "Download cancelled"))
        }
    }

    private func parts(_ task: URLSessionTask) -> (key: String, who: String, s: Int, ext: String)? {
        let bits = (task.taskDescription ?? "").split(separator: "/").map(String.init)
        guard bits.count == 3, FawzAudioStore.validWho(bits[0]), let s = Int(bits[1]), (1...114).contains(s), bits[2] == "mp3" || bits[2] == "json" else { return nil }
        return (bits[0] + "/" + bits[1], bits[0], s, bits[2])
    }

    private func finish(_ key: String, _ failure: Failure?) {
        guard let job = jobs.removeValue(forKey: key) else { return }
        if let f = failure {
            job.tasks.forEach { $0.cancel() }
            job.done.forEach { $0(.failure(f)) }
            return
        }
        let bytes = FawzOfflineStore.size(of: FawzAudioStore.file(job.who, job.s, "mp3"))
        job.done.forEach { $0(.success(bytes)) }
    }

     

    func urlSession(_ session: URLSession, downloadTask: URLSessionDownloadTask, didWriteData bytesWritten: Int64,
                    totalBytesWritten: Int64, totalBytesExpectedToWrite: Int64) {
        guard let p = parts(downloadTask), p.ext == "mp3", let job = jobs[p.key] else { return }
        job.got = totalBytesWritten
        job.total = max(0, totalBytesExpectedToWrite)
        let now = Date()
        guard now.timeIntervalSince(job.lastEmit) >= 0.25 else { return }
        job.lastEmit = now
        job.progress.forEach { $0(job.got, job.total) }
    }

    func urlSession(_ session: URLSession, downloadTask: URLSessionDownloadTask, didFinishDownloadingTo location: URL) {
        guard let p = parts(downloadTask) else { return }
        let status = (downloadTask.response as? HTTPURLResponse)?.statusCode ?? 0
        guard status == 200 else { badTasks[downloadTask.taskIdentifier] = "HTTP_" + String(status); return }
        let expected = downloadTask.countOfBytesExpectedToReceive
        if expected > 0 && FawzOfflineStore.size(of: location) != expected { badTasks[downloadTask.taskIdentifier] = "SHORT"; return }
        let dest = FawzAudioStore.file(p.who, p.s, p.ext), fm = FileManager.default
        do {
            try fm.createDirectory(at: dest.deletingLastPathComponent(), withIntermediateDirectories: true)
            if fm.fileExists(atPath: dest.path) { try fm.removeItem(at: dest) }
            try fm.moveItem(at: location, to: dest)  
        } catch {
            badTasks[downloadTask.taskIdentifier] = "SAVE"
        }
    }

    func urlSession(_ session: URLSession, task: URLSessionTask, didCompleteWithError error: Error?) {
        let bad = badTasks.removeValue(forKey: task.taskIdentifier)
        guard let p = parts(task), let job = jobs[p.key] else { return }
        if let e = error as NSError? {
            if e.domain == NSURLErrorDomain && e.code == NSURLErrorCancelled { return }  
            let offline = e.domain == NSURLErrorDomain && (e.code == NSURLErrorNotConnectedToInternet || e.code == NSURLErrorNetworkConnectionLost)
            finish(p.key, Failure(code: offline ? "OFFLINE" : "NETWORK", message: e.localizedDescription))
            return
        }
        if let bad = bad {
            let code = bad.hasPrefix("HTTP_") ? "HTTP" : bad == "SAVE" ? "STORAGE" : "NETWORK"
            finish(p.key, Failure(code: code, message: "Download failed (" + bad + ")"))
            return
        }
        job.pending.remove(p.ext)
        if job.pending.isEmpty { finish(p.key, nil) }
    }
    func urlSessionDidFinishEvents(forBackgroundURLSession session: URLSession) {
        DispatchQueue.main.async { let done=self.backgroundCompletion;self.backgroundCompletion=nil;done?() }
    }
}

 

@objc(FawzOfflinePlugin)
public class FawzOfflinePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "FawzOfflinePlugin"
    public let jsName = "FawzOffline"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "downloadStatus", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "controlDownload", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "audioEnqueue", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "downloadPack", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cancelPack", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "packStatus", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "deletePack", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "storageUsage", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "audioList", returnType: CAPPluginReturnPromise),      
        CAPPluginMethod(name: "audioDownload", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "audioCancel", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "audioDelete", returnType: CAPPluginReturnPromise)
    ]

    public override func load() {
        FawzDownloads.shared.event = { [weak self] e in
            self?.notifyListeners("downloadProgress", data: e)
            if (e["id"] as? String ?? "").hasPrefix("audio-") == false { self?.notifyListeners("packProgress", data: e) }
        }
        FawzDownloads.shared.wake()
        FawzAudioDownloader.shared.wake()  
    }

     

    @objc func audioList(_ call: CAPPluginCall) {
        io.async { call.resolve(["saved": FawzAudioStore.list()]) }
    }

    @objc func audioDownload(_ call: CAPPluginCall) {
        guard let who = call.getString("who"), FawzAudioStore.validWho(who), let s = call.getInt("s"), (1...114).contains(s) else {
            call.reject("who and s are required", "INVALID_REQUEST"); return
        }
         
        FawzAudioDownloader.shared.start(who: who, s: s, progress: { [weak self] got, total in
            self?.notifyListeners("audioProgress", data: ["who": who, "s": s, "got": NSNumber(value: got), "total": NSNumber(value: total)])
        }, done: { result in
            switch result {
            case .success(let bytes): call.resolve(["bytes": NSNumber(value: bytes)])
            case .failure(let error): call.reject(error.message, error.code)
            }
        })
    }

    @objc func audioCancel(_ call: CAPPluginCall) {
        let who = call.getString("who") ?? "", s = call.getInt("s") ?? 0
        FawzAudioDownloader.shared.cancel(who: who, s: s)
        call.resolve()
    }

    @objc func audioDelete(_ call: CAPPluginCall) {
        guard let who = call.getString("who"), FawzAudioStore.validWho(who) else { call.reject("who is required", "INVALID_REQUEST"); return }
        let list = (call.getArray("list") ?? []).compactMap { ($0 as? NSNumber)?.intValue }.filter { (1...114).contains($0) }
        DispatchQueue.main.async {
            FawzDownloads.shared.control("audio-" + who, action:"cancel")
            self.io.async {
                for s in list {for ext in ["mp3","json"] {try? FileManager.default.removeItem(at:FawzAudioStore.file(who,s,ext))}}
                call.resolve(["deleted":list.count])
            }
        }
    }

     
    private final class Job {
        let id: String
        let paths: [String]
        var next = 0, active = 0, done = 0, failed = 0, streak = 0
        var cancelled = false, offline = false
        var lastEmit = Date.distantPast
        var background: UIBackgroundTaskIdentifier = .invalid
        init(id: String, paths: [String]) { self.id = id; self.paths = paths }
    }
    private var jobs: [String: Job] = [:]
    private static let workers = 4
    private let io = DispatchQueue(label: "app.jawna.fawz.offline", qos: .utility)

    private func paths(_ call: CAPPluginCall) -> [String] {
        let raw = (call.getArray("urls") ?? call.getArray("paths") ?? []).compactMap { $0 as? String }
        var seen = Set<String>()
        return raw.compactMap(FawzOfflineStore.normalize).filter { seen.insert($0).inserted }
    }

    @objc func downloadStatus(_ call: CAPPluginCall) {
        DispatchQueue.main.async { call.resolve(["jobs": FawzDownloads.shared.status()]) }
    }
    @objc func controlDownload(_ call: CAPPluginCall) {
        guard let id = call.getString("id"), let action = call.getString("action"), ["pause", "resume", "cancel"].contains(action) else { call.reject("Invalid download action"); return }
        DispatchQueue.main.async { FawzDownloads.shared.control(id, action: action); call.resolve() }
    }
    @objc func audioEnqueue(_ call: CAPPluginCall) {
        guard let who = call.getString("who"), FawzAudioStore.validWho(who) else { call.reject("Invalid reciter"); return }
        let list = (call.getArray("list") ?? []).compactMap { ($0 as? NSNumber)?.intValue }.filter { (1...114).contains($0) }
        let paths = list.flatMap { n in ["/fawz-audio/\(who)/\(FawzAudioStore.name(n)).json", "/fawz-audio/\(who)/\(FawzAudioStore.name(n)).mp3"] }
        DispatchQueue.main.async {
            let id = "audio-" + who
            FawzDownloads.shared.enqueue(id: id, paths: paths, wifiOnly: call.getBool("wifiOnly") ?? false)
            call.resolve(["queued":true,"id":id])
        }
    }
    @objc func downloadPack(_ call: CAPPluginCall) {
        guard let id = call.getString("id"), !id.isEmpty, id.count < 80 else { call.reject("id is required"); return }
        let list = paths(call)
        DispatchQueue.main.async {
            FawzDownloads.shared.enqueue(id: id, paths: list, wifiOnly: call.getBool("wifiOnly") ?? false)
            call.resolve(["started": true, "total": list.count])
        }
    }
    @objc func cancelPack(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? ""
        DispatchQueue.main.async { FawzDownloads.shared.control(id, action: "cancel"); call.resolve() }
    }

    @objc func packStatus(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? ""
        let list = paths(call)
        io.async {
            var stored = 0
            var bytes: Int64 = 0
            for path in list {
                if let url = FawzOfflineStore.stored(path) { stored += 1; bytes += FawzOfflineStore.size(of: url) }
            }
            DispatchQueue.main.async {
                var out: [String: Any] = ["id": id, "stored": stored, "total": list.count, "bytes": NSNumber(value: bytes), "running": false]
                let durable = FawzDownloads.shared.snapshot(id)
                out["running"] = durable["running"]
                out["state"] = durable["state"]
                if let job = self.jobs[id] {
                    out["running"] = true
                    out["done"] = job.done
                    out["failed"] = job.failed
                }
                call.resolve(out)
            }
        }
    }

    @objc func deletePack(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? ""
        let list = paths(call)
        DispatchQueue.main.async {
            FawzDownloads.shared.control(id, action: "cancel")
            self.jobs[id]?.cancelled = true
            self.io.async {
                var deleted = 0
                for path in list {
                    if let url = FawzOfflineStore.stored(path), (try? FileManager.default.removeItem(at: url)) != nil { deleted += 1 }
                }
                call.resolve(["deleted": deleted])
            }
        }
    }

    @objc func storageUsage(_ call: CAPPluginCall) {
        io.async {
            var bytes: Int64 = 0
            var files = 0
            let keys: [URLResourceKey] = [.isRegularFileKey, .fileSizeKey]
            if let e = FileManager.default.enumerator(at: FawzOfflineStore.root, includingPropertiesForKeys: keys) {
                for case let url as URL in e {
                    guard let v = try? url.resourceValues(forKeys: Set(keys)), v.isRegularFile == true else { continue }
                    bytes += Int64(v.fileSize ?? 0)
                    files += 1
                }
            }
            var free: Int64 = 0
            if let v = try? URL(fileURLWithPath: NSHomeDirectory()).resourceValues(forKeys: [.volumeAvailableCapacityForImportantUsageKey]),
               let cap = v.volumeAvailableCapacityForImportantUsage {
                free = cap
            }
            call.resolve(["bytes": NSNumber(value: bytes), "files": files, "free": NSNumber(value: free)])
        }
    }

     

    private func pump(_ job: Job) {
        while !job.cancelled && job.active < Self.workers && job.next < job.paths.count {
            let path = job.paths[job.next]
            job.next += 1
            if FawzOfflineStore.stored(path) != nil { job.done += 1; continue }
            job.active += 1
            fetchWithRetry(path) { [weak self] ok in
                DispatchQueue.main.async {
                    guard let self = self else { return }
                    job.active -= 1
                    if ok { job.done += 1; job.streak = 0 } else { job.failed += 1; job.streak += 1 }
                     
                    if job.streak >= 12 { job.offline = true; job.cancelled = true }
                    self.pump(job)
                }
            }
        }
        if job.active == 0 && (job.cancelled || job.next >= job.paths.count) {
            finish(job)
        } else {
            emit(job, state: "running", force: false)
        }
    }

    private func fetchWithRetry(_ path: String, completion: @escaping (Bool) -> Void) {
        FawzOfflineStore.fetch(path, timeout: 60) { file in
            if file != nil { completion(true); return }
            FawzOfflineStore.fetch(path, timeout: 60) { again in completion(again != nil) }
        }
    }

    private func finish(_ job: Job) {
        guard jobs[job.id] === job else { return }
        jobs.removeValue(forKey: job.id)
        let state = job.offline ? "error" : job.cancelled ? "cancelled" : job.failed > 0 ? "error" : "done"
        emit(job, state: state, force: true)
        endBackground(job)
    }

    private func endBackground(_ job: Job) {
        guard job.background != .invalid else { return }
        UIApplication.shared.endBackgroundTask(job.background)
        job.background = .invalid
    }

    private func emit(_ job: Job, state: String, force: Bool) {
        let now = Date()
        guard force || now.timeIntervalSince(job.lastEmit) >= 0.25 else { return }
        job.lastEmit = now
        notifyListeners("packProgress", data: [
            "id": job.id, "state": state, "done": job.done, "failed": job.failed,
            "total": job.paths.count, "offline": job.offline
        ])
    }
}

 
 
final class FawzDownloads: NSObject, URLSessionDownloadDelegate {
    static let shared = FawzDownloads()
    static let identifier = "app.jawna.fawz.downloads.v2"
    struct Job: Codable {
        var id: String, paths: [String], state: String
        var completed: [Int] = []
        var wifiOnly = false
        var bytes: Int64 = 0
        var error = ""
    }
    private var jobs: [String: Job] = [:]
    private var live = Set<String>()
    private var bad = [Int: String]()
    private var partial: [String: (Int64, Int64)] = [:]
    private var restored = false
    var completion: (() -> Void)?
    var event: (([String: Any]) -> Void)?
    private static var root: URL { FawzOfflineStore.root.deletingLastPathComponent().appendingPathComponent("FawzDownloads", isDirectory: true) }
    private static var stateFile: URL { root.appendingPathComponent("queue.json") }
    private lazy var session: URLSession = {
        let c = URLSessionConfiguration.background(withIdentifier: Self.identifier)
        c.isDiscretionary = false; c.sessionSendsLaunchEvents = true
        c.httpMaximumConnectionsPerHost = 4; c.timeoutIntervalForResource = 7 * 86400
        return URLSession(configuration: c, delegate: self, delegateQueue: .main)
    }()
    private override init() {
        super.init()
        if let data = try? Data(contentsOf: Self.stateFile), let j = try? JSONDecoder().decode([String: Job].self, from: data) { jobs = j }
    }
    private func persist() {
        try? FileManager.default.createDirectory(at: Self.root, withIntermediateDirectories: true)
        if let data = try? JSONEncoder().encode(jobs) { try? data.write(to: Self.stateFile, options: .atomic) }
    }
    func wake() {
        DispatchQueue.main.async {
            guard !self.restored else { return }
            self.session.getAllTasks { tasks in DispatchQueue.main.async {
                self.live.formUnion(tasks.compactMap { $0.taskDescription })
                self.restored = true; self.pump()
            } }
        }
    }
    func enqueue(id: String, paths: [String], wifiOnly: Bool = false) {
        if var j = jobs[id] {
            for p in paths where !j.paths.contains(p) { j.paths.append(p) }
            let disk=FawzDownloadFiles.revalidate(paths:j.paths,destination:self.destination)
            j.completed=disk.completed;j.bytes=disk.bytes
            j.state = "running"; j.error = ""; j.wifiOnly = wifiOnly; jobs[id] = j
        } else { jobs[id] = Job(id: id, paths: paths, state: "running", wifiOnly: wifiOnly) }
        persist(); wake(); pump(); emit(id)
    }
    private func destination(_ path: String) -> URL? {
        if FawzOfflineStore.isOnDemand(path) { return FawzOfflineStore.file(for: path) }
        if let p = FawzAudioStore.parse(path) { return FawzAudioStore.file(p.who, p.s, p.ext) }
        return nil
    }
    private func remote(_ path: String) -> URL? {
        if let p = FawzAudioStore.parse(path) { return FawzAudioStore.remoteURL(p.who, p.s, p.ext) }
        return FawzOfflineStore.isOnDemand(path) ? URL(string: FawzOfflineStore.remote + path) : nil
    }
    private func resumeFile(_ key: String) -> URL { Self.root.appendingPathComponent(Data(key.utf8).base64EncodedString().replacingOccurrences(of: "/", with: "_") + ".resume") }
    private func pump() {
        guard restored else { return }
        for id in Array(jobs.keys) {
            guard var j = jobs[id], j.state == "running" else { continue }
            for (i, path) in j.paths.enumerated() where !j.completed.contains(i) {
                let key = id + "|" + String(i)
                if live.contains(key) { continue }
                if let dest = destination(path), FileManager.default.fileExists(atPath: dest.path) { j.completed.append(i); continue }
                guard let url = remote(path) else { j.state = "error"; j.error = "Invalid path"; continue }
                let task: URLSessionDownloadTask
                let partial = resumeFile(key)
                if let data = try? Data(contentsOf: partial) { task = session.downloadTask(withResumeData: data); try? FileManager.default.removeItem(at: partial) }
                else {
                    var request = URLRequest(url: url)
                    request.allowsCellularAccess = !j.wifiOnly
                    if #available(iOS 13.0, *) { request.allowsExpensiveNetworkAccess = !j.wifiOnly }
                    task = session.downloadTask(with: request)
                }
                task.taskDescription = key; live.insert(key); task.resume()
            }
            jobs[id] = j
            finishIfReady(id)
        }
        persist()
    }
    func control(_ id: String, action: String) {
        guard var j = jobs[id] else { return }
        j.state = action == "resume" ? "running" : action == "pause" ? "paused" : "cancelled"
        j.error = ""; jobs[id] = j; persist()
        if action == "resume" { pump(); emit(id); return }
        session.getAllTasks { tasks in DispatchQueue.main.async {
            for case let task as URLSessionDownloadTask in tasks where task.taskDescription?.hasPrefix(id + "|") == true {
                guard let key = task.taskDescription else { continue }
                if action == "pause" { task.cancel { data in if let data = data { try? data.write(to: self.resumeFile(key), options: .atomic) } } }
                else { task.cancel(); try? FileManager.default.removeItem(at: self.resumeFile(key)) }
            }
            self.emit(id)
        } }
    }
    func status() -> [[String: Any]] { jobs.keys.sorted().map { snapshot($0) } }
    func snapshot(_ id: String) -> [String: Any] {
        guard let j = jobs[id] else { return ["id":id,"state":"idle","running":false] }
        let fractional = partial.filter { $0.key.hasPrefix(id + "|") }.values.reduce(0.0) { $0 + ($1.1 > 0 ? min(1,Double($1.0)/Double($1.1)) : 0) }
        let percent = j.paths.isEmpty ? 0 : Int(min(100, 100 * (Double(j.completed.count) + fractional) / Double(j.paths.count)))
        return ["percent":percent,"id":id,"state":j.state,"running":j.state == "running","done":j.completed.count,"total":j.paths.count,"got":NSNumber(value:j.bytes),"error":j.error,"wifiOnly":j.wifiOnly]
    }
    private func emit(_ id: String) { event?(snapshot(id)) }
    private func downloadTitle(_ id:String) -> String {
        if id.hasPrefix("audio-") {return "التلاوات المحفوظة · Saved recitations"}
        return ["mushaf":"صفحات المصحف · Mushaf", "hadith":"الأحاديث · Hadith", "mukhtasar":"التفسير المختصر · Tafsir", "tafsir":"التفاسير والترجمات · Tafsir", "tafsir-extra":"التفاسير المطولة · Tafsir", "en":"الترجمة الإنجليزية · English translation", "tajweed":"ألوان التجويد · Tajweed"][id] ?? "ملفاتك المحفوظة · Saved files"
    }
    private func finishIfReady(_ id: String) {
        guard var j = jobs[id], j.state == "running", j.completed.count == j.paths.count else { return }
        j.state = "done"; jobs[id] = j; persist(); emit(id)
        let content = UNMutableNotificationContent()
        content.title = "اكتمل التنزيل · Download complete"; content.body = downloadTitle(id)
        content.sound = UNNotificationSound(named: UNNotificationSoundName("fawz-reminder-note.wav"))
        UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: "fawz-download-" + id, content: content, trigger: nil))
    }
    private func parts(_ task: URLSessionTask) -> (String, Int)? {
        let p = (task.taskDescription ?? "").split(separator: "|").map(String.init)
        guard p.count == 2, let i = Int(p[1]), let j = jobs[p[0]], j.paths.indices.contains(i) else { return nil }
        return (p[0], i)
    }
    func urlSession(_ session: URLSession, downloadTask: URLSessionDownloadTask, didWriteData bytesWritten: Int64, totalBytesWritten: Int64, totalBytesExpectedToWrite: Int64) {
        guard let (id, _) = parts(downloadTask) else { return }
        if let key=downloadTask.taskDescription { partial[key]=(totalBytesWritten,totalBytesExpectedToWrite) }
        var out = snapshot(id); out["fileBytes"] = NSNumber(value: totalBytesWritten); out["fileTotal"] = NSNumber(value: totalBytesExpectedToWrite)
        event?(out)
    }
    func urlSession(_ session: URLSession, downloadTask: URLSessionDownloadTask, didFinishDownloadingTo location: URL) {
        guard let (id, i) = parts(downloadTask), let j = jobs[id], j.state == "running", let dest = destination(j.paths[i]) else { return }
        guard (downloadTask.response as? HTTPURLResponse)?.statusCode == 200 else { bad[downloadTask.taskIdentifier] = "HTTP \((downloadTask.response as? HTTPURLResponse)?.statusCode ?? 0)"; return }
        do {
            let count = FawzOfflineStore.size(of: location)
            if downloadTask.countOfBytesExpectedToReceive > 0 && count != downloadTask.countOfBytesExpectedToReceive { throw URLError(.cannotDecodeContentData) }
            try FileManager.default.createDirectory(at: dest.deletingLastPathComponent(), withIntermediateDirectories: true)
            if FileManager.default.fileExists(atPath: dest.path) { try FileManager.default.removeItem(at: dest) }
            try FileManager.default.moveItem(at: location, to: dest)
            if jobs[id]?.completed.contains(i) != true {jobs[id]?.completed.append(i); jobs[id]?.bytes += count}
            persist()
        } catch { bad[downloadTask.taskIdentifier] = error.localizedDescription }
    }
    func urlSession(_ session: URLSession, task: URLSessionTask, didCompleteWithError error: Error?) {
        if let key = task.taskDescription { live.remove(key); partial.removeValue(forKey:key) }
        guard let (id, _) = parts(task) else { return }
        let problem = bad.removeValue(forKey: task.taskIdentifier)
        if let error = error as NSError?, let data = error.userInfo[NSURLSessionDownloadTaskResumeData] as? Data, let key = task.taskDescription, jobs[id]?.state != "cancelled" { try? data.write(to: resumeFile(key), options: .atomic) }
        if let cancelled = error as NSError?, cancelled.domain == NSURLErrorDomain && cancelled.code == NSURLErrorCancelled {
            persist(); if jobs[id]?.state == "running" { pump() }; emit(id); return
        }
        if jobs[id]?.state == "running", error != nil || problem != nil {
            jobs[id]?.state = "error"; jobs[id]?.error = problem ?? error!.localizedDescription
        }
        persist(); finishIfReady(id); emit(id)
    }
    func urlSessionDidFinishEvents(forBackgroundURLSession session: URLSession) {
        DispatchQueue.main.async { let done = self.completion; self.completion = nil; done?() }
    }
}

 
 
enum FawzDownloadFiles {
    static func revalidate(paths:[String],destination:(String)->URL?) -> (completed:[Int],bytes:Int64) {
        var completed=[Int](),bytes:Int64=0
        for (i,path) in paths.enumerated() {
            guard let url=destination(path),let attrs=try? FileManager.default.attributesOfItem(atPath:url.path),
                  let n=attrs[.size] as? NSNumber,n.int64Value>0 else {continue}
            completed.append(i);bytes+=n.int64Value
        }
        return (completed,bytes)
    }
}
 
