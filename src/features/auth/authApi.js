import {httpClient} from "../../infrastructure/http/HttpClient";
import {SecureStorage} from "../../infrastructure/storage/SecureStorage";
import {Logger} from "../../infrastructure/logger/Logger";
import {saveCachedUser, clearCachedUser} from "../../shared/utils/userCache";
import {deleteAllDrafts} from "../../shared/utils/drafts";
import {registerFcm, unregisterFcm} from "../../services/fcm";

// Ambil pilihan role untuk form daftar.
export async function getSignupRoles() {
  const response = await httpClient.post("/auth/roles-mobile", {});
  const roles = [];
  for (const role of response.data.roles) {
    if (role.RoleName === "Management" || role.RoleName === "HR") {
      continue;
    }
    let label = role.RoleName;
    if (role.RoleName === "Tenaga Kerja") {
      label = "Talent";
    }
    roles.push({value: role.RoleName, label: label});
  }
  return roles;
}

// Login lalu simpan sesi.
export async function login(email, password) {
  const response = await httpClient.post("/auth/login-mobile", {
    UserEmail: email.trim(),
    UserPassword: password,
  });

  const user = {
    id: response.user.UserId,
    name: response.user.UserName,
    email: response.user.UserEmail,
    roleId: response.user.RoleId,
    roleName: response.user.RoleName,
    profilePhoto: response.user.UserProfilePath,
    // Tandai akun tanpa tanda tangan.
    needsSignature: Boolean(response.user.NeedsSignature),
  };
  await SecureStorage.setToken(response.token);
  await saveCachedUser(user);
  httpClient.setAuthToken(response.token);

  // Daftarkan push tanpa menunggu.
  registerFcm();
  return user;
}

// Keluar akun.
export async function logout() {
  await unregisterFcm();
  try {
    await httpClient.post("/auth/logout", {});
  } catch (error) {
    // Gagal dicatat tetap keluar.
    Logger.warn("Logout was not recorded:", error);
  }
  await SecureStorage.removeToken();
  // Hapus draf sebelum profil.
  await deleteAllDrafts();
  await clearCachedUser();
  httpClient.removeAuthToken();
}

// Akhiri sesi di HP ini setelah password diganti.
export function endSessionAfterPasswordChange(message) {
  return httpClient.endSession(message);
}

// Isian form daftar untuk Service.
function signupBody(form) {
  return {
    UserName: form.name.trim(),
    UserEmail: form.email.trim().toLowerCase(),
    UserPhoneNo: form.phone,
    UserAddress: form.address.trim(),
    UserGender: form.gender,
    RoleName: form.roleName,
    SignupPlatform: "mobile",
    UserSignBase64: form.signature,
    UserPassword: form.password,
    ConfirmPassword: form.confirmPassword,
  };
}

// Cek isian lalu kirim kode ke email.
export async function sendSignupCode(form) {
  const response = await httpClient.post("/auth/request-otp", signupBody(form));
  return response.message;
}

// Kirim ulang kode daftar ke email.
export async function resendSignupCode(email) {
  const response = await httpClient.post("/auth/request-otp", {
    UserEmail: email,
  });
  return response.message;
}

// Cek kode daftar dari email.
export async function verifySignupCode(email, code) {
  await httpClient.post("/auth/verify-otp", {UserEmail: email, otp: code});
}

// Buat akun setelah kode benar.
export async function createAccount(form) {
  const body = signupBody(form);
  const response = await httpClient.post("/auth/register-mobile", body);
  return response.message;
}

// Kirim kode reset password ke email.
export async function requestPasswordCode(email) {
  const response = await httpClient.post("/auth/request-reset-password", {
    UserEmail: email.trim(),
  });
  return response.message;
}

// Cek kode reset dari email.
export async function verifyPasswordCode(email, code) {
  await httpClient.post("/auth/verify-reset-otp", {
    UserEmail: email.trim(),
    otp: code,
  });
}

// Simpan password baru.
export async function resetPassword(email, newPassword, confirmPassword) {
  const response = await httpClient.post("/auth/reset-password", {
    UserEmail: email.trim(),
    newPassword: newPassword,
    confirmPassword: confirmPassword,
  });
  return response.message;
}
