export interface TeamMemberDTO {
  UserId: string;
  UserName: string;
  UserEmail: string;
}

export interface ProjectWithMembersDTO {
  ProjectName: string;
  Members: TeamMemberDTO[];
}

export interface TeamMembersByProjectDTO {
  [projectId: string]: ProjectWithMembersDTO;
}

export interface TeamMembersResponseDTO {
  success: boolean;
  message: string;
  data: {
    data: TeamMembersByProjectDTO;
  };
  timestamp: string;
}

export interface CreateAssessmentDTO {
  UserId: string;
  ProjectId: string;
  AssessmentType: string;
  Title: string;
  Notes: string;
}

export interface CreateAssessmentResponseDTO {
  success: boolean;
  message: string;
  data?: any;
  timestamp: string;
}
