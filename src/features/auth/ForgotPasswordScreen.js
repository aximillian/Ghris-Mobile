// Lupa password dalam tiga langkah: email, kode 6 digit dari email, lalu password baru.
import React, {useState, useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useNavigation} from "@react-navigation/native";
import Input from "../../presentation/components/common/Input";
import Button from "../../presentation/components/common/Button";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS, CONTROL} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import AuthLayout, {AuthHeader, authSheet} from "./AuthLayout";
import CodeInput, {CODE_LENGTH} from "./CodeInput";
import {
  requestPasswordCode,
  verifyPasswordCode,
  resetPassword,
} from "./authApi";

// Ikon mata untuk kolom password: "eye" saat tersembunyi, "eye-off" saat terlihat.
function eyeIcon(visible) {
  if (visible) {
    return "eye-off";
  }
  return "eye";
}

const ForgotPasswordScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();

  // Langkah yang tampil: "email", "code", atau "password".
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  // Pesan kode terkirim dari Service, tampil di langkah kode.
  const [note, setNote] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function clearErrors() {
    setFieldErrors({});
    setErrorMessage("");
  }

  // Tampilkan kesalahan dari Service: per kolom kalau ada, selain itu di atas tombol.
  function showError(error) {
    if (error.fieldErrors) {
      setFieldErrors(error.fieldErrors);
    } else {
      setErrorMessage(error.message);
    }
  }

  async function handleSendCode() {
    setIsLoading(true);
    clearErrors();
    try {
      const message = await requestPasswordCode(email);
      setNote(message);
      setCode("");
      setStep("code");
    } catch (error) {
      showError(error);
    }
    setIsLoading(false);
  }

  async function handleResend() {
    setIsLoading(true);
    clearErrors();
    try {
      const message = await requestPasswordCode(email);
      setNote(message);
      setCode("");
    } catch (error) {
      showError(error);
    }
    setIsLoading(false);
  }

  async function handleVerifyCode() {
    setIsLoading(true);
    clearErrors();
    try {
      await verifyPasswordCode(email, code);
      setStep("password");
    } catch (error) {
      showError(error);
    }
    setIsLoading(false);
  }

  // Simpan password baru, lalu kembali ke Login setelah pesan dibaca.
  async function handleReset() {
    setIsLoading(true);
    clearErrors();
    try {
      const message = await resetPassword(email, newPassword, confirmPassword);
      show({
        type: "info",
        variant: "success",
        title: "Password updated",
        message: message,
        confirmText: "Log in",
        onConfirm: () =>
          navigation.reset({index: 0, routes: [{name: "Login"}]}),
      });
    } catch (error) {
      showError(error);
    }
    setIsLoading(false);
  }

  // Tombol kembali mundur satu langkah, dari langkah pertama kembali ke Login.
  function handleBack() {
    clearErrors();
    if (step === "password") {
      setNewPassword("");
      setConfirmPassword("");
      setStep("code");
    } else if (step === "code") {
      setStep("email");
    } else {
      navigation.goBack();
    }
  }

  function renderEmailStep() {
    return (
      <>
        <Text style={s.stepLabel}>Step 1 of 3</Text>
        <Text style={s.title}>Forgot your password?</Text>
        <Text style={s.subtitle}>
          Enter your email and we'll send you a code to reset it.
        </Text>
        <Input
          label="Email"
          placeholder="name@company.com"
          value={email}
          onChangeText={text => {
            setEmail(text);
            clearErrors();
          }}
          leftIcon="email-outline"
          error={fieldErrors.UserEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          editable={!isLoading}
        />
        {renderErrorBox()}
        <Button
          title="Send code"
          onPress={handleSendCode}
          loading={isLoading}
          size="large"
          fullWidth
          style={s.action}
        />
      </>
    );
  }

  function renderCodeStep() {
    return (
      <>
        <Text style={s.stepLabel}>Step 2 of 3</Text>
        <Text style={s.title}>Enter the 6-digit code</Text>
        <Text style={s.subtitle}>
          {note}
          {"\n"}
          <Text style={s.emailText}>{email.trim()}</Text>
        </Text>
        <CodeInput
          value={code}
          onChangeText={text => {
            setCode(text);
            clearErrors();
          }}
          error={fieldErrors.otp}
          editable={!isLoading}
        />
        <View style={s.resendRow}>
          <Text style={s.resendText}>Didn't get it? </Text>
          <TouchableOpacity
            hitSlop={CONTROL.hitSlop}
            onPress={handleResend}
            disabled={isLoading}>
            <Text style={isLoading ? s.resendDisabled : s.resendLink}>
              Resend code
            </Text>
          </TouchableOpacity>
        </View>
        {renderErrorBox()}
        <Button
          title="Continue"
          onPress={handleVerifyCode}
          loading={isLoading}
          disabled={code.length !== CODE_LENGTH}
          size="large"
          fullWidth
          style={s.action}
        />
      </>
    );
  }

  function renderPasswordStep() {
    return (
      <>
        <Text style={s.stepLabel}>Step 3 of 3</Text>
        <Text style={s.title}>Create a new password</Text>
        <Text style={s.subtitle}>
          You'll be logged out on all your devices.
        </Text>
        <Input
          label="New password"
          placeholder="At least 8 characters"
          value={newPassword}
          onChangeText={text => {
            setNewPassword(text);
            clearErrors();
          }}
          leftIcon="lock-outline"
          rightIcon={eyeIcon(showNew)}
          onRightIconPress={() => setShowNew(!showNew)}
          error={fieldErrors.newPassword}
          secureTextEntry={!showNew}
          editable={!isLoading}
        />
        <Input
          label="Confirm new password"
          placeholder="Type it again"
          value={confirmPassword}
          onChangeText={text => {
            setConfirmPassword(text);
            clearErrors();
          }}
          leftIcon="lock-check-outline"
          rightIcon={eyeIcon(showConfirm)}
          onRightIconPress={() => setShowConfirm(!showConfirm)}
          error={fieldErrors.confirmPassword}
          secureTextEntry={!showConfirm}
          editable={!isLoading}
        />
        {renderErrorBox()}
        <Button
          title="Update password"
          onPress={handleReset}
          loading={isLoading}
          size="large"
          fullWidth
          style={s.action}
        />
      </>
    );
  }

  function renderErrorBox() {
    if (!errorMessage) {
      return null;
    }
    return (
      <View style={s.errorBox}>
        <Icon name="alert-circle-outline" size={20} color={theme.errorColor} />
        <Text style={s.errorText}>{errorMessage}</Text>
      </View>
    );
  }

  return (
    <AuthLayout overlay={<ConfirmModal {...dialogProps} />}>
      <AuthHeader title="Reset password" onBack={handleBack} />

      <View style={s.content}>
        {step === "email" && renderEmailStep()}
        {step === "code" && renderCodeStep()}
        {step === "password" && renderPasswordStep()}
      </View>
    </AuthLayout>
  );
};

