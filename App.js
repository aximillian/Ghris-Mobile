import React, {useEffect, useState} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import "react-native-gesture-handler";
import {enableScreens} from "react-native-screens";
enableScreens();
import {Text, TextInput} from "react-native";
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from "@react-navigation/native";
import {SafeAreaProvider} from "react-native-safe-area-context";
import RootNavigator from "./src/presentation/navigation/RootNavigator";
import ErrorBoundary from "./src/presentation/components/common/ErrorBoundary";
import {Logger} from "./src/infrastructure/logger/Logger";
import {STORAGE_KEYS} from "./src/shared/constants/AppConstants";
import {ThemeProvider} from "./src/presentation/theme/ThemeContext";
import {useAppTheme} from "./src/presentation/theme/useAppTheme";
import {navigationRef} from "./src/presentation/navigation/NavigationService";
import {SecureStorage} from "./src/infrastructure/storage/SecureStorage";
import {isTokenExpired} from "./src/shared/utils/jwt";
import {ResponsiveProvider} from "./src/presentation/theme/responsive";
import RootStack from "./src/presentation/navigation/RootStack";

// Khusus dev: terbuang dari bundle release.
const DevMultiPreview = __DEV__
  ? require("./src/presentation/dev/DevMultiPreview").default
  : null;

// Ikuti ukuran huruf HP, dengan batas atas.
Text.defaultProps = {...(Text.defaultProps || {}), maxFontSizeMultiplier: 1.3};
TextInput.defaultProps = {
  ...(TextInput.defaultProps || {}),
  maxFontSizeMultiplier: 1.3,
};

// Baca token tersimpan. Hasilnya null kalau gagal dibaca.
async function readSavedToken() {
  try {
    return await SecureStorage.getToken();
  } catch (err) {
    return null;
  }
}

// Warna latar navigasi mengikuti tema aktif.
function ThemedNavigation(props) {
  const theme = useAppTheme();
  let base = DefaultTheme;
  if (theme.isDark) {
    base = DarkTheme;
  }
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: theme.primary,
      background: theme.canvas,
      card: theme.surface,
      text: theme.textPrimary,
      border: theme.border,
    },
  };

  return (
    <NavigationContainer
      ref={props.navigationRef}
      independent={props.independent}
      theme={navigationTheme}>
      {props.children}
    </NavigationContainer>
  );
}

// Kosong selama pengecekan awal, lalu navigasi app.
export default function App() {
  Logger.info("🚀 APP STARTING...");
  const [isOnboarded, setIsOnboarded] = useState(null);
  // Layar awal setelah onboarding.
  const [initialAuthRoute, setInitialAuthRoute] = useState(null);

  // Cek onboarding lalu sesi tersimpan.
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

      // Cek masa berlaku token di HP.
      const token = await readSavedToken();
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
  // Navigasi sendiri untuk tiap frame Preview.
  function renderPreviewFrame() {
    return (
      <ThemedNavigation independent>
        <RootStack
          isOnboarded={isOnboarded}
          initialAuthRoute={initialAuthRoute}
        />
      </ThemedNavigation>
    );
  }

  const app = (
    <ResponsiveProvider>
      <ThemedNavigation navigationRef={navigationRef}>
        <RootNavigator
          isOnboarded={isOnboarded}
          initialAuthRoute={initialAuthRoute}
        />
      </ThemedNavigation>
    </ResponsiveProvider>
  );

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ErrorBoundary>
          {DevMultiPreview ? (
            <DevMultiPreview renderFrame={renderPreviewFrame}>
              {app}
            </DevMultiPreview>
          ) : (
            app
          )}
        </ErrorBoundary>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
