import {useEffect} from "react";
import {
  checkNotificationPermission,
  requestNotificationPermission,
} from "../../infrastructure/permissions/permissions";
import {registerFcm} from "../../services/fcm";

// "Nanti" berlaku sampai aplikasi dibuka ulang (state modul, bukan storage).
let deferred = false;

// Satu-satunya tempat yang menanyakan izin notifikasi: ±1,2 detik setelah Home tampil,
// dialog penjelasan dulu, baru dialog sistem. Yang sudah diizinkan/ditolak tidak ditanya lagi.
export const useNotificationPrompt = (show, reason) => {
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (deferred) {
        return;
      }
      const status = await checkNotificationPermission();
      if (cancelled || status !== "undetermined") {
        return;
      }
      show({
        type: "confirm",
        variant: "info",
        title: "Nyalakan notifikasi?",
        message: reason,
        confirmText: "Nyalakan",
        cancelText: "Nanti",
        onConfirm: async () => {
          if (await requestNotificationPermission()) {
            registerFcm();
          }
        },
        onCancel: () => {
          deferred = true;
        },
      });
    }, 1200);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [show, reason]);
};
