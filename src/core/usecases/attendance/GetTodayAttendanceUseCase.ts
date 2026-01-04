import { IAttendanceRepository } from '../../repositories/IAttendanceRepository';
import { Attendance } from '../../entities/Attendance';

export class GetTodayAttendanceUseCase {
  constructor(private attendanceRepository: IAttendanceRepository) {}

  async execute(): Promise<Attendance | null> {
    return await this.attendanceRepository.getTodayAttendance();
  }
}
