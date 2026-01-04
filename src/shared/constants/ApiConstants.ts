import Config from 'react-native-config';
import { Platform } from 'react-native';

export const API_CONFIG = {
  baseUrl: __DEV__ 
    ? 'http://192.168.0.102:5000'
    : 'https://ghrisservice-production.up.railway.app',  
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
    PROFILE: '/user/profile',
    UPDATE: '/user/update',
  },
};