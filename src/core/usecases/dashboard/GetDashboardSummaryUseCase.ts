import { IDashboardRepository } from '../../repositories/IDashboardRepository';
import { DashboardResponse } from '../../entities/Dashboard';

export class GetDashboardSummaryUseCase {
  constructor(private dashboardRepository: IDashboardRepository) {}

  async execute(): Promise<DashboardResponse> {
    return await this.dashboardRepository.getDashboardSummary();
  }
}
