import {Logger} from '../../logger/Logger';
import {AppError} from '../../error/AppError';

export const errorInterceptor = error => {
  Logger.error('❌ HTTP Error:', {
    status: error.response?.status,
    url: error.config?.url,
    message: error.message,
    data: error.response?.data,
  });

  if (error.response) {
    const message = error.response.data?.message || 'Server error';
    throw new AppError(message, error.response.status);
  } else if (error.request) {
    throw new AppError('Network error - unable to connect to server', 0);
  } else {
    throw new AppError(error.message || 'An error occurred', 0);
  }
};
