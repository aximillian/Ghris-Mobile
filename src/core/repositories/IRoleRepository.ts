import { Role } from '../entities/Role';

export interface IRoleRepository {
  getRoles(): Promise<Role[]>;
  getRoleById(id: string): Promise<Role>;
  getRoleByName(name: string): Promise<Role>;
}