export class CreateLeaveRequestUseCase {
  constructor(leaveRepository) {
    this.leaveRepository = leaveRepository;
  }

  async execute(request) {
    return await this.leaveRepository.createLeaveRequest(request);
  }
}
