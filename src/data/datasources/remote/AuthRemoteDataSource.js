import {API_ENDPOINTS} from "../../../shared/constants/ApiConstants";
import {Logger} from "../../../infrastructure/logger/Logger";

export class AuthRemoteDataSource {
  constructor(httpClient) {
    this.httpClient = httpClient;
    Logger.info("📡 AuthRemoteDataSource initialized");
  }

  async login(email, password, rememberMe) {
    Logger.info("📡 AuthRemoteDataSource.login:", email);

    const response = await this.httpClient.post(API_ENDPOINTS.AUTH.LOGIN, {
      UserEmail: email,
      UserPassword: password,
      rememberMe,
    });

    // Backend response: { message: "...", token: "..." }
    return response;
  }

  async register(data) {
    Logger.info("📡 AuthRemoteDataSource.register:", data.UserEmail);
    return await this.httpClient.post(API_ENDPOINTS.AUTH.REGISTER, data);
  }

  async checkEmail(email) {
    Logger.info("📡 AuthRemoteDataSource.checkEmail:", email);
    return await this.httpClient.post(API_ENDPOINTS.AUTH.CHECK_EMAIL, {
      email: email,
    });
  }

  async logout() {
    Logger.info("📡 AuthRemoteDataSource.logout");
    await this.httpClient.post(API_ENDPOINTS.AUTH.LOGOUT, {});
  }

  async verifyOtp(email, otp) {
    Logger.info("📡 AuthRemoteDataSource.verifyOtp:", email);
    return await this.httpClient.post(API_ENDPOINTS.AUTH.VERIFY_OTP, {
      UserEmail: email,
      otp,
    });
  }

  async resendOtp(email) {
    Logger.info("📡 AuthRemoteDataSource.resendOtp:", email);
    return await this.httpClient.post(API_ENDPOINTS.AUTH.REQUEST_OTP, {
      UserEmail: email,
    });
  }

  async changePassword(oldPassword, newPassword) {
    Logger.info("📡 AuthRemoteDataSource.changePassword");
    return await this.httpClient.post("/master/users/change-password", {
      oldPassword,
      newPassword,
    });
  }

  async requestResetPassword(email) {
    Logger.info("📡 AuthRemoteDataSource.requestResetPassword:", email);
    await this.httpClient.post(API_ENDPOINTS.AUTH.REQUEST_RESET_PASSWORD, {
      UserEmail: email,
    });
  }

  async verifyResetOtp(email, otp) {
    Logger.info("📡 AuthRemoteDataSource.verifyResetOtp:", email);
    await this.httpClient.post(API_ENDPOINTS.AUTH.VERIFY_RESET_OTP, {
      UserEmail: email,
      otp,
    });
  }

  async resetPassword(email, newPassword) {
    Logger.info("📡 AuthRemoteDataSource.resetPassword:", email);
    await this.httpClient.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, {
      UserEmail: email,
      newPassword,
    });
  }

  async getProfile() {
    Logger.info("📡 AuthRemoteDataSource.getProfile");
    return await this.httpClient.post(API_ENDPOINTS.USER.PROFILE, {});
  }

  async updateSignature(signatureBase64) {
    Logger.info("📡 AuthRemoteDataSource.updateSignature");
    return await this.httpClient.post(API_ENDPOINTS.USER.SIGNATURE, {
      UserSignBase64: signatureBase64,
    });
  }

  async updateUser(data, hasFile = false) {
    Logger.info(
      "📡 AuthRemoteDataSource.updateUser:",
      data.UserId || data.get?.("UserId"),
    );

    const headers = hasFile
      ? {
          "Content-Type": "multipart/form-data",
        }
      : undefined;

    return await this.httpClient.post(
      API_ENDPOINTS.USER.UPDATE,
      data,
      headers ? {headers} : undefined,
    );
  }
}
