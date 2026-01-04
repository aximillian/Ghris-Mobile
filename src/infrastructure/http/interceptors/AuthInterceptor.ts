import { AxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../../../shared/constants/AppConstants';
import { Logger } from '../../logger/Logger';

export const authInterceptor = async (config: AxiosRequestConfig): Promise<AxiosRequestConfig> => {
  try {
    const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
      Logger.debug('🔐 Auth token attached to request');
    }
    
    return config;
  } catch (error) {
    Logger.error('❌ Error in auth interceptor:', error);
    return config;
  }
};