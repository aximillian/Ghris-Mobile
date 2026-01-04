import { ReimbursementType, Reimbursement, ReimbursementCreateRequest, ReimbursementApprovalRequest } from '../entities/Reimbursement';

export interface IReimbursementRepository {
  getReimbursementTypes(isActive: boolean): Promise<ReimbursementType[]>;
  createReimbursement(request: ReimbursementCreateRequest): Promise<Reimbursement>;
  getMyReimbursements(): Promise<{
    data: Reimbursement[];
    totalCount: number;
  }>;
  getPendingApprovals(): Promise<Reimbursement[]>;
  approveReimbursement(request: ReimbursementApprovalRequest): Promise<Reimbursement>;
}
