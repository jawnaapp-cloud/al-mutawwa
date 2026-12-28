import SwiftUI
import WidgetKit

 
 
 
@main
struct FawzWidgetsBundle: WidgetBundle {
    var body: some Widget {
        StyledWidgetsBundle().body
        MinimalWidgetsBundle().body
        ExtraWidgetsBundle().body
        MoreExtraWidgetsBundle().body
        LockSetBundleA().body  
        LockSetBundleB().body
        LockSetBundleC().body
        SkyPrayerBundle().body  
         
         
        #if compiler(>=6.0)
        if #available(iOS 18.0, *) {
            FawzControlsBundle().body
        }
        #endif
    }
}

#if compiler(>=6.0)
@available(iOS 18.0, *)
struct FawzControlsBundle: WidgetBundle {
    var body: some Widget {
        FawzQiblaControl()
        FawzAdhkarControl()
        FawzTasbihControl()
        FawzQuranControl()
        FawzGlassControl()
    }
}
#endif

struct StyledWidgetsBundle: WidgetBundle {
    var body: some Widget {
        NextPrayerWidget()
        PrayerDayWidget()
        DateWidget()
        AyahWidget()
        HadithWidget()
        DhikrWidget()
        TasbihWidget()
        QuranProgressWidget()
        StreakWidget()
        LockPrayerWidget()
    }
}
