export interface ReimbursementType {
  id: string;
  name: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReimbursementDetail {
  reimbursesTypeId: string;
  reimbursesTypeName?: string;
  reimbursesAmount: number;
  reimbursesNote: string;
  reimbursesPath?: string;
}

export interface Reimbursement {
  id?: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  totalAmount?: number;
  projectId?: string;
  projectName?: string;
  details: ReimbursementDetail[];
  reimbursementFiles?: string[];
  approvalStatus?: string;
  currentApproverId?: string;
  approverName?: string;
  approverEmail?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReimbursementCreateRequest {
  details: ReimbursementDetail[];
  reimbursementFiles?: any[]; // File objects
}

export interface ReimbursementApprovalRequest {
  reimbursementId: string;
  action: 'approve' | 'reject';
}
