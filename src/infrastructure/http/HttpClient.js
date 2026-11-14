// Penghubung ke Service: memasang token login, mencatat log API, dan mengubah balasan gagal jadi AppError.
import axios from "axios";
import {API_CONFIG} from "../../shared/constants/ApiConstants";
import {Logger} from "../logger/Logger";
import {ApiLogger} from "../logger/ApiLogger";
import {AppError, NETWORK_MESSAGE, SERVER_MESSAGE} from "../error/AppError";
import {SecureStorage} from "../storage/SecureStorage";

// Isian yang tidak boleh muncul di log, contoh password dan token.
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

// Salin data untuk log dengan isian rahasia diganti "***".
function redact(value) {
  if (!value || typeof value !== "object") {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(redact);
  }
  // FormData tidak perlu diuraikan, cukup ditandai.
  if (typeof value.getParts === "function" || value._parts) {
    return "[FormData]";
  }
  const result = {};
  for (const key of Object.keys(value)) {
    if (SENSITIVE_KEYS.includes(key.toLowerCase())) {
      result[key] = "***";
    } else {
      result[key] = redact(value[key]);
    }
  }
  return result;
}

// Lama request dalam milidetik, untuk log.
function elapsed(config) {
  if (!config || !config.metadata) {
    return undefined;
  }
  return Date.now() - config.metadata.startedAt;
}

// Metode HTTP huruf besar untuk log, contoh "POST".
function methodOf(config) {
  if (!config || !config.method) {
    return undefined;
  }
  return config.method.toUpperCase();
}

// Cek request ini membawa token login.
function hasAuthHeader(config) {
  if (!config || !config.headers) {
    return false;
  }
  return Boolean(config.headers.Authorization);
}

// Endpoint auth tanpa login. Di sini 401 berarti salah email/password, bukan sesi habis.
function isPublicAuthUrl(url) {
  if (!url) {
    return false;
  }
  return /\/auth\/(?!logout)/.test(url);
}

// Ubah balasan gagal dari axios jadi AppError dengan teks yang tepat.
function toAppError(error) {
  // Tidak ada balasan sama sekali: internet putus atau batas waktu habis.
  if (!error.response) {
    return AppError.network(NETWORK_MESSAGE);
  }

  const status = error.response.status;
  const data = error.response.data;

  // Balasan bukan JSON dari Service, contoh halaman error Cloudflare saat tunnel mati.
  if (!data || typeof data !== "object") {
    if (status >= 500) {
      return AppError.network(NETWORK_MESSAGE);
    }
    return AppError.fromHttpStatus(SERVER_MESSAGE, status);
  }

  let message = SERVER_MESSAGE;
  if (data.message) {
    message = data.message;
  }
  let fieldErrors = null;
  if (data.errors && typeof data.errors === "object") {
    fieldErrors = data.errors;
  }
  return AppError.fromHttpStatus(message, status, fieldErrors);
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
    // Fungsi yang dijalankan saat sesi habis. Didaftarkan dari luar lewat setOnSessionExpired.
    this.onSessionExpired = null;
    // Penanda supaya beberapa request 401 yang datang bersamaan hanya memicu sekali.
    this.sessionEnding = false;

    this.setupInterceptors();
    this.loadTokenFromStorage();
    ApiLogger.info(`HttpClient siap — baseURL ${API_CONFIG.baseUrl}`);
  }

  // Pasang token yang tersimpan saat aplikasi dibuka.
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

  // Daftarkan fungsi untuk sesi habis, contoh: lepas push, hapus data user, lalu ke Login.
  setOnSessionExpired(handler) {
    this.onSessionExpired = handler;
  }

  // Jalankan penanganan sesi habis sekali saja.
  async endSession(message) {
    if (this.sessionEnding) {
      return;
    }
    this.sessionEnding = true;
    ApiLogger.info(`Sesi tidak berlaku lagi → ke Login: ${message}`);
    this.removeAuthToken();
    try {
      await SecureStorage.removeToken();
    } catch (error) {
      Logger.error("Failed to remove token:", error);
    }
    if (this.onSessionExpired) {
      try {
        await this.onSessionExpired(message);
      } catch (error) {
        Logger.error("Session expired handler failed:", error);
      }
    }
  }

  setupInterceptors() {
    // Sebelum request: pasang token terbaru dan catat log.
    this.client.interceptors.request.use(
      async config => {
        try {
          const token = await SecureStorage.getToken();
          if (token) {
            if (!config.headers) {
              config.headers = {};
            }
            config.headers.Authorization = `Bearer ${token}`;
          }
        } catch (error) {
          Logger.error("❌ Failed to get token:", error);
        }

        // Log API tampil di terminal `npm run log:android`, bukan di Metro.
        config.metadata = {startedAt: Date.now()};
        ApiLogger.request({
          method: methodOf(config),
          url: config.url,
          data: redact(config.data),
          hasAuth: hasAuthHeader(config),
        });
        return config;
      },
      error => {
        ApiLogger.error({message: error.message});
        return Promise.reject(error);
      },
    );

    // Setelah balasan: kembalikan isi balasan, atau ubah kegagalan jadi AppError.
    this.client.interceptors.response.use(
      async response => {
        ApiLogger.response({
          method: methodOf(response.config),
          url: response.config.url,
          status: response.status,
          durationMs: elapsed(response.config),
          data: redact(response.data),
        });
        return response.data;
      },
      async error => {
        const config = error.config;
        let url;
        if (config) {
          url = config.url;
        }
        let status;
        let data;
        if (error.response) {
          status = error.response.status;
          data = error.response.data;
        }
        ApiLogger.error({
          method: methodOf(config),
          url: url,
          status: status,
          durationMs: elapsed(config),
          message: error.message,
          data: redact(data),
        });

        const appError = toAppError(error);

        // 401 di endpoint yang butuh login berarti sesi sudah tidak berlaku.
        if (status === 401 && hasAuthHeader(config) && !isPublicAuthUrl(url)) {
          await this.endSession(appError.message);
        }

        throw appError;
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

  // Pasang token setelah login. Sesi baru dimulai, jadi penanda sesi habis dibuka lagi.
  setAuthToken(token) {
    this.client.defaults.headers.common.Authorization = `Bearer ${token}`;
    this.sessionEnding = false;
    ApiLogger.info("Token sesi dipasang");
  }

  removeAuthToken() {
    delete this.client.defaults.headers.common.Authorization;
    ApiLogger.info("Token sesi dilepas");
  }
}

// Satu HttpClient untuk seluruh aplikasi. Berkas <fitur>Api.js meng-import ini langsung.
export const httpClient = new HttpClient();
