import {AppError} from "../../infrastructure/error/AppError";
import {Logger} from "../../infrastructure/logger/Logger";
import {decodeJWT as decodeJWTRaw} from "../../shared/utils/jwt";
import {registerFcm, unregisterFcm} from "../../services/fcm";

// Wrapper: fungsi lain di file ini mengharapkan decodeJWT untuk throw saat gagal
// (bukan return null seperti util bersama di shared/utils/jwt.js).
function decodeJWT(token) {
  const payload = decodeJWTRaw(token);
  if (!payload) {
    Logger.error("❌ JWT decode error: invalid token");
    throw new Error("Failed to decode JWT token");
  }
  return payload;
}

/** Extract error message from unknown catch value */
function getErrorMessage(error, fallback) {
  if (error instanceof AppError) return error.message;
  if (error instanceof Error) return error.message;
  return fallback;
}

export class AuthRepository {
  constructor(remoteDataSource, localDataSource, httpClient) {
    this.remoteDataSource = remoteDataSource;
    this.localDataSource = localDataSource;
    this.httpClient = httpClient;
  }

  async login(credentials) {
    try {
      const {email, password, rememberMe = false} = credentials;
      Logger.info("📧 AuthRepository.login:", {email, rememberMe});

      const response = await this.remoteDataSource.login(
        email,
        password,
        rememberMe,
      );

      // Cek apakah ada token di response
      if (!response.token) {
        throw new AppError("Token not found in response", 500);
      }

      // Decode JWT token untuk mendapatkan user data
      let decodedToken;
      try {
        decodedToken = decodeJWT(response.token);
        Logger.info("🔓 JWT Token decoded:", decodedToken);
      } catch (decodeError) {
        Logger.error("❌ Failed to decode JWT:", decodeError);
        throw new AppError("Invalid token", 500);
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
        // Akun buatan HR belum punya tanda tangan → layar Complete Your Account.
        needsSignature: !!response.user?.NeedsSignature,
      };

      // Simpan user data ke AsyncStorage
      await this.localDataSource.saveUser(user);

      Logger.info("✅ User data from JWT:", user);

      // Set token ke HttpClient untuk request berikutnya
      this.httpClient.setAuthToken(response.token);

      Logger.info("✅ Token saved and set to HttpClient");

      // Daftarkan FCM token ke backend setelah login. Fire-and-forget (tidak
      // di-await) agar tidak menunda UI; registerFcm sudah aman dari throw.
      registerFcm();

      // Return Auth entity
      return {
        token: response.token,
        user,
      };
    } catch (error) {
      Logger.error("❌ AuthRepository.login error:", error);

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(getErrorMessage(error, "Failed to login"), 500);
    }
  }

  async register(data) {
    try {
      Logger.info("📝 AuthRepository.register:", {
        name: data.name,
        email: data.email,
        roleId: data.roleId,
        roleName: data.roleName,
      });

      const requestData = {
        UserEmail: data.email,
        UserPassword: data.password,
        UserName: data.name,
        UserPhoneNo: data.phone,
        RoleName: data.roleName || "Tenaga Kerja",
        UserGender: typeof data.gender === "boolean" ? data.gender : true,
        UserAddress: data.address || "",
      };
      if (data.signature) {
        requestData.UserSignBase64 = data.signature;
      }

      await this.remoteDataSource.register(requestData);

      // Return empty auth response since registration requires OTP verification
      return {
        user: {
          id: "",
          name: data.name,
          email: data.email,
          roleId: data.roleId,
          roleName: "",
        },
        token: {
          accessToken: "",
          expiresIn: 0,
        },
      };
    } catch (error) {
      Logger.error("❌ AuthRepository.register error:", error);

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(getErrorMessage(error, "Failed to register"), 500);
    }
  }

  async checkEmail(email) {
    try {
      Logger.info("📧 AuthRepository.checkEmail:", email);
      const response = await this.remoteDataSource.checkEmail(email);
      return response.available;
    } catch (error) {
      Logger.error("❌ AuthRepository.checkEmail error:", error);

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(
        getErrorMessage(error, "Failed to check email availability"),
        500,
      );
    }
  }

