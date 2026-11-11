import {AppError} from "../../infrastructure/error/AppError";
import {Logger} from "../../infrastructure/logger/Logger";

export class FeedbackRepository {
  constructor(remoteDataSource) {
    this.remoteDataSource = remoteDataSource;
    Logger.info("📦 FeedbackRepository initialized");
  }

  async getTeamMembers() {
    try {
      Logger.info("📋 FeedbackRepository.getTeamMembers");
      const response = await this.remoteDataSource.getTeamMembers();

      if (!response.success) {
        throw new AppError(
          response.message || "Failed to fetch team members",
          500,
        );
      }

      return response.data.data;
    } catch (error) {
      Logger.error("❌ FeedbackRepository.getTeamMembers error:", error);

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(
        error?.message || "Failed to fetch team members",
        error?.statusCode || 500,
      );
    }
  }

  // Daftar penilaian yang pernah dikirim Lead ini, hanya baca.
  async getMyAssessments(page = 1, limit = 10) {
    try {
      const response = await this.remoteDataSource.getMyAssessments(
        page,
        limit,
      );
      if (!response.success) {
        throw new AppError(
          response.message || "Failed to fetch assessments",
          500,
        );
      }

      const rows = response.data.data || [];
      return {
        data: rows.map(row => ({
          id: row.AssessmentId,
          employeeName: row.employee?.UserName,
          projectName: row.project?.ProjectName,
          periodStart: row.PeriodStart,
          periodEnd: row.PeriodEnd,
          assessmentDate: row.AssessmentDate,
          scoreTargetSuitability: row.ScoreTargetSuitability,
          scoreReliability: row.ScoreReliability,
          scoreDocumentationQuality: row.ScoreDocumentationQuality,
          scoreResponseSpeed: row.ScoreResponseSpeed,
          scoreDeadlineAccuracy: row.ScoreDeadlineAccuracy,
          scoreEmergencyHandling: row.ScoreEmergencyHandling,
          scoreCommunicationClarity: row.ScoreCommunicationClarity,
          scoreInitiative: row.ScoreInitiative,
          scoreAttitudeEthics: row.ScoreAttitudeEthics,
          recommendation: row.Recommendation,
          mainStrengths: row.MainStrengths,
          improvementAreas: row.ImprovementAreas,
        })),
        totalPages: response.data.totalPages || 1,
      };
    } catch (error) {
      Logger.error("❌ FeedbackRepository.getMyAssessments error:", error);
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError(
        error?.message || "Failed to fetch assessments",
        error?.statusCode || 500,
      );
    }
  }

  async createAssessment(request) {
    try {
      Logger.info("📝 FeedbackRepository.createAssessment:", request.userId);

      const dto = {
        UserId: request.userId,
        ProjectId: request.projectId,
        ScoreTargetSuitability: request.scoreTargetSuitability,
        ScoreReliability: request.scoreReliability,
        ScoreDocumentationQuality: request.scoreDocumentationQuality,
        ScoreResponseSpeed: request.scoreResponseSpeed,
        ScoreDeadlineAccuracy: request.scoreDeadlineAccuracy,
        ScoreEmergencyHandling: request.scoreEmergencyHandling,
        ScoreCommunicationClarity: request.scoreCommunicationClarity,
        ScoreInitiative: request.scoreInitiative,
        ScoreAttitudeEthics: request.scoreAttitudeEthics,
        Recommendation: request.recommendation,
        MainStrengths: request.mainStrengths,
        ImprovementAreas: request.improvementAreas,
      };

      const response = await this.remoteDataSource.createAssessment(dto);

      if (!response.success) {
        throw new AppError(
          response.message || "Failed to create assessment",
          500,
        );
      }

      Logger.info("✅ Assessment created successfully");
    } catch (error) {
      Logger.error("❌ FeedbackRepository.createAssessment error:", error);

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(
        error?.message || "Failed to create assessment",
        error?.statusCode || 500,
      );
    }
  }
}
