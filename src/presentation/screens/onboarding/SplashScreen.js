import React, {useEffect, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAppTheme} from '../../theme/useAppTheme';
import {SPACING} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';
import {
  STORAGE_KEYS,
  APP_CONSTANTS,
} from '../../../shared/constants/AppConstants';

const {width, height} = Dimensions.get('window');

const SplashScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();

  useEffect(() => {
    checkOnboarding();
  }, []);

  const checkOnboarding = async () => {
    try {
      // Simulasi loading (optional)
      await new Promise(resolve => setTimeout(resolve, 2000));

      const onboardingDone = await AsyncStorage.getItem(
        STORAGE_KEYS.ONBOARDING_DONE,
      );
      if (onboardingDone === 'true') {
        navigation.replace('Login');
      } else {
        navigation.replace('Onboarding');
      }
    } catch (error) {
      console.error('Error checking onboarding:', error);
      // Fallback ke Onboarding jika error
      navigation.replace('Onboarding');
    }
  };

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.primaryBlue} />

      <View style={s.content}>
        {/* App Icon/Logo */}
        <View style={s.logoContainer}>
          <Icon name="briefcase-account" size={100} color={theme.white} />
        </View>

        {/* App Name */}
        <Text style={s.appName}>{APP_CONSTANTS.APP_NAME}</Text>
        <Text style={s.tagline}>Employee Management System</Text>

        {/* Loading Indicator */}
        <View style={s.loadingContainer}>
          <ActivityIndicator size="large" color={theme.white} />
        </View>

        {/* Version */}
        <Text style={s.version}>v{APP_CONSTANTS.VERSION}</Text>
      </View>
    </View>
  );
};

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.primaryBlue,
    },
    content: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: SPACING.xl,
    },
    logoContainer: {
      marginBottom: SPACING.xl,
      padding: SPACING.xl,
      backgroundColor: theme.white + '20',
      borderRadius: 100,
    },
    appName: {
      fontSize: TYPOGRAPHY.fontSize.xxxl,
      fontWeight: TYPOGRAPHY.fontWeight.bold,
      color: theme.white,
      marginBottom: SPACING.sm,
    },
    tagline: {
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.white + 'CC',
      textAlign: 'center',
      marginBottom: SPACING.xl,
    },
    loadingContainer: {
      marginTop: SPACING.xl,
      marginBottom: SPACING.xxl,
    },
    version: {
      position: 'absolute',
      bottom: SPACING.xl,
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.white + '99',
    },
  });

export default SplashScreen;
