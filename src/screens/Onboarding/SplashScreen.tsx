import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
  SafeAreaView,
  StatusBar,
  Image,
} from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';
import packageInfo from '../../../package.json';

const { width, height } = Dimensions.get('window');

interface SplashScreenProps {
  navigation: any;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ navigation }) => {
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.3)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleTranslateY = useRef(new Animated.Value(30)).current;
  const versionOpacity = useRef(new Animated.Value(0)).current;
  const backgroundGradient = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Sequence animation
    const animationSequence = Animated.sequence([
      // Background gradient animation
      Animated.timing(backgroundGradient, {
        toValue: 1,
        duration: 800,
        useNativeDriver: false,
      }),
      
      // Logo animation (scale + fade in)
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
      ]),
      
      // Title animation (slide up + fade in)
      Animated.parallel([
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(titleTranslateY, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
      
      // Version animation (fade in)
      Animated.timing(versionOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      
      // Hold for a moment
      Animated.delay(1000),
    ]);

    animationSequence.start(() => {
      setTimeout(() => navigation.replace('Onboarding1'), 300);
    });
  }, []);

  const backgroundColorInterpolation = backgroundGradient.interpolate({
    inputRange: [0, 1],
    outputRange: [COLORS.backgroundMain, COLORS.primaryBlue],
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.primaryBlue} barStyle="light-content" />
      
      <Animated.View 
        style={[
          styles.container,
          {
            backgroundColor: backgroundColorInterpolation,
          }
        ]}
      >
        {/* Logo Section */}
        <View style={styles.logoContainer}>
          <Animated.View
            style={[
              styles.logoWrapper,
              {
                opacity: logoOpacity,
                transform: [{ scale: logoScale }],
              },
            ]}
          >
            {/* Modern Logo Design */}
            <View style={styles.logo}>
              <Image
                source={require('../../assets/ic_launcher_.png')}
                style={styles.logoImage}
                resizeMode="contain"
              />
              <View style={styles.logoIcon}>
                <View style={[styles.logoShape, styles.logoShapeMain]} />
                <View style={[styles.logoShape, styles.logoShapeAccent]} />
              </View>
            </View>
          </Animated.View>

          {/* App Title */}
          <Animated.View
            style={[
              styles.titleContainer,
              {
                opacity: titleOpacity,
                transform: [{ translateY: titleTranslateY }],
              },
            ]}
          >
            <Text style={styles.appTitle}>GEFAMI</Text>
            <Text style={styles.appSubtitle}>Human Resources</Text>
            <Text style={styles.appSubtitle}>Information Systems</Text>
            <View style={styles.titleUnderline} />
          </Animated.View>
        </View>

        {/* Version Info */}
        <Animated.View
          style={[
            styles.versionContainer,
            {
              opacity: versionOpacity,
            },
          ]}
        >
          <Text style={styles.companyText}>Powered by GEFAMI</Text>
          <Text style={styles.versionText}>Version {packageInfo.version}</Text>
        </Animated.View>

        {/* Decorative Elements */}
        <View style={styles.decorativeElements}>
          <View style={[styles.circle, styles.circle1]} />
          <View style={[styles.circle, styles.circle2]} />
          <View style={[styles.circle, styles.circle3]} />
          <View style={[styles.circle, styles.circle4]} />
          <View style={[styles.circle, styles.circle5]} />
        </View>
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primaryBlue,
  },
  logoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  logoWrapper: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  logo: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xl,
    position: 'relative',
  },
  logoIcon: {
    width: 100,
    height: 100,
    position: 'relative',
  },
  logoImage: {
    width: 85,
    height: 85,
    position: 'absolute',
    top: 30,
    left: 20,
    zIndex: 2,
  },
  logoShape: {
    position: 'absolute',
    borderRadius: 20,
  },
  logoShapeMain: {
    width: 80,
    height: 80,
    backgroundColor: COLORS.white,
    top: 20,
    left: 10,
    shadowColor: COLORS.primaryDark,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 15,
  },
  logoShapeAccent: {
    width: 60,
    height: 60,
    backgroundColor: COLORS.primaryGreen,
    top: -10,
    left: 0,
    shadowColor: COLORS.primaryGreen,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 10,
  },
  titleContainer: {
    alignItems: 'center',
  },
  appTitle: {
    fontSize: 42,
    fontWeight: 'bold',
    color: COLORS.white,
    letterSpacing: 4,
    textAlign: 'center',
  },
  appSubtitle: {
    fontSize: 24,
    fontWeight: '600',
    color: COLORS.primaryGreen,
    letterSpacing: 8,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  titleUnderline: {
    width: 80,
    height: 3,
    backgroundColor: COLORS.primaryGreen,
    marginTop: SPACING.md,
    borderRadius: 2,
  },
  versionContainer: {
    position: 'absolute',
    bottom: SPACING.xxl + 20,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  versionText: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.7,
    fontWeight: '400',
  },
  companyText: {
    fontSize: 16,
    color: COLORS.white,
    opacity: 0.9,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  decorativeElements: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: -1,
  },
  circle: {
    position: 'absolute',
    borderRadius: 100,
    backgroundColor: COLORS.white,
    opacity: 0.05,
  },
  circle1: {
    width: 200,
    height: 200,
    top: -100,
    right: -100,
  },
  circle2: {
    width: 150,
    height: 150,
    bottom: -75,
    left: -75,
  },
  circle3: {
    width: 100,
    height: 100,
    top: height * 0.3,
    right: -50,
  },
  circle4: {
    width: 80,
    height: 80,
    top: height * 0.15,
    left: -40,
  },
  circle5: {
    width: 60,
    height: 60,
    bottom: 40,
    right: 20,
  },
});

export default SplashScreen;
