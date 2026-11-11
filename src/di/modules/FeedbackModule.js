import {FeedbackRemoteDataSource} from "../../data/datasources/remote/FeedbackRemoteDataSource";
import {FeedbackRepository} from "../../data/repositories/FeedbackRepository";
import {GetTeamMembersUseCase} from "../../core/usecases/feedback/GetTeamMembersUseCase";
import {CreateAssessmentUseCase} from "../../core/usecases/feedback/CreateAssessmentUseCase";
import {GetMyAssessmentsUseCase} from "../../core/usecases/feedback/GetMyAssessmentsUseCase";
import {Logger} from "../../infrastructure/logger/Logger";

export class FeedbackModule {
  static register(container) {
    Logger.info("📦 Registering Feedback Module...");

    // Data Sources
    if (!container.has("FeedbackRemoteDataSource")) {
      container.register(
        "FeedbackRemoteDataSource",
        () => new FeedbackRemoteDataSource(container.get("HttpClient")),
      );
    }

    // Repositories
    if (!container.has("FeedbackRepository")) {
      container.register(
        "FeedbackRepository",
        () => new FeedbackRepository(container.get("FeedbackRemoteDataSource")),
      );
    }

    // Use Cases
    if (!container.has("GetTeamMembersUseCase")) {
      container.register(
        "GetTeamMembersUseCase",
        () => new GetTeamMembersUseCase(container.get("FeedbackRepository")),
      );
    }

    if (!container.has("CreateAssessmentUseCase")) {
      container.register(
        "CreateAssessmentUseCase",
        () => new CreateAssessmentUseCase(container.get("FeedbackRepository")),
      );
    }

    if (!container.has("GetMyAssessmentsUseCase")) {
      container.register(
        "GetMyAssessmentsUseCase",
        () => new GetMyAssessmentsUseCase(container.get("FeedbackRepository")),
      );
    }

    Logger.info("✅ Feedback Module registered successfully");
  }
}
