export class DeleteReimbursementUseCase {
  constructor(reimbursementRepository) {
    this.reimbursementRepository = reimbursementRepository;
  }

  async execute(reimbursementId) {
    return await this.reimbursementRepository.deleteReimbursement(
      reimbursementId,
    );
  }
}
