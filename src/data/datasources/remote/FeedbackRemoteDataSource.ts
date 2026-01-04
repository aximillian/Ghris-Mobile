import { HttpClient } from '../../../infrastructure/http/HttpClient';
import { TeamMembersResponseDTO, CreateAssessmentDTO, CreateAssessmentResponseDTO } from '../../dto/FeedbackDTO';
import { Logger } from '../../../infrastructure/logger/Logger';

export class FeedbackRemoteDataSource {
  private baseUrl = '/attendance';

  constructor(private httpClient: HttpClient) {
    Logger.info('📡 FeedbackRemoteDataSource initialized');
  }

  async getTeamMembers(): Promise<TeamMembersResponseDTO> {
    Logger.info('📡 FeedbackRemoteDataSource.getTeamMembers');
    return await this.httpClient.post<TeamMembersResponseDTO>(
      `${this.baseUrl}/team-members`,
      {}
    );
  }

  async createAssessment(data: CreateAssessmentDTO): Promise<CreateAssessmentResponseDTO> {
    Logger.info('📡 FeedbackRemoteDataSource.createAssessment:', data.UserId);
    return await this.httpClient.post<CreateAssessmentResponseDTO>(
      `${this.baseUrl}/assessment/create`,
      data
    );
  }
}
