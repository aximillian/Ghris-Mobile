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

// Later berlaku sampai app dibuka ulang.
let deferred = false;

// Tampilkan dialog alasan izin.
export function promptNotification(show, reason, onDone) {
  // Tampilkan dialog sistem, lalu daftarkan HP kalau diizinkan.
  async function handleTurnOn() {
    const isAllowed = await requestNotificationPermission();
    if (isAllowed) {
      registerFcm();
    }
    if (onDone) {
      onDone();
    }
  }

  // Jangan tanya lagi sampai app dibuka ulang.
  function handleLater() {
    deferred = true;
  }

  show({
    type: "confirm",
    variant: "info",
    title: "Turn on notifications?",
    message: reason,
    confirmText: "Turn on",
    cancelText: "Later",
    onConfirm: handleTurnOn,
    onCancel: handleLater,
  });
}

// Tanya izin setelah Home tampil.
export function useNotificationPrompt(show, reason) {
  useEffect(() => {
    let cancelled = false;

    // Cek izin dulu, lalu tanya hanya kalau belum pernah ditanya.
    async function askIfNeeded() {
      if (deferred) {
        return;
      }
      const status = await checkNotificationPermission();
      if (cancelled || status !== "undetermined") {
        return;
      }
      promptNotification(show, reason);
    }

    const timer = setTimeout(askIfNeeded, 1200);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [show, reason]);
}
