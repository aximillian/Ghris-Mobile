export class RegisterUseCase {
  constructor(authRepository) {
    this.authRepository = authRepository;
  }

  async execute(data) {
    // Validation
    if (
      !data.email ||
      !data.password ||
      !data.name ||
      !data.address ||
      !data.roleId
    ) {
      throw new Error("All fields are required");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      throw new Error("Invalid email format");
    }

    if (data.password.length < 8) {
      throw new Error("Password must be at least 8 characters");
    }

    // Execute
    return await this.authRepository.register(data);
  }
}
