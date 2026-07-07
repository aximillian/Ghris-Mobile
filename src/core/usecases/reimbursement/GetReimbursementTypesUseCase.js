export class GetReimbursementTypesUseCase {
  constructor(reimbursementRepository) {
    this.reimbursementRepository = reimbursementRepository;
  }

  async execute(isActive = true) {
    return await this.reimbursementRepository.getReimbursementTypes(isActive);
  }
}
