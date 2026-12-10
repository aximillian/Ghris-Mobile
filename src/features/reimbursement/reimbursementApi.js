import {Platform} from "react-native";
import {httpClient} from "../../infrastructure/http/HttpClient";
import {API_CONFIG} from "../../shared/constants/ApiConstants";
import {buildFileUrl} from "../../shared/utils/fileUrl";
import {readApprovalState} from "../../shared/utils/approvalState";

// Rapikan satu reimbursement.
function mapReimbursement(item) {
  let rows = item.reimbursesDetails;
  if (!rows) {
    rows = [];
  }
  const details = [];
  for (const row of rows) {
    let typeName = null;
    if (row.reimbursesType) {
      typeName = row.reimbursesType.ReimbursesTypeName;
    }
    details.push({
      reimbursesTypeId: row.ReimbursesTypeId,
      reimbursesTypeName: typeName,
      reimbursesAmount: Number(row.ReimbursesAmount),
      reimbursesNote: row.ReimbursesNote,
      // Path asli untuk foto lama.
      reimbursesPath: row.ReimbursesPath,
      fileUrl: buildFileUrl(row.ReimbursesPath),
    });
  }

  let projectName = null;
  if (item.project) {
    projectName = item.project.ProjectName;
  }
  let userName = null;
  let userEmail = null;
  let isOnHold = false;
  if (item.user) {
    userName = item.user.UserName;
    userEmail = item.user.UserEmail;
    // Talent nonaktif, pengajuannya ditahan.
    isOnHold = item.user.IsActive === false;
  }
  const approval = readApprovalState(item);

  return {
    id: item.ReimbursesId,
    totalAmount: Number(item.TotalReimbursesAmount),
    details: details,
    approvalStatus: item.ApprovalStatus,
    rejectionLevel: approval.rejectionLevel,
    rejectionNotes: approval.rejectionNotes,
    waitingFor: approval.waitingFor,
    waitingSince: approval.waitingSince,
    userName: userName,
    userEmail: userEmail,
    isOnHold: isOnHold,
    projectName: projectName,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

// Rapikan daftar reimbursement dari balasan Service.
function mapReimbursementList(response) {
  let rows = [];
  if (response.data && response.data.reimbursements) {
    rows = response.data.reimbursements;
  }
  const list = [];
  for (const row of rows) {
    list.push(mapReimbursement(row));
  }
  return list;
}

// Ubah foto jadi bentuk FormData.
function toUploadFile(photo) {
  let uri = photo.uri;
  if (Platform.OS === "ios") {
    uri = uri.replace("file://", "");
  }
  let type = photo.type;
  if (!type) {
    type = "image/jpeg";
  }
  let name = photo.fileName;
  if (!name) {
    name = uri.split("/").pop();
  }
  return {uri: uri, type: type, name: name};
}

// ===== Talent =====

// Ambil jenis reimbursement yang aktif untuk pilihan di form.
export async function getReimbursementTypes() {
  const response = await httpClient.post("/master/reimburse-types/list-mo", {
    isActive: true,
  });
  let rows = response.data;
  if (!rows) {
    rows = [];
  }
  const types = [];
  for (const row of rows) {
    types.push({id: row.ReimbursesTypeId, name: row.ReimbursesTypeName});
  }
  return types;
}

// Satu halaman reimbursement sendiri.
export async function getMyReimbursements(page, limit) {
  const response = await httpClient.post("/reimburse/my-reimbursements", {
    page: page,
    limit: limit,
  });
  let totalPages = 1;
  if (response.data.pagination) {
    totalPages = response.data.pagination.totalPages;
  }
  return {items: mapReimbursementList(response), hasMore: page < totalPages};
}

// Ambil satu reimbursement.
export async function getReimbursement(reimbursementId) {
  const response = await httpClient.post("/reimburse/detail", {
    ReimbursesId: reimbursementId,
  });
  return mapReimbursement(response.data);
}

// Kirim reimbursement baru.
export async function createReimbursement(items, copyFromId) {
  const details = [];
  for (const item of items) {
    details.push({
      ReimbursesTypeId: item.typeId,
      ReimbursesAmount: item.amount,
      ReimbursesNote: item.note,
      ReimbursesPath: item.existingPath,
    });
  }
  const body = new FormData();
  body.append("details", JSON.stringify(details));
  if (copyFromId) {
    body.append("CopyFromId", copyFromId);
  }
  // Kirim foto baru berurutan.
  for (const item of items) {
    if (!item.existingPath) {
      body.append("reimbursementFiles", toUploadFile(item.photo));
    }
  }
  const response = await httpClient.post("/reimburse/create", body, {
    headers: {"Content-Type": "multipart/form-data"},
    timeout: API_CONFIG.uploadTimeout,
  });
  return response.message;
}

// Ubah reimbursement.
export async function updateReimbursement(reimbursementId, items) {
  const details = [];
  for (const item of items) {
    details.push({
      ReimbursesTypeId: item.typeId,
      ReimbursesAmount: item.amount,
      ReimbursesNote: item.note,
      ReimbursesPath: item.existingPath,
    });
  }
  const body = new FormData();
  body.append("ReimbursesId", reimbursementId);
  body.append("details", JSON.stringify(details));
  for (const item of items) {
    if (!item.existingPath) {
      body.append("reimbursementFiles", toUploadFile(item.photo));
    }
  }
  const response = await httpClient.post("/reimburse/update", body, {
    headers: {"Content-Type": "multipart/form-data"},
    timeout: API_CONFIG.uploadTimeout,
  });
  return response.message;
}

// Hapus reimbursement yang belum diputuskan.
export async function deleteReimbursement(reimbursementId) {
  const response = await httpClient.post("/reimburse/delete", {
    ReimbursesId: reimbursementId,
  });
  return response.message;
}

// Tarik reimbursement yang menunggu HR.
export async function cancelReimbursement(reimbursementId, notes) {
  const response = await httpClient.post("/reimburse/cancel", {
    ReimbursesId: reimbursementId,
    notes: notes,
  });
  return response.message;
}

// ===== Lead =====

// Reimbursement Team untuk Lead.
export async function getTeamReimbursements(page, limit, view) {
  const response = await httpClient.post("/reimburse/pending-lead-approval", {
    page: page,
    limit: limit,
    view: view,
  });
  return {
    items: mapReimbursementList(response),
    hasMore: response.data.hasMore,
  };
}

// Setujui atau tolak reimbursement.
export async function decideReimbursement(
  reimbursementId,
  action,
  notes,
  updatedAt,
) {
  const response = await httpClient.post("/reimburse/approve-lead", {
    ReimbursesId: reimbursementId,
    action: action,
    notes: notes,
    ExpectedUpdatedAt: updatedAt,
  });
  return response.message;
}
