import AVFoundation
import os
import MediaPlayer
import UIKit

@MainActor
final class FawzCarArtwork {
    static let shared = FawzCarArtwork()
    let fallback = UIImage(named: "fawz-car-icon.png")
    private var images: [URL: UIImage] = [:]
    private var loads: [URL: Task<UIImage?, Never>] = [:]

     
    static func bundled(_ name: String) -> UIImage? {
        guard name.range(of: "^[A-Za-z0-9_-]{1,40}\\.(webp|png)$", options: .regularExpression) != nil else { return nil }
        return UIImage(contentsOfFile: FawzRouter.currentBase + "/islam/quran-media/art/" + name)
    }

    func image(for reciter: FawzCarCatalog.Reciter) async -> UIImage? {
        guard let url = reciter.artworkURL else { return nil }
        if let image = images[url] { return image }
        if let own = Self.bundled(url.lastPathComponent) { images[url] = own; return own }
        if let load = loads[url] { return await load.value }

        let load = Task<UIImage?, Never> {
            guard let (data, response) = try? await URLSession.shared.data(from: url),
                  (response as? HTTPURLResponse)?.statusCode == 200 else { return nil }
            return UIImage(data: data)
        }
        loads[url] = load
        let image = await load.value
        images[url] = image
        loads[url] = nil
        return image
    }
}

 
@MainActor
enum FawzReaderTimings {
    private static var cache: [String: [[Double]]] = [:]

    static func load(_ who: String, _ surah: Int) async -> [[Double]]? {
        let key = "\(who)/\(surah)"
        if let hit = cache[key] { return hit }
        var data = try? Data(contentsOf: FawzAudioStore.file(who, surah, "json"))
        if data == nil, let url = FawzAudioStore.remoteURL(who, surah, "json") {
            let request = URLRequest(url: url, cachePolicy: .returnCacheDataElseLoad, timeoutInterval: 15)
            if let (body, response) = try? await URLSession.shared.data(for: request),
               (response as? HTTPURLResponse)?.statusCode == 200 { data = body }
        }
        guard let data, let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              let times = json["timings"] as? [[Double]], times.allSatisfy({ $0.count >= 2 }) else { return nil }
        if cache.count > 12 { cache.removeAll() }
        cache[key] = times
        return times
    }
}

 
 
 
@MainActor
final class FawzCarPlayback: NSObject {
    struct Resume: Codable {
        let reciterID: Int
        let surah: Int
        let position: Double
    }

    enum Adhkar: CaseIterable {
        case travel, morning, evening

        var title: String {
            switch self {
            case .travel: return FawzCarCatalog.label("دعاء السفر", "Travel Dua")
            case .morning: return FawzCarCatalog.label("أذكار الصباح", "Morning Adhkar")
            case .evening: return FawzCarCatalog.label("أذكار المساء", "Evening Adhkar")
            }
        }

        var tracks: [Track] {
            if self == .travel {
                guard let url = Bundle.main.url(forResource: "fawz_travel_dua", withExtension: "mp3") else { return [] }
                return [Track(url: url, title: title)]
            }
            let files = self == .morning ? FawzCarCatalog.morning : FawzCarCatalog.evening
            return files.enumerated().compactMap { index, file in
                URL(string: "https://your-server.example/islam/adhkar/audio/\(file).mp3?v=1").map {
                    Track(url: $0, title: title, artist: "\(index + 1) / \(files.count)")
                }
            }
        }
    }

    struct Track {
        let url: URL
        let title: String
        var artist: String? = nil
        var reciter: FawzCarCatalog.Reciter? = nil
        var surah: Int? = nil
        var who: String? = nil
    }

     
    struct Labels: Codable {
        var titles: [String]
        var ayah: String
        var artist: String
        var album: String
        var picture: String
    }

    private struct LastReader: Codable {
        let who: String, surah: Int, position: Double, speed: Float, at: Date
    }

    static let shared = FawzCarPlayback()
    static let stateChanged = Notification.Name("FawzReaderStateChanged")
    private static let lastReaderKey = "fawz.reader.last.v1"
    private static let labelsKey = "fawz.reader.labels.v1"
    static let resumeTrackChanged = Notification.Name("FawzCarResumeTrackChanged")
    private static let resumeKey = "fawz.carplay.resume.v1"
    private let player = AVQueuePlayer()
    private let session = AVAudioSession.sharedInstance()
    private let nowPlaying = MPNowPlayingInfoCenter.default()
    private var queue: [Track] = []
    private var index = 0
    private var positionToRestore: Double?
    private var restoringPosition = false
    private var didPlayCurrentTrack = false
    private var ownsPlayback = false
    private var wantsPlayback = false
    private var waitingForWeb = false
    private var interrupted = false
    private var resumeAfterInterruption = false
    private var alarmRings = false
    private var resumeAfterAlarm = false
     
