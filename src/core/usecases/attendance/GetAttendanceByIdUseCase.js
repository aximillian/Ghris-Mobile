export class GetAttendanceByIdUseCase {
  constructor(attendanceRepository) {
    this.attendanceRepository = attendanceRepository;
  }

  async execute(attendanceId) {
    return this.attendanceRepository.getAttendanceById(attendanceId);
  }
}
