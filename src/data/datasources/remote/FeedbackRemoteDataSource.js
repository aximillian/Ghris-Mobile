import {Logger} from "../../../infrastructure/logger/Logger";

export class FeedbackRemoteDataSource {
  baseUrl = "/feedback";

  constructor(httpClient) {
    this.httpClient = httpClient;
    Logger.info("📡 FeedbackRemoteDataSource initialized");
  }

  async getTeamMembers() {
    Logger.info("📡 FeedbackRemoteDataSource.getTeamMembers");
    return await this.httpClient.post(`${this.baseUrl}/team-members`, {});
  }

  // Penilaian yang pernah dikirim Lead ini.
  async getMyAssessments(page, limit) {
    return await this.httpClient.post(`${this.baseUrl}/my-list`, {
      page,
      limit,
    });
  }

  async createAssessment(data) {
    Logger.info("📡 FeedbackRemoteDataSource.createAssessment:", data.UserId);
    return await this.httpClient.post(`${this.baseUrl}/create`, data);
  }
}
