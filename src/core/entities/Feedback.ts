export interface TeamMember {
  UserId: string;
  UserName: string;
  UserEmail: string;
}

export interface ProjectWithMembers {
  ProjectName: string;
  Members: TeamMember[];
}

export interface TeamMembersByProject {
  [projectId: string]: ProjectWithMembers;
}

export interface Assessment {
  UserId: string;
  ProjectId: string;
  AssessmentType: string;
  Title: string;
  Notes: string;
}

export interface CreateAssessmentRequest {
  userId: string;
  projectId: string;
  assessmentType: string;
  title: string;
  notes: string;
}
