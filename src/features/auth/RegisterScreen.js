import React, {useMemo, useState} from "react";
import {View, Text, StyleSheet} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useNavigation} from "@react-navigation/native";
import Input from "../../presentation/components/common/Input";
import Button from "../../presentation/components/common/Button";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useDiscardGuard} from "../../presentation/hooks/useDiscardGuard";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import AuthLayout, {AuthHeader, authSheet} from "./AuthLayout";
import ChoiceButton from "./ChoiceButton";
import RegisterAboutFields from "./RegisterAboutFields";
import SignatureField from "./SignatureField";
import SignatureModal from "./SignatureModal";
import {SIGNUP_ROLES, sendSignupCode} from "./authApi";

// Pilihan jenis kelamin. value dikirim ke Service.
const GENDERS = [
  {value: true, label: "Male", icon: "gender-male"},
  {value: false, label: "Female", icon: "gender-female"},
];

// Ikon mata kolom password.
function eyeIcon(visible) {
  if (visible) {
    return "eye-off";
  }
  return "eye";
}

// Sapaan, form daftar per bagian, dan tombol Create account.
function RegisterScreen() {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [gender, setGender] = useState(true);
  const [roleName, setRoleName] = useState(SIGNUP_ROLES[0].value);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [signature, setSignature] = useState(null);
  const [showSignModal, setShowSignModal] = useState(false);
  // Pesan per kolom.
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const {dialogProps, show} = useDialog();

  // Tanya dulu sebelum keluar.
  const hasChanges =
    name !== "" ||
    email !== "" ||
    phone !== "" ||
    address !== "" ||
    password !== "" ||
    confirmPassword !== "" ||
    signature !== null;
  useDiscardGuard(hasChanges, show, "What you've typed won't be saved.");

  // Handler isian.
  function changeField(setter, key) {
    return value => {
      setter(value);
      if (fieldErrors[key]) {
        const nextErrors = {...fieldErrors};
        delete nextErrors[key];
        setFieldErrors(nextErrors);
      }
      setErrorMessage("");
    };
  }

  // Kirim form daftar.
  async function handleCreateAccount() {
    setErrorMessage("");
    setFieldErrors({});

    const form = {
      name: name,
      email: email,
      phone: phone,
      address: address,
      gender: gender,
      roleName: roleName,
      password: password,
      confirmPassword: confirmPassword,
      signature: signature,
    };

    setIsLoading(true);
    try {
      const message = await sendSignupCode(form);
      setIsLoading(false);
      navigation.navigate("SignupCode", {form: form, message: message});
    } catch (error) {
      if (error.fieldErrors) {
        setFieldErrors(error.fieldErrors);
      } else {
        setErrorMessage(error.message);
      }
      setIsLoading(false);
    }
  }

  // Simpan tanda tangan dari modal lalu tutup modalnya.
  function handleSignatureDone(base64) {
    setSignature(base64);
    if (fieldErrors.UserSignBase64) {
      const nextErrors = {...fieldErrors};
      delete nextErrors.UserSignBase64;
      setFieldErrors(nextErrors);
    }
    setShowSignModal(false);
  }

  return (
    <AuthLayout
      overlay={
        <>
          <SignatureModal
            visible={showSignModal}
            onDone={handleSignatureDone}
            onClose={() => setShowSignModal(false)}
          />
          <ConfirmModal {...dialogProps} />
        </>
      }>
      <AuthHeader onBack={() => navigation.goBack()} />

      <View style={styles.intro}>
        <Text style={styles.introTitle}>Join GHRIS</Text>
        <Text style={styles.introText}>
          Log your work, ask for leave, and get reimbursed in one place.
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>About you</Text>
        <RegisterAboutFields
          name={name}
          email={email}
          phone={phone}
          address={address}
          fieldErrors={fieldErrors}
          isLoading={isLoading}
          onChangeName={changeField(setName, "UserName")}
          onChangeEmail={changeField(setEmail, "UserEmail")}
          onChangePhone={changeField(setPhone, "UserPhoneNo")}
          onChangeAddress={changeField(setAddress, "UserAddress")}
        />

        <Text style={styles.fieldLabel}>Gender</Text>
        <View style={styles.choiceRow}>
          {GENDERS.map(option => (
            <ChoiceButton
              key={option.label}
              label={option.label}
              icon={option.icon}
              selected={gender === option.value}
              onPress={() => setGender(option.value)}
            />
          ))}
        </View>
        {fieldErrors.UserGender ? (
          <Text style={styles.fieldError}>{fieldErrors.UserGender}</Text>
        ) : null}

        <Text style={styles.sectionTitle}>Your role</Text>
        <View style={styles.choiceRow}>
          {SIGNUP_ROLES.map(option => (
            <ChoiceButton
              key={option.value}
              label={option.label}
              selected={roleName === option.value}
              onPress={() => setRoleName(option.value)}
            />
          ))}
        </View>
        <Text style={styles.helperText}>
          Pick Lead if you'll approve requests for a Team.
        </Text>

        <Text style={styles.sectionTitle}>Password</Text>
        <Input
          label="Password"
          placeholder="At least 8 characters"
          value={password}
          onChangeText={changeField(setPassword, "UserPassword")}
          leftIcon="lock-outline"
          required
          rightIcon={eyeIcon(showPassword)}
          onRightIconPress={() => setShowPassword(!showPassword)}
          error={fieldErrors.UserPassword}
          secureTextEntry={!showPassword}
          editable={!isLoading}
        />
        <Input
          label="Confirm password"
          placeholder="Type it again"
          value={confirmPassword}
          onChangeText={changeField(setConfirmPassword, "ConfirmPassword")}
          leftIcon="lock-check-outline"
          required
          rightIcon={eyeIcon(showConfirm)}
          onRightIconPress={() => setShowConfirm(!showConfirm)}
          error={fieldErrors.ConfirmPassword}
          secureTextEntry={!showConfirm}
          editable={!isLoading}
        />

        <Text style={styles.sectionTitle}>Signature</Text>
        <Text style={styles.helperText}>
          It goes on your timesheet. You can skip it and add it later.
        </Text>
        <SignatureField
          signature={signature}
          hasError={Boolean(fieldErrors.UserSignBase64)}
          onSign={() => setShowSignModal(true)}
          onRemove={() => setSignature(null)}
        />
        {fieldErrors.UserSignBase64 ? (
          <Text style={styles.fieldError}>{fieldErrors.UserSignBase64}</Text>
        ) : null}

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
          onPress={handleCreateAccount}
          loading={isLoading}
          size="large"
          fullWidth
          style={styles.primaryAction}
        />
        <Button
          title="I already have an account"
          variant="tertiary"
          size="large"
          onPress={() => navigation.navigate("Login")}
          fullWidth
          style={styles.secondaryAction}
        />
      </View>
    </AuthLayout>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    intro: {
      alignItems: "center",
      paddingHorizontal: SPACING.xl,
      paddingBottom: SPACING.xl,
    },
    introTitle: {
      ...TYPOGRAPHY.title1,
      color: theme.onPrimary,
    },
    introText: {
      ...TYPOGRAPHY.footnote,
      color: theme.onPrimaryMuted,
      marginTop: SPACING.xs,
      textAlign: "center",
    },
    content: authSheet(theme),
    sectionTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
      marginTop: SPACING.md,
      marginBottom: SPACING.sm,
    },
    fieldLabel: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
      marginBottom: SPACING.xs,
    },
    helperText: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginBottom: SPACING.sm,
    },
    fieldError: {
      ...TYPOGRAPHY.footnote,
      color: theme.errorColor,
      marginTop: SPACING.xs,
      marginBottom: SPACING.sm,
    },
    choiceRow: {
      flexDirection: "row",
      gap: SPACING.sm,
      marginBottom: SPACING.sm,
    },
    errorBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      backgroundColor: theme.errorLight,
      padding: SPACING.smd,
      borderRadius: RADIUS.md,
      marginTop: SPACING.md,
    },
    errorText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.errorColor,
      flex: 1,
    },
    primaryAction: {
      marginTop: SPACING.lg,
    },
    secondaryAction: {
      marginTop: SPACING.sm,
    },
  });

export default RegisterScreen;
