import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../../../shared/constants/AppConstants';
import { Logger } from '../../../infrastructure/logger/Logger';

export class AuthLocalDataSource {
  constructor() {
    Logger.info('💾 AuthLocalDataSource initialized');
  }

  async saveToken(token: string): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
    Logger.info('✅ Token saved to AsyncStorage');
  }

  async getToken(): Promise<string | null> {
    const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    Logger.debug('🔍 Token retrieved:', token ? 'exists' : 'null');
    return token;
  }

  async removeToken(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    Logger.info('🗑️ Token removed from AsyncStorage');
  }

  async saveUser(user: any): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(user));
    Logger.info('✅ User data saved');
  }

  async getUser(): Promise<any | null> {
    const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
    return userData ? JSON.parse(userData) : null;
  }

  async removeUser(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEYS.USER_DATA);
    Logger.info('🗑️ User data removed');
  }

  async clearAll(): Promise<void> {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.AUTH_TOKEN,
      STORAGE_KEYS.USER_DATA,
    ]);
    Logger.info('🗑️ All auth data cleared');
  }
}