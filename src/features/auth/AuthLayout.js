// Kerangka layar auth: latar gradient biru yang sama di semua layar, header transparan, dan lembar putih membulat.
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Pressable,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Screen from "../../presentation/components/common/Screen";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";

const AuthLayout = ({children, overlay}) => {
  const theme = useAppTheme();

  // fullWidth: gradient memenuhi layar tablet, lebar isi dibatasi lewat authSheet.
  return (
    <Screen
      fullWidth
      style={[styles.flex, {backgroundColor: theme.primaryBlue}]}>
      <StatusBar barStyle="light-content" backgroundColor={theme.darkBlue} />
      <LinearGradient
        colors={[theme.darkBlue, theme.primaryBlue]}
        style={StyleSheet.absoluteFill}
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
      {overlay}
    </Screen>
  );
};

// Header tipe auth: tombol kembali 44×44 + judul opsional di tengah.
export const AuthHeader = ({title, onBack}) => {
  const theme = useAppTheme();

  return (
    <View style={styles.header}>
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Back"
        style={[styles.backButton, {backgroundColor: theme.onPrimaryFill}]}>
        <Icon name="arrow-left" size={24} color={theme.onPrimary} />
      </Pressable>
      {title ? (
        <Text style={[styles.headerTitle, {color: theme.onPrimary}]}>
          {title}
        </Text>
      ) : null}
      <View style={styles.headerSpacer} />
    </View>
  );
};

// Sheet putih membulat di bawah header (dipakai via spread di createStyles).
export const authSheet = theme => ({
  ...surface.content(),
  flex: 1,
  backgroundColor: theme.white,
  borderTopLeftRadius: RADIUS.xl,
  borderTopRightRadius: RADIUS.xl,
  paddingTop: SPACING.xl,
  paddingHorizontal: SPACING.lg,
  paddingBottom: SPACING.xl,
});

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    ...surface.content(),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    ...TYPOGRAPHY.headline,
  },
  headerSpacer: {
    width: 44,
  },
});

export default AuthLayout;
