import { Container } from '../container';
import { HttpClient } from '../../infrastructure/http/HttpClient';
import { RoleRemoteDataSource } from '../../data/datasources/remote/RoleRemoteDataSource';
import { RoleRepository } from '../../data/repositories/RoleRepository';
import { GetRolesUseCase } from '../../core/usecases/role/GetRolesUseCase';
import { Logger } from '../../infrastructure/logger/Logger';

export const registerRoleModule = (container: Container) => {
  // Remote Data Source
  container.register('RoleRemoteDataSource', () => {
    Logger.debug('🔧 Creating RoleRemoteDataSource');
    const httpClient = container.resolve<HttpClient>('HttpClient');
    return new RoleRemoteDataSource(httpClient);
  });

  // Repository
  container.register('RoleRepository', () => {
    Logger.debug('🔧 Creating RoleRepository');
    const remoteDataSource = container.resolve<RoleRemoteDataSource>('RoleRemoteDataSource');
    return new RoleRepository(remoteDataSource);
  });

  // Use Cases
  container.register('GetRolesUseCase', () => {
    Logger.debug('🔧 Creating GetRolesUseCase');
    const roleRepository = container.resolve<RoleRepository>('RoleRepository');
    return new GetRolesUseCase(roleRepository);
  });
};