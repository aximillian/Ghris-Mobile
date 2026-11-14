// Panggilan API fitur Leave: daftar, ringkasan pemakaian, detail, kirim, ubah, hapus, batal, dan keputusan Lead.
import {httpClient} from "../../infrastructure/http/HttpClient";
import {API_CONFIG} from "../../shared/constants/ApiConstants";
import {buildFileUrl} from "../../shared/utils/fileUrl";
import {readApprovalState} from "../../shared/utils/approvalState";

// Rapikan satu pengajuan cuti dari Service jadi objek untuk layar.
// Nama field ini juga dipakai layar Approval dan Home Lead, jadi jangan diganti.
function mapLeave(item) {
  // Tanggal cuti "YYYY-MM-DD", urut dari yang paling awal. Bisa tidak berurutan.
  const days = [];
  if (item.days) {
    for (const day of item.days) {
      days.push(String(day.LeaveDate).slice(0, 10));
    }
  }
  days.sort();

  let leaveTypeName = null;
  if (item.leaveType) {
    leaveTypeName = item.leaveType.LeaveTypeName;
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
    id: item.LeaveRequestId,
    leaveTypeId: item.LeaveTypeId,
    leaveTypeName: leaveTypeName,
    days: days,
    daysCount: days.length,
    leaveRequestStart: days[0],
    leaveRequestEnd: days[days.length - 1],
    leaveRequestReason: item.LeaveRequestReason,
    fileUrl: buildFileUrl(item.LeaveRequestPath),
    approvalStatus: item.ApprovalStatus,
    rejectionLevel: approval.rejectionLevel,
    rejectionNotes: approval.rejectionNotes,
    waitingFor: approval.waitingFor,
    waitingSince: approval.waitingSince,
    userName: userName,
    userEmail: userEmail,
    isOnHold: isOnHold,
    // Hanya terisi di detail milik sendiri: seluruh cuti bisa dibatalkan (menunggu HR atau final, dan belum dimulai).
    canCancel: item.CanCancel === true,
    // Cuti final yang sudah dimulai: hari mulai hari ini bisa dibatalkan (POC-23).
    canCancelRemaining: item.CanCancelRemaining === true,
    // Hari yang sudah dibatalkan lewat "Cancel remaining days", contoh ["2025-08-13"].
    cancelledDays: item.CancelledDays || [],
    projectName: projectName,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

// Rapikan daftar pengajuan dari balasan Service.
function mapLeaveList(response) {
  let rows = [];
  if (response.data && response.data.leaveRequests) {
    rows = response.data.leaveRequests;
  }
  const leaves = [];
  for (const row of rows) {
    leaves.push(mapLeave(row));
  }
  return leaves;
}

// ===== Talent =====

// Ambil jenis cuti yang aktif untuk pilihan di form.
export async function getLeaveTypes() {
  const response = await httpClient.post("/master/leave-types/list-mo", {
    isActive: true,
  });
  let rows = response.data;
  if (!rows) {
    rows = [];
  }
  const types = [];
  for (const row of rows) {
    types.push({id: row.LeaveTypeId, name: row.LeaveTypeName});
  }
  return types;
}

// Ambil satu halaman pengajuan cuti sendiri, terbaru dulu.
export async function getMyLeaves(page, limit) {
  const response = await httpClient.post("/leave-request/my-requests", {
    page: page,
    limit: limit,
  });
  return mapLeaveList(response);
}

// Ringkasan pemakaian cuti tahun ini: hari final dan hari yang masih menunggu, per jenis.
export async function getLeaveUsage() {
  const response = await httpClient.post("/leave-request/usage-summary", {});
  const data = response.data;
  const perType = [];
  for (const type of data.perType) {
    perType.push({
      leaveTypeId: type.LeaveTypeId,
      leaveTypeName: type.LeaveTypeName,
      usedDays: type.usedDays,
      pendingDays: type.pendingDays,
    });
  }
  return {
    year: data.year,
    totalDays: data.totalDays,
    pendingDays: data.pendingDays,
    perType: perType,
  };
}

// Ambil satu pengajuan cuti. Dipakai Talent pemilik dan Lead yang memutuskannya.
export async function getLeave(leaveRequestId) {
  const response = await httpClient.post("/leave-request/detail", {
    LeaveRequestId: leaveRequestId,
  });
  return mapLeave(response.data);
}

// Kirim pengajuan cuti baru. photo berisi {uri, type, name} atau null. Hasilnya pesan dari Service.
export async function createLeave(leaveTypeId, days, reason, photo) {
  const body = new FormData();
  body.append("LeaveTypeId", leaveTypeId);
  // Service menerima daftar tanggal sebagai teks JSON, contoh ["2025-08-11","2025-08-13"].
  body.append("days", JSON.stringify(days));
  body.append("LeaveRequestReason", reason);
  let timeout = API_CONFIG.timeout;
  if (photo) {
    body.append("leaveFile", photo);
    timeout = API_CONFIG.uploadTimeout;
  }
  const response = await httpClient.post("/leave-request/create", body, {
    headers: {"Content-Type": "multipart/form-data"},
    timeout: timeout,
  });
  return response.message;
}

// Ubah pengajuan yang belum diputuskan. Lampiran tidak bisa diganti saat ubah.
export async function updateLeave(leaveRequestId, leaveTypeId, days, reason) {
  const response = await httpClient.post("/leave-request/update", {
    LeaveRequestId: leaveRequestId,
    LeaveTypeId: leaveTypeId,
    days: days,
    LeaveRequestReason: reason,
  });
  return response.message;
}

// Hapus pengajuan yang belum diputuskan.
export async function deleteLeave(leaveRequestId) {
  const response = await httpClient.post("/leave-request/delete", {
    LeaveRequestId: leaveRequestId,
  });
  return response.message;
}

// Batalkan seluruh cuti yang menunggu HR atau final, sebelum hari pertamanya. Alasan wajib.
export async function cancelLeave(leaveRequestId, notes) {
  const response = await httpClient.post("/leave-request/cancel", {
    LeaveRequestId: leaveRequestId,
    notes: notes,
  });
  return response.message;
}

// Batalkan hari cuti mulai hari ini dari cuti final yang sudah dimulai. Hari yang lewat tetap. Alasan wajib.
export async function cancelRemainingLeave(leaveRequestId, notes) {
  const response = await httpClient.post("/leave-request/cancel-remaining", {
    LeaveRequestId: leaveRequestId,
    notes: notes,
  });
  return response.message;
}

// ===== Lead =====

// Ambil cuti Team yang menunggu Lead ini atau pernah ia putuskan, yang menunggu di atas.
// Service mengirim semuanya sekaligus, tanpa halaman.
export async function getTeamLeaves() {
  const response = await httpClient.post(
    "/leave-request/pending-lead-approval",
    {},
  );
  return mapLeaveList(response);
}

// Setujui atau tolak cuti. updatedAt = versi yang dilihat Lead; kalau Talent sudah mengubahnya, Service menolak.
// action "approve" atau "reject". Hasilnya pesan dari Service.
export async function decideLeave(leaveRequestId, action, notes, updatedAt) {
  const response = await httpClient.post("/leave-request/approve-lead", {
    LeaveRequestId: leaveRequestId,
    action: action,
    notes: notes,
    ExpectedUpdatedAt: updatedAt,
  });
  return response.message;
}
