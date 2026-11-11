import React, {useRef, useEffect, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from "react-native";
import AuthLayout, {AuthHeader, authSheet} from "./AuthLayout";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, SHADOWS, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import Button from "../../components/common/Button";
import {useOtpViewModel} from "./viewmodels/OtpViewModel";
import {diContainer} from "../../../di/container";
import Snackbar from "../../components/common/Snackbar";
import {useSnackbar} from "../../hooks/useSnackbar";
import {APP_CONSTANTS} from "../../../shared/constants/AppConstants";

const OtpScreen = ({route, navigation}) => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const {email, registerData} = route.params;
  const snackbar = useSnackbar();

  // Initialize UseCases from DI container
  const verifyOtpUseCase = useMemo(
    () => diContainer.get("VerifyOtpUseCase"),
    [],
  );
  const resendOtpUseCase = useMemo(
    () => diContainer.get("ResendOtpUseCase"),
    [],
  );
  const registerUseCase = useMemo(() => diContainer.get("RegisterUseCase"), []);

  // Initialize ViewModel
  const {state, setOtp, verifyOtp, resendOtp} = useOtpViewModel(
    verifyOtpUseCase,
    resendOtpUseCase,
  );

  // A single real TextInput (invisible) owns the OTP value and receives focus,
  // paste and SMS autofill. The 6 boxes below only render its value; this avoids
  // the digit-shifting bug that happens when each box is its own controlled input.
  const hiddenInputRef = useRef(null);

  // Focus the hidden input on mount so the keyboard opens automatically.
  useEffect(() => {
    const timer = setTimeout(() => {
      hiddenInputRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const otpDigits = Array.from(
    {length: APP_CONSTANTS.OTP_LENGTH},
    (_, index) => state.otp[index] || "",
  );

  const activeIndex =
    state.otp.length < APP_CONSTANTS.OTP_LENGTH ? state.otp.length : -1;

  const handleOtpChange = text => {
    setOtp(text.replace(/[^0-9]/g, ""));
  };

  const handleVerifyOtp = async () => {
    const isValid = await verifyOtp(email);

    if (!isValid) {
      return;
    }

    // If OTP is valid, complete registration
    try {
      await registerUseCase.execute({
        email: registerData.email,
        password: registerData.password,
        name: registerData.name,
        phone: registerData.phone,
        address: registerData.address,
        roleId: registerData.roleId,
        roleName: registerData.roleName,
        gender: registerData.gender,
        signature: registerData.signature,
      });

      snackbar.showSuccess("Registration successful! Please login.");
      setTimeout(() => {
        navigation.navigate("Login");
      }, 1500);
    } catch (error) {
      snackbar.showError(error?.message || "Failed to complete registration");
    }
  };

  const handleResendOtp = async () => {
    const success = await resendOtp(email);
    if (success) {
      snackbar.showSuccess("A new OTP code has been sent to your email");
      hiddenInputRef.current?.focus();
    }
  };

  return (
    <AuthLayout overlay={<Snackbar {...snackbar} />}>
      <AuthHeader title="OTP Verification" onBack={() => navigation.goBack()} />

      {/* Main Content */}
      <View style={s.mainContent}>
        <View style={s.formContainer}>
          <Icon
            name="shield-check"
            size={80}
            color={theme.primaryBlue}
            style={s.icon}
          />

          <Text style={s.welcomeText}>Check Your Email</Text>
          <Text style={s.subText}>
            Enter the 6-digit OTP code sent to{"\n"}
            <Text style={s.emailText}>{email}</Text>
          </Text>

          {/* Success Message */}
          {state.successMessage ? (
            <View style={s.successContainer}>
              <Icon name="check-circle" size={20} color={theme.success} />
              <Text style={s.successText}>{state.successMessage}</Text>
            </View>
          ) : null}

          {/* OTP Input Boxes */}
          <View style={s.otpContainer}>
            <TouchableOpacity
              style={s.otpBoxesContainer}
              activeOpacity={1}
              onPress={() => hiddenInputRef.current?.focus()}>
              <View style={s.otpBoxesRow} pointerEvents="none">
                {otpDigits.map((digit, index) => (
                  <View
                    key={index}
                    style={[
                      s.otpBox,
                      digit !== "" && s.otpBoxFilled,
                      activeIndex === index && s.otpBoxActive,
                      state.otpError && s.otpBoxError,
                    ]}>
                    <Text style={s.otpDigitText}>{digit}</Text>
                  </View>
                ))}
              </View>

              <TextInput
                ref={hiddenInputRef}
                value={state.otp}
                onChangeText={handleOtpChange}
                keyboardType="number-pad"
                maxLength={APP_CONSTANTS.OTP_LENGTH}
                textContentType="oneTimeCode"
                autoComplete="sms-otp"
                caretHidden
                editable={!state.isLoading && !state.isResending}
                style={s.hiddenInput}
              />
            </TouchableOpacity>

            {/* Error Message */}
            {state.otpError ? (
              <View style={s.errorContainer}>
                <Icon name="alert-circle" size={16} color={theme.error} />
                <Text style={s.errorText}>{state.otpError}</Text>
              </View>
            ) : null}
          </View>

          {/* Verify Button */}
          <Button
            title="Verify"
            onPress={handleVerifyOtp}
            variant="primary"
            loading={state.isLoading}
            disabled={
              state.isLoading || state.otp.length !== APP_CONSTANTS.OTP_LENGTH
            }
          />

          {/* Resend OTP */}
          <View style={s.resendContainer}>
            <Text style={s.resendText}>Didn't receive code? </Text>
            <TouchableOpacity
              onPress={handleResendOtp}
              disabled={state.isResending || state.isLoading}>
              <Text
                style={[
                  s.resendLink,
                  (state.isResending || state.isLoading) &&
                    s.resendLinkDisabled,
                ]}>
                {state.isResending ? "Sending..." : "Resend"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </AuthLayout>
  );
};

const styles = theme =>
  StyleSheet.create({
    mainContent: {
      ...authSheet(theme),
      marginTop: SPACING.lg,
    },
    formContainer: {
      alignItems: "center",
    },
    icon: {
      marginBottom: SPACING.lg,
    },
    welcomeText: {
      ...TYPOGRAPHY.h2,
      color: theme.text,
      fontWeight: "700",
      marginBottom: SPACING.sm,
      textAlign: "center",
    },
    subText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      textAlign: "center",
      marginBottom: SPACING.xl,
      lineHeight: 22,
    },
    emailText: {
      ...TYPOGRAPHY.body,
      color: theme.primaryBlue,
      fontWeight: "600",
    },
    successContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.successLight,
      paddingVertical: SPACING.sm,
      paddingHorizontal: SPACING.md,
      borderRadius: RADIUS.lg,
      marginBottom: SPACING.md,
      width: "100%",
    },
    successText: {
      ...TYPOGRAPHY.caption,
      color: theme.success,
      marginLeft: SPACING.xs,
      flex: 1,
    },
    otpContainer: {
      width: "100%",
      marginBottom: SPACING.xl,
      alignItems: "center",
    },
    otpBoxesContainer: {
      width: "100%",
      position: "relative",
    },
    otpBoxesRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      width: "100%",
      paddingHorizontal: SPACING.xs,
    },
    otpBox: {
      width: 48,
      height: 56,
      borderWidth: 2,
      borderColor: theme.border,
      borderRadius: RADIUS.lg,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme.white,
      ...SHADOWS.sm,
    },
    otpDigitText: {
      fontSize: TYPOGRAPHY.fontSize.xxl,
      fontWeight: "700",
      color: theme.text,
    },
    otpBoxFilled: {
      borderColor: theme.primaryBlue,
      backgroundColor: theme.white,
    },
    otpBoxActive: {
      borderColor: theme.primaryBlue,
      borderWidth: 2.5,
      backgroundColor: theme.primaryBlueLight,
    },
    otpBoxError: {
      borderColor: theme.error,
    },
    // Invisible input that actually owns focus, typing, paste and SMS autofill.
    // It is stacked above the visual boxes (which have pointerEvents="none")
    // so every tap on the row focuses this single source of truth.
    hiddenInput: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      opacity: 0,
    },
    errorContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: SPACING.sm,
      paddingHorizontal: SPACING.xs,
    },
    errorText: {
      ...TYPOGRAPHY.caption,
      color: theme.error,
      marginLeft: SPACING.xs,
    },
    resendContainer: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      marginTop: SPACING.lg,
    },
    resendText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
    },
    resendLink: {
      ...TYPOGRAPHY.body,
      color: theme.primaryBlue,
      fontWeight: "600",
    },
    resendLinkDisabled: {
      color: theme.textMuted,
    },
  });

export default OtpScreen;
