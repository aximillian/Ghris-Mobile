import {API_CONFIG} from '../constants/ApiConstants';

// Backend menyimpan sebagian path file sebagai absolute filesystem path
// (mis. "C:/Data/.../public/document/xxx.pdf") alih-alih relative URL.
// Sama seperti workaround di GhrisCms (buildPublicPdfUrl): ambil substring
// dari "public/" lalu tempel ke base URL API.
export function buildFileUrl(path) {
  if (!path) return null;

  const normalized = String(path).replace(/\\/g, '/');
  const baseUrl = API_CONFIG.baseUrl.replace(/\/$/, '');

  if (normalized.startsWith('http')) return normalized;
  if (normalized.startsWith('/')) return `${baseUrl}${normalized}`;

  const idx = normalized.indexOf('public/');
  if (idx !== -1) {
    return `${baseUrl}/${normalized.substring(idx)}`;
  }

  return null;
}
