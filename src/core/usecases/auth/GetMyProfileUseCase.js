export class GetMyProfileUseCase {
  constructor(authRepository) {
    this.authRepository = authRepository;
  }

  async execute() {
    return this.authRepository.getMyProfile();
  }
}
