import { IAuthRepository } from '../../core/repositories/IAuthRepository';
import { Auth, RegisterData, AuthResponse } from '../../core/entities/Auth';
import { User } from '../../core/entities/User';
import { AuthRemoteDataSource } from '../datasources/remote/AuthRemoteDataSource';
import { AuthLocalDataSource } from '../datasources/local/AuthLocalDataSource';
import { HttpClient } from '../../infrastructure/http/HttpClient';
import { AppError } from '../../infrastructure/error/AppError';
import { Logger } from '../../infrastructure/logger/Logger';
import { decode as base64Decode } from 'base-64';
import { RegisterRequestDTO } from '../dto/AuthDTO';

interface JWTPayload {
  UserId: string;
  UserName: string;
  RoleId: string;
  RoleName: string;
  platform: string;
  iat: number;
  exp: number;
}

// Manual JWT decode function for React Native using base-64
function decodeJWT<T = any>(token: string): T {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error('Invalid JWT format');
    }

    // Get payload (second part)
    const base64Url = parts[1];
    
    // Convert base64url to base64
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    
    // Add padding if needed
    const pad = base64.length % 4;
    const padded = pad ? base64 + '='.repeat(4 - pad) : base64;
    
    // Decode base64 to string
    const jsonPayload = base64Decode(padded);
    
    // Parse JSON
    return JSON.parse(jsonPayload) as T;
  } catch (error) {
    Logger.error('❌ JWT decode error:', error);
    throw new Error('Failed to decode JWT token');
  }
}

export class AuthRepository implements IAuthRepository {
  constructor(
    private remoteDataSource: AuthRemoteDataSource,
    private localDataSource: AuthLocalDataSource,
    private httpClient: HttpClient
  ) {}

