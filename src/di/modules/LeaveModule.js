import {LeaveRemoteDataSource} from '../../data/datasources/remote/LeaveRemoteDataSource';
import {LeaveRepository} from '../../data/repositories/LeaveRepository';
import {GetLeaveTypesUseCase} from '../../core/usecases/leave/GetLeaveTypesUseCase';
import {CreateLeaveRequestUseCase} from '../../core/usecases/leave/CreateLeaveRequestUseCase';
import {GetMyLeaveRequestsUseCase} from '../../core/usecases/leave/GetMyLeaveRequestsUseCase';
import {GetLeaveRequestByIdUseCase} from '../../core/usecases/leave/GetLeaveRequestByIdUseCase';
import {GetPendingLeaveApprovalsUseCase} from '../../core/usecases/leave/GetPendingLeaveApprovalsUseCase';
import {ApproveLeaveRequestUseCase} from '../../core/usecases/leave/ApproveLeaveRequestUseCase';
import {GetApprovedLeaveUseCase} from '../../core/usecases/leave/GetApprovedLeaveUseCase';
import {Logger} from '../../infrastructure/logger/Logger';

export class LeaveModule {
  static register(container) {
    Logger.info('📦 Registering LeaveModule...');

    // Register Remote Data Source
    container.register('LeaveRemoteDataSource', () => {
      const httpClient = container.resolve('HttpClient');
      return new LeaveRemoteDataSource(httpClient);
    });

    // Register Repository
    container.register('LeaveRepository', () => {
      const remoteDataSource = container.resolve('LeaveRemoteDataSource');
      return new LeaveRepository(remoteDataSource);
    });

    // Register Use Cases
    container.register('GetLeaveTypesUseCase', () => {
      const repository = container.resolve('LeaveRepository');
      return new GetLeaveTypesUseCase(repository);
    });

    container.register('CreateLeaveRequestUseCase', () => {
      const repository = container.resolve('LeaveRepository');
      return new CreateLeaveRequestUseCase(repository);
    });

    container.register('GetMyLeaveRequestsUseCase', () => {
      const repository = container.resolve('LeaveRepository');
      return new GetMyLeaveRequestsUseCase(repository);
    });

    container.register('GetLeaveRequestByIdUseCase', () => {
      const repository = container.resolve('LeaveRepository');
      return new GetLeaveRequestByIdUseCase(repository);
    });

    container.register('GetPendingLeaveApprovalsUseCase', () => {
      Logger.debug('🔧 Creating GetPendingLeaveApprovalsUseCase');
      const repository = container.resolve('LeaveRepository');
      return new GetPendingLeaveApprovalsUseCase(repository);
    });

    container.register('ApproveLeaveRequestUseCase', () => {
      Logger.debug('🔧 Creating ApproveLeaveRequestUseCase');
      const repository = container.resolve('LeaveRepository');
      return new ApproveLeaveRequestUseCase(repository);
    });

    container.register('GetApprovedLeaveUseCase', () => {
      Logger.debug('🔧 Creating GetApprovedLeaveUseCase');
      const repository = container.resolve('LeaveRepository');
      return new GetApprovedLeaveUseCase(repository);
    });

    Logger.info('✅ LeaveModule registered successfully');
  }
}
