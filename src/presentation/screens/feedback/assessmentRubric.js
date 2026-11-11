// Rubrik penilaian kinerja: dipakai form penilaian dan daftar "My Assessments".
export const QUALITY_ITEMS = [
  {
    key: "scoreTargetSuitability",
    label: "Kesesuaian Target",
    desc: "Hasil pekerjaan atau perbaikan sistem yang dilakukan sudah sesuai dengan spesifikasi dan kebutuhan Anda.",
  },
  {
    key: "scoreReliability",
    label: "Keandalan (Minimal Error)",
    desc: "Sistem atau perangkat yang diperbaiki bekerja dengan stabil dan jarang mengalami masalah berulang.",
  },
  {
    key: "scoreDocumentationQuality",
    label: "Kerapian Dokumentasi",
    desc: "Laporan kerja, panduan, atau pencatatan masalah dibuat secara rapi dan mudah dipahami.",
  },
];

export const RESPONSIVENESS_ITEMS = [
  {
    key: "scoreResponseSpeed",
    label: "Kecepatan Respons",
    desc: "Tim IT merespons pesan, telepon, atau tiket kendala Anda dalam waktu yang cepat.",
  },
  {
    key: "scoreDeadlineAccuracy",
    label: "Ketepatan Deadline",
    desc: "Tugas, proyek, atau perbaikan diselesaikan tepat waktu sesuai dengan jadwal yang dijanjikan.",
  },
  {
    key: "scoreEmergencyHandling",
    label: "Penanganan Darurat",
    desc: "Kecepatan dan kesiapan tim IT dalam menangani masalah kritis/darurat yang mengganggu operasional.",
  },
];

export const SOFT_SKILL_ITEMS = [
  {
    key: "scoreCommunicationClarity",
    label: "Kejelasan Komunikasi",
    desc: "Tim IT menyampaikan informasi teknis dengan bahasa yang sopan dan mudah dipahami orang awam.",
  },
  {
    key: "scoreInitiative",
    label: "Inisiatif & Proaktif",
    desc: "Tim IT rajin memberikan pembaruan (update) status kerja tanpa harus terus-menerus ditanya.",
  },
  {
    key: "scoreAttitudeEthics",
    label: "Sikap & Etika",
    desc: "Sikap kerja yang ditunjukkan profesional, ramah, dan membantu selama proses kerja sama.",
  },
];

export const RECOMMENDATION_OPTIONS = [
  {value: "yes", label: "Ya"},
  {value: "no", label: "Tidak"},
  {value: "needs_evaluation", label: "Butuh Evaluasi"},
];
