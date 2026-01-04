import { ILeaveRepository } from '../../repositories/ILeaveRepository';
import { LeaveRequest } from '../../entities/Leave';

export class GetPendingLeaveApprovalsUseCase {
  constructor(private leaveRepository: ILeaveRepository) {}

  async execute(page: number = 1, limit: number = 10): Promise<LeaveRequest[]> {
    return await this.leaveRepository.getPendingApprovals(page, limit);
  }
}
