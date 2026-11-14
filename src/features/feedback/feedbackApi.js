// Panggilan API fitur Feedback: anggota Team yang dipegang Lead, kirim penilaian, dan riwayat penilaian.
import {httpClient} from "../../infrastructure/http/HttpClient";
import {SCORE_ITEMS} from "./assessmentRubric";

// Ambil anggota Team yang dipegang Lead, dikelompokkan per Team.
// Hasil: [{projectId, projectName, members}], anggota yang perlu dinilai ada di paling atas.
export async function getTeamMembers() {
  const response = await httpClient.post("/feedback/team-members", {});
  // Service mengirim objek per Team, contoh {"<ProjectId>": {ProjectName, Members: [...]}}.
  const teamsById = response.data.data;

  const teams = [];
  for (const projectId of Object.keys(teamsById)) {
    const team = teamsById[projectId];
    const needsReview = [];
    const others = [];
    for (const member of team.Members) {
      if (member.AssessmentRequested) {
        needsReview.push(member);
      } else {
        others.push(member);
      }
    }
    teams.push({
      projectId: projectId,
      projectName: team.ProjectName,
      members: needsReview.concat(others),
    });
  }
  return teams;
}

// Kirim penilaian. scores berisi skor 1-5 per kriteria, contoh {scoreReliability: 4}.
// Hasilnya pesan berhasil dari Service.
export async function createAssessment(form) {
  const body = {
    UserId: form.userId,
    ProjectId: form.projectId,
    Recommendation: form.recommendation,
    MainStrengths: form.mainStrengths.trim(),
    ImprovementAreas: form.improvementAreas.trim(),
  };
  for (const item of SCORE_ITEMS) {
    body[item.serverKey] = form.scores[item.key];
  }
  const response = await httpClient.post("/feedback/create", body);
  return response.message;
}

// Ambil satu halaman penilaian yang pernah dikirim Lead ini, terbaru dulu.
export async function getMyAssessments(page, limit) {
  const response = await httpClient.post("/feedback/my-list", {
    page: page,
    limit: limit,
  });
  let rows = response.data.data;
  if (!rows) {
    rows = [];
  }

  const assessments = [];
  for (const row of rows) {
    let employeeName = "-";
    if (row.employee) {
      employeeName = row.employee.UserName;
    }
    let projectName = "-";
    if (row.project) {
      projectName = row.project.ProjectName;
    }
    const scores = {};
    for (const item of SCORE_ITEMS) {
      scores[item.key] = row[item.serverKey];
    }
    assessments.push({
      id: row.AssessmentId,
      employeeName: employeeName,
      projectName: projectName,
      periodStart: row.PeriodStart,
      periodEnd: row.PeriodEnd,
      assessmentDate: row.AssessmentDate,
      scores: scores,
      recommendation: row.Recommendation,
      mainStrengths: row.MainStrengths,
      improvementAreas: row.ImprovementAreas,
    });
  }

  let totalPages = response.data.totalPages;
  if (!totalPages) {
    totalPages = 1;
  }
  return {assessments: assessments, totalPages: totalPages};
}
