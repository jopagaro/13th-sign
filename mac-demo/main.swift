import AppKit
import WebKit
import UniformTypeIdentifiers

// The game plays inside this window. Every page is served from the app bundle at one fixed
// address (sign13://game/...), so scenes can hand over to each other and share one save.

let gameRoot = Bundle.main.bundleURL.absoluteURL
    .appendingPathComponent("Contents/Resources/Game", isDirectory: true).standardizedFileURL
let home = "PLAY.html"

func address(_ page: String) -> URL { URL(string: "sign13://game/" + page)! }

final class BundleFiles: NSObject, WKURLSchemeHandler {
    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        let url = task.request.url!
        let file = gameRoot.appendingPathComponent(String(url.path.dropFirst())).standardizedFileURL
        guard file.path.hasPrefix(gameRoot.path + "/"),
              let data = try? Data(contentsOf: file, options: .mappedIfSafe) else {
            task.didReceive(HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: ["Content-Length": "0"])!)
            task.didFinish()
            return
        }
        var type = UTType(filenameExtension: file.pathExtension)?.preferredMIMEType ?? "application/octet-stream"
        if type.hasPrefix("text/") { type += "; charset=utf-8" }
        var headers = ["Content-Type": type, "Accept-Ranges": "bytes", "Cache-Control": "no-store"]
        var body = data
        var status = 200
        // Video asks for pieces of the file.
        if let range = task.request.value(forHTTPHeaderField: "Range"), range.hasPrefix("bytes="), !data.isEmpty {
            let ends = range.dropFirst(6).split(separator: "-", omittingEmptySubsequences: false)
            let first = Int(ends.first ?? "") ?? 0
            let last = min(ends.count > 1 ? Int(ends[1]) ?? data.count - 1 : data.count - 1, data.count - 1)
            if first <= last {
                body = data.subdata(in: first..<(last + 1))
                status = 206
                headers["Content-Range"] = "bytes \(first)-\(last)/\(data.count)"
            }
        }
        headers["Content-Length"] = String(body.count)
        task.didReceive(HTTPURLResponse(url: url, statusCode: status, httpVersion: "HTTP/1.1", headerFields: headers)!)
        task.didReceive(body)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

final class QuietWindow: NSWindow {
    // Keys the game does not use must not beep.
    override func noResponder(for eventSelector: Selector) {}
}

