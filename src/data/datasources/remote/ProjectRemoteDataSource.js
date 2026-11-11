import {Logger} from "../../../infrastructure/logger/Logger";

export class ProjectRemoteDataSource {
  constructor(httpClient) {
    this.httpClient = httpClient;
  }

  async getActiveProject() {
    try {
      Logger.info("📡 ProjectRemoteDataSource.getActiveProject");
      const response = await this.httpClient.post(
        "/user-project/active-project",
        {}, // Empty body as specified
      );
      Logger.info("✅ Active project fetched:", response.data);
      return response.data;
    } catch (error) {
      Logger.error("❌ ProjectRemoteDataSource.getActiveProject error:", error);
      throw error;
    }
  }
}
