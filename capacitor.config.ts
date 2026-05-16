import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.dcomm_dev.d_manager',
  appName: 'Dduka Manager',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    GoogleAuth: {
      scopes: ['profile', 'email'],
      serverClientId: '554529056332-t5a079nodo61v7562b79sfcnoj2bmel9.apps.googleusercontent.com',
      clientId: '554529056332-t5a079nodo61v7562b79sfcnoj2bmel9.apps.googleusercontent.com',
      forceCodeForRefreshToken: true,
    },
  },
};

export default config;
