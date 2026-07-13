import Config from 'react-native-config';

// Base URL dibaca dari .env (react-native-config) - TIDAK di-hardcode/di-commit.
// Development menggunakan SERVER_URL_API_DEV, production menggunakan
// SERVER_URL_API_PRODUCTION.
const baseUrl = __DEV__
  ? Config.SERVER_URL_API_DEV
  : Config.SERVER_URL_API_PROD;

export const API_CONFIG = {
  baseUrl,
  timeout: 10000,
  uploadTimeout: 60000,
  reportTimeout: 30000,
};

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login-mobile',
    REGISTER: '/auth/register-mobile',
    CHECK_EMAIL: '/auth/check-email',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    VERIFY_OTP: '/auth/verify-otp',
    REQUEST_OTP: '/auth/request-otp',
    REQUEST_RESET_PASSWORD: '/auth/request-reset-password',
    VERIFY_RESET_OTP: '/auth/verify-reset-otp',
    RESET_PASSWORD: '/auth/reset-password',
  },
  ROLE: {
    LIST: '/auth/roles/Mo',
  },
  USER: {
    PROFILE: '/master/users/me',
    UPDATE: '/master/users/update',
    DOCUMENTS: '/master/users/me/documents',
  },
  NOTIFICATION: {
    REGISTER_TOKEN: '/notification/register-token',
    CLEAR_TOKEN: '/notification/clear-token',
  },
};
