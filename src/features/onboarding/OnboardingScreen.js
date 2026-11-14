// Layar sambutan yang tampil sekali: tiga fitur utama GHRIS, lalu ke Login.
import React, {useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Image,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {useNavigation} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Screen from "../../presentation/components/common/Screen";
import Button from "../../presentation/components/common/Button";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {useThemeMode} from "../../presentation/theme/ThemeContext";
import {surface} from "../../presentation/theme/commonStyles";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {Logger} from "../../infrastructure/logger/Logger";
import {STORAGE_KEYS, APP_CONSTANTS} from "../../shared/constants/AppConstants";

// Tiga fitur yang dikenalkan. Teksnya santai dan sesuai fungsi nyata aplikasi.
const FEATURES = [
  {
    icon: "camera-account",
    title: "Log your work with a photo",
    body: "Snap a photo, tell us what you did, and you're done.",
  },
  {
    icon: "file-document-edit-outline",
    title: "Leave & reimbursement",
    body: "Ask for time off or claim expenses, then see where it's at.",
  },
  {
    icon: "check-decagram-outline",
    title: "Team approvals",
    body: "Leading a Team? Approve requests right from your phone.",
  },
];

const OnboardingScreen = () => {
  const theme = useAppTheme();
  const {mode} = useThemeMode();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();

  // Tandai onboarding sudah dilihat, lalu ke Login tanpa bisa kembali ke sini.
  async function handleContinue() {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_DONE, "true");
    } catch (error) {
      // Kalau gagal disimpan, onboarding tampil lagi saat app dibuka berikutnya.
      Logger.error("Failed to save onboarding status:", error);
    }
    navigation.replace("Login");
  }

  let barStyle = "dark-content";
  if (mode === "dark") {
    barStyle = "light-content";
  }

  return (
    <Screen style={s.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.background} />

      <ScrollView
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={s.logoTile}>
          <Image
            source={require("../../assets/ghris_mark.png")}
            style={s.logo}
            resizeMode="contain"
          />
        </View>

        <Text style={s.title}>Welcome to {APP_CONSTANTS.APP_NAME}</Text>

        <View style={s.features}>
          {FEATURES.map(item => (
            <View key={item.title} style={s.featureRow}>
              <View style={surface.iconTile(theme.primaryBlueLight)}>
                <Icon name={item.icon} size={22} color={theme.primaryBlue} />
              </View>
              <View style={s.featureText}>
                <Text style={s.featureTitle}>{item.title}</Text>
                <Text style={s.featureBody}>{item.body}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={s.footer}>
        <Button
          title="Continue"
          size="large"
          fullWidth
          onPress={handleContinue}
        />
      </View>
    </Screen>
  );
};

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: "center",
      paddingHorizontal: SPACING.lg,
      paddingVertical: SPACING.xl,
    },
    logoTile: {
      ...surface.card(theme),
      width: 80,
      height: 80,
      borderRadius: RADIUS.xl,
      alignSelf: "center",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: SPACING.lg,
    },
    logo: {
      width: "72%",
      height: "72%",
    },
    title: {
      ...TYPOGRAPHY.title1,
      color: theme.text,
      textAlign: "center",
      marginBottom: SPACING.xl,
    },
    features: {
      gap: SPACING.lg,
    },
    featureRow: {
      flexDirection: "row",
      alignItems: "flex-start",
    },
    featureText: {
      flex: 1,
      marginLeft: SPACING.md,
    },
    featureTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.text,
    },
    featureBody: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: SPACING.xs / 2,
    },
    footer: {
      paddingHorizontal: SPACING.lg,
      paddingTop: SPACING.md,
      paddingBottom: SPACING.lg,
    },
  });

export default OnboardingScreen;
