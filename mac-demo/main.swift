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
    // A join (../systems/sign13.js, Sign13.join): the next scene loads in a second view under the one being played, which keeps moving,
    // and the two are crossfaded when the next one has drawn its first pictures. Then the old one is closed and its memory given back.
    private(set) var next: WKWebView?
    // transitions (24 Dec): the page after the one being played, opened ahead of time under it (Sign13.join.ahead, ../systems/preload13.js).
    // It builds its world and draws its first frames unseen, then stands still ("parked") until the player reaches the join: then it is
    // woken, takes the save as it is now, and is shown within a few frames instead of after a load.
    private(set) var pre: WKWebView?
    private var preKey = ""
    private var preParked = false
    private var preStarted = Date()
    private var holdTimer: Timer?
    // T13_PREBG=bg: the page opened ahead is built at background priority (its WebContent process in the Darwin background band: the scheduler
    // and disk serve the scene being played first), for at most 15 s, and put back to normal when the player reaches it. Off by default
    private var preBG: Timer?, prePid: Int32 = 0
    private static let preBGMode = ProcessInfo.processInfo.environment["T13_PREBG"] ?? "0"   // off by default: measured, it helped light pages and not the heavy ones (docs/polish/transitions-inventory.md)
    private static let preBGOn = preBGMode != "0"
    /// put a WebContent process in the background band (true) or take it out (false). Not niceness: a process may raise its child's
    /// niceness but not lower it again, so the page would stay slow once shown
    private static func lower(_ pid: Int32, _ on: Bool) -> Int32 { setpriority(PRIO_DARWIN_PROCESS, id_t(pid), on ? PRIO_DARWIN_BG : 0) }
    var views: [WKWebView] { stage.subviews.compactMap { $0 as? WKWebView } }
    private var stage: NSView!
    private var settings: WKWebViewConfiguration!
    private var joinStarted = Date()
    private var joinTimer: Timer?
    private var joinBlend = 0.3
    private let files = BundleFiles()
    private let check: Check?

    init(check: Check?) { self.check = check }

    private func makeView(_ frame: NSRect) -> WKWebView {
        let view = WKWebView(frame: frame, configuration: settings)
        view.navigationDelegate = self
        view.uiDelegate = self
        view.allowsBackForwardNavigationGestures = false
        view.allowsMagnification = false
        view.underPageBackgroundColor = .black
        view.autoresizingMask = [.width, .height]
        // a scene loads at full speed even when the window is behind another one: macOS slows a hidden page so far that its pictures
        // never finish decoding, and the scene stays on "Loading". Once the page says it is ready, hidden windows may rest again (watchReady)
        if ProcessInfo.processInfo.environment["CHECK_NOFIX"] == nil { Check.call(view, "_setWindowOcclusionDetectionEnabled:", false) }
        return view
    }

    /// after a page has loaded, ask once a second whether its scene is ready; then let macOS rest it when the window is hidden
    private func watchReady(_ view: WKWebView, tries: Int = 0) {
        guard check == nil, tries < 180 else { return }
        Timer.scheduledTimer(withTimeInterval: 1, repeats: false) { [weak self, weak view] _ in
            guard let self, let view, view.superview != nil else { return }
            view.evaluateJavaScript("window.ready===true") { result, _ in
                if (result as? Bool) == true { Check.call(view, "_setWindowOcclusionDetectionEnabled:", true) }
                else { self.watchReady(view, tries: tries + 1) }
            }
        }
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        let settings = WKWebViewConfiguration()
        self.settings = settings
        settings.userContentController.add(self, name: "join")
        settings.setURLSchemeHandler(files, forURLScheme: "sign13")
        settings.mediaTypesRequiringUserActionForPlayback = []
        settings.userContentController.addUserScript(WKUserScript(
            source: "window.sign13App=true;window.sign13Preload=true;document.documentElement.classList.add('app');",   // sign13Preload: this app opens the next page ahead (Sign13.join.ahead)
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
        stage = NSView(frame: size)
        stage.wantsLayer = true
        stage.layer?.backgroundColor = NSColor.black.cgColor
        web = makeView(size)
        stage.addSubview(web)

        window = QuietWindow(contentRect: size,
                             styleMask: [.titled, .closable, .miniaturizable, .resizable],
                             backing: .buffered, defer: false)
        window.title = "The 13th Sign"
        window.appearance = NSAppearance(named: .darkAqua)
        window.backgroundColor = .black
        window.minSize = NSSize(width: 720, height: 460)
        window.collectionBehavior.insert(.fullScreenPrimary)
        window.contentView = stage
        if let check {
            check.start(window, self)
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
        dropNext()
        dropPre("menu")
        web.load(URLRequest(url: address(page)))
        window.makeFirstResponder(web)
    }

    // ---- joins
    /// the same join: the page and what its address asks for, without the save carried in it (sv, newer at the join), next= and pre=
    static func joinKey(_ url: URL) -> String {
        var frag = url.fragment ?? ""
        if let r = frag.range(of: "next=") { frag = String(frag[..<r.lowerBound]) }   // next= is read greedily, always last
        let keep = frag.split(separator: "&").filter { p in !["sv", "pre"].contains(where: { p == $0 || p.hasPrefix($0 + "=") }) }.sorted()
        return url.path + "#" + keep.joined(separator: "&")
    }

    /// free memory, MB (free, inactive and purgeable pages): the next page is only opened ahead when both scenes fit
    static func freeMB() -> Double {
        var info = vm_statistics64(), count = mach_msg_type_number_t(MemoryLayout<vm_statistics64>.size / MemoryLayout<integer_t>.size)
        let ok = withUnsafeMutablePointer(to: &info) { $0.withMemoryRebound(to: integer_t.self, capacity: Int(count)) { host_statistics64(mach_host_self(), HOST_VM_INFO64, $0, &count) } }
        guard ok == KERN_SUCCESS else { return 0 }
        return Double(UInt64(info.free_count) + UInt64(info.inactive_count) + UInt64(info.purgeable_count)) * Double(vm_kernel_page_size) / 1_048_576
    }

    private func preload(_ url: URL) {
        guard url.scheme == "sign13", next == nil else { return }
        let key = Game.joinKey(url)
        if pre != nil, key == preKey { return }
        dropPre("replaced")
        let used = Check.footprint(Check.pid(web)), free = Game.freeMB()
        // the played scene and the next one together must stay well inside the machine (16 GB; WebKit stops a scene past 8 GB)
        if used > 5600 || free < 2600 {
            check?.note(String(format: "PRELOAD SKIPPED (scene %.0f MB, free %.0f MB)", used, free))
            return
        }
        let view = makeView(stage.bounds)
        stage.addSubview(view, positioned: .below, relativeTo: web)
        Check.mute(view)
        check?.prepare(view)
        pre = view; preKey = key; preParked = false; preStarted = Date()
        var parts = URLComponents(url: url, resolvingAgainstBaseURL: false)!
        parts.fragment = "pre=1" + (parts.fragment.map { "&" + $0 } ?? "")   // first: next= is read greedily to the end
        check?.note(String(format: "PRELOAD START %@ (scene %.0f MB, free %.0f MB)", url.lastPathComponent, used, free))
        check?.watchMemory()
        check?.frames(web)
        view.load(URLRequest(url: parts.url!))
        prePid = 0; preBG?.invalidate()
        if Game.preBGOn {
            // its process exists a moment after load(); set again each second, as WebKit may lift a process it thinks is in view
            preBG = Timer.scheduledTimer(withTimeInterval: 0.1, repeats: true) { [weak self, weak view] t in
                guard let self, let view, self.pre === view else { t.invalidate(); return }
                let pid = Check.pid(view); guard pid > 0 else { return }
                if pid != self.prePid { self.prePid = pid; t.invalidate(); self.preBG = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak self, weak view] t in guard let self, let view, self.pre === view else { t.invalidate(); return }
                        // a busy machine can starve it: after 15 s it is built at normal priority, so it is ready before the player gets there
                        if Date().timeIntervalSince(self.preStarted) > 15 { self.check?.note("PRELOAD FOREGROUND (still building after 15 s)"); self.preForeground(); return }
                        _ = Game.lower(self.prePid, true) }
                    let r = Game.lower(pid, true)
                    self.check?.note("PRELOAD BACKGROUND (\(Game.preBGMode)) pid \(pid) \(r == 0 ? "ok" : "refused (\(errno))")") }
            }
        }
    }

    /// the page opened ahead back to normal priority (it is about to be shown, or closed)
    private func preForeground() {
        preBG?.invalidate(); preBG = nil
        if prePid > 0 { let r = Game.lower(prePid, false); check?.note("PRELOAD PRIORITY RESTORED pid \(prePid) \(r == 0 ? "ok" : "refused (\(errno))") nice \(getpriority(PRIO_PROCESS, id_t(prePid)))"); prePid = 0 }
    }

    private func dropPre(_ why: String) {
        guard let view = pre else { return }
        preForeground()
        check?.note("PRELOAD DROPPED (\(why))")
        pre = nil; preKey = ""; preParked = false
        view.stopLoading()
        view.removeFromSuperview()
        view.navigationDelegate = nil
        view.uiDelegate = nil
    }

    /// the player is at the join and the page was opened ahead: wake it. The played page holds its last picture (Sign13.join.hold) for the
    /// few frames until the swap; asked again here in case it did not
    private func adopt(_ url: URL, blend: Double) {
        guard let view = pre else { return }
        preForeground()
        let parked = preParked
        pre = nil; preKey = ""; preParked = false
        joinStarted = Date()
        joinBlend = blend
        next = view
        if check == nil { Check.unmute(view) }
        check?.note(String(format: "JOIN ADOPT %@ parked %@ (opened %.1f s ahead)", url.lastPathComponent, parked ? "yes" : "no", Date().timeIntervalSince(preStarted)))
        check?.joining(old: web, new: view)
        let arg = (try? String(data: JSONSerialization.data(withJSONObject: [url.absoluteString]), encoding: .utf8)) ?? "[null]"
        view.evaluateJavaScript("window.S13PRE&&S13PRE.wake(\(arg)[0]);1") { _, _ in }
        let hold = { [weak self] in guard let self, self.next === view else { return }; self.web.evaluateJavaScript("window.Sign13&&Sign13.join.hold&&Sign13.join.hold();1") { _, _ in } }
        if parked { holdTimer = Timer.scheduledTimer(withTimeInterval: 0.6, repeats: false) { _ in hold() } } else { hold() }
        armJoinTimer(30)
    }

    private func beginJoin(_ url: URL, blend: Double = 0.3) {
        guard next == nil, url.scheme == "sign13" else { return }
        if pre != nil, Game.joinKey(url) == preKey { adopt(url, blend: blend); return }
        dropPre("another page")
        joinBlend = blend
        joinStarted = Date()
        let view = makeView(stage.bounds)
        stage.addSubview(view, positioned: .below, relativeTo: web)
        check?.prepare(view)
        next = view
        check?.note("JOIN START \(url.lastPathComponent) \(Check.pid(web)) -> \(Check.pid(view))")
        check?.joining(old: web, new: view)
        view.load(URLRequest(url: url))
        // a page that never says it is ready is shown anyway
        armJoinTimer(30)
    }

    /// chain-check (24 Dec): at 30 s a page still loading (window.ready not true: Sagittarius after Taurus took ~35 s with both scenes in memory)
    /// was crossfaded in black for seconds. Now the held picture stays up while the page is still loading, up to 90 s in all.
    private func armJoinTimer(_ secs: TimeInterval) {
        joinTimer = Timer.scheduledTimer(withTimeInterval: secs, repeats: false) { [weak self] _ in
            guard let self, let view = self.next else { return }
            if Date().timeIntervalSince(self.joinStarted) > 88 { self.finishJoin(reason: "timeout"); return }
            view.evaluateJavaScript("window.ready===true") { result, _ in
                guard self.next === view else { return }
                if (result as? Bool) == true { self.finishJoin(reason: "timeout") } else { self.armJoinTimer(3) }
            }
        }
    }

    private func finishJoin(reason: String) {
        guard let view = next else { return }
        joinTimer?.invalidate(); joinTimer = nil
        holdTimer?.invalidate(); holdTimer = nil
        let old = web!
        check?.note(String(format: "JOIN READY %@ after %.2f s", reason, Date().timeIntervalSince(joinStarted)))
        next = nil
        web = view
        window.makeFirstResponder(view)
        let finish = {
            Check.mute(old)
            old.removeFromSuperview()
            old.navigationDelegate = nil
            old.uiDelegate = nil
            self.check?.note(String(format: "JOIN DONE %.2f s", Date().timeIntervalSince(self.joinStarted)))
            self.check?.joined()
        }
        if let check { check.before(old) { self.fade(old, then: finish) } } else { fade(old, then: finish) }
    }

    private func fade(_ old: WKWebView, then finish: @escaping () -> Void) {
        NSAnimationContext.runAnimationGroup({ context in
            // short: two different live pictures blended for long read as a haze (perf-joins, 23 Dec: was 0.9 s)
            // transitions (24 Dec): a join whose two pictures match says so (Sign13.join.blend, step data join.blend): a shorter blend, or a cut
            context.duration = max(0, min(1, self.joinBlend))
            context.timingFunction = CAMediaTimingFunction(name: .easeInEaseOut)
            context.allowsImplicitAnimation = true
            old.animator().alphaValue = 0
        }, completionHandler: finish)
    }

    private func dropNext() {
        joinTimer?.invalidate(); joinTimer = nil
        next?.removeFromSuperview()
        next = nil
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
    @objc private func restart() { dropNext(); dropPre("restart"); web.reload() }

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
        watchReady(webView)
    }

    // the played page went somewhere by itself (the menu, a fade and a new page): the page opened ahead is not the next one any more
    func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) {
        if webView === web, pre != nil { dropPre("the played page navigated") }
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { failed(error) }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { failed(error) }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        if let check { check.note("CRASHED"); exit(2) }
        if webView === next { dropNext(); return }
        if webView === pre { dropPre("crashed"); return }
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
        if message.name == "join" {
            guard let body = message.body as? [String: Any] else { return }
            if let go = body["go"] as? String, let url = URL(string: go), message.webView === web { beginJoin(url, blend: (body["blend"] as? Double) ?? 0.3) }
            else if body["ready"] != nil, let view = next, message.webView === view { finishJoin(reason: "ready") }
            else if let ahead = body["preload"] as? String, let url = URL(string: ahead), message.webView === web { preload(url) }
            else if body["parked"] != nil, let view = pre, message.webView === view {
                preParked = true
                web.evaluateJavaScript("window.Sign13&&(Sign13.join.nextParked=true);1") { _, _ in }
                check?.framesDone(web, "PLAYED SCENE FRAMES while the next page loaded")
                check?.note(String(format: "PRELOAD PARKED after %.2f s, %.0f MB (played scene %.0f MB, free %.0f MB)", Date().timeIntervalSince(preStarted), Check.footprint(Check.pid(view)), Check.footprint(Check.pid(web)), Game.freeMB()))
            }
            return
        }
        check?.note("PAGE \(message.body)")
    }
}

