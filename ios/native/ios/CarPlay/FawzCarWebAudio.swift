import WebKit

@MainActor
final class FawzCarWebAudio: NSObject, WKScriptMessageHandlerWithReply {
    static let shared = FawzCarWebAudio()
    private static let messageName = "fawzCarWebAudio"
    private let pages = NSHashTable<WKWebView>.weakObjects()
     
    private(set) var mayPlay = false
    private var quiet = 0
    private(set) var held = false

    func install(on page: WKWebView) {
        pages.add(page)
        let messages = page.configuration.userContentController
        messages.addScriptMessageHandler(self, contentWorld: .page, name: Self.messageName)
        messages.addUserScript(WKUserScript(source: Self.script, injectionTime: .atDocumentStart, forMainFrameOnly: false))
    }

    func pauseWebMedia() async {
        mayPlay = false    
        for page in pages.allObjects {
            page.evaluateJavaScript("window.dispatchEvent(new Event('fawzCarPlayPause'))", completionHandler: nil)
        }
        quiet = 0
        let open = pages.allObjects
        for page in open { page.pauseAllMediaPlayback { [weak self] in self?.quiet += 1 } }
         
        for _ in 0..<16 where quiet < open.count { try? await Task.sleep(nanoseconds: 25_000_000) }
    }

     
    func holdForAdhan(_ on: Bool) {
        if on { guard mayPlay, !held else { return } } else { guard held else { return } }
        held = on
        for page in pages.allObjects { page.setAllMediaPlaybackSuspended(on, completionHandler: nil) }
    }

    nonisolated func userContentController(_ userContentController: WKUserContentController,
                                          didReceive message: WKScriptMessage,
                                          replyHandler: @escaping (Any?, String?) -> Void) {
         
        guard message.frameInfo.securityOrigin.protocol == "capacitor", message.frameInfo.securityOrigin.host == "localhost" else {
            replyHandler(nil, "Fawz app page required")
            return
        }
        let mic = message.body as? String == "mic"
        Task { @MainActor in
            if mic {
                FawzCarPlayback.shared.microphoneStarts()
                replyHandler(true, nil)
                return
            }
            self.mayPlay = true
            FawzCarPlayback.shared.webTookPlayback()
            replyHandler(true, nil)
        }
    }

     
     
    private static let script = """
    (() => {
      if (location.hostname !== 'localhost') return;
      const bridge = window.webkit.messageHandlers.fawzCarWebAudio;
      const play = HTMLMediaElement.prototype.play;
      const pause = HTMLMediaElement.prototype.pause;
      const cancellations = new WeakMap();
      HTMLMediaElement.prototype.pause = function () {
        cancellations.set(this, (cancellations.get(this) || 0) + 1);
        return pause.call(this);
      };
      let generation = 0;
      const requested = new WeakSet();
      window.addEventListener('fawzCarPlayPause', () => {
        generation += 1;
        window.FawzAudioFocus?.stop();
        for (let i = 0; i < window.frames.length; i += 1) {
          try { window.frames[i].dispatchEvent(new Event('fawzCarPlayPause')); } catch (_) {}
        }
      });
      // The microphone must not hear the recitation: the app pauses it before the page starts to listen.
      const devices = navigator.mediaDevices;
      const listen = devices?.getUserMedia;
      if (listen) devices.getUserMedia = function (wanted) {
        const start = () => listen.call(devices, wanted);
        return wanted?.audio ? bridge.postMessage('mic').then(start, start) : start();
      };
      const speech = window.webkitSpeechRecognition?.prototype;
      const recognise = speech?.start;
      if (recognise) speech.start = function () {
        bridge.postMessage('mic').catch(() => {});
        return recognise.apply(this, arguments);
      };
      HTMLMediaElement.prototype.play = function () {
        const current = generation;
        const cancellation = cancellations.get(this);
        return bridge.postMessage(null).then(() => {
          if (current !== generation || cancellation !== cancellations.get(this)) {
            throw new DOMException('Playback request canceled', 'AbortError');
          }
          if (this.paused) requested.add(this);
          return play.call(this);
        }).catch(error => {
          requested.delete(this);
          throw error;
        });
      };
      document.addEventListener('play', event => {
        const media = event.target;
        if (!(media instanceof HTMLMediaElement) || requested.delete(media)) return;
        // WebKit can also start an attached element through autoplay or its own controls.
        media.pause();
        media.play().catch(() => {});
      }, true);
    })();
    """
}
