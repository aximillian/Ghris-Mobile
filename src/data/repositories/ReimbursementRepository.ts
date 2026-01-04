import { IReimbursementRepository } from '../../core/repositories/IReimbursementRepository';
import { ReimbursementType, Reimbursement, ReimbursementCreateRequest, ReimbursementApprovalRequest } from '../../core/entities/Reimbursement';
import { ReimbursementRemoteDataSource } from '../datasources/remote/ReimbursementRemoteDataSource';
import { Logger } from '../../infrastructure/logger/Logger';

const logger = Logger;

export class ReimbursementRepository implements IReimbursementRepository {
  private remoteDataSource: ReimbursementRemoteDataSource;

  constructor(remoteDataSource: ReimbursementRemoteDataSource) {
    this.remoteDataSource = remoteDataSource;
  }

  async getReimbursementTypes(isActive: boolean): Promise<ReimbursementType[]> {
    logger.info('ReimbursementRepository: Getting reimbursement types', { isActive });
    const response = await this.remoteDataSource.getReimbursementTypes(isActive);

    const reimbursementTypes: ReimbursementType[] = response.data.map(item => ({
      id: item.ReimbursesTypeId,
      name: item.ReimbursesTypeName,
      isActive: item.IsActive,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    }));

    logger.info('ReimbursementRepository: Mapped reimbursement types', reimbursementTypes);
    return reimbursementTypes;
  }

  async createReimbursement(request: ReimbursementCreateRequest): Promise<Reimbursement> {
    logger.info('ReimbursementRepository: Creating reimbursement', request);

    const formData = new FormData();
    
    // Convert details array to JSON string
    const detailsJson = JSON.stringify(request.details.map(detail => ({
      ReimbursesTypeId: detail.reimbursesTypeId,
      ReimbursesAmount: detail.reimbursesAmount,
      ReimbursesNote: detail.reimbursesNote,
    })));
    formData.append('details', detailsJson);

    // Add multiple files with same key name
    if (request.reimbursementFiles && request.reimbursementFiles.length > 0) {
      request.reimbursementFiles.forEach((file) => {
        formData.append('reimbursementFiles', file);
      });
    }

    const response = await this.remoteDataSource.createReimbursement(formData);

    // Parse details JSON string back to array
    let parsedDetails = [];
    if (response.data.ReimbursesDetails) {
      try {
        parsedDetails = typeof response.data.ReimbursesDetails === 'string'
          ? JSON.parse(response.data.ReimbursesDetails)
          : response.data.ReimbursesDetails;
      } catch (e) {
        logger.error('Failed to parse reimbursement details', e);
      }
    }

    const reimbursement: Reimbursement = {
      id: response.data.ReimbursesId,
      userId: response.data.UserId,
      details: parsedDetails.map((detail: any) => ({
        reimbursesTypeId: detail.ReimbursesTypeId,
        reimbursesTypeName: detail.ReimbursesTypeName,
        reimbursesAmount: detail.ReimbursesAmount,
        reimbursesNote: detail.ReimbursesNote,
      })),
      reimbursementFiles: response.data.ReimbursesPath ? [response.data.ReimbursesPath] : [],
      approvalStatus: response.data.ApprovalStatus,
      currentApproverId: response.data.CurrentApproverId,
      approverName: response.data.currentApprover?.UserName,
      approverEmail: response.data.currentApprover?.UserEmail,
      createdAt: response.data.createdAt,
      updatedAt: response.data.updatedAt,
    };

    logger.info('ReimbursementRepository: Created reimbursement', reimbursement);
    return reimbursement;
  }

