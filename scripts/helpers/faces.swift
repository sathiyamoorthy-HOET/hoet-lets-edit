// Face boxes from footage with macOS Vision (built in, no install).
// swift faces.swift VIDEO T1 T2 ... → JSON [{t, faces:[[x1,y1,x2,y2]...]}] in 0–1 frame coords, y down.
import AVFoundation
import Vision

let args = CommandLine.arguments
let asset = AVURLAsset(url: URL(fileURLWithPath: args[1]))
let generator = AVAssetImageGenerator(asset: asset)
generator.appliesPreferredTrackTransform = true
generator.requestedTimeToleranceBefore = .zero
generator.requestedTimeToleranceAfter = .zero
var out: [[String: Any]] = []
for arg in args.dropFirst(2) {
  let t = Double(arg)!
  var faces: [[Double]] = []
  if let image = try? generator.copyCGImage(at: CMTime(seconds: t, preferredTimescale: 600), actualTime: nil) {
    let request = VNDetectFaceRectanglesRequest()
    try? VNImageRequestHandler(cgImage: image).perform([request])
    for f in request.results ?? [] {
      let b = f.boundingBox  // Vision: origin bottom-left
      faces.append([b.minX, 1 - b.maxY, b.maxX, 1 - b.minY])
    }
  }
  out.append(["t": t, "faces": faces])
}
print(String(data: try! JSONSerialization.data(withJSONObject: out), encoding: .utf8)!)
