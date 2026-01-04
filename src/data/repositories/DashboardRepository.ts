import { IDashboardRepository } from '../../core/repositories/IDashboardRepository';
import { DashboardResponse } from '../../core/entities/Dashboard';
import { DashboardRemoteDataSource } from '../datasources/remote/DashboardRemoteDataSource';
import { Logger } from '../../infrastructure/logger/Logger';

export class DashboardRepository implements IDashboardRepository {
  constructor(private remoteDataSource: DashboardRemoteDataSource) {}

  async getDashboardSummary(): Promise<DashboardResponse> {
    try {
      Logger.info('📊 DashboardRepository.getDashboardSummary');
      
      const response = await this.remoteDataSource.getDashboardSummary();
      
      const dashboardData: DashboardResponse = {
        attendance: response.data.attendance,
        reimbursement: response.data.reimbursement,
        leave: response.data.leave,
        summary: {
          attendanceApprovedLead: response.data.summary.attendanceApprovedLead,
          reimbursementApprovedHR: response.data.summary.reimbursementApprovedHR,
          leaveApprovedHR: response.data.summary.leaveApprovedHR,
        },
      };
      
      Logger.info('✅ Dashboard summary retrieved successfully');
      return dashboardData;
    } catch (error: any) {
      Logger.error('❌ DashboardRepository.getDashboardSummary error:', error);
      throw error;
    }
  }
}
