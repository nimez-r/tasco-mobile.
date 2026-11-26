# Building the tasco. Android APK

## Option A: One-command local build (macOS / Linux / Windows Git Bash)

Prerequisites:
- Node.js 20+
- Java JDK 17+
- Android Studio (with Android SDK installed)

Run from the extracted `tasco-android-kit` folder:

```bash
chmod +x build-apk.sh
./build-apk.sh
```

The generated APK will be output to:
`android/app/build/outputs/apk/debug/app-debug.apk`

For a Play Store signed release build, open the generated `android/` folder in Android Studio (`npx cap open android`) and choose **Build → Generate Signed Bundle / APK**.

---

## Option B: Zero-setup APK using PWABuilder

1. Publish your tasco. app from AI Studio.
2. Open https://www.pwabuilder.com and enter your published tasco. URL:
   `https://ais-pre-opud7slncnbfrhfybihrgn-933759677315.asia-northeast1.run.app`
3. Click **Package for Stores → Android** and download the generated `.apk` / `.aab` package directly.
