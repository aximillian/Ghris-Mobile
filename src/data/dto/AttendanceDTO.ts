export interface AttendanceDTO {
  AttendanceId: string;
  UserId: string;
  AttendanceDateTaskReceived: string;
  AttendanceStartTime: string;
  AttendanceEndTime?: string;
  AttendanceActivity: string;
  AttendancePath?: string;
  AttendanceTaskDueDate: string;
  ApprovalStatus: string;
  CurrentApproverId?: string;
  ProjectId: string;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  project?: {
    ProjectId: string;
    ProjectName: string;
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
}

export interface AttendanceCreateResponseDTO {
  message: string;
  data: AttendanceDTO;
}

export interface MyAttendanceResponseDTO {
  success: boolean;
  message: string;
  data: {
    data: AttendanceDTO[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  timestamp: string;
}

export interface PendingApprovalsResponseDTO {
  success: boolean;
  message: string;
  data: {
    data: AttendanceDTO[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  timestamp: string;
}

export interface ApproveAttendanceResponseDTO {
  success: boolean;
  message: string;
  data: {
    attendance: AttendanceDTO;
  };
  timestamp: string;
}
