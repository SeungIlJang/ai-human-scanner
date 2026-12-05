import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.moduseries.humanscanner',
  appName: '모두의 인성측정',
  webDir: 'dist',
  backgroundColor: '#0a0f1c',
  server: {
    androidScheme: 'https',
  },
  // The ad plugin is in the iOS app only. An Android app built with it but without an AdMob app ID in its
  // manifest crashes on launch, so Android keeps this list until it gets an app ID of its own.
  android: {
    includePlugins: ['@capacitor/filesystem', '@capacitor/share', '@capgo/capacitor-updater'],
  },
  plugins: {
    CapacitorUpdater: {
      autoUpdate: false,
    },
  },
}

export default config
