import React, {useEffect, useState} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import "react-native-gesture-handler";
import {enableScreens} from "react-native-screens";
enableScreens();
import {Text, TextInput} from "react-native";
import {NavigationContainer} from "@react-navigation/native";
import {SafeAreaProvider} from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import RootNavigator from "./src/presentation/navigation/RootNavigator";
import ErrorBoundary from "./src/presentation/components/common/ErrorBoundary";
import {Logger} from "./src/infrastructure/logger/Logger";
import {STORAGE_KEYS} from "./src/shared/constants/AppConstants";
import {ThemeProvider} from "./src/presentation/theme/ThemeContext";
import {navigationRef} from "./src/presentation/navigation/NavigationService";
import {SecureStorage} from "./src/infrastructure/storage/SecureStorage";
import {isTokenExpired} from "./src/shared/utils/jwt";
import {ResponsiveProvider} from "./src/presentation/theme/responsive";
import RootStack from "./src/presentation/navigation/RootStack";

// Khusus dev: terbuang dari bundle release (lihat RANCANGAN-SISTEM §5).
const DevMultiPreview = __DEV__
  ? require("./src/presentation/dev/DevMultiPreview").default
  : null;

// Hormati font scale OS (A §5) tetapi batasi agar layout tidak pecah di
// pengaturan teks terbesar.
Text.defaultProps = {...(Text.defaultProps || {}), maxFontSizeMultiplier: 1.3};
TextInput.defaultProps = {
  ...(TextInput.defaultProps || {}),
  maxFontSizeMultiplier: 1.3,
};

export default function App() {
  Logger.info("🚀 APP STARTING...");
  const [isOnboarded, setIsOnboarded] = useState(null);
  // Layar awal setelah onboarding: 'Login' atau 'Home' (session restore).
  const [initialAuthRoute, setInitialAuthRoute] = useState(null);

  useEffect(() => {
    async function bootstrap() {
      Logger.info("📱 Checking onboarding status...");
      let onboarded = false;
      try {
        const flag = await AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_DONE);
        Logger.info("✅ Onboarding flag:", flag);
        onboarded = flag === "true";
      } catch (err) {
        Logger.error("❌ Error reading onboarding:", err);
      }
      setIsOnboarded(onboarded);

      if (!onboarded) {
        // Splash/Onboarding flow akan menuju Login sendiri.
        setInitialAuthRoute("Login");
        return;
      }

      // Onboarding sudah selesai: cek apakah ada sesi tersimpan yang masih
      // valid (cek expiry JWT lokal saja, sama seperti CMS — lihat
      // GhrisCms/src/stores/UserStore.js) supaya user tidak perlu login
      // ulang tiap buka app. Kalau akun ternyata sudah dinonaktifkan di
      // backend, itu akan ketahuan & di-force-logout otomatis saat request
      // API pertama gagal 401 (lihat HttpClient.js).
      const token = await SecureStorage.getToken().catch(() => null);
      if (token && !isTokenExpired(token)) {
        Logger.info("✅ Sesi tersimpan masih valid, langsung ke Home");
        setInitialAuthRoute("Home");
      } else {
        setInitialAuthRoute("Login");
      }
    }

    bootstrap();
  }, []);

  if (isOnboarded === null || initialAuthRoute === null) {
    Logger.info("⏳ Waiting for onboarding/session check...");
    return null;
  }

  Logger.info(
    "🎯 Rendering RootNavigator with isOnboarded:",
    isOnboarded,
    "initialAuthRoute:",
    initialAuthRoute,
  );
  const app = (
    <ResponsiveProvider>
      <NavigationContainer ref={navigationRef}>
        <RootNavigator
          isOnboarded={isOnboarded}
          initialAuthRoute={initialAuthRoute}
        />
      </NavigationContainer>
    </ResponsiveProvider>
  );

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ErrorBoundary>
          {DevMultiPreview ? (
            <DevMultiPreview
              renderFrame={() => (
                // Container independen tanpa navigationRef global; RootStack
                // saja (tanpa efek FCM) agar tiap frame bernavigasi sendiri.
                <NavigationContainer independent>
                  <RootStack
                    isOnboarded={isOnboarded}
                    initialAuthRoute={initialAuthRoute}
                  />
                </NavigationContainer>
              )}>
              {app}
            </DevMultiPreview>
          ) : (
            app
          )}
          {/* Di luar overlay supaya toast dari frame mana pun tetap terlihat. */}
          <Toast />
        </ErrorBoundary>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
