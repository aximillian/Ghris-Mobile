import React, {useEffect, useMemo} from "react";
import {View, Text, StyleSheet, Image} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {useNavigation} from "@react-navigation/native";
import Screen from "../../presentation/components/common/Screen";
import CircularLoading from "../../presentation/components/common/CircularLoading";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {Logger} from "../../infrastructure/logger/Logger";
import {STORAGE_KEYS, APP_CONSTANTS} from "../../shared/constants/AppConstants";

// Logo dan nama aplikasi saat mulai.
function SplashScreen() {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();

  // Tunggu 2 detik lalu lanjut.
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
    <Screen style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <Image
            source={require("../../assets/ghris_mark.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.appName}>{APP_CONSTANTS.APP_NAME}</Text>
        <Text style={styles.tagline}>Human Resource Information System</Text>

        <View style={styles.loadingContainer}>
          <CircularLoading />
        </View>

        <Text style={styles.version}>v{APP_CONSTANTS.VERSION}</Text>
      </View>
    </Screen>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.canvas,
    },
    content: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: SPACING.lg,
    },
    logoContainer: {
      width: 80,
      height: 80,
      marginBottom: SPACING.lg,
      alignItems: "center",
      justifyContent: "center",
    },
    logo: {
      width: "100%",
      height: "100%",
    },
    appName: {
      ...TYPOGRAPHY.largeTitle,
      color: theme.textMain,
      marginBottom: SPACING.sm,
    },
    tagline: {
      ...TYPOGRAPHY.subheadline,
      fontWeight: "400",
      color: theme.textSecondary,
      textAlign: "center",
      marginBottom: SPACING.lg,
    },
    loadingContainer: {
      marginTop: SPACING.lg,
      marginBottom: SPACING.lg,
    },
    version: {
      position: "absolute",
      bottom: SPACING.lg,
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
  });

export default SplashScreen;
