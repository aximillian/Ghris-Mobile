import { ILeaveRepository } from '../../../repositories/ILeaveRepository';
import { LeaveType } from '../../../entities/Leave';

export class GetLeaveTypesUseCase {
  constructor(private leaveRepository: ILeaveRepository) {}

  async execute(isActive: boolean = true): Promise<LeaveType[]> {
    return await this.leaveRepository.getLeaveTypes(isActive);
  }
}
