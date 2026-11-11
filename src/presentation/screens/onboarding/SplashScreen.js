import React, {useEffect, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  Image,
} from "react-native";
import Screen from "../../components/common/Screen";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {useNavigation} from "@react-navigation/native";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS, SHADOWS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {
  STORAGE_KEYS,
  APP_CONSTANTS,
} from "../../../shared/constants/AppConstants";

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
      if (onboardingDone === "true") {
        navigation.replace("Login");
      } else {
        navigation.replace("Onboarding");
      }
    } catch (error) {
      console.error("Error checking onboarding:", error);
      // Fallback ke Onboarding jika error
      navigation.replace("Onboarding");
    }
  };

  return (
    <Screen style={s.container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.primaryBlue} />

      <View style={s.content}>
        {/* App Icon/Logo */}
        <View style={s.logoContainer}>
          <Image
            source={require("../../../assets/ghris_mark.png")}
            style={s.logo}
            resizeMode="contain"
          />
        </View>

        {/* App Name */}
        <Text style={s.appName}>{APP_CONSTANTS.APP_NAME}</Text>
        <Text style={s.tagline}>Human Resource Information System</Text>

        {/* Loading Indicator */}
        <View style={s.loadingContainer}>
          <ActivityIndicator size="large" color={theme.onPrimary} />
        </View>

        {/* Version */}
        <Text style={s.version}>v{APP_CONSTANTS.VERSION}</Text>
      </View>
    </Screen>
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
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: SPACING.xl,
    },
    logoContainer: {
      width: 112,
      height: 112,
      marginBottom: SPACING.lg,
      backgroundColor: theme.white,
      borderRadius: RADIUS.xl + 8,
      alignItems: "center",
      justifyContent: "center",
      ...SHADOWS.lg,
    },
    logo: {
      width: "72%",
      height: "72%",
    },
    appName: {
      ...TYPOGRAPHY.largeTitle,
      color: theme.onPrimary,
      marginBottom: SPACING.xs,
    },
    tagline: {
      ...TYPOGRAPHY.subheadline,
      fontWeight: "400",
      color: theme.onPrimaryMuted,
      textAlign: "center",
      marginBottom: SPACING.xl,
    },
    loadingContainer: {
      marginTop: SPACING.xl,
      marginBottom: SPACING.xxl,
    },
    version: {
      position: "absolute",
      bottom: SPACING.xl,
      ...TYPOGRAPHY.footnote,
      color: theme.onPrimaryMuted,
    },
  });

export default SplashScreen;
