import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import 'react-native-gesture-handler';
import { enableScreens } from 'react-native-screens';
enableScreens();
import { NavigationContainer } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import RootNavigator from './src/presentation/navigation/RootNavigator';
import ErrorBoundary from './src/presentation/components/common/ErrorBoundary';
import { Logger } from './src/infrastructure/logger/Logger';
import { STORAGE_KEYS } from './src/shared/constants/AppConstants';
import { ThemeProvider } from './src/presentation/theme/ThemeContext';

// Initialize DI Container
import { diContainer } from './src/di/container';

export default function App() {
  Logger.info('🚀 APP STARTING...');
  
  const [isOnboarded, setIsOnboarded] = useState<boolean | null>(null);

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

  if (isOnboarded === null) {
    Logger.info('⏳ Waiting for onboarding check...');
    return null;
  }

  Logger.info('🎯 Rendering RootNavigator with isOnboarded:', isOnboarded);
  return (
    <ThemeProvider>
      <ErrorBoundary>
        <NavigationContainer>
          <RootNavigator isOnboarded={isOnboarded} />
          <Toast />
        </NavigationContainer>
      </ErrorBoundary>
    </ThemeProvider>
  );
}