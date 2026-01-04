import { IReimbursementRepository } from '../../repositories/IReimbursementRepository';
import { Reimbursement, ReimbursementApprovalRequest } from '../../entities/Reimbursement';
import { Logger } from '../../../infrastructure/logger/Logger';

const logger = Logger;

export class ApproveReimbursementUseCase {
  private reimbursementRepository: IReimbursementRepository;

  constructor(reimbursementRepository: IReimbursementRepository) {
    this.reimbursementRepository = reimbursementRepository;
  }

  async execute(request: ReimbursementApprovalRequest): Promise<Reimbursement> {
    logger.info('ApproveReimbursementUseCase: Executing', request);
    const reimbursement = await this.reimbursementRepository.approveReimbursement(request);
    logger.info('ApproveReimbursementUseCase: Success', {
      reimbursementId: reimbursement.id,
      status: reimbursement.approvalStatus,
    });
    return reimbursement;
  }
}
