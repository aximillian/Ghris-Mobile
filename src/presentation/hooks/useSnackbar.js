import {useState, useCallback} from "react";

// Props Snackbar dan fungsinya.
export function useSnackbar() {
  const [visible, setVisible] = useState(false);
  const [config, setConfig] = useState({
    message: "",
    type: "info",
    duration: 3000,
  });

  // Tampilkan pesan.
  const show = useCallback(options => {
    setConfig(options);
    setVisible(true);
  }, []);

  // Tampilkan pesan berhasil.
  const showSuccess = useCallback(
    (message, duration = 3000) => {
      show({message: message, type: "success", duration: duration});
    },
    [show],
  );

  // Tampilkan pesan gagal.
  const showError = useCallback(
    (message, duration = 3000) => {
      show({message: message, type: "error", duration: duration});
    },
    [show],
  );

  // Tampilkan pesan info.
  const showInfo = useCallback(
    (message, duration = 3000) => {
      show({message: message, type: "info", duration: duration});
    },
    [show],
  );

  // Tampilkan pesan peringatan.
  const showWarning = useCallback(
    (message, duration = 3000) => {
      show({message: message, type: "warning", duration: duration});
    },
    [show],
  );

  // Sembunyikan pesan.
  const hide = useCallback(() => {
    setVisible(false);
  }, []);

  return {
    visible: visible,
    message: config.message,
    type: config.type,
    duration: config.duration,
    action: config.action,
    onDismiss: hide,
    show: show,
    showSuccess: showSuccess,
    showError: showError,
    showInfo: showInfo,
    showWarning: showWarning,
    hide: hide,
  };
}
