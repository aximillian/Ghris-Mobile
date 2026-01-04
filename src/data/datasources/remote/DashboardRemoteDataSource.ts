import { HttpClient } from '../../../infrastructure/http/HttpClient';
import { Logger } from '../../../infrastructure/logger/Logger';

export interface DashboardSummaryResponseDTO {
  success: boolean;
  message: string;
  data: {
    attendance: any[];
    reimbursement: any[];
    leave: any[];
    summary: {
      attendanceApprovedLead: number;
      reimbursementApprovedHR: number;
      leaveApprovedHR: number;
    };
  };
  timestamp: string;
}

export class DashboardRemoteDataSource {
  constructor(private httpClient: HttpClient) {}

  async getDashboardSummary(): Promise<DashboardSummaryResponseDTO> {
    try {
      Logger.info('📡 DashboardRemoteDataSource.getDashboardSummary');
      
      const response = await this.httpClient.post<DashboardSummaryResponseDTO>(
        '/dashboard/mobile',
        {}
      );
      
      Logger.info('✅ Dashboard summary fetched:', response);
      return response;
    } catch (error: any) {
      Logger.error('❌ DashboardRemoteDataSource.getDashboardSummary error:', error);
      throw error;
    }
  }
}
