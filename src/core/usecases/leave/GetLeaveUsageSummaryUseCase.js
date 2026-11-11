// Ringkasan pemakaian cuti Talent di tahun berjalan.
export class GetLeaveUsageSummaryUseCase {
  constructor(leaveRepository) {
    this.leaveRepository = leaveRepository;
  }

  async execute() {
    return await this.leaveRepository.getUsageSummary();
  }
}
