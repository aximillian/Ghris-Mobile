import { Container } from '../container';
import { ProjectRemoteDataSource } from '../../data/datasources/remote/ProjectRemoteDataSource';
import { ProjectRepository } from '../../data/repositories/ProjectRepository';
import { GetActiveProjectUseCase } from '../../core/usecases/project/GetActiveProjectUseCase';
import { HttpClient } from '../../infrastructure/http/HttpClient';

export function registerProjectModule(container: Container) {
  // Get HttpClient from container
  const httpClient = container.resolve<HttpClient>('HttpClient');

  // Register DataSource
  container.register(
    'ProjectRemoteDataSource',
    () => new ProjectRemoteDataSource(httpClient)
  );

  // Register Repository
  container.register('ProjectRepository', () => {
    const remoteDataSource = container.resolve<ProjectRemoteDataSource>(
      'ProjectRemoteDataSource'
    );
    return new ProjectRepository(remoteDataSource);
  });

  // Register Use Cases
  container.register('GetActiveProjectUseCase', () => {
    const repository = container.resolve<ProjectRepository>('ProjectRepository');
    return new GetActiveProjectUseCase(repository);
  });
}
