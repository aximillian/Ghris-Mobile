import { IHttpClient } from '../../../infrastructure/http/HttpClient';
import {
  ReimbursementTypeListResponseDTO,
  ReimbursementCreateResponseDTO,
  MyReimbursementsResponseDTO,
  PendingReimbursementApprovalsResponseDTO,
  ApproveReimbursementResponseDTO,
} from '../../dto/ReimbursementDTO';
import { Logger } from '../../../infrastructure/logger/Logger';

const logger = Logger;

export class ReimbursementRemoteDataSource {
  private httpClient: IHttpClient;

  constructor(httpClient: IHttpClient) {
    this.httpClient = httpClient;
  }

  async getReimbursementTypes(isActive: boolean): Promise<ReimbursementTypeListResponseDTO> {
    logger.info('ReimbursementRemoteDataSource: Getting reimbursement types', { isActive });
    const response = await this.httpClient.post<ReimbursementTypeListResponseDTO>(
      '/master/reimburse-types/list',
      { isActive }
    );
    logger.info('ReimbursementRemoteDataSource: Reimbursement types response', response);
    return response;
  }

  async createReimbursement(formData: FormData): Promise<ReimbursementCreateResponseDTO> {
    logger.info('ReimbursementRemoteDataSource: Creating reimbursement', formData);
    const response = await this.httpClient.post<ReimbursementCreateResponseDTO>(
      '/reimburse/create',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    logger.info('ReimbursementRemoteDataSource: Create reimbursement response', response);
    return response;
  }

  async getMyReimbursements(page: number = 1, limit: number = 10): Promise<MyReimbursementsResponseDTO> {
    logger.info('ReimbursementRemoteDataSource: Getting my reimbursements', { page, limit });
    const response = await this.httpClient.post<MyReimbursementsResponseDTO>(
      '/reimburse/my-reimbursements',
      { page, limit }
    );
    logger.info('ReimbursementRemoteDataSource: My reimbursements response', response);
    return response;
  }

  async getPendingApprovals(page: number = 1, limit: number = 10): Promise<PendingReimbursementApprovalsResponseDTO> {
    logger.info('ReimbursementRemoteDataSource: Getting pending reimbursement approvals', { page, limit });
    const response = await this.httpClient.post<PendingReimbursementApprovalsResponseDTO>(
      '/reimburse/pending-lead-approval',
      { page, limit }
    );
    logger.info('ReimbursementRemoteDataSource: Pending approvals response', response);
    return response;
  }

  async approveReimbursement(reimbursementId: string, action: 'approve' | 'reject'): Promise<ApproveReimbursementResponseDTO> {
    logger.info('ReimbursementRemoteDataSource: Approving reimbursement', { reimbursementId, action });
    const response = await this.httpClient.post<ApproveReimbursementResponseDTO>(
      '/reimburse/approve-lead',
      { ReimbursesId: reimbursementId, action }
    );
    logger.info('ReimbursementRemoteDataSource: Approve response', response);
    return response;
  }
}
