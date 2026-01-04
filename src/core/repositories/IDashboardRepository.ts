import { DashboardResponse } from '../entities/Dashboard';

export interface IDashboardRepository {
  getDashboardSummary(): Promise<DashboardResponse>;
}
