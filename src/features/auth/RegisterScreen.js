// Daftar akun: data diri, peran, password, dan tanda tangan. Isian dicek Service, lalu kode dikirim ke email.
import React, {useMemo, useRef, useState} from "react";
import {View, Text, StyleSheet, TouchableOpacity, Image} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useNavigation} from "@react-navigation/native";
import SignatureScreen from "react-native-signature-canvas";
import AppModal from "../../presentation/components/common/AppModal";
import Screen from "../../presentation/components/common/Screen";
import Input from "../../presentation/components/common/Input";
import Button from "../../presentation/components/common/Button";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useDiscardGuard} from "../../presentation/hooks/useDiscardGuard";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS, SHADOWS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import AuthLayout, {AuthHeader, authSheet} from "./AuthLayout";
import {SIGNUP_ROLES, sendSignupCode} from "./authApi";

// Pilihan jenis kelamin. value dikirim ke Service.
const GENDERS = [
  {value: true, label: "Male", icon: "gender-male"},
  {value: false, label: "Female", icon: "gender-female"},
];

// Ikon mata untuk kolom password: "eye" saat tersembunyi, "eye-off" saat terlihat.
function eyeIcon(visible) {
  if (visible) {
    return "eye-off";
  }
  return "eye";
}

const RegisterScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const signatureRef = useRef(null);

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
  const [signModalVisible, setSignModalVisible] = useState(false);
  // Pesan per kolom memakai nama kolom Service, contoh {UserEmail: "..."}.
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const {dialogProps, show} = useDialog();

  // Tanya dulu sebelum keluar kalau form sudah diisi. Lanjut ke kode email tidak dihitung keluar.
  const hasChanges =
    name !== "" ||
    email !== "" ||
    phone !== "" ||
    address !== "" ||
    password !== "" ||
    confirmPassword !== "" ||
    signature !== null;
  useDiscardGuard(hasChanges, show, "What you've typed won't be saved.");

  // Ubah isian lalu hapus pesan salah untuk kolom itu.
  function changeField(setter, key) {
    return value => {
      setter(value);
      if (fieldErrors[key]) {
        const next = {...fieldErrors};
        delete next[key];
        setFieldErrors(next);
      }
      setErrorMessage("");
    };
  }

  // Isian dicek Service. Tanda tangan boleh kosong, nanti diminta lagi lewat "Complete your profile".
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

  function closeSignModal() {
    setSignModalVisible(false);
  }

  // Kanvas di dalam modal perlu diukur ulang setelah animasi modal selesai, kalau tidak goresan tidak terbaca.
  function handleSignModalShow() {
    setTimeout(() => {
      if (signatureRef.current) {
        signatureRef.current.reinitialize();
      }
    }, 250);
  }

  function handleSignSave() {
    if (signatureRef.current) {
      signatureRef.current.readSignature();
    }
  }

  function handleSignClear() {
    if (signatureRef.current) {
      signatureRef.current.clearSignature();
    }
  }

  function handleSignatureDone(base64) {
    setSignature(base64);
    if (fieldErrors.UserSignBase64) {
      const next = {...fieldErrors};
      delete next.UserSignBase64;
      setFieldErrors(next);
    }
    setSignModalVisible(false);
  }

  function renderGender(option) {
    const selected = gender === option.value;
    return (
      <TouchableOpacity
        key={option.label}
        style={[s.choice, selected && s.choiceActive]}
        onPress={() => setGender(option.value)}
        activeOpacity={0.8}
        accessibilityRole="radio"
        accessibilityState={{selected: selected}}>
        <Icon
          name={option.icon}
          size={20}
          color={selected ? theme.onPrimary : theme.primaryBlue}
        />
        <Text style={[s.choiceText, selected && s.choiceTextActive]}>
          {option.label}
        </Text>
      </TouchableOpacity>
    );
  }

  function renderRole(option) {
    const selected = roleName === option.value;
    return (
      <TouchableOpacity
        key={option.value}
        style={[s.choice, selected && s.choiceActive]}
        onPress={() => setRoleName(option.value)}
        activeOpacity={0.8}
        accessibilityRole="radio"
        accessibilityState={{selected: selected}}>
        <Text style={[s.choiceText, selected && s.choiceTextActive]}>
          {option.label}
        </Text>
      </TouchableOpacity>
    );
  }

  function renderSignature() {
    if (signature) {
      return (
        <View style={s.signaturePreviewBox}>
          <Image
            source={{uri: signature}}
            style={s.signaturePreview}
            resizeMode="contain"
          />
          <View style={s.signatureActions}>
            <TouchableOpacity
              style={[s.signatureAction, s.signatureActionDivider]}
              onPress={() => setSignModalVisible(true)}>
              <Icon name="draw" size={16} color={theme.primaryBlue} />
              <Text style={s.signatureActionText}>Sign again</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={s.signatureAction}
              onPress={() => setSignature(null)}>
              <Icon name="close" size={16} color={theme.errorColor} />
              <Text style={s.signatureRemoveText}>Remove</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }
    return (
      <TouchableOpacity
        style={[
          s.signaturePlaceholder,
          fieldErrors.UserSignBase64 ? s.signaturePlaceholderError : null,
        ]}
        onPress={() => setSignModalVisible(true)}
        activeOpacity={0.7}>
        <Icon name="draw" size={28} color={theme.primaryBlue} />
        <Text style={s.signaturePlaceholderText}>Tap to sign</Text>
      </TouchableOpacity>
    );
  }

  const signatureModal = (
    <AppModal
      visible={signModalVisible}
      animationType="slide"
      hardwareAccelerated
      onShow={handleSignModalShow}
      onRequestClose={closeSignModal}>
      <Screen style={s.signModal}>
        <View style={s.signModalHeader}>
          <TouchableOpacity onPress={closeSignModal} style={s.signModalButton}>
            <Text style={s.signModalButtonText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={s.signModalTitle}>Your signature</Text>
          <TouchableOpacity onPress={handleSignSave} style={s.signModalButton}>
            <Text style={s.signModalSaveText}>Done</Text>
          </TouchableOpacity>
        </View>

        <Text style={s.signModalHint}>Sign inside the white box.</Text>

        {/* Kanvas tetap putih dengan tinta hitam di mode gelap, karena hasilnya disimpan sebagai gambar. */}
        <View style={s.signatureCanvas}>
          <SignatureScreen
            ref={signatureRef}
            onOK={handleSignatureDone}
            onEmpty={closeSignModal}
            descriptionText=""
            clearText="Clear"
            confirmText="Done"
            autoClear={false}
            backgroundColor="#ffffff"
            penColor="#000000"
            webStyle={signatureWebStyle}
            androidLayerType="software"
            androidHardwareAccelerationDisabled
          />
        </View>

        <Button
          title="Clear"
          variant="tonal"
          leftIcon="eraser"
          onPress={handleSignClear}
          style={s.signClearButton}
        />
      </Screen>
    </AppModal>
  );

  return (
    <AuthLayout
      overlay={
        <>
          {signatureModal}
          <ConfirmModal {...dialogProps} />
        </>
      }>
      <AuthHeader onBack={() => navigation.goBack()} />

      <View style={s.intro}>
        <Text style={s.introTitle}>Join GHRIS</Text>
        <Text style={s.introText}>
          Log your work, ask for leave, and claim expenses in one place.
        </Text>
      </View>

      <View style={s.content}>
        <Text style={s.sectionTitle}>About you</Text>
        <Input
          label="Full name"
          placeholder="Your full name"
          value={name}
          onChangeText={changeField(setName, "UserName")}
          leftIcon="account-outline"
          required
          error={fieldErrors.UserName}
          autoCapitalize="words"
          editable={!isLoading}
        />
        <Input
          label="Email"
          placeholder="name@company.com"
          value={email}
          onChangeText={changeField(setEmail, "UserEmail")}
          leftIcon="email-outline"
          required
          error={fieldErrors.UserEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          editable={!isLoading}
        />
        <Input
          label="Phone number"
          placeholder="081234567890"
          value={phone}
          onChangeText={changeField(setPhone, "UserPhoneNo")}
          leftIcon="phone-outline"
          required
          error={fieldErrors.UserPhoneNo}
          keyboardType="phone-pad"
          editable={!isLoading}
        />
        <Input
          label="Address"
          placeholder="Where you live"
          value={address}
          onChangeText={changeField(setAddress, "UserAddress")}
          leftIcon="map-marker-outline"
          required
          error={fieldErrors.UserAddress}
          multiline
          editable={!isLoading}
        />

        <Text style={s.fieldLabel}>Gender</Text>
        <View style={s.choiceRow}>{GENDERS.map(renderGender)}</View>
        {fieldErrors.UserGender ? (
          <Text style={s.fieldError}>{fieldErrors.UserGender}</Text>
        ) : null}

        <Text style={s.sectionTitle}>Your role</Text>
        <View style={s.choiceRow}>{SIGNUP_ROLES.map(renderRole)}</View>
        <Text style={s.helperText}>
          Pick Lead if you'll approve requests for a Team.
        </Text>

        <Text style={s.sectionTitle}>Password</Text>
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

        <Text style={s.sectionTitle}>Signature</Text>
        <Text style={s.helperText}>
          It goes on your timesheet. You can skip it and add it later.
        </Text>
        {renderSignature()}
        {fieldErrors.UserSignBase64 ? (
          <Text style={s.fieldError}>{fieldErrors.UserSignBase64}</Text>
        ) : null}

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
          onPress={handleCreateAccount}
          loading={isLoading}
          size="large"
          fullWidth
          style={s.primaryAction}
        />
        <Button
          title="I already have an account"
          variant="tertiary"
          size="large"
          onPress={() => navigation.navigate("Login")}
          fullWidth
          style={s.secondaryAction}
        />
      </View>
    </AuthLayout>
  );
};

// Gaya halaman kanvas tanda tangan: memenuhi kotak, tanpa bingkai dan tombol bawaan.
const signatureWebStyle = `
  .m-signature-pad { box-shadow: none; border: none; margin: 0; width: 100%; height: 100%; touch-action: none; }
  .m-signature-pad--body { border: none; width: 100%; height: 100%; touch-action: none; }
  .m-signature-pad--body canvas { touch-action: none; }
  .m-signature-pad--footer { display: none; }
  body, html { width: 100%; height: 100%; margin: 0; padding: 0; touch-action: none; overscroll-behavior: none; }
`;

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
    choice: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.xs,
      minHeight: 48,
      borderRadius: RADIUS.md,
      borderWidth: 1.5,
      borderColor: theme.border,
      backgroundColor: theme.white,
    },
    choiceActive: {
      backgroundColor: theme.primaryBlue,
      borderColor: theme.primaryBlue,
    },
    choiceText: {
      ...TYPOGRAPHY.subheadline,
      fontWeight: "600",
      color: theme.primaryBlue,
    },
    choiceTextActive: {
      color: theme.onPrimary,
    },
    signaturePlaceholder: {
      height: 120,
      borderWidth: 1.5,
      borderColor: theme.border,
      borderStyle: "dashed",
      borderRadius: RADIUS.md,
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.xs,
    },
    signaturePlaceholderError: {
      borderColor: theme.errorColor,
    },
    signaturePlaceholderText: {
      ...TYPOGRAPHY.subheadline,
      fontWeight: "600",
      color: theme.primaryBlue,
    },
    signaturePreviewBox: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.md,
      overflow: "hidden",
    },
    // Latar pratinjau tetap putih supaya tinta hitam terbaca di mode gelap.
    signaturePreview: {
      width: "100%",
      height: 120,
      backgroundColor: "#ffffff",
    },
    signatureActions: {
      flexDirection: "row",
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    signatureAction: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.xs,
      minHeight: 44,
    },
    signatureActionDivider: {
      borderRightWidth: 1,
      borderRightColor: theme.border,
    },
    signatureActionText: {
      ...TYPOGRAPHY.footnote,
      fontWeight: "600",
      color: theme.primaryBlue,
    },
    signatureRemoveText: {
      ...TYPOGRAPHY.footnote,
      fontWeight: "600",
      color: theme.errorColor,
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
    signModal: {
      flex: 1,
      backgroundColor: theme.backgroundSecondary,
    },
    signModalHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: SPACING.md,
      minHeight: 56,
      backgroundColor: theme.white,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
    },
    signModalTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
    },
    signModalButton: {
      minWidth: 64,
      minHeight: 44,
      justifyContent: "center",
    },
    signModalButtonText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textSecondary,
    },
    signModalSaveText: {
      ...TYPOGRAPHY.subheadline,
      fontWeight: "600",
      color: theme.primaryBlue,
      textAlign: "right",
    },
    signModalHint: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      textAlign: "center",
      marginTop: SPACING.md,
    },
    signatureCanvas: {
      flex: 1,
      backgroundColor: "#ffffff",
      margin: SPACING.md,
      borderRadius: RADIUS.md,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: theme.border,
      ...SHADOWS.sm,
    },
    signClearButton: {
      marginHorizontal: SPACING.md,
      marginBottom: SPACING.lg,
    },
  });

export default RegisterScreen;
