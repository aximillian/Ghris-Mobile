import {Logger} from '../../infrastructure/logger/Logger';
import {buildFileUrl} from '../../shared/utils/fileUrl';

export class DocumentRepository {
  constructor(remoteDataSource) {
    this.remoteDataSource = remoteDataSource;
  }

  async getMyActiveDocuments() {
    try {
      Logger.info('📄 DocumentRepository.getMyActiveDocuments');
      const response = await this.remoteDataSource.getMyDocuments('active');
      const documents = response.data || [];

      return documents.map(doc => {
        const files =
          doc.files && doc.files.length > 0
            ? doc.files
            : doc.DocumentPath
            ? [
                {
                  DocumentFileId: null,
                  FileName: 'Document.pdf',
                  FilePath: doc.DocumentPath,
                  FileLabel: null,
                  documentType: null,
                },
              ]
            : [];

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
          type: uniqueTypes.length > 0 ? uniqueTypes.join(', ') : null,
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
      Logger.error('❌ DocumentRepository.getMyActiveDocuments error:', error);
      throw error;
    }
  }
}
