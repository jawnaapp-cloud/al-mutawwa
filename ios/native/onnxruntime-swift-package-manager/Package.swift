// swift-tools-version: 5.9
// fawziosota 26 Nov: Microsoft's ONNX Runtime downloads are gone (download.onnxruntime.ai serves a wrong cert/HTML,
// microsoft/onnxruntime + its SPM repo 404). Vendored copy of the 1.20.0 Objective-C bindings (MIT, LICENSE here)
// on a static onnxruntime.xcframework 1.23.2 (k2-fsa/sherpa-onnx maintainer's build, CoreML EP included).
// scripts/patch-ios.py downloads that zip with a pinned sha256 and unpacks it next to this file before the build.
import PackageDescription

let package = Package(
    name: "onnxruntime",
    platforms: [.iOS(.v13)],
    products: [
        .library(name: "onnxruntime", type: .static, targets: ["OnnxRuntimeBindings"]),
    ],
    targets: [
        .target(name: "OnnxRuntimeBindings",
                dependencies: ["onnxruntime"],
                path: "objectivec",
                exclude: ["ReadMe.md", "format_objc.sh",
                          "ort_checkpoint.mm",
                          "ort_checkpoint_internal.h",
                          "ort_training_session_internal.h",
                          "ort_training_session.mm",
                          "include/ort_checkpoint.h",
                          "include/ort_training_session.h",
                          "include/onnxruntime_training.h"],
                cxxSettings: [.define("SPM_BUILD")]),
        .binaryTarget(name: "onnxruntime", path: "onnxruntime.xcframework"),
    ],
    cxxLanguageStandard: .cxx17
)
