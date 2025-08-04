import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SPACING, TYPOGRAPHY } from '../../constants';

const { width, height } = Dimensions.get('window');

interface OnboardingScreenProps {
  onFinish: () => void;
}

interface OnboardingSlide {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  color: string;
  features: string[];
}

const onboardingData: OnboardingSlide[] = [
  {
    id: 1,
    title: 'Selamat Datang di GEFAMI! 👋',
    subtitle: 'Hidup Lebih Mudah, Kerja Lebih Efisien',
    description: 'Kami hadir untuk membuat hari kerja Anda lebih nyaman dan produktif. Semua kebutuhan administratif kini ada di genggaman!',
    icon: '🌟',
    color: COLORS.primaryBlue,
    features: [
      'Interface yang ramah dan mudah digunakan',
      'Proses cepat tanpa ribet',
      'Dukungan 24/7 untuk Anda'
    ]
  },
  {
    id: 2,
    title: 'Absensi Jadi Gampang! 📱',
    subtitle: 'Tap, Selfie, Selesai!',
    description: 'Lupa absen? Telat datang? Tenang! Sistem kami fleksibel dan mudah. Cukup buka aplikasi, ambil selfie, dan selesai. Simpel kan?',
    icon: '�',
    color: COLORS.primaryGreen,
    features: [
      'Absen dari mana saja dengan GPS',
      'Selfie sekali klik, langsung tercatat',
      'Reminder otomatis agar tidak lupa'
    ]
  },
  {
    id: 3,
    title: 'Cuti Impian Anda 🏖️',
    subtitle: 'Ajukan Cuti Tanpa Drama',
    description: 'Pengen liburan? Butuh istirahat? Ajukan cuti dengan mudah! Sistem approval otomatis dan notifikasi real-time. Liburan impian menanti!',
    icon: '🎉',
    color: COLORS.accentGreen,
    features: [
      'Form pengajuan super simpel',
      'Status persetujuan langsung terlihat',
      'Kalender cuti pribadi yang jelas'
    ]
  },
  {
    id: 4,
    title: 'Anda Siap Sukses! 🚀',
    subtitle: 'Mari Mulai Perjalanan Baru',
    description: 'Semua fitur sudah siap mendukung produktivitas Anda. Waktunya fokus pada hal yang benar-benar penting - pekerjaan dan pencapaian Anda!',
    icon: '�',
    color: COLORS.primaryBlue,
    features: [
      'Dashboard personal yang informatif',
      'Laporan kinerja yang memotivasi',
      'Fitur-fitur yang terus berkembang'
    ]
  }
];

