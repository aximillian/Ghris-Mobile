import Config from "react-native-config";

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

// Endpoint push. Fitur lain menulis alamatnya langsung di <fitur>Api.js.
export const API_ENDPOINTS = {
  NOTIFICATION: {
    REGISTER_TOKEN: "/notification/register-token",
    CLEAR_TOKEN: "/notification/clear-token",
  },
};
