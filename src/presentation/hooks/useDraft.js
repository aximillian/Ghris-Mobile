import {useState, useCallback} from "react";
import {
  readDraft,
  deleteDraft,
  isOfflineError,
} from "../../shared/utils/drafts";

// Kirim ulang draf satu jenis pengajuan.
export function useDraft(options) {
  const {type, send, show, snackbar, onSent} = options;
  const [draft, setDraft] = useState(null);
  const [sending, setSending] = useState(false);

  // Muat draf yang tersimpan di HP.
  const loadDraft = useCallback(async () => {
    setDraft(await readDraft(type));
  }, [type]);

  // Kirim ulang draf.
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
    async function discard() {
      await deleteDraft(type);
      setDraft(null);
    }
    show({
      type: "confirm",
      variant: "warning",
      title: "Discard this draft?",
      message: "It hasn't been sent and will be deleted from this phone.",
      confirmText: "Discard",
      cancelText: "Keep",
      confirmVariant: "destructive",
      onConfirm: discard,
    });
  }

  // Buka form baru kalau tidak ada draf.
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

  return {
    draft: draft,
    sending: sending,
    loadDraft: loadDraft,
    resend: resend,
    confirmDiscard: confirmDiscard,
    guardNew: guardNew,
  };
}
