// Nilai tetap aplikasi: nama dan versi, ukuran halaman daftar, dan kunci penyimpanan di HP.
export const APP_CONSTANTS = {
  APP_NAME: "GHRIS",
  VERSION: "1.0.0",
};

export const PAGINATION_CONSTANTS = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [5, 10, 15, 25],
};

export const STORAGE_KEYS = {
  USER_DATA: "@user_data",
  ONBOARDING_DONE: "@onboarding_done",
  PAGE_SIZE_PREFERENCE: "@page_size_preference",
  // Android tidak membedakan "belum ditanya" dan "ditolak"; flag ini yang membedakan.
  NOTIFICATION_ASKED: "@notification_asked",
};
