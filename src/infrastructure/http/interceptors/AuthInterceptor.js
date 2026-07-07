import {SecureStorage} from '../../storage/SecureStorage';
import {Logger} from '../../logger/Logger';

export const authInterceptor = async config => {
  try {
    const token = await SecureStorage.getToken();

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
      Logger.debug('🔐 Auth token attached to request');
    }

    return config;
  } catch (error) {
    Logger.error('❌ Error in auth interceptor:', error);
    return config;
  }
};
