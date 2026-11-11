import React, {useMemo} from "react";
import {View, Text, TouchableOpacity, StyleSheet, Image} from "react-native";
import {useNavigation, useFocusEffect} from "@react-navigation/native";
import AuthLayout, {authSheet} from "./AuthLayout";
import {useLoginViewModel} from "./viewmodels/LoginViewModel";
import {diContainer} from "../../../di/container";
import {Logger} from "../../../infrastructure/logger/Logger";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import Snackbar from "../../components/common/Snackbar";
import {useSnackbar} from "../../hooks/useSnackbar";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, SHADOWS, CONTROL} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {useResponsive} from "../../theme/responsive";

const LoginScreen = () => {
  Logger.info("🖥️ LoginScreen rendering...");

  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const layout = useResponsive();
  const logoSize = layout.scale(layout.isShort ? 72 : 88);
  const loginUseCase = useMemo(() => diContainer.get("LoginUseCase"), []);
  const snackbar = useSnackbar();

  const {
    state,
    setEmail,
    setPassword,
    toggleRememberMe,
    toggleShowPassword,
    clearErrors,
    login,
  } = useLoginViewModel(loginUseCase);

  // Clear errors when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      clearErrors();
    }, []),
  );

  const handleLogin = async () => {
    try {
      const success = await login();
      if (success) {
        snackbar.showSuccess("Login successful! Welcome back!");
        // registerFcm() sudah dipanggil di AuthRepository.login() setelah token disimpan.
        setTimeout(() => {
          navigation.reset({
            index: 0,
            routes: [{name: "Home"}],
          });
        }, 1000);
      }
    } catch (error) {
      snackbar.showError(error.message || "Login failed. Please try again.");
    }
  };

  return (
    <AuthLayout overlay={<Snackbar {...snackbar} />}>
      {/* Brand */}
      <View style={[s.header, layout.isShort && s.headerShort]}>
        <View style={[s.logoTile, {width: logoSize, height: logoSize}]}>
          <Image
            source={require("../../../assets/ghris_mark.png")}
            style={s.logo}
            resizeMode="contain"
          />
        </View>
        <Text style={s.appName}>GHRIS</Text>
        <Text style={s.headerSubtitle}>Human Resource Information System</Text>
      </View>

      {/* Sheet */}
      <View style={s.content}>
        <View style={s.welcomeSection}>
          <Text style={s.title}>Welcome back</Text>
          <Text style={s.subtitle}>Sign in with your work account</Text>
        </View>

        <Input
          label="Email"
          placeholder="name@company.com"
          value={state.email}
          onChangeText={setEmail}
          leftIcon="email-outline"
          error={state.emailError}
          required
          keyboardType="email-address"
          autoCapitalize="none"
          onFocus={() => Logger.debug("🎯 Email focused")}
        />

        <Input
          label="Password"
          placeholder="Enter your password"
          value={state.password}
          onChangeText={setPassword}
          leftIcon="lock-outline"
          rightIcon={state.showPassword ? "eye-outline" : "eye-off-outline"}
          onRightIconPress={toggleShowPassword}
          error={state.passwordError}
          required
          secureTextEntry={!state.showPassword}
          onFocus={() => Logger.debug("🎯 Password focused")}
        />

        <View style={s.row}>
          <TouchableOpacity
            hitSlop={CONTROL.hitSlop}
            onPress={() => navigation.navigate("ForgotPassword")}>
            <Text style={s.forgotLink}>Forgot password?</Text>
          </TouchableOpacity>
        </View>

        <Button
          title="Login"
          onPress={handleLogin}
          loading={state.isLoading}
          size="large"
          fullWidth
        />

        <View style={s.divider}>
          <View style={s.dividerLine} />
          <Text style={s.dividerText}>or</Text>
          <View style={s.dividerLine} />
        </View>

        <Button
          title="Register"
          variant="tonal"
          size="large"
          leftIcon="account-plus-outline"
          onPress={() => navigation.navigate("Register")}
          fullWidth
        />
      </View>
    </AuthLayout>
  );
};

const styles = theme =>
  StyleSheet.create({
    header: {
      alignItems: "center",
      paddingTop: SPACING.xxl,
      paddingBottom: SPACING.xl,
      paddingHorizontal: SPACING.md,
    },
    headerShort: {
      paddingTop: SPACING.lg,
      paddingBottom: SPACING.mlg,
    },
    logoTile: {
      borderRadius: 20,
      backgroundColor: theme.white,
      alignItems: "center",
      justifyContent: "center",
      ...SHADOWS.lg,
      shadowOffset: {width: 0, height: 12},
      shadowOpacity: 0.12,
      shadowRadius: 32,
      elevation: 8,
    },
    logo: {
      width: "72%",
      height: "72%",
    },
    appName: {
      ...TYPOGRAPHY.title1,
      color: theme.onPrimary,
      marginTop: SPACING.md,
    },
    headerSubtitle: {
      ...TYPOGRAPHY.footnote,
      color: theme.onPrimaryMuted,
      marginTop: SPACING.xs,
      textAlign: "center",
    },
    content: authSheet(theme),
    welcomeSection: {
      marginBottom: SPACING.lg,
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
    },
    row: {
      flexDirection: "row",
      justifyContent: "flex-end",
      alignItems: "center",
      marginBottom: SPACING.lg,
    },
    forgotLink: {
      ...TYPOGRAPHY.subheadline,
      color: theme.primaryBlue,
      fontWeight: "600",
    },
    divider: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.smd,
      marginVertical: SPACING.md,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: theme.separator,
    },
    dividerText: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
  });

export default LoginScreen;
