import { useState } from 'react';
import { LoginUseCase } from '../../../../core/usecases/auth/LoginUseCase';
import { Logger } from '../../../../infrastructure/logger/Logger';
import { AppError } from '../../../../infrastructure/error/AppError';

interface LoginState {
  email: string;
  password: string;
  rememberMe: boolean;
  showPassword: boolean;
  isLoading: boolean;
  error: string;
  emailError: string;
  passwordError: string;
  loginError: string;
}

export const useLoginViewModel = (loginUseCase: LoginUseCase) => {
  const [state, setState] = useState<LoginState>({
    email: '',
    password: '',
    rememberMe: false,
    showPassword: false,
    isLoading: false,
    error: '',
    emailError: '',
    passwordError: '',
    loginError: '',
  });

  const setEmail = (email: string) => {
    setState(prev => ({ 
      ...prev, 
      email, 
      emailError: '',
      error: '' 
    }));
  };

  const setPassword = (password: string) => {
    setState(prev => ({ 
      ...prev, 
      password, 
      passwordError: '',
      error: '' 
    }));
  };

  const setRememberMe = (value: boolean) => {
    setState(prev => ({ ...prev, rememberMe: value }));
  };

  const toggleRememberMe = () => {
    setState(prev => ({ ...prev, rememberMe: !prev.rememberMe }));
  };

  const toggleShowPassword = () => {
    setState(prev => ({ ...prev, showPassword: !prev.showPassword }));
  };

  const clearErrors = () => {
    setState(prev => ({ 
      ...prev, 
      error: '',
      emailError: '',
      passwordError: '',
      loginError: '' 
    }));
  };

  const validateForm = (): boolean => {
    let isValid = true;
    const newState: Partial<LoginState> = {};

    if (!state.email.trim()) {
      newState.emailError = 'Email is required';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(state.email)) {
      newState.emailError = 'Invalid email format';
      isValid = false;
    }

    if (!state.password) {
      newState.passwordError = 'Password is required';
      isValid = false;
    } else if (state.password.length < 6) {
      newState.passwordError = 'Password must be at least 6 characters';
      isValid = false;
    }

    if (!isValid) {
      setState(prev => ({ ...prev, ...newState }));
    }

    return isValid;
  };

  const login = async (): Promise<boolean> => {
    try {
      if (!validateForm()) return false;

      setState(prev => ({ ...prev, isLoading: true, error: '', loginError: '' }));
      Logger.debug('🔐 Starting login...');

      const auth = await loginUseCase.execute(
        state.email,
        state.password,
        state.rememberMe
      );
      
      Logger.info('✅ Login successful:', auth.user.name);
      
      return true;
    } catch (error: any) {
      Logger.error('❌ Login error:', error);
      
      let errorMessage = 'Login failed. Please try again.';
      
      if (error instanceof AppError) {
        errorMessage = error.message;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      setState(prev => ({
        ...prev,
        error: errorMessage,
        loginError: errorMessage,
      }));
      
      // Throw error with message so it can be caught in handleLogin
      throw new Error(errorMessage);
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  return {
    state,
    setEmail,
    setPassword,
    setRememberMe,
    toggleRememberMe,
    toggleShowPassword,
    clearErrors,
    login,
  };
};