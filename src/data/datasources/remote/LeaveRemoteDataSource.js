import {Logger} from "../../../infrastructure/logger/Logger";

const logger = Logger;

export class LeaveRemoteDataSource {
  constructor(httpClient) {
    this.httpClient = httpClient;
  }

  async getLeaveTypes(isActive) {
    logger.info("LeaveRemoteDataSource: Getting leave types", {isActive});
    const response = await this.httpClient.post("/master/leave-types/list-mo", {
      isActive,
    });
    logger.info("LeaveRemoteDataSource: Leave types response", response);
    return response;
  }

  async createLeaveRequest(formData) {
    logger.info("LeaveRemoteDataSource: Creating leave request", formData);
    const response = await this.httpClient.post(
      "/leave-request/create",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
    logger.info(
      "LeaveRemoteDataSource: Create leave request response",
      response,
    );
    return response;
  }

  async updateLeaveRequest(payload) {
    // Backend /leave-request/update tidak pakai multer (tidak bisa ganti
    // attachment) — kirim JSON biasa, bukan multipart/form-data.
    logger.info("LeaveRemoteDataSource: Updating leave request", payload);
    const response = await this.httpClient.post(
      "/leave-request/update",
      payload,
    );
    logger.info(
      "LeaveRemoteDataSource: Update leave request response",
      response,
    );
    return response;
  }

  async deleteLeaveRequest(leaveRequestId) {
    logger.info("LeaveRemoteDataSource: Deleting leave request", {
      leaveRequestId,
    });
    const response = await this.httpClient.post("/leave-request/delete", {
      LeaveRequestId: leaveRequestId,
    });
    logger.info(
      "LeaveRemoteDataSource: Delete leave request response",
      response,
    );
    return response;
  }

  // Ringkasan pemakaian cuti sendiri tahun berjalan.
  async getUsageSummary() {
    const response = await this.httpClient.post(
      "/leave-request/usage-summary",
      {},
    );
    return response;
  }

  // Batalkan cuti sendiri yang sudah final; alasan wajib.
  async cancelLeaveRequest(leaveRequestId, notes) {
    logger.info("LeaveRemoteDataSource: Cancelling leave request", {
      leaveRequestId,
    });
    const response = await this.httpClient.post("/leave-request/cancel", {
      LeaveRequestId: leaveRequestId,
      notes,
    });
    return response;
  }

  async getMyLeaveRequests(page = 1, limit = 10) {
    logger.info("LeaveRemoteDataSource: Getting my leave requests", {
      page,
      limit,
    });
    const response = await this.httpClient.post("/leave-request/my-requests", {
      page,
      limit,
    });
    logger.info("LeaveRemoteDataSource: My leave requests response", response);
    return response;
  }

  async getPendingApprovals(page, limit) {
    logger.info("📡 LeaveRemoteDataSource.getPendingApprovals", {page, limit});
    const response = await this.httpClient.post(
      "/leave-request/pending-lead-approval",
      {page, limit},
    );
    logger.info(
      "✅ Pending leave approvals fetched:",
      response.data.leaveRequests.length,
      "items",
    );
    return response;
  }

  async approveLeaveRequest(leaveRequestId, action, notes, expectedUpdatedAt) {
    logger.info("📡 LeaveRemoteDataSource.approveLeaveRequest", {
      leaveRequestId,
      action,
    });
    const response = await this.httpClient.post("/leave-request/approve-lead", {
      LeaveRequestId: leaveRequestId,
      action,
      notes,
      // Versi yang dilihat Lead; berubah sejak itu → server menolak 409.
      ExpectedUpdatedAt: expectedUpdatedAt,
    });
    logger.info("✅ Leave request", action, "successfully");
    return response;
  }

  async getLeaveRequestById(leaveRequestId) {
    logger.info("LeaveRemoteDataSource: Getting leave request by ID", {
      leaveRequestId,
    });
    const response = await this.httpClient.post("/leave-request/detail", {
      LeaveRequestId: leaveRequestId,
    });
    logger.info("LeaveRemoteDataSource: Leave request response", response);
    return response;
  }

  async getApprovedLeave(page, limit) {
    logger.info("📡 LeaveRemoteDataSource.getApprovedLeave", {page, limit});
    const response = await this.httpClient.post(
      "/leave-request/non-pending-list",
      {page, limit},
    );
    logger.info(
      "✅ Approved leave requests fetched:",
      response.data.leaveRequests.length,
      "items",
    );
    return response;
  }
}
