import axios from 'axios';
import {API_CONFIG} from '../../shared/constants/ApiConstants';
import {Logger} from '../logger/Logger';
import {AppError} from '../error/AppError';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {STORAGE_KEYS} from '../../shared/constants/AppConstants';
import {SecureStorage} from '../storage/SecureStorage';
import {reset} from '../../presentation/navigation/NavigationService';

export class HttpClient {
  constructor() {
    this.client = axios.create({
      baseURL: API_CONFIG.baseUrl,
      timeout: API_CONFIG.timeout,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
    this.loadTokenFromStorage();
    Logger.info('🌐 HttpClient initialized with baseURL:', API_CONFIG.baseUrl);
  }

  async loadTokenFromStorage() {
    try {
      const token = await SecureStorage.getToken();
      if (token) {
        this.client.defaults.headers.common['Authorization'] =
          `Bearer ${token}`;
        Logger.info('🔐 Token loaded from SecureStorage and set to HttpClient');
      }
    } catch (error) {
      Logger.error('❌ Failed to load token from SecureStorage:', error);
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
            Logger.debug('🔑 Token attached to request');
          } else {
            Logger.debug('⚠️ No token found in SecureStorage');
          }
        } catch (error) {
          Logger.error('❌ Failed to get token:', error);
        }

        Logger.debug('📤 HTTP Request:', {
          method: config.method?.toUpperCase(),
          url: config.url,
          data: config.data,
          hasAuth: !!config.headers?.Authorization,
        });
        return config;
      },
      error => {
        Logger.error('❌ HTTP Request Error:', error);
        return Promise.reject(error);
      },
    );

    // Response interceptor
    this.client.interceptors.response.use(
      response => {
        Logger.debug('📥 HTTP Response:', {
          status: response.status,
          url: response.config.url,
          data: response.data,
        });
        return response.data;
      },
      async error => {
        Logger.error('❌ HTTP Response Error:', {
          status: error.response?.status,
          url: error.config?.url,
          message: error.message,
          data: error.response?.data,
        });

        // Handle 401 Unauthorized - Token expired
        if (error.response?.status === 401) {
          const errorMessage = error.response.data?.message || '';

          // Check if it's a token expired error
          if (
            errorMessage.toLowerCase().includes('token') &&
            (errorMessage.toLowerCase().includes('expired') ||
              errorMessage.toLowerCase().includes('sudah expired'))
          ) {
            Logger.warn(
              '🔒 Token expired, clearing session and redirecting to login',
            );

            // Clear all auth data
            try {
              await SecureStorage.removeToken();
              await AsyncStorage.removeItem(STORAGE_KEYS.USER_DATA);
              this.removeAuthToken();
            } catch (clearError) {
              Logger.error('Failed to clear auth data:', clearError);
            }

            // Navigate to login screen
            reset('Login');

            throw new AppError(
              'Your session has expired. Please log in again.',
              401,
            );
          }

          // Other 401 errors
          const message = errorMessage || 'Unauthorized';
          throw new AppError(message, 401);
        }

        if (error.response) {
          const message = error.response.data?.message || 'Server error';
          throw new AppError(message, error.response.status);
        } else if (error.request) {
          throw new AppError(
            'Network error - unable to connect to server',
            0,
          );
        } else {
          throw new AppError(error.message || 'An error occurred', 0);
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
    this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    Logger.info('🔐 Auth token set');
  }

  removeAuthToken() {
    delete this.client.defaults.headers.common['Authorization'];
    Logger.info('🔓 Auth token removed');
  }
}
