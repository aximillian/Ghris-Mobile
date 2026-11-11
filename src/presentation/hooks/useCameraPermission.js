import {useCallback} from "react";
import {
  openAppSettings,
  requestCameraPermission,
} from "../../infrastructure/permissions/permissions";

// Satu pintu izin kamera untuk semua layar; `show` berasal dari useDialog layar pemanggil.
// Mengembalikan fungsi async (reason) => boolean; reason melengkapi kalimat "Kamera dibutuhkan untuk …".
export const useCameraPermission = show =>
  useCallback(
    async reason => {
      const status = await requestCameraPermission();
      if (status === "granted") {
        return true;
      }

      // Diblokir permanen: dialog sistem tidak akan muncul lagi, arahkan ke Pengaturan.
      if (status === "blocked") {
        show({
          type: "confirm",
          variant: "warning",
          title: "Izin kamera diblokir",
          message: `Kamera dibutuhkan untuk ${reason}. Aktifkan lewat Pengaturan > Izin > Kamera.`,
          confirmText: "Buka Pengaturan",
          cancelText: "Batal",
          onConfirm: openAppSettings,
        });
      } else {
        show({
          type: "info",
          variant: "warning",
          title: "Izin kamera dibutuhkan",
          message: `Kamera dibutuhkan untuk ${reason}. Coba lagi lalu pilih Izinkan.`,
        });
      }
      return false;
    },
    [show],
  );
