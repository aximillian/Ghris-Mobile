import { Attendance } from '../../entities/Attendance';
import { IAttendanceRepository } from '../../repositories/IAttendanceRepository';

export class GetPendingApprovalsUseCase {
  constructor(private attendanceRepository: IAttendanceRepository) {}

  async execute(page: number = 1, limit: number = 10): Promise<{
    data: Attendance[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  }> {
    return this.attendanceRepository.getPendingApprovals(page, limit);
  }
}
