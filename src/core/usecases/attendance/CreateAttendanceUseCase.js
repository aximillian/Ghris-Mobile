export class CreateAttendanceUseCase {
  constructor(attendanceRepository) {
    this.attendanceRepository = attendanceRepository;
  }

  async execute(request) {
    return await this.attendanceRepository.createAttendance(request);
  }
}
