import AppKit

struct Demo {
    let name: String
    let detail: String
    let path: String
    let fragment: String?

    func url(in root: URL) -> URL? {
        var components = URLComponents(url: root.appendingPathComponent(path), resolvingAgainstBaseURL: true)
        components?.fragment = fragment
        return components?.url
    }
}

let demos = [
    Demo(name: "Friday Campaign", detail: "Start Friday or continue a save.",
         path: "PLAY.html", fragment: nil),
    Demo(name: "Walk Through Altair", detail: "Park on Marlowe Street. Enter and leave through the same door.",
         path: "altair-one/The-13th-Sign-Altair-One.html", fragment: "alone&m=friday&s=altair-street"),
    Demo(name: "Teaching Wing Preview", detail: "Leave English class and follow the tower stairs to the west doors.",
         path: "opening/The-13th-Sign-Schoolwalk.html", fragment: "alone&m=friday&s=classroom"),
    Demo(name: "Updated Classroom Cast", detail: "Try Eli's new rig and the distinct cast in the earlier opening.",
         path: "art/look/school/The-13th-Sign-Opening.html", fragment: "alone&m=friday&s=classroom"),
    Demo(name: "Aries Race", detail: "Race Aria on the waterfront.",
         path: "routes/aries/The-13th-Sign-Aries.html", fragment: nil)
]

let gameRoot = Bundle.main.bundleURL.absoluteURL
    .appendingPathComponent("Contents/Resources/Game", isDirectory: true).absoluteURL

final class DemoLauncher: NSObject, NSApplicationDelegate {
    private var window: NSWindow!

    func applicationDidFinishLaunching(_ notification: Notification) {
        let menuBar = NSMenu()
        let item = NSMenuItem()
        let menu = NSMenu(title: "The 13th Sign")
        menu.addItem(withTitle: "Quit The 13th Sign", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        item.submenu = menu
        menuBar.addItem(item)
        NSApp.mainMenu = menuBar

        let content = NSView()
        let color = NSColor(calibratedRed: 0.07, green: 0.09, blue: 0.13, alpha: 1)
        content.wantsLayer = true
        content.layer?.backgroundColor = color.cgColor
        let stack = NSStackView()
        stack.orientation = .vertical
        stack.alignment = .leading
        stack.spacing = 14
        stack.translatesAutoresizingMaskIntoConstraints = false
        content.addSubview(stack)
        NSLayoutConstraint.activate([
            stack.topAnchor.constraint(equalTo: content.topAnchor, constant: 32),
            stack.leadingAnchor.constraint(equalTo: content.leadingAnchor, constant: 34),
            stack.trailingAnchor.constraint(equalTo: content.trailingAnchor, constant: -34)
        ])

        let heading = NSTextField(labelWithString: "The 13th Sign")
        heading.font = NSFont(name: "Georgia-Bold", size: 33) ?? .boldSystemFont(ofSize: 33)
        heading.textColor = NSColor(calibratedRed: 0.97, green: 0.81, blue: 0.58, alpha: 1)
        stack.addArrangedSubview(heading)
        stack.addArrangedSubview(label("Choose a demo. The game opens in Chrome.", muted: true))
        stack.setCustomSpacing(21, after: stack.arrangedSubviews.last!)

        for (index, demo) in demos.enumerated() {
            let button = NSButton(title: demo.name, target: self, action: #selector(openDemo(_:)))
            button.tag = index
            button.controlSize = .large
            button.bezelStyle = .rounded
            button.keyEquivalent = String(index + 1)
            button.keyEquivalentModifierMask = [.command]
            if index == 1 { button.bezelColor = heading.textColor }
            let row = NSStackView(views: [button, label(demo.detail, muted: false)])
            row.orientation = .vertical
            row.alignment = .leading
            row.spacing = 3
            stack.addArrangedSubview(row)
        }

        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 650, height: 502),
                          styleMask: [.titled, .closable, .miniaturizable],
                          backing: .buffered, defer: false)
        window.title = "The 13th Sign"
        window.appearance = NSAppearance(named: .darkAqua)
        window.contentView = content
        window.center()
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)

        if CommandLine.arguments.contains("--altair") { launch(demos[1]) }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

    private func label(_ string: String, muted: Bool) -> NSTextField {
        let result = NSTextField(labelWithString: string)
        result.font = .systemFont(ofSize: muted ? 13 : 12)
        result.textColor = NSColor(calibratedWhite: muted ? 0.69 : 0.86, alpha: 1)
        return result
    }

    @objc private func openDemo(_ sender: NSButton) { launch(demos[sender.tag]) }

    private func launch(_ demo: Demo) {
        guard let url = demo.url(in: gameRoot), FileManager.default.fileExists(atPath: url.path) else {
            report("The app bundle is missing \(demo.path).")
            return
        }
        let workspace = NSWorkspace.shared
        if let chrome = workspace.urlForApplication(withBundleIdentifier: "com.google.Chrome") {
            workspace.open([url], withApplicationAt: chrome, configuration: NSWorkspace.OpenConfiguration()) { _, error in
                if let error {
                    DispatchQueue.main.async { self.report(error.localizedDescription) }
                }
            }
        } else if !workspace.open(url) {
            report("macOS could not open the scene in a browser.")
        }
    }

    private func report(_ detail: String) {
        let alert = NSAlert()
        alert.messageText = "Could not open the demo"
        alert.informativeText = detail
        alert.beginSheetModal(for: window)
    }
}

if CommandLine.arguments.contains("--verify") {
    for demo in demos {
        guard let url = demo.url(in: gameRoot), FileManager.default.fileExists(atPath: url.path) else {
            fputs("Missing \(demo.url(in: gameRoot)?.path ?? demo.path)\n", stderr)
            exit(1)
        }
        print("\(demo.name) -> \(url.absoluteString)")
    }
    exit(0)
}

let launcher = DemoLauncher()
let app = NSApplication.shared
app.setActivationPolicy(.regular)
app.delegate = launcher
app.run()
