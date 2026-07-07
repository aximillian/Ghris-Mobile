export class ApproveLeaveRequestUseCase {
  constructor(leaveRepository) {
    this.leaveRepository = leaveRepository;
  }

  async execute(request) {
    return await this.leaveRepository.approveLeaveRequest(request);
  }
}
