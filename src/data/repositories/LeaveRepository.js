import {Logger} from "../../infrastructure/logger/Logger";
import {
  resolveRejectionLevel,
  resolveRejectionNotes,
} from "../../shared/utils/StatusBadgeHelper";

const logger = Logger;

// Maps a raw leave-request item (PascalCase API DTO) to the domain entity.
// Optional relations (leaveType/currentApprover/user/project) resolve to
// undefined when absent in the response.
//
// Backend menyimpan cuti per-hari (tabel Leave_Request_Day, alias 'days'),
// bukan single date range — LeaveRequestStart/End sudah tidak ada di backend.
// `days` adalah daftar lengkap tanggal terpilih (bisa non-contiguous);
// leaveRequestStart/End di sini cuma ringkasan (tanggal ter-awal/ter-akhir).
const mapLeaveRequest = item => {
  const days = Array.isArray(item.days)
    ? item.days.map(d => d.LeaveDate).sort()
    : [];

  return {
    id: item.LeaveRequestId,
    leaveTypeId: item.LeaveTypeId,
    leaveTypeName: item.leaveType?.LeaveTypeName,
    days,
    daysCount: days.length,
    leaveRequestStart: days[0],
    leaveRequestEnd: days[days.length - 1],
    leaveRequestReason: item.LeaveRequestReason,
    leaveFile: item.LeaveRequestPath,
    approvalStatus: item.ApprovalStatus,
    // 'lead' | 'hr' | null — cuma terisi kalau approvalStatus === 'rejected'.
    rejectionLevel: resolveRejectionLevel(item.approvals),
    rejectionNotes: resolveRejectionNotes(item.approvals),
    currentApproverId: item.CurrentApproverId,
    // §2.4 (OPEN-34): TK hanya melihat PERAN penyetuju ("Lead"/"HR").
    approverRole: item.currentApprover?.role?.RoleName,
    userName: item.user?.UserName,
    userEmail: item.user?.UserEmail,
    // TK nonaktif: pengajuan ditahan, tidak bisa diputuskan (Lead/HR).
    isOnHold: item.user?.IsActive === false,
    // Hanya terisi di detail milik sendiri: cuti final yang belum dimulai.
    canCancel: item.CanCancel === true,
    projectId: item.ProjectId,
    projectName: item.project?.ProjectName,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
};

export class LeaveRepository {
  constructor(remoteDataSource) {
    this.remoteDataSource = remoteDataSource;
  }

  async getLeaveTypes(isActive) {
    logger.info("LeaveRepository: Getting leave types", {isActive});
    const response = await this.remoteDataSource.getLeaveTypes(isActive);

    const rawItems = Array.isArray(response?.data) ? response.data : [];

    const leaveTypes = rawItems
      .map(item => {
        const id = item?.LeaveTypeId ?? item?.leaveTypeId ?? item?.id;
        const name = item?.LeaveTypeName ?? item?.leaveTypeName ?? item?.name;

        if (id === undefined || id === null || !name) {
          return null;
        }

        return {
          id: String(id),
          name: String(name),
          limit: Number(item?.LimitLeaveType ?? item?.limit ?? 0),
          year: Number(
            item?.YearLeaveType ?? item?.year ?? new Date().getFullYear(),
          ),
          isActive: item?.IsActive ?? item?.isActive ?? true,
          createdAt: item?.createdAt,
          updatedAt: item?.updatedAt,
        };
      })
      .filter(item => Boolean(item));

    logger.info("LeaveRepository: Mapped leave types", leaveTypes);
    return leaveTypes;
  }

  async createLeaveRequest(request) {
    logger.info("LeaveRepository: Creating leave request", request);

    const formData = new FormData();
    formData.append("LeaveTypeId", request.leaveTypeId);
    // Backend mengharapkan `days`: array tanggal ("YYYY-MM-DD"), bukan
    // date range. FormData mengirim semuanya sebagai string, dan backend
    // (normalizeLeaveDays) sudah menangani JSON.parse untuk string ini.
    formData.append("days", JSON.stringify(request.days));
    formData.append("LeaveRequestReason", request.leaveRequestReason);

    if (request.leaveFile) {
      formData.append("leaveFile", request.leaveFile);
    }

    const response = await this.remoteDataSource.createLeaveRequest(formData);

    const leaveRequest = mapLeaveRequest(response.data);

    logger.info("LeaveRepository: Created leave request", leaveRequest);
    return leaveRequest;
  }

  async updateLeaveRequest(request) {
    logger.info("LeaveRepository: Updating leave request", request);

    // Backend tidak mendukung ganti attachment saat update (lihat catatan di
    // LeaveRemoteDataSource) — hanya LeaveTypeId/days/reason yang dikirim.
    const payload = {
      LeaveRequestId: request.id,
      LeaveTypeId: request.leaveTypeId,
      days: request.days,
      LeaveRequestReason: request.leaveRequestReason,
    };

    const response = await this.remoteDataSource.updateLeaveRequest(payload);

    const leaveRequest = mapLeaveRequest(response.data.leaveRequest);

    logger.info("LeaveRepository: Updated leave request", leaveRequest);
    return leaveRequest;
  }

  async deleteLeaveRequest(leaveRequestId) {
    logger.info("LeaveRepository: Deleting leave request", {leaveRequestId});
    await this.remoteDataSource.deleteLeaveRequest(leaveRequestId);
    logger.info("LeaveRepository: Deleted leave request", {leaveRequestId});
  }

  async getUsageSummary() {
    const response = await this.remoteDataSource.getUsageSummary();
    const data = response.data || {};
    return {
      year: data.year,
      totalDays: data.totalDays || 0,
      pendingDays: data.pendingDays || 0,
      perType: (data.perType || []).map(type => ({
        leaveTypeId: type.LeaveTypeId,
        leaveTypeName: type.LeaveTypeName,
        usedDays: type.usedDays || 0,
        pendingDays: type.pendingDays || 0,
      })),
    };
  }

  async cancelLeaveRequest(leaveRequestId, notes) {
    await this.remoteDataSource.cancelLeaveRequest(leaveRequestId, notes);
    logger.info("LeaveRepository: Cancelled leave request", {leaveRequestId});
  }

  async getMyLeaveRequests(page = 1, limit = 10) {
    logger.info("LeaveRepository: Getting my leave requests", {page, limit});
    const response = await this.remoteDataSource.getMyLeaveRequests(
      page,
      limit,
    );

    const leaveRequests = response.data.leaveRequests.map(mapLeaveRequest);

    logger.info("LeaveRepository: Mapped leave requests", leaveRequests);
    return {
      data: leaveRequests,
      totalCount: leaveRequests.length,
    };
  }

  async getLeaveRequestById(leaveRequestId) {
    logger.info("LeaveRepository: Getting leave request by ID", {
      leaveRequestId,
    });
    const response = await this.remoteDataSource.getLeaveRequestById(
      leaveRequestId,
    );

    const leaveRequest = mapLeaveRequest(response.data);

    logger.info("LeaveRepository: Mapped leave request", leaveRequest);
    return leaveRequest;
  }

  async getPendingApprovals(page = 1, limit = 10) {
    try {
      logger.info("📋 LeaveRepository.getPendingApprovals", {page, limit});

      const response = await this.remoteDataSource.getPendingApprovals(
        page,
        limit,
      );

      const leaveRequests = response.data.leaveRequests.map(mapLeaveRequest);

      logger.info(
        "✅ Pending leave approvals fetched successfully:",
        leaveRequests.length,
        "items",
      );
      return leaveRequests;
    } catch (error) {
      logger.error("❌ LeaveRepository.getPendingApprovals error:", error);
      throw error;
    }
  }

  async approveLeaveRequest(request) {
    try {
      logger.info("📋 LeaveRepository.approveLeaveRequest", request);

      const response = await this.remoteDataSource.approveLeaveRequest(
        request.leaveRequestId,
        request.action,
        request.notes,
        request.expectedUpdatedAt,
      );

      const leaveRequest = mapLeaveRequest(response.data.leaveRequest);

      logger.info("✅ Leave request", request.action, "successfully");
      return leaveRequest;
    } catch (error) {
      logger.error("❌ LeaveRepository.approveLeaveRequest error:", error);
      throw error;
    }
  }

  async getApprovedLeave(page, limit) {
    try {
      logger.info("📋 LeaveRepository.getApprovedLeave", {page, limit});

      const response = await this.remoteDataSource.getApprovedLeave(
        page,
        limit,
      );

      const leaveRequests = response.data.leaveRequests.map(mapLeaveRequest);

      logger.info(
        "✅ Approved leave requests fetched successfully:",
        leaveRequests.length,
        "items",
      );

      return {
        data: leaveRequests,
        page: response.data.page,
        limit: response.data.limit,
        total: response.data.total,
        totalPages: response.data.totalPages,
      };
    } catch (error) {
      logger.error("❌ LeaveRepository.getApprovedLeave error:", error);
      throw error;
    }
  }
}
