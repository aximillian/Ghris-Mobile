import {Logger} from '../../infrastructure/logger/Logger';

export class DashboardRepository {
  constructor(remoteDataSource) {
    this.remoteDataSource = remoteDataSource;
  }

  async getDashboardSummary() {
    try {
      Logger.info('📊 DashboardRepository.getDashboardSummary');
      const response = await this.remoteDataSource.getDashboardSummary();
      const dashboardData = {
        attendance: response.data.attendance,
        reimbursement: response.data.reimbursement,
        leave: response.data.leave,
        summary: {
          attendanceApprovedLead: response.data.summary.attendanceApprovedLead,
          reimbursementApprovedHR:
            response.data.summary.reimbursementApprovedHR,
          leaveApprovedHR: response.data.summary.leaveApprovedHR,
        },
      };
      Logger.info('✅ Dashboard summary retrieved successfully');
      return dashboardData;
    } catch (error) {
      Logger.error('❌ DashboardRepository.getDashboardSummary error:', error);
      throw error;
    }
  }
}
