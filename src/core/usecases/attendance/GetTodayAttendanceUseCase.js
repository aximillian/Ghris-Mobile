export class GetTodayAttendanceUseCase {
  constructor(attendanceRepository) {
    this.attendanceRepository = attendanceRepository;
  }

  async execute() {
    return await this.attendanceRepository.getTodayAttendance();
  }
}
