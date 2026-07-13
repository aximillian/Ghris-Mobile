import {AuthRemoteDataSource} from '../../data/datasources/remote/AuthRemoteDataSource';
import {AuthLocalDataSource} from '../../data/datasources/local/AuthLocalDataSource';
import {AuthRepository} from '../../data/repositories/AuthRepository';
import {LoginUseCase} from '../../core/usecases/auth/LoginUseCase';
import {RegisterUseCase} from '../../core/usecases/auth/RegisterUseCase';
import {LogoutUseCase} from '../../core/usecases/auth/LogoutUseCase';
import {VerifyOtpUseCase} from '../../core/usecases/auth/VerifyOtpUseCase';
import {ResendOtpUseCase} from '../../core/usecases/auth/ResendOtpUseCase';
import {ChangePasswordUseCase} from '../../core/usecases/auth/ChangePasswordUseCase';
import {UpdateUserUseCase} from '../../core/usecases/auth/UpdateUserUseCase';
import {GetMyProfileUseCase} from '../../core/usecases/auth/GetMyProfileUseCase';
import {Logger} from '../../infrastructure/logger/Logger';

export class AuthModule {
  static register(container) {
    // Remote Data Source
    container.register('AuthRemoteDataSource', () => {
      Logger.debug('🔧 Creating AuthRemoteDataSource');
      const httpClient = container.resolve('HttpClient');
      return new AuthRemoteDataSource(httpClient);
    });

    // Local Data Source
    container.register('AuthLocalDataSource', () => {
      Logger.debug('🔧 Creating AuthLocalDataSource');
      return new AuthLocalDataSource();
    });

    // Repository
    container.register('AuthRepository', () => {
      Logger.debug('🔧 Creating AuthRepository');
      const remoteDataSource = container.resolve('AuthRemoteDataSource');
      const localDataSource = container.resolve('AuthLocalDataSource');
      const httpClient = container.resolve('HttpClient');
      return new AuthRepository(remoteDataSource, localDataSource, httpClient);
    });

    // Use Cases
    container.register('LoginUseCase', () => {
      Logger.debug('🔧 Creating LoginUseCase');
      const authRepository = container.resolve('AuthRepository');
      return new LoginUseCase(authRepository);
    });

    container.register('RegisterUseCase', () => {
      Logger.debug('🔧 Creating RegisterUseCase');
      const authRepository = container.resolve('AuthRepository');
      return new RegisterUseCase(authRepository);
    });

    container.register('LogoutUseCase', () => {
      Logger.debug('🔧 Creating LogoutUseCase');
      const authRepository = container.resolve('AuthRepository');
      return new LogoutUseCase(authRepository);
    });

    container.register('VerifyOtpUseCase', () => {
      Logger.debug('🔧 Creating VerifyOtpUseCase');
      const authRepository = container.resolve('AuthRepository');
      return new VerifyOtpUseCase(authRepository);
    });

    container.register('ResendOtpUseCase', () => {
      Logger.debug('🔧 Creating ResendOtpUseCase');
      const authRepository = container.resolve('AuthRepository');
      return new ResendOtpUseCase(authRepository);
    });

    container.register('ChangePasswordUseCase', () => {
      Logger.debug('🔧 Creating ChangePasswordUseCase');
      const authRepository = container.resolve('AuthRepository');
      return new ChangePasswordUseCase(authRepository);
    });

    container.register('UpdateUserUseCase', () => {
      Logger.debug('🔧 Creating UpdateUserUseCase');
      const authRepository = container.resolve('AuthRepository');
      return new UpdateUserUseCase(authRepository);
    });

    container.register('GetMyProfileUseCase', () => {
      Logger.debug('🔧 Creating GetMyProfileUseCase');
      const authRepository = container.resolve('AuthRepository');
      return new GetMyProfileUseCase(authRepository);
    });
  }
}
