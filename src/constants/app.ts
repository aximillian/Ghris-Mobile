export const API_ENDPOINTS = {
  BASE_URL: 'https://api.ghris.gov.id',
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    PROFILE: '/auth/profile',
  },
  EMPLOYEE: {
    LIST: '/employees',
    DETAIL: '/employees/:id',
    CREATE: '/employees',
    UPDATE: '/employees/:id',
    DELETE: '/employees/:id',
  },
  ATTENDANCE: {
    CHECK_IN: '/attendance/check-in',
    CHECK_OUT: '/attendance/check-out',
    HISTORY: '/attendance/history',
  },
} as const;

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'authToken',
  REFRESH_TOKEN: 'refreshToken',
  USER_DATA: 'userData',
  APP_SETTINGS: 'appSettings',
  THEME: 'theme',
  LANGUAGE: 'language',
  FIRST_LAUNCH: 'firstLaunch',
} as const;

export const PERMISSIONS = {
  CAMERA: 'camera',
  MICROPHONE: 'microphone',
  STORAGE: 'storage',
  LOCATION: 'location',
  NOTIFICATIONS: 'notifications',
} as const;

export const NOTIFICATION_TYPES = {
  INFO: 'info',
  SUCCESS: 'success',
  WARNING: 'warning',
  ERROR: 'error',
} as const;

export const APP_CONFIG = {
  VERSION: '1.0.0',
  BUILD_NUMBER: 1,
  ENVIRONMENT: __DEV__ ? 'development' : 'production',
  API_TIMEOUT: 30000,
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  SUPPORTED_IMAGE_FORMATS: ['jpg', 'jpeg', 'png', 'webp'],
  SUPPORTED_DOCUMENT_FORMATS: ['pdf', 'doc', 'docx', 'xls', 'xlsx'],
} as const;
