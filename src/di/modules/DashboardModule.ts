import { Container } from '../container';
import { DashboardRemoteDataSource } from '../../data/datasources/remote/DashboardRemoteDataSource';
import { DashboardRepository } from '../../data/repositories/DashboardRepository';
import { GetDashboardSummaryUseCase } from '../../core/usecases/dashboard/GetDashboardSummaryUseCase';
import { HttpClient } from '../../infrastructure/http/HttpClient';

export function registerDashboardModule(container: Container) {
  // Get HttpClient from container
  const httpClient = container.resolve<HttpClient>('HttpClient');

  // Register DataSource
  container.register(
    'DashboardRemoteDataSource',
    () => new DashboardRemoteDataSource(httpClient)
  );

  // Register Repository
  container.register('DashboardRepository', () => {
    const remoteDataSource = container.resolve<DashboardRemoteDataSource>(
      'DashboardRemoteDataSource'
    );
    return new DashboardRepository(remoteDataSource);
  });

  // Register Use Cases
  container.register('GetDashboardSummaryUseCase', () => {
    const repository = container.resolve<DashboardRepository>('DashboardRepository');
    return new GetDashboardSummaryUseCase(repository);
  });
}
