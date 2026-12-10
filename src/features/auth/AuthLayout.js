import React from "react";
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Pressable,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Screen from "../../presentation/components/common/Screen";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS, SCREEN_MARGIN} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";

// Input menampilkan mata sesuai isian password.
export const PASSWORD_TOGGLE = "eye-outline";

// Bingkai layar auth dengan gulir dan keyboard.
function AuthLayout(props) {
  const theme = useAppTheme();

  return (
    <Screen fullWidth style={[styles.flex, {backgroundColor: theme.canvas}]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView
          ref={props.scrollRef}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {props.children}
        </ScrollView>
      </KeyboardAvoidingView>
      {props.overlay}
    </Screen>
  );
}

// Header auth.
export function AuthHeader(props) {
  const title = props.title;
  const theme = useAppTheme();

  return (
    <View style={styles.header}>
      <Pressable
        onPress={props.onBack}
        accessibilityRole="button"
        accessibilityLabel="Back"
        style={({pressed}) => [
          styles.backButton,
          pressed && {backgroundColor: theme.surfaceMuted},
        ]}>
        <Icon name="arrow-left" size={24} color={theme.textMain} />
      </Pressable>
      {title ? (
        <Text style={[styles.headerTitle, {color: theme.textMain}]}>
          {title}
        </Text>
      ) : null}
      <View style={styles.headerSpacer} />
    </View>
  );
}

// Kartu form auth di atas canvas.
export function authSheet(theme) {
  return {
    ...surface.content(560),
    ...surface.card(theme),
    backgroundColor: theme.surface,
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
    padding: SPACING.lg,
  };
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SCREEN_MARGIN,
  },
  header: {
    ...surface.content(560),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.control,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    ...TYPOGRAPHY.headline,
    flex: 1,
    textAlign: "center",
  },
  headerSpacer: {
    width: 44,
  },
});

export default AuthLayout;
