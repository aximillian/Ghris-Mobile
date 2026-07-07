import {Logger} from '../../infrastructure/logger/Logger';
import {AppError} from '../../infrastructure/error/AppError';

export class ProjectRepository {
  constructor(remoteDataSource) {
    this.remoteDataSource = remoteDataSource;
  }

  async getActiveProject() {
    try {
      Logger.info('🏢 ProjectRepository.getActiveProject');
      const response = await this.remoteDataSource.getActiveProject();
      // Backend response: { data: { ProjectId, ProjectName } }
      if (!response || !response.ProjectId) {
        Logger.warn('⚠️ No active project found');
        return null;
      }
      const project = {
        id: response.ProjectId,
        name: response.ProjectName,
        description: '', // Not provided by backend
        startDate: '', // Not provided by backend
        endDate: '', // Not provided by backend
        status: 'active', // Assume active since it's the active project
      };
      Logger.info('✅ Active project:', project);
      return project;
    } catch (error) {
      Logger.error('❌ ProjectRepository.getActiveProject error:', error);
      if (error.statusCode === 404 || error.response?.status === 404) {
        return null; // No active project
      }
      throw AppError.from(error, 'Failed to get active project');
    }
  }
}
