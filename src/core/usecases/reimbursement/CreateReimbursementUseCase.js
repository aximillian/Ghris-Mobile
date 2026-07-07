export class CreateReimbursementUseCase {
  constructor(reimbursementRepository) {
    this.reimbursementRepository = reimbursementRepository;
  }

  async execute(request) {
    return await this.reimbursementRepository.createReimbursement(request);
  }
}
