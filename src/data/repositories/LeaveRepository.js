import {Logger} from '../../infrastructure/logger/Logger';

const logger = Logger;

// Maps a raw leave-request item (PascalCase API DTO) to the domain entity.
// Optional relations (leaveType/currentApprover/user/project) resolve to
// undefined when absent in the response.
const mapLeaveRequest = item => ({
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
  userName: item.user?.UserName,
  userEmail: item.user?.UserEmail,
  projectId: item.ProjectId,
  projectName: item.project?.ProjectName,
  createdAt: item.createdAt,
  updatedAt: item.updatedAt,
});

export class LeaveRepository {
  constructor(remoteDataSource) {
    this.remoteDataSource = remoteDataSource;
  }

  async getLeaveTypes(isActive) {
    logger.info('LeaveRepository: Getting leave types', {isActive});
    const response = await this.remoteDataSource.getLeaveTypes(isActive);

    const rawItems = Array.isArray(response?.data) ? response.data : [];

    const leaveTypes = rawItems
      .map(item => {
        const id = item?.LeaveTypeId ?? item?.leaveTypeId ?? item?.id;
        const name = item?.LeaveTypeName ?? item?.leaveTypeName ?? item?.name;

        if (id === undefined || id === null || !name) {
          return null;
        }

        return {
          id: String(id),
          name: String(name),
          limit: Number(item?.LimitLeaveType ?? item?.limit ?? 0),
          year: Number(
            item?.YearLeaveType ?? item?.year ?? new Date().getFullYear(),
          ),
          isActive: item?.IsActive ?? item?.isActive ?? true,
          createdAt: item?.createdAt,
          updatedAt: item?.updatedAt,
        };
      })
      .filter(item => Boolean(item));

    logger.info('LeaveRepository: Mapped leave types', leaveTypes);
    return leaveTypes;
  }

  async createLeaveRequest(request) {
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

    const leaveRequest = mapLeaveRequest(response.data);

    logger.info('LeaveRepository: Created leave request', leaveRequest);
    return leaveRequest;
  }

  async getMyLeaveRequests(page = 1, limit = 10) {
    logger.info('LeaveRepository: Getting my leave requests', {page, limit});
    const response = await this.remoteDataSource.getMyLeaveRequests(
      page,
      limit,
    );

    const leaveRequests = response.data.leaveRequests.map(mapLeaveRequest);

    logger.info('LeaveRepository: Mapped leave requests', leaveRequests);
    return {
      data: leaveRequests,
      totalCount: leaveRequests.length,
    };
  }

  async getLeaveRequestById(leaveRequestId) {
    logger.info('LeaveRepository: Getting leave request by ID', {
      leaveRequestId,
    });
    const response =
      await this.remoteDataSource.getLeaveRequestById(leaveRequestId);

    const leaveRequest = mapLeaveRequest(response.data);

    logger.info('LeaveRepository: Mapped leave request', leaveRequest);
    return leaveRequest;
  }

  async getPendingApprovals(page = 1, limit = 10) {
    try {
      logger.info('📋 LeaveRepository.getPendingApprovals', {page, limit});

      const response = await this.remoteDataSource.getPendingApprovals(
        page,
        limit,
      );

      const leaveRequests =
        response.data.leaveRequests.map(mapLeaveRequest);

      logger.info(
        '✅ Pending leave approvals fetched successfully:',
        leaveRequests.length,
        'items',
      );
      return leaveRequests;
    } catch (error) {
      logger.error('❌ LeaveRepository.getPendingApprovals error:', error);
      throw error;
    }
  }

  async approveLeaveRequest(request) {
    try {
      logger.info('📋 LeaveRepository.approveLeaveRequest', request);

      const response = await this.remoteDataSource.approveLeaveRequest(
        request.leaveRequestId,
        request.action,
      );

      const leaveRequest = mapLeaveRequest(response.data.leaveRequest);

      logger.info('✅ Leave request', request.action, 'successfully');
      return leaveRequest;
    } catch (error) {
      logger.error('❌ LeaveRepository.approveLeaveRequest error:', error);
      throw error;
    }
  }

  async getApprovedLeave(page, limit) {
    try {
      logger.info('📋 LeaveRepository.getApprovedLeave', {page, limit});

      const response = await this.remoteDataSource.getApprovedLeave(
        page,
        limit,
      );

      const leaveRequests = response.data.leaveRequests.map(mapLeaveRequest);

      logger.info(
        '✅ Approved leave requests fetched successfully:',
        leaveRequests.length,
        'items',
      );

      return {
        data: leaveRequests,
        page: response.data.page,
        limit: response.data.limit,
        total: response.data.total,
        totalPages: response.data.totalPages,
      };
    } catch (error) {
      logger.error('❌ LeaveRepository.getApprovedLeave error:', error);
      throw error;
    }
  }
}
