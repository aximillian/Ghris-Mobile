import { IAuthRepository } from '../../repositories/IAuthRepository';
import { Logger } from '../../../infrastructure/logger/Logger';

export class ResendOtpUseCase {
  constructor(private authRepository: IAuthRepository) {
    Logger.info('📧 ResendOtpUseCase initialized');
  }

  async execute(email: string): Promise<void> {
    Logger.info('📧 ResendOtpUseCase.execute:', email);
    
    if (!email) {
      throw new Error('Email harus diisi');
    }

    await this.authRepository.resendOtp(email);
    Logger.info('✅ OTP berhasil dikirim ulang ke:', email);
  }
}
