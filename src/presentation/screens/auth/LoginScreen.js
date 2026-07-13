import React, {useMemo} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {useLoginViewModel} from './viewmodels/LoginViewModel';
import {diContainer} from '../../../di/container';
import {Logger} from '../../../infrastructure/logger/Logger';
import {registerFcm} from '../../../services/fcm';
import Input from '../../components/common/Input';
import Snackbar from '../../components/common/Snackbar';
import {useSnackbar} from '../../hooks/useSnackbar';
import {useAppTheme} from '../../theme/useAppTheme';
import {SPACING} from '../../theme/spacing';

const LoginScreen = () => {
  Logger.info('🖥️ LoginScreen rendering...');

  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const loginUseCase = useMemo(() => diContainer.get('LoginUseCase'), []);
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
        snackbar.showSuccess('Login successful! Welcome back!');
        // Daftarkan FCM token ke backend (non-blocking) setelah login sukses.
        registerFcm();
        setTimeout(() => {
          navigation.reset({
            index: 0,
            routes: [{name: 'Home'}],
          });
        }, 1000);
      }
    } catch (error) {
      snackbar.showError(error.message || 'Login failed. Please try again.');
    }
  };

  return (
    <SafeAreaView style={s.container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.darkBlue} />
      <KeyboardAvoidingView
        style={s.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={s.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {/* Header with Logo */}
          <View style={s.header}>
            <Icon name="domain" size={64} color="#fff" />
            <Text style={s.appName}>HRIS Mobile</Text>
            <Text style={s.headerSubtitle}>
              Human Resource Information System
            </Text>
          </View>

          {/* Content */}
          <View style={s.content}>
            <View style={s.welcomeSection}>
              <Text style={s.title}>Welcome Back!</Text>
              <Text style={s.subtitle}>Enter your credentials to continue</Text>
            </View>

            {/* Email */}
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

            {/* Password */}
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

            {/* Remember Me & Forgot Password */}
            <View style={s.row}>
              {/* <TouchableOpacity 
                 style={s.checkboxContainer}
                 onPress={toggleRememberMe}
                 activeOpacity={0.7}
                >
                 <View style={[s.checkbox, state.rememberMe && s.checkboxChecked]}>
                   {state.rememberMe && (
                     <Icon name="check" size={16} color={theme.white} />
                   )}
                 </View>
                 <Text style={s.checkboxLabel}>Remember me</Text>
                </TouchableOpacity> */}
              <TouchableOpacity
                onPress={() => navigation.navigate('ForgotPassword')}>
                <Text style={s.forgotLink}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            <TouchableOpacity
              style={[s.button, state.isLoading && s.buttonDisabled]}
              onPress={handleLogin}
              disabled={state.isLoading}>
              {state.isLoading ? (
                <View style={s.loadingContainer}>
                  <ActivityIndicator color="#fff" />
                  <Text style={s.buttonText}>Processing...</Text>
                </View>
              ) : (
                <View style={s.buttonContent}>
                  <Text style={s.buttonText}>Sign In</Text>
                  <Icon name="arrow-right" size={20} color="#fff" />
                </View>
              )}
            </TouchableOpacity>

            {/* Divider */}
            <View style={s.divider}>
              <View style={s.dividerLine} />
              <Text style={s.dividerText}>or</Text>
              <View style={s.dividerLine} />
            </View>

            {/* Register Link */}
            <TouchableOpacity
              style={s.registerButton}
              onPress={() => navigation.navigate('Register')}>
              <Icon name="account-plus" size={20} color={theme.primaryBlue} />
              <Text style={s.registerButtonText}>Create New Account</Text>
            </TouchableOpacity>

            {/* Footer */}
            <Text style={s.footer}>
              By signing in, you agree to our{' '}
              <Text style={s.footerLink}>Terms & Conditions</Text> and{' '}
              <Text style={s.footerLink}>Privacy Policy</Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Snackbar {...snackbar} />
    </SafeAreaView>
  );
};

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
      alignItems: 'center',
      paddingTop: 40,
      paddingBottom: 32,
      backgroundColor: theme.primaryBlue,
    },
    appName: {
      fontSize: 28,
      fontWeight: 'bold',
      color: theme.white,
      marginTop: 16,
    },
    headerSubtitle: {
      fontSize: 13,
      color: theme.textSecondary,
      marginTop: 4,
      letterSpacing: 0.5,
    },
    content: {
      flex: 1,
      backgroundColor: theme.white,
      borderTopLeftRadius: 32,
      borderTopRightRadius: 32,
      paddingHorizontal: 24,
      paddingTop: 32,
      paddingBottom: 24,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: -3},
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 10,
    },
    welcomeSection: {
      marginBottom: 32,
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.darkBlue,
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 15,
      color: theme.textSecondary,
      lineHeight: 22,
    },
    errorMessage: {
      color: theme.error,
      fontSize: 13,
      textAlign: 'center',
      marginBottom: 16,
      padding: 14,
      backgroundColor: theme.backgroundCard,
      borderRadius: 10,
      borderLeftWidth: 4,
      borderLeftColor: theme.error,
    },
    row: {
      flexDirection: 'row',
      // justifyContent: 'space-between',
      justifyContent: 'flex-end',
      alignItems: 'center',
      marginBottom: 28,
      marginTop: 4,
    },
    checkboxContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    checkbox: {
      width: 20,
      height: 20,
      borderRadius: 4,
      borderWidth: 2,
      borderColor: theme.primaryBlue,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: SPACING.xs,
    },
    checkboxChecked: {
      backgroundColor: theme.primaryBlue,
    },
    checkboxLabel: {
      marginLeft: 8,
      fontSize: 14,
      color: theme.textSecondary,
    },
    forgotLink: {
      color: theme.primaryBlue,
      fontWeight: '600',
      fontSize: 14,
    },
    button: {
      backgroundColor: theme.success,
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 20,
      shadowColor: theme.success,
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 6,
    },
    buttonDisabled: {
      opacity: 0.7,
      shadowOpacity: 0.1,
    },
    buttonContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    loadingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    buttonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '700',
      letterSpacing: 0.5,
    },
    divider: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 10,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: theme.border,
    },
    dividerText: {
      fontSize: 13,
      color: theme.textSecondary,
    },
    registerButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.white,
      borderWidth: 1.5,
      borderColor: theme.primaryBlue,
      borderRadius: 12,
      paddingVertical: 14,
      gap: 8,
    },
    registerButtonText: {
      color: theme.primaryBlue,
      fontSize: 16,
      fontWeight: '600',
    },
    footer: {
      textAlign: 'center',
      fontSize: 12,
      color: theme.textMuted,
      marginTop: 24,
      lineHeight: 18,
    },
    footerLink: {
      color: theme.primaryBlue,
      fontWeight: '600',
    },
  });

export default LoginScreen;
