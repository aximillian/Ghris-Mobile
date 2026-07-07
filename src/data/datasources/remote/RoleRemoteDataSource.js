import {API_ENDPOINTS} from '../../../shared/constants/ApiConstants';
import {Logger} from '../../../infrastructure/logger/Logger';

export class RoleRemoteDataSource {
  constructor(httpClient) {
    this.httpClient = httpClient;
    Logger.info('📡 RoleRemoteDataSource initialized');
  }

  async getRoles() {
    Logger.info('📡 RoleRemoteDataSource.getRoles');
    return await this.httpClient.post(API_ENDPOINTS.ROLE.LIST, {});
  }
}
