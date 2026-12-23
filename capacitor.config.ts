import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.gaurav.lifecraft',
  appName: 'LifeCraft',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
