import {API_ENDPOINTS} from "../../../shared/constants/ApiConstants";
import {Logger} from "../../../infrastructure/logger/Logger";

export class DocumentRemoteDataSource {
  constructor(httpClient) {
    this.httpClient = httpClient;
    Logger.info("📡 DocumentRemoteDataSource initialized");
  }

  async getMyDocuments(type = "active") {
    Logger.info("📡 DocumentRemoteDataSource.getMyDocuments:", type);
    return await this.httpClient.post(API_ENDPOINTS.USER.DOCUMENTS, {type});
  }

  async getMyPersonalFiles() {
    Logger.info("📡 DocumentRemoteDataSource.getMyPersonalFiles");
    return await this.httpClient.post(API_ENDPOINTS.USER.PERSONAL_FILES, {});
  }

  async openPersonalFile(documentFileId) {
    Logger.info("📡 DocumentRemoteDataSource.openPersonalFile");
    return await this.httpClient.post(API_ENDPOINTS.USER.PERSONAL_FILE_OPEN, {
      DocumentFileId: documentFileId,
    });
  }
}
