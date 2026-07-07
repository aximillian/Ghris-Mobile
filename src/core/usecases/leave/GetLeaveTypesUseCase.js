export class GetLeaveTypesUseCase {
  constructor(leaveRepository) {
    this.leaveRepository = leaveRepository;
  }

  async execute(isActive = true) {
    return await this.leaveRepository.getLeaveTypes(isActive);
  }
}
