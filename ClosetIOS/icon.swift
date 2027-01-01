import AppKit
let size = 1024
let image = NSImage(size: NSSize(width: size, height: size))
image.lockFocus()
NSColor(calibratedRed: 0.19, green: 0.28, blue: 0.23, alpha: 1).setFill()
NSBezierPath(rect: NSRect(x: 0, y: 0, width: size, height: size)).fill()
NSColor(calibratedRed: 0.98, green: 0.96, blue: 0.90, alpha: 1).setStroke()
let p = NSBezierPath()
p.lineWidth = 27
p.lineCapStyle = .round
p.lineJoinStyle = .round
p.move(to: NSPoint(x: 450, y: 655))
p.curve(to: NSPoint(x: 512, y: 585), controlPoint1: NSPoint(x: 450, y: 760), controlPoint2: NSPoint(x: 635, y: 735))
p.line(to: NSPoint(x: 512, y: 540))
p.line(to: NSPoint(x: 255, y: 370))
p.curve(to: NSPoint(x: 280, y: 320), controlPoint1: NSPoint(x: 225, y: 350), controlPoint2: NSPoint(x: 240, y: 320))
p.line(to: NSPoint(x: 744, y: 320))
p.curve(to: NSPoint(x: 769, y: 370), controlPoint1: NSPoint(x: 784, y: 320), controlPoint2: NSPoint(x: 799, y: 350))
p.line(to: NSPoint(x: 512, y: 540))
p.stroke()
image.unlockFocus()
let rep = NSBitmapImageRep(data: image.tiffRepresentation!)!
try rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: CommandLine.arguments[1]))
