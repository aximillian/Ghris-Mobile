import {AppError} from '../../infrastructure/error/AppError';
import {Logger} from '../../infrastructure/logger/Logger';

export class FeedbackRepository {
  constructor(remoteDataSource) {
    this.remoteDataSource = remoteDataSource;
    Logger.info('📦 FeedbackRepository initialized');
  }

  async getTeamMembers() {
    try {
      Logger.info('📋 FeedbackRepository.getTeamMembers');
      const response = await this.remoteDataSource.getTeamMembers();

      if (!response.success) {
        throw new AppError(
          response.message || 'Failed to fetch team members',
          500,
        );
      }

      return response.data.data;
    } catch (error) {
      Logger.error('❌ FeedbackRepository.getTeamMembers error:', error);

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(
        error?.message || 'Failed to fetch team members',
        error?.statusCode || 500,
      );
    }
  }

  async createAssessment(request) {
    try {
      Logger.info('📝 FeedbackRepository.createAssessment:', request.userId);

      const dto = {
        UserId: request.userId,
        ProjectId: request.projectId,
        PeriodStart: request.periodStart,
        ScoreTargetSuitability: request.scoreTargetSuitability,
        ScoreReliability: request.scoreReliability,
        ScoreDocumentationQuality: request.scoreDocumentationQuality,
        ScoreResponseSpeed: request.scoreResponseSpeed,
        ScoreDeadlineAccuracy: request.scoreDeadlineAccuracy,
        ScoreEmergencyHandling: request.scoreEmergencyHandling,
        ScoreCommunicationClarity: request.scoreCommunicationClarity,
        ScoreInitiative: request.scoreInitiative,
        ScoreAttitudeEthics: request.scoreAttitudeEthics,
        Recommendation: request.recommendation,
        MainStrengths: request.mainStrengths,
        ImprovementAreas: request.improvementAreas,
      };

      const response = await this.remoteDataSource.createAssessment(dto);

      if (!response.success) {
        throw new AppError(
          response.message || 'Failed to create assessment',
          500,
        );
      }

      Logger.info('✅ Assessment created successfully');
    } catch (error) {
      Logger.error('❌ FeedbackRepository.createAssessment error:', error);

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(
        error?.message || 'Failed to create assessment',
        error?.statusCode || 500,
      );
    }
  }
}
