import { IReimbursementRepository } from '../../repositories/IReimbursementRepository';
import { Reimbursement } from '../../entities/Reimbursement';
import { Logger } from '../../../infrastructure/logger/Logger';

const logger = Logger;

export class GetPendingReimbursementApprovalsUseCase {
  private reimbursementRepository: IReimbursementRepository;

  constructor(reimbursementRepository: IReimbursementRepository) {
    this.reimbursementRepository = reimbursementRepository;
  }

  async execute(page: number = 1, limit: number = 10): Promise<Reimbursement[]> {
    logger.info('GetPendingReimbursementApprovalsUseCase: Executing', { page, limit });
    const reimbursements = await this.reimbursementRepository.getPendingApprovals(page, limit);
    logger.info('GetPendingReimbursementApprovalsUseCase: Success', {
      count: reimbursements.length,
    });
    return reimbursements;
  }
}
