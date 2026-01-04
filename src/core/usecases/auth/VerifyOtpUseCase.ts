import { IAuthRepository } from '../../repositories/IAuthRepository';
import { Logger } from '../../../infrastructure/logger/Logger';

export class VerifyOtpUseCase {
  constructor(private authRepository: IAuthRepository) {
    Logger.info('✅ VerifyOtpUseCase initialized');
  }

  async execute(email: string, otp: string): Promise<boolean> {
    Logger.info('🔢 VerifyOtpUseCase.execute:', email);
    
    if (!email || !otp) {
      throw new Error('Email dan OTP harus diisi');
    }

    if (otp.length !== 6) {
      throw new Error('OTP harus 6 digit');
    }

    const isValid = await this.authRepository.verifyOtp(email, otp);
    
    if (!isValid) {
      throw new Error('OTP tidak valid atau sudah kadaluarsa');
    }

    return isValid;
  }
}
