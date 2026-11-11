const SCORE_FIELDS = [
  "scoreTargetSuitability",
  "scoreReliability",
  "scoreDocumentationQuality",
  "scoreResponseSpeed",
  "scoreDeadlineAccuracy",
  "scoreEmergencyHandling",
  "scoreCommunicationClarity",
  "scoreInitiative",
  "scoreAttitudeEthics",
];

export class CreateAssessmentUseCase {
  constructor(feedbackRepository) {
    this.feedbackRepository = feedbackRepository;
  }

  async execute(request) {
    // periodStart TIDAK diminta dari Lead — dihitung otomatis backend
    // (lanjut dari penilaian terakhir, atau dari tanggal TK bergabung project
    // kalau ini penilaian pertama).
    if (!request.userId || !request.projectId) {
      throw new Error("All fields are required");
    }

    for (const field of SCORE_FIELDS) {
      const value = request[field];
      if (!Number.isInteger(value) || value < 1 || value > 5) {
        throw new Error("All scores must be rated between 1 and 5");
      }
    }

    if (!["yes", "no", "needs_evaluation"].includes(request.recommendation)) {
      throw new Error("Recommendation is required");
    }

    if (
      !request.mainStrengths ||
      !request.mainStrengths.trim() ||
      !request.improvementAreas ||
      !request.improvementAreas.trim()
    ) {
      throw new Error("Main strengths and improvement areas are required");
    }

    return await this.feedbackRepository.createAssessment(request);
  }
}
