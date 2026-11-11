import {AppError} from "../../../infrastructure/error/AppError";
import {Logger} from "../../../infrastructure/logger/Logger";

export class LoginUseCase {
  constructor(authRepository) {
    this.authRepository = authRepository;
  }

  async execute(email, password, rememberMe = false) {
    try {
      Logger.info("🔐 LoginUseCase.execute:", email);

      if (!email || !password) {
        throw new AppError("Email and password are required", 400);
      }

      const credentials = {email, password, rememberMe};
      const auth = await this.authRepository.login(credentials);

      if (!auth.token) {
        throw new AppError("Token not found in response", 500);
      }

      return auth;
    } catch (error) {
      Logger.error("❌ LoginUseCase error:", error);

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(
        error?.message || "An error occurred during login",
        error?.statusCode || 500,
      );
    }
  }
}
