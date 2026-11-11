export class DeleteLeaveRequestUseCase {
  constructor(leaveRepository) {
    this.leaveRepository = leaveRepository;
  }

  async execute(leaveRequestId) {
    return await this.leaveRepository.deleteLeaveRequest(leaveRequestId);
  }
}
