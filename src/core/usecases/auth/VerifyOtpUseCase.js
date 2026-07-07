import {Logger} from '../../../infrastructure/logger/Logger';

export class VerifyOtpUseCase {
  constructor(authRepository) {
    this.authRepository = authRepository;
    Logger.info('✅ VerifyOtpUseCase initialized');
  }

  async execute(email, otp) {
    Logger.info('🔢 VerifyOtpUseCase.execute:', email);
    if (!email || !otp) {
      throw new Error("Email and OTP are required");
    }

    if (otp.length !== 6) {
      throw new Error("OTP must be 6 digits");
    }

    const isValid = await this.authRepository.verifyOtp(email, otp);
    if (!isValid) {
      throw new Error("OTP is invalid or has expired");
    }

    return isValid;
  }
}