    var endSilentAlarm: (() -> Void)?
    private var request = 0
    private var artwork: UIImage?
    private var statusObservation: NSKeyValueObservation?
    private var rateObservation: NSKeyValueObservation?
    private var saveObserver: Any?
    private var commands: [(command: MPRemoteCommand, token: Any, wasEnabled: Bool)] = []
    private var track: Track? { queue.indices.contains(index) ? queue[index] : nil }
     
    private var readerMode = false
    private var labels: Labels?
    private var speed: Float = 1
    private var timings: [[Double]]?
    private var loop: (from: Double, to: Double)?       
    private var loopFollows = false                     
    private var prepared: (item: AVPlayerItem, index: Int)?
    private var seekTarget: Double?
    private var lastPosition = 0.0
    private var failed = false
    private var stale = false                           
    private var seeks = 0
    private var ended = false
    private var retried = false
    private var itemObservation: NSKeyValueObservation?
    private var ayahObserver: Any?
    private var loopObserver: Any?
    private var sleepAt: Date?
    private var sleepWork: DispatchWorkItem?
    private var releaseWork: DispatchWorkItem?
    private var gapTask = UIBackgroundTaskIdentifier.invalid
    private var position: Double {
        let now = positionToRestore ?? seekTarget ?? (player.currentItem == nil || failed || stale ? lastPosition : player.currentTime().seconds)
        return now.isFinite ? max(0, now) : 0
    }

    var saved: Resume? {
        guard let data = UserDefaults.standard.data(forKey: Self.resumeKey),
              let resume = try? JSONDecoder().decode(Resume.self, from: data),
              FawzCarCatalog.reciter(resume.reciterID) != nil,
              (1...FawzCarCatalog.surahCount).contains(resume.surah),
              resume.position.isFinite, resume.position >= 0 else { return nil }
        return resume
    }

    private override init() {
        super.init()
        let notifications = NotificationCenter.default
        notifications.addObserver(self, selector: #selector(didFinish(_:)),
                                  name: .AVPlayerItemDidPlayToEndTime, object: nil)
        notifications.addObserver(self, selector: #selector(failedToFinish(_:)),
                                  name: .AVPlayerItemFailedToPlayToEndTime, object: nil)
        notifications.addObserver(self, selector: #selector(interruption(_:)),
                                  name: AVAudioSession.interruptionNotification, object: session)
        notifications.addObserver(self, selector: #selector(routeChanged(_:)),
                                  name: AVAudioSession.routeChangeNotification, object: session)
        player.actionAtItemEnd = .pause
        itemObservation = player.observe(\.currentItem, options: [.new]) { [weak self] _, _ in
            Task { @MainActor in self?.advanced() }
        }
        rateObservation = player.observe(\.timeControlStatus, options: [.new]) { [weak self] _, _ in
            Task { @MainActor in
                guard let self else { return }
                Self.log("status \(self.player.timeControlStatus.rawValue) want=\(self.wantsPlayback)")
                if self.player.timeControlStatus == .playing {
                    self.didPlayCurrentTrack = true
                    self.failed = false
                    self.endGap()
                    self.save()
                    self.prepareNext()
                     
                     
                     
                    Task { @MainActor [weak self] in
                        for wait: UInt64 in [600_000_000, 900_000_000] {
                            try? await Task.sleep(nanoseconds: wait)
                            self?.updateNowPlaying()
                        }
                    }
                }
                self.updateNowPlaying()
            }
        }
        saveObserver = player.addPeriodicTimeObserver(
            forInterval: CMTime(seconds: 5, preferredTimescale: 600), queue: .main
        ) { [weak self] _ in
            Task { @MainActor in
                guard let self else { return }
                if self.player.timeControlStatus == .playing { self.lastPosition = self.position; self.retried = false }
                self.checkSleep()
                self.save()
                self.prepareNext()
                self.updateNowPlaying(tick: true)
            }
        }
    }

