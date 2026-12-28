import CarPlay
import UIKit

@MainActor
final class FawzCarPlaySceneDelegate: UIResponder, CPTemplateApplicationSceneDelegate {
    private var controller: CPInterfaceController?
    private var surahsTab: CPListTemplate?
    private let playback = FawzCarPlayback.shared
     
    private var listLimit: Int { min(12, CPListTemplate.maximumItemCount) }

    func templateApplicationScene(_ templateApplicationScene: CPTemplateApplicationScene,
                                  didConnect interfaceController: CPInterfaceController) {
        controller = interfaceController
        let reciters = list(FawzCarCatalog.label("القرّاء", "Reciters"), rows: reciterRows())
        reciters.tabImage = UIImage(systemName: "person.2")
        let surahs = list(FawzCarCatalog.label("السور", "Surahs"), rows: defaultSurahRows())
        surahs.tabImage = UIImage(systemName: "list.bullet")
        surahsTab = surahs
        let adhkar = list(FawzCarCatalog.label("الأذكار", "Adhkar"), rows: adhkarRows())
        adhkar.tabImage = UIImage(systemName: "headphones")
        let tabs = CPTabBarTemplate(templates: Array([reciters, surahs, adhkar].prefix(CPTabBarTemplate.maximumTabCount)))
        interfaceController.setRootTemplate(tabs, animated: false, completion: nil)
        _ = CPNowPlayingTemplate.shared
        NotificationCenter.default.addObserver(self, selector: #selector(refreshSurahs),
                                               name: FawzCarPlayback.resumeTrackChanged, object: playback)
    }

    func templateApplicationScene(_ templateApplicationScene: CPTemplateApplicationScene,
                                  didDisconnectInterfaceController interfaceController: CPInterfaceController) {
        playback.save()
        controller = nil
        surahsTab = nil
        NotificationCenter.default.removeObserver(self, name: FawzCarPlayback.resumeTrackChanged, object: playback)
    }

    @objc private func refreshSurahs() {
        surahsTab?.updateSections(sections(defaultSurahRows()))
    }

    private func reciterRows() -> [CPListItem] {
        FawzCarCatalog.reciters.map { reciter in
            row(reciter.name, reciter: reciter, disclosure: true) { delegate in
                delegate.push(delegate.list(reciter.name, rows: delegate.surahRanges(for: reciter)))
            }
        }
    }

    private func defaultSurahRows() -> [CPListItem] {
        let reciter = playback.saved.flatMap { FawzCarCatalog.reciter($0.reciterID) } ?? FawzCarCatalog.reciters[0]
        var rows = surahRanges(for: reciter)
        if let resume = playback.saved {
            let name = FawzCarCatalog.surahName(resume.surah)
            rows.insert(row(FawzCarCatalog.label("متابعة %1$@", "Continue %1$@", name), detail: reciter.name,
                            reciter: reciter) { delegate in
                let latest = delegate.playback.saved ?? resume
                guard let savedReciter = FawzCarCatalog.reciter(latest.reciterID) else { return }
                delegate.playSurah(latest.surah, reciter: savedReciter, position: latest.position)
            }, at: 0)
        }
        return rows
    }

    private func surahRanges(for reciter: FawzCarCatalog.Reciter) -> [CPListItem] {
        let count = FawzCarCatalog.surahCount
        if count < listLimit {
            return surahRows(1...count, reciter: reciter)
        }
        return stride(from: 1, through: count, by: max(1, listLimit)).map { start in
            let end = min(count, start + listLimit - 1)
            let title = "\(start)–\(end)"
            let names = "\(FawzCarCatalog.surahName(start)) – \(FawzCarCatalog.surahName(end))"
            return row(title, detail: names, disclosure: true) { delegate in
                delegate.push(delegate.list(title, rows: delegate.surahRows(start...end, reciter: reciter)))
            }
        }
    }

    private func surahRows(_ numbers: ClosedRange<Int>, reciter: FawzCarCatalog.Reciter) -> [CPListItem] {
        numbers.map { number in
            row(FawzCarCatalog.surahName(number), detail: "\(number) · \(reciter.name)", reciter: reciter) { delegate in
                delegate.playSurah(number, reciter: reciter)
            }
        }
    }

    private func adhkarRows() -> [CPListItem] {
        FawzCarPlayback.Adhkar.allCases.map { group in
            row(group.title) { delegate in
                delegate.playback.playAdhkar(group)
                delegate.showNowPlaying()
            }
        }
    }

    private func playSurah(_ number: Int, reciter: FawzCarCatalog.Reciter, position: Double = 0) {
        playback.playSurah(number, reciter: reciter, position: position)
        showNowPlaying()
    }

    private func row(_ title: String, detail: String? = nil, reciter: FawzCarCatalog.Reciter? = nil,
                     disclosure: Bool = false, action: @escaping (FawzCarPlaySceneDelegate) -> Void) -> CPListItem {
        let image = reciter == nil ? nil : FawzCarArtwork.shared.fallback
        let item = CPListItem(text: title, detailText: detail, image: image, accessoryImage: nil,
                              accessoryType: disclosure ? .disclosureIndicator : .none)
        if let reciter {
            Task { [weak item] in
                if let image = await FawzCarArtwork.shared.image(for: reciter) { item?.setImage(image) }
            }
        }
        item.handler = { [weak self] _, completion in
            if let self { action(self) }
            completion()
        }
        return item
    }

    private func list(_ title: String, rows: [CPListItem]) -> CPListTemplate {
        CPListTemplate(title: title, sections: sections(rows))
    }

    private func sections(_ rows: [CPListItem]) -> [CPListSection] {
        [CPListSection(items: Array(rows.prefix(listLimit)))]
    }

    private func push(_ template: CPTemplate) {
        guard let controller, controller.topTemplate !== template else { return }
        controller.pushTemplate(template, animated: true, completion: nil)
    }

    private func showNowPlaying() { push(CPNowPlayingTemplate.shared) }
}
