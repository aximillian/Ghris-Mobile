import axios from "axios";
import {API_CONFIG} from "../constants/ApiConstants";
import {Logger} from "../../infrastructure/logger/Logger";

// Selisih jam Service dan HP.
let offsetMs = null;

export const ServerClock = {
  // Ambil jam Service.
  async sync() {
    try {
      const startedAt = Date.now();
      const baseUrl = API_CONFIG.baseUrl.replace(/\/+$/, "");
      const response = await axios.get(`${baseUrl}/`, {
        headers: {Accept: "application/json"},
        timeout: 5000,
      });
      const endedAt = Date.now();
      let serverTimestamp;
      if (response.data) {
        serverTimestamp = response.data.timestamp;
      }
      const serverMs = Date.parse(serverTimestamp);
      if (Number.isNaN(serverMs)) {
        throw new Error("Server response has no timestamp");
      }
      // Hitung lama jaringan.
      offsetMs = serverMs - (startedAt + endedAt) / 2;
      Logger.info("🕒 ServerClock synced, offset (ms):", Math.round(offsetMs));
      return true;
    } catch (err) {
      Logger.warn("⚠️ ServerClock sync failed:", err.message);
      return false;
    }
  },

  // Cek jam Service sudah pernah berhasil diambil.
  isSynced() {
    return offsetMs !== null;
  },

  // Waktu sekarang menurut Service.
  now() {
    let offset = 0;
    if (offsetMs !== null) {
      offset = offsetMs;
    }
    return new Date(Date.now() + offset);
  },
};
