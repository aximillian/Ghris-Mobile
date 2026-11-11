export class GetMyDocumentsUseCase {
  constructor(documentRepository) {
    this.documentRepository = documentRepository;
  }

  async execute() {
    return this.documentRepository.getMyActiveDocuments();
  }

  // Berkas pribadi (KTP, KK, ...) — terpisah dari kontrak.
  async personalFiles() {
    return this.documentRepository.getMyPersonalFiles();
  }

  async personalFileUrl(documentFileId) {
    return this.documentRepository.getPersonalFileUrl(documentFileId);
  }
}
