import { ILeaveRepository } from '../../repositories/ILeaveRepository';
import { LeaveRequest, LeaveApprovalRequest } from '../../entities/Leave';

export class ApproveLeaveRequestUseCase {
  constructor(private leaveRepository: ILeaveRepository) {}

  async execute(request: LeaveApprovalRequest): Promise<LeaveRequest> {
    return await this.leaveRepository.approveLeaveRequest(request);
  }
}
