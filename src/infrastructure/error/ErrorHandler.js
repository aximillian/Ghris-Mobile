import {AppError} from "./AppError";
import {Logger} from "../logger/Logger";
import Toast from "react-native-toast-message";

export class ErrorHandler {
  static handle(error, showToast = true) {
    Logger.error("ErrorHandler:", error);

    if (error instanceof AppError) {
      this.handleAppError(error, showToast);
    } else {
      this.handleUnknownError(error, showToast);
    }
  }

  static handleAppError(error, showToast) {
    const {message, statusCode, code} = error;

    Logger.error("AppError:", {
      message,
      statusCode,
      code,
    });

    if (showToast) {
      this.showErrorToast(message, code);
    }

    // Handle specific error codes
    switch (code) {
      case "SESSION_EXPIRED":
      case "UNAUTHORIZED":
        // Navigate to login
        // This will be handled by navigation logic
        break;
      case "NETWORK_ERROR":
        // Show network error dialog
        break;
      default:
        break;
    }
  }

  static handleUnknownError(error, showToast) {
    Logger.error("Unknown Error:", error);

    if (showToast) {
      this.showErrorToast(
        "An error occurred. Please try again.",
        "UNKNOWN_ERROR",
      );
    }
  }

  static showErrorToast(message, code) {
    Toast.show({
      type: "error",
      text1: "Error",
      text2: message,
      visibilityTime: 4000,
      position: "top",
    });
  }

  static handlePromise(promise) {
    return promise
      .then(data => [data, null])
      .catch(error => {
        this.handle(error, false);
        return [null, error];
      });
  }
}
