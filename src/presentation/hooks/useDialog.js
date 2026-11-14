import {useState, useCallback} from "react";

const CLOSED = {
  visible: false,
  type: "info",
  variant: undefined,
  title: "",
  message: "",
  confirmText: "OK",
  cancelText: "Cancel",
  confirmVariant: "primary",
  onConfirm: undefined,
  onCancel: undefined,
  actions: undefined,
};

/**
 * useDialog — manages ConfirmModal state
 *
 * Returns:
 *   dialogProps  — spread into <ConfirmModal {...dialogProps} />
 *   show(config) — open modal with given config
 *   close()      — force-close modal
 *
 * Config keys match ConfirmModal props. onConfirm/onCancel callbacks are
 * automatically wrapped to close the modal before calling the user callback.
 */
export const useDialog = () => {
  const [state, setState] = useState(CLOSED);

  const close = useCallback(() => {
    setState(prev => ({...prev, visible: false}));
  }, []);

  const show = useCallback(
    config => {
      const userConfirm = config.onConfirm;
      const userCancel = config.onCancel;

      setState({
        ...CLOSED,
        ...config,
        visible: true,
        onConfirm: () => {
          close();
          userConfirm && userConfirm();
        },
        onCancel: () => {
          close();
          userCancel && userCancel();
        },
      });
    },
    [close],
  );

  // Tampilkan pertanyaan Service (409 errors.confirm). onContinue(true) dipanggil bila user memilih lanjut,
  // lalu layar mengirim ulang body yang sama + Confirmed: true. Hasil true berarti error sudah ditangani di sini.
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

  return {dialogProps: {...state, onClose: close}, show, close, askConfirm};
};
