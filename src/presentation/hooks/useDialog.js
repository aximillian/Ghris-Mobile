import {useState, useCallback} from "react";

// Isi dialog saat tertutup.
const CLOSED = {
  visible: false,
  type: "info",
  variant: undefined,
  title: "",
  message: "",
  confirmText: "Close",
  cancelText: "Cancel",
  confirmVariant: "primary",
  onConfirm: undefined,
  onCancel: undefined,
  actions: undefined,
};

// Dialog bersama untuk layar.
export function useDialog() {
  const [state, setState] = useState(CLOSED);

  // Tutup dialog.
  const close = useCallback(() => {
    setState(previous => ({...previous, visible: false}));
  }, []);

  // Buka dialog.
  const show = useCallback(
    config => {
      const userConfirm = config.onConfirm;
      const userCancel = config.onCancel;

      // Tutup lalu jalankan fungsi konfirmasi dari pemanggil.
      function handleConfirm() {
        close();
        if (userConfirm) {
          userConfirm();
        }
      }

      // Tutup lalu jalankan fungsi batal dari pemanggil.
      function handleCancel() {
        close();
        if (userCancel) {
          userCancel();
        }
      }

      setState({
        ...CLOSED,
        ...config,
        visible: true,
        onConfirm: handleConfirm,
        onCancel: handleCancel,
      });
    },
    [close],
  );

  // Tampilkan pertanyaan Service.
  const askConfirm = useCallback(
    (error, onContinue) => {
      if (!error || !error.confirm) {
        return false;
      }
      let label = "Continue";
      if (error.confirm.label) {
        label = error.confirm.label;
      }
      show({
        type: "confirm",
        variant: "confirm",
        title: error.message,
        confirmText: label,
        cancelText: "Cancel",
        onConfirm: () => {
          onContinue(true);
        },
      });
      return true;
    },
    [show],
  );

  return {
    dialogProps: {...state, onClose: close},
    show: show,
    close: close,
    askConfirm: askConfirm,
  };
}