final class Game: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    private var window: NSWindow!
    private(set) var web: WKWebView!
    private let files = BundleFiles()
    private let check: Check?

    init(check: Check?) { self.check = check }

    func applicationDidFinishLaunching(_ notification: Notification) {
        let settings = WKWebViewConfiguration()
        settings.setURLSchemeHandler(files, forURLScheme: "sign13")
        settings.mediaTypesRequiringUserActionForPlayback = []
        settings.userContentController.addUserScript(WKUserScript(
            source: "window.sign13App=true;document.documentElement.classList.add('app');",
            injectionTime: .atDocumentStart, forMainFrameOnly: true))
        if let check {
            settings.websiteDataStore = check.store
            settings.userContentController.add(self, name: "log")
            settings.userContentController.addUserScript(WKUserScript(source: """
                addEventListener('error',e=>webkit.messageHandlers.log.postMessage('ERROR '+e.message+':'+e.lineno));
                addEventListener('unhandledrejection',e=>webkit.messageHandlers.log.postMessage('REJECTED '+(e.reason&&e.reason.message||e.reason)));
                const _e=console.error;console.error=(...x)=>{webkit.messageHandlers.log.postMessage('console '+x.join(' ').slice(0,400));_e(...x)};
                """, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }

        let size = NSRect(x: 0, y: 0, width: 1280, height: 720)
        web = WKWebView(frame: size, configuration: settings)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.allowsBackForwardNavigationGestures = false
        web.allowsMagnification = false
        web.underPageBackgroundColor = .black

        window = QuietWindow(contentRect: size,
                             styleMask: [.titled, .closable, .miniaturizable, .resizable],
                             backing: .buffered, defer: false)
        window.title = "The 13th Sign"
        window.appearance = NSAppearance(named: .darkAqua)
        window.backgroundColor = .black
        window.minSize = NSSize(width: 720, height: 460)
        window.collectionBehavior.insert(.fullScreenPrimary)
        window.contentView = web
        if let check {
            check.start(window, web)
            return
        }
        installMenus()
        window.center()
        window.setFrameAutosaveName("Game")
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        open(home)
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

    private func open(_ page: String) {
        web.load(URLRequest(url: address(page)))
        window.makeFirstResponder(web)
    }

    private func installMenus() {
        let bar = NSMenu()
        func add(_ title: String) -> NSMenu {
            let item = NSMenuItem(), menu = NSMenu(title: title)
            item.submenu = menu
            bar.addItem(item)
            return menu
        }
        let app = add("The 13th Sign")
        app.addItem(withTitle: "Hide The 13th Sign", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
        app.addItem(withTitle: "Quit The 13th Sign", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        let game = add("Game")
        game.addItem(withTitle: "Main Menu", action: #selector(mainMenu), keyEquivalent: "1").target = self
        game.addItem(withTitle: "Restart Scene", action: #selector(restart), keyEquivalent: "r").target = self
        let view = add("View")
        let full = view.addItem(withTitle: "Full Screen", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f")
        full.keyEquivalentModifierMask = [.command, .control]
        NSApp.mainMenu = bar
    }

    @objc private func mainMenu() { open(home) }
    @objc private func restart() { web.reload() }

    // The game stays in this window; nothing it links to opens a browser.
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let scheme = action.request.url?.scheme
        decisionHandler(scheme == "sign13" || scheme == "about" || scheme == "blob" ? .allow : .cancel)
    }

    // WebKit asks its host before it captures the mouse. Without these two methods it always refuses.
    @objc(_webViewDidRequestPointerLock:completionHandler:)
    func pointerLock(_ webView: WKWebView, completion: @escaping (Bool) -> Void) { completion(true) }
    @objc(_webViewDidLosePointerLock:)
    func pointerUnlock(_ webView: WKWebView) {}

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        check?.note("LOADED \(webView.url?.lastPathComponent ?? "?")")
        if check == nil { window.makeFirstResponder(web) }
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { failed(error) }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { failed(error) }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        if let check { check.note("CRASHED"); exit(2) }
        let alert = NSAlert()
        alert.messageText = "The scene stopped"
        alert.informativeText = "It may have run out of memory. Your last save is kept. Choose Continue on the main menu."
        alert.beginSheetModal(for: window) { _ in self.open(home) }
    }

    private func failed(_ error: Error) {
        if (error as NSError).code == NSURLErrorCancelled { return }
        if let check { check.note("FAILED \(error.localizedDescription)"); return }
        NSAlert(error: error).beginSheetModal(for: window)
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        check?.note("PAGE \(message.body)")
    }
}

/// Silent test run: ThirteenthSign --check <page#hash> [command ...]
/// A command is "wait N", "shot FILE", "go PAGE" or JavaScript. CHECK_STORE=<uuid> keeps the save between runs.
final class Check {
    let page: String
    let commands: [String]
    let store: WKWebsiteDataStore
    private var web: WKWebView!

    init(_ arguments: [String]) {
        page = arguments.first ?? home
        commands = Array(arguments.dropFirst())
        if let id = ProcessInfo.processInfo.environment["CHECK_STORE"].flatMap(UUID.init(uuidString:)) {
            store = WKWebsiteDataStore(forIdentifier: id)
        } else {
            store = .nonPersistent()
        }
        setvbuf(stdout, nil, _IOLBF, 0)
    }

    func note(_ line: String) { print(line) }

    func start(_ window: NSWindow, _ web: WKWebView) {
        self.web = web
        let mute = NSSelectorFromString("_setPageMuted:")
        guard web.responds(to: mute) else { note("cannot mute"); exit(3) }
        typealias Mute = @convention(c) (AnyObject, Selector, UInt) -> Void
        unsafeBitCast(web.method(for: mute), to: Mute.self)(web, mute, 1)
        let occlusion = NSSelectorFromString("_setWindowOcclusionDetectionEnabled:")
        if web.responds(to: occlusion) {
            typealias Flag = @convention(c) (AnyObject, Selector, Bool) -> Void
            unsafeBitCast(web.method(for: occlusion), to: Flag.self)(web, occlusion, false)
        }
        window.alphaValue = 0
        window.ignoresMouseEvents = true
        window.level = NSWindow.Level(rawValue: -2000)
        window.orderBack(nil)
        web.load(URLRequest(url: address(page)))
        run(0)
    }

    private func run(_ i: Int) {
        guard i < commands.count else { exit(0) }
        let command = commands[i]
        let next = { self.run(i + 1) }
        if command.hasPrefix("wait ") {
            DispatchQueue.main.asyncAfter(deadline: .now() + (Double(command.dropFirst(5)) ?? 1), execute: next)
        } else if command.hasPrefix("go ") {
            web.load(URLRequest(url: address(String(command.dropFirst(3)))))
            next()
        } else if command.hasPrefix("shot ") {
            web.takeSnapshot(with: nil) { image, _ in
                if let tiff = image?.tiffRepresentation, let bitmap = NSBitmapImageRep(data: tiff),
                   let jpeg = bitmap.representation(using: .jpeg, properties: [.compressionFactor: 0.85]) {
                    try? jpeg.write(to: URL(fileURLWithPath: String(command.dropFirst(5))))
                } else { self.note("no picture") }
                next()
            }
        } else {
            web.evaluateJavaScript(command) { result, error in
                let reason = (error as NSError?)?.userInfo["WKJavaScriptExceptionMessage"] as? String ?? error?.localizedDescription
                self.note("JS \(reason.map { "ERROR " + $0 } ?? String(describing: result ?? "nil"))")
                next()
            }
        }
    }
}

let arguments = CommandLine.arguments
let check = arguments.firstIndex(of: "--check").map { Check(Array(arguments[($0 + 1)...])) }
let game = Game(check: check)
let app = NSApplication.shared
app.setActivationPolicy(check == nil ? .regular : .prohibited)
app.delegate = game
app.run()
