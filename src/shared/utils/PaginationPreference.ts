import AsyncStorage from '@react-native-async-storage/async-storage';
import { PAGINATION_CONSTANTS, STORAGE_KEYS } from '../constants/AppConstants';
import { Logger } from '../../infrastructure/logger/Logger';

export class PaginationPreference {
  static async getPageSize(): Promise<number> {
    try {
      const savedSize = await AsyncStorage.getItem(STORAGE_KEYS.PAGE_SIZE_PREFERENCE);
      if (savedSize) {
        return parseInt(savedSize, 10);
      }
      return PAGINATION_CONSTANTS.DEFAULT_PAGE_SIZE;
    } catch (error) {
      Logger.error('Failed to get page size preference:', error);
      return PAGINATION_CONSTANTS.DEFAULT_PAGE_SIZE;
    }
  }

  static async setPageSize(size: number): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.PAGE_SIZE_PREFERENCE, size.toString());
      Logger.info('Page size preference saved:', size);
    } catch (error) {
      Logger.error('Failed to save page size preference:', error);
    }
  }
}