const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onFinish }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef<ScrollView>(null);

  const handleNext = () => {
    if (currentIndex < onboardingData.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      scrollRef.current?.scrollTo({
        x: nextIndex * width,
        animated: true,
      });
    } else {
      finishOnboarding();
    }
  };

  const handleSkip = () => {
    finishOnboarding();
  };

  const finishOnboarding = async () => {
    try {
      await AsyncStorage.setItem('hasSeenOnboarding', 'true');
      onFinish();
    } catch (error) {
      console.log('Error saving onboarding state:', error);
      onFinish();
    }
  };

  const renderSlide = (item: OnboardingSlide, index: number) => {
    return (
      <View key={item.id} style={[styles.slide, { backgroundColor: item.color }]}>
        <SafeAreaView style={styles.slideContent}>
          {/* Skip Button */}
          {currentIndex < onboardingData.length - 1 && (
            <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
              <Text style={styles.skipText}>Lewati ➤</Text>
            </TouchableOpacity>
          )}

          {/* Welcome Badge for first screen */}
          {currentIndex === 0 && (
            <View style={styles.welcomeBadge}>
              <Text style={styles.welcomeBadgeText}>🎊 Welcome</Text>
            </View>
          )}

          {/* Icon Section */}
          <View style={styles.iconContainer}>
            <View style={[styles.iconWrapper, { 
              backgroundColor: currentIndex === 3 ? COLORS.primaryGreen : COLORS.white 
            }]}>
              <Text style={styles.iconText}>{item.icon}</Text>
            </View>
            
            {/* Motivational quotes */}
            {currentIndex === 3 && (
              <View style={styles.motivationContainer}>
                <Text style={styles.motivationText}>"Sukses dimulai dari langkah kecil"</Text>
              </View>
            )}
          </View>

          {/* Content Section */}
          <View style={styles.contentContainer}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
            <Text style={styles.description}>{item.description}</Text>

            {/* Features List */}
            <View style={styles.featuresContainer}>
              {item.features.map((feature, idx) => (
                <View key={idx} style={styles.featureRow}>
                  <View style={styles.featureDot} />
                  <Text style={styles.featureText}>{feature}</Text>
                  {idx === 0 && <Text style={styles.featureEmoji}>✨</Text>}
                  {idx === 1 && <Text style={styles.featureEmoji}>⚡</Text>}
                  {idx === 2 && <Text style={styles.featureEmoji}>🎯</Text>}
                </View>
              ))}
            </View>
          </View>

          {/* Bottom Section */}
          <View style={styles.bottomContainer}>
            {/* Page Indicators */}
            <View style={styles.pagination}>
              {onboardingData.map((_, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.dot,
                    idx === currentIndex ? styles.activeDot : styles.inactiveDot,
                  ]}
                />
              ))}
            </View>

            {/* Next Button */}
            <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
              <Text style={styles.nextButtonText}>
                {currentIndex === onboardingData.length - 1 ? '🚀 Ayo Mulai!' : 'Lanjut ➤'}
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={onboardingData[currentIndex].color} />
      
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { 
            useNativeDriver: false,
            listener: (event: any) => {
              const x = event.nativeEvent.contentOffset.x;
              const index = Math.round(x / width);
              setCurrentIndex(index);
            }
          }
        )}
        scrollEventThrottle={16}
        bounces={false}
      >
        {onboardingData.map((item, index) => renderSlide(item, index))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primaryBlue,
  },
  slide: {
    width: width,
    height: height,
    flex: 1,
  },
  slideContent: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
  },
  skipButton: {
    alignSelf: 'flex-end',
    paddingTop: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  skipText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '500',
    opacity: 0.8,
  },
  welcomeBadge: {
    position: 'absolute',
    top: SPACING.xl,
    left: SPACING.xl,
    backgroundColor: COLORS.primaryGreen,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 20,
    shadowColor: COLORS.primaryDark,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  welcomeBadgeText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  motivationContainer: {
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  motivationText: {
    color: COLORS.white,
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
    opacity: 0.8,
  },
  iconContainer: {
    flex: 0.3,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.xxl,
  },
  iconWrapper: {
    width: 120,
    height: 120,
    backgroundColor: COLORS.white,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primaryDark,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  iconText: {
    fontSize: 48,
  },
  contentContainer: {
    flex: 0.5,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: SPACING.sm,
    lineHeight: 32,
  },
  subtitle: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: SPACING.lg,
    opacity: 0.95,
    fontStyle: 'italic',
  },
  description: {
    fontSize: 15,
    color: COLORS.white,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: SPACING.xl,
    opacity: 0.9,
    paddingHorizontal: SPACING.sm,
  },
  featuresContainer: {
    alignSelf: 'stretch',
    marginTop: SPACING.md,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  featureDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.white,
    marginRight: SPACING.sm,
    opacity: 0.8,
  },
  featureText: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.8,
    fontWeight: '500',
    flex: 1,
  },
  featureEmoji: {
    fontSize: 14,
    marginLeft: SPACING.xs,
  },
  bottomContainer: {
    flex: 0.2,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: SPACING.xl,
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: COLORS.white,
    width: 24,
  },
  inactiveDot: {
    backgroundColor: COLORS.white,
    opacity: 0.3,
  },
  nextButton: {
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.xxl,
    paddingVertical: SPACING.md,
    borderRadius: 25,
    shadowColor: COLORS.primaryDark,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
    minWidth: 120,
  },
  nextButtonText: {
    color: COLORS.primaryBlue,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default OnboardingScreen;
