// Simpan dan baca profil user yang login di HP, supaya layar bisa tampil sebelum data dari Service datang.
import AsyncStorage from "@react-native-async-storage/async-storage";
import {STORAGE_KEYS} from "../constants/AppConstants";
import {Logger} from "../../infrastructure/logger/Logger";

// Baca profil tersimpan. Hasilnya null kalau belum ada atau gagal dibaca.
export async function readCachedUser() {
  try {
    const text = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
    if (!text) {
      return null;
    }
    return JSON.parse(text);
  } catch (error) {
    Logger.error("Failed to read cached user:", error);
    return null;
  }
}

// Hapus profil tersimpan, dipakai saat logout dan sesi habis.
export async function clearCachedUser() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.USER_DATA);
  } catch (error) {
    Logger.error("Failed to clear cached user:", error);
  }
}

// Simpan profil. Layar lain (Home, Settings, penentu tab Lead/Talent) membaca dari sini.
export async function saveCachedUser(user) {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(user));
  } catch (error) {
    Logger.error("Failed to save cached user:", error);
  }
}
