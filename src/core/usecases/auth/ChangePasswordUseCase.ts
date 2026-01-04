import { IAuthRepository } from '../../repositories/IAuthRepository';

export class ChangePasswordUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(oldPassword: string, newPassword: string): Promise<void> {
    if (!oldPassword || !newPassword) {
      throw new Error('Old password and new password are required');
    }

    if (oldPassword === newPassword) {
      throw new Error('New password must be different from old password');
    }

    if (newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters');
    }

    return this.authRepository.changePassword(oldPassword, newPassword);
  }
}
