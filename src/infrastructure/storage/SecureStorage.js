import * as Keychain from 'react-native-keychain';
import {Logger} from '../logger/Logger';

const TOKEN_SERVICE = 'com.ghrismob.auth_token';

/**
 * SecureStorage — wrapper around react-native-keychain
 * for storing sensitive credentials (tokens) in the OS keystore
 * (Android Keystore / iOS Keychain).
 *
 * Non-sensitive data (user profile, preferences) should continue
 * using AsyncStorage via their existing helpers.
 */
export class SecureStorage {
  /**
   * Store the auth token securely.
   */
  static async setToken(token) {
    try {
      await Keychain.setGenericPassword('auth_token', token, {
        service: TOKEN_SERVICE,
        accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK,
      });
      Logger.info('🔐 Token saved to SecureStorage (Keychain)');
    } catch (error) {
      Logger.error('❌ SecureStorage.setToken failed:', error);
      throw error;
    }
  }

  /**
   * Retrieve the auth token.
   * Returns `null` when no token is stored.
   */
  static async getToken() {
    try {
      const credentials = await Keychain.getGenericPassword({
        service: TOKEN_SERVICE,
      });

      if (credentials && credentials.password) {
        Logger.debug('🔍 Token retrieved from SecureStorage');
        return credentials.password;
      }

      Logger.debug('⚠️ No token found in SecureStorage');
      return null;
    } catch (error) {
      Logger.error('❌ SecureStorage.getToken failed:', error);
      return null;
    }
  }

  /**
   * Remove the auth token from secure storage.
   */
  static async removeToken() {
    try {
      await Keychain.resetGenericPassword({service: TOKEN_SERVICE});
      Logger.info('🗑️ Token removed from SecureStorage (Keychain)');
    } catch (error) {
      Logger.error('❌ SecureStorage.removeToken failed:', error);
      throw error;
    }
  }

  /**
   * Check whether a token exists without returning it.
   */
  static async hasToken() {
    const token = await SecureStorage.getToken();
    return token !== null;
  }
}
