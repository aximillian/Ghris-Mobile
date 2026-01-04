import { useState, useCallback } from 'react';

export type SnackbarType = 'success' | 'error' | 'info' | 'warning';

interface SnackbarConfig {
  message: string;
  type: SnackbarType;
  duration?: number;
  action?: {
    label: string;
    onPress: () => void;
  };
}

export const useSnackbar = () => {
  const [visible, setVisible] = useState(false);
  const [config, setConfig] = useState<SnackbarConfig>({
    message: '',
    type: 'info',
    duration: 3000,
  });

  const show = useCallback((options: SnackbarConfig) => {
    setConfig(options);
    setVisible(true);
  }, []);

  const showSuccess = useCallback((message: string, duration = 3000) => {
    show({ message, type: 'success', duration });
  }, [show]);

  const showError = useCallback((message: string, duration = 3000) => {
    show({ message, type: 'error', duration });
  }, [show]);

  const showInfo = useCallback((message: string, duration = 3000) => {
    show({ message, type: 'info', duration });
  }, [show]);

  const showWarning = useCallback((message: string, duration = 3000) => {
    show({ message, type: 'warning', duration });
  }, [show]);

  const hide = useCallback(() => {
    setVisible(false);
  }, []);

  return {
    visible,
    message: config.message,
    type: config.type,
    duration: config.duration,
    action: config.action,
    onDismiss: hide,
    show,
    showSuccess,
    showError,
    showInfo,
    showWarning,
    hide,
  };
};
