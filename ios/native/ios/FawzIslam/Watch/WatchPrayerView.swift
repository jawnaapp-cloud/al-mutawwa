import SwiftUI

struct WatchPrayerView: View {
    @EnvironmentObject private var model: WatchPrayerModel

    var body: some View {
        NavigationStack {
            TimelineView(.periodic(from: .now, by: 60)) { context in
                let s = model.settings
                if let moment = PrayerSchedule.moment(at: context.date, settings: s) {
                    List {
                        if model.syncLinked { glassButton(s.isArabic) }
                        Section {
                            NextPrayerCard(moment: moment, settings: s, now: context.date)
                                .listRowBackground(Color.clear)
                        }
                        Section {
                            ForEach(moment.today.slots) { slot in
                                HStack {
                                    Image(systemName: IslamText.symbol(slot.prayer))
                                        .foregroundStyle(FawzTheme.iconColor(slot.prayer))
                                        .frame(width: 22)
                                    Text(IslamText.name(slot.prayer, arabic: s.isArabic))
                                    Spacer()
                                    Text(IslamText.time(slot.time, settings: s))
                                        .monospacedDigit()
                                }
                                .font(.system(size: 15, weight: slot.prayer == moment.next.prayer ? .bold : .regular))
                                .listRowBackground(
                                    RoundedRectangle(cornerRadius: 10)
                                        .fill(slot.prayer == moment.next.prayer ? FawzTheme.pillActive : FawzTheme.pill))
                            }
                        } footer: {
                            VStack(alignment: .leading, spacing: 2) {
                                Text(IslamText.hijri(context.date, settings: s))
                                if let place = s.placeName, !place.isEmpty { Text(place) }
                            }
                            .font(.footnote)
                        }
                    }
                    .environment(\.layoutDirection, s.isRTL ? .rightToLeft : .leftToRight)
                } else {
                    VStack(spacing: 10) {
                        NeedsLocationView(arabic: s.isArabic)
                        if model.syncLinked { glassButton(s.isArabic) }
                        Button(s.t("تحديد الموقع", "Use my location")) { model.requestLocation() }
                            .disabled(model.locating)
                    }
                    .environment(\.layoutDirection, s.isRTL ? .rightToLeft : .leftToRight)
                }
            }
            .containerBackground(FawzTheme.background, for: .navigation)
        }
    }
    private func glassButton(_ ar: Bool) -> some View {
        Button { model.glass() } label: {
            VStack(alignment:.leading) {
                Label(FawzText.tr(ar, "إضافة كوب ماء", "Add a glass"),systemImage:"drop")
                if model.pendingGlasses > 0 {
                    Text(FawzText.tr(ar, "بانتظار المزامنة", "Waiting to sync")).font(.caption2)
                } else { Text("\(model.waterMl) " + (FawzText.tr(ar, "مل", "ml"))).font(.caption2) }
            }
        }
    }

}

private struct NextPrayerCard: View {
    let moment: PrayerMoment
    let settings: IslamSettings
    let now: Date

    var body: some View {
        VStack(spacing: 4) {
            ZStack {
                Circle().stroke(FawzTheme.track, lineWidth: 6)
                Circle()
                    .trim(from: 0, to: moment.progress(at: now))
                    .stroke(FawzTheme.accent, style: StrokeStyle(lineWidth: 6, lineCap: .round))
                    .rotationEffect(SwiftUI.Angle.degrees(-90))
                VStack(spacing: 0) {
                    Image(systemName: IslamText.symbol(moment.next.prayer))
                        .font(.system(size: 13, weight: .semibold))
                        .foregroundStyle(FawzTheme.iconColor(moment.next.prayer))
                    Text(IslamText.name(moment.next.prayer, arabic: settings.isArabic))
                        .font(.system(size: 19, weight: .bold))
                        .foregroundStyle(FawzTheme.accent)
                    Text(timerInterval: now...max(now, moment.next.time), countsDown: true)
                        .font(.system(size: 16, weight: .semibold, design: .rounded))
                        .monospacedDigit()
                        .multilineTextAlignment(.center)
                }
            }
            .frame(width: 112, height: 112)
            .environment(\.layoutDirection, .leftToRight)
        }
        .frame(maxWidth: .infinity)
    }
}
