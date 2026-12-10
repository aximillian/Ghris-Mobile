import React, {useEffect, useMemo, useState} from "react";
import {View, Text, StyleSheet} from "react-native";
import {useNavigation} from "@react-navigation/native";
import Input from "../../presentation/components/common/Input";
import SelectField from "../../presentation/components/common/SelectField";
import OptionSheet from "../../presentation/components/common/OptionSheet";
import FormMessage from "../../presentation/components/common/FormMessage";
import FieldLabel from "../../presentation/components/common/FieldLabel";
import CircularLoading from "../../presentation/components/common/CircularLoading";
import Button from "../../presentation/components/common/Button";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import {useFormFocus} from "../../presentation/hooks/useFormFocus";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useDiscardGuard} from "../../presentation/hooks/useDiscardGuard";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import AuthLayout, {AuthHeader, authSheet, PASSWORD_TOGGLE} from "./AuthLayout";
import RegisterContactFields from "./RegisterContactFields";
import SignatureField from "./SignatureField";
import SignatureModal from "./SignatureModal";
import {getSignupRoles, sendSignupCode} from "./authApi";
import {cleanPhone} from "../../shared/utils/phone";

// Pilihan gender, Male dikirim sebagai true.
const GENDERS = [
  {key: true, label: "Male"},
  {key: false, label: "Female"},
];

