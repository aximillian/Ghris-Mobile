export class GetMyLeaveRequestsUseCase {
  constructor(leaveRepository) {
    this.leaveRepository = leaveRepository;
  }

  async execute(page = 1, limit = 10) {
    return await this.leaveRepository.getMyLeaveRequests(page, limit);
  }
}
