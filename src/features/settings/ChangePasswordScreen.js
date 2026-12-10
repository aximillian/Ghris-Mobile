import {useFormFocus} from "../../presentation/hooks/useFormFocus";
import FormMessage from "../../presentation/components/common/FormMessage";
import React, {useState, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {useNavigation} from "@react-navigation/native";
import Screen from "../../presentation/components/common/Screen";
import ScreenHeader from "../../presentation/components/common/ScreenHeader";
import Button from "../../presentation/components/common/Button";
import Input from "../../presentation/components/common/Input";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useDiscardGuard} from "../../presentation/hooks/useDiscardGuard";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, SCREEN_MARGIN} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {changeMyPassword} from "./settingsApi";
import {endSessionAfterPasswordChange} from "../auth/authApi";

// Ikon mata kolom password.
function eyeIcon(visible) {
  if (visible) {
    return "eye-off";
  }
  return "eye";
}

// Tiga kolom password dan tombol Update password.
function ChangePasswordScreen() {
  const {scrollRef, fieldRef, revealErrors} = useFormFocus([
    "oldPassword",
    "newPassword",
    "confirmPassword",
  ]);
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Tanya dulu sebelum keluar.
  const hasChanges =
    oldPassword !== "" || newPassword !== "" || confirmPassword !== "";
  const allowLeave = useDiscardGuard(
    hasChanges,
    show,
    "Your password won't be changed.",
  );

  // Kirim password baru.
  async function handleSave() {
    setIsSaving(true);
    setFieldErrors({});
    setFormError(null);
    try {
      const message = await changeMyPassword(
        oldPassword,
        newPassword,
        confirmPassword,
      );
      // Keluar ke Login setelah ganti password.
      allowLeave();
      show({
        type: "info",
        variant: "success",
        title: "Password updated",
        message: message,
        confirmText: "Log in again",
        onConfirm: () => endSessionAfterPasswordChange(message),
      });
    } catch (error) {
      if (error.fieldErrors) {
        setFieldErrors(error.fieldErrors);
        revealErrors(error.fieldErrors);
      } else {
        setFormError(error.message);
      }
    } finally {
      setIsSaving(false);
    }
  }

  let keyboardBehavior;
  if (Platform.OS === "ios") {
    keyboardBehavior = "padding";
  }

  return (
    <Screen style={styles.container}>
      <ScreenHeader
        title="Change password"
        onBack={() => navigation.goBack()}
      />

      <KeyboardAvoidingView style={styles.flex} behavior={keyboardBehavior}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled">
          <Text style={styles.infoText}>
            You'll be logged out on all your devices, including this one.
          </Text>

          <Input
            ref={fieldRef("oldPassword")}
            required
            label="Current password"
            value={oldPassword}
            onChangeText={setOldPassword}
            placeholder="Your current password"
            secureTextEntry={!showOld}
            rightIcon={eyeIcon(showOld)}
            onRightIconPress={() => setShowOld(!showOld)}
            error={fieldErrors.oldPassword}
            editable={!isSaving}
          />
          <Input
            ref={fieldRef("newPassword")}
            required
            label="New password"
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="At least 8 characters"
            secureTextEntry={!showNew}
            rightIcon={eyeIcon(showNew)}
            onRightIconPress={() => setShowNew(!showNew)}
            error={fieldErrors.newPassword}
            editable={!isSaving}
          />
          <Input
            ref={fieldRef("confirmPassword")}
            required
            label="Confirm new password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Type the new password again"
            secureTextEntry={!showConfirm}
            rightIcon={eyeIcon(showConfirm)}
            onRightIconPress={() => setShowConfirm(!showConfirm)}
            error={fieldErrors.confirmPassword}
            editable={!isSaving}
          />
        </ScrollView>

        <View style={styles.footer}>
          <FormMessage message={formError} />
          <Button
            title="Update password"
            size="large"
            fullWidth
            loading={isSaving}
            onPress={handleSave}
          />
        </View>
      </KeyboardAvoidingView>

      <ConfirmModal {...dialogProps} />
    </Screen>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.canvas,
    },
    flex: {
      flex: 1,
    },
    content: {
      ...surface.content(),
      padding: SCREEN_MARGIN,
    },
    infoText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      marginBottom: SPACING.lg,
    },
    footer: {
      paddingHorizontal: SCREEN_MARGIN,
      paddingTop: SPACING.sm,
      paddingBottom: SPACING.md,
      backgroundColor: theme.white,
      borderTopWidth: 1,
      borderTopColor: theme.separator,
    },
  });

export default ChangePasswordScreen;
