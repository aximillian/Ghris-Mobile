import {Logger} from "../../../infrastructure/logger/Logger";

export class ResendOtpUseCase {
  constructor(authRepository) {
    this.authRepository = authRepository;
    Logger.info("📧 ResendOtpUseCase initialized");
  }

  async execute(email) {
    Logger.info("📧 ResendOtpUseCase.execute:", email);
    if (!email) {
      throw new Error("Email is required");
    }

    await this.authRepository.resendOtp(email);
    Logger.info("✅ OTP berhasil dikirim ulang ke:", email);
  }
}
