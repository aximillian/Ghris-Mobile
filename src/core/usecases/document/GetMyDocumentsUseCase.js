export class GetMyDocumentsUseCase {
  constructor(documentRepository) {
    this.documentRepository = documentRepository;
  }

  async execute() {
    return this.documentRepository.getMyActiveDocuments();
  }
}