    func playSurah(_ number: Int, reciter: FawzCarCatalog.Reciter, position: Double = 0) {
        let queue: [Track] = (1...FawzCarCatalog.surahCount).compactMap { surah in
            let id = String(reciter.id)
            guard let url = FawzAudioStore.remoteURL(id, surah, "mp3") else { return nil }
            return Track(url: url, title: FawzCarCatalog.surahName(surah),
                         artist: reciter.name, reciter: reciter, surah: surah, who: id)
        }
        leaveReader()
        start(queue, at: number - 1, position: position)
    }

    func playAdhkar(_ group: Adhkar) { leaveReader(); start(group.tracks, at: 0, position: 0) }

    private func leaveReader() {
        readerMode = false; labels = nil; speed = 1; loopFollows = false
        setSleep(nil)
        UserDefaults.standard.removeObject(forKey: Self.lastReaderKey)
    }

     

     
    var readerState: [String: Any] {
        guard let track, let who = track.who, let surah = track.surah else {
            return ["id": "", "position": 0, "duration": 0, "active": false, "playing": false,
                    "ready": false, "ended": false, "error": false, "rate": 1]
        }
        let duration = player.currentItem?.duration.seconds ?? 0
        return ["id": "reader:\(who):\(surah)", "position": Int((position * 1000).rounded()),
                "duration": duration.isFinite && duration > 0 ? Int((duration * 1000).rounded()) : 0,
                "active": wantsPlayback, "playing": player.timeControlStatus == .playing,
                "ready": player.currentItem?.status == .readyToPlay && !(wantsPlayback && player.timeControlStatus != .playing),
                "ended": ended, "error": failed, "rate": Double(speed)]
    }
    var readerID: String { readerState["id"] as? String ?? "" }

    func startReader(who: String, surah: Int, position: Double, speed: Float, labels: Labels?) {
        let reciter = Int(who).flatMap { FawzCarCatalog.reciter($0) }
        let tracks: [Track] = (1...FawzCarCatalog.surahCount).compactMap { s in
            guard let url = FawzAudioStore.remoteURL(who, s, "mp3") else { return nil }
            return Track(url: url, title: FawzCarCatalog.surahName(s), artist: reciter?.name, reciter: reciter, surah: s, who: who)
        }
        guard tracks.count == FawzCarCatalog.surahCount else { return }
        readerMode = true
        loopFollows = false
        self.labels = labels
        rememberLabels()
        self.speed = speed
        start(tracks, at: surah - 1, position: position)
    }

    func readerPlay() { play() }
    func readerPause() { pause() }
    func readerSeek(_ seconds: Double) { seek(to: seconds) }

    func setSpeed(_ value: Float) {
        speed = value
        player.defaultRate = value
        if player.timeControlStatus != .paused { player.rate = value }
        updateNowPlaying()
    }

    func setLabels(_ value: Labels) {
        guard track?.who != nil else { return }
        labels = value
        if readerMode { rememberLabels() }
        loadPicture()
        updateNowPlaying()
    }

     
    func setLoop(from: Double, to: Double) {
        guard from >= 0, to > from else { loopFollows = false; clearLoop(); prepareNext(); return }
        let now = position * 1000
        if loop != nil, now < from - 400 || now > to + 400 { return }
        startLoop(from / 1000, to / 1000)
    }

     
    func setSleep(_ date: Date?) {
        sleepWork?.cancel(); sleepWork = nil
        sleepAt = date
        guard let date, date > Date() else { return }
        let work = DispatchWorkItem { [weak self] in Task { @MainActor in self?.checkSleep() } }
        sleepWork = work
        DispatchQueue.main.asyncAfter(wallDeadline: .now() + date.timeIntervalSinceNow + 0.05, execute: work)
    }

    private func checkSleep() {
        guard let at = sleepAt, at <= Date() else { return }
        setSleep(nil)
        if wantsPlayback { pause() }
    }

    func stopReader() {
        save()
        request += 1
        wantsPlayback = false; waitingForWeb = false; resumeAfterInterruption = false; resumeAfterAlarm = false
        player.pause()
        resetTrack()
        player.removeAllItems()
        statusObservation = nil
        queue = []; index = 0; labels = nil; readerMode = false; ended = false; failed = false; stale = false; lastPosition = 0
        UserDefaults.standard.removeObject(forKey: Self.lastReaderKey)
        releaseControls()
        endGap()
         
        let work = DispatchWorkItem { [weak self] in
            Task { @MainActor in
                guard let self, !self.ownsPlayback, !FawzCarWebAudio.shared.mayPlay else { return }
                try? self.session.setActive(false, options: .notifyOthersOnDeactivation)
            }
        }
        releaseWork?.cancel(); releaseWork = work
        DispatchQueue.main.asyncAfter(deadline: .now() + 8, execute: work)
        changed()
    }

     
     
