import { AxiosError } from 'axios';
import { Logger } from '../../logger/Logger';
import { AppError } from '../../error/AppError';

export const errorInterceptor = (error: AxiosError): Promise<never> => {
  Logger.error('❌ HTTP Error:', {
    status: error.response?.status,
    url: error.config?.url,
    message: error.message,
    data: error.response?.data,
  });

  if (error.response) {
    const message = (error.response.data as any)?.message || 'Server error';
    throw new AppError(message, error.response.status);
  } else if (error.request) {
    throw new AppError('Network error - tidak dapat terhubung ke server', 0);
  } else {
    throw new AppError(error.message || 'Terjadi kesalahan', 0);
  }
};