  async logout() {
    try {
      Logger.info("🚪 AuthRepository.logout");

      // Beritahu backend untuk hapus FCM token. Harus dilakukan SEBELUM token
      // lokal dihapus karena endpoint /clear-token butuh header Authorization.
      await unregisterFcm();

      // Catat logout di log aktivitas (§2.6) — juga butuh token. Gagal (mis.
      // offline) tidak menghalangi logout lokal.
      try {
        await this.remoteDataSource.logout();
      } catch (logoutError) {
        Logger.warn("⚠️ Logout tidak tercatat di server:", logoutError);
      }

      // Hapus token dari AsyncStorage
      await this.localDataSource.clearAll();

      // Hapus token dari HttpClient
      this.httpClient.removeAuthToken();

      Logger.info("✅ Logout successful");
    } catch (error) {
      // Log error tapi tetap anggap logout berhasil
      // karena yang penting adalah user session dihapus
      Logger.error("⚠️ AuthRepository.logout warning:", error);

      // Pastikan token tetap dihapus meskipun ada error
      try {
        this.httpClient.removeAuthToken();
      } catch (_e) {
        // Ignore
      }
      // Jangan throw error, logout tetap dianggap berhasil
      Logger.info("✅ Logout completed with warnings");
    }
  }

  async verifyOtp(email, otp) {
    try {
      Logger.info("🔐 AuthRepository.verifyOtp:", email);

      const response = await this.remoteDataSource.verifyOtp(email, otp);

      // Simpan token jika ada dan decode
      let user = {
        id: "",
        name: "",
        email: email,
        roleId: "",
        roleName: "",
      };

      if (response.token) {
        // Decode JWT token
        try {
          const decodedToken = decodeJWT(response.token);
          Logger.info("🔓 JWT Token decoded:", decodedToken);

          user = {
            id: decodedToken.UserId,
            name: decodedToken.UserName,
            email: email,
            roleId: decodedToken.RoleId,
            roleName: decodedToken.RoleName,
          };

          Logger.info("✅ User data from JWT:", user);
        } catch (decodeError) {
          Logger.error("❌ Failed to decode JWT:", decodeError);
        }

        await this.localDataSource.saveToken(response.token);
        await this.localDataSource.saveUser(user);
        this.httpClient.setAuthToken(response.token);

        // Auto-login via OTP juga mendaftarkan FCM token (fire-and-forget).
        registerFcm();
      }

      return {
        token: response.token || "",
        user,
      };
    } catch (error) {
      Logger.error("❌ AuthRepository.verifyOtp error:", error);

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(getErrorMessage(error, "Failed to verify OTP"), 500);
    }
  }

  async resendOtp(email) {
    try {
      Logger.info("📧 AuthRepository.resendOtp:", email);
      await this.remoteDataSource.resendOtp(email);
    } catch (error) {
      Logger.error("❌ AuthRepository.resendOtp error:", error);

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(getErrorMessage(error, "Failed to resend OTP"), 500);
    }
  }

  async getCurrentUser() {
    try {
      Logger.info("👤 AuthRepository.getCurrentUser");

      // Cek apakah ada token
      const token = await this.localDataSource.getToken();
      if (!token) {
        Logger.warn("⚠️ No token found");
        return null;
      }

      // Ambil user data dari storage
      const user = await this.localDataSource.getUser();

      if (!user) {
        Logger.warn("⚠️ No user data found");
        return null;
      }

      Logger.info("✅ Current user loaded:", user.name);
      return user;
    } catch (error) {
      Logger.error("❌ Error getting current user:", error);
      return null;
    }
  }

  async getMyProfile() {
    try {
      Logger.info("👤 AuthRepository.getMyProfile");

      const response = await this.remoteDataSource.getProfile();
      const data = response.data || response;

      const user = {
        id: data.UserId,
        name: data.UserName,
        email: data.UserEmail,
        phone: data.UserPhoneNo || "",
        address: data.UserAddress || "",
        gender: data.UserGender,
        profilePhoto: data.UserProfilePath || null,
        roleName: data.role?.RoleName || "",
        jobTitle: data.jobTitle?.JobTitleName || null,
        client: data.client
          ? {name: data.client.ClientName, location: data.client.ClientLocation}
          : null,
        skills: (data.skills || []).map(skill => skill.SkillName),
        // Path gambar tanda tangan, hanya untuk pratinjau.
        signaturePath: data.UserSignPath || null,
        needsSignature: !data.UserSignPath,
      };

      // Cache ke AsyncStorage supaya layar lain (Settings, EditProfile) bisa
      // langsung render dari cache sebelum fetch berikutnya.
      await this.localDataSource.saveUser(user);

      Logger.info("✅ Profile loaded and cached:", user.name);
      return user;
    } catch (error) {
      Logger.error("❌ AuthRepository.getMyProfile error:", error);

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(getErrorMessage(error, "Failed to load profile"), 500);
    }
  }

  async getStoredToken() {
    try {
      return await this.localDataSource.getToken();
    } catch (error) {
      Logger.error("❌ Error getting stored token:", error);
      return null;
    }
  }

