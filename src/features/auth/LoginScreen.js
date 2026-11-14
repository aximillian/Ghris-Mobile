// Layar login: email dan password, lalu langsung ke Home. Pesan salah login berasal dari Service.
import React, {useState, useMemo} from "react";
import {View, Text, TouchableOpacity, StyleSheet, Image} from "react-native";
import {useNavigation, useRoute} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Input from "../../presentation/components/common/Input";
import Button from "../../presentation/components/common/Button";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {
  SPACING,
  SHADOWS,
  CONTROL,
  RADIUS,
} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {useResponsive} from "../../presentation/theme/responsive";
import AuthLayout, {authSheet} from "./AuthLayout";
import {login} from "./authApi";

const LoginScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const layout = useResponsive();
  // Pesan saat sesi berakhir, misalnya setelah ganti password atau login dari tempat lain.
  let notice = null;
  if (route.params && route.params.notice) {
    notice = route.params.notice;
  }
  let logoSize = layout.scale(88);
  if (layout.isShort) {
    logoSize = layout.scale(72);
  }

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function handleEmailChange(text) {
    setEmail(text);
    setFieldErrors({});
    setErrorMessage("");
  }

  function handlePasswordChange(text) {
    setPassword(text);
    setFieldErrors({});
    setErrorMessage("");
  }

  // Kirim ke Service. Isian kosong ditandai per kolom, salah login tampil di atas tombol.
  async function handleLogin() {
    setIsLoading(true);
    setFieldErrors({});
    setErrorMessage("");
    try {
      await login(email, password);
      navigation.reset({index: 0, routes: [{name: "Home"}]});
    } catch (error) {
      if (error.fieldErrors) {
        setFieldErrors(error.fieldErrors);
      } else {
        setErrorMessage(error.message);
      }
      setIsLoading(false);
    }
  }

  return (
    <AuthLayout>
      <View style={[s.header, layout.isShort && s.headerShort]}>
        <View style={[s.logoTile, {width: logoSize, height: logoSize}]}>
          <Image
            source={require("../../assets/ghris_mark.png")}
            style={s.logo}
            resizeMode="contain"
          />
        </View>
        <Text style={s.appName}>GHRIS</Text>
      </View>

      <View style={s.content}>
        <View style={s.welcomeSection}>
          <Text style={s.title}>Welcome back</Text>
          <Text style={s.subtitle}>Log in with your work email.</Text>
        </View>

        {notice ? (
          <View style={s.noticeBox}>
            <Icon
              name="information-outline"
              size={20}
              color={theme.primaryBlue}
            />
            <Text style={s.noticeText}>{notice}</Text>
          </View>
        ) : null}

        <Input
          label="Email"
          placeholder="name@company.com"
          value={email}
          onChangeText={handleEmailChange}
          leftIcon="email-outline"
          error={fieldErrors.UserEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          editable={!isLoading}
        />

        <Input
          label="Password"
          placeholder="Your password"
          value={password}
          onChangeText={handlePasswordChange}
          leftIcon="lock-outline"
          rightIcon={showPassword ? "eye-off-outline" : "eye-outline"}
          onRightIconPress={() => setShowPassword(!showPassword)}
          error={fieldErrors.UserPassword}
          secureTextEntry={!showPassword}
          autoComplete="password"
          editable={!isLoading}
        />

        <View style={s.forgotRow}>
          <TouchableOpacity
            hitSlop={CONTROL.hitSlop}
            onPress={() => navigation.navigate("ForgotPassword")}>
            <Text style={s.linkText}>Forgot password?</Text>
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
          title="Log in"
          onPress={handleLogin}
          loading={isLoading}
          size="large"
          fullWidth
        />

        <Button
          title="Create an account"
          variant="tertiary"
          size="large"
          onPress={() => navigation.navigate("Register")}
          fullWidth
          style={s.secondaryAction}
        />
      </View>
    </AuthLayout>
  );
};

const createStyles = theme =>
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
    forgotRow: {
      flexDirection: "row",
      justifyContent: "flex-end",
      marginBottom: SPACING.lg,
    },
    linkText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.primaryBlue,
      fontWeight: "600",
    },
    noticeBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      backgroundColor: theme.primaryBlueLight,
      padding: SPACING.smd,
      borderRadius: RADIUS.md,
      marginBottom: SPACING.md,
    },
    noticeText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
      flex: 1,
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
    secondaryAction: {
      marginTop: SPACING.sm,
    },
  });

export default LoginScreen;
