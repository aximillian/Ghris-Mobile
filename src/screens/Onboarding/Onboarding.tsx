import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS, SPACING, TYPOGRAPHY } from '../../constants';

export default function Onboarding1({ navigation }: { navigation: any }) {
  return (
    <LinearGradient
      colors={[COLORS.primaryBlue, COLORS.primaryGreen]}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <View style={styles.topSection}>
        <View style={styles.iconWrapper}>
          <Image
            source={require('../../assets/onboarding1.png')}
            style={styles.icon}
            resizeMode="contain"
          />
        </View>
      </View>
      <View style={styles.bottomSection}>
        <Text style={styles.title}>Selamat Datang di GEFAMI</Text>
        <Text style={styles.subtitle}>
          Aplikasi HRIS modern untuk kemudahan akses data kepegawaian, absensi, dan informasi penting lainnya.
        </Text>
        {/* Dots di atas tombol */}
        <View style={styles.dots}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
        <TouchableOpacity style={styles.button} activeOpacity={0.85} onPress={() => navigation.navigate('Onboarding2')}>
          <Text style={styles.buttonText}>Lanjut</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    topSection: {
        flex: 2,
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconWrapper: {
        width: 180,
        height: 180,
        borderRadius: 90,
        backgroundColor: COLORS.white,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: COLORS.primaryDark,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 8,
        marginTop: 60,
    },
    icon: {
        width: 120,
        height: 120,
    },
    bottomSection: {
        flex: 1.2,
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        alignItems: 'center',
        paddingHorizontal: SPACING.xl,
        paddingTop: SPACING.xl,
        paddingBottom: SPACING.xxl,
        shadowColor: COLORS.primaryDark,
        shadowOffset: { width: 0, height: -8 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
        elevation: 8,
    },
    title: {
        fontSize: TYPOGRAPHY.size.xxl,
        fontWeight: 'bold',
        color: COLORS.primaryBlue,
        textAlign: 'center',
        marginBottom: SPACING.md,
        letterSpacing: 2,
    },
    subtitle: {
        fontSize: TYPOGRAPHY.size.md,
        color: COLORS.textMuted,
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: SPACING.xl,
    },
    dots: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: SPACING.md,
        marginBottom: SPACING.lg,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.primaryGreen,
        opacity: 0.2,
        marginHorizontal: 3,
    },
    dotActive: {
        opacity: 1,
        backgroundColor: COLORS.primaryGreen,
    },
    button: {
        backgroundColor: COLORS.primaryGreen,
        paddingVertical: SPACING.md,
        paddingHorizontal: SPACING.xxl,
        borderRadius: 30,
        shadowColor: COLORS.primaryGreen,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.18,
        shadowRadius: 8,
        elevation: 4,
    },
    buttonText: {
        color: COLORS.white,
        fontSize: TYPOGRAPHY.size.lg,
        fontWeight: 'bold',
        letterSpacing: 2,
    },
});