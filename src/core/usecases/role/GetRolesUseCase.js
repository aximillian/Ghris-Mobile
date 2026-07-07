export class GetRolesUseCase {
  constructor(roleRepository) {
    this.roleRepository = roleRepository;
  }

  async execute() {
    const roles = await this.roleRepository.getRoles();
    if (!roles || roles.length === 0) {
      throw new Error("No roles available");
    }

    return roles;
  }
}
