// Kunci form dan nama kolom Service.
const WORK_QUALITY = [
  {
    key: "scoreTargetSuitability",
    serverKey: "ScoreTargetSuitability",
    title: "Meets expectations",
    desc: "Does the work match what was asked for?",
  },
  {
    key: "scoreReliability",
    serverKey: "ScoreReliability",
    title: "Reliable work",
    desc: "Is the work done right, with few mistakes or redos?",
  },
  {
    key: "scoreDocumentationQuality",
    serverKey: "ScoreDocumentationQuality",
    title: "Clear reports",
    desc: "Are their reports and notes neat and easy to follow?",
  },
];

const TIMELINESS = [
  {
    key: "scoreResponseSpeed",
    serverKey: "ScoreResponseSpeed",
    title: "Quick to respond",
    desc: "Do they reply to messages and requests quickly?",
  },
  {
    key: "scoreDeadlineAccuracy",
    serverKey: "ScoreDeadlineAccuracy",
    title: "On time",
    desc: "Do they finish tasks by the agreed deadline?",
  },
  {
    key: "scoreEmergencyHandling",
    serverKey: "ScoreEmergencyHandling",
    title: "Handles urgent issues",
    desc: "Can they step in fast when something urgent comes up?",
  },
];

const TEAMWORK = [
  {
    key: "scoreCommunicationClarity",
    serverKey: "ScoreCommunicationClarity",
    title: "Clear communication",
    desc: "Do they explain things in a clear and polite way?",
  },
  {
    key: "scoreInitiative",
    serverKey: "ScoreInitiative",
    title: "Takes initiative",
    desc: "Do they share updates without being asked?",
  },
  {
    key: "scoreAttitudeEthics",
    serverKey: "ScoreAttitudeEthics",
    title: "Good attitude",
    desc: "Are they professional, friendly, and helpful?",
  },
];

// Tiga kelompok yang tampil di form dan di detail penilaian.
export const SCORE_GROUPS = [
  {title: "Work quality", items: WORK_QUALITY},
  {title: "Timeliness", items: TIMELINESS},
  {title: "Teamwork & attitude", items: TEAMWORK},
];

// Kesembilan kriteria dalam satu daftar.
export const SCORE_ITEMS = WORK_QUALITY.concat(TIMELINESS, TEAMWORK);

// Label skor 1 sampai 5.
export const SCORE_LABELS = ["Poor", "Fair", "Good", "Great", "Excellent"];

// Pilihan rekomendasi.
export const RECOMMENDATION_OPTIONS = [
  {value: "yes", label: "Yes, extend"},
  {value: "no", label: "No"},
  {value: "needs_evaluation", label: "Not sure yet"},
];

// Teks rekomendasi.
export function recommendationLabel(value) {
  for (const option of RECOMMENDATION_OPTIONS) {
    if (option.value === value) {
      return option.label;
    }
  }
  return "-";
}

// Ubah tanggal "2025-08-07" jadi "7 Aug 2025".
export function formatAssessmentDate(value) {
  if (!value) {
    return "-";
  }
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Rata-rata sembilan skor.
export function averageScore(assessment) {
  let total = 0;
  for (const item of SCORE_ITEMS) {
    const score = assessment.scores[item.key];
    if (score) {
      total = total + Number(score);
    }
  }
  return (total / SCORE_ITEMS.length).toFixed(1);
}

// Teks satu skor, contoh "4 · Great".
export function scoreText(value) {
  if (!value) {
    return "-";
  }
  return `${value} · ${SCORE_LABELS[value - 1]}`;
}
