// Draf satu jenis pengajuan di layar daftar: muat, kirim ulang, buang, dan cegah pengajuan baru selama draf ada.
import {useState, useCallback} from "react";
import {
  readDraft,
  deleteDraft,
  isOfflineError,
} from "../../shared/utils/drafts";

// type: "attendance", "leave", atau "reimbursement".
// send(draft): mengirim draf lewat fungsi kirim fitur itu, hasilnya pesan dari Service.
// show dan snackbar dari layar pemanggil. onSent dipanggil setelah draf terkirim atau ditolak, untuk memuat ulang daftar.
export const useDraft = ({type, send, show, snackbar, onSent}) => {
  const [draft, setDraft] = useState(null);
  const [sending, setSending] = useState(false);

  const loadDraft = useCallback(async () => {
    setDraft(await readDraft(type));
  }, [type]);

  // Kirim ulang. Masih tidak tersambung: draf tetap. Terkirim atau ditolak Service: draf dihapus.
  async function resend() {
    if (!draft) {
      return;
    }
    setSending(true);
    try {
      const message = await send(draft);
      await deleteDraft(type);
      setDraft(null);
      snackbar.showSuccess(message);
      onSent();
    } catch (error) {
      if (isOfflineError(error)) {
        snackbar.showError(error.message);
      } else {
        await deleteDraft(type);
        setDraft(null);
        show({
          type: "info",
          variant: "error",
          title: "Couldn't send your draft",
          message: `${error.message} The draft has been removed.`,
        });
        onSent();
      }
    }
    setSending(false);
  }

  // Buang draf setelah dikonfirmasi.
  function confirmDiscard() {
    show({
      type: "confirm",
      variant: "warning",
      title: "Discard this draft?",
      message: "It hasn't been sent and will be deleted from this phone.",
      confirmText: "Discard",
      cancelText: "Keep",
      confirmVariant: "destructive",
      onConfirm: async () => {
        await deleteDraft(type);
        setDraft(null);
      },
    });
  }

  // Buka form baru hanya kalau tidak ada draf. Kalau ada, tawarkan kirim ulang dulu.
  function guardNew(openForm) {
    if (!draft) {
      openForm();
      return;
    }
    show({
      type: "confirm",
      variant: "info",
      title: "You have an unsent draft",
      message: "Send it or discard it before starting a new one.",
      confirmText: "Resend",
      cancelText: "Cancel",
      onConfirm: resend,
    });
  }

  return {draft, sending, loadDraft, resend, confirmDiscard, guardNew};
};