  async getMyReimbursements(page: number = 1, limit: number = 10): Promise<{ data: Reimbursement[]; totalCount: number }> {
    logger.info('ReimbursementRepository: Getting my reimbursements', { page, limit });
    const response = await this.remoteDataSource.getMyReimbursements(page, limit);

    const reimbursements: Reimbursement[] = response.data.reimbursements.map(item => {
      // Get details from reimbursesDetails array (not ReimbursesDetails string)
      const detailsArray = item.reimbursesDetails || [];

      return {
        id: item.ReimbursesId,
        userId: item.UserId,
        totalAmount: parseFloat(item.TotalReimbursesAmount || '0'),
        projectName: item.project?.ProjectName,
        details: detailsArray.map((detail: any) => ({
          reimbursesTypeId: detail.ReimbursesTypeId,
          reimbursesTypeName: detail.reimbursesType?.ReimbursesTypeName,
          reimbursesAmount: parseFloat(detail.ReimbursesAmount || '0'),
          reimbursesNote: detail.ReimbursesNote,
          reimbursesPath: detail.ReimbursesPath,
        })),
        reimbursementFiles: detailsArray
          .filter((d: any) => d.ReimbursesPath)
          .map((d: any) => d.ReimbursesPath),
        approvalStatus: item.ApprovalStatus,
        currentApproverId: item.CurrentApproverId,
        approverName: item.currentApprover?.UserName,
        approverEmail: item.currentApprover?.UserEmail,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      };
    });

    logger.info('ReimbursementRepository: Mapped reimbursements', reimbursements);
    return {
      data: reimbursements,
      totalCount: reimbursements.length,
    };
  }

  async getPendingApprovals(page: number = 1, limit: number = 10): Promise<Reimbursement[]> {
    logger.info('ReimbursementRepository: Getting pending reimbursement approvals', { page, limit });
    const response = await this.remoteDataSource.getPendingApprovals(page, limit);

    const reimbursements: Reimbursement[] = response.data.reimbursements.map(item => {
      const detailsArray = item.reimbursesDetails || [];

      return {
        id: item.ReimbursesId,
        userId: item.UserId,
        userName: item.user?.UserName,
        userEmail: item.user?.UserEmail,
        totalAmount: parseFloat(item.TotalReimbursesAmount || '0'),
        projectId: item.ProjectId,
        projectName: item.project?.ProjectName,
        details: detailsArray.map((detail: any) => ({
          reimbursesTypeId: detail.ReimbursesTypeId,
          reimbursesTypeName: detail.reimbursesType?.ReimbursesTypeName,
          reimbursesAmount: parseFloat(detail.ReimbursesAmount || '0'),
          reimbursesNote: detail.ReimbursesNote,
          reimbursesPath: detail.ReimbursesPath,
        })),
        reimbursementFiles: detailsArray
          .filter((d: any) => d.ReimbursesPath)
          .map((d: any) => d.ReimbursesPath),
        approvalStatus: item.ApprovalStatus,
        currentApproverId: item.CurrentApproverId,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      };
    });

    logger.info('ReimbursementRepository: Mapped pending approvals', reimbursements);
    return reimbursements;
  }

  async approveReimbursement(request: ReimbursementApprovalRequest): Promise<Reimbursement> {
    logger.info('ReimbursementRepository: Approving reimbursement', request);
    const response = await this.remoteDataSource.approveReimbursement(request.reimbursementId, request.action);

    const detailsArray = response.data.reimbursesDetails || [];

    const reimbursement: Reimbursement = {
      id: response.data.ReimbursesId,
      userId: response.data.UserId,
      userName: response.data.user?.UserName,
      userEmail: response.data.user?.UserEmail,
      totalAmount: parseFloat(response.data.TotalReimbursesAmount || '0'),
      projectId: response.data.ProjectId,
      projectName: response.data.project?.ProjectName,
      details: detailsArray.map((detail: any) => ({
        reimbursesTypeId: detail.ReimbursesTypeId,
        reimbursesTypeName: detail.reimbursesType?.ReimbursesTypeName,
        reimbursesAmount: parseFloat(detail.ReimbursesAmount || '0'),
        reimbursesNote: detail.ReimbursesNote,
        reimbursesPath: detail.ReimbursesPath,
      })),
      reimbursementFiles: detailsArray
        .filter((d: any) => d.ReimbursesPath)
        .map((d: any) => d.ReimbursesPath),
      approvalStatus: response.data.ApprovalStatus,
      currentApproverId: response.data.CurrentApproverId,
      createdAt: response.data.createdAt,
      updatedAt: response.data.updatedAt,
    };

    logger.info('ReimbursementRepository: Approved reimbursement', reimbursement);
    return reimbursement;
  }
}
