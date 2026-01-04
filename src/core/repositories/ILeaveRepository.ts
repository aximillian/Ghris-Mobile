import { LeaveType, LeaveRequest, LeaveRequestCreateRequest, LeaveApprovalRequest } from '../entities/Leave';

export interface ILeaveRepository {
  getLeaveTypes(isActive: boolean): Promise<LeaveType[]>;
  createLeaveRequest(request: LeaveRequestCreateRequest): Promise<LeaveRequest>;
  getMyLeaveRequests(): Promise<{
    data: LeaveRequest[];
    totalCount: number;
  }>;
  getPendingApprovals(): Promise<LeaveRequest[]>;
  approveLeaveRequest(request: LeaveApprovalRequest): Promise<LeaveRequest>;
}
