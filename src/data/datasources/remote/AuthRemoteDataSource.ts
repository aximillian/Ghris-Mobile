import { HttpClient } from '../../../infrastructure/http/HttpClient';
import { API_ENDPOINTS } from '../../../shared/constants/ApiConstants';
import { LoginRequestDTO, RegisterRequestDTO, AuthResponseDTO, OtpRequestDTO, OtpResponseDTO, ChangePasswordRequestDTO, ChangePasswordResponseDTO } from '../../dto/AuthDTO';
import { Logger } from '../../../infrastructure/logger/Logger';

export class AuthRemoteDataSource {
  constructor(private httpClient: HttpClient) {
    Logger.info('📡 AuthRemoteDataSource initialized');
  }

  async login(email: string, password: string, rememberMe: boolean): Promise<any> {
    Logger.info('📡 AuthRemoteDataSource.login:', email);
    
    const response = await this.httpClient.post(API_ENDPOINTS.AUTH.LOGIN, {
      UserEmail: email,
      UserPassword: password,
      rememberMe,
    });
    
    // Backend response: { message: "...", token: "..." }
    // Return response langsung (sudah ada token)
    return response;
  }

  async register(data: RegisterRequestDTO): Promise<AuthResponseDTO> {
    Logger.info('📡 AuthRemoteDataSource.register:', data.UserEmail);
    return await this.httpClient.post<AuthResponseDTO>(API_ENDPOINTS.AUTH.REGISTER, data);
  }

  async checkEmail(email: string): Promise<{ available: boolean; message: string }> {
    Logger.info('📡 AuthRemoteDataSource.checkEmail:', email);
    return await this.httpClient.post(API_ENDPOINTS.AUTH.CHECK_EMAIL, { 
      email: email 
    });
  }

  async logout(): Promise<void> {
    Logger.info('📡 AuthRemoteDataSource.logout');
    await this.httpClient.post<void>(API_ENDPOINTS.AUTH.LOGOUT, {});
  }

  async refreshToken(refreshToken: string): Promise<AuthResponseDTO> {
    Logger.info('📡 AuthRemoteDataSource.refreshToken');
    return await this.httpClient.post<AuthResponseDTO>(API_ENDPOINTS.AUTH.REFRESH, { refreshToken });
  }

  async verifyOtp(email: string, otp: string): Promise<OtpResponseDTO> {
    Logger.info('📡 AuthRemoteDataSource.verifyOtp:', email);
    return await this.httpClient.post<OtpResponseDTO>(API_ENDPOINTS.AUTH.VERIFY_OTP, {
      UserEmail: email,
      otp
    });
  }

  async resendOtp(email: string): Promise<OtpResponseDTO> {
    Logger.info('📡 AuthRemoteDataSource.resendOtp:', email);
    return await this.httpClient.post<OtpResponseDTO>(API_ENDPOINTS.AUTH.REQUEST_OTP, { 
      UserEmail: email 
    });
  }

  async changePassword(oldPassword: string, newPassword: string): Promise<ChangePasswordResponseDTO> {
    Logger.info('📡 AuthRemoteDataSource.changePassword');
    return await this.httpClient.post<ChangePasswordResponseDTO>('/master/users/change-password', {
      oldPassword,
      newPassword
    });
  }

  async requestResetPassword(email: string): Promise<void> {
    Logger.info('📡 AuthRemoteDataSource.requestResetPassword:', email);
    await this.httpClient.post(API_ENDPOINTS.AUTH.REQUEST_RESET_PASSWORD, { 
      UserEmail: email 
    });
  }

  async verifyResetOtp(email: string, otp: string): Promise<void> {
    Logger.info('📡 AuthRemoteDataSource.verifyResetOtp:', email);
    await this.httpClient.post(API_ENDPOINTS.AUTH.VERIFY_RESET_OTP, { 
      UserEmail: email,
      otp 
    });
  }

  async resetPassword(email: string, newPassword: string): Promise<void> {
    Logger.info('📡 AuthRemoteDataSource.resetPassword:', email);
    await this.httpClient.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, { 
      UserEmail: email,
      newPassword 
    });
  }
}