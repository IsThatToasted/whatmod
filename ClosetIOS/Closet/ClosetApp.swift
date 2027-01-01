import SwiftUI
import WebKit
import SafariServices

@main
struct ClosetApp: App {
    var body: some Scene {
        WindowGroup { ClosetScreen() }
    }
}

struct ClosetScreen: View {
    @State private var failed = false
    @State private var reload = 0
    var body: some View {
        ZStack {
            ClosetWeb(failed: $failed, reload: reload)
            if failed {
                VStack(spacing: 16) {
                    Image(systemName: "wifi.slash").font(.largeTitle)
                    Text("Unable to open your closet").font(.headline)
                    Text("Check your connection and try again.").foregroundStyle(.secondary)
                    Button("Try again") { failed = false; reload += 1 }.buttonStyle(.borderedProminent)
                }.padding(24).background(.regularMaterial, in: RoundedRectangle(cornerRadius: 20))
            }
        }
    }
}

struct ClosetWeb: UIViewRepresentable {
    @Binding var failed: Bool
    var reload: Int
    static let home = URL(string: "https://whatmod.com/cmfrt/")!
    func makeCoordinator() -> Coordinator { Coordinator(self) }
    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.allowsInlineMediaPlayback = true
        let web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = context.coordinator
        web.uiDelegate = context.coordinator
        web.allowsBackForwardNavigationGestures = true
        web.scrollView.keyboardDismissMode = .interactive
        web.load(URLRequest(url: Self.home))
        return web
    }
    func updateUIView(_ web: WKWebView, context: Context) {
        context.coordinator.parent = self
        if context.coordinator.lastReload != reload {
            context.coordinator.lastReload = reload
            web.load(URLRequest(url: Self.home))
        }
    }
    class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate {
        var parent: ClosetWeb
        var lastReload = 0
        init(_ parent: ClosetWeb) { self.parent = parent }
        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { parent.failed = false }
        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            if (error as NSError).code != NSURLErrorCancelled { parent.failed = true }
        }
        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }
        func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
            if action.targetFrame == nil, let url = action.request.url {
                if url.host == "whatmod.com" { webView.load(action.request) }
                else if url.scheme == "https" || url.scheme == "http" { UIApplication.shared.open(url) }
            }
            return nil
        }
        func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
            let alert = UIAlertController(title: "Our Closet", message: message, preferredStyle: .alert)
            alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
            if let vc = presenter(webView) { vc.present(alert, animated: true) } else { completionHandler() }
        }
        func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
            let alert = UIAlertController(title: "Our Closet", message: message, preferredStyle: .alert)
            alert.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(false) })
            alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
            if let vc = presenter(webView) { vc.present(alert, animated: true) } else { completionHandler(false) }
        }
        func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String, defaultText: String?, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
            let alert = UIAlertController(title: "Our Closet", message: prompt, preferredStyle: .alert)
            alert.addTextField { $0.text = defaultText }
            alert.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(nil) })
            alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(alert.textFields?.first?.text) })
            if let vc = presenter(webView) { vc.present(alert, animated: true) } else { completionHandler(nil) }
        }
        private func presenter(_ webView: WKWebView) -> UIViewController? {
            var vc = webView.window?.rootViewController
            while let next = vc?.presentedViewController { vc = next }
            return vc
        }
    }
}
