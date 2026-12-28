// swift-tools-version: 5.9
 
 
 
import PackageDescription

let package = Package(
    name: "FawzAsrKit",
    platforms: [.iOS("16.4")],    
    products: [
        .library(name: "FawzAsrCore", targets: ["FawzAsrCore"])
    ],
    targets: [
        .binaryTarget(
            name: "whisper",
            url: "https://github.com/ggml-org/whisper.cpp/releases/download/v1.9.2/whisper-v1.9.2-xcframework.zip",
            checksum: "af74fed13ea7f2d5ca2a39d9f58ec177713fafd7cab63aef4e27b79f3ceca80b"),
        .target(
            name: "FawzAsrCore",
            dependencies: ["whisper"],
            path: "Sources/FawzAsrCore",
            publicHeadersPath: "include",
            linkerSettings: [.linkedLibrary("c++")])
    ],
    cxxLanguageStandard: .cxx17
)