const createStyles = theme =>
  StyleSheet.create({
    content: {
      ...authSheet(theme),
      marginTop: SPACING.lg,
    },
    stepLabel: {
      ...TYPOGRAPHY.footnote,
      fontWeight: "600",
      color: theme.primaryBlue,
      marginBottom: SPACING.xs,
    },
    title: {
      ...TYPOGRAPHY.title2,
      color: theme.textMain,
      marginBottom: SPACING.xs,
    },
    subtitle: {
      ...TYPOGRAPHY.subheadline,
      fontWeight: "400",
      color: theme.textSecondary,
      marginBottom: SPACING.lg,
    },
    emailText: {
      fontWeight: "600",
      color: theme.textMain,
    },
    resendRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: SPACING.md,
    },
    resendText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textSecondary,
    },
    resendLink: {
      ...TYPOGRAPHY.subheadline,
      fontWeight: "600",
      color: theme.primaryBlue,
    },
    resendDisabled: {
      ...TYPOGRAPHY.subheadline,
      fontWeight: "600",
      color: theme.textMuted,
    },
    errorBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      backgroundColor: theme.errorLight,
      padding: SPACING.smd,
      borderRadius: RADIUS.md,
      marginBottom: SPACING.md,
    },
    errorText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.errorColor,
      flex: 1,
    },
    action: {
      marginTop: SPACING.sm,
    },
  });

export default ForgotPasswordScreen;
