import { HttpClient } from '../../../infrastructure/http/HttpClient';
import { API_ENDPOINTS } from '../../../shared/constants/ApiConstants';
import { RoleResponseDTO } from '../../dto/RoleDTO';
import { Logger } from '../../../infrastructure/logger/Logger';

export class RoleRemoteDataSource {
  constructor(private httpClient: HttpClient) {
    Logger.info('📡 RoleRemoteDataSource initialized');
  }

  async getRoles(): Promise<RoleResponseDTO> {
    Logger.info('📡 RoleRemoteDataSource.getRoles');
    return await this.httpClient.post<RoleResponseDTO>(API_ENDPOINTS.ROLE.LIST, {});
  }
}