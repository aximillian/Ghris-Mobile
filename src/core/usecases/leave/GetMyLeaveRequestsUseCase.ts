import { ILeaveRepository } from '../../../repositories/ILeaveRepository';
import { LeaveRequest } from '../../../entities/Leave';

export class GetMyLeaveRequestsUseCase {
  constructor(private leaveRepository: ILeaveRepository) {}

  async execute(page: number = 1, limit: number = 10): Promise<{ data: LeaveRequest[]; totalCount: number }> {
    return await this.leaveRepository.getMyLeaveRequests(page, limit);
  }
}
