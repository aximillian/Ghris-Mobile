import React, {useState, useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Button from "../../presentation/components/common/Button";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS, CONTROL} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import AuthLayout, {AuthHeader, authSheet} from "./AuthLayout";
import CodeInput, {CODE_LENGTH} from "./CodeInput";
import {verifySignupCode, createAccount, resendSignupCode} from "./authApi";

// Langkah kode dan layar info.
function SignupCodeScreen(props) {
  const route = props.route;
  const navigation = props.navigation;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const form = route.params.form;

  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [note, setNote] = useState(route.params.message);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  // Pesan setelah akun dibuat.
  const [doneMessage, setDoneMessage] = useState("");

  // Ketikan baru menghapus pesan salah yang lama.
  function handleCodeChange(text) {
    setCode(text);
    setCodeError("");
    setErrorMessage("");
  }

  // Cek kode lalu buat akun.
  async function handleVerify() {
    setIsLoading(true);
    setCodeError("");
    setErrorMessage("");
    try {
      await verifySignupCode(form.email, code);
      const message = await createAccount(form);
      setDoneMessage(message);
    } catch (error) {
      if (error.fieldErrors && error.fieldErrors.otp) {
        setCodeError(error.fieldErrors.otp);
      } else {
        setErrorMessage(error.message);
      }
    }
    setIsLoading(false);
  }

  // Kirim ulang kode ke email lalu kosongkan kolom kode.
  async function handleResend() {
    setIsResending(true);
    setCodeError("");
    setErrorMessage("");
    try {
      const message = await resendSignupCode(form.email.trim().toLowerCase());
      setNote(message);
      setCode("");
    } catch (error) {
      setErrorMessage(error.message);
    }
    setIsResending(false);
  }

  // Kembali ke Login tanpa bisa kembali ke form daftar.
  function backToLogin() {
    navigation.reset({index: 0, routes: [{name: "Login"}]});
  }

  if (doneMessage) {
    return (
      <AuthLayout>
        <View style={[styles.content, styles.doneContent]}>
          <View style={styles.doneIcon}>
            <Icon
              name="account-clock-outline"
              size={40}
              color={theme.primaryBlue}
            />
          </View>
          <Text style={styles.title}>
            Your account is waiting for HR approval
          </Text>
          <Text style={styles.subtitle}>{doneMessage}</Text>
          <Button
            title="Back to log in"
            onPress={backToLogin}
            size="large"
            fullWidth
            style={styles.action}
          />
        </View>
      </AuthLayout>
    );
  }

  let resendStyle = styles.resendLink;
  let resendText = "Resend code";
  if (isResending) {
    resendStyle = styles.resendDisabled;
    resendText = "Sending...";
  }

  return (
    <AuthLayout>
      <AuthHeader title="Check your email" onBack={() => navigation.goBack()} />

      <View style={styles.content}>
        <Text style={styles.title}>Enter the 6-digit code</Text>
        <Text style={styles.subtitle}>
          {note}
          {"\n"}
          <Text style={styles.emailText}>{form.email.trim()}</Text>
        </Text>

        <CodeInput
          value={code}
          onChangeText={handleCodeChange}
          error={codeError}
          editable={!isLoading}
        />

        <View style={styles.resendRow}>
          <Text style={styles.resendText}>Didn't get it? </Text>
          <TouchableOpacity
            hitSlop={CONTROL.hitSlop}
            onPress={handleResend}
            disabled={isResending || isLoading}>
            <Text style={resendStyle}>{resendText}</Text>
          </TouchableOpacity>
        </View>

        {errorMessage ? (
          <View style={styles.errorBox}>
            <Icon
              name="alert-circle-outline"
              size={20}
              color={theme.errorColor}
            />
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        <Button
          title="Create account"
          onPress={handleVerify}
          loading={isLoading}
          disabled={code.length !== CODE_LENGTH}
          size="large"
          fullWidth
          style={styles.action}
        />
      </View>
    </AuthLayout>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    content: {
      ...authSheet(theme),
      marginTop: SPACING.lg,
    },
    doneContent: {
      marginTop: SPACING.xxl,
      alignItems: "center",
    },
    doneIcon: {
      width: 72,
      height: 72,
      borderRadius: RADIUS.full,
      backgroundColor: theme.primaryBlueLight,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: SPACING.lg,
    },
    title: {
      ...TYPOGRAPHY.title2,
      color: theme.textMain,
      marginBottom: SPACING.xs,
      textAlign: "center",
    },
    subtitle: {
      ...TYPOGRAPHY.subheadline,
      fontWeight: "400",
      color: theme.textSecondary,
      textAlign: "center",
      marginBottom: SPACING.lg,
    },
    emailText: {
      fontWeight: "600",
      color: theme.textMain,
    },
    resendRow: {
      flexDirection: "row",
      justifyContent: "center",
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

export default SignupCodeScreen;
