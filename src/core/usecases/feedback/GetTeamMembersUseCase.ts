import { IFeedbackRepository } from '../../repositories/IFeedbackRepository';
import { TeamMembersByProject } from '../../entities/Feedback';

export class GetTeamMembersUseCase {
  constructor(private feedbackRepository: IFeedbackRepository) {}

  async execute(): Promise<TeamMembersByProject> {
    return await this.feedbackRepository.getTeamMembers();
  }
}
