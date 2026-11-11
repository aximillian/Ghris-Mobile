import {ProjectRemoteDataSource} from "../../data/datasources/remote/ProjectRemoteDataSource";
import {ProjectRepository} from "../../data/repositories/ProjectRepository";
import {GetActiveProjectUseCase} from "../../core/usecases/project/GetActiveProjectUseCase";

export class ProjectModule {
  static register(container) {
    // Get HttpClient from container
    const httpClient = container.resolve("HttpClient");

    // Register DataSource
    container.register(
      "ProjectRemoteDataSource",
      () => new ProjectRemoteDataSource(httpClient),
    );

    // Register Repository
    container.register("ProjectRepository", () => {
      const remoteDataSource = container.resolve("ProjectRemoteDataSource");
      return new ProjectRepository(remoteDataSource);
    });

    // Register Use Cases
    container.register("GetActiveProjectUseCase", () => {
      const repository = container.resolve("ProjectRepository");
      return new GetActiveProjectUseCase(repository);
    });
  }
}
