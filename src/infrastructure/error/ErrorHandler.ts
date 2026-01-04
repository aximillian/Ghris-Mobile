import { AppError } from './AppError';
import { Logger } from '../logger/Logger';
import Toast from 'react-native-toast-message';

export class ErrorHandler {
  static handle(error: Error | AppError, showToast: boolean = true): void {
    Logger.error('ErrorHandler:', error);

    if (error instanceof AppError) {
      this.handleAppError(error, showToast);
    } else {
      this.handleUnknownError(error, showToast);
    }
  }

  private static handleAppError(error: AppError, showToast: boolean): void {
    const { message, statusCode, code } = error;

    Logger.error('AppError:', {
      message,
      statusCode,
      code,
    });

    if (showToast) {
      this.showErrorToast(message, code);
    }

    // Handle specific error codes
    switch (code) {
      case 'SESSION_EXPIRED':
      case 'UNAUTHORIZED':
        // Navigate to login
        // This will be handled by navigation logic
        break;
      
      case 'NETWORK_ERROR':
        // Show network error dialog
        break;
      
      default:
        break;
    }
  }

  private static handleUnknownError(error: Error, showToast: boolean): void {
    Logger.error('Unknown Error:', error);

    if (showToast) {
      this.showErrorToast('Terjadi kesalahan. Silakan coba lagi.', 'UNKNOWN_ERROR');
    }
  }

  private static showErrorToast(message: string, code: string): void {
    Toast.show({
      type: 'error',
      text1: 'Error',
      text2: message,
      visibilityTime: 4000,
      position: 'top',
    });
  }

  static handlePromise<T>(promise: Promise<T>): Promise<[T | null, Error | null]> {
    return promise
      .then((data) => [data, null] as [T, null])
      .catch((error) => {
        this.handle(error, false);
        return [null, error] as [null, Error];
      });
  }
}