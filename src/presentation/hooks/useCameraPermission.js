import {useCallback} from "react";
import {
  openAppSettings,
  requestCameraPermission,
} from "../../infrastructure/permissions/permissions";

// Cek izin kamera.
export function useCameraPermission(show) {
  return useCallback(
    async reason => {
      const status = await requestCameraPermission();
      if (status === "granted") {
        return true;
      }

      // Ditolak permanen, arahkan ke Settings.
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
}
