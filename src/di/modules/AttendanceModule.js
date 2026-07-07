import {AttendanceRemoteDataSource} from '../../data/datasources/remote/AttendanceRemoteDataSource';
import {AttendanceRepository} from '../../data/repositories/AttendanceRepository';
import {CreateAttendanceUseCase} from '../../core/usecases/attendance/CreateAttendanceUseCase';
import {GetTodayAttendanceUseCase} from '../../core/usecases/attendance/GetTodayAttendanceUseCase';
import {GetMyAttendanceUseCase} from '../../core/usecases/attendance/GetMyAttendanceUseCase';
import {GetPendingApprovalsUseCase} from '../../core/usecases/attendance/GetPendingApprovalsUseCase';
import {ApproveAttendanceUseCase} from '../../core/usecases/attendance/ApproveAttendanceUseCase';
import {UpdateAttendanceUseCase} from '../../core/usecases/attendance/UpdateAttendanceUseCase';
import {DeleteAttendanceUseCase} from '../../core/usecases/attendance/DeleteAttendanceUseCase';
import {GetAttendanceByIdUseCase} from '../../core/usecases/attendance/GetAttendanceByIdUseCase';
import {GetApprovedAttendanceUseCase} from '../../core/usecases/attendance/GetApprovedAttendanceUseCase';

export class AttendanceModule {
  static register(container) {
    // Get HttpClient from container
    const httpClient = container.resolve('HttpClient');

    // Register DataSource
    container.register(
      'AttendanceRemoteDataSource',
      () => new AttendanceRemoteDataSource(httpClient),
    );

    // Register Repository
    container.register('AttendanceRepository', () => {
      const remoteDataSource = container.resolve('AttendanceRemoteDataSource');
      return new AttendanceRepository(remoteDataSource);
    });

    // Register Use Cases
    container.register('CreateAttendanceUseCase', () => {
      const repository = container.resolve('AttendanceRepository');
      return new CreateAttendanceUseCase(repository);
    });

    container.register('GetTodayAttendanceUseCase', () => {
      const repository = container.resolve('AttendanceRepository');
      return new GetTodayAttendanceUseCase(repository);
    });

    container.register('GetMyAttendanceUseCase', () => {
      const repository = container.resolve('AttendanceRepository');
      return new GetMyAttendanceUseCase(repository);
    });

    container.register('GetPendingApprovalsUseCase', () => {
      const repository = container.resolve('AttendanceRepository');
      return new GetPendingApprovalsUseCase(repository);
    });

    container.register('ApproveAttendanceUseCase', () => {
      const repository = container.resolve('AttendanceRepository');
      return new ApproveAttendanceUseCase(repository);
    });

    container.register('UpdateAttendanceUseCase', () => {
      const repository = container.resolve('AttendanceRepository');
      return new UpdateAttendanceUseCase(repository);
    });

    container.register('DeleteAttendanceUseCase', () => {
      const repository = container.resolve('AttendanceRepository');
      return new DeleteAttendanceUseCase(repository);
    });

    container.register('GetAttendanceByIdUseCase', () => {
      const repository = container.resolve('AttendanceRepository');
      return new GetAttendanceByIdUseCase(repository);
    });

    container.register('GetApprovedAttendanceUseCase', () => {
      const repository = container.resolve('AttendanceRepository');
      return new GetApprovedAttendanceUseCase(repository);
    });
  }
}
