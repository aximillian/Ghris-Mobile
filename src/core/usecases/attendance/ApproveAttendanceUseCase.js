export class ApproveAttendanceUseCase {
  constructor(attendanceRepository) {
    this.attendanceRepository = attendanceRepository;
  }

  async execute(request) {
    return this.attendanceRepository.approveAttendance(request);
  }
}
