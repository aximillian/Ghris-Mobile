import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAppTheme } from '../../theme/useAppTheme';
import { SPACING, RADIUS } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';

type Onboarding2NavigationProp = StackNavigationProp<RootStackParamList, 'Onboarding2'>;

const Onboarding2: React.FC = () => {
  const theme = useAppTheme();
  const navigation = useNavigation<Onboarding2NavigationProp>();

  return (
    <View style={styles(theme).container}>
      <View style={styles(theme).content}>
        <View style={styles(theme).iconContainer}>
          <Icon name="clock-time-four-outline" size={120} color={theme.primaryGreen} />
        </View>

        <Text style={styles(theme).title}>Kelola Absensi dengan Mudah</Text>
        <Text style={styles(theme).subtitle}>
          Catat kehadiran karyawan secara realtime dengan sistem absensi digital
        </Text>
      </View>

      <View style={styles(theme).footer}>
        <View style={styles(theme).pagination}>
          <View style={styles(theme).dot} />
          <View style={[styles(theme).dot, styles(theme).activeDot]} />
          <View style={styles(theme).dot} />
        </View>

        <TouchableOpacity
          style={styles(theme).button}
          onPress={() => navigation.navigate('Onboarding3')}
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
    backgroundColor: theme.primaryGreen + '10',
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
    backgroundColor: theme.primaryGreen,
  },
  button: {
    backgroundColor: theme.primaryGreen,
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

export default Onboarding2;
