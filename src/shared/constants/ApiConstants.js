import Config from "react-native-config";

// Alamat Service dari .env.
let baseUrl = Config.SERVER_URL_API_PROD;
if (__DEV__) {
  baseUrl = Config.SERVER_URL_API_DEV;
}

export const API_CONFIG = {
  baseUrl: baseUrl,
  timeout: 10000,
  uploadTimeout: 60000,
  reportTimeout: 30000,
};

// Endpoint push.
export const API_ENDPOINTS = {
  NOTIFICATION: {
    REGISTER_TOKEN: "/notification/register-token",
    CLEAR_TOKEN: "/notification/clear-token",
  },
};
