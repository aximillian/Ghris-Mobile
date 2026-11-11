export const APP_CONSTANTS = {
  APP_NAME: "GHRIS",
  VERSION: "1.0.0",
  MIN_PASSWORD_LENGTH: 6,
  OTP_LENGTH: 6,
  OTP_TIMEOUT: 60,
  MAX_PHONE_LENGTH: 15,
  // §3.4: Work Date presensi = hari ini atau maks. 3 hari ke belakang (server
  // menegakkan aturan yang sama). Sabtu/Minggu boleh.
  ATTENDANCE_MAX_BACKDATE_DAYS: 3,
};

export const PAGINATION_CONSTANTS = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [5, 10, 15, 25],
};

export const STORAGE_KEYS = {
  AUTH_TOKEN: "@auth_token",
  USER: "@user",
  USER_DATA: "@user_data",
  ONBOARDING_DONE: "@onboarding_done",
  PAGE_SIZE_PREFERENCE: "@page_size_preference",
  // Android tidak membedakan "belum ditanya" dan "ditolak"; flag ini yang membedakan.
  NOTIFICATION_ASKED: "@notification_asked",
};

export const VALIDATION_MESSAGES = {
  REQUIRED_FIELD: "This field is required",
  INVALID_EMAIL: "Invalid email format",
  PASSWORD_TOO_SHORT: `Password must be at least ${APP_CONSTANTS.MIN_PASSWORD_LENGTH} characters`,
  PASSWORD_MISMATCH: "Passwords do not match",
  INVALID_PHONE: "Invalid phone number",
};
