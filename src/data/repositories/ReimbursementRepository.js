import {Platform} from "react-native";
import {Logger} from "../../infrastructure/logger/Logger";
import {
  resolveRejectionLevel,
  resolveRejectionNotes,
} from "../../shared/utils/StatusBadgeHelper";

const logger = Logger;

// React Native's FormData butuh {uri, type, name} persis supaya di-encode
// sebagai bagian file multipart — bukan {uri, type, fileName, ...} mentah dari
// react-native-image-picker (fileName tidak dibaca, jadi bagian ini gagal
// ke-upload sebagai file dan backend menerima 0 file). Pola yang sama dipakai
// AttendanceFormScreen yang sudah terbukti jalan.
const toUploadFile = asset => ({
  uri: Platform.OS === "ios" ? asset.uri.replace("file://", "") : asset.uri,
  type: asset.type || "image/jpeg",
  name:
    asset.fileName || asset.uri.split("/").pop() || `photo_${Date.now()}.jpg`,
});

// Maps a raw reimbursement item (PascalCase API DTO) to the domain entity.
// Shared by the list/approve responses (getMy, pendingApprovals, approve).
// Optional relations (user/project/currentApprover) resolve to undefined
// when absent in the response.
const mapReimbursement = item => {
  const detailsArray = item.reimbursesDetails || [];

  return {
    id: item.ReimbursesId,
    userId: item.UserId,
    userName: item.user?.UserName,
    userEmail: item.user?.UserEmail,
    // TK nonaktif: pengajuan ditahan, tidak bisa diputuskan (Lead/HR).
    isOnHold: item.user?.IsActive === false,
    totalAmount: parseFloat(item.TotalReimbursesAmount || "0"),
    projectId: item.ProjectId,
    projectName: item.project?.ProjectName,
    details: detailsArray.map(detail => ({
      reimbursesTypeId: detail.ReimbursesTypeId,
      reimbursesTypeName: detail.reimbursesType?.ReimbursesTypeName,
      reimbursesAmount: parseFloat(detail.ReimbursesAmount || "0"),
      reimbursesNote: detail.ReimbursesNote,
      reimbursesPath: detail.ReimbursesPath,
    })),
    reimbursementFiles: detailsArray
      .filter(d => d.ReimbursesPath)
      .map(d => d.ReimbursesPath),
    approvalStatus: item.ApprovalStatus,
    // 'lead' | 'hr' | null — cuma terisi kalau approvalStatus === 'rejected'.
    rejectionLevel: resolveRejectionLevel(item.approvals),
    rejectionNotes: resolveRejectionNotes(item.approvals),
    currentApproverId: item.CurrentApproverId,
    // §2.4 (OPEN-34): TK hanya melihat PERAN penyetuju ("Lead"/"HR").
    approverRole: item.currentApprover?.role?.RoleName,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
};

export class ReimbursementRepository {
  constructor(remoteDataSource) {
    this.remoteDataSource = remoteDataSource;
  }

  async getReimbursementTypes(isActive) {
    logger.info("ReimbursementRepository: Getting reimbursement types", {
      isActive,
    });
    const response = await this.remoteDataSource.getReimbursementTypes(
      isActive,
    );

    const reimbursementTypes = response.data.map(item => ({
      id: item.ReimbursesTypeId,
      name: item.ReimbursesTypeName,
      isActive: item.IsActive,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    }));

    logger.info(
      "ReimbursementRepository: Mapped reimbursement types",
      reimbursementTypes,
    );
    return reimbursementTypes;
  }

  async createReimbursement(request) {
    logger.info("ReimbursementRepository: Creating reimbursement", request);

    const formData = new FormData();
    // Convert details array to JSON string
    const detailsJson = JSON.stringify(
      request.details.map(detail => ({
        ReimbursesTypeId: detail.reimbursesTypeId,
        ReimbursesAmount: detail.reimbursesAmount,
        ReimbursesNote: detail.reimbursesNote,
      })),
    );
    formData.append("details", detailsJson);

    // Add multiple files with same key name
    if (request.reimbursementFiles && request.reimbursementFiles.length > 0) {
      request.reimbursementFiles.forEach(file => {
        formData.append("reimbursementFiles", toUploadFile(file));
      });
    }

    const response = await this.remoteDataSource.createReimbursement(formData);

    // Parse details JSON string back to array
    let parsedDetails = [];
    if (response.data.ReimbursesDetails) {
      try {
        parsedDetails =
          typeof response.data.ReimbursesDetails === "string"
            ? JSON.parse(response.data.ReimbursesDetails)
            : response.data.ReimbursesDetails;
      } catch (e) {
        logger.error("Failed to parse reimbursement details", e);
      }
    }

    const reimbursement = {
      id: response.data.ReimbursesId,
      userId: response.data.UserId,
      details: parsedDetails.map(detail => ({
        reimbursesTypeId: detail.ReimbursesTypeId,
        reimbursesTypeName: detail.ReimbursesTypeName,
        reimbursesAmount: detail.ReimbursesAmount,
        reimbursesNote: detail.ReimbursesNote,
      })),
      reimbursementFiles: response.data.ReimbursesPath
        ? [response.data.ReimbursesPath]
        : [],
      approvalStatus: response.data.ApprovalStatus,
      currentApproverId: response.data.CurrentApproverId,
      approverRole: response.data.approver?.role,
      createdAt: response.data.createdAt,
      updatedAt: response.data.updatedAt,
    };

    logger.info(
      "ReimbursementRepository: Created reimbursement",
      reimbursement,
    );
    return reimbursement;
  }

  async updateReimbursement(request) {
    logger.info("ReimbursementRepository: Updating reimbursement", request);

    const formData = new FormData();
    formData.append("ReimbursesId", request.id);
    // ReimbursesPath dikirim per-detail supaya backend tahu attachment lama
    // mana yang harus dipertahankan kalau tidak ada file baru di index itu.
    const detailsJson = JSON.stringify(
      request.details.map(detail => ({
        ReimbursesTypeId: detail.reimbursesTypeId,
        ReimbursesAmount: detail.reimbursesAmount,
        ReimbursesNote: detail.reimbursesNote,
        ReimbursesPath: detail.reimbursesPath || null,
      })),
    );
    formData.append("details", detailsJson);

    if (request.reimbursementFiles && request.reimbursementFiles.length > 0) {
      request.reimbursementFiles.forEach(file => {
        formData.append("reimbursementFiles", toUploadFile(file));
      });
    }

    const response = await this.remoteDataSource.updateReimbursement(formData);

    const reimbursement = mapReimbursement(response.data);

    logger.info(
      "ReimbursementRepository: Updated reimbursement",
      reimbursement,
    );
    return reimbursement;
  }

  async deleteReimbursement(reimbursementId) {
    logger.info("ReimbursementRepository: Deleting reimbursement", {
      reimbursementId,
    });
    await this.remoteDataSource.deleteReimbursement(reimbursementId);
    logger.info("ReimbursementRepository: Deleted reimbursement", {
      reimbursementId,
    });
  }

  async getMyReimbursements(page = 1, limit = 10) {
    logger.info("ReimbursementRepository: Getting my reimbursements", {
      page,
      limit,
    });
    const response = await this.remoteDataSource.getMyReimbursements(
      page,
      limit,
    );

    const reimbursements = response.data.reimbursements.map(mapReimbursement);

    logger.info(
      "ReimbursementRepository: Mapped reimbursements",
      reimbursements,
    );
    return {
      data: reimbursements,
      totalCount: reimbursements.length,
    };
  }

  async getPendingApprovals(page = 1, limit = 10) {
    logger.info(
      "ReimbursementRepository: Getting pending reimbursement approvals",
      {page, limit},
    );
    const response = await this.remoteDataSource.getPendingApprovals(
      page,
      limit,
    );

    const reimbursements = response.data.reimbursements.map(mapReimbursement);

    logger.info(
      "ReimbursementRepository: Mapped pending approvals",
      reimbursements,
    );
    return reimbursements;
  }

  async approveReimbursement(request) {
    logger.info("ReimbursementRepository: Approving reimbursement", request);
    const response = await this.remoteDataSource.approveReimbursement(
      request.reimbursementId,
      request.action,
      request.notes,
      request.expectedUpdatedAt,
    );

    const reimbursement = mapReimbursement(response.data);

    logger.info(
      "ReimbursementRepository: Approved reimbursement",
      reimbursement,
    );
    return reimbursement;
  }
}
