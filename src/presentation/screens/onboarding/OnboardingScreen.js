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
import Screen from "../../components/common/Screen";
import Button from "../../components/common/Button";
import {useAppTheme} from "../../theme/useAppTheme";
import {useThemeMode} from "../../theme/ThemeContext";
import {surface} from "../../theme/commonStyles";
import {SPACING, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {
  STORAGE_KEYS,
  APP_CONSTANTS,
} from "../../../shared/constants/AppConstants";

// Welcome screen satu layar (gaya Apple). Isi mengikuti fitur nyata Mob;
// istilah sesuai glosarium UI-GUIDELINES A §10.
const FEATURES = [
  {
    icon: "camera-account",
    title: "Check in with a photo",
    body: "Snap a quick photo and you’re checked in.",
  },
  {
    icon: "file-document-edit-outline",
    title: "Leave & reimbursement",
    body: "Ask for time off or claim expenses, then see where it’s at.",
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

  // Tampil sekali: tandai selesai lalu ke Login (tanpa jalan kembali).
  const handleContinue = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_DONE, "true");
    } catch (e) {
      // Gagal simpan → onboarding tampil lagi saat dibuka berikutnya.
    }
    navigation.replace("Login");
  };

  return (
    <Screen style={s.container}>
      <StatusBar
        barStyle={mode === "dark" ? "light-content" : "dark-content"}
        backgroundColor={theme.background}
      />

      <ScrollView
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={s.logoTile}>
          <Image
            source={require("../../../assets/ghris_mark.png")}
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
