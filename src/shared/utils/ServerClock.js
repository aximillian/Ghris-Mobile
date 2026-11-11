import axios from "axios";
import {API_CONFIG} from "../constants/ApiConstants";
import {Logger} from "../../infrastructure/logger/Logger";

// Jam HP bisa dimundurkan/dimajukan pengguna, jadi waktu yang dicetak di foto
// memakai jam HP yang dikoreksi dengan selisih terhadap waktu server.
// Sumber waktu: endpoint root `GET /` (publik, tanpa auth, tanpa rate limit)
// yang mengembalikan `timestamp` ISO dari server.
let offsetMs = null;

export const ServerClock = {
  // Ambil waktu server & hitung selisihnya. Latensi jaringan dikompensasi
  // dengan menganggap server menjawab di titik tengah request.
  async sync() {
    try {
      const startedAt = Date.now();
      const res = await axios.get(
        `${API_CONFIG.baseUrl.replace(/\/+$/, "")}/`,
        {
          headers: {Accept: "application/json"},
          timeout: 5000,
        },
      );
      const endedAt = Date.now();
      const serverMs = Date.parse(res.data?.timestamp);
      if (Number.isNaN(serverMs)) {
        throw new Error("Respons server tidak berisi timestamp");
      }
      offsetMs = serverMs - (startedAt + endedAt) / 2;
      Logger.info("🕒 ServerClock synced, offset (ms):", Math.round(offsetMs));
      return true;
    } catch (error) {
      Logger.warn("⚠️ ServerClock sync failed:", error.message);
      return false;
    }
  },

  isSynced() {
    return offsetMs !== null;
  },

  // Waktu "sekarang" menurut server. Panggil hanya setelah isSynced().
  now() {
    return new Date(Date.now() + (offsetMs ?? 0));
  },
};
