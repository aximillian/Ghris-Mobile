import { Container } from '../container';
import { AttendanceRemoteDataSource } from '../../data/datasources/remote/AttendanceRemoteDataSource';
import { AttendanceRepository } from '../../data/repositories/AttendanceRepository';
import { CreateAttendanceUseCase } from '../../core/usecases/attendance/CreateAttendanceUseCase';
import { GetTodayAttendanceUseCase } from '../../core/usecases/attendance/GetTodayAttendanceUseCase';
import { GetMyAttendanceUseCase } from '../../core/usecases/attendance/GetMyAttendanceUseCase';
import { GetPendingApprovalsUseCase } from '../../core/usecases/attendance/GetPendingApprovalsUseCase';
import { ApproveAttendanceUseCase } from '../../core/usecases/attendance/ApproveAttendanceUseCase';
import { HttpClient } from '../../infrastructure/http/HttpClient';

export function registerAttendanceModule(container: Container) {
  // Get HttpClient from container
  const httpClient = container.resolve<HttpClient>('HttpClient');

  // Register DataSource
  container.register(
    'AttendanceRemoteDataSource',
    () => new AttendanceRemoteDataSource(httpClient)
  );

  // Register Repository
  container.register('AttendanceRepository', () => {
    const remoteDataSource = container.resolve<AttendanceRemoteDataSource>(
      'AttendanceRemoteDataSource'
    );
    return new AttendanceRepository(remoteDataSource);
  });

  // Register Use Cases
  container.register('CreateAttendanceUseCase', () => {
    const repository = container.resolve<AttendanceRepository>('AttendanceRepository');
    return new CreateAttendanceUseCase(repository);
  });

  container.register('GetTodayAttendanceUseCase', () => {
    const repository = container.resolve<AttendanceRepository>('AttendanceRepository');
    return new GetTodayAttendanceUseCase(repository);
  });

  container.register('GetMyAttendanceUseCase', () => {
    const repository = container.resolve<AttendanceRepository>('AttendanceRepository');
    return new GetMyAttendanceUseCase(repository);
  });

  container.register('GetPendingApprovalsUseCase', () => {
    const repository = container.resolve<AttendanceRepository>('AttendanceRepository');
    return new GetPendingApprovalsUseCase(repository);
  });

  container.register('ApproveAttendanceUseCase', () => {
    const repository = container.resolve<AttendanceRepository>('AttendanceRepository');
    return new ApproveAttendanceUseCase(repository);
  });
}
