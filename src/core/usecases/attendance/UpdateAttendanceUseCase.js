export class UpdateAttendanceUseCase {
  constructor(attendanceRepository) {
    this.attendanceRepository = attendanceRepository;
  }

  async execute(request) {
    return this.attendanceRepository.updateAttendance(request);
  }
}