// Form daftar akun sampai tombol Create account.
function RegisterScreen() {
  const {scrollRef, fieldRef, revealErrors} = useFormFocus([
    "UserName",
    "UserGender",
    "UserPhoneNo",
    "UserAddress",
    "UserEmail",
    "RoleName",
    "UserPassword",
    "ConfirmPassword",
    "UserSignBase64",
  ]);
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [gender, setGender] = useState(null);
  const [showGender, setShowGender] = useState(false);
  const [roleName, setRoleName] = useState("");
  const [showRoles, setShowRoles] = useState(false);
  const [roles, setRoles] = useState([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [rolesError, setRolesError] = useState("");
  const [rolesAttempt, setRolesAttempt] = useState(0);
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

  // Muat pilihan role, juga saat pengguna menekan Try again.
  useEffect(() => {
    let active = true;
    async function loadRoles() {
      setRoleName("");
      setRolesLoading(true);
      setRolesError("");
      try {
        const choices = await getSignupRoles();
        if (!active) {
          return;
        }
        setRoles(choices);
      } catch (error) {
        if (active) {
          setRolesError(error.message);
        }
      } finally {
        if (active) {
          setRolesLoading(false);
        }
      }
    }
    loadRoles();
    return () => {
      active = false;
    };
  }, [rolesAttempt]);

  let genderLabel = "";
  for (const option of GENDERS) {
    if (option.key === gender) {
      genderLabel = option.label;
    }
  }
  const roleOptions = [];
  let roleLabel = "";
  for (const role of roles) {
    roleOptions.push({key: role.value, label: role.label});
    if (role.value === roleName) {
      roleLabel = role.label;
    }
  }

  // Tanya dulu sebelum keluar.
  const hasChanges =
    name !== "" ||
    email !== "" ||
    phone !== "" ||
    address !== "" ||
    gender !== null ||
    roleName !== "" ||
    password !== "" ||
    confirmPassword !== "" ||
    signature !== null;
  useDiscardGuard(hasChanges, show, "What you've typed won't be saved.");

  // Simpan isian lalu hapus pesan salah kolom itu.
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
        revealErrors(error.fieldErrors);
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
      scrollRef={scrollRef}
      overlay={
        <>
          <OptionSheet
            visible={showGender}
            searchable={false}
            title="Gender"
            options={GENDERS}
            selected={gender}
            onSelect={changeField(setGender, "UserGender")}
            onClose={() => setShowGender(false)}
            disabled={isLoading}
          />
          <OptionSheet
            visible={showRoles}
            searchable={false}
            title="Your role"
            options={roleOptions}
            selected={roleName}
            onSelect={changeField(setRoleName, "RoleName")}
            onClose={() => setShowRoles(false)}
            disabled={isLoading || rolesLoading || Boolean(rolesError)}
          />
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
        <Input
          ref={fieldRef("UserName")}
          label="Full name"
          placeholder="Enter your full name"
          value={name}
          onChangeText={changeField(setName, "UserName")}
          leftIcon="account-outline"
          required
          error={fieldErrors.UserName}
          autoCapitalize="words"
          editable={!isLoading}
        />
        <SelectField
          ref={fieldRef("UserGender")}
          label="Gender"
          leftIcon="gender-male-female"
          required
          value={genderLabel}
          placeholder="Select gender"
          expanded={showGender}
          onPress={() => setShowGender(true)}
          error={fieldErrors.UserGender}
          disabled={isLoading}
        />
        <RegisterContactFields
          fieldRef={fieldRef}
          email={email}
          phone={phone}
          address={address}
          fieldErrors={fieldErrors}
          isLoading={isLoading}
          onChangeEmail={changeField(setEmail, "UserEmail")}
          onChangePhone={text =>
            changeField(setPhone, "UserPhoneNo")(cleanPhone(text))
          }
          onChangeAddress={changeField(setAddress, "UserAddress")}
        />

        <SelectField
          ref={fieldRef("RoleName")}
          label="Your role"
          leftIcon="account-tie-outline"
          required
          value={roleLabel}
          placeholder="Select role"
          expanded={showRoles}
          onPress={() => setShowRoles(true)}
          error={fieldErrors.RoleName}
          disabled={
            isLoading || rolesLoading || Boolean(rolesError) || !roles.length
          }
        />
        {rolesLoading ? (
          <View style={styles.rolesLoading}>
            <CircularLoading accessible={false} />
            <Text style={styles.helperText}>Loading roles…</Text>
          </View>
        ) : null}
        {rolesError ? (
          <>
            <FormMessage message={rolesError} />
            <Button
              title="Try again"
              variant="neutral"
              onPress={() => setRolesAttempt(rolesAttempt + 1)}
            />
          </>
        ) : null}

        <Input
          ref={fieldRef("UserPassword")}
          label="Password"
          placeholder="Enter 8 or more characters"
          value={password}
          onChangeText={changeField(setPassword, "UserPassword")}
          leftIcon="lock-outline"
          required
          rightIcon={PASSWORD_TOGGLE}
          onRightIconPress={() => setShowPassword(!showPassword)}
          error={fieldErrors.UserPassword}
          secureTextEntry={!showPassword}
          editable={!isLoading}
        />
        <Input
          ref={fieldRef("ConfirmPassword")}
          label="Confirm password"
          placeholder="Enter your password again"
          value={confirmPassword}
          onChangeText={changeField(setConfirmPassword, "ConfirmPassword")}
          leftIcon="lock-check-outline"
          required
          rightIcon={PASSWORD_TOGGLE}
          onRightIconPress={() => setShowConfirm(!showConfirm)}
          error={fieldErrors.ConfirmPassword}
          secureTextEntry={!showConfirm}
          editable={!isLoading}
        />

        <View
          ref={fieldRef("UserSignBase64")}
          collapsable={false}
          style={styles.signatureGroup}>
          <FieldLabel
            label="Signature"
            required
            style={styles.signatureLabel}
          />
          <SignatureField
            signature={signature}
            disabled={isLoading}
            hasError={Boolean(fieldErrors.UserSignBase64)}
            onSign={() => setShowSignModal(true)}
            onRemove={() => setSignature(null)}
          />
          {fieldErrors.UserSignBase64 ? (
            <Text style={styles.fieldError}>{fieldErrors.UserSignBase64}</Text>
          ) : null}
        </View>

        <FormMessage message={errorMessage} />

        <Button
          title="Create account"
          disabled={rolesLoading || Boolean(rolesError) || !roles.length}
          onPress={handleCreateAccount}
          loading={isLoading}
          size="large"
          fullWidth
          style={styles.primaryAction}
        />
        <Button
          title="I already have an account"
          variant="neutral"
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
      width: "100%",
      maxWidth: 560,
      alignSelf: "center",
      paddingHorizontal: SPACING.sm,
      paddingTop: SPACING.md,
      paddingBottom: SPACING.sm,
    },
    introTitle: {
      ...TYPOGRAPHY.title1,
      color: theme.textMain,
    },
    introText: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: SPACING.sm,
    },
    content: authSheet(theme),
    signatureGroup: {
      marginBottom: SPACING.md,
    },
    signatureLabel: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
      marginTop: SPACING.md,
      marginBottom: SPACING.sm,
    },
    rolesLoading: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
    },
    helperText: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginBottom: SPACING.sm,
    },
    fieldError: {
      ...TYPOGRAPHY.footnote,
      color: theme.errorColor,
      marginTop: SPACING.sm,
      marginBottom: SPACING.sm,
    },
    primaryAction: {
      marginTop: SPACING.sm,
    },
    secondaryAction: {
      marginTop: SPACING.sm,
    },
  });

export default RegisterScreen;
