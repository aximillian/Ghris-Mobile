import React, {useState, useMemo} from 'react';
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
import {useNavigation} from '@react-navigation/native';
import Input from '../../components/common/Input';
import {useAppTheme} from '../../theme/useAppTheme';
import {SPACING, RADIUS} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';
import {diContainer} from '../../../di/container';
import {Logger} from '../../../infrastructure/logger/Logger';
import Snackbar from '../../components/common/Snackbar';
import {useSnackbar} from '../../hooks/useSnackbar';

const ForgotPasswordScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const snackbar = useSnackbar();

  const [currentStep, setCurrentStep] = useState('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Errors
  const [emailError, setEmailError] = useState('');
  const [otpError, setOtpError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const authRepository = useMemo(() => diContainer.get('AuthRepository'), []);

  const handleRequestReset = async () => {
    // Validate email
    if (!email.trim()) {
      setEmailError('Email is required');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError('Invalid email format');
      return;
    }

    setIsLoading(true);
    setEmailError('');

    try {
      const response = await authRepository.requestResetPassword(email);

      snackbar.showSuccess('OTP sent! Please check your email.');

      Logger.info('Reset password OTP sent to:', email);
      setCurrentStep('otp');
    } catch (error) {
      Logger.error('Request reset password error:', error);
      snackbar.showError(
        error?.message || 'Failed to send OTP. Please try again.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    // Validate OTP
    if (!otp.trim()) {
      setOtpError('OTP is required');
      return;
    }
    if (otp.length !== 6) {
      setOtpError('OTP must be 6 digits');
      return;
    }

    setIsLoading(true);
    setOtpError('');

    try {
      await authRepository.verifyResetOtp(email, otp);

      snackbar.showSuccess('OTP verified! Enter your new password.');

      Logger.info('OTP verified successfully');
      setCurrentStep('password');
    } catch (error) {
      Logger.error('Verify OTP error:', error);
      snackbar.showError(
        error?.message || 'Invalid OTP. Please check your code.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    // Validate password
    if (!newPassword.trim()) {
      setPasswordError('Password is required');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }

    setIsLoading(true);
    setPasswordError('');

    try {
      await authRepository.resetPassword(email, newPassword);

      snackbar.showSuccess('Password reset successful! You can now login.');

      Logger.info('Password reset successfully');
      setTimeout(() => {
        navigation.navigate('Login');
      }, 1500);
    } catch (error) {
      Logger.error('Reset password error:', error);
      snackbar.showError(
        error?.message || 'Failed to reset password. Please try again.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setIsLoading(true);
    try {
      const authRepository = diContainer.get('AuthRepository');
      await authRepository.requestResetPassword(email);

      snackbar.showSuccess('OTP resent! Please check your email.');
    } catch (error) {
      snackbar.showError(
        error?.message || 'Failed to resend OTP. Please try again.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const renderStepIndicator = () => (
    <View style={s.stepIndicator}>
      <View style={s.stepItem}>
        <View
          style={[
            s.stepCircle,
            currentStep === 'email' && s.stepCircleActive,
          ]}>
          <Text
            style={[
              s.stepNumber,
              currentStep === 'email' && s.stepNumberActive,
            ]}>
            1
          </Text>
        </View>
        <Text
          style={[
            s.stepLabel,
            currentStep === 'email' && s.stepLabelActive,
          ]}>
          Email
        </Text>
      </View>

      <View
        style={[
          s.stepLine,
          currentStep !== 'email' && s.stepLineActive,
        ]}
      />

      <View style={s.stepItem}>
        <View
          style={[
            s.stepCircle,
            currentStep === 'otp' && s.stepCircleActive,
          ]}>
          <Text
            style={[
              s.stepNumber,
              currentStep === 'otp' && s.stepNumberActive,
            ]}>
            2
          </Text>
        </View>
        <Text
          style={[
            s.stepLabel,
            currentStep === 'otp' && s.stepLabelActive,
          ]}>
          Verify
        </Text>
      </View>

      <View
        style={[
          s.stepLine,
          currentStep === 'password' && s.stepLineActive,
        ]}
      />

      <View style={s.stepItem}>
        <View
          style={[
            s.stepCircle,
            currentStep === 'password' && s.stepCircleActive,
          ]}>
          <Text
            style={[
              s.stepNumber,
              currentStep === 'password' && s.stepNumberActive,
            ]}>
            3
          </Text>
        </View>
        <Text
          style={[
            s.stepLabel,
            currentStep === 'password' && s.stepLabelActive,
          ]}>
          Reset
        </Text>
      </View>
    </View>
  );

  const renderEmailStep = () => (
    <>
      <View style={s.iconContainer}>
        <Icon name="email-lock" size={80} color={theme.primaryBlue} />
      </View>

      <Text style={s.title}>Forgot Password?</Text>
      <Text style={s.subtitle}>
        Enter your email address and we'll send you an OTP code to reset your
        password
      </Text>

      <Input
        label="Email"
        placeholder="Enter your email"
        value={email}
        onChangeText={text => {
          setEmail(text);
          setEmailError('');
        }}
        leftIcon="email"
        error={emailError}
        required
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TouchableOpacity
        style={[
          s.button,
          isLoading && s.buttonDisabled,
        ]}
        onPress={handleRequestReset}
        disabled={isLoading}>
        {isLoading ? (
          <ActivityIndicator color={theme.white} />
        ) : (
          <View style={s.buttonContent}>
            <Text style={s.buttonText}>Send OTP</Text>
            <Icon name="send" size={20} color={theme.white} />
          </View>
        )}
      </TouchableOpacity>
    </>
  );

  const renderOtpStep = () => (
    <>
      <View style={s.iconContainer}>
        <Icon name="shield-key" size={80} color={theme.primaryBlue} />
      </View>

      <Text style={s.title}>Enter OTP Code</Text>
      <Text style={s.subtitle}>
        We've sent a 6-digit code to {email}
      </Text>

      <Input
        label="OTP Code"
        placeholder="Enter 6-digit OTP"
        value={otp}
        onChangeText={text => {
          setOtp(text);
          setOtpError('');
        }}
        leftIcon="numeric"
        error={otpError}
        required
        keyboardType="number-pad"
        maxLength={6}
      />

      <TouchableOpacity
        style={[
          s.button,
          isLoading && s.buttonDisabled,
        ]}
        onPress={handleVerifyOtp}
        disabled={isLoading}>
        {isLoading ? (
          <ActivityIndicator color={theme.white} />
        ) : (
          <View style={s.buttonContent}>
            <Text style={s.buttonText}>Verify OTP</Text>
            <Icon name="check-circle" size={20} color={theme.white} />
          </View>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={s.resendButton}
        onPress={handleResendOtp}
        disabled={isLoading}>
        <Text style={s.resendText}>Didn't receive the code? </Text>
        <Text style={s.resendLink}>Resend OTP</Text>
      </TouchableOpacity>
    </>
  );

  const renderPasswordStep = () => (
    <>
      <View style={s.iconContainer}>
        <Icon name="lock-reset" size={80} color={theme.primaryBlue} />
      </View>

      <Text style={s.title}>Create New Password</Text>
      <Text style={s.subtitle}>
        Your new password must be different from previous passwords
      </Text>

      <Input
        label="New Password"
        placeholder="Enter new password"
        value={newPassword}
        onChangeText={text => {
          setNewPassword(text);
          setPasswordError('');
        }}
        leftIcon="lock"
        rightIcon={showNewPassword ? 'eye' : 'eye-off'}
        onRightIconPress={() => setShowNewPassword(!showNewPassword)}
        error={passwordError}
        required
        secureTextEntry={!showNewPassword}
      />

      <Input
        label="Confirm Password"
        placeholder="Re-enter new password"
        value={confirmPassword}
        onChangeText={text => {
          setConfirmPassword(text);
          setPasswordError('');
        }}
        leftIcon="lock-check"
        rightIcon={showConfirmPassword ? 'eye' : 'eye-off'}
        onRightIconPress={() => setShowConfirmPassword(!showConfirmPassword)}
        required
        secureTextEntry={!showConfirmPassword}
      />

      <TouchableOpacity
        style={[
          s.button,
          isLoading && s.buttonDisabled,
        ]}
        onPress={handleResetPassword}
        disabled={isLoading}>
        {isLoading ? (
          <ActivityIndicator color={theme.white} />
        ) : (
          <View style={s.buttonContent}>
            <Text style={s.buttonText}>Reset Password</Text>
            <Icon name="check" size={20} color={theme.white} />
          </View>
        )}
      </TouchableOpacity>
    </>
  );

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
              onPress={() => {
                if (currentStep === 'email') {
                  navigation.goBack();
                } else if (currentStep === 'otp') {
                  setCurrentStep('email');
                  setOtp('');
                } else {
                  setCurrentStep('otp');
                  setNewPassword('');
                  setConfirmPassword('');
                }
              }}
              style={s.backButton}>
              <Icon name="arrow-left" size={24} color={theme.white} />
            </TouchableOpacity>
            <Text style={s.headerTitle}>Reset Password</Text>
            <View style={s.backButton} />
          </View>

          {/* Content */}
          <View style={s.content}>
            {renderStepIndicator()}

            <View style={s.formContainer}>
              {currentStep === 'email' && renderEmailStep()}
              {currentStep === 'otp' && renderOtpStep()}
              {currentStep === 'password' && renderPasswordStep()}
            </View>

            {/* Back to Login */}
            <TouchableOpacity
              style={s.backToLoginButton}
              onPress={() => navigation.navigate('Login')}>
              <Icon name="arrow-left" size={18} color={theme.primaryBlue} />
              <Text style={s.backToLoginText}>Back to Login</Text>
            </TouchableOpacity>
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
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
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
    headerTitle: {
      fontSize: TYPOGRAPHY.fontSize.lg,
      fontWeight: TYPOGRAPHY.fontWeight.bold,
      color: theme.white,
    },
    content: {
      flex: 1,
      backgroundColor: theme.white,
      borderTopLeftRadius: 32,
      borderTopRightRadius: 32,
      paddingTop: SPACING.xl,
      paddingHorizontal: SPACING.lg,
      paddingBottom: SPACING.xl,
      marginTop: SPACING.lg,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: -3},
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 10,
    },
    stepIndicator: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: SPACING.xl,
    },
    stepItem: {
      alignItems: 'center',
    },
    stepCircle: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: theme.backgroundCard,
      borderWidth: 2,
      borderColor: theme.border,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: SPACING.xs,
    },
    stepCircleActive: {
      backgroundColor: theme.primaryBlue,
      borderColor: theme.primaryBlue,
    },
    stepNumber: {
      fontSize: TYPOGRAPHY.fontSize.md,
      fontWeight: TYPOGRAPHY.fontWeight.bold,
      color: theme.textMuted,
    },
    stepNumberActive: {
      color: theme.white,
    },
    stepLabel: {
      fontSize: TYPOGRAPHY.fontSize.xs,
      color: theme.textMuted,
    },
    stepLabelActive: {
      color: theme.primaryBlue,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
    },
    stepLine: {
      width: 40,
      height: 2,
      backgroundColor: theme.border,
      marginHorizontal: SPACING.xs,
    },
    stepLineActive: {
      backgroundColor: theme.primaryBlue,
    },
    formContainer: {
      marginBottom: SPACING.xl,
    },
    iconContainer: {
      alignItems: 'center',
      marginBottom: SPACING.lg,
    },
    title: {
      fontSize: TYPOGRAPHY.fontSize.xl,
      fontWeight: TYPOGRAPHY.fontWeight.bold,
      color: theme.textMain,
      textAlign: 'center',
      marginBottom: SPACING.sm,
    },
    subtitle: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textMuted,
      textAlign: 'center',
      marginBottom: SPACING.xl,
      lineHeight: 22,
      paddingHorizontal: SPACING.md,
    },
    button: {
      backgroundColor: theme.success,
      borderRadius: RADIUS.md,
      paddingVertical: SPACING.md,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: SPACING.md,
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
      gap: SPACING.xs,
    },
    buttonText: {
      fontSize: TYPOGRAPHY.fontSize.md,
      fontWeight: TYPOGRAPHY.fontWeight.bold,
      color: theme.white,
    },
    resendButton: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: SPACING.lg,
    },
    resendText: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textMuted,
    },
    resendLink: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.primaryBlue,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
    },
    backToLoginButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: SPACING.xs,
      paddingVertical: SPACING.sm,
    },
    backToLoginText: {
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.primaryBlue,
      fontWeight: TYPOGRAPHY.fontWeight.semibold,
    },
  });

export default ForgotPasswordScreen;
