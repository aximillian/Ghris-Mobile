export class DeleteAttendanceUseCase {
  constructor(attendanceRepository) {
    this.attendanceRepository = attendanceRepository;
  }

  async execute(request) {
    return this.attendanceRepository.deleteAttendance(request);
  }
}
