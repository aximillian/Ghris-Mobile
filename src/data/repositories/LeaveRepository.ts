import { ILeaveRepository } from '../../core/repositories/ILeaveRepository';
import { LeaveType, LeaveRequest, LeaveRequestCreateRequest, LeaveApprovalRequest } from '../../core/entities/Leave';
import { LeaveRemoteDataSource } from '../datasources/remote/LeaveRemoteDataSource';
import { Logger } from '../../infrastructure/logger/Logger';

const logger = Logger;

export class LeaveRepository implements ILeaveRepository {
  private remoteDataSource: LeaveRemoteDataSource;

  constructor(remoteDataSource: LeaveRemoteDataSource) {
    this.remoteDataSource = remoteDataSource;
  }

  async getLeaveTypes(isActive: boolean): Promise<LeaveType[]> {
    logger.info('LeaveRepository: Getting leave types', { isActive });
    const response = await this.remoteDataSource.getLeaveTypes(isActive);

    const leaveTypes: LeaveType[] = response.data.map(item => ({
      id: item.LeaveTypeId,
      name: item.LeaveTypeName,
      limit: item.LimitLeaveType,
      year: item.YearLeaveType,
      isActive: item.IsActive,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    }));

    logger.info('LeaveRepository: Mapped leave types', leaveTypes);
    return leaveTypes;
  }

  async createLeaveRequest(request: LeaveRequestCreateRequest): Promise<LeaveRequest> {
    logger.info('LeaveRepository: Creating leave request', request);

    const formData = new FormData();
    formData.append('LeaveTypeId', request.leaveTypeId);
    formData.append('LeaveRequestStart', request.leaveRequestStart);
    formData.append('LeaveRequestEnd', request.leaveRequestEnd);
    formData.append('LeaveRequestReason', request.leaveRequestReason);

    if (request.leaveFile) {
      formData.append('leaveFile', request.leaveFile);
    }

    const response = await this.remoteDataSource.createLeaveRequest(formData);

    const leaveRequest: LeaveRequest = {
      id: response.data.LeaveRequestId,
      leaveTypeId: response.data.LeaveTypeId,
      leaveTypeName: response.data.leaveType?.LeaveTypeName,
      leaveRequestStart: response.data.LeaveRequestStart,
      leaveRequestEnd: response.data.LeaveRequestEnd,
      leaveRequestReason: response.data.LeaveRequestReason,
      leaveFile: response.data.LeaveRequestPath,
      approvalStatus: response.data.ApprovalStatus,
      currentApproverId: response.data.CurrentApproverId,
      approverName: response.data.currentApprover?.UserName,
      approverEmail: response.data.currentApprover?.UserEmail,
      createdAt: response.data.createdAt,
      updatedAt: response.data.updatedAt,
    };

    logger.info('LeaveRepository: Created leave request', leaveRequest);
    return leaveRequest;
  }

  async getMyLeaveRequests(page: number = 1, limit: number = 10): Promise<{ data: LeaveRequest[]; totalCount: number }> {
    logger.info('LeaveRepository: Getting my leave requests', { page, limit });
    const response = await this.remoteDataSource.getMyLeaveRequests(page, limit);

    const leaveRequests: LeaveRequest[] = response.data.leaveRequests.map(item => ({
      id: item.LeaveRequestId,
      leaveTypeId: item.LeaveTypeId,
      leaveTypeName: item.leaveType?.LeaveTypeName,
      leaveRequestStart: item.LeaveRequestStart,
      leaveRequestEnd: item.LeaveRequestEnd,
      leaveRequestReason: item.LeaveRequestReason,
      leaveFile: item.LeaveRequestPath,
      approvalStatus: item.ApprovalStatus,
      currentApproverId: item.CurrentApproverId,
      approverName: item.currentApprover?.UserName,
      approverEmail: item.currentApprover?.UserEmail,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    }));

    logger.info('LeaveRepository: Mapped leave requests', leaveRequests);
    return {
      data: leaveRequests,
      totalCount: leaveRequests.length,
    };
  }

  async getPendingApprovals(page: number = 1, limit: number = 10): Promise<LeaveRequest[]> {
    try {
      logger.info('📋 LeaveRepository.getPendingApprovals', { page, limit });
      
      const response = await this.remoteDataSource.getPendingApprovals(page, limit);
      
      const leaveRequests: LeaveRequest[] = response.data.leaveRequests.map(item => ({
        id: item.LeaveRequestId,
        leaveTypeId: item.LeaveTypeId,
        leaveTypeName: item.leaveType?.LeaveTypeName,
        leaveRequestStart: item.LeaveRequestStart,
        leaveRequestEnd: item.LeaveRequestEnd,
        leaveRequestReason: item.LeaveRequestReason,
        leaveFile: item.LeaveRequestPath,
        approvalStatus: item.ApprovalStatus,
        currentApproverId: item.CurrentApproverId,
        userName: item.user?.UserName,
        userEmail: item.user?.UserEmail,
        projectId: item.ProjectId,
        projectName: item.project?.ProjectName,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      }));
      
      logger.info('✅ Pending leave approvals fetched successfully:', leaveRequests.length, 'items');
      return leaveRequests;
    } catch (error: any) {
      logger.error('❌ LeaveRepository.getPendingApprovals error:', error);
      throw error;
    }
  }

  async approveLeaveRequest(request: LeaveApprovalRequest): Promise<LeaveRequest> {
    try {
      logger.info('📋 LeaveRepository.approveLeaveRequest', request);
      
      const response = await this.remoteDataSource.approveLeaveRequest(
        request.leaveRequestId,
        request.action
      );
      
      const leaveRequest: LeaveRequest = {
        id: response.data.leaveRequest.LeaveRequestId,
        leaveTypeId: response.data.leaveRequest.LeaveTypeId,
        leaveTypeName: response.data.leaveRequest.leaveType?.LeaveTypeName,
        leaveRequestStart: response.data.leaveRequest.LeaveRequestStart,
        leaveRequestEnd: response.data.leaveRequest.LeaveRequestEnd,
        leaveRequestReason: response.data.leaveRequest.LeaveRequestReason,
        leaveFile: response.data.leaveRequest.LeaveRequestPath,
        approvalStatus: response.data.leaveRequest.ApprovalStatus,
        currentApproverId: response.data.leaveRequest.CurrentApproverId,
        userName: response.data.leaveRequest.user?.UserName,
        userEmail: response.data.leaveRequest.user?.UserEmail,
        projectId: response.data.leaveRequest.ProjectId,
        createdAt: response.data.leaveRequest.createdAt,
        updatedAt: response.data.leaveRequest.updatedAt,
      };
      
      logger.info('✅ Leave request', request.action, 'successfully');
      return leaveRequest;
    } catch (error: any) {
      logger.error('❌ LeaveRepository.approveLeaveRequest error:', error);
      throw error;
    }
  }
}
