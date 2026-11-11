import {ReimbursementRemoteDataSource} from "../../data/datasources/remote/ReimbursementRemoteDataSource";
import {ReimbursementRepository} from "../../data/repositories/ReimbursementRepository";
import {GetReimbursementTypesUseCase} from "../../core/usecases/reimbursement/GetReimbursementTypesUseCase";
import {CreateReimbursementUseCase} from "../../core/usecases/reimbursement/CreateReimbursementUseCase";
import {UpdateReimbursementUseCase} from "../../core/usecases/reimbursement/UpdateReimbursementUseCase";
import {DeleteReimbursementUseCase} from "../../core/usecases/reimbursement/DeleteReimbursementUseCase";
import {GetMyReimbursementsUseCase} from "../../core/usecases/reimbursement/GetMyReimbursementsUseCase";
import {GetPendingReimbursementApprovalsUseCase} from "../../core/usecases/reimbursement/GetPendingReimbursementApprovalsUseCase";
import {ApproveReimbursementUseCase} from "../../core/usecases/reimbursement/ApproveReimbursementUseCase";

export class ReimbursementModule {
  static register(container) {
    // Register Remote Data Source
    container.register("ReimbursementRemoteDataSource", () => {
      const httpClient = container.resolve("HttpClient");
      return new ReimbursementRemoteDataSource(httpClient);
    });

    // Register Repository
    container.register("ReimbursementRepository", () => {
      const remoteDataSource = container.resolve(
        "ReimbursementRemoteDataSource",
      );
      return new ReimbursementRepository(remoteDataSource);
    });

    // Register Use Cases
    container.register("GetReimbursementTypesUseCase", () => {
      const repository = container.resolve("ReimbursementRepository");
      return new GetReimbursementTypesUseCase(repository);
    });

    container.register("CreateReimbursementUseCase", () => {
      const repository = container.resolve("ReimbursementRepository");
      return new CreateReimbursementUseCase(repository);
    });

    container.register("UpdateReimbursementUseCase", () => {
      const repository = container.resolve("ReimbursementRepository");
      return new UpdateReimbursementUseCase(repository);
    });

    container.register("DeleteReimbursementUseCase", () => {
      const repository = container.resolve("ReimbursementRepository");
      return new DeleteReimbursementUseCase(repository);
    });

    container.register("GetMyReimbursementsUseCase", () => {
      const repository = container.resolve("ReimbursementRepository");
      return new GetMyReimbursementsUseCase(repository);
    });

    container.register("GetPendingReimbursementApprovalsUseCase", () => {
      const repository = container.resolve("ReimbursementRepository");
      return new GetPendingReimbursementApprovalsUseCase(repository);
    });

    container.register("ApproveReimbursementUseCase", () => {
      const repository = container.resolve("ReimbursementRepository");
      return new ApproveReimbursementUseCase(repository);
    });
  }
}
