import AsyncStorage from "@react-native-async-storage/async-storage";
import {STORAGE_KEYS} from "../../../shared/constants/AppConstants";
import {Logger} from "../../../infrastructure/logger/Logger";
import {SecureStorage} from "../../../infrastructure/storage/SecureStorage";

export class AuthLocalDataSource {
  constructor() {
    Logger.info("💾 AuthLocalDataSource initialized");
  }

  // ── Token operations (via SecureStorage / Keychain) ──────────────

  async saveToken(token) {
    await SecureStorage.setToken(token);
  }

  async getToken() {
    return await SecureStorage.getToken();
  }

  async removeToken() {
    await SecureStorage.removeToken();
  }

  // ── User data operations (non-sensitive, stays in AsyncStorage) ──

  async saveUser(user) {
    await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(user));
    Logger.info("✅ User data saved");
  }

  async getUser() {
    const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
    return userData ? JSON.parse(userData) : null;
  }

  async removeUser() {
    await AsyncStorage.removeItem(STORAGE_KEYS.USER_DATA);
    Logger.info("🗑️ User data removed");
  }

  async clearAll() {
    // Remove token from Keychain
    await SecureStorage.removeToken();
    // Remove non-sensitive data from AsyncStorage
    await AsyncStorage.removeItem(STORAGE_KEYS.USER_DATA);
    Logger.info("🗑️ All auth data cleared");
  }
}
