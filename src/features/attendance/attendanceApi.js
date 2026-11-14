// Panggilan API fitur Attendance (laporan kerja harian): ringkasan, daftar, detail, kirim, ubah, hapus, dan keputusan Lead.
import {Platform} from "react-native";
import {httpClient} from "../../infrastructure/http/HttpClient";
import {API_CONFIG} from "../../shared/constants/ApiConstants";
import {buildFileUrl} from "../../shared/utils/fileUrl";
import {readApprovalState} from "../../shared/utils/approvalState";

// Ambil "HH:MM" dari jam Service, contoh "08:30:00" jadi "08:30".
function shortTime(value) {
  if (!value) {
    return "";
  }
  return String(value).slice(0, 5);
}

// Rapikan satu laporan kerja dari Service jadi objek untuk layar.
// Nama field ini juga dipakai layar Approval dan Home, jadi jangan diganti.
function mapAttendance(item) {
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
    // Talent nonaktif: laporannya ditahan dan belum bisa diputuskan.
    isOnHold = item.user.IsActive === false;
  }

  // Laporan kerja hanya diperiksa Lead. Setelah disetujui Lead sudah final, tidak menunggu HR.
  const approval = readApprovalState(item);
  let waitingFor = null;
  let waitingSince = null;
  if (item.ApprovalStatus === "pending") {
    waitingFor = "Lead";
    waitingSince = item.createdAt;
  }

  // Data lama tanpa tanggal kerja memakai tanggal tugas diterima.
  let workDate = item.AttendanceWorkDate;
  if (!workDate) {
    workDate = item.AttendanceDateTaskReceived;
  }

  return {
    id: item.AttendanceId,
    workDate: String(workDate).slice(0, 10),
    attendanceDateTaskReceived: String(item.AttendanceDateTaskReceived).slice(
      0,
      10,
    ),
    attendanceTaskDueDate: String(item.AttendanceTaskDueDate).slice(0, 10),
    attendanceStartTime: shortTime(item.AttendanceStartTime),
    attendanceEndTime: shortTime(item.AttendanceEndTime),
    attendanceActivity: item.AttendanceActivity,
    fileUrl: buildFileUrl(item.AttendancePath),
    approvalStatus: item.ApprovalStatus,
    rejectionLevel: approval.rejectionLevel,
    rejectionNotes: approval.rejectionNotes,
    waitingFor: waitingFor,
    waitingSince: waitingSince,
    userName: userName,
    userEmail: userEmail,
    isOnHold: isOnHold,
    projectName: projectName,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

// Ubah foto berstempel jadi bentuk {uri, type, name} yang dibaca FormData.
function toUploadFile(photo) {
  let uri = photo.uri;
  if (Platform.OS === "ios") {
    uri = uri.replace("file://", "");
  }
  let name = photo.fileName;
  if (!name) {
    name = uri.split("/").pop();
  }
  return {uri: uri, type: "image/jpeg", name: name};
}

// Isi form jadi FormData. form berisi workDate, taskReceived, taskDue ("YYYY-MM-DD"),
// startTime, endTime ("HH:MM"), dan activity.
function buildFormBody(form, photo) {
  const body = new FormData();
  body.append("AttendanceWorkDate", form.workDate);
  body.append("AttendanceDateTaskReceived", form.taskReceived);
  body.append("AttendanceTaskDueDate", form.taskDue);
  body.append("AttendanceStartTime", form.startTime);
  body.append("AttendanceEndTime", form.endTime);
  body.append("AttendanceActivity", form.activity);
  if (photo) {
    body.append("attendanceFile", toUploadFile(photo));
  }
  return body;
}

// ===== Talent =====

// Ringkasan untuk kartu Today, kartu status Home, dan form: status Team, laporan hari ini, hari terlewat, dan bulan ini.
export async function getAttendanceSummary() {
  const response = await httpClient.post("/attendance/summary", {});
  const data = response.data;
  let todayLog = null;
  if (data.todayLog) {
    todayLog = mapAttendance(data.todayLog);
  }
  return {
    today: data.today,
    teamName: data.teamName,
    teamMessage: data.teamMessage,
    available: Boolean(data.available),
    leadName: data.leadName,
    hrName: data.hrName,
    placementMessage: data.placementMessage,
    todayLog: todayLog,
    onLeaveToday: data.onLeaveToday,
    missedDays: data.missedDays,
    month: data.month,
  };
}

// Laporan kerja hari ini, atau null kalau belum ada. Dipakai Home.
export async function getTodayAttendance() {
  const summary = await getAttendanceSummary();
  return summary.todayLog;
}

// Ambil satu halaman laporan kerja sendiri, yang menunggu di atas.
export async function getMyAttendance(page, limit) {
  const response = await httpClient.post("/attendance/my-attendance", {
    page: page,
    limit: limit,
  });
  const list = [];
  for (const row of response.data.data) {
    list.push(mapAttendance(row));
  }
  return list;
}

// Ambil satu laporan kerja. Dipakai Talent pemilik dan Lead yang memutuskannya.
export async function getAttendance(attendanceId) {
  const response = await httpClient.post("/attendance/detail", {
    AttendanceId: attendanceId,
  });
  return mapAttendance(response.data);
}

// Kirim laporan kerja baru. Foto wajib. Hasilnya pesan dari Service.
export async function createAttendance(form, photo) {
  const response = await httpClient.post(
    "/attendance/create",
    buildFormBody(form, photo),
    {
      headers: {"Content-Type": "multipart/form-data"},
      timeout: API_CONFIG.uploadTimeout,
    },
  );
  return response.message;
}

// Ubah laporan kerja yang belum diputuskan. photo null berarti foto lama tetap dipakai.
export async function updateAttendance(attendanceId, form, photo) {
  const body = buildFormBody(form, photo);
  body.append("AttendanceId", attendanceId);
  const response = await httpClient.post("/attendance/update", body, {
    headers: {"Content-Type": "multipart/form-data"},
    timeout: API_CONFIG.uploadTimeout,
  });
  return response.message;
}

// Hapus laporan kerja yang belum diputuskan.
export async function deleteAttendance(attendanceId) {
  const response = await httpClient.post("/attendance/delete", {
    AttendanceId: attendanceId,
  });
  return response.message;
}

// ===== Lead =====

// Ambil satu halaman laporan kerja Team yang menunggu Lead ini atau pernah ia putuskan, yang menunggu di atas.
export async function getTeamAttendance(page, limit) {
  const response = await httpClient.post("/attendance/pending-approval", {
    page: page,
    limit: limit,
  });
  const list = [];
  for (const row of response.data.data) {
    list.push(mapAttendance(row));
  }
  return list;
}

// Setujui atau tolak laporan kerja. updatedAt = versi yang dilihat Lead; kalau Talent sudah mengubahnya, Service menolak.
// action "approve" atau "reject". Hasilnya pesan dari Service.
export async function decideAttendance(attendanceId, action, notes, updatedAt) {
  const response = await httpClient.post("/attendance/approve", {
    AttendanceId: attendanceId,
    action: action,
    notes: notes,
    ExpectedUpdatedAt: updatedAt,
  });
  return response.message;
}
