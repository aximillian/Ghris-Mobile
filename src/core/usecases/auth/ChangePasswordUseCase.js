export class ChangePasswordUseCase {
  constructor(authRepository) {
    this.authRepository = authRepository;
  }

  async execute(oldPassword, newPassword) {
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
