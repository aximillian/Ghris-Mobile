import {Logger} from "../../../infrastructure/logger/Logger";

const logger = Logger;

export class ApproveReimbursementUseCase {
  constructor(reimbursementRepository) {
    this.reimbursementRepository = reimbursementRepository;
  }

  async execute(request) {
    logger.info("ApproveReimbursementUseCase: Executing", request);
    const reimbursement =
      await this.reimbursementRepository.approveReimbursement(request);
    logger.info("ApproveReimbursementUseCase: Success", {
      reimbursementId: reimbursement.id,
      status: reimbursement.approvalStatus,
    });
    return reimbursement;
  }
}
