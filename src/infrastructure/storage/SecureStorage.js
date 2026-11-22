import * as Keychain from "react-native-keychain";
import {Logger} from "../logger/Logger";

const TOKEN_SERVICE = "com.ghrismob.auth_token";

// Baca, simpan, dan hapus token login.
export class SecureStorage {
  // Simpan token setelah login.
  static async setToken(token) {
    try {
      await Keychain.setGenericPassword("auth_token", token, {
        service: TOKEN_SERVICE,
        accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK,
      });
      Logger.info("🔐 Token saved to SecureStorage (Keychain)");
    } catch (error) {
      Logger.error("❌ SecureStorage.setToken failed:", error);
      throw error;
    }
  }

  // Ambil token. Hasilnya null kalau belum ada.
  static async getToken() {
    try {
      const credentials = await Keychain.getGenericPassword({
        service: TOKEN_SERVICE,
      });

      if (credentials && credentials.password) {
        Logger.debug("🔍 Token retrieved from SecureStorage");
        return credentials.password;
      }

      Logger.debug("⚠️ No token found in SecureStorage");
      return null;
    } catch (error) {
      Logger.error("❌ SecureStorage.getToken failed:", error);
      return null;
    }
  }

  // Hapus token saat logout atau sesi habis.
  static async removeToken() {
    try {
      await Keychain.resetGenericPassword({service: TOKEN_SERVICE});
      Logger.info("🗑️ Token removed from SecureStorage (Keychain)");
    } catch (error) {
      Logger.error("❌ SecureStorage.removeToken failed:", error);
      throw error;
    }
  }
}
