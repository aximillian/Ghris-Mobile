import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAppTheme } from '../../theme/useAppTheme';
import { SPACING, RADIUS } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';
import { STORAGE_KEYS } from '../../../shared/constants/AppConstants';

type Onboarding3NavigationProp = StackNavigationProp<RootStackParamList, 'Onboarding3'>;

const Onboarding3: React.FC = () => {
  const theme = useAppTheme();
  const navigation = useNavigation<Onboarding3NavigationProp>();

  const handleGetStarted = async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_DONE, 'true');
    navigation.navigate('Login');
  };

  return (
    <View style={styles(theme).container}>
      <View style={styles(theme).content}>
        <View style={styles(theme).iconContainer}>
          <Icon name="chart-line" size={120} color={theme.primaryBlue} />
        </View>

        <Text style={styles(theme).title}>Laporan & Analitik</Text>
        <Text style={styles(theme).subtitle}>
          Monitor performa dan produktivitas karyawan dengan laporan yang detail
        </Text>
      </View>

      <View style={styles(theme).footer}>
        <View style={styles(theme).pagination}>
          <View style={styles(theme).dot} />
          <View style={styles(theme).dot} />
          <View style={[styles(theme).dot, styles(theme).activeDot]} />
        </View>

        <TouchableOpacity style={styles(theme).button} onPress={handleGetStarted}>
          <Text style={styles(theme).buttonText}>Mulai Sekarang</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = (theme: any) => StyleSheet.create({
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

export default Onboarding3;
