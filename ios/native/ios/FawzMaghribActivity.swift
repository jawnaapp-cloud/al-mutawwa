import Foundation
#if os(iOS) && canImport(ActivityKit)
import ActivityKit

 
 
 
struct FawzMaghribAttributes: ActivityAttributes {
    struct ContentState: Codable, Hashable {
         
        var maghrib: Date
    }
    var title: String    
    var label: String    
    var done: String     
    var time: String     
    var rtl: Bool
}
#endif
