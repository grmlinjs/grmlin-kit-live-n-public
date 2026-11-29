# mobile-app/

Turning a Grmlin app into an iPhone and Android app.

| Folder | What goes in it |
| --- | --- |
| `capacitor/` | Wrap the existing web app (SPA build) in a native shell. Fastest route: one codebase |
| `expo/` | A React Native app that talks to the same `/api` (API keys or sessions). More native, more work |
| `apple/` | App Store Connect: developer account, certificates, TestFlight, review notes, screenshots |
| `google/` | Google Play Console: developer account, signing keys, internal testing, store listing |

Each gets a starter kit and a guide. Things both routes need from the app: a stable public API
(`/api/docs`), sign-in that works outside a browser cookie (API keys or bearer tokens), push
notifications, and deep links back into `/space/<slug>/…`.
