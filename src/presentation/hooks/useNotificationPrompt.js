// Satu-satunya tempat yang menanyakan izin notifikasi: dialog alasan dulu, baru dialog sistem.
import {useEffect} from "react";
import {
  checkNotificationPermission,
  requestNotificationPermission,
} from "../../infrastructure/permissions/permissions";
import {registerFcm} from "../../services/fcm";

// Alasan per peran yang tampil di dialog.
export function notificationReason(roleName) {
  if (roleName === "Lead") {
    return "Get a heads-up when someone in your Team sends something for you to approve.";
  }
  return "Get a heads-up when your work logs, leave, and reimbursements are approved or rejected.";
}

// "Later" berlaku sampai aplikasi dibuka ulang, jadi cukup disimpan di variabel, bukan di HP.
let deferred = false;

// Tampilkan dialog alasan. Turn on membuka dialog sistem, lalu HP didaftarkan kalau diizinkan.
// onDone dipanggil setelah dialog sistem selesai, misalnya untuk memuat ulang status di Settings.
export function promptNotification(show, reason, onDone) {
  show({
    type: "confirm",
    variant: "info",
    title: "Turn on notifications?",
    message: reason,
    confirmText: "Turn on",
    cancelText: "Later",
    onConfirm: async () => {
      const allowed = await requestNotificationPermission();
      if (allowed) {
        registerFcm();
      }
      if (onDone) {
        onDone();
      }
    },
    onCancel: () => {
      deferred = true;
    },
  });
}

// Tanya sekitar 1,2 detik setelah Home tampil. Yang sudah mengizinkan atau menolak tidak ditanya lagi.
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
      promptNotification(show, reason);
    }, 1200);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [show, reason]);
};
