// Panggilan API fitur Reimbursement: daftar, detail, kirim, ubah, hapus, batal, dan keputusan Lead.
import {Platform} from "react-native";
import {httpClient} from "../../infrastructure/http/HttpClient";
import {API_CONFIG} from "../../shared/constants/ApiConstants";
import {buildFileUrl} from "../../shared/utils/fileUrl";
import {readApprovalState} from "../../shared/utils/approvalState";

// Rapikan satu reimbursement dari Service jadi objek untuk layar.
// Nama field ini juga dipakai layar Approval dan Home Lead, jadi jangan diganti.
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
      // Path asli dipakai saat mengubah supaya Service tahu foto lama mana yang dipertahankan.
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
    // Talent nonaktif: pengajuannya ditahan dan belum bisa diputuskan.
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

// Ubah foto dari kamera/galeri jadi bentuk {uri, type, name} yang dibaca FormData.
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

// Ambil satu halaman reimbursement sendiri, yang menunggu di atas.
export async function getMyReimbursements(page, limit) {
  const response = await httpClient.post("/reimburse/my-reimbursements", {
    page: page,
    limit: limit,
  });
  return mapReimbursementList(response);
}

// Ambil satu reimbursement. Dipakai Talent pemilik dan Lead yang memutuskannya.
export async function getReimbursement(reimbursementId) {
  const response = await httpClient.post("/reimburse/detail", {
    ReimbursesId: reimbursementId,
  });
  return mapReimbursement(response.data);
}

// Kirim reimbursement baru. items berisi {typeId, amount, note, photo, existingPath}, satu foto nota per item.
// copyFromId = pengajuan ditolak yang disalin (Copy to new request); item dengan existingPath memakai foto lamanya,
// Service menyalin berkasnya (POC-24). Hasilnya pesan dari Service.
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
  // Foto baru dikirim berurutan untuk item yang tidak memakai foto lama.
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

// Ubah reimbursement yang belum diputuskan. Item boleh memakai foto lama (existingPath) atau foto baru (photo).
// Service memasangkan foto baru berurutan ke item yang tidak punya foto lama.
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

// Tarik reimbursement yang sudah disetujui Lead dan menunggu HR. Alasan wajib. Hasilnya pesan dari Service.
export async function cancelReimbursement(reimbursementId, notes) {
  const response = await httpClient.post("/reimburse/cancel", {
    ReimbursesId: reimbursementId,
    notes: notes,
  });
  return response.message;
}

// ===== Lead =====

// Ambil reimbursement Team yang menunggu Lead ini atau pernah ia putuskan, yang menunggu di atas.
// Service mengirim semuanya sekaligus, tanpa halaman.
export async function getTeamReimbursements() {
  const response = await httpClient.post(
    "/reimburse/pending-lead-approval",
    {},
  );
  return mapReimbursementList(response);
}

// Setujui atau tolak reimbursement. updatedAt = versi yang dilihat Lead; kalau Talent sudah mengubahnya, Service menolak.
// action "approve" atau "reject". Hasilnya pesan dari Service.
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
