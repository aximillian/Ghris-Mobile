export interface Attendance {
  id?: string;
  attendanceDateTaskReceived: string; // YYYY-MM-DD
  attendanceStartTime: string; // HH:mm:ss
  attendanceEndTime?: string; // HH:mm:ss
  attendanceActivity: string;
  attendanceTaskDueDate: string; // YYYY-MM-DD
  projectId: string;
  attendanceFile?: string; // file path or URL
  approvalStatus?: string;
  currentApproverId?: string;
  projectName?: string;
  approverName?: string;
  approverEmail?: string;
  userName?: string;
  userEmail?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AttendanceCreateRequest {
  attendanceDateTaskReceived: string;
  attendanceStartTime: string;
  attendanceEndTime: string;
  attendanceActivity: string;
  attendanceTaskDueDate: string;
  projectId: string;
  attendanceFile?: any; // File object
}

export interface AttendanceApprovalRequest {
  attendanceId: string;
  action: 'approve' | 'reject';
}
