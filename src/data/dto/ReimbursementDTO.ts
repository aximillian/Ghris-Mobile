export interface ReimbursementTypeDTO {
  ReimbursesTypeId: string;
  ReimbursesTypeName: string;
  IsActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ReimbursementTypeListResponseDTO {
  success: boolean;
  message: string;
  data: ReimbursementTypeDTO[];
}

export interface ReimbursementDetailDTO {
  ReimbursesDetailId?: string;
  ReimbursesId?: string;
  ReimbursesTypeId: string;
  ReimbursesAmount: string;
  ReimbursesNote: string;
  ReimbursesPath?: string;
  reimbursesType?: {
    ReimbursesTypeId: string;
    ReimbursesTypeName: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface ReimbursementDTO {
  ReimbursesId: string;
  UserId: string;
  TotalReimbursesAmount?: string;
  ProjectId?: string;
  ReimbursesDetails?: string; // JSON string (for create response)
  ReimbursesPath?: string;
  ApprovalStatus: string;
  CurrentApproverId?: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    UserId: string;
    UserName: string;
    UserEmail: string;
  };
  reimbursesDetails?: ReimbursementDetailDTO[]; // Array (for list response)
  currentApprover?: {
    UserId: string;
    UserName: string;
    UserEmail: string;
    role?: {
      RoleName: string;
    };
  };
  project?: {
    ProjectId: string;
    ProjectName: string;
  };
}

export interface ReimbursementCreateResponseDTO {
  success: boolean;
  message: string;
  data: ReimbursementDTO;
}

export interface MyReimbursementsResponseDTO {
  success: boolean;
  message: string;
  data: {
    reimbursements: ReimbursementDTO[];
  };
}

export interface PendingReimbursementApprovalsResponseDTO {
  success: boolean;
  message: string;
  data: {
    reimbursements: ReimbursementDTO[];
  };
}

export interface ApproveReimbursementResponseDTO {
  success: boolean;
  message: string;
  data: ReimbursementDTO;
}
