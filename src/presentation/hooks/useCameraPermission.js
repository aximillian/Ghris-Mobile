// Izin kamera untuk semua layar yang mengambil foto. show berasal dari useDialog layar pemanggil.
import {useCallback} from "react";
import {
  openAppSettings,
  requestCameraPermission,
} from "../../infrastructure/permissions/permissions";

// Hasilnya fungsi async (reason) yang menjawab true kalau kamera boleh dipakai.
// reason melengkapi kalimat "GHRIS needs the camera to ...", contoh "take a photo of your work".
export const useCameraPermission = show =>
  useCallback(
    async reason => {
      const status = await requestCameraPermission();
      if (status === "granted") {
        return true;
      }

      // Ditolak permanen: dialog sistem tidak muncul lagi, jadi arahkan ke Settings HP.
      if (status === "blocked") {
        show({
          type: "confirm",
          variant: "warning",
          title: "Camera is turned off",
          message: `GHRIS needs the camera to ${reason}. Turn it on in Settings > Permissions > Camera.`,
          confirmText: "Open Settings",
          cancelText: "Cancel",
          onConfirm: openAppSettings,
        });
      } else {
        show({
          type: "info",
          variant: "warning",
          title: "Camera access needed",
          message: `GHRIS needs the camera to ${reason}. Try again and tap Allow.`,
        });
      }
      return false;
    },
    [show],
  );
