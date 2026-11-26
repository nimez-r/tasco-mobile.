// Capacitor configuration for building a native Android APK wrapper locally
// Run locally with Android Studio / JDK installed:
//   npm run build
//   npm install @capacitor/core @capacitor/cli @capacitor/android
//   npx cap add android && npx cap sync android && npx cap open android

const config = {
  appId: 'lk.tasco.app',
  appName: 'tasco.',
  webDir: 'dist',
  server: {
    // Point to your deployed tasco. backend URL when packaging the APK so /api/* routes resolve
    url: 'https://ais-pre-opud7slncnbfrhfybihrgn-933759677315.asia-northeast1.run.app',
    cleartext: false,
  },
  android: {
    backgroundColor: '#0A0A0A',
  },
};

export default config;
