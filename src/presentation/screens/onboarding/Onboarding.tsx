import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAppTheme } from '../../theme/useAppTheme';
import { SPACING, RADIUS } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';

type OnboardingNavigationProp = StackNavigationProp<RootStackParamList, 'Onboarding'>;

const Onboarding: React.FC = () => {
  const theme = useAppTheme();
  const navigation = useNavigation<OnboardingNavigationProp>();

  return (
    <View style={styles(theme).container}>
      <View style={styles(theme).content}>
        {/* Icon Placeholder instead of Image */}
        <View style={styles(theme).iconContainer}>
          <Icon name="account-group" size={120} color={theme.primaryBlue} />
        </View>

        <Text style={styles(theme).title}>Selamat Datang di GhrisMob</Text>
        <Text style={styles(theme).subtitle}>
          Sistem manajemen kepegawaian yang modern dan mudah digunakan
        </Text>
      </View>

      <View style={styles(theme).footer}>
        <View style={styles(theme).pagination}>
          <View style={[styles(theme).dot, styles(theme).activeDot]} />
          <View style={styles(theme).dot} />
          <View style={styles(theme).dot} />
        </View>

        <TouchableOpacity
          style={styles(theme).button}
          onPress={() => navigation.navigate('Onboarding2')}
        >
          <Text style={styles(theme).buttonText}>Selanjutnya</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles(theme).skipText}>Lewati</Text>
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
    marginBottom: SPACING.md,
  },
  buttonText: {
    color: theme.white,
    fontSize: TYPOGRAPHY.fontSize.md,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
  },
  skipText: {
    color: theme.textMuted,
    fontSize: TYPOGRAPHY.fontSize.md,
    textAlign: 'center',
  },
});

export default Onboarding;
