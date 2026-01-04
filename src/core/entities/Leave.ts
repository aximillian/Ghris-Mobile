export interface LeaveType {
  id: string;
  name: string;
  limit: number;
  year: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface LeaveRequest {
  id?: string;
  leaveTypeId: string;
  leaveTypeName?: string;
  leaveRequestStart: string; // YYYY-MM-DD
  leaveRequestEnd: string; // YYYY-MM-DD
  leaveRequestReason: string;
  leaveFile?: string; // file path or URL
  approvalStatus?: string;
  currentApproverId?: string;
  approverName?: string;
  approverEmail?: string;
  userName?: string;
  userEmail?: string;
  projectId?: string;
  projectName?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface LeaveRequestCreateRequest {
  leaveTypeId: string;
  leaveRequestStart: string;
  leaveRequestEnd: string;
  leaveRequestReason: string;
  leaveFile?: any; // File object
}

export interface LeaveApprovalRequest {
  leaveRequestId: string;
  action: 'approve' | 'reject';
}
