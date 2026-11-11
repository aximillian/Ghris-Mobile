import {decode as base64Decode} from "base-64";

// Decode payload JWT (React Native tidak punya atob bawaan, pakai lib base-64).
export function decodeJWT(token) {
  if (!token || typeof token !== "string") return null;

  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      throw new Error("Invalid JWT format");
    }

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const pad = base64.length % 4;
    const padded = pad ? base64 + "=".repeat(4 - pad) : base64;

    return JSON.parse(base64Decode(padded));
  } catch (error) {
    return null;
  }
}

// Cek apakah JWT sudah/akan segera expired berdasarkan klaim `exp` lokal saja
// (tanpa panggil backend) — sama seperti pendekatan CMS (lihat GhrisCms/src/utils/DecodeJwt.js).
export function isTokenExpired(token, bufferSeconds = 0) {
  const payload = decodeJWT(token);
  if (!payload?.exp) return true;

  const now = Math.floor(Date.now() / 1000);
  return payload.exp - now <= bufferSeconds;
}
