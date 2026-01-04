import { TeamMembersByProject, CreateAssessmentRequest } from '../entities/Feedback';

export interface IFeedbackRepository {
  getTeamMembers(): Promise<TeamMembersByProject>;
  createAssessment(request: CreateAssessmentRequest): Promise<void>;
}
