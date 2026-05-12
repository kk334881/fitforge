import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra ?? {};

export const Config = {
  GOOGLE_WEB_CLIENT_ID: extra.GOOGLE_WEB_CLIENT_ID || process.env.GOOGLE_WEB_CLIENT_ID || '',
  GOOGLE_IOS_CLIENT_ID: extra.GOOGLE_IOS_CLIENT_ID || process.env.GOOGLE_IOS_CLIENT_ID || '',
  GOOGLE_ANDROID_CLIENT_ID: extra.GOOGLE_ANDROID_CLIENT_ID || process.env.GOOGLE_ANDROID_CLIENT_ID || '',
  ANTHROPIC_API_KEY: extra.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY || '',
  EXERCISE_CATALOG_FEED_URL: extra.EXERCISE_CATALOG_FEED_URL || process.env.EXERCISE_CATALOG_FEED_URL || '',
  APP_NAME: 'FitForge',
  APP_VERSION: Constants.expoConfig?.version || '1.0.0',
  DEFAULT_REST_TIMER_SECS: 90,
  MAX_AI_REQUESTS_PER_DAY: 3,
  AI_CACHE_TTL_DAYS: 7,
  PHOTO_MAX_WIDTH: 1920,
  PHOTO_MAX_HEIGHT: 1080,
  PHOTO_QUALITY: 0.8,
  THUMBNAIL_SIZE: 300,
};
