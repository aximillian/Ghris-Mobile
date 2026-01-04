import { IAuthRepository } from '../../repositories/IAuthRepository';
import { Auth } from '../../entities/Auth';
import { AppError } from '../../../infrastructure/error/AppError';
import { Logger } from '../../../infrastructure/logger/Logger';

export class LoginUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(email: string, password: string, rememberMe: boolean = false): Promise<Auth> {
    try {
      Logger.info('🔐 LoginUseCase.execute:', email);
      
      if (!email || !password) {
        throw new AppError('Email dan password wajib diisi', 400);
      }

      const auth = await this.authRepository.login(email, password, rememberMe);
      
      if (!auth.token) {
        throw new AppError('Token tidak ditemukan dalam response', 500);
      }

      return auth;
    } catch (error: any) {
      Logger.error('❌ LoginUseCase error:', error);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError(
        error?.message || 'Terjadi kesalahan saat login',
        error?.statusCode || 500
      );
    }
  }
}