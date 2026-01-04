import { ILeaveRepository } from '../../../repositories/ILeaveRepository';
import { LeaveRequest, LeaveRequestCreateRequest } from '../../../entities/Leave';

export class CreateLeaveRequestUseCase {
  constructor(private leaveRepository: ILeaveRepository) {}

  async execute(request: LeaveRequestCreateRequest): Promise<LeaveRequest> {
    return await this.leaveRepository.createLeaveRequest(request);
  }
}
