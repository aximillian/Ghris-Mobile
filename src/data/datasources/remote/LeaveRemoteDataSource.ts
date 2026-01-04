import { IHttpClient } from '../../../infrastructure/http/HttpClient';
import {
  LeaveTypeListResponseDTO,
  LeaveRequestCreateResponseDTO,
  MyLeaveRequestsResponseDTO,
  PendingLeaveApprovalsResponseDTO,
  ApproveLeaveResponseDTO,
} from '../../dto/LeaveDTO';
import { Logger } from '../../../infrastructure/logger/Logger';

const logger = Logger;

export class LeaveRemoteDataSource {
  private httpClient: IHttpClient;

  constructor(httpClient: IHttpClient) {
    this.httpClient = httpClient;
  }

  async getLeaveTypes(isActive: boolean): Promise<LeaveTypeListResponseDTO> {
    logger.info('LeaveRemoteDataSource: Getting leave types', { isActive });
    const response = await this.httpClient.post<LeaveTypeListResponseDTO>(
      '/master/leave-types/list',
      { isActive }
    );
    logger.info('LeaveRemoteDataSource: Leave types response', response);
    return response;
  }

  async createLeaveRequest(formData: FormData): Promise<LeaveRequestCreateResponseDTO> {
    logger.info('LeaveRemoteDataSource: Creating leave request', formData);
    const response = await this.httpClient.post<LeaveRequestCreateResponseDTO>(
      '/leave-request/create',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    logger.info('LeaveRemoteDataSource: Create leave request response', response);
    return response;
  }

  async getMyLeaveRequests(page: number = 1, limit: number = 10): Promise<MyLeaveRequestsResponseDTO> {
    logger.info('LeaveRemoteDataSource: Getting my leave requests', { page, limit });
    const response = await this.httpClient.post<MyLeaveRequestsResponseDTO>(
      '/leave-request/my-requests',
      { page, limit }
    );
    logger.info('LeaveRemoteDataSource: My leave requests response', response);
    return response;
  }

  async getPendingApprovals(page: number, limit: number): Promise<PendingLeaveApprovalsResponseDTO> {
    logger.info('📡 LeaveRemoteDataSource.getPendingApprovals', { page, limit });
    const response = await this.httpClient.post<PendingLeaveApprovalsResponseDTO>(
      '/leave-request/pending-lead-approval',
      { page, limit }
    );
    logger.info('✅ Pending leave approvals fetched:', response.data.leaveRequests.length, 'items');
    return response;
  }

  async approveLeaveRequest(leaveRequestId: string, action: 'approve' | 'reject'): Promise<ApproveLeaveResponseDTO> {
    logger.info('📡 LeaveRemoteDataSource.approveLeaveRequest', { leaveRequestId, action });
    const response = await this.httpClient.post<ApproveLeaveResponseDTO>(
      '/leave-request/approve-lead',
      { LeaveRequestId: leaveRequestId, action }
    );
    logger.info('✅ Leave request', action, 'successfully');
    return response;
  }
}
