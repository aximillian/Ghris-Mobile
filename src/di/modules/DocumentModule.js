import {DocumentRemoteDataSource} from "../../data/datasources/remote/DocumentRemoteDataSource";
import {DocumentRepository} from "../../data/repositories/DocumentRepository";
import {GetMyDocumentsUseCase} from "../../core/usecases/document/GetMyDocumentsUseCase";

export class DocumentModule {
  static register(container) {
    container.register("DocumentRemoteDataSource", () => {
      const httpClient = container.resolve("HttpClient");
      return new DocumentRemoteDataSource(httpClient);
    });

    container.register("DocumentRepository", () => {
      const remoteDataSource = container.resolve("DocumentRemoteDataSource");
      return new DocumentRepository(remoteDataSource);
    });

    container.register("GetMyDocumentsUseCase", () => {
      const repository = container.resolve("DocumentRepository");
      return new GetMyDocumentsUseCase(repository);
    });
  }
}
