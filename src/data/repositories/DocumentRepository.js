import {Logger} from "../../infrastructure/logger/Logger";
import {buildFileUrl} from "../../shared/utils/fileUrl";

export class DocumentRepository {
  constructor(remoteDataSource) {
    this.remoteDataSource = remoteDataSource;
  }

  async getMyActiveDocuments() {
    try {
      Logger.info("📄 DocumentRepository.getMyActiveDocuments");
      const response = await this.remoteDataSource.getMyDocuments("active");
      const documents = response.data || [];

      return documents.map(doc => {
        const files = doc.files || [];

        // Tipe dokumen sekarang per-file (bukan lagi satu tipe untuk seluruh
        // Document) — tampilkan ringkasan tipe unik dari file-file di dalamnya.
        const uniqueTypes = [
          ...new Set(
            files
              .map(file => file.documentType?.DocumentTypeName)
              .filter(Boolean),
          ),
        ];

        return {
          id: doc.DocumentId,
          name: doc.DocumentName,
          type: uniqueTypes.length > 0 ? uniqueTypes.join(", ") : null,
          start: doc.DocumentStart,
          end: doc.DocumentEnd,
          files: files.map(file => ({
            id: file.DocumentFileId,
            name: file.FileLabel || file.FileName,
            type: file.documentType?.DocumentTypeName || null,
            url: buildFileUrl(file.FilePath),
          })),
        };
      });
    } catch (error) {
      Logger.error("❌ DocumentRepository.getMyActiveDocuments error:", error);
      throw error;
    }
  }

  // Berkas pribadi aktif milik TK (§3.2). URL tidak ikut — diminta per berkas.
  async getMyPersonalFiles() {
    try {
      const response = await this.remoteDataSource.getMyPersonalFiles();
      const files = response.data?.files || [];
      return files
        .filter(file => file.IsActive)
        .map(file => ({
          id: file.DocumentFileId,
          name: file.FileLabel || file.FileName,
          type: file.documentType?.DocumentTypeName || null,
          format: file.Format,
        }));
    } catch (error) {
      Logger.error("❌ DocumentRepository.getMyPersonalFiles error:", error);
      throw error;
    }
  }

  // Server mencatat pembukaan lalu mengembalikan path berkas.
  async getPersonalFileUrl(documentFileId) {
    const response = await this.remoteDataSource.openPersonalFile(
      documentFileId,
    );
    return buildFileUrl(response.data?.FilePath);
  }
}
