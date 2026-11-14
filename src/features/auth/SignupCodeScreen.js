// Langkah akhir daftar akun: isi kode dari email, akun dibuat, lalu info bahwa akun menunggu persetujuan HR.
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

const SignupCodeScreen = ({route, navigation}) => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const form = route.params.form;

  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [note, setNote] = useState(route.params.message);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  // Pesan dari Service setelah akun dibuat. Selama masih kosong, layar menampilkan kolom kode.
  const [doneMessage, setDoneMessage] = useState("");

  function handleCodeChange(text) {
    setCode(text);
    setCodeError("");
    setErrorMessage("");
  }

  // Cek kode lalu buat akun. Kode salah ditandai di bawah kotak kode.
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

  function backToLogin() {
    navigation.reset({index: 0, routes: [{name: "Login"}]});
  }

  if (doneMessage) {
    return (
      <AuthLayout>
        <View style={[s.content, s.doneContent]}>
          <View style={s.doneIcon}>
            <Icon
              name="account-clock-outline"
              size={40}
              color={theme.primaryBlue}
            />
          </View>
          <Text style={s.title}>Your account is waiting for HR approval</Text>
          <Text style={s.subtitle}>{doneMessage}</Text>
          <Button
            title="Back to log in"
            onPress={backToLogin}
            size="large"
            fullWidth
            style={s.action}
          />
        </View>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <AuthHeader title="Check your email" onBack={() => navigation.goBack()} />

      <View style={s.content}>
        <Text style={s.title}>Enter the 6-digit code</Text>
        <Text style={s.subtitle}>
          {note}
          {"\n"}
          <Text style={s.emailText}>{form.email.trim()}</Text>
        </Text>

        <CodeInput
          value={code}
          onChangeText={handleCodeChange}
          error={codeError}
          editable={!isLoading}
        />

        <View style={s.resendRow}>
          <Text style={s.resendText}>Didn't get it? </Text>
          <TouchableOpacity
            hitSlop={CONTROL.hitSlop}
            onPress={handleResend}
            disabled={isResending || isLoading}>
            <Text style={isResending ? s.resendDisabled : s.resendLink}>
              {isResending ? "Sending..." : "Resend code"}
            </Text>
          </TouchableOpacity>
        </View>

        {errorMessage ? (
          <View style={s.errorBox}>
            <Icon
              name="alert-circle-outline"
              size={20}
              color={theme.errorColor}
            />
            <Text style={s.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        <Button
          title="Create account"
          onPress={handleVerify}
          loading={isLoading}
          disabled={code.length !== CODE_LENGTH}
          size="large"
          fullWidth
          style={s.action}
        />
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
