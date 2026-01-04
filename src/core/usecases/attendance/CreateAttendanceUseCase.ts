import { IAttendanceRepository } from '../../repositories/IAttendanceRepository';
import { Attendance, AttendanceCreateRequest } from '../../entities/Attendance';

export class CreateAttendanceUseCase {
  constructor(private attendanceRepository: IAttendanceRepository) {}

  async execute(request: AttendanceCreateRequest): Promise<Attendance> {
    return await this.attendanceRepository.createAttendance(request);
  }
}
