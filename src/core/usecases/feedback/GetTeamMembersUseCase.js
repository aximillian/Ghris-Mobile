export class GetTeamMembersUseCase {
  constructor(feedbackRepository) {
    this.feedbackRepository = feedbackRepository;
  }

  async execute() {
    return await this.feedbackRepository.getTeamMembers();
  }
}
