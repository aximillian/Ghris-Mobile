import { IReimbursementRepository } from '../../../repositories/IReimbursementRepository';
import { Reimbursement, ReimbursementCreateRequest } from '../../../entities/Reimbursement';

export class CreateReimbursementUseCase {
  constructor(private reimbursementRepository: IReimbursementRepository) {}

  async execute(request: ReimbursementCreateRequest): Promise<Reimbursement> {
    return await this.reimbursementRepository.createReimbursement(request);
  }
}
