import { User } from '../entities/User';
import { AuthToken, AuthResponse, LoginCredentials, RegisterData } from '../entities/Auth';

export interface IAuthRepository {
  login(credentials: LoginCredentials): Promise<AuthResponse>;
  register(data: RegisterData): Promise<AuthResponse>;
  checkEmail(email: string): Promise<boolean>;
  logout(): Promise<void>;
  refreshToken(): Promise<AuthToken>;
  getCurrentUser(): Promise<User | null>;
  verifyOtp(email: string, otp: string): Promise<boolean>;
  resendOtp(email: string): Promise<void>;
  changePassword(oldPassword: string, newPassword: string): Promise<void>;
  requestResetPassword(email: string): Promise<void>;
  verifyResetOtp(email: string, otp: string): Promise<void>;
  resetPassword(email: string, newPassword: string): Promise<void>;
}