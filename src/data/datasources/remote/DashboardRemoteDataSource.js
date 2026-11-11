import {Logger} from "../../../infrastructure/logger/Logger";

export class DashboardRemoteDataSource {
  constructor(httpClient) {
    this.httpClient = httpClient;
  }

  async getDashboardSummary() {
    try {
      Logger.info("📡 DashboardRemoteDataSource.getDashboardSummary");
      const response = await this.httpClient.post("/dashboard/mobile", {});
      Logger.info("✅ Dashboard summary fetched:", response);
      return response;
    } catch (error) {
      Logger.error(
        "❌ DashboardRemoteDataSource.getDashboardSummary error:",
        error,
      );
      throw error;
    }
  }
}
