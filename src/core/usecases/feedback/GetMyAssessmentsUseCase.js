// Penilaian yang pernah dikirim Lead yang sedang login.
export class GetMyAssessmentsUseCase {
  constructor(feedbackRepository) {
    this.feedbackRepository = feedbackRepository;
  }

  async execute(page, limit) {
    return await this.feedbackRepository.getMyAssessments(page, limit);
  }
}
