import React, { useEffect, useState } from 'react';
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
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/types';
import { useRegisterViewModel } from './viewmodels/RegisterViewModel';
import { diContainer } from '../../../di/container';
import { RegisterUseCase } from '../../../core/usecases/auth/RegisterUseCase';
import { GetRolesUseCase } from '../../../core/usecases/role/GetRolesUseCase';
import { Logger } from '../../../infrastructure/logger/Logger';
import { SPACING, RADIUS } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';
import { useAppTheme } from '../../theme/useAppTheme';

// Components
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Picker from '../../components/common/Picker';
import Loading from '../../components/common/Loading';
import Snackbar from '../../components/common/Snackbar';
import { useSnackbar } from '../../hooks/useSnackbar';

const RegisterScreen: React.FC = () => {
  Logger.info('📝 RegisterScreen rendering...');

  const theme = useAppTheme();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const snackbar = useSnackbar();
  const registerUseCase = diContainer.get<RegisterUseCase>('RegisterUseCase');
  const getRolesUseCase = diContainer.get<GetRolesUseCase>('GetRolesUseCase');

  const {
    state,
    setEmail,
    setPassword,
    setConfirmPassword,
    setName,
    setPhone,
    setRoleId,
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
    if (!state.email || !state.password || !state.confirmPassword || !state.name || !state.phone || !state.roleId) {
      snackbar.showError('Please fill in all required fields');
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
      const authRepository = diContainer.get('AuthRepository');
      
      // Check if email is already registered
      const isEmailAvailable = await authRepository.checkEmail(state.email);
      
      if (!isEmailAvailable) {
        snackbar.showError('Email is already registered. Please use another email or login.');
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
          roleId: state.roleId,
          roleName: roleName,
        }
      });
    } catch (error: any) {
      snackbar.showError(error?.message || 'Failed to send OTP. Please try again.');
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
      <SafeAreaView style={styles(theme).container}>
        <View style={styles(theme).errorContainer}>
          <Icon name="alert-circle" size={64} color={theme.errorColor} />
          <Text style={styles(theme).errorTitle}>Failed to Load Data</Text>
          <Text style={styles(theme).errorMessage}>{state.rolesError}</Text>
          <Button title="Try Again" onPress={loadRoles} variant="primary" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles(theme).container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.primaryBlue} />
      <KeyboardAvoidingView
        style={styles(theme).keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles(theme).scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles(theme).header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles(theme).backButton}>
              <Icon name="arrow-left" size={24} color={theme.white} />
            </TouchableOpacity>
          </View>

          {/* Logo */}
          <View style={styles(theme).logoContainer}>
            <View style={styles(theme).logoCircle}>
              <Icon name="account-plus" size={56} color={theme.primaryBlue} />
            </View>
            <Text style={styles(theme).logoTitle}>Join HRIS</Text>
            <Text style={styles(theme).logoSubtitle}>Manage your attendance and data easily</Text>
          </View>

          {/* Content */}
          <View style={styles(theme).content}>
            <View style={styles(theme).formHeader}>
              <Text style={styles(theme).title}>Create New Account</Text>
              <Text style={styles(theme).subtitle}>Complete the form below to get started</Text>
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

            <Picker
              label="Role"
              placeholder="Select your role"
              value={state.roleId}
              options={roleOptions}
              onValueChange={setRoleId}
              error={state.roleError}
              required
            />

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
              <View style={styles(theme).errorBox}>
                <Icon name="alert-circle" size={20} color={theme.errorColor} />
                <Text style={styles(theme).errorBoxText}>{state.registerError}</Text>
              </View>
            )}

            {/* Register Button */}
            <TouchableOpacity
              style={[styles(theme).registerButton, state.isLoading && styles(theme).registerButtonDisabled]}
              onPress={handleRegister}
              disabled={state.isLoading}
            >
              {state.isLoading ? (
                <ActivityIndicator color={theme.white} />
              ) : (
                <View style={styles(theme).registerButtonContent}>
                  <Text style={styles(theme).registerButtonText}>Create Account & Verify</Text>
                  <Icon name="arrow-right" size={20} color={theme.white} />
                </View>
              )}
            </TouchableOpacity>

            {/* Terms */}
            <Text style={styles(theme).termsText}>
              By registering, you agree to our{' '}
              <Text style={styles(theme).termsLink}>Terms & Conditions</Text> and{' '}
              <Text style={styles(theme).termsLink}>Privacy Policy</Text>
            </Text>

            {/* Divider */}
            <View style={styles(theme).divider}>
              <View style={styles(theme).dividerLine} />
              <Text style={styles(theme).dividerText}>Already registered?</Text>
              <View style={styles(theme).dividerLine} />
            </View>

            {/* Login Link */}
            <TouchableOpacity 
              style={styles(theme).loginButton}
              onPress={() => navigation.navigate('Login')}
            >
              <Icon name="login" size={20} color={theme.primaryBlue} />
              <Text style={styles(theme).loginButtonText}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      
      <Snackbar {...snackbar} />
    </SafeAreaView>
  );
};

const styles = (theme: any) => StyleSheet.create({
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
    shadowOffset: { width: 0, height: 4 },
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
    shadowOffset: { width: 0, height: -3 },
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
    shadowOffset: { width: 0, height: 4 },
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
