import { IAuthRepository } from '../../repositories/IAuthRepository';
import { AuthResponse, RegisterData } from '../../entities/Auth';

export class RegisterUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(data: RegisterData): Promise<AuthResponse> {
    // Validation
    if (!data.email || !data.password || !data.name || !data.roleId) {
      throw new Error('Semua field wajib diisi');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      throw new Error('Format email tidak valid');
    }

    if (data.password.length < 6) {
      throw new Error('Password minimal 6 karakter');
    }

    // Execute
    return await this.authRepository.register(data);
  }
}