import {httpClient} from "../../infrastructure/http/HttpClient";
import {API_CONFIG} from "../../shared/constants/ApiConstants";
import {buildFileUrl} from "../../shared/utils/fileUrl";
import {readApprovalState} from "../../shared/utils/approvalState";

// Rapikan satu pengajuan cuti.
function mapLeave(item) {
  // Tanggal cuti, urut dari yang awal.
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
    // Talent nonaktif, pengajuannya ditahan.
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
    // Cuti bisa dibatalkan seluruhnya.
    canCancel: item.CanCancel === true,
    // Sisa hari cuti bisa dibatalkan.
    canCancelRemaining: item.CanCancelRemaining === true,
    // Hari yang sudah dibatalkan.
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
  let totalPages = 1;
  if (response.data.pagination) {
    totalPages = response.data.pagination.totalPages;
  }
  return {items: mapLeaveList(response), hasMore: page < totalPages};
}

// Ringkasan pemakaian cuti tahun ini.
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

// Ambil satu pengajuan cuti.
export async function getLeave(leaveRequestId) {
  const response = await httpClient.post("/leave-request/detail", {
    LeaveRequestId: leaveRequestId,
  });
  return mapLeave(response.data);
}

// Kirim pengajuan cuti baru.
export async function createLeave(leaveTypeId, days, reason, photo) {
  const body = new FormData();
  body.append("LeaveTypeId", leaveTypeId);
  // Daftar tanggal dikirim sebagai teks JSON.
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

// Ubah pengajuan yang belum diputuskan.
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

// Batalkan seluruh cuti.
export async function cancelLeave(leaveRequestId, notes) {
  const response = await httpClient.post("/leave-request/cancel", {
    LeaveRequestId: leaveRequestId,
    notes: notes,
  });
  return response.message;
}

// Batalkan sisa hari cuti.
export async function cancelRemainingLeave(leaveRequestId, notes) {
  const response = await httpClient.post("/leave-request/cancel-remaining", {
    LeaveRequestId: leaveRequestId,
    notes: notes,
  });
  return response.message;
}

// ===== Lead =====

// Cuti Team untuk Lead.
export async function getTeamLeaves(page, limit, view) {
  const response = await httpClient.post(
    "/leave-request/pending-lead-approval",
    {page: page, limit: limit, view: view},
  );
  return {items: mapLeaveList(response), hasMore: response.data.hasMore};
}

// Setujui atau tolak cuti.
export async function decideLeave(leaveRequestId, action, notes, updatedAt) {
  const response = await httpClient.post("/leave-request/approve-lead", {
    LeaveRequestId: leaveRequestId,
    action: action,
    notes: notes,
    ExpectedUpdatedAt: updatedAt,
  });
  return response.message;
}
