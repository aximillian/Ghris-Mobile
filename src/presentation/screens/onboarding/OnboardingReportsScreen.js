import React, {useMemo} from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAppTheme} from '../../theme/useAppTheme';
import {SPACING, RADIUS} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';
import {STORAGE_KEYS} from '../../../shared/constants/AppConstants';

const OnboardingReportsScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();

  const handleGetStarted = async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_DONE, 'true');
    navigation.navigate('Login');
  };

  return (
    <View style={s.container}>
      <View style={s.content}>
        <View style={s.iconContainer}>
          <Icon name="chart-line" size={120} color={theme.primaryBlue} />
        </View>

        <Text style={s.title}>Reports & Analytics</Text>
        <Text style={s.subtitle}>
          Monitor employee performance and productivity with detailed reports
        </Text>
      </View>

      <View style={s.footer}>
        <View style={s.pagination}>
          <View style={s.dot} />
          <View style={s.dot} />
          <View style={[s.dot, s.activeDot]} />
        </View>

        <TouchableOpacity
          style={s.button}
          onPress={handleGetStarted}>
          <Text style={s.buttonText}>Get Started</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.white,
    },
    content: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: SPACING.xl,
    },
    iconContainer: {
      marginBottom: SPACING.xl,
      padding: SPACING.xl,
      backgroundColor: theme.primaryBlue + '10',
      borderRadius: RADIUS.full,
    },
    title: {
      fontSize: TYPOGRAPHY.fontSize.xxl,
      fontWeight: TYPOGRAPHY.fontWeight.bold,
      color: theme.textMain,
      textAlign: 'center',
      marginBottom: SPACING.md,
    },
    subtitle: {
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.textMuted,
      textAlign: 'center',
      lineHeight: TYPOGRAPHY.fontSize.md * TYPOGRAPHY.lineHeight.relaxed,
    },
    footer: {
      paddingHorizontal: SPACING.xl,
      paddingBottom: SPACING.xl,
    },
    pagination: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: SPACING.xl,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.borderColor,
      marginHorizontal: SPACING.xs,
    },
    activeDot: {
      width: 24,
      backgroundColor: theme.primaryBlue,
    },
    button: {
      backgroundColor: theme.primaryBlue,
      paddingVertical: SPACING.md,
      borderRadius: RADIUS.lg,
      alignItems: 'center',
    },
    buttonText: {
      color: theme.white,
      fontSize: TYPOGRAPHY.fontSize.md,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
    },
  });

export default OnboardingReportsScreen;
