// Panggilan API fitur Home: ringkasan pengajuan yang masih menunggu, untuk Home Talent dan Home Lead.
import {httpClient} from "../../infrastructure/http/HttpClient";

// Ambil daftar pengajuan dari /dashboard/mobile. Talent: miliknya yang belum final. Lead: yang pernah atau sedang ia putuskan.
async function getDashboard() {
  const response = await httpClient.post("/dashboard/mobile", {});
  return response.data;
}

// Hitung yang berstatus "pending" saja.
function countPending(rows) {
  let count = 0;
  for (const row of rows) {
    if (row.ApprovalStatus === "pending") {
      count++;
    }
  }
  return count;
}

// ===== Talent =====

// Ringkasan Home Talent: jumlah yang menunggu per jenis dan paling banyak 5 pengajuan terbaru yang menunggu.
// Item: {type, id, title, detail, approvalStatus, createdAt}.
export async function getTalentHome() {
  const data = await getDashboard();

  const waiting = [];
  for (const row of data.attendance) {
    waiting.push({
      type: "attendance",
      id: row.AttendanceId,
      title: "Work log",
      detail: new Date(
        `${String(row.AttendanceWorkDate).slice(0, 10)}T00:00:00`,
      ).toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
      }),
      approvalStatus: row.ApprovalStatus,
      createdAt: row.createdAt,
    });
  }
  for (const row of data.leave) {
    waiting.push({
      type: "leave",
      id: row.LeaveRequestId,
      title: "Leave",
      detail: `Sent ${new Date(row.createdAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
      })}`,
      approvalStatus: row.ApprovalStatus,
      createdAt: row.createdAt,
    });
  }
  for (const row of data.reimbursement) {
    waiting.push({
      type: "reimbursement",
      id: row.ReimbursesId,
      title: "Reimbursement",
      detail: `Rp ${Math.round(
        Number(row.TotalReimbursesAmount),
      ).toLocaleString("id-ID")}`,
      approvalStatus: row.ApprovalStatus,
      createdAt: row.createdAt,
    });
  }

  // Terbaru dulu, ambil 5 teratas.
  waiting.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return {
    counts: {
      attendance: data.attendance.length,
      leave: data.leave.length,
      reimbursement: data.reimbursement.length,
    },
    waiting: waiting.slice(0, 5),
  };
}

// ===== Lead =====

// Status Home Lead (POC-26): Team yang dipimpin {id, name, talentCount}, dan pesan dari Service bila belum memimpin Team.
export async function getLeadStatus() {
  const response = await httpClient.post("/master/users/me", {});
  const data = response.data;
  const teams = [];
  if (data.LeadTeams) {
    for (const team of data.LeadTeams) {
      teams.push({
        id: team.ProjectId,
        name: team.ProjectName,
        talentCount: team.TalentCount,
      });
    }
  }
  return {teams: teams, message: data.LeadStatusMessage};
}

// Jumlah pengajuan Team yang menunggu keputusan Lead, per jenis.
export async function getLeadPendingCounts() {
  const data = await getDashboard();
  return {
    attendance: countPending(data.attendance),
    leave: countPending(data.leave),
    reimbursement: countPending(data.reimbursement),
  };
}
