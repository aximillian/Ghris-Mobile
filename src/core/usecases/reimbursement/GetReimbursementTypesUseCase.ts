import { IReimbursementRepository } from '../../../repositories/IReimbursementRepository';
import { ReimbursementType } from '../../../entities/Reimbursement';

export class GetReimbursementTypesUseCase {
  constructor(private reimbursementRepository: IReimbursementRepository) {}

  async execute(isActive: boolean = true): Promise<ReimbursementType[]> {
    return await this.reimbursementRepository.getReimbursementTypes(isActive);
  }
}
