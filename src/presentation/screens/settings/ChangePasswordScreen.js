import React, {useState, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  useColorScheme,
} from "react-native";
import Screen from "../../components/common/Screen";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useNavigation} from "@react-navigation/native";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, SHADOWS, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {diContainer} from "../../../di/container";
import Input from "../../components/common/Input";
import Snackbar from "../../components/common/Snackbar";
import {useSnackbar} from "../../hooks/useSnackbar";

import {surface} from "../../theme/commonStyles";
const ChangePasswordScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const colorScheme = useColorScheme();
  const navigation = useNavigation();
  const snackbar = useSnackbar();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const changePasswordUseCase = useMemo(
    () => diContainer.get("ChangePasswordUseCase"),
    [],
  );

  const validateInputs = () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      snackbar.showError("Please fill in all fields");
      return false;
    }

    if (newPassword.length < 8) {
      snackbar.showError("New password must be at least 8 characters");
      return false;
    }

    if (newPassword !== confirmPassword) {
      snackbar.showError("New password and confirm password do not match");
      return false;
    }

    if (oldPassword === newPassword) {
      snackbar.showError("New password must be different from old password");
      return false;
    }

    return true;
  };

  const handleChangePassword = async () => {
    if (!validateInputs()) {
      return;
    }

    try {
      setIsLoading(true);
      await changePasswordUseCase.execute(oldPassword, newPassword);

      snackbar.showSuccess("Password changed successfully");

      // Clear fields
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");

      // Navigate back after a short delay
      setTimeout(() => {
        navigation.goBack();
      }, 1500);
    } catch (error) {
      snackbar.showError(error.message || "Failed to change password");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Screen style={s.container}>
      <StatusBar
        barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
        backgroundColor={theme.background}
      />

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={s.backButton}>
          <Icon name="arrow-left" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Change Password</Text>
        <View style={s.headerSpacer} />
      </View>

      <ScrollView style={s.content}>
        <View style={s.infoCard}>
          <Icon name="shield-lock" size={48} color={theme.primaryBlue} />
          <Text style={s.infoTitle}>Update Your Password</Text>
          <Text style={s.infoText}>
            Choose a strong password to keep your account secure. You will be
            signed out from all devices, including this one.
          </Text>
        </View>

        <View style={s.form}>
          {/* Old Password */}
          <View style={s.inputContainer}>
            <Text style={s.label}>
              Old Password <Text style={s.required}>*</Text>
            </Text>
            <Input
              value={oldPassword}
              onChangeText={setOldPassword}
              placeholder="Enter your current password"
              secureTextEntry={!showOldPassword}
              rightIcon={showOldPassword ? "eye-off" : "eye"}
              onRightIconPress={() => setShowOldPassword(!showOldPassword)}
            />
          </View>

          {/* New Password */}
          <View style={s.inputContainer}>
            <Text style={s.label}>
              New Password <Text style={s.required}>*</Text>
            </Text>
            <Input
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="Enter your new password"
              secureTextEntry={!showNewPassword}
              rightIcon={showNewPassword ? "eye-off" : "eye"}
              onRightIconPress={() => setShowNewPassword(!showNewPassword)}
            />

            <Text style={s.helperText}>Minimum 8 characters</Text>
          </View>

          {/* Confirm Password */}
          <View style={s.inputContainer}>
            <Text style={s.label}>
              Confirm New Password <Text style={s.required}>*</Text>
            </Text>
            <Input
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Re-enter your new password"
              secureTextEntry={!showConfirmPassword}
              rightIcon={showConfirmPassword ? "eye-off" : "eye"}
              onRightIconPress={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
            />
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[s.submitButton, isLoading && s.submitButtonDisabled]}
            onPress={handleChangePassword}
            disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator size="small" color={theme.onPrimary} />
            ) : (
              <>
                <Icon name="check-circle" size={20} color={theme.onPrimary} />
                <Text style={s.submitButtonText}>Change Password</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Snackbar {...snackbar} />
    </Screen>
  );
};

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      ...surface.header(theme),
    },
    backButton: {
      ...surface.iconButton(),
    },
    headerTitle: {
      ...surface.headerTitle(theme),
    },
    headerSpacer: {
      width: 44,
    },
    content: {
      ...surface.content(),
      flex: 1,
      paddingHorizontal: SPACING.lg,
    },
    infoCard: {
      backgroundColor: theme.backgroundCard,
      borderRadius: RADIUS.lg,
      padding: SPACING.xl,
      alignItems: "center",
      marginTop: SPACING.lg,
      marginBottom: SPACING.lg,
      borderWidth: 1,
      borderColor: theme.separator,
      ...SHADOWS.sm,
    },
    infoTitle: {
      ...TYPOGRAPHY.h3,
      fontWeight: "600",
      color: theme.text,
      marginTop: SPACING.md,
      marginBottom: SPACING.xs,
    },
    infoText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      textAlign: "center",
      lineHeight: 22,
    },
    form: {
      marginBottom: SPACING.xl,
    },
    inputContainer: {
      marginBottom: SPACING.lg,
    },
    label: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textBody,
      marginBottom: SPACING.sm,
    },
    required: {
      color: theme.error,
      fontWeight: "bold",
    },
    helperText: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      marginTop: SPACING.xs,
    },
    submitButton: {
      backgroundColor: theme.primaryBlue,
      borderRadius: RADIUS.md,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.sm,
      marginTop: SPACING.lg,
      minHeight: 52,
      paddingHorizontal: SPACING.md,
    },
    submitButtonDisabled: {
      opacity: 0.6,
    },
    submitButtonText: {
      ...TYPOGRAPHY.headline,
      color: theme.onPrimary,
    },
  });

export default ChangePasswordScreen;
