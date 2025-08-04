import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  useColorScheme,
  View,
} from 'react-native';
import { Provider } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { store } from './src/store/store';
import { COLORS } from './src/constants';

// Import screens
import HomeScreen from './src/screens/HomeScreen';
import SplashScreen from './src/screens/Splash/SplashScreen';
import OnboardingScreen from './src/screens/Onboarding/OnboardingScreen';
import SimpleModernLoginScreen from './src/screens/Auth/SimpleModernLoginScreen';
import RegisterScreen from './src/screens/Auth/RegisterScreen';

type AppState = 'splash' | 'onboarding' | 'auth' | 'register' | 'main';

function App(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';
  const [appState, setAppState] = useState<AppState>('splash');

  useEffect(() => {
    checkOnboardingStatus();
  }, []);

  const checkOnboardingStatus = async () => {
    try {
      const hasSeenOnboarding = await AsyncStorage.getItem('hasSeenOnboarding');
      // Splash akan berjalan terlebih dahulu, lalu cek onboarding
    } catch (error) {
      console.log('Error checking onboarding status:', error);
    }
  };

  const handleSplashFinish = async () => {
    try {
      const hasSeenOnboarding = await AsyncStorage.getItem('hasSeenOnboarding');
      const userToken = await AsyncStorage.getItem('userToken');
      
      if (!hasSeenOnboarding) {
        setAppState('onboarding');
      } else if (!userToken) {
        setAppState('auth');
      } else {
        setAppState('main');
      }
    } catch (error) {
      console.log('Error in splash finish:', error);
      setAppState('onboarding'); // Default to onboarding if error
    }
  };

  const handleOnboardingFinish = () => {
    setAppState('auth');
  };

  const handleLogin = () => {
    setAppState('main');
  };

  const handleCreateAccount = () => {
    setAppState('register');
  };

  const handleRegister = () => {
    setAppState('main');
  };

  const handleBackToLogin = () => {
    setAppState('auth');
  };

  const handleLogout = () => {
    setAppState('auth');
  };

  // Show Splash Screen
  if (appState === 'splash') {
    return (
      <Provider store={store}>
        <SplashScreen onFinish={handleSplashFinish} />
      </Provider>
    );
  }

  // Show Onboarding Screen
  if (appState === 'onboarding') {
    return (
      <Provider store={store}>
        <OnboardingScreen onFinish={handleOnboardingFinish} />
      </Provider>
    );
  }

  // Show Auth Screen (Login)
  if (appState === 'auth') {
    return (
      <Provider store={store}>
        <SimpleModernLoginScreen 
          onLogin={handleLogin}
          onCreateAccount={handleCreateAccount}
        />
      </Provider>
    );
  }

  // Show Register Screen
  if (appState === 'register') {
    return (
      <Provider store={store}>
        <RegisterScreen
          onRegister={handleRegister}
          onBackToLogin={handleBackToLogin}
        />
      </Provider>
    );
  }

  // Main App Screen
  const backgroundStyle = {
    backgroundColor: COLORS.backgroundMain,
  };

  return (
    <Provider store={store}>
      <SafeAreaView style={[styles.container, backgroundStyle]}>
        <StatusBar
          barStyle={isDarkMode ? 'light-content' : 'dark-content'}
          backgroundColor={COLORS.backgroundMain}
        />
        
        <View style={styles.content}>
          <HomeScreen 
            onLogout={handleLogout} 
          />
        </View>
      </SafeAreaView>
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundMain,
  },
  content: {
    flex: 1,
  },
});

export default App;
