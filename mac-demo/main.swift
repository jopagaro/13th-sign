import AppKit
import WebKit

private struct Demo {
    let name: String
    let file: String
    let fragment: String?
    let shortcut: String
}

private let demos = [
    Demo(name: "Play Menu", file: "PLAY.html", fragment: nil, shortcut: "1"),
    Demo(name: "Walk Through Altair", file: "altair-one/The-13th-Sign-Altair-One.html",
         fragment: "alone&m=friday&s=altair-street", shortcut: "2"),
    Demo(name: "Teaching Wing", file: "opening/The-13th-Sign-Schoolwalk.html",
         fragment: "alone&m=friday&s=classroom", shortcut: "3"),
    Demo(name: "Updated Classroom Cast", file: "art/look/school/The-13th-Sign-Opening.html",
         fragment: "alone&m=friday&s=classroom", shortcut: "4"),
    Demo(name: "Aries Race", file: "routes/aries/The-13th-Sign-Aries.html", fragment: nil, shortcut: "5")
]

final class GameWindow: NSObject, NSApplicationDelegate, WKNavigationDelegate {
    private let root = Bundle.main.resourceURL!.appendingPathComponent("Game", isDirectory: true)
    private var window: NSWindow!
    private var web: WKWebView!
    private let verify = CommandLine.arguments.contains("--verify")
    private var verificationIndex = 0
    private var attempts = 0

    func applicationDidFinishLaunching(_ notification: Notification) {
        let settings = WKWebViewConfiguration()
        if verify {
            settings.websiteDataStore = .nonPersistent()
        } else {
            settings.mediaTypesRequiringUserActionForPlayback = []
        }
        web = WKWebView(frame: .zero, configuration: settings)
        web.navigationDelegate = self
        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1250, height: 760),
                          styleMask: [.titled, .closable, .miniaturizable, .resizable],
                          backing: .buffered, defer: false)
        window.title = "The 13th Sign"
        window.minSize = NSSize(width: 720, height: 460)
        window.collectionBehavior.insert(.fullScreenPrimary)
        window.contentView = web
        window.center()
        installMenus()

        if verify {
            // WebKit needs a window on screen to run the same rendering path as the demo.
            window.alphaValue = 0.01
            window.orderFrontRegardless()
            DispatchQueue.main.asyncAfter(deadline: .now() + 90) {
                fputs("WebKit demo verification timed out\n", stderr)
                exit(1)
            }
            show(0)
        } else {
            window.makeKeyAndOrderFront(nil)
            NSApp.activate(ignoringOtherApps: true)
            show(CommandLine.arguments.contains("--altair") ? 1 : 0)
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

    private func installMenus() {
        let bar = NSMenu()
        let app = NSMenu(title: "The 13th Sign")
        let appItem = NSMenuItem()
        appItem.submenu = app
        bar.addItem(appItem)
        app.addItem(withTitle: "Quit The 13th Sign", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        let game = NSMenu(title: "Game")
        let gameItem = NSMenuItem()
        gameItem.submenu = game
        bar.addItem(gameItem)
        for (index, demo) in demos.enumerated() {
            let item = game.addItem(withTitle: demo.name, action: #selector(openDemo(_:)), keyEquivalent: demo.shortcut)
            item.target = self
            item.tag = index
        }
        game.addItem(.separator())
        let back = game.addItem(withTitle: "Back", action: #selector(goBack), keyEquivalent: "[")
        back.target = self
        let browser = game.addItem(withTitle: "Open Current Scene in Chrome", action: #selector(openInChrome), keyEquivalent: "")
        browser.target = self
        NSApp.mainMenu = bar
    }

    private func show(_ index: Int) {
        let scene = demos[index]
        let path = root.appendingPathComponent(scene.file)
        var url = URLComponents(url: path, resolvingAgainstBaseURL: false)!
        url.fragment = scene.fragment
        web.loadFileURL(url.url!, allowingReadAccessTo: root)
        window.makeFirstResponder(web)
    }

    @objc private func openDemo(_ sender: NSMenuItem) { show(sender.tag) }
    @objc private func goBack() {
        if web.canGoBack { web.goBack() } else { show(0) }
    }

    @objc private func openInChrome() {
        guard let url = web.url else { return }
        if let app = NSWorkspace.shared.urlForApplication(withBundleIdentifier: "com.google.Chrome") {
            NSWorkspace.shared.open([url], withApplicationAt: app, configuration: NSWorkspace.OpenConfiguration(), completionHandler: nil)
        } else {
            NSWorkspace.shared.open(url)
        }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        if verify {
            attempts = 0
            checkScene()
        } else {
            window.makeFirstResponder(web)
        }
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        fail(error)
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        fail(error)
    }

    private func fail(_ error: Error) {
        if (error as NSError).code == NSURLErrorCancelled { return }
        if verify {
            fputs("\(error)\n", stderr)
            exit(1)
        }
        let alert = NSAlert(error: error)
        alert.beginSheetModal(for: window)
    }

    private func checkScene() {
        let script = """
        JSON.stringify({
            files: typeof Sign13 !== 'undefined',
            menu: !!document.getElementById('start') && location.pathname.endsWith('/PLAY.html'),
            ready: window.ready ?? null,
            step: window.Sign13?.state?.step ?? null,
            webgl: !!document.createElement('canvas').getContext('webgl2')
        })
        """
        web.evaluateJavaScript(script) { result, error in
            if let error { self.fail(error); return }
            guard let line = result as? String,
                  let data = line.data(using: .utf8),
                  let state = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else {
                self.fail(NSError(domain: "Demo verification", code: 1)); return
            }
            let ready = state["ready"] as? Bool == true
            let expectedSteps: [String?] = [nil, "altair-street", "classroom", "classroom", nil]
            let expected = expectedSteps[self.verificationIndex]
            let stepMatches = expected == nil || state["step"] as? String == expected
            let menuReady = self.verificationIndex == 0 && state["menu"] as? Bool == true
            if (ready || menuReady) && stepMatches && state["webgl"] as? Bool == true {
                print("\(demos[self.verificationIndex].name) \(line)")
                fflush(stdout)
                self.verificationIndex += 1
                if self.verificationIndex == demos.count { exit(0) }
                self.show(self.verificationIndex)
            } else if self.attempts >= 80 || state["ready"] is String {
                fputs("\(demos[self.verificationIndex].name) \(line)\n", stderr)
                exit(1)
            } else {
                self.attempts += 1
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) { self.checkScene() }
            }
        }
    }
}

let game = GameWindow()
let app = NSApplication.shared
app.setActivationPolicy(CommandLine.arguments.contains("--verify") ? .accessory : .regular)
app.delegate = game
app.run()
