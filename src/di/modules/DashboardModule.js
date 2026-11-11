import {DashboardRemoteDataSource} from "../../data/datasources/remote/DashboardRemoteDataSource";
import {DashboardRepository} from "../../data/repositories/DashboardRepository";
import {GetDashboardSummaryUseCase} from "../../core/usecases/dashboard/GetDashboardSummaryUseCase";

export class DashboardModule {
  static register(container) {
    // Get HttpClient from container
    const httpClient = container.resolve("HttpClient");

    // Register DataSource
    container.register(
      "DashboardRemoteDataSource",
      () => new DashboardRemoteDataSource(httpClient),
    );

    // Register Repository
    container.register("DashboardRepository", () => {
      const remoteDataSource = container.resolve("DashboardRemoteDataSource");
      return new DashboardRepository(remoteDataSource);
    });

    // Register Use Cases
    container.register("GetDashboardSummaryUseCase", () => {
      const repository = container.resolve("DashboardRepository");
      return new GetDashboardSummaryUseCase(repository);
    });
  }
}