  async getStoredUser() {
    try {
      return await this.localDataSource.getUser();
    } catch (error) {
      Logger.error("❌ Error getting stored user:", error);
      return null;
    }
  }

  async requestResetPassword(email) {
    try {
      Logger.info("🔑 AuthRepository.requestResetPassword:", email);
      await this.remoteDataSource.requestResetPassword(email);
      Logger.info("✅ Reset password OTP sent");
    } catch (error) {
      Logger.error("❌ AuthRepository.requestResetPassword error:", error);

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(
        getErrorMessage(error, "Failed to request password reset"),
        500,
      );
    }
  }

  async verifyResetOtp(email, otp) {
    try {
      Logger.info("🔑 AuthRepository.verifyResetOtp:", email);
      await this.remoteDataSource.verifyResetOtp(email, otp);
      Logger.info("✅ OTP verified successfully");
    } catch (error) {
      Logger.error("❌ AuthRepository.verifyResetOtp error:", error);

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(getErrorMessage(error, "Failed to verify OTP"), 500);
    }
  }

  async resetPassword(email, newPassword) {
    try {
      Logger.info("🔑 AuthRepository.resetPassword:", email);
      await this.remoteDataSource.resetPassword(email, newPassword);
      Logger.info("✅ Password reset successfully");
    } catch (error) {
      Logger.error("❌ AuthRepository.resetPassword error:", error);

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(
        getErrorMessage(error, "Failed to reset password"),
        500,
      );
    }
  }

  // Simpan/ganti tanda tangan sendiri, lalu tandai akun lengkap di cache supaya
  // penjaga Complete Your Account (MainNavigator) tidak muncul lagi.
  async updateMySignature(signatureBase64) {
    try {
      Logger.info("✍️ AuthRepository.updateMySignature");
      await this.remoteDataSource.updateSignature(signatureBase64);

      const user = await this.localDataSource.getUser();
      if (user) {
        await this.localDataSource.saveUser({...user, needsSignature: false});
      }
      Logger.info("✅ Signature saved");
    } catch (error) {
      Logger.error("❌ AuthRepository.updateMySignature error:", error);

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(
        getErrorMessage(error, "Failed to save signature"),
        500,
      );
    }
  }

  async changePassword(oldPassword, newPassword) {
    try {
      Logger.info("🔑 AuthRepository.changePassword");
      const response = await this.remoteDataSource.changePassword(
        oldPassword,
        newPassword,
      );
      Logger.info("✅ Password changed successfully:", response.message);
    } catch (error) {
      Logger.error("❌ AuthRepository.changePassword error:", error);

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(
        getErrorMessage(error, "Failed to change password"),
        500,
      );
    }
  }

  async updateUser(data) {
    try {
      Logger.info("👤 AuthRepository.updateUser:", data.userId);

      // Create FormData if there's a profile photo
      let requestData;

      if (data.profilePhoto) {
        const formData = new FormData();
        formData.append("UserId", data.userId);
        formData.append("UserName", data.name);

        // Only append optional fields if they have values
        if (data.phoneNo) {
          formData.append("UserPhoneNo", data.phoneNo);
        }
        if (data.address) {
          formData.append("UserAddress", data.address);
        }

        // Backend expects 'UserProfile' not 'profilePhoto'
        formData.append("UserProfile", data.profilePhoto);
        requestData = formData;
      } else {
        // Build request object with only provided fields
        const obj = {
          UserId: data.userId,
          UserName: data.name,
        };

        if (data.phoneNo) {
          obj.UserPhoneNo = data.phoneNo;
        }
        if (data.address) {
          obj.UserAddress = data.address;
        }
        requestData = obj;
      }

      const response = await this.remoteDataSource.updateUser(
        requestData,
        !!data.profilePhoto,
      );

      if (response.success) {
        // Update local user data
        const currentUser = await this.getCurrentUser();
        if (currentUser) {
          const updatedUser = {
            ...currentUser,
            name: data.name,
          };

          // Update optional fields only if provided
          if (data.phoneNo) {
            updatedUser.phone = data.phoneNo;
          }

          // Update profile photo from response
          if (response.data?.UserProfilePhoto) {
            updatedUser.profilePhoto = response.data.UserProfilePhoto;
          }

          await this.localDataSource.saveUser(updatedUser);
          Logger.info("✅ User updated successfully", {
            profilePhoto: updatedUser.profilePhoto,
          });
        }
      }
    } catch (error) {
      Logger.error("❌ AuthRepository.updateUser error:", error);

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(getErrorMessage(error, "Failed to update user"), 500);
    }
  }
}
