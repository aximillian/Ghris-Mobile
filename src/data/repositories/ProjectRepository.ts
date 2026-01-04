import { IProjectRepository } from '../../core/repositories/IProjectRepository';
import { Project } from '../../core/entities/Project';
import { ProjectRemoteDataSource } from '../datasources/remote/ProjectRemoteDataSource';
import { Logger } from '../../infrastructure/logger/Logger';
import { AppError } from '../../infrastructure/error/AppError';

export class ProjectRepository implements IProjectRepository {
  constructor(private remoteDataSource: ProjectRemoteDataSource) {}

  async getActiveProject(): Promise<Project | null> {
    try {
      Logger.info('🏢 ProjectRepository.getActiveProject');
      
      const response = await this.remoteDataSource.getActiveProject();
      
      // Backend response: { data: { ProjectId, ProjectName } }
      if (!response || !response.ProjectId) {
        Logger.warn('⚠️ No active project found');
        return null;
      }
      
      const project: Project = {
        id: response.ProjectId,
        name: response.ProjectName,
        description: '', // Not provided by backend
        startDate: '', // Not provided by backend
        endDate: '', // Not provided by backend
        status: 'active', // Assume active since it's the active project
      };
      
      Logger.info('✅ Active project:', project);
      return project;
    } catch (error: any) {
      Logger.error('❌ ProjectRepository.getActiveProject error:', error);
      
      if (error.response?.status === 404) {
        return null; // No active project
      }
      
      throw new AppError(
        error.response?.data?.message || 'Failed to get active project',
        error.response?.status || 500
      );
    }
  }
}
