export interface LeaveTypeDTO {
  LeaveTypeId: string;
  LeaveTypeName: string;
  LimitLeaveType: number;
  YearLeaveType: number;
  IsActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LeaveTypeListResponseDTO {
  success: boolean;
  message: string;
  data: LeaveTypeDTO[];
}

export interface LeaveRequestDTO {
  LeaveRequestId: string;
  UserId: string;
  LeaveTypeId: string;
  LeaveRequestStart: string;
  LeaveRequestEnd: string;
  LeaveRequestReason: string;
  LeaveRequestPath?: string;
  ApprovalStatus: string;
  CurrentApproverId?: string;
  ProjectId?: string;
  createdAt: string;
  updatedAt: string;
  leaveType?: {
    LeaveTypeId: string;
    LeaveTypeName: string;
  };
  currentApprover?: {
    UserName: string;
    UserEmail: string;
  };
  user?: {
    UserId: string;
    UserName: string;
    UserEmail: string;
  };
  project?: {
    ProjectId: string;
    ProjectName: string;
  };
}

export interface LeaveRequestCreateResponseDTO {
  success: boolean;
  message: string;
  data: LeaveRequestDTO;
}

export interface MyLeaveRequestsResponseDTO {
  success: boolean;
  message: string;
  data: {
    leaveRequests: LeaveRequestDTO[];
  };
}

export interface PendingLeaveApprovalsResponseDTO {
  success: boolean;
  message: string;
  data: {
    leaveRequests: LeaveRequestDTO[];
  };
  timestamp: string;
}

export interface ApproveLeaveResponseDTO {
  success: boolean;
  message: string;
  data: {
    leaveRequest: LeaveRequestDTO;
    nextApprover?: {
      name: string;
      email: string;
      level: string;
    };
  };
  timestamp: string;
}