  async login(email: string, password: string, rememberMe: boolean = false): Promise<Auth> {
    try {
      Logger.info('📧 AuthRepository.login:', { email, rememberMe });
      
      const response = await this.remoteDataSource.login(email, password, rememberMe);
      
      // Cek apakah ada token di response
      if (!response.token) {
        throw new AppError('Token tidak ditemukan dalam response', 500);
      }
      
      // Decode JWT token untuk mendapatkan user data
      let decodedToken: JWTPayload;
      try {
        decodedToken = decodeJWT<JWTPayload>(response.token);
        Logger.info('🔓 JWT Token decoded:', decodedToken);
      } catch (decodeError) {
        Logger.error('❌ Failed to decode JWT:', decodeError);
        throw new AppError('Token tidak valid', 500);
      }
      
      // Simpan token ke AsyncStorage
      await this.localDataSource.saveToken(response.token);
      
      // Buat user object dari decoded token
      const user = {
        id: decodedToken.UserId,
        name: decodedToken.UserName,
        email: email,
        roleId: decodedToken.RoleId,
        roleName: decodedToken.RoleName,
      };
      
      // Simpan user data ke AsyncStorage
      await this.localDataSource.saveUser(user);
      
      Logger.info('✅ User data from JWT:', user);
      
      // Set token ke HttpClient untuk request berikutnya
      this.httpClient.setAuthToken(response.token);
      
      Logger.info('✅ Token saved and set to HttpClient');
      
      // Return Auth entity
      return {
        token: response.token,
        user,
      };
    } catch (error: any) {
      Logger.error('❌ AuthRepository.login error:', error);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError(
        error?.message || 'Gagal melakukan login',
        error?.statusCode || 500
      );
    }
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      Logger.info('📝 AuthRepository.register:', { name: data.name, email: data.email, roleId: data.roleId, roleName: data.roleName });
      
      const requestData: RegisterRequestDTO = {
        UserEmail: data.email,
        UserPassword: data.password,
        UserName: data.name,
        UserPhoneNo: data.phone,
        RoleName: data.roleName || 'Tenaga Kerja',
        UserGender: 1, // Default to male, can be made dynamic later
        UserAddress: '',
        UserProfilePath: null,
        UserSignPath: null,
      };
      
      await this.remoteDataSource.register(requestData);
      
      // Return empty auth response since registration requires OTP verification
      return {
        user: {
          id: '',
          name: data.name,
          email: data.email,
          roleId: data.roleId,
          roleName: '',
        },
        token: {
          accessToken: '',
          refreshToken: '',
          expiresIn: 0,
        },
      };
    } catch (error: any) {
      Logger.error('❌ AuthRepository.register error:', error);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError(
        error?.message || 'Gagal melakukan registrasi',
        error?.statusCode || 500
      );
    }
  }

  async checkEmail(email: string): Promise<boolean> {
    try {
      Logger.info('📧 AuthRepository.checkEmail:', email);
      const response = await this.remoteDataSource.checkEmail(email);
      return response.available;
    } catch (error: any) {
      Logger.error('❌ AuthRepository.checkEmail error:', error);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError(
        error?.message || 'Failed to check email availability',
        error?.statusCode || 500
      );
    }
  }

  async logout(): Promise<void> {
    try {
      Logger.info('🚪 AuthRepository.logout');
      
      // Hapus token dari AsyncStorage
      await this.localDataSource.clearAll();
      
      // Hapus token dari HttpClient
      this.httpClient.removeAuthToken();
      
      Logger.info('✅ Logout successful');
    } catch (error: any) {
      // Log error tapi tetap anggap logout berhasil
      // karena yang penting adalah user session dihapus
      Logger.error('⚠️ AuthRepository.logout warning:', error);
      
      // Pastikan token tetap dihapus meskipun ada error
      try {
        this.httpClient.removeAuthToken();
      } catch (e) {
        // Ignore
      }
      
      // Jangan throw error, logout tetap dianggap berhasil
      Logger.info('✅ Logout completed with warnings');
    }
  }

  async verifyOtp(email: string, otp: string): Promise<Auth> {
    try {
      Logger.info('🔐 AuthRepository.verifyOtp:', email);
      
      const response = await this.remoteDataSource.verifyOtp(email, otp);
      
      // Simpan token jika ada dan decode
      let user: any = {
        id: '',
        name: '',
        email: email,
        roleId: '',
        roleName: '',
      };
      
      if (response.token) {
        // Decode JWT token
        try {
          const decodedToken = decodeJWT<JWTPayload>(response.token);
          Logger.info('🔓 JWT Token decoded:', decodedToken);
          
          user = {
            id: decodedToken.UserId,
            name: decodedToken.UserName,
            email: email,
            roleId: decodedToken.RoleId,
            roleName: decodedToken.RoleName,
          };
          
          Logger.info('✅ User data from JWT:', user);
        } catch (decodeError) {
          Logger.error('❌ Failed to decode JWT:', decodeError);
        }
        
        await this.localDataSource.saveToken(response.token);
        await this.localDataSource.saveUser(user);
        this.httpClient.setAuthToken(response.token);
      }
      
      return {
        token: response.token,
        user,
      };
    } catch (error: any) {
      Logger.error('❌ AuthRepository.verifyOtp error:', error);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError(
        error?.message || 'Gagal verifikasi OTP',
        error?.statusCode || 500
      );
    }
  }

  async resendOtp(email: string): Promise<void> {
    try {
      Logger.info('📧 AuthRepository.resendOtp:', email);
      await this.remoteDataSource.resendOtp(email);
    } catch (error: any) {
      Logger.error('❌ AuthRepository.resendOtp error:', error);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError(
        error?.message || 'Gagal mengirim ulang OTP',
        error?.statusCode || 500
      );
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      Logger.info('👤 AuthRepository.getCurrentUser');
      
      // Cek apakah ada token
      const token = await this.localDataSource.getToken();
      if (!token) {
        Logger.warn('⚠️ No token found');
        return null;
      }
      
      // Ambil user data dari storage
      const user = await this.localDataSource.getUser();
      
      if (!user) {
        Logger.warn('⚠️ No user data found');
        return null;
      }
      
      Logger.info('✅ Current user loaded:', user.name);
      return user as User;
    } catch (error: any) {
      Logger.error('❌ Error getting current user:', error);
      return null;
    }
  }

  async getStoredToken(): Promise<string | null> {
    try {
      return await this.localDataSource.getToken();
    } catch (error: any) {
      Logger.error('❌ Error getting stored token:', error);
      return null;
    }
  }

  async getStoredUser(): Promise<any | null> {
    try {
      return await this.localDataSource.getUser();
    } catch (error: any) {
      Logger.error('❌ Error getting stored user:', error);
      return null;
    }
  }

  async requestResetPassword(email: string): Promise<void> {
    try {
      Logger.info('🔑 AuthRepository.requestResetPassword:', email);
      await this.remoteDataSource.requestResetPassword(email);
      Logger.info('✅ Reset password OTP sent');
    } catch (error: any) {
      Logger.error('❌ AuthRepository.requestResetPassword error:', error);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError(
        error?.message || 'Failed to request password reset',
        error?.statusCode || 500
      );
    }
  }

  async verifyResetOtp(email: string, otp: string): Promise<void> {
    try {
      Logger.info('🔑 AuthRepository.verifyResetOtp:', email);
      await this.remoteDataSource.verifyResetOtp(email, otp);
      Logger.info('✅ OTP verified successfully');
    } catch (error: any) {
      Logger.error('❌ AuthRepository.verifyResetOtp error:', error);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError(
        error?.message || 'Failed to verify OTP',
        error?.statusCode || 500
      );
    }
  }

  async resetPassword(email: string, newPassword: string): Promise<void> {
    try {
      Logger.info('🔑 AuthRepository.resetPassword:', email);
      await this.remoteDataSource.resetPassword(email, newPassword);
      Logger.info('✅ Password reset successfully');
    } catch (error: any) {
      Logger.error('❌ AuthRepository.resetPassword error:', error);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError(
        error?.message || 'Failed to reset password',
        error?.statusCode || 500
      );
    }
  }

  async changePassword(oldPassword: string, newPassword: string): Promise<void> {
    try {
      Logger.info('🔑 AuthRepository.changePassword');
      const response = await this.remoteDataSource.changePassword(oldPassword, newPassword);
      Logger.info('✅ Password changed successfully:', response.message);
    } catch (error: any) {
      Logger.error('❌ AuthRepository.changePassword error:', error);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError(
        error?.message || 'Failed to change password',
        error?.statusCode || 500
      );
    }
  }
}