    func restoreAfterRelaunch() {
        guard queue.isEmpty, let data = UserDefaults.standard.data(forKey: Self.lastReaderKey),
              let last = try? JSONDecoder().decode(LastReader.self, from: data),
              Date().timeIntervalSince(last.at) < 24 * 3600, (1...114).contains(last.surah), FawzAudioStore.validWho(last.who) else { return }
        let reciter = Int(last.who).flatMap { FawzCarCatalog.reciter($0) }
        queue = (1...FawzCarCatalog.surahCount).compactMap { s in
            FawzAudioStore.remoteURL(last.who, s, "mp3").map {
                Track(url: $0, title: FawzCarCatalog.surahName(s), artist: reciter?.name, reciter: reciter, surah: s, who: last.who)
            }
        }
        readerMode = true
        speed = last.speed
        labels = UserDefaults.standard.data(forKey: Self.labelsKey).flatMap { try? JSONDecoder().decode(Labels.self, from: $0) }
        ownsPlayback = true
        load(at: last.surah - 1, position: last.position)
        installCommands()
        updateNowPlaying()
        Self.log("restored after relaunch \(readerID)")
    }

    private func rememberLabels() {
        UserDefaults.standard.set(labels.flatMap { try? JSONEncoder().encode($0) }, forKey: Self.labelsKey)
    }

    private func rememberReader() {
        guard readerMode, ownsPlayback, let track, let who = track.who, let surah = track.surah else { return }
        let last = LastReader(who: who, surah: surah, position: position, speed: speed, at: Date())
        if let data = try? JSONEncoder().encode(last) { UserDefaults.standard.set(data, forKey: Self.lastReaderKey) }
    }

    func webTookPlayback() {
        guard ownsPlayback else { return }
        pause(deactivate: false)
        releaseControls()
        changed()
    }

     
    func microphoneStarts() {
        resumeAfterAlarm = false
        guard ownsPlayback, wantsPlayback || resumeAfterInterruption else { return }
        Self.log("paused for the microphone")
        pause(deactivate: false)
    }

     
    func alarmStarts() {
        guard !alarmRings else { return }
        let resume = ownsPlayback && (wantsPlayback || resumeAfterInterruption)
        if resume { pause(deactivate: false) }
        alarmRings = true
        resumeAfterAlarm = resume
        Self.log("alarm starts, resume after=\(resume)")
    }

     
    func alarmEnded() {
        guard alarmRings else { return }
        alarmRings = false
        Self.log("alarm ended, resume=\(resumeAfterAlarm)")
        guard resumeAfterAlarm else { return }
        resumeAfterAlarm = false
        if ownsPlayback { play() }
    }

    private func releaseControls() {
        guard ownsPlayback else { return }
        ownsPlayback = false
        nowPlaying.nowPlayingInfo = nil
        for entry in commands {
            entry.command.removeTarget(entry.token)
            entry.command.isEnabled = entry.wasEnabled
        }
        commands.removeAll()
    }

    func save(position: Double? = nil) {
        rememberReader()
        guard didPlayCurrentTrack, let track, let reciter = track.reciter, let surah = track.surah else { return }
        let seconds = position ?? self.position
        guard seconds.isFinite, seconds >= 0,
              let data = try? JSONEncoder().encode(Resume(reciterID: reciter.id, surah: surah, position: seconds)) else { return }
        let previous = saved
        UserDefaults.standard.set(data, forKey: Self.resumeKey)
        if previous?.surah != surah || previous?.reciterID != reciter.id {
            NotificationCenter.default.post(name: Self.resumeTrackChanged, object: self)
        }
    }

    private func start(_ tracks: [Track], at index: Int, position: Double) {
        guard tracks.indices.contains(index) else { return }
        save()
        queue = tracks
        load(at: index, position: position)
        play()
    }

    private func load(at index: Int, position: Double = 0) {
        player.pause()
        resetTrack()
        self.index = index
        guard let track else { return }
        positionToRestore = position > 0 ? position : nil
        lastPosition = max(0, position)
        failed = false
        stale = false
        ended = false
        let item = makeItem(track)
        player.removeAllItems()
        player.insert(item, after: nil)
        attach(item)
    }

