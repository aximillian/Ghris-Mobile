import {API_CONFIG} from "../constants/ApiConstants";

// Bentuk path yang diterima.
export function buildFileUrl(path) {
  if (!path) {
    return null;
  }

  const normalized = String(path).replace(/\\/g, "/");
  const baseUrl = API_CONFIG.baseUrl.replace(/\/$/, "");

  if (normalized.startsWith("http")) {
    return normalized;
  }
  if (normalized.startsWith("/")) {
    return `${baseUrl}${normalized}`;
  }

  // Ubah path disk jadi alamat Service.
  const publicIndex = normalized.indexOf("public/");
  if (publicIndex !== -1) {
    return `${baseUrl}/${normalized.substring(publicIndex)}`;
  }

  return null;
}
