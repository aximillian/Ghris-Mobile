import React, {useState, useMemo} from "react";
import {View, Text, TouchableOpacity, StyleSheet, Image} from "react-native";
import {useNavigation, useRoute} from "@react-navigation/native";
import Input from "../../presentation/components/common/Input";
import Button from "../../presentation/components/common/Button";
import FormMessage from "../../presentation/components/common/FormMessage";
import {useFormFocus} from "../../presentation/hooks/useFormFocus";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, CONTROL} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {useResponsive} from "../../presentation/theme/responsive";
import AuthLayout, {authSheet, PASSWORD_TOGGLE} from "./AuthLayout";
import {login} from "./authApi";

// Halaman login.
function LoginScreen() {
  const {scrollRef, fieldRef, revealErrors} = useFormFocus([
    "UserEmail",
    "UserPassword",
  ]);
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const layout = useResponsive();
  // Pesan saat sesi berakhir.
  let notice = null;
  if (route.params && route.params.notice) {
    notice = route.params.notice;
  }
  let logoSize = layout.scale(44);
  if (layout.isShort) {
    logoSize = layout.scale(40);
  }

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Ketikan baru menghapus pesan salah yang lama.
  function handleEmailChange(text) {
    setEmail(text);
    const nextErrors = {...fieldErrors};
    delete nextErrors.UserEmail;
    setFieldErrors(nextErrors);
    setErrorMessage("");
  }

  // Ketikan baru menghapus pesan salah yang lama.
  function handlePasswordChange(text) {
    setPassword(text);
    const nextErrors = {...fieldErrors};
    delete nextErrors.UserPassword;
    setFieldErrors(nextErrors);
    setErrorMessage("");
  }

  // Kirim login ke Service.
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
        revealErrors(error.fieldErrors);
      } else {
        setErrorMessage(error.message);
      }
      setIsLoading(false);
    }
  }

  return (
    <AuthLayout scrollRef={scrollRef}>
      <View style={[styles.header, layout.isShort && styles.headerShort]}>
        <View style={[styles.logoTile, {width: logoSize, height: logoSize}]}>
          <Image
            source={require("../../assets/ghris_mark.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.appName}>GHRIS</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.welcomeSection}>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Log in with your work email.</Text>
        </View>

        <FormMessage tone="info" message={notice} />

        <Input
          ref={fieldRef("UserEmail")}
          required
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
          ref={fieldRef("UserPassword")}
          required
          label="Password"
          placeholder="Your password"
          value={password}
          onChangeText={handlePasswordChange}
          leftIcon="lock-outline"
          rightIcon={PASSWORD_TOGGLE}
          onRightIconPress={() => setShowPassword(!showPassword)}
          error={fieldErrors.UserPassword}
          secureTextEntry={!showPassword}
          autoComplete="password"
          editable={!isLoading}
        />

        <View style={styles.forgotRow}>
          <TouchableOpacity
            hitSlop={CONTROL.hitSlop}
            onPress={() => navigation.navigate("ForgotPassword")}>
            <Text style={styles.linkText}>Forgot password?</Text>
          </TouchableOpacity>
        </View>

        <FormMessage message={errorMessage} />

        <Button
          title="Log in"
          onPress={handleLogin}
          loading={isLoading}
          size="large"
          fullWidth
        />

        <Button
          title="Create an account"
          variant="neutral"
          size="large"
          onPress={() => navigation.navigate("Register")}
          fullWidth
          style={styles.secondaryAction}
        />
      </View>
    </AuthLayout>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    header: {
      width: "100%",
      maxWidth: 560,
      alignSelf: "center",
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      paddingTop: SPACING.lg,
      paddingBottom: SPACING.lg,
      paddingHorizontal: SPACING.sm,
    },
    headerShort: {
      paddingTop: SPACING.lg,
      paddingBottom: SPACING.lg,
    },
    logoTile: {
      alignItems: "center",
      justifyContent: "center",
    },
    logo: {
      width: "100%",
      height: "100%",
    },
    appName: {
      ...TYPOGRAPHY.title3,
      color: theme.textMain,
    },
    content: authSheet(theme),
    welcomeSection: {
      marginBottom: SPACING.lg,
    },
    title: {
      ...TYPOGRAPHY.title1,
      color: theme.textMain,
      marginBottom: SPACING.sm,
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
    secondaryAction: {
      marginTop: SPACING.sm,
    },
  });

export default LoginScreen;
