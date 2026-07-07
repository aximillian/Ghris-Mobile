import {useState, useCallback} from 'react';
import {Logger} from '../../../../infrastructure/logger/Logger';
import {APP_CONSTANTS} from '../../../../shared/constants/AppConstants';

export const useOtpViewModel = (verifyOtpUseCase, resendOtpUseCase) => {
  const [state, setState] = useState({
    otp: '',
    isLoading: false,
    isResending: false,
    otpError: '',
    successMessage: '',
  });

  const setOtp = useCallback(otp => {
    // Only allow numeric input
    if (otp === '' || /^\d+$/.test(otp)) {
      setState(prev => ({
        ...prev,
        otp: otp.slice(0, APP_CONSTANTS.OTP_LENGTH),
        otpError: '',
        successMessage: '',
      }));
    }
  }, []);

  const validateOtp = otp => {
    if (!otp || otp.length === 0) {
      setState(prev => ({...prev, otpError: 'OTP code is required'}));
      return false;
    }
    if (otp.length !== APP_CONSTANTS.OTP_LENGTH) {
      setState(prev => ({
        ...prev,
        otpError: `OTP code must be ${APP_CONSTANTS.OTP_LENGTH} digits`,
      }));
      return false;
    }
    return true;
  };

  const verifyOtp = useCallback(
    async email => {
      Logger.info('🔢 OTP verification attempt for:', email);

      // Reset errors
      setState(prev => ({...prev, otpError: '', successMessage: ''}));

      if (!validateOtp(state.otp)) {
        Logger.warn('❌ OTP validation failed');
        return false;
      }

      setState(prev => ({...prev, isLoading: true}));

      try {
        await verifyOtpUseCase.execute(email, state.otp);
        Logger.info('✅ OTP verified successfully');
        setState(prev => ({
          ...prev,
          isLoading: false,
          successMessage: 'OTP verified successfully!',
        }));
        return true;
      } catch (error) {
        const errorMessage = error?.message || 'Failed to verify OTP';
        Logger.error('❌ OTP verification failed:', errorMessage);
        setState(prev => ({
          ...prev,
          isLoading: false,
          otpError: errorMessage,
        }));
        return false;
      }
    },
    [state.otp, verifyOtpUseCase],
  );

  const resendOtp = useCallback(
    async email => {
      Logger.info('📧 Resending OTP to:', email);

      // Reset messages
      setState(prev => ({
        ...prev,
        otpError: '',
        successMessage: '',
        isResending: true,
      }));

      try {
        await resendOtpUseCase.execute(email);
        Logger.info('✅ OTP resent successfully');
        setState(prev => ({
          ...prev,
          isResending: false,
          otp: '', // Clear previous OTP
          successMessage: 'A new OTP code has been sent to your email',
        }));
        return true;
      } catch (error) {
        const errorMessage = error?.message || 'Failed to resend OTP';
        Logger.error('❌ Resend OTP failed:', errorMessage);
        setState(prev => ({
          ...prev,
          isResending: false,
          otpError: errorMessage,
        }));
        return false;
      }
    },
    [resendOtpUseCase],
  );

  const clearErrors = useCallback(() => {
    setState(prev => ({...prev, otpError: '', successMessage: ''}));
  }, []);

  return {
    state,
    setOtp,
    verifyOtp,
    resendOtp,
    clearErrors,
  };
};
