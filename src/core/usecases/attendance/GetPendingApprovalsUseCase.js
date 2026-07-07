export class GetPendingApprovalsUseCase {
  constructor(attendanceRepository) {
    this.attendanceRepository = attendanceRepository;
  }

  async execute(page = 1, limit = 10) {
    return this.attendanceRepository.getPendingApprovals(page, limit);
  }
}
