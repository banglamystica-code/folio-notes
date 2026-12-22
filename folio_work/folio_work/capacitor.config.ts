import type { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = {
  appId: 'com.hamim.folionotes',
  appName: 'Folio Notes',
  webDir: 'out',
  server: { androidScheme: 'https' },
  plugins: {
    StatusBar: {
      overlaysWebView: false,
      backgroundColor: '#ffffff',
      style: 'DARK',
    },
  },
};
export default config;
