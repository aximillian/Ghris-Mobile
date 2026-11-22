import {Linking, PermissionsAndroid, Platform} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {Logger} from "../logger/Logger";
import {STORAGE_KEYS} from "../../shared/constants/AppConstants";

const PERMISSIONS = PermissionsAndroid.PERMISSIONS;
const RESULTS = PermissionsAndroid.RESULTS;

// Buka halaman izin di Pengaturan HP.
export async function openAppSettings() {
  try {
    await Linking.openSettings();
  } catch (err) {
    Logger.error("❌ Gagal membuka Pengaturan:", err);
  }
}

// Minta izin kamera.
export async function requestCameraPermission() {
  if (Platform.OS !== "android") {
    return "granted";
  }
  try {
    const result = await PermissionsAndroid.request(PERMISSIONS.CAMERA, {
      title: "Camera access",
      message: "GHRIS uses the camera to take photos for your requests.",
      buttonPositive: "Continue",
    });
    if (result === RESULTS.GRANTED) {
      return "granted";
    }
    if (result === RESULTS.NEVER_ASK_AGAIN) {
      return "blocked";
    }
    return "denied";
  } catch (err) {
    Logger.error("❌ requestCameraPermission error:", err);
    return "denied";
  }
}

// Cek izin notifikasi.
export async function checkNotificationPermission() {
  // Android di bawah 13 tidak perlu minta izin notifikasi.
  if (Platform.OS !== "android" || Platform.Version < 33) {
    return "granted";
  }
  const isGranted = await PermissionsAndroid.check(
    PERMISSIONS.POST_NOTIFICATIONS,
  );
  if (isGranted) {
    return "granted";
  }
  const asked = await AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATION_ASKED);
  if (asked === "true") {
    return "denied";
  }
  return "undetermined";
}

// Minta izin notifikasi.
export async function requestNotificationPermission() {
  if (Platform.OS !== "android" || Platform.Version < 33) {
    return true;
  }
  try {
    const result = await PermissionsAndroid.request(
      PERMISSIONS.POST_NOTIFICATIONS,
    );
    await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATION_ASKED, "true");
    return result === RESULTS.GRANTED;
  } catch (err) {
    Logger.error("❌ requestNotificationPermission error:", err);
    return false;
  }
}
