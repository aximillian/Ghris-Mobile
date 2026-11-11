import React, {useEffect} from "react";
import {Logger} from "../../infrastructure/logger/Logger";
import {SecureStorage} from "../../infrastructure/storage/SecureStorage";
import {
  configurePushNotifications,
  setupForegroundHandler,
  setupNotificationOpenHandlers,
  registerFcm,
} from "../../services/fcm";
import RootStack from "./RootStack";

// Navigator utama aplikasi: memasang efek global sekali (push notification),
// lalu merender RootStack. Frame DevMultiPreview hanya merender RootStack
// supaya efek ini tidak terpasang berkali-kali.
const RootNavigator = ({isOnboarded, initialAuthRoute}) => {
  // Setup push notification (Android) sekali saat app start.
  useEffect(() => {
    configurePushNotifications();
    const unsubscribeForeground = setupForegroundHandler();
    setupNotificationOpenHandlers();

    // Daftarkan FCM token bila user sudah login saat app dibuka.
    SecureStorage.getToken()
      .then(token => {
        if (token) {
          registerFcm();
        }
      })
      .catch(err => Logger.error("❌ Error cek token untuk FCM:", err));

    return () => {
      if (unsubscribeForeground) {
        unsubscribeForeground();
      }
    };
  }, []);

  return (
    <RootStack isOnboarded={isOnboarded} initialAuthRoute={initialAuthRoute} />
  );
};

export default RootNavigator;
