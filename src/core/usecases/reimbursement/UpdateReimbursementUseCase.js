export class UpdateReimbursementUseCase {
  constructor(reimbursementRepository) {
    this.reimbursementRepository = reimbursementRepository;
  }

  async execute(request) {
    return await this.reimbursementRepository.updateReimbursement(request);
  }
}
