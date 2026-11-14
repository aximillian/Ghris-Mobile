// Navigator utama: memasang push dan penanganan sesi habis sekali saat app dibuka, lalu menampilkan RootStack.
import React, {useEffect} from "react";
import {AppState} from "react-native";
import {Logger} from "../../infrastructure/logger/Logger";
import {SecureStorage} from "../../infrastructure/storage/SecureStorage";
import {httpClient} from "../../infrastructure/http/HttpClient";
import {clearCachedUser} from "../../shared/utils/userCache";
import {emitNotificationsChanged} from "../../shared/utils/notificationEvents";
import {
  configurePushNotifications,
  setupForegroundHandler,
  setupNotificationOpenHandlers,
  registerFcm,
  isPushRegistered,
  stopPushLocal,
} from "../../services/fcm";
import {reset} from "./NavigationService";
import RootStack from "./RootStack";

// Sesi habis: lepas push di HP ini, hapus data user, lalu kembali ke Login dengan pesan dari Service.
async function handleSessionExpired(message) {
  await stopPushLocal();
  await clearCachedUser();
  reset("Login", {notice: message});
}

// Daftarkan token push bila user sudah login. registerFcm sendiri yang memeriksa izin.
async function registerPushIfLoggedIn() {
  try {
    const token = await SecureStorage.getToken();
    if (token) {
      await registerFcm();
    }
  } catch (error) {
    Logger.error("Failed to check session for push:", error);
  }
}

// Frame DevMultiPreview hanya merender RootStack supaya efek di sini tidak terpasang berkali-kali.
const RootNavigator = ({isOnboarded, initialAuthRoute}) => {
  useEffect(() => {
    httpClient.setOnSessionExpired(handleSessionExpired);

    configurePushNotifications();
    const unsubscribeForeground = setupForegroundHandler();
    setupNotificationOpenHandlers();
    registerPushIfLoggedIn();

    // App kembali dibuka: lonceng memuat ulang, dan HP didaftarkan kalau izin baru saja diberikan lewat Settings HP.
    const appStateSubscription = AppState.addEventListener("change", state => {
      if (state !== "active") {
        return;
      }
      emitNotificationsChanged();
      if (!isPushRegistered()) {
        registerPushIfLoggedIn();
      }
    });

    return () => {
      if (unsubscribeForeground) {
        unsubscribeForeground();
      }
      appStateSubscription.remove();
    };
  }, []);

  return (
    <RootStack isOnboarded={isOnboarded} initialAuthRoute={initialAuthRoute} />
  );
};

export default RootNavigator;
