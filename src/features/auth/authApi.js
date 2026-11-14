// Panggilan API fitur auth: login, logout, daftar akun dengan kode email, dan lupa password.
import {httpClient} from "../../infrastructure/http/HttpClient";
import {SecureStorage} from "../../infrastructure/storage/SecureStorage";
import {Logger} from "../../infrastructure/logger/Logger";
import {saveCachedUser, clearCachedUser} from "../../shared/utils/userCache";
import {deleteAllDrafts} from "../../shared/utils/drafts";
import {registerFcm, unregisterFcm} from "../../services/fcm";

// Pilihan peran saat daftar. value dikirim ke Service, label tampil di layar.
export const SIGNUP_ROLES = [
  {value: "Tenaga Kerja", label: "Talent"},
  {value: "Lead", label: "Lead"},
];

// ===== Login & logout =====

// Login lalu simpan sesi di HP. Hasilnya profil singkat user yang disimpan.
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
    // Akun tanpa tanda tangan melihat "Complete your profile" (boleh Later).
    needsSignature: Boolean(response.user.NeedsSignature),
  };
  await SecureStorage.setToken(response.token);
  await saveCachedUser(user);
  httpClient.setAuthToken(response.token);

  // Daftarkan HP ini untuk push tanpa menunggu, supaya Home cepat tampil.
  registerFcm();
  return user;
}

// Keluar akun. Push dilepas dan logout dicatat dulu selagi token masih ada, lalu sesi di HP dihapus.
export async function logout() {
  await unregisterFcm();
  try {
    await httpClient.post("/auth/logout", {});
  } catch (error) {
    // Gagal dicatat (misalnya offline) tidak menghalangi keluar dari HP ini.
    Logger.warn("Logout was not recorded:", error);
  }
  await SecureStorage.removeToken();
  // Draf dihapus sebelum profil, karena kunci draf memakai id user.
  await deleteAllDrafts();
  await clearCachedUser();
  httpClient.removeAuthToken();
}

// ===== Daftar akun =====

// Isian form daftar dalam nama kolom Service. Kunci error 422 memakai nama yang sama.
function signupBody(form) {
  return {
    UserName: form.name.trim(),
    UserEmail: form.email.trim().toLowerCase(),
    UserPhoneNo: form.phone,
    UserAddress: form.address.trim(),
    UserGender: form.gender,
    UserPassword: form.password,
    ConfirmPassword: form.confirmPassword,
  };
}

// Cek seluruh isian form di Service lalu kirim kode 6 digit ke email. Hasilnya pesan dari Service.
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

// Buat akun setelah kode benar. Akun menunggu persetujuan HR. Hasilnya pesan dari Service.
export async function createAccount(form) {
  const body = signupBody(form);
  body.RoleName = form.roleName;
  body.UserSignBase64 = form.signature;
  const response = await httpClient.post("/auth/register-mobile", body);
  return response.message;
}

// ===== Lupa password =====

// Kirim kode reset ke email. Hasilnya pesan dari Service.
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

// Simpan password baru. Semua perangkat keluar. Hasilnya pesan dari Service.
export async function resetPassword(email, newPassword, confirmPassword) {
  const response = await httpClient.post("/auth/reset-password", {
    UserEmail: email.trim(),
    newPassword: newPassword,
    confirmPassword: confirmPassword,
  });
  return response.message;
}