    private func makeItem(_ track: Track) -> AVPlayerItem {
        var url = track.url
        if let who = track.who, let surah = track.surah {
            let download = FawzAudioStore.file(who, surah, "mp3")
            if FileManager.default.fileExists(atPath: download.path) { url = download }
        }
        let item = AVPlayerItem(url: url)
        item.audioTimePitchAlgorithm = .timeDomain
        return item
    }

    private func resetTrack() {
        dropPrepared()
        clearLoop()
        if let old = ayahObserver { player.removeTimeObserver(old); ayahObserver = nil }
        timings = nil
        positionToRestore = nil
        restoringPosition = false
        seekTarget = nil
        didPlayCurrentTrack = false
    }

    private func attach(_ item: AVPlayerItem) {
        loadPicture()
        statusObservation = item.observe(\.status, options: [.initial, .new]) { [weak self] item, _ in
            Task { @MainActor in self?.itemChanged(item) }
        }
        if readerMode, let track, let who = track.who, let surah = track.surah {
            Task { [weak self, weak item] in
                let times = await FawzReaderTimings.load(who, surah)
                guard let self, let item, self.player.currentItem === item, let times, !times.isEmpty else { return }
                self.timings = times
                self.watchAyahs(times)
                if self.loopFollows, self.loop == nil { self.loopAyah(at: self.position) }
                self.updateNowPlaying()
            }
        }
        updateNowPlaying()
    }

    private func loadPicture() {
        artwork = FawzCarArtwork.shared.fallback
        if let name = labels?.picture, let own = FawzCarArtwork.bundled(name) { artwork = own; return }
        guard let reciter = track?.reciter else { return }
        let item = player.currentItem
        Task { [weak self, weak item] in
            guard let image = await FawzCarArtwork.shared.image(for: reciter),
                  let self, let item, self.player.currentItem === item else { return }
            self.artwork = image
            self.updateNowPlaying()
        }
    }

     

     
    private func ayah(at seconds: Double) -> Int? {
        guard let timings, !timings.isEmpty else { return nil }
        return max(1, (timings.lastIndex { $0[0] <= seconds * 1000 + 30 } ?? 0) + 1)
    }

     
    private func startOf(_ ayah: Int, in times: [[Double]]) -> Double { ayah <= 1 ? 0 : times[ayah - 1][0] / 1000 }

    private func watchAyahs(_ times: [[Double]]) {
        let starts = times.dropFirst().map { NSValue(time: CMTime(value: Int64($0[0]) + 20, timescale: 1000)) }
        guard !starts.isEmpty else { return }
        ayahObserver = player.addBoundaryTimeObserver(forTimes: starts, queue: .main) { [weak self] in
            Task { @MainActor in self?.updateNowPlaying() }
        }
    }

    private func stepAyah(_ offset: Int) {
        guard readerMode, let track, let who = track.who, let surah = track.surah else { move(offset); return }
        guard let timings, let now = ayah(at: position) else { move(offset); play(); return }
        let target = now + offset
        loopFollows = loopFollows || loop != nil
        if target > timings.count {
            guard queue.indices.contains(index + 1) else { return }
            move(1); play()
        } else if target >= 1 {
            seek(to: startOf(target, in: timings)); play()
        } else if index > 0 {
            request += 1
            let currentRequest = request
            holdGap()
            Task {
                let times = await FawzReaderTimings.load(who, surah - 1) ?? []
                guard request == currentRequest, index == surah - 1 else { return }
                save()
                load(at: index - 1, position: times.isEmpty ? 0 : startOf(times.count, in: times))
                play()
            }
        }
    }

    private func loopAyah(at seconds: Double) {
        guard let timings, let n = ayah(at: seconds) else { return }
        startLoop(timings[n - 1][0] / 1000, timings[n - 1][1] / 1000)
    }

    private func startLoop(_ from: Double, _ to: Double) {
        clearLoop()
        dropPrepared()
        loop = (from, to)
        let end = CMTime(seconds: max(from + 0.05, to - 0.075), preferredTimescale: 1000)
        loopObserver = player.addBoundaryTimeObserver(forTimes: [NSValue(time: end)], queue: .main) { [weak self] in
            Task { @MainActor in
                guard let self, let loop = self.loop, self.wantsPlayback, self.position >= loop.to - 0.2 else { return }
                self.seek(to: loop.from)
            }
        }
    }

