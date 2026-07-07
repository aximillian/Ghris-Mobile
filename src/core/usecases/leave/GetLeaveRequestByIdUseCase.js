export class GetLeaveRequestByIdUseCase {
  constructor(leaveRepository) {
    this.leaveRepository = leaveRepository;
  }

  async execute(leaveRequestId) {
    return await this.leaveRepository.getLeaveRequestById(leaveRequestId);
  }
}
