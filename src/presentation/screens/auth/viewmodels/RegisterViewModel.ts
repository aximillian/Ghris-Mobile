import { useState, useCallback, useEffect } from 'react';
import { RegisterUseCase } from '../../../../core/usecases/auth/RegisterUseCase';
import { GetRolesUseCase } from '../../../../core/usecases/role/GetRolesUseCase';
import { Logger } from '../../../../infrastructure/logger/Logger';
import { AppError } from '../../../../infrastructure/error/AppError';
import { RegisterData } from '../../../../core/entities/Auth';
import { Role } from '../../../../core/entities/Role';
import { APP_CONSTANTS } from '../../../../shared/constants/AppConstants';

export interface RegisterState {
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
  phone: string;
  roleId: string;
  showPassword: boolean;
  showConfirmPassword: boolean;
  isLoading: boolean;
  roles: Role[];
  rolesLoading: boolean;
  rolesError: string;
  emailError: string;
  passwordError: string;
  confirmPasswordError: string;
  nameError: string;
  phoneError: string;
  roleError: string;
  registerError: string;
}

export const useRegisterViewModel = (
  registerUseCase: RegisterUseCase,
  getRolesUseCase: GetRolesUseCase
) => {
  const [state, setState] = useState<RegisterState>({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    phone: '',
    roleId: '',
    showPassword: false,
    showConfirmPassword: false,
    isLoading: false,
    roles: [],
    rolesLoading: true,
    rolesError: '',
    emailError: '',
    passwordError: '',
    confirmPasswordError: '',
    nameError: '',
    phoneError: '',
    roleError: '',
    registerError: '',
  });

  // Load roles on mount
  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = useCallback(async () => {
    Logger.info('📋 Loading roles...');
    setState(prev => ({ ...prev, rolesLoading: true, rolesError: '' }));

    try {
      const roles = await getRolesUseCase.execute();
      Logger.info('✅ Roles loaded:', roles.length);
      setState(prev => ({ ...prev, roles, rolesLoading: false }));
    } catch (error) {
      Logger.error('❌ Error loading roles:', error);
      const errorMessage = error instanceof AppError 
        ? error.message 
        : error instanceof Error
        ? error.message
        : 'Gagal memuat daftar role';
      setState(prev => ({ ...prev, rolesLoading: false, rolesError: errorMessage }));
    }
  }, [getRolesUseCase]);

  const setEmail = useCallback((email: string) => {
    setState(prev => ({ ...prev, email, emailError: '', registerError: '' }));
  }, []);

  const setPassword = useCallback((password: string) => {
    setState(prev => ({ ...prev, password, passwordError: '', registerError: '' }));
  }, []);

  const setConfirmPassword = useCallback((confirmPassword: string) => {
    setState(prev => ({ ...prev, confirmPassword, confirmPasswordError: '', registerError: '' }));
  }, []);

  const setName = useCallback((name: string) => {
    setState(prev => ({ ...prev, name, nameError: '', registerError: '' }));
  }, []);

  const setPhone = useCallback((phone: string) => {
    // Allow only numbers and limit to reasonable phone number length
    const cleaned = phone.replace(/[^0-9]/g, '');
    if (cleaned.length <= 15) {
      setState(prev => ({ ...prev, phone: cleaned, phoneError: '', registerError: '' }));
    }
  }, []);

  const setRoleId = useCallback((roleId: string) => {
    Logger.debug('👤 Role selected:', roleId);
    setState(prev => ({ ...prev, roleId, roleError: '', registerError: '' }));
  }, []);

  const toggleShowPassword = useCallback(() => {
    setState(prev => ({ ...prev, showPassword: !prev.showPassword }));
  }, []);

  const toggleShowConfirmPassword = useCallback(() => {
    setState(prev => ({ ...prev, showConfirmPassword: !prev.showConfirmPassword }));
  }, []);

  const validateEmail = (email: string): boolean => {
    if (!email.trim()) {
      setState(prev => ({ ...prev, emailError: '*Email wajib diisi' }));
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setState(prev => ({ ...prev, emailError: '*Format email tidak valid' }));
      return false;
    }
    return true;
  };

  const validatePassword = (password: string): boolean => {
    if (!password) {
      setState(prev => ({ ...prev, passwordError: '*Password wajib diisi' }));
      return false;
    }
    if (password.length < APP_CONSTANTS.MIN_PASSWORD_LENGTH) {
      setState(prev => ({ 
        ...prev, 
        passwordError: `*Password minimal ${APP_CONSTANTS.MIN_PASSWORD_LENGTH} karakter` 
      }));
      return false;
    }
    return true;
  };

  const validateConfirmPassword = (password: string, confirmPassword: string): boolean => {
    if (!confirmPassword) {
      setState(prev => ({ ...prev, confirmPasswordError: '*Konfirmasi password wajib diisi' }));
      return false;
    }
    if (password !== confirmPassword) {
      setState(prev => ({ ...prev, confirmPasswordError: '*Password tidak cocok' }));
      return false;
    }
    return true;
  };

  const validateName = (name: string): boolean => {
    if (!name.trim()) {
      setState(prev => ({ ...prev, nameError: '*Nama wajib diisi' }));
      return false;
    }
    if (name.trim().length < 3) {
      setState(prev => ({ ...prev, nameError: '*Nama minimal 3 karakter' }));
      return false;
    }
    return true;
  };

  const validatePhone = (phone: string): boolean => {
    // Phone is optional, but if provided, must be valid
    if (phone && phone.length < 10) {
      setState(prev => ({ ...prev, phoneError: '*Nomor telepon minimal 10 digit' }));
      return false;
    }
    return true;
  };

  const validateRole = (roleId: string): boolean => {
    if (!roleId) {
      setState(prev => ({ ...prev, roleError: '*Role wajib dipilih' }));
      return false;
    }
    return true;
  };

  const validate = (): boolean => {
    Logger.debug('🔍 Validating registration form...');

    // Reset all errors
    setState(prev => ({
      ...prev,
      emailError: '',
      passwordError: '',
      confirmPasswordError: '',
      nameError: '',
      phoneError: '',
      roleError: '',
      registerError: '',
    }));

    const emailValid = validateEmail(state.email);
    const passwordValid = validatePassword(state.password);
    const confirmPasswordValid = validateConfirmPassword(state.password, state.confirmPassword);
    const nameValid = validateName(state.name);
    const phoneValid = validatePhone(state.phone);
    const roleValid = validateRole(state.roleId);

    const isValid = emailValid && passwordValid && confirmPasswordValid && nameValid && phoneValid && roleValid;
    
    Logger.debug('🔍 Validation result:', isValid);
    return isValid;
  };

  const register = useCallback(async (): Promise<boolean> => {
    Logger.info('📝 Register attempt for:', state.email);

    if (!validate()) {
      Logger.warn('❌ Validation failed');
      return false;
    }

    setState(prev => ({ ...prev, isLoading: true, registerError: '' }));

    try {
      const data: RegisterData = {
        email: state.email.trim().toLowerCase(),
        password: state.password,
        name: state.name.trim(),
        phone: state.phone || undefined,
        roleId: state.roleId,
      };

      Logger.debug('📝 Registering with data:', {
        email: data.email,
        name: data.name,
        phone: data.phone,
        roleId: data.roleId,
      });

      const result = await registerUseCase.execute(data);
      Logger.info('✅ Register success:', result.user.email);
      return true;
    } catch (error) {
      Logger.error('❌ Register error:', error);
      
      const errorMessage = error instanceof AppError 
        ? error.message 
        : error instanceof Error
        ? error.message
        : 'Terjadi kesalahan saat registrasi';
      
      setState(prev => ({ ...prev, registerError: errorMessage }));
      return false;
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, [state, registerUseCase]);

  const resetForm = useCallback(() => {
    Logger.info('🔄 Resetting registration form');
    setState({
      email: '',
      password: '',
      confirmPassword: '',
      name: '',
      phone: '',
      roleId: '',
      showPassword: false,
      showConfirmPassword: false,
      isLoading: false,
      roles: state.roles,
      rolesLoading: false,
      rolesError: '',
      emailError: '',
      passwordError: '',
      confirmPasswordError: '',
      nameError: '',
      phoneError: '',
      roleError: '',
      registerError: '',
    });
  }, [state.roles]);

  return {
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
    resetForm,
  };
};