/// Silent test run: ThirteenthSign --check <page#hash> [command ...]
/// A command is "wait N", "shot FILE", "go PAGE", "until JS" (waits up to 90 s for it to be true), "rec SECONDS FOLDER" (pictures of the
/// window, ten a second, both scenes during a join, as they are blended) or JavaScript. JavaScript always goes to the scene being shown.
/// CHECK_STORE=<uuid> keeps the save between runs. During a join it prints how long the old scene's frames took and both scenes' memory.
final class Check {
    let page: String
    let commands: [String]
    let store: WKWebsiteDataStore
    private weak var game: Game?
    private var web: WKWebView { game!.web }
    private var memory: Timer?
    private var peak: Double = 0
    private var recording: (folder: String, until: Date, n: Int, started: Date, lines: [String])?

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

    static func call(_ view: WKWebView, _ name: String, _ flag: Bool) {
        let sel = NSSelectorFromString(name)
        guard view.responds(to: sel) else { return }
        typealias Flag = @convention(c) (AnyObject, Selector, Bool) -> Void
        unsafeBitCast(view.method(for: sel), to: Flag.self)(view, sel, flag)
    }
    static func mute(_ view: WKWebView) {
        let sel = NSSelectorFromString("_setPageMuted:")
        guard view.responds(to: sel) else { return }
        typealias Mute = @convention(c) (AnyObject, Selector, UInt) -> Void
        unsafeBitCast(view.method(for: sel), to: Mute.self)(view, sel, 1)
    }
    static func unmute(_ view: WKWebView) {
        let sel = NSSelectorFromString("_setPageMuted:")
        guard view.responds(to: sel) else { return }
        typealias Mute = @convention(c) (AnyObject, Selector, UInt) -> Void
        unsafeBitCast(view.method(for: sel), to: Mute.self)(view, sel, 0)
    }
    static func pid(_ view: WKWebView) -> Int32 {
        let sel = NSSelectorFromString("_webProcessIdentifier")
        guard view.responds(to: sel) else { return 0 }
        typealias Get = @convention(c) (AnyObject, Selector) -> Int32
        return unsafeBitCast(view.method(for: sel), to: Get.self)(view, sel)
    }
    static func footprint(_ pid: Int32) -> Double {
        guard pid > 0 else { return 0 }
        var info = rusage_info_v2()
        let ok = withUnsafeMutablePointer(to: &info) { $0.withMemoryRebound(to: rusage_info_t?.self, capacity: 1) { proc_pid_rusage(pid, RUSAGE_INFO_V2, $0) } }
        return ok == 0 ? Double(info.ri_phys_footprint) / 1_048_576 : 0
    }

    /// every view of the game: silent, and drawn at full speed although the window is hidden
    func prepare(_ view: WKWebView) {
        Check.mute(view)
        // CHECK_OCCLUDE leaves the hidden-window slowdown as the app has it outside checks (only makeView's loading exception)
        if ProcessInfo.processInfo.environment["CHECK_OCCLUDE"] == nil { Check.call(view, "_setWindowOcclusionDetectionEnabled:", false) }
    }

    func start(_ window: NSWindow, _ game: Game) {
        self.game = game
        // invisible (fully transparent, no shadow, clicks pass through) but ordered in at the normal level: a window pushed below the desktop
        // counts as hidden, and WebKit then stops drawing the scene (requestAnimationFrame stops)
        window.alphaValue = 0
        window.hasShadow = false
        window.ignoresMouseEvents = true
        if ProcessInfo.processInfo.environment["CHECK_BEHIND"] != nil {
            window.level = NSWindow.Level(rawValue: -2000)
            window.orderBack(nil)
        } else {
            window.orderFrontRegardless()
        }
        if ProcessInfo.processInfo.environment["CHECK_MINI"] != nil { window.alphaValue = 1; window.miniaturize(nil) }   // a hidden window for certain
        prepare(web)
        if ProcessInfo.processInfo.environment["CHECK_WHY"] != nil {
            note("window visible \(window.isVisible) occlusion \(window.occlusionState.rawValue) spi \(web.responds(to: NSSelectorFromString("_setWindowOcclusionDetectionEnabled:")))")
        }
        web.load(URLRequest(url: address(page)))
        run(0)
    }

