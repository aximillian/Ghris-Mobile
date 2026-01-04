import { IRoleRepository } from '../../repositories/IRoleRepository';
import { Role } from '../../entities/Role';

export class GetRolesUseCase {
  constructor(private roleRepository: IRoleRepository) {}

  async execute(): Promise<Role[]> {
    const roles = await this.roleRepository.getRoles();
    
    if (!roles || roles.length === 0) {
      throw new Error('Tidak ada role yang tersedia');
    }

    return roles;
  }
}