    private func clearLoop() {
        if let old = loopObserver { player.removeTimeObserver(old); loopObserver = nil }
        loop = nil
    }

     

     
    private func prepareNext() {
        guard prepared == nil, loop == nil, !loopFollows, wantsPlayback, player.timeControlStatus == .playing,
              queue.indices.contains(index + 1), let item = player.currentItem else { return }
        let left = item.duration.seconds - position
        guard left.isFinite, left < 25 * Double(max(1, speed)) else { return }
        let next = makeItem(queue[index + 1])
        guard player.canInsert(next, after: item) else { return }
        player.insert(next, after: item)
        player.actionAtItemEnd = .advance
        prepared = (next, index + 1)
        if readerMode, let who = queue[index + 1].who, let surah = queue[index + 1].surah {
            Task { _ = await FawzReaderTimings.load(who, surah) }
        }
    }

    private func dropPrepared() {
        player.actionAtItemEnd = .pause
        guard let old = prepared else { return }
        prepared = nil
        if player.currentItem !== old.item { player.remove(old.item) }
    }

    private func advanced() {
        guard let next = prepared, player.currentItem === next.item else { return }
        prepared = nil
        player.actionAtItemEnd = .pause
        resetTrack()
        index = next.index
        lastPosition = 0
        didPlayCurrentTrack = player.timeControlStatus == .playing
        attach(next.item)
        save()
        prepareNext()
    }

     
    private func holdGap() {
        guard gapTask == .invalid else { return }
        gapTask = UIApplication.shared.beginBackgroundTask(withName: "fawz-quran-gap") { [weak self] in
            MainActor.assumeIsolated { self?.endGap() }
        }
    }

    private func endGap() {
        guard gapTask != .invalid else { return }
        UIApplication.shared.endBackgroundTask(gapTask)
        gapTask = .invalid
    }

    private func itemChanged(_ item: AVPlayerItem) {
        guard player.currentItem === item else { return }
        if item.status == .failed {
            itemFailed()
        } else if item.status == .readyToPlay {
            if let position = positionToRestore {
                positionToRestore = nil
                restoringPosition = true
                seek(to: position) { [weak self] in
                    self?.restoringPosition = false
                    self?.beginIfReady()
                }
            } else {
                beginIfReady()
            }
        }
        updateNowPlaying()
    }

     
    private func itemFailed() {
        let at = positionToRestore ?? lastPosition
        Self.log("item failed want=\(wantsPlayback) retried=\(retried) \(player.currentItem?.error?.localizedDescription ?? "")")
        if wantsPlayback, !retried {
            retried = true
            holdGap()
            load(at: index, position: at)
            play()
            return
        }
        lastPosition = at
        guard wantsPlayback else { stale = true; updateNowPlaying(); return }    
        failed = true
        pause(position: at)
        endGap()
    }

    private static let logger = Logger(subsystem: "app.jawna.fawz", category: "player")
    static func log(_ text: String) { logger.notice("FAWZCAR \(text, privacy: .public)") }    

    private func play() {
        Self.log("play() track=\(track?.title ?? "nil")")
        guard track != nil else { return }
        if failed || stale || player.currentItem == nil || player.currentItem?.status == .failed {
            retried = false
            load(at: index, position: positionToRestore ?? lastPosition)
        }
        ended = false
        releaseWork?.cancel(); releaseWork = nil
        if !ownsPlayback {
            ownsPlayback = true
            installCommands()
        }
        if alarmRings {    
            resumeAfterAlarm = true
            updateNowPlaying()
            endSilentAlarm?()    
            return
        }
        if interrupted {
             
            do { try activateSession(); interrupted = false } catch {
                resumeAfterInterruption = true
                updateNowPlaying()
                return
            }
        }
        wantsPlayback = true
        holdGap()
        request += 1
        let currentRequest = request
         
        if FawzCarWebAudio.shared.mayPlay {
            waitingForWeb = true
            Task {
                await FawzCarWebAudio.shared.pauseWebMedia()
                guard request == currentRequest else { return }
                waitingForWeb = false
                beginIfReady()
            }
        } else {
            waitingForWeb = false
            beginIfReady()
        }
        updateNowPlaying()
    }

    private func activateSession() throws {
        try session.setCategory(.playback, mode: .spokenAudio, options: [])
        try session.setActive(true)
    }

    private func beginIfReady() {
        guard ownsPlayback, wantsPlayback, !waitingForWeb, !restoringPosition,
              positionToRestore == nil, player.currentItem?.status == .readyToPlay else { return }
        do {
            try activateSession()
            player.defaultRate = speed
            player.play()
        } catch {
            Self.log("session refused: \(error.localizedDescription)")
            pause(deactivate: false)
        }
    }

    private func pause(deactivate: Bool = true, position: Double? = nil) {
        request += 1
        wantsPlayback = false
        waitingForWeb = false
        resumeAfterInterruption = false
        resumeAfterAlarm = false
        lastPosition = position ?? self.position
        player.pause()
        endGap()
        save(position: position)
         
        if deactivate, !readerMode { try? session.setActive(false, options: .notifyOthersOnDeactivation) }
        updateNowPlaying()
    }

    private func move(_ offset: Int) {
        let next = index + offset
        guard queue.indices.contains(next) else { return }
        save()
        if wantsPlayback { holdGap() }
        load(at: next)
    }

    private func seek(to seconds: Double, completion: (() -> Void)? = nil) {
        guard let item = player.currentItem, seconds.isFinite else { completion?(); return }
        ended = false
        if completion == nil, item.status != .readyToPlay || restoringPosition {
            positionToRestore = max(0, seconds)    
            if restoringPosition { restoringPosition = false; itemChanged(item) }
            updateNowPlaying()
            return
        }
        if let loop, seconds < loop.from - 0.05 || seconds > loop.to {    
            clearLoop()
            loopAyah(at: seconds)
        }
        let duration = item.duration.seconds
        let end = duration.isFinite && duration > 0 ? max(0, duration - 0.1) : seconds
        let time = CMTime(seconds: max(0, min(seconds, end)), preferredTimescale: 600)
        seeks += 1
        let mine = seeks
        seekTarget = time.seconds
        lastPosition = time.seconds
        player.seek(to: time, toleranceBefore: .zero, toleranceAfter: .zero) { [weak self] finished in
            Task { @MainActor in
                guard let self, self.player.currentItem === item else { return }
                if mine == self.seeks { self.seekTarget = nil }
                if finished {
                    self.save()
                    self.updateNowPlaying()
                }
                completion?()
            }
        }
    }

    @objc private nonisolated func didFinish(_ notification: Notification) {
        let item = notification.object as? AVPlayerItem
        Task { @MainActor in
            guard let item, item === player.currentItem, ownsPlayback, wantsPlayback, prepared == nil else { return }
            if let loop {
                seek(to: loop.from)
                player.play()
            } else if queue.indices.contains(index + 1) {
                move(1)
            } else {
                pause(position: 0)
                seek(to: 0)
                ended = true
                updateNowPlaying()
            }
        }
    }

    @objc private nonisolated func failedToFinish(_ notification: Notification) {
        let item = notification.object as? AVPlayerItem
        Task { @MainActor in
            guard let item, item === player.currentItem, ownsPlayback else { return }
            itemFailed()
        }
    }

    @objc private nonisolated func interruption(_ notification: Notification) {
        guard let raw = notification.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
              let type = AVAudioSession.InterruptionType(rawValue: raw) else { return }
        let options = notification.userInfo?[AVAudioSessionInterruptionOptionKey] as? UInt ?? 0
        let reason = notification.userInfo?[AVAudioSessionInterruptionReasonKey] as? UInt
        guard reason != AVAudioSession.InterruptionReason.appWasSuspended.rawValue else { return }
        let unplugged = reason == 4    
        Task { @MainActor in
            switch type {
            case .began:
                if ownsPlayback, !interrupted {
                    let shouldResume = wantsPlayback
                    pause(deactivate: false)
                    resumeAfterInterruption = shouldResume && !unplugged
                }
                if !unplugged { interrupted = true }
            case .ended:
                interrupted = false
                if ownsPlayback, resumeAfterInterruption,
                   AVAudioSession.InterruptionOptions(rawValue: options).contains(.shouldResume) {
                    play()
                }
                resumeAfterInterruption = false
            @unknown default: break
            }
        }
    }

    @objc private nonisolated func routeChanged(_ notification: Notification) {
        guard let raw = notification.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt,
              AVAudioSession.RouteChangeReason(rawValue: raw) == .oldDeviceUnavailable else { return }
        Task { @MainActor in
            if ownsPlayback, wantsPlayback || resumeAfterInterruption { pause(deactivate: !interrupted) }
        }
    }

    private func changed() { NotificationCenter.default.post(name: Self.stateChanged, object: self) }

    private func title(for track: Track) -> String {
        guard let labels, let surah = track.surah, labels.titles.indices.contains(surah - 1) else { return track.title }
        let name = labels.titles[surah - 1]
        guard let n = ayah(at: position) else { return name }
        return "\(name) · \(labels.ayah) \(n)"
    }

     
    private nonisolated static func mediaArtwork(_ image: UIImage) -> MPMediaItemArtwork {
        MPMediaItemArtwork(boundsSize: image.size) { _ in image }
    }

    private func updateNowPlaying(tick: Bool = false) {
        if !tick { changed() }
        guard ownsPlayback, let track else { return }
        let playing = player.timeControlStatus == .playing
        let elapsed = position
        let duration = player.currentItem?.duration.seconds ?? 0
        let title = title(for: track)
        Self.log("nowPlaying rate=\(playing ? player.rate : 0) t=\(elapsed) title=\(title) art=\(artwork == nil ? "none" : "\(Int(artwork!.size.width))")")
        var info: [String: Any] = [
            MPMediaItemPropertyTitle: title,
            MPNowPlayingInfoPropertyElapsedPlaybackTime: elapsed,
            MPNowPlayingInfoPropertyPlaybackRate: playing ? player.rate : 0,
            MPNowPlayingInfoPropertyDefaultPlaybackRate: speed,
            MPNowPlayingInfoPropertyMediaType: MPNowPlayingInfoMediaType.audio.rawValue,
        ]
        if !readerMode {
            info[MPNowPlayingInfoPropertyPlaybackQueueIndex] = index
            info[MPNowPlayingInfoPropertyPlaybackQueueCount] = queue.count
        }
        info[MPMediaItemPropertyArtist] = labels.map(\.artist) ?? track.artist
        if let album = labels?.album, !album.isEmpty { info[MPMediaItemPropertyAlbumTitle] = album }
        if duration.isFinite, duration > 0 { info[MPMediaItemPropertyPlaybackDuration] = duration }
        if let artwork { info[MPMediaItemPropertyArtwork] = Self.mediaArtwork(artwork) }
        nowPlaying.nowPlayingInfo = info
         
         
         
        nowPlaying.playbackState = player.timeControlStatus == .paused ? .paused : .playing
        let controls = MPRemoteCommandCenter.shared()
        let ayahNow = readerMode ? ayah(at: elapsed) : nil
        controls.nextTrackCommand.isEnabled = queue.indices.contains(index + 1) || (ayahNow.map { $0 < timings?.count ?? 0 } ?? false)
        controls.previousTrackCommand.isEnabled = index > 0 || (ayahNow ?? 1) > 1
        controls.changePlaybackPositionCommand.isEnabled = duration.isFinite && duration > 0 && !restoringPosition
    }

    private func installCommands() {
        let controls = MPRemoteCommandCenter.shared()
        register(controls.playCommand) { service, _ in service.play() }
        register(controls.pauseCommand) { service, _ in service.pause() }
        register(controls.togglePlayPauseCommand) { service, _ in
            if service.wantsPlayback { service.pause() } else { service.play() }
        }
        register(controls.nextTrackCommand) { service, _ in service.stepAyah(1) }
        register(controls.previousTrackCommand) { service, _ in service.stepAyah(-1) }
        let command = controls.changePlaybackPositionCommand
        let wasEnabled = command.isEnabled
        let token = command.addTarget { [weak self] event in
            guard let seconds = (event as? MPChangePlaybackPositionCommandEvent)?.positionTime else { return .commandFailed }
            Self.onMain { if let self, self.ownsPlayback { self.seek(to: seconds) } }
            return .success
        }
        commands.append((command, token, wasEnabled))
    }

     
    private nonisolated static func onMain(_ work: @escaping @MainActor () -> Void) {
        if Thread.isMainThread { MainActor.assumeIsolated { work() } } else { Task { @MainActor in work() } }
    }

    private func register(_ command: MPRemoteCommand, action: @escaping @MainActor (FawzCarPlayback, MPRemoteCommandEvent) -> Void) {
        let wasEnabled = command.isEnabled
        let token = command.addTarget { [weak self] event in
            Self.onMain { if let self, self.ownsPlayback { action(self, event) } }
            return .success
        }
        command.isEnabled = true
        commands.append((command, token, wasEnabled))
    }
}