    // ---- joins: frame times of the scene being left while the next one loads, and the memory of both
    private let frameWatch = "window.__fw={max:0,n:0,long:0,t:performance.now()};(function f(){const t=performance.now(),d=t-__fw.t;__fw.t=t;__fw.n++;if(d>__fw.max)__fw.max=d;if(d>50)__fw.long++;requestAnimationFrame(f)})();1"
    func watchMemory() {
        guard memory == nil else { return }
        peak = 0
        memory = Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { [weak self] _ in
            guard let self, let game = self.game else { return }
            let views = [game.web, game.next, game.pre].compactMap { $0 }
            self.peak = max(self.peak, views.reduce(0) { $0 + Check.footprint(Check.pid($1)) })
        }
    }
    func frames(_ view: WKWebView) { view.evaluateJavaScript(frameWatch) { _, _ in } }
    func framesDone(_ view: WKWebView, _ label: String) {
        view.evaluateJavaScript("JSON.stringify(window.__fw||null)") { result, _ in self.note("\(label) \(result ?? "nil") (ms)") }
    }
    func joining(old: WKWebView, new: WKWebView) {
        old.evaluateJavaScript(frameWatch) { _, _ in }
        if memory != nil { return }   // already counting since the preload began
        peak = 0
        memory = Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { [weak self] _ in
            guard let self, let game = self.game else { return }
            let views = [game.web, game.next, game.pre].compactMap { $0 }
            let total = views.reduce(0) { $0 + Check.footprint(Check.pid($1)) }
            self.peak = max(self.peak, total)
        }
    }
    func before(_ old: WKWebView, _ go: @escaping () -> Void) {
        old.evaluateJavaScript("JSON.stringify(window.__fw||null)") { result, _ in
            self.note("JOIN OLD SCENE FRAMES \(result ?? "nil") (ms; max = longest frame while the next scene loaded)")
            go()
        }
    }
    func joined() {
        memory?.invalidate(); memory = nil
        note(String(format: "JOIN MEMORY peak %.0f MB (both scenes), now %.0f MB", peak, Check.footprint(Check.pid(web))))
    }

