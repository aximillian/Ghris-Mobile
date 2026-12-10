import React, {useMemo} from "react";
import {View, Text, StyleSheet, ScrollView, Image} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {useNavigation} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Screen from "../../presentation/components/common/Screen";
import Button from "../../presentation/components/common/Button";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {surface} from "../../presentation/theme/commonStyles";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {Logger} from "../../infrastructure/logger/Logger";
import {STORAGE_KEYS, APP_CONSTANTS} from "../../shared/constants/AppConstants";

// Tiga fitur yang dikenalkan.
const FEATURES = [
  {
    icon: "camera-account",
    title: "Log your work",
    body: "Add a photo and a quick work update.",
  },
  {
    icon: "file-document-edit-outline",
    title: "Leave & reimbursement",
    body: "Send requests and keep track of the outcome.",
  },
  {
    icon: "check-decagram-outline",
    title: "Team approvals",
    body: "Review your Team's requests in one place.",
  },
];

// Logo, sambutan, tiga fitur, dan tombol Continue.
function OnboardingScreen() {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();

  // Tandai onboarding sudah dilihat.
  async function handleContinue() {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_DONE, "true");
    } catch (error) {
      // Gagal simpan, onboarding tampil lagi.
      Logger.error("Failed to save onboarding status:", error);
    }
    navigation.replace("Login");
  }

  return (
    <Screen style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.logoTile}>
          <Image
            source={require("../../assets/ghris_mark.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.title}>Welcome to {APP_CONSTANTS.APP_NAME}</Text>
        <Text style={styles.subtitle}>Your workday, in one place.</Text>

        <View style={styles.features}>
          {FEATURES.map(item => (
            <View key={item.title} style={styles.featureRow}>
              <View style={surface.iconTile(theme.primaryBlueLight)}>
                <Icon name={item.icon} size={22} color={theme.primaryBlue} />
              </View>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>{item.title}</Text>
                <Text style={styles.featureBody}>{item.body}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Continue"
          size="large"
          fullWidth
          onPress={handleContinue}
        />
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
    scrollContent: {
      ...surface.content(560),
      flexGrow: 1,
      justifyContent: "center",
      paddingHorizontal: SPACING.lg,
      paddingVertical: SPACING.lg,
    },
    logoTile: {
      width: 56,
      height: 56,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: SPACING.lg,
    },
    logo: {
      width: "100%",
      height: "100%",
    },
    title: {
      ...TYPOGRAPHY.title1,
      color: theme.text,
      marginBottom: SPACING.sm,
    },
    subtitle: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      marginBottom: SPACING.lg,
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
    },
    footer: {
      ...surface.content(560),
      paddingHorizontal: SPACING.lg,
      paddingTop: SPACING.md,
      paddingBottom: SPACING.lg,
    },
  });

export default OnboardingScreen;
