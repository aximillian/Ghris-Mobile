import { HttpClient } from '../../../infrastructure/http/HttpClient';
import { Logger } from '../../../infrastructure/logger/Logger';
import { ActiveProjectDTO } from '../../dto/ProjectDTO';

export class ProjectRemoteDataSource {
  constructor(private httpClient: HttpClient) {}

  async getActiveProject(): Promise<ActiveProjectDTO> {
    try {
      Logger.info('📡 ProjectRemoteDataSource.getActiveProject');
      
      const response = await this.httpClient.post<ActiveProjectDTO>(
        '/user-project/active-project',
        {} // Empty body as specified
      );
      
      Logger.info('✅ Active project fetched:', response.data);
      return response.data;
    } catch (error: any) {
      Logger.error('❌ ProjectRemoteDataSource.getActiveProject error:', error);
      throw error;
    }
  }
}
