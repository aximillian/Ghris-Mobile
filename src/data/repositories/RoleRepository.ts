import { IRoleRepository } from '../../core/repositories/IRoleRepository';
import { Role } from '../../core/entities/Role';
import { RoleRemoteDataSource } from '../datasources/remote/RoleRemoteDataSource';

export class RoleRepository implements IRoleRepository {
  constructor(private remoteDataSource: RoleRemoteDataSource) {}

  async getRoles(): Promise<Role[]> {
    console.log('📋 RoleRepository.getRoles');
    const response = await this.remoteDataSource.getRoles();

    const roles = response.data.roles;

    return roles.map(dto => ({
      id: dto.RoleId,
      roleName: dto.RoleName,
      description: dto.Description,
      createdAt: dto.CreatedAt,
      updatedAt: dto.UpdatedAt,
    }));
  }

  async getRoleById(id: string): Promise<Role> {
    console.log('📋 RoleRepository.getRoleById:', id);
    const roles = await this.getRoles();
    const role = roles.find(r => r.id === id);

    if (!role) {
      throw new Error(`Role with ID ${id} not found`);
    }

    return role;
  }

  async getRoleByName(name: string): Promise<Role> {
    console.log('📋 RoleRepository.getRoleByName:', name);
    const roles = await this.getRoles();
    const role = roles.find(r => r.roleName.toLowerCase() === name.toLowerCase());

    if (!role) {
      throw new Error(`Role ${name} not found`);
    }

    return role;
  }
}