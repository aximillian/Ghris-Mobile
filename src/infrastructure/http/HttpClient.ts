import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import { API_CONFIG } from '../../shared/constants/ApiConstants';
import { Logger } from '../logger/Logger';
import { AppError } from '../error/AppError';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../../shared/constants/AppConstants';

export class HttpClient {
  private client: AxiosInstance;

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

  private async loadTokenFromStorage() {
    try {
      const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      if (token) {
        this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        Logger.info('🔐 Token loaded from storage and set to HttpClient');
      }
    } catch (error) {
      Logger.error('❌ Failed to load token from storage:', error);
    }
  }

  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      async (config) => {
        // Always get fresh token from AsyncStorage
        try {
          const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
          if (token) {
            config.headers = config.headers || {};
            config.headers.Authorization = `Bearer ${token}`;
            Logger.debug('🔑 Token attached to request');
          } else {
            Logger.debug('⚠️ No token found in storage');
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
      (error: AxiosError) => {
        Logger.error('❌ HTTP Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => {
        Logger.debug('📥 HTTP Response:', {
          status: response.status,
          url: response.config.url,
          data: response.data,
        });
        return response.data;
      },
      (error: AxiosError) => {
        Logger.error('❌ HTTP Response Error:', {
          status: error.response?.status,
          url: error.config?.url,
          message: error.message,
          data: error.response?.data,
        });

        if (error.response) {
          const message = (error.response.data as any)?.message || 'Server error';
          throw new AppError(message, error.response.status);
        } else if (error.request) {
          throw new AppError('Network error - tidak dapat terhubung ke server', 0);
        } else {
          throw new AppError(error.message || 'Terjadi kesalahan', 0);
        }
      }
    );
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.client.get(url, config);
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.client.post(url, data, config);
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.client.put(url, data, config);
  }

  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.client.patch(url, data, config);
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.client.delete(url, config);
  }

  setAuthToken(token: string) {
    this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    Logger.info('🔐 Auth token set');
  }

  removeAuthToken() {
    delete this.client.defaults.headers.common['Authorization'];
    Logger.info('🔓 Auth token removed');
  }
}