    // ---- pictures of the window: every view, blended as it is shown at that moment
    private func frame() {
        guard var rec = recording, let game else { return }
        if Date() > rec.until {
            try? rec.lines.joined(separator: "\n").write(toFile: rec.folder + "/frames.txt", atomically: true, encoding: .utf8)
            recording = nil
            return
        }
        let views = game.views                                   // bottom first, the one fading out included
        let alphas = views.map { CGFloat($0.layer?.presentation()?.opacity ?? Float($0.alphaValue)) }
        let ms = Int(Date().timeIntervalSince(rec.started) * 1000)
        let name = String(format: "f%04d.jpg", rec.n)
        rec.n += 1
        rec.lines.append("\(name) \(ms) \(alphas.map { String(format: "%.2f", $0) }.joined(separator: ","))")
        recording = rec
        var shots = [NSImage?](repeating: nil, count: views.count)
        let group = DispatchGroup()
        for (i, view) in views.enumerated() {
            group.enter()
            let config = WKSnapshotConfiguration()
            config.snapshotWidth = 640
            view.takeSnapshot(with: config) { image, _ in shots[i] = image; group.leave() }
        }
        group.notify(queue: .main) {
            let size = NSSize(width: 640, height: 360)
            let out = NSImage(size: size)
            out.lockFocus()
            NSColor.black.setFill(); NSRect(origin: .zero, size: size).fill()
            for (i, shot) in shots.enumerated() { shot?.draw(in: NSRect(origin: .zero, size: size), from: .zero, operation: .sourceOver, fraction: i == 0 ? 1 : alphas[i]) }
            out.unlockFocus()
            if let tiff = out.tiffRepresentation, let bitmap = NSBitmapImageRep(data: tiff),
               let jpeg = bitmap.representation(using: .jpeg, properties: [.compressionFactor: 0.8]) {
                try? jpeg.write(to: URL(fileURLWithPath: rec.folder + "/" + name))
            }
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) { self.frame() }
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
        } else if command.hasPrefix("rec ") {
            let parts = command.split(separator: " ", maxSplits: 2).map(String.init)
            let folder = parts.count > 2 ? parts[2] : "rec"
            try? FileManager.default.createDirectory(atPath: folder, withIntermediateDirectories: true)
            recording = (folder, Date().addingTimeInterval(Double(parts[1]) ?? 10), 0, Date(), [])
            frame()
            next()
        } else if command.hasPrefix("until ") {
            let js = String(command.dropFirst(6)), started = Date()
            func poll() {
                web.evaluateJavaScript("!!(\(js))") { result, _ in
                    if (result as? Bool) == true { self.note(String(format: "UNTIL ok after %.1f s", Date().timeIntervalSince(started))); next() }
                    else if Date().timeIntervalSince(started) > 90 { self.note("UNTIL TIMEOUT \(js.prefix(80))"); next() }
                    else { DispatchQueue.main.asyncAfter(deadline: .now() + 0.2, execute: poll) }
                }
            }
            poll()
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
app.setActivationPolicy(check == nil ? .regular : ProcessInfo.processInfo.environment["CHECK_PROHIBITED"] != nil ? .prohibited : .accessory)
app.delegate = game
app.run()
