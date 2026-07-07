import React, {useMemo} from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAppTheme} from '../../theme/useAppTheme';
import {SPACING, RADIUS} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';

const OnboardingAttendanceScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();

  return (
    <View style={s.container}>
      <View style={s.content}>
        <View style={s.iconContainer}>
          <Icon
            name="clock-time-four-outline"
            size={120}
            color={theme.primaryGreen}
          />
        </View>

        <Text style={s.title}>Manage Attendance with Ease</Text>
        <Text style={s.subtitle}>
          Record employee attendance in real time with a digital attendance system
        </Text>
      </View>

      <View style={s.footer}>
        <View style={s.pagination}>
          <View style={s.dot} />
          <View style={[s.dot, s.activeDot]} />
          <View style={s.dot} />
        </View>

        <TouchableOpacity
          style={s.button}
          onPress={() => navigation.navigate('Onboarding3')}>
          <Text style={s.buttonText}>Next</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={s.skipText}>Skip</Text>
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

export default OnboardingAttendanceScreen;
