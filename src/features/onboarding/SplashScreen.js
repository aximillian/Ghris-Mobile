// Layar pembuka 2 detik saat app pertama kali dibuka, lalu ke Onboarding atau Login.
import React, {useEffect, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  Image,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {useNavigation} from "@react-navigation/native";
import Screen from "../../presentation/components/common/Screen";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS, SHADOWS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {Logger} from "../../infrastructure/logger/Logger";
import {STORAGE_KEYS, APP_CONSTANTS} from "../../shared/constants/AppConstants";

const SplashScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();

  // Tunggu 2 detik, lalu tampilkan Onboarding bila belum pernah dilihat.
  useEffect(() => {
    async function openNextScreen() {
      await new Promise(resolve => setTimeout(resolve, 2000));
      try {
        const onboardingDone = await AsyncStorage.getItem(
          STORAGE_KEYS.ONBOARDING_DONE,
        );
        if (onboardingDone === "true") {
          navigation.replace("Login");
        } else {
          navigation.replace("Onboarding");
        }
      } catch (error) {
        Logger.error("Failed to read onboarding status:", error);
        navigation.replace("Onboarding");
      }
    }
    openNextScreen();
  }, [navigation]);

  return (
    <Screen style={s.container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.primaryBlue} />

      <View style={s.content}>
        <View style={s.logoContainer}>
          <Image
            source={require("../../assets/ghris_mark.png")}
            style={s.logo}
            resizeMode="contain"
          />
        </View>

        <Text style={s.appName}>{APP_CONSTANTS.APP_NAME}</Text>
        <Text style={s.tagline}>Human Resource Information System</Text>

        <View style={s.loadingContainer}>
          <ActivityIndicator size="large" color={theme.onPrimary} />
        </View>

        <Text style={s.version}>v{APP_CONSTANTS.VERSION}</Text>
      </View>
    </Screen>
  );
};

const createStyles = theme =>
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
