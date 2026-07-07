export const APP_CONSTANTS = {
  APP_NAME: 'Mobile HRIS',
  VERSION: '1.0.0',
  MIN_PASSWORD_LENGTH: 6,
  OTP_LENGTH: 6,
  OTP_TIMEOUT: 60,
  MAX_PHONE_LENGTH: 15,
};

export const PAGINATION_CONSTANTS = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [5, 10, 15, 25],
};

export const STORAGE_KEYS = {
  AUTH_TOKEN: '@auth_token',
  REFRESH_TOKEN: '@refresh_token',
  USER: '@user',
  USER_DATA: '@user_data',
  ONBOARDING_DONE: '@onboarding_done',
  PAGE_SIZE_PREFERENCE: '@page_size_preference',
  THEME_MODE: '@theme_mode',
};

export const VALIDATION_MESSAGES = {
  REQUIRED_FIELD: 'This field is required',
  INVALID_EMAIL: 'Invalid email format',
  PASSWORD_TOO_SHORT: `Password must be at least ${APP_CONSTANTS.MIN_PASSWORD_LENGTH} characters`,
  PASSWORD_MISMATCH: 'Passwords do not match',
  INVALID_PHONE: 'Invalid phone number',
};
