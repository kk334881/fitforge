export default {
  expo: {
    name: 'FitForge',
    slug: 'fitforge',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'automatic',
    splash: {
      image: './assets/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#2563EB',
    },
    assetBundlePatterns: ['**/*'],
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.fitforge.app',
      infoPlist: {
        NSCameraUsageDescription: 'FitForge uses the camera to capture workout and progress photos.',
        NSPhotoLibraryUsageDescription: 'FitForge accesses photos for workout journaling.',
      },
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#2563EB',
      },
      package: 'com.fitforge.app',
      permissions: ['CAMERA', 'READ_EXTERNAL_STORAGE', 'WRITE_EXTERNAL_STORAGE'],
    },
    web: {
      favicon: './assets/favicon.png',
    },
    router: false,
    extra: {
      GOOGLE_WEB_CLIENT_ID: process.env.GOOGLE_WEB_CLIENT_ID,
      GOOGLE_IOS_CLIENT_ID: process.env.GOOGLE_IOS_CLIENT_ID,
      GOOGLE_ANDROID_CLIENT_ID: process.env.GOOGLE_ANDROID_CLIENT_ID,
      ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
      EXERCISE_CATALOG_FEED_URL: process.env.EXERCISE_CATALOG_FEED_URL,
    },
    plugins: [
      [
        '@react-native-google-signin/google-signin',
        {
          iosUrlScheme: process.env.GOOGLE_IOS_URL_SCHEME,
        },
      ],
      'expo-secure-store',
      'expo-camera',
      'expo-notifications',
      'expo-image-picker',
      'expo-sqlite',
      'expo-web-browser',
    ],
  },
};
