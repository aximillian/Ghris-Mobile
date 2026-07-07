export class UpdateUserUseCase {
  constructor(authRepository) {
    this.authRepository = authRepository;
  }

  async execute(data) {
    // Validation
    if (!data.userId) {
      throw new Error('User ID is required');
    }

    if (!data.name || data.name.trim().length === 0) {
      throw new Error('Name is required');
    }

    // Validate phone number format if provided (Indonesian format)
    if (data.phoneNo && data.phoneNo.trim().length > 0) {
      const phoneRegex = /^(\+62|62|0)[0-9]{9,12}$/;
      if (!phoneRegex.test(data.phoneNo)) {
        throw new Error('Invalid phone number format');
      }
    }

    return this.authRepository.updateUser(data);
  }
}
