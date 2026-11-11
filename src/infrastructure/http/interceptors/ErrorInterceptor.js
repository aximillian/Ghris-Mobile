import {Logger} from "../../logger/Logger";
import {AppError} from "../../error/AppError";

export const errorInterceptor = error => {
  Logger.error("❌ HTTP Error:", {
    status: error.response?.status,
    url: error.config?.url,
    message: error.message,
    data: error.response?.data,
  });

  if (error.response) {
    const message = error.response.data?.message || "Server error";
    throw AppError.fromHttpStatus(message, error.response.status);
  } else if (error.request) {
    throw AppError.network("Network error - unable to connect to server");
  } else {
    throw AppError.network(error.message || "An error occurred");
  }
};
