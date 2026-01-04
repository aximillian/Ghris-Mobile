export interface DashboardSummary {
  attendanceApprovedLead: number;
  reimbursementApprovedHR: number;
  leaveApprovedHR: number;
}

export interface DashboardResponse {
  attendance: any[];
  reimbursement: any[];
  leave: any[];
  summary: DashboardSummary;
}
