import React, { useRef, useEffect } from 'react';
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
  TextInput,
  useColorScheme,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/types';
import { useAppTheme } from '../../theme/useAppTheme';
import { SPACING } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useOtpViewModel } from './viewmodels/OtpViewModel';
import { diContainer } from '../../../di/container';
import { VerifyOtpUseCase } from '../../../core/usecases/auth/VerifyOtpUseCase';
import { ResendOtpUseCase } from '../../../core/usecases/auth/ResendOtpUseCase';
import { RegisterUseCase } from '../../../core/usecases/auth/RegisterUseCase';
import Snackbar from '../../components/common/Snackbar';
import { useSnackbar } from '../../hooks/useSnackbar';

type OtpScreenProps = StackScreenProps<RootStackParamList, 'OtpScreen'>;

const OtpScreen: React.FC<OtpScreenProps> = ({ route, navigation }) => {
  const theme = useAppTheme();
  const colorScheme = useColorScheme();
  const { email, registerData } = route.params;
  const snackbar = useSnackbar();

  // Initialize UseCases from DI container
  const verifyOtpUseCase = diContainer.get<VerifyOtpUseCase>('VerifyOtpUseCase');
  const resendOtpUseCase = diContainer.get<ResendOtpUseCase>('ResendOtpUseCase');
  const registerUseCase = diContainer.get<RegisterUseCase>('RegisterUseCase');

  // Initialize ViewModel
  const { state, setOtp, verifyOtp, resendOtp } = useOtpViewModel(
    verifyOtpUseCase,
    resendOtpUseCase
  );

  // Refs for OTP management
  const hiddenInputRef = useRef<TextInput>(null);

  // Focus hidden input on mount
  useEffect(() => {
    setTimeout(() => {
      hiddenInputRef.current?.focus();
    }, 100);
  }, []);

  // Split OTP into individual digits for display
  const otpDigits = state.otp.split('');
  while (otpDigits.length < 6) {
    otpDigits.push('');
  }

  const handleOtpChange = (text: string) => {
    // Only allow numeric input
    const numericText = text.replace(/[^0-9]/g, '').slice(0, 6);
    setOtp(numericText);
  };

  const handleBoxPress = () => {
    hiddenInputRef.current?.focus();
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
        roleId: registerData.roleId,
      });

      snackbar.showSuccess('Registration successful! Please login.');
      setTimeout(() => {
        navigation.navigate('Login');
      }, 1500);
    } catch (error: any) {
      snackbar.showError(error?.message || 'Failed to complete registration');
    }
  };

  const handleResendOtp = async () => {
    const success = await resendOtp(email);
    if (success) {
      snackbar.showSuccess('A new OTP code has been sent to your email');
    }
  };

  return (
    <SafeAreaView style={styles(theme).container}>
      <StatusBar
        barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={theme.primaryBlue}
        translucent={false}
      />
      <KeyboardAvoidingView
        style={styles(theme).keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles(theme).scrollView}
          contentContainerStyle={styles(theme).scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles(theme).header}>
            <TouchableOpacity
              style={styles(theme).backButton}
              onPress={() => navigation.goBack()}
            >
              <Icon name="arrow-left" size={24} color={theme.white} />
            </TouchableOpacity>
            <Text style={styles(theme).headerTitle}>OTP Verification</Text>
          </View>

          {/* Main Content */}
          <View style={styles(theme).mainContent}>
            <View style={styles(theme).formContainer}>
              <Icon
                name="shield-check"
                size={80}
                color={theme.primaryBlue}
                style={styles(theme).icon}
              />

              <Text style={styles(theme).welcomeText}>Check Your Email</Text>
              <Text style={styles(theme).subText}>
                Enter the 6-digit OTP code sent to{'\n'}
                <Text style={styles(theme).emailText}>{email}</Text>
              </Text>

              {/* Success Message */}
              {state.successMessage ? (
                <View style={styles(theme).successContainer}>
                  <Icon name="check-circle" size={20} color={theme.success} />
                  <Text style={styles(theme).successText}>{state.successMessage}</Text>
                </View>
              ) : null}

              {/* OTP Input Boxes */}
              <View style={styles(theme).otpContainer}>
                {/* Hidden input that actually receives the text */}
                <TextInput
                  ref={hiddenInputRef}
                  value={state.otp}
                  onChangeText={handleOtpChange}
                  keyboardType="number-pad"
                  maxLength={6}
                  style={styles(theme).hiddenInput}
                  autoFocus
                  editable={!state.isLoading}
                />
                
                {/* Visual OTP boxes */}
                <View style={styles(theme).otpBoxesContainer}>
                  {otpDigits.map((digit, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles(theme).otpBox,
                        digit !== '' && styles(theme).otpBoxFilled,
                        state.otp.length === index && styles(theme).otpBoxActive,
                        state.otpError && styles(theme).otpBoxError,
                      ]}
                      onPress={handleBoxPress}
                      activeOpacity={0.7}
                    >
                      <Text style={styles(theme).otpDigit}>{digit}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                
                {/* Error Message */}
                {state.otpError ? (
                  <View style={styles(theme).errorContainer}>
                    <Icon name="alert-circle" size={16} color={theme.error} />
                    <Text style={styles(theme).errorText}>{state.otpError}</Text>
                  </View>
                ) : null}
              </View>

              {/* Verify Button */}
              <Button
                title="Verify"
                onPress={handleVerifyOtp}
                variant="primary"
                isLoading={state.isLoading}
                disabled={state.isLoading || state.otp.length !== 6}
              />

              {/* Resend OTP */}
              <View style={styles(theme).resendContainer}>
                <Text style={styles(theme).resendText}>Didn't receive code? </Text>
                <TouchableOpacity 
                  onPress={handleResendOtp}
                  disabled={state.isResending || state.isLoading}
                >
                  <Text style={[
                    styles(theme).resendLink,
                    (state.isResending || state.isLoading) && styles(theme).resendLinkDisabled
                  ]}>
                    {state.isResending ? 'Sending...' : 'Resend'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      
      <Snackbar {...snackbar} />
    </SafeAreaView>
  );
};

const styles = (theme: ColorScheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    keyboardAvoidingView: {
      flex: 1,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: SPACING.lg,
      paddingVertical: SPACING.md,
      backgroundColor: theme.primaryBlue,
    },
    backButton: {
      padding: SPACING.sm,
      marginRight: SPACING.md,
    },
    headerTitle: {
      ...TYPOGRAPHY.h3,
      color: theme.white,
      fontWeight: '600',
    },
    mainContent: {
      flex: 1,
      backgroundColor: theme.background,
      paddingHorizontal: SPACING.lg,
      paddingTop: SPACING.xxl,
    },
    formContainer: {
      alignItems: 'center',
    },
    icon: {
      marginBottom: SPACING.lg,
    },
    welcomeText: {
      ...TYPOGRAPHY.h2,
      color: theme.text,
      fontWeight: '700',
      marginBottom: SPACING.sm,
      textAlign: 'center',
    },
    subText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      textAlign: 'center',
      marginBottom: SPACING.xl,
      lineHeight: 22,
    },
    emailText: {
      ...TYPOGRAPHY.body,
      color: theme.primaryBlue,
      fontWeight: '600',
    },
    successContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.successLight,
      paddingVertical: SPACING.sm,
      paddingHorizontal: SPACING.md,
      borderRadius: 8,
      marginBottom: SPACING.md,
      width: '100%',
    },
    successText: {
      ...TYPOGRAPHY.caption,
      color: theme.success,
      marginLeft: SPACING.xs,
      flex: 1,
    },
    // New OTP Box Styles
    otpContainer: {
      width: '100%',
      marginBottom: SPACING.xl,
      alignItems: 'center',
    },
    hiddenInput: {
      position: 'absolute',
      opacity: 0,
      width: 1,
      height: 1,
    },
    otpBoxesContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: '100%',
      paddingHorizontal: SPACING.xs,
    },
    otpBox: {
      width: 48,
      height: 56,
      borderWidth: 2,
      borderColor: theme.border,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.white,
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 1,
      },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 2,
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
    otpDigit: {
      fontSize: 24,
      fontWeight: '700',
      color: theme.text,
    },
    errorContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: SPACING.sm,
      paddingHorizontal: SPACING.xs,
    },
    errorText: {
      ...TYPOGRAPHY.caption,
      color: theme.error,
      marginLeft: SPACING.xs,
    },
    resendContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: SPACING.lg,
    },
    resendText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
    },
    resendLink: {
      ...TYPOGRAPHY.body,
      color: theme.primaryBlue,
      fontWeight: '600',
    },
    resendLinkDisabled: {
      color: theme.textMuted,
    },
  });

export default OtpScreen;
