import { IReimbursementRepository } from '../../../repositories/IReimbursementRepository';
import { Reimbursement } from '../../../entities/Reimbursement';

export class GetMyReimbursementsUseCase {
  constructor(private reimbursementRepository: IReimbursementRepository) {}

  async execute(page: number = 1, limit: number = 10): Promise<{ data: Reimbursement[]; totalCount: number }> {
    return await this.reimbursementRepository.getMyReimbursements(page, limit);
  }
}
