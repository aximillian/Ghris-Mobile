import React, {useEffect, useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import 'react-native-gesture-handler';
import {enableScreens} from 'react-native-screens';
enableScreens();
import {NavigationContainer} from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import RootNavigator from './src/presentation/navigation/RootNavigator';
import ErrorBoundary from './src/presentation/components/common/ErrorBoundary';
import {Logger} from './src/infrastructure/logger/Logger';
import {STORAGE_KEYS} from './src/shared/constants/AppConstants';
import {ThemeProvider} from './src/presentation/theme/ThemeContext';
import {navigationRef} from './src/presentation/navigation/NavigationService';
import {SecureStorage} from './src/infrastructure/storage/SecureStorage';
import {
  configurePushNotifications,
  setupForegroundHandler,
  setupNotificationOpenHandlers,
  registerFcm,
} from './src/services/fcm';

// Inisialisasi DI Container (side-effect import)
import './src/di/container';

export default function App() {
  Logger.info('🚀 APP STARTING...');
  const [isOnboarded, setIsOnboarded] = useState(null);

  useEffect(() => {
    Logger.info('📱 Checking onboarding status...');
    AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_DONE)
      .then(flag => {
        Logger.info('✅ Onboarding flag:', flag);
        setIsOnboarded(flag === 'true');
      })
      .catch(err => {
        Logger.error('❌ Error reading onboarding:', err);
        setIsOnboarded(false);
      });
  }, []);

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
      .catch(err => Logger.error('❌ Error cek token untuk FCM:', err));

    return () => {
      if (unsubscribeForeground) {
        unsubscribeForeground();
      }
    };
  }, []);

  if (isOnboarded === null) {
    Logger.info('⏳ Waiting for onboarding check...');
    return null;
  }

  Logger.info('🎯 Rendering RootNavigator with isOnboarded:', isOnboarded);
  return (
    <ThemeProvider>
      <ErrorBoundary>
        <NavigationContainer ref={navigationRef}>
          <RootNavigator isOnboarded={isOnboarded} />
          <Toast />
        </NavigationContainer>
      </ErrorBoundary>
    </ThemeProvider>
  );
}
