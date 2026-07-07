export class GetMyReimbursementsUseCase {
  constructor(reimbursementRepository) {
    this.reimbursementRepository = reimbursementRepository;
  }

  async execute(page = 1, limit = 10) {
    return await this.reimbursementRepository.getMyReimbursements(page, limit);
  }
}
