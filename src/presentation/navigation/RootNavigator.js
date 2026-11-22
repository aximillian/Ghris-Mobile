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

// Tangani sesi habis.
async function handleSessionExpired(message) {
  await stopPushLocal();
  await clearCachedUser();
  reset("Login", {notice: message});
}

// Daftarkan token push.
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

// Efek ini hanya sekali.
function RootNavigator(props) {
  useEffect(() => {
    httpClient.setOnSessionExpired(handleSessionExpired);

    configurePushNotifications();
    const unsubscribeForeground = setupForegroundHandler();
    setupNotificationOpenHandlers();
    registerPushIfLoggedIn();

    // Muat ulang saat app aktif lagi.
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
    <RootStack
      isOnboarded={props.isOnboarded}
      initialAuthRoute={props.initialAuthRoute}
    />
  );
}

export default RootNavigator;
