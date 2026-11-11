import {Logger} from "../../../infrastructure/logger/Logger";

const logger = Logger;

export class ReimbursementRemoteDataSource {
  constructor(httpClient) {
    this.httpClient = httpClient;
  }

  async getReimbursementTypes(isActive) {
    logger.info("ReimbursementRemoteDataSource: Getting reimbursement types", {
      isActive,
    });
    const response = await this.httpClient.post(
      "/master/reimburse-types/list-mo",
      {isActive},
    );
    logger.info(
      "ReimbursementRemoteDataSource: Reimbursement types response",
      response,
    );
    return response;
  }

  async createReimbursement(formData) {
    logger.info(
      "ReimbursementRemoteDataSource: Creating reimbursement",
      formData,
    );
    const response = await this.httpClient.post("/reimburse/create", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    logger.info(
      "ReimbursementRemoteDataSource: Create reimbursement response",
      response,
    );
    return response;
  }

  async updateReimbursement(formData) {
    logger.info(
      "ReimbursementRemoteDataSource: Updating reimbursement",
      formData,
    );
    const response = await this.httpClient.post("/reimburse/update", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    logger.info(
      "ReimbursementRemoteDataSource: Update reimbursement response",
      response,
    );
    return response;
  }

  async deleteReimbursement(reimbursementId) {
    logger.info("ReimbursementRemoteDataSource: Deleting reimbursement", {
      reimbursementId,
    });
    const response = await this.httpClient.post("/reimburse/delete", {
      ReimbursesId: reimbursementId,
    });
    logger.info(
      "ReimbursementRemoteDataSource: Delete reimbursement response",
      response,
    );
    return response;
  }

  async getMyReimbursements(page = 1, limit = 10) {
    logger.info("ReimbursementRemoteDataSource: Getting my reimbursements", {
      page,
      limit,
    });
    const response = await this.httpClient.post(
      "/reimburse/my-reimbursements",
      {page, limit},
    );
    logger.info(
      "ReimbursementRemoteDataSource: My reimbursements response",
      response,
    );
    return response;
  }

  async getPendingApprovals(page = 1, limit = 10) {
    logger.info(
      "ReimbursementRemoteDataSource: Getting pending reimbursement approvals",
      {page, limit},
    );
    const response = await this.httpClient.post(
      "/reimburse/pending-lead-approval",
      {page, limit},
    );
    logger.info(
      "ReimbursementRemoteDataSource: Pending approvals response",
      response,
    );
    return response;
  }

  async approveReimbursement(
    reimbursementId,
    action,
    notes,
    expectedUpdatedAt,
  ) {
    logger.info("ReimbursementRemoteDataSource: Approving reimbursement", {
      reimbursementId,
      action,
    });
    const response = await this.httpClient.post("/reimburse/approve-lead", {
      ReimbursesId: reimbursementId,
      action,
      notes,
      // Versi yang dilihat Lead; berubah sejak itu → server menolak 409.
      ExpectedUpdatedAt: expectedUpdatedAt,
    });
    logger.info("ReimbursementRemoteDataSource: Approve response", response);
    return response;
  }
}
