import { Attendance, AttendanceApprovalRequest } from '../../entities/Attendance';
import { IAttendanceRepository } from '../../repositories/IAttendanceRepository';

export class ApproveAttendanceUseCase {
  constructor(private attendanceRepository: IAttendanceRepository) {}

  async execute(request: AttendanceApprovalRequest): Promise<Attendance> {
    return this.attendanceRepository.approveAttendance(request);
  }
}
