# Our Closet for iOS
Native SwiftUI / WKWebView wrapper for https://whatmod.com/cmfrt/. Uses persistent WebKit storage and the existing online account/backend. Website changes appear without rebuilding. Internet required. iOS 16+.
## Build
Run the Our Closet iOS Unsigned IPA workflow in GitHub Actions. Pushes to this directory also trigger it. Download Closet-unsigned-IPA, extract the IPA and sign/install using Sideloadly or another compatible signing tool. No signing secrets are required for CI. Google OAuth may reject embedded webviews; test authentication on device before relying on it. Safari sessions are not shared automatically with WKWebView.
