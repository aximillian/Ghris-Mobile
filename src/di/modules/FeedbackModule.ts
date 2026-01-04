import { Container } from '../container';
import { HttpClient } from '../../infrastructure/http/HttpClient';
import { FeedbackRemoteDataSource } from '../../data/datasources/remote/FeedbackRemoteDataSource';
import { FeedbackRepository } from '../../data/repositories/FeedbackRepository';
import { GetTeamMembersUseCase } from '../../core/usecases/feedback/GetTeamMembersUseCase';
import { CreateAssessmentUseCase } from '../../core/usecases/feedback/CreateAssessmentUseCase';
import { Logger } from '../../infrastructure/logger/Logger';

export const registerFeedbackModule = (container: Container) => {
  Logger.info('📦 Registering Feedback Module...');

  // Data Sources
  if (!container.has('FeedbackRemoteDataSource')) {
    container.register(
      'FeedbackRemoteDataSource',
      () => new FeedbackRemoteDataSource(container.get<HttpClient>('HttpClient'))
    );
  }

  // Repositories
  if (!container.has('FeedbackRepository')) {
    container.register(
      'FeedbackRepository',
      () => new FeedbackRepository(container.get<FeedbackRemoteDataSource>('FeedbackRemoteDataSource'))
    );
  }

  // Use Cases
  if (!container.has('GetTeamMembersUseCase')) {
    container.register(
      'GetTeamMembersUseCase',
      () => new GetTeamMembersUseCase(container.get('FeedbackRepository'))
    );
  }

  if (!container.has('CreateAssessmentUseCase')) {
    container.register(
      'CreateAssessmentUseCase',
      () => new CreateAssessmentUseCase(container.get('FeedbackRepository'))
    );
  }

  Logger.info('✅ Feedback Module registered successfully');
};
