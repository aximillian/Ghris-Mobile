// Ganti password sendiri. Setelah berhasil semua perangkat keluar, termasuk HP ini, lalu kembali ke Login.
import React, {useState, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {useNavigation} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Screen from "../../presentation/components/common/Screen";
import Button from "../../presentation/components/common/Button";
import Input from "../../presentation/components/common/Input";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useDiscardGuard} from "../../presentation/hooks/useDiscardGuard";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {httpClient} from "../../infrastructure/http/HttpClient";
import {changeMyPassword} from "./settingsApi";

// Ikon mata untuk kolom password: "eye" saat tersembunyi, "eye-off" saat terlihat.
function eyeIcon(visible) {
  if (visible) {
    return "eye-off";
  }
  return "eye";
}

const ChangePasswordScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  // Tanya dulu sebelum keluar kalau salah satu kolom sudah diisi.
  const hasChanges =
    oldPassword !== "" || newPassword !== "" || confirmPassword !== "";
  const allowLeave = useDiscardGuard(
    hasChanges,
    show,
    "Your password won't be changed.",
  );

  // Kirim ke Service. Semua aturan password dicek Service dan kolom yang salah ditandai.
  async function handleSave() {
    setIsSaving(true);
    setFieldErrors({});
    try {
      const message = await changeMyPassword(
        oldPassword,
        newPassword,
        confirmPassword,
      );
      // Sesi di HP ini sudah tidak berlaku, jadi keluar ke Login setelah pesan dibaca.
      allowLeave();
      show({
        type: "info",
        variant: "success",
        title: "Password updated",
        message: message,
        confirmText: "Log in again",
        onConfirm: () => httpClient.endSession(message),
      });
    } catch (error) {
      if (error.fieldErrors) {
        setFieldErrors(error.fieldErrors);
      } else {
        show({
          type: "info",
          variant: "error",
          title: "Couldn't update your password",
          message: error.message,
        });
      }
    } finally {
      setIsSaving(false);
    }
  }

  let barStyle = "dark-content";
  if (theme.isDark) {
    barStyle = "light-content";
  }
  let keyboardBehavior;
  if (Platform.OS === "ios") {
    keyboardBehavior = "padding";
  }

  return (
    <Screen style={s.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.white} />

      <View style={s.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={s.iconButton}
          accessibilityLabel="Back">
          <Icon name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Change password</Text>
        <View style={s.iconButton} />
      </View>

      <KeyboardAvoidingView style={s.flex} behavior={keyboardBehavior}>
        <ScrollView
          contentContainerStyle={s.content}
          keyboardShouldPersistTaps="handled">
          <Text style={s.infoText}>
            You'll be logged out on all your devices, including this one.
          </Text>

          <Input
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

        <View style={s.footer}>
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
};

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    flex: {
      flex: 1,
    },
    header: {
      ...surface.header(theme),
    },
    iconButton: {
      ...surface.iconButton(),
    },
    headerTitle: {
      ...surface.headerTitle(theme),
    },
    content: {
      ...surface.content(),
      padding: SPACING.md,
    },
    infoText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      marginBottom: SPACING.lg,
    },
    footer: {
      paddingHorizontal: SPACING.md,
      paddingTop: SPACING.sm,
      paddingBottom: SPACING.md,
      backgroundColor: theme.background,
      borderTopWidth: 1,
      borderTopColor: theme.separator,
    },
  });

export default ChangePasswordScreen;
