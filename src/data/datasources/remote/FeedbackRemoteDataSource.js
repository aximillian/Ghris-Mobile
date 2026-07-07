import {Logger} from '../../../infrastructure/logger/Logger';

export class FeedbackRemoteDataSource {
  baseUrl = '/attendance';

  constructor(httpClient) {
    this.httpClient = httpClient;
    Logger.info('📡 FeedbackRemoteDataSource initialized');
  }

  async getTeamMembers() {
    Logger.info('📡 FeedbackRemoteDataSource.getTeamMembers');
    return await this.httpClient.post(`${this.baseUrl}/team-members`, {});
  }

  async createAssessment(data) {
    Logger.info('📡 FeedbackRemoteDataSource.createAssessment:', data.UserId);
    return await this.httpClient.post(
      `${this.baseUrl}/assessment/create`,
      data,
    );
  }
}
