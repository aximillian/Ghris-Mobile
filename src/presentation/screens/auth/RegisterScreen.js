import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import SignatureScreen from 'react-native-signature-canvas';
import {useRegisterViewModel} from './viewmodels/RegisterViewModel';
import {diContainer} from '../../../di/container';
import {Logger} from '../../../infrastructure/logger/Logger';
import {SPACING, RADIUS} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';
import {useAppTheme} from '../../theme/useAppTheme';

// Components
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Picker from '../../components/common/Picker';
import Loading from '../../components/common/Loading';
import Snackbar from '../../components/common/Snackbar';
import {useSnackbar} from '../../hooks/useSnackbar';

const RegisterScreen = () => {
  Logger.info('📝 RegisterScreen rendering...');

  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const snackbar = useSnackbar();
  const signatureRef = useRef(null);
  const [signModalVisible, setSignModalVisible] = useState(false);
  const registerUseCase = useMemo(() => diContainer.get('RegisterUseCase'), []);
  const getRolesUseCase = useMemo(() => diContainer.get('GetRolesUseCase'), []);
  const authRepository = useMemo(() => diContainer.get('AuthRepository'), []);

  const {
    state,
    setEmail,
    setPassword,
    setConfirmPassword,
    setName,
    setPhone,
    setAddress,
    setRoleId,
    setGender,
    setSignature,
    clearSignature,
    toggleShowPassword,
    toggleShowConfirmPassword,
    register,
    loadRoles,
  } = useRegisterViewModel(registerUseCase, getRolesUseCase);

  useEffect(() => {
    loadRoles();
  }, []);

  const handleRegister = async () => {
    // Validate form first
    if (
      !state.email ||
      !state.password ||
      !state.confirmPassword ||
      !state.name ||
      !state.phone ||
      !state.address ||
      !state.roleId ||
      !state.signature
    ) {
      snackbar.showError('Please fill in all required fields including signature');
      return;
    }

    // Validate email format
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email)) {
      snackbar.showError('Invalid email format');
      return;
    }

    // Validate password length
    if (state.password.length < 6) {
      snackbar.showError('Password must be at least 6 characters');
      return;
    }

    if (state.password !== state.confirmPassword) {
      snackbar.showError('Password and confirm password must match');
      return;
    }

    // Check email availability and send OTP
    try {
      // Check if email is already registered
      const isEmailAvailable = await authRepository.checkEmail(state.email);

      if (!isEmailAvailable) {
        snackbar.showError(
          'Email is already registered. Please use another email or login.',
        );
        return;
      }

      // Send OTP if email is available
      await authRepository.resendOtp(state.email);

      snackbar.showSuccess('OTP sent! Please check your email.');

      // Get selected role name
      const selectedRole = state.roles.find(role => role.id === state.roleId);
      const roleName = selectedRole?.roleName || 'Tenaga Kerja';

      // Navigate to OTP screen with register data
      navigation.navigate('OtpScreen', {
        email: state.email,
        registerData: {
          email: state.email,
          password: state.password,
          name: state.name,
          phone: state.phone,
          address: state.address,
          roleId: state.roleId,
          roleName: roleName,
          gender: state.gender,
          signature: state.signature,
        },
      });
    } catch (error) {
      snackbar.showError(
        error?.message || 'Failed to send OTP. Please try again.',
      );
    }
  };

  const roleOptions = state.roles.map(role => ({
    label: role.roleName,
    value: role.id,
  }));

  if (state.rolesLoading) {
    return <Loading message="Loading roles data..." />;
  }

  if (state.rolesError) {
    return (
      <SafeAreaView style={s.container}>
        <View style={s.errorContainer}>
          <Icon name="alert-circle" size={64} color={theme.errorColor} />
          <Text style={s.errorTitle}>Failed to Load Data</Text>
          <Text style={s.errorMessage}>{state.rolesError}</Text>
          <Button title="Try Again" onPress={loadRoles} variant="primary" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.primaryBlue} />
      <KeyboardAvoidingView
        style={s.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={s.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={s.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={s.backButton}>
              <Icon name="arrow-left" size={24} color={theme.white} />
            </TouchableOpacity>
          </View>

          {/* Logo */}
          <View style={s.logoContainer}>
            <View style={s.logoCircle}>
              <Icon name="account-plus" size={56} color={theme.primaryBlue} />
            </View>
            <Text style={s.logoTitle}>Join HRIS</Text>
            <Text style={s.logoSubtitle}>
              Manage your attendance and data easily
            </Text>
          </View>

          {/* Content */}
          <View style={s.content}>
            <View style={s.formHeader}>
              <Text style={s.title}>Create New Account</Text>
              <Text style={s.subtitle}>
                Complete the form below to get started
              </Text>
            </View>

            {/* Form */}
            <Input
              label="Full Name"
              placeholder="Enter your full name"
              value={state.name}
              onChangeText={setName}
              leftIcon="account"
              error={state.nameError}
              required
              autoCapitalize="words"
              onFocus={() => Logger.debug('🎯 Name focused')}
            />

            <Input
              label="Email"
              placeholder="Enter your email"
              value={state.email}
              onChangeText={setEmail}
              leftIcon="email"
              error={state.emailError}
              required
              keyboardType="email-address"
              autoCapitalize="none"
              onFocus={() => Logger.debug('🎯 Email focused')}
            />

            <Input
              label="Phone Number"
              placeholder="Enter phone number"
              value={state.phone}
              onChangeText={setPhone}
              leftIcon="phone"
              error={state.phoneError}
              required
              keyboardType="phone-pad"
              onFocus={() => Logger.debug('🎯 Phone focused')}
            />

            <Input
              label="Address"
              placeholder="Enter your address"
              value={state.address}
              onChangeText={setAddress}
              leftIcon="map-marker"
              error={state.addressError}
              required
              multiline
              onFocus={() => Logger.debug('🎯 Address focused')}
            />

            <Picker
              label="Role"
              placeholder="Select your role"
              value={state.roleId}
              options={roleOptions}
              onValueChange={setRoleId}
              error={state.roleError}
              required
            />

            {/* Gender */}
            <Text style={s.genderSectionLabel}>
              Gender <Text style={s.required}>*</Text>
            </Text>
            <View style={s.genderRow}>
              <TouchableOpacity
                style={[s.genderBtn, state.gender && s.genderBtnActive]}
                onPress={() => setGender(true)}
                activeOpacity={0.8}>
                <Icon
                  name="gender-male"
                  size={22}
                  color={state.gender ? theme.white : theme.primaryBlue}
                />
                <Text
                  style={[s.genderLabel, state.gender && s.genderLabelActive]}>
                  Male
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[s.genderBtn, !state.gender && s.genderBtnActive]}
                onPress={() => setGender(false)}
                activeOpacity={0.8}>
                <Icon
                  name="gender-female"
                  size={22}
                  color={!state.gender ? theme.white : theme.primaryBlue}
                />
                <Text
                  style={[s.genderLabel, !state.gender && s.genderLabelActive]}>
                  Female
                </Text>
              </TouchableOpacity>
            </View>

            {/* Signature */}
            <View style={s.signatureSection}>
              <Text style={s.signatureLabel}>
                Signature <Text style={s.required}>*</Text>
              </Text>

              {state.signature ? (
                <View style={s.signaturePreviewContainer}>
                  <Image
                    source={{uri: state.signature}}
                    style={s.signaturePreview}
                    resizeMode="contain"
                  />
                  <View style={s.signatureActions}>
                    <TouchableOpacity
                      style={s.signatureReSignBtn}
                      onPress={() => setSignModalVisible(true)}>
                      <Icon name="draw" size={16} color={theme.primaryBlue} />
                      <Text style={s.signatureReSignText}>Re-sign</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={s.signatureClearBtn}
                      onPress={clearSignature}>
                      <Icon name="close" size={16} color={theme.errorColor} />
                      <Text style={s.signatureClearText}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <TouchableOpacity
                  style={[
                    s.signaturePlaceholder,
                    state.signatureError ? s.signaturePlaceholderError : null,
                  ]}
                  onPress={() => setSignModalVisible(true)}
                  activeOpacity={0.7}>
                  <Icon name="draw" size={32} color={theme.primaryBlue} />
                  <Text style={s.signaturePlaceholderText}>
                    Tap to sign
                  </Text>
                </TouchableOpacity>
              )}

              {state.signatureError ? (
                <Text style={s.fieldError}>{state.signatureError}</Text>
              ) : null}
            </View>

            <Input
              label="Password"
              placeholder="Enter your password"
              value={state.password}
              onChangeText={setPassword}
              leftIcon="lock"
              rightIcon={state.showPassword ? 'eye' : 'eye-off'}
              onRightIconPress={toggleShowPassword}
              error={state.passwordError}
              required
              secureTextEntry={!state.showPassword}
              onFocus={() => Logger.debug('🎯 Password focused')}
            />

            <Input
              label="Confirm Password"
              placeholder="Re-enter your password"
              value={state.confirmPassword}
              onChangeText={setConfirmPassword}
              leftIcon="lock-check"
              rightIcon={state.showConfirmPassword ? 'eye' : 'eye-off'}
              onRightIconPress={toggleShowConfirmPassword}
              error={state.confirmPasswordError}
              required
              secureTextEntry={!state.showConfirmPassword}
              onFocus={() => Logger.debug('🎯 Confirm password focused')}
            />

            {/* Error Message */}
            {state.registerError && (
              <View style={s.errorBox}>
                <Icon name="alert-circle" size={20} color={theme.errorColor} />
                <Text style={s.errorBoxText}>
                  {state.registerError}
                </Text>
              </View>
            )}

            {/* Register Button */}
            <TouchableOpacity
              style={[
                s.registerButton,
                state.isLoading && s.registerButtonDisabled,
              ]}
              onPress={handleRegister}
              disabled={state.isLoading}>
              {state.isLoading ? (
                <ActivityIndicator color={theme.white} />
              ) : (
                <View style={s.registerButtonContent}>
                  <Text style={s.registerButtonText}>
                    Create Account & Verify
                  </Text>
                  <Icon name="arrow-right" size={20} color={theme.white} />
                </View>
              )}
            </TouchableOpacity>

            {/* Terms */}
            <Text style={s.termsText}>
              By registering, you agree to our{' '}
              <Text style={s.termsLink}>Terms & Conditions</Text>{' '}
              and <Text style={s.termsLink}>Privacy Policy</Text>
            </Text>

            {/* Divider */}
            <View style={s.divider}>
              <View style={s.dividerLine} />
              <Text style={s.dividerText}>Already registered?</Text>
              <View style={s.dividerLine} />
            </View>

            {/* Login Link */}
            <TouchableOpacity
              style={s.loginButton}
              onPress={() => navigation.navigate('Login')}>
              <Icon name="login" size={20} color={theme.primaryBlue} />
              <Text style={s.loginButtonText}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Signature Modal */}
      <Modal
        visible={signModalVisible}
        animationType="slide"
        hardwareAccelerated
        onShow={() => {
          // The WebView-based canvas can finish laying itself out before the
          // modal's slide-in animation settles, leaving it with a stale/zero
          // internal size that never receives touches. Force it to remeasure
          // once the modal is actually fully presented.
          setTimeout(() => {
            signatureRef.current?.reinitialize();
          }, 250);
        }}
        onRequestClose={() => setSignModalVisible(false)}>
        <SafeAreaView style={s.signModalContainer}>
          <View style={s.signModalHeader}>
            <TouchableOpacity
              onPress={() => setSignModalVisible(false)}
              style={s.signModalCancel}>
              <Icon name="close" size={22} color={theme.white} />
              <Text style={s.signModalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <Text style={s.signModalTitle}>Signature</Text>
            <TouchableOpacity
              onPress={() => signatureRef.current?.readSignature()}
              style={s.signModalSave}>
              <Icon name="check" size={22} color={theme.white} />
              <Text style={s.signModalSaveText}>Save</Text>
            </TouchableOpacity>
          </View>

          <View style={s.signModalHint}>
            <Icon name="information-outline" size={16} color={theme.textMuted} />
            <Text style={s.signModalHintText}>
              Sign in the white area below
            </Text>
          </View>

          <View style={s.signatureCanvasContainer}>
            <SignatureScreen
              ref={signatureRef}
              onOK={sig => {
                setSignature(sig);
                setSignModalVisible(false);
              }}
              onEmpty={() =>
                snackbar.showError('Signature cannot be empty')
              }
              descriptionText=""
              clearText="Clear"
              confirmText="Save"
              autoClear={false}
              backgroundColor="#ffffff"
              penColor="#000000"
              webStyle={signatureWebStyle}
              androidLayerType="software"
              androidHardwareAccelerationDisabled
            />
          </View>

          <TouchableOpacity
            style={s.signatureClearAllBtn}
            onPress={() => signatureRef.current?.clearSignature()}>
            <Icon name="eraser" size={18} color={theme.errorColor} />
            <Text style={s.signatureClearAllText}>Clear Canvas</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Modal>

      <Snackbar {...snackbar} />
    </SafeAreaView>
  );
};

const signatureWebStyle = `
  .m-signature-pad {
    box-shadow: none;
    border: none;
    margin: 0;
    width: 100%;
    height: 100%;
    touch-action: none;
  }
  .m-signature-pad--body {
    border: none;
    width: 100%;
    height: 100%;
    touch-action: none;
  }
  .m-signature-pad--body canvas {
    touch-action: none;
  }
  .m-signature-pad--footer {
    display: none;
  }
  body, html {
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0;
    touch-action: none;
    overscroll-behavior: none;
  }
`;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.primaryBlue,
    },
    keyboardAvoidingView: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
    },
    header: {
      paddingHorizontal: SPACING.lg,
      paddingTop: SPACING.lg,
      paddingBottom: SPACING.md,
      backgroundColor: theme.primaryBlue,
    },
    backButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(255,255,255,0.15)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    logoContainer: {
      alignItems: 'center',
      paddingVertical: SPACING.xl,
      backgroundColor: theme.primaryBlue,
    },
    logoCircle: {
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: theme.white,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 8,
    },
    logoTitle: {
      fontSize: TYPOGRAPHY.fontSize.xl,
      fontWeight: TYPOGRAPHY.fontWeight.bold,
      color: theme.white,
      marginTop: SPACING.lg,
    },
    logoSubtitle: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: '#B8C5E0',
      marginTop: SPACING.xs,
      textAlign: 'center',
      paddingHorizontal: SPACING.xl,
    },
    content: {
      flex: 1,
      backgroundColor: theme.white,
      borderTopLeftRadius: 32,
      borderTopRightRadius: 32,
      paddingTop: SPACING.xl,
      paddingHorizontal: SPACING.lg,
      paddingBottom: SPACING.xl,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: -3},
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 10,
    },
    formHeader: {
      marginBottom: SPACING.lg,
    },
    title: {
      fontSize: TYPOGRAPHY.fontSize.xl,
      fontWeight: TYPOGRAPHY.fontWeight.bold,
      color: theme.textMain,
      marginBottom: SPACING.xs,
    },
    subtitle: {
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.textMuted,
      lineHeight: TYPOGRAPHY.fontSize.md * TYPOGRAPHY.lineHeight.normal,
    },
    errorBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.errorColor + '10',
      padding: SPACING.md,
      borderRadius: RADIUS.md,
      marginBottom: SPACING.md,
      borderLeftWidth: 4,
      borderLeftColor: theme.errorColor,
    },
    errorBoxText: {
      flex: 1,
      color: theme.errorColor,
      fontSize: TYPOGRAPHY.fontSize.sm,
      marginLeft: SPACING.sm,
    },
    registerButton: {
      backgroundColor: theme.primaryBlue,
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: SPACING.lg,
      marginBottom: SPACING.md,
      elevation: 6,
      shadowColor: theme.primaryBlue,
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: 0.3,
      shadowRadius: 8,
    },
    registerButtonDisabled: {
      opacity: 0.7,
      shadowOpacity: 0.1,
    },
    registerButtonContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.xs,
    },
    registerButtonText: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.white,
      letterSpacing: 0.5,
    },
    termsText: {
      fontSize: TYPOGRAPHY.fontSize.xs,
      color: theme.textMuted,
      textAlign: 'center',
      lineHeight: 18,
      marginBottom: SPACING.lg,
    },
    termsLink: {
      color: theme.primaryBlue,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
    },
    divider: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: SPACING.lg,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: theme.border,
    },
    dividerText: {
      marginHorizontal: SPACING.md,
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textMuted,
    },
    loginButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.white,
      borderWidth: 1.5,
      borderColor: theme.primaryBlue,
      borderRadius: RADIUS.md,
      paddingVertical: SPACING.md,
      gap: SPACING.xs,
    },
    loginButtonText: {
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.primaryBlue,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
    },
    // Gender
    genderSectionLabel: {
      fontSize: TYPOGRAPHY.fontSize.md,
      fontWeight: TYPOGRAPHY.fontWeight.medium,
      color: theme.textMain,
      marginBottom: SPACING.xs,
      marginLeft: SPACING.sm,
    },
    genderRow: {
      flexDirection: 'row',
      gap: SPACING.md,
      marginBottom: SPACING.md,
    },
    genderBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: SPACING.sm,
      paddingVertical: SPACING.md,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: theme.border,
      backgroundColor: theme.white,
    },
    genderBtnActive: {
      backgroundColor: theme.primaryBlue,
      borderColor: theme.primaryBlue,
    },
    genderLabel: {
      fontSize: TYPOGRAPHY.fontSize.md,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
      color: theme.primaryBlue,
    },
    genderLabelActive: {
      color: theme.white,
    },
    // Signature
    signatureSection: {
      marginBottom: SPACING.md,
    },
    signatureLabel: {
      fontSize: TYPOGRAPHY.fontSize.md,
      fontWeight: TYPOGRAPHY.fontWeight.medium,
      color: theme.textMain,
      marginBottom: SPACING.xs,
      marginLeft: SPACING.sm,
    },
    required: {
      color: theme.errorColor,
    },
    signaturePlaceholder: {
      height: 120,
      borderWidth: 1.5,
      borderColor: theme.border,
      borderStyle: 'dashed',
      borderRadius: RADIUS.md,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#f8fafc',
      gap: SPACING.xs,
    },
    signaturePlaceholderError: {
      borderColor: theme.errorColor,
    },
    signaturePlaceholderText: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.primaryBlue,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
    },
    signaturePreviewContainer: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.md,
      overflow: 'hidden',
      backgroundColor: '#fff',
    },
    signaturePreview: {
      width: '100%',
      height: 120,
      backgroundColor: '#fff',
    },
    signatureActions: {
      flexDirection: 'row',
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    signatureReSignBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: SPACING.sm,
      gap: 4,
      borderRightWidth: 0.5,
      borderRightColor: theme.border,
    },
    signatureReSignText: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.primaryBlue,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
    },
    signatureClearBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: SPACING.sm,
      gap: 4,
    },
    signatureClearText: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.errorColor,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
    },
    fieldError: {
      fontSize: TYPOGRAPHY.fontSize.xs,
      color: theme.errorColor,
      marginTop: 4,
    },
    // Signature Modal
    signModalContainer: {
      flex: 1,
      backgroundColor: '#f1f5f9',
    },
    signModalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.primaryBlue,
      paddingHorizontal: SPACING.lg,
      paddingVertical: SPACING.md,
    },
    signModalTitle: {
      fontSize: TYPOGRAPHY.fontSize.lg,
      fontWeight: TYPOGRAPHY.fontWeight.bold,
      color: theme.white,
    },
    signModalCancel: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    signModalCancelText: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.white,
    },
    signModalSave: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    signModalSaveText: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.white,
      fontWeight: TYPOGRAPHY.fontWeight.bold,
    },
    signModalHint: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      padding: SPACING.md,
      backgroundColor: '#e0f2fe',
      borderBottomWidth: 1,
      borderBottomColor: '#bae6fd',
    },
    signModalHintText: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: '#0369a1',
    },
    signatureCanvasContainer: {
      flex: 1,
      backgroundColor: '#ffffff',
      margin: SPACING.md,
      borderRadius: RADIUS.md,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.border,
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 1},
      shadowOpacity: 0.08,
      shadowRadius: 4,
    },
    signatureClearAllBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: SPACING.xs,
      paddingVertical: SPACING.md,
      marginHorizontal: SPACING.md,
      marginBottom: SPACING.lg,
      borderWidth: 1,
      borderColor: theme.errorColor,
      borderRadius: RADIUS.md,
      backgroundColor: '#fff5f5',
    },
    signatureClearAllText: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.errorColor,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
    },
    // Error state
    errorContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: SPACING.xl,
      backgroundColor: theme.white,
    },
    errorTitle: {
      fontSize: TYPOGRAPHY.fontSize.xl,
      fontWeight: TYPOGRAPHY.fontWeight.bold,
      color: theme.textMain,
      marginTop: SPACING.lg,
      marginBottom: SPACING.sm,
    },
    errorMessage: {
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.textMuted,
      textAlign: 'center',
      marginBottom: SPACING.xl,
    },
  });

export default RegisterScreen;
