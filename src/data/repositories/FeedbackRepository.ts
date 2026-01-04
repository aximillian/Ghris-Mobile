import { IFeedbackRepository } from '../../core/repositories/IFeedbackRepository';
import { TeamMembersByProject, CreateAssessmentRequest } from '../../core/entities/Feedback';
import { FeedbackRemoteDataSource } from '../datasources/remote/FeedbackRemoteDataSource';
import { CreateAssessmentDTO } from '../dto/FeedbackDTO';
import { AppError } from '../../infrastructure/error/AppError';
import { Logger } from '../../infrastructure/logger/Logger';

export class FeedbackRepository implements IFeedbackRepository {
  constructor(private remoteDataSource: FeedbackRemoteDataSource) {
    Logger.info('📦 FeedbackRepository initialized');
  }

  async getTeamMembers(): Promise<TeamMembersByProject> {
    try {
      Logger.info('📋 FeedbackRepository.getTeamMembers');
      const response = await this.remoteDataSource.getTeamMembers();
      
      if (!response.success) {
        throw new AppError(response.message || 'Failed to fetch team members', 500);
      }

      return response.data.data;
    } catch (error: any) {
      Logger.error('❌ FeedbackRepository.getTeamMembers error:', error);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError(
        error?.message || 'Failed to fetch team members',
        error?.statusCode || 500
      );
    }
  }

  async createAssessment(request: CreateAssessmentRequest): Promise<void> {
    try {
      Logger.info('📝 FeedbackRepository.createAssessment:', request.userId);
      
      const dto: CreateAssessmentDTO = {
        UserId: request.userId,
        ProjectId: request.projectId,
        AssessmentType: request.assessmentType,
        Title: request.title,
        Notes: request.notes,
      };

      const response = await this.remoteDataSource.createAssessment(dto);
      
      if (!response.success) {
        throw new AppError(response.message || 'Failed to create assessment', 500);
      }

      Logger.info('✅ Assessment created successfully');
    } catch (error: any) {
      Logger.error('❌ FeedbackRepository.createAssessment error:', error);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError(
        error?.message || 'Failed to create assessment',
        error?.statusCode || 500
      );
    }
  }
}
