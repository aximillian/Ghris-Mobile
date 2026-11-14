import {Linking, PermissionsAndroid, Platform} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {Logger} from "../logger/Logger";
import {STORAGE_KEYS} from "../../shared/constants/AppConstants";

const P = PermissionsAndroid.PERMISSIONS;
const R = PermissionsAndroid.RESULTS;

// Membuka halaman izin aplikasi di Pengaturan HP (untuk izin yang diblokir).
export function openAppSettings() {
  Linking.openSettings().catch(err =>
    Logger.error("❌ Gagal membuka Pengaturan:", err),
  );
}

// Kamera: hasil 'granted' | 'denied' (boleh ditanya lagi) | 'blocked' (hanya lewat Pengaturan).
export async function requestCameraPermission() {
  if (Platform.OS !== "android") {
    return "granted";
  }
  try {
    const res = await PermissionsAndroid.request(P.CAMERA, {
      title: "Camera access",
      message: "GHRIS uses the camera to take photos for your requests.",
      buttonPositive: "Continue",
    });
    if (res === R.GRANTED) {
      return "granted";
    }
    return res === R.NEVER_ASK_AGAIN ? "blocked" : "denied";
  } catch (err) {
    Logger.error("❌ requestCameraPermission error:", err);
    return "denied";
  }
}

// Notifikasi, hanya memeriksa (tanpa dialog): 'granted' | 'undetermined' | 'denied'.
// Android < 13 tidak butuh izin runtime untuk notifikasi.
export async function checkNotificationPermission() {
  if (Platform.OS !== "android" || Platform.Version < 33) {
    return "granted";
  }
  if (await PermissionsAndroid.check(P.POST_NOTIFICATIONS)) {
    return "granted";
  }
  const asked = await AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATION_ASKED);
  return asked === "true" ? "denied" : "undetermined";
}

// Notifikasi, menampilkan dialog sistem; dipanggil hanya dari useNotificationPrompt.
export async function requestNotificationPermission() {
  if (Platform.OS !== "android" || Platform.Version < 33) {
    return true;
  }
  try {
    const res = await PermissionsAndroid.request(P.POST_NOTIFICATIONS);
    await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATION_ASKED, "true");
    return res === R.GRANTED;
  } catch (err) {
    Logger.error("❌ requestNotificationPermission error:", err);
    return false;
  }
}
