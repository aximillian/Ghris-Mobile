import axios from "axios";
import {API_CONFIG} from "../../shared/constants/ApiConstants";
import {Logger} from "../logger/Logger";
import {ApiLogger} from "../logger/ApiLogger";
import {AppError} from "../error/AppError";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {STORAGE_KEYS} from "../../shared/constants/AppConstants";
import {SecureStorage} from "../storage/SecureStorage";
import {reset} from "../../presentation/navigation/NavigationService";

// Field yang tidak boleh muncul di log (password, token, OTP, dll).
const SENSITIVE_KEYS = [
  "password",
  "oldpassword",
  "newpassword",
  "userpassword",
  "otp",
  "token",
  "fcmtoken",
  "usersignbase64",
  "authorization",
];

function redact(value) {
  if (!value || typeof value !== "object") {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(redact);
  }
  // FormData: jangan coba serialisasi, cukup tandai
  if (typeof value.getParts === "function" || value._parts) {
    return "[FormData]";
  }
  const out = {};
  for (const k of Object.keys(value)) {
    out[k] = SENSITIVE_KEYS.includes(k.toLowerCase())
      ? "***"
      : redact(value[k]);
  }
  return out;
}

function elapsed(config) {
  const startedAt = config?.metadata?.startedAt;
  return startedAt ? Date.now() - startedAt : undefined;
}

export class HttpClient {
  constructor() {
    this.client = axios.create({
      baseURL: API_CONFIG.baseUrl,
      timeout: API_CONFIG.timeout,
      headers: {
        "Content-Type": "application/json",
      },
    });

    this.setupInterceptors();
    this.loadTokenFromStorage();
    ApiLogger.info(`HttpClient siap — baseURL ${API_CONFIG.baseUrl}`);
  }

  async loadTokenFromStorage() {
    try {
      const token = await SecureStorage.getToken();
      if (token) {
        this.client.defaults.headers.common.Authorization = `Bearer ${token}`;
        ApiLogger.info("Token dari Keychain dipasang ke HttpClient");
      }
    } catch (error) {
      Logger.error("❌ Failed to load token from SecureStorage:", error);
    }
  }

  setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      async config => {
        // Always get fresh token from SecureStorage (Keychain)
        try {
          const token = await SecureStorage.getToken();
          if (token) {
            config.headers = config.headers || {};
            config.headers.Authorization = `Bearer ${token}`;
          }
        } catch (error) {
          Logger.error("❌ Failed to get token:", error);
        }

        // Log API ke terminal `npm run log:android`, bukan ke Metro (ApiLogger).
        config.metadata = {startedAt: Date.now()};
        ApiLogger.request({
          method: config.method?.toUpperCase(),
          url: config.url,
          data: redact(config.data),
          hasAuth: !!config.headers?.Authorization,
        });
        return config;
      },
      error => {
        ApiLogger.error({message: error.message});
        return Promise.reject(error);
      },
    );

    // Response interceptor
    this.client.interceptors.response.use(
      async response => {
        ApiLogger.response({
          method: response.config.method?.toUpperCase(),
          url: response.config.url,
          status: response.status,
          durationMs: elapsed(response.config),
          data: redact(response.data),
        });
        return response.data;
      },
      async error => {
        ApiLogger.error({
          method: error.config?.method?.toUpperCase(),
          url: error.config?.url,
          status: error.response?.status,
          durationMs: elapsed(error.config),
          message: error.message,
          data: redact(error.response?.data),
        });

        // Handle 401 Unauthorized - sesi tidak lagi valid (token expired, ATAU
        // akun sudah dinonaktifkan/dihapus di backend sejak sesi ini dibuat).
        if (error.response?.status === 401) {
          const errorMessage = error.response.data?.message || "";
          const isUserInactive = errorMessage
            .toLowerCase()
            .includes("tidak aktif");
          // Di endpoint ber-sesi, server hanya mengirim 401 bila sesi tidak
          // berlaku lagi (kedaluwarsa, akun nonaktif, ganti/reset password,
          // atau JWT_SECRET server berganti) — jadi tidak perlu mencocokkan
          // teks pesannya. Endpoint auth publik dikecualikan: 401 di login
          // berarti password salah, bukan sesi berakhir.
          const url = error.config?.url || "";
          const isPublicAuth = /\/auth\/(?!logout)/.test(url);
          const hadSession = !!error.config?.headers?.Authorization;

          if (hadSession && !isPublicAuth) {
            ApiLogger.info(
              `Sesi tidak valid → logout & ke Login: ${errorMessage}`,
            );

            // Clear all auth data
            try {
              await SecureStorage.removeToken();
              await AsyncStorage.removeItem(STORAGE_KEYS.USER_DATA);
              this.removeAuthToken();
            } catch (clearError) {
              Logger.error("Failed to clear auth data:", clearError);
            }

            // Navigate to login screen
            reset("Login");

            throw new AppError(
              isUserInactive
                ? "Akun Anda sudah tidak aktif. Silakan hubungi admin."
                : "Your session has expired. Please log in again.",
              401,
            );
          }

          // Other 401 errors
          const message = errorMessage || "Unauthorized";
          throw AppError.unauthorized(message);
        }

        if (error.response) {
          const message = error.response.data?.message || "Server error";
          throw AppError.fromHttpStatus(message, error.response.status);
        } else if (error.request) {
          throw AppError.network("Network error - unable to connect to server");
        } else {
          throw AppError.network(error.message || "An error occurred");
        }
      },
    );
  }

  async get(url, config) {
    return this.client.get(url, config);
  }

  async post(url, data, config) {
    return this.client.post(url, data, config);
  }

  async put(url, data, config) {
    return this.client.put(url, data, config);
  }

  async patch(url, data, config) {
    return this.client.patch(url, data, config);
  }

  async delete(url, config) {
    return this.client.delete(url, config);
  }

  setAuthToken(token) {
    this.client.defaults.headers.common.Authorization = `Bearer ${token}`;
    ApiLogger.info("Token sesi dipasang");
  }

  removeAuthToken() {
    delete this.client.defaults.headers.common.Authorization;
    ApiLogger.info("Token sesi dilepas");
  }
}
