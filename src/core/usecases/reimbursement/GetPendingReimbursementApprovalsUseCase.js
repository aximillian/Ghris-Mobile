import {Logger} from '../../../infrastructure/logger/Logger';

const logger = Logger;

export class GetPendingReimbursementApprovalsUseCase {
  constructor(reimbursementRepository) {
    this.reimbursementRepository = reimbursementRepository;
  }

  async execute(page = 1, limit = 10) {
    logger.info('GetPendingReimbursementApprovalsUseCase: Executing', {
      page,
      limit,
    });
    const reimbursements =
      await this.reimbursementRepository.getPendingApprovals(page, limit);
    logger.info('GetPendingReimbursementApprovalsUseCase: Success', {
      count: reimbursements.length,
    });
    return reimbursements;
  }
}
