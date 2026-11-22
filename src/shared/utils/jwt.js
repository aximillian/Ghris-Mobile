import {decode as base64Decode} from "base-64";

// Ambil isi token.
function decodeJWT(token) {
  if (!token || typeof token !== "string") {
    return null;
  }

  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      throw new Error("Invalid JWT format");
    }

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    // Tambah "=" di akhir supaya panjangnya kelipatan 4.
    let padded = base64;
    const leftover = base64.length % 4;
    if (leftover > 0) {
      padded = base64 + "=".repeat(4 - leftover);
    }

    return JSON.parse(base64Decode(padded));
  } catch (err) {
    return null;
  }
}

// Cek token sudah atau hampir habis.
export function isTokenExpired(token, bufferSeconds = 0) {
  const payload = decodeJWT(token);
  if (!payload || !payload.exp) {
    return true;
  }

  const now = Math.floor(Date.now() / 1000);
  return payload.exp - now <= bufferSeconds;
}
