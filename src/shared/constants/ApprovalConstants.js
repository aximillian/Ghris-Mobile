// Daftar alasan baku penolakan oleh Lead (presensi, cuti, reimbursement).
// Sengaja konstanta di kode — tidak ada endpoint/tabel master untuk ini.
// Teks yang dikirim ke backend (`notes`) = label alasan, ditambah catatan
// tambahan bila ada; lihat buildApprovalNotes.
export const REJECTION_REASONS = [
  {key: "incomplete_data", label: "Some details are missing or wrong"},
  {key: "invalid_attachment", label: "The photo or file is missing or unclear"},
  {key: "date_mismatch", label: "The date or time doesn't match"},
  {key: "over_limit", label: "It's over the allowed limit"},
  {key: "duplicate", label: "You already sent this"},
  {key: "other", label: "Other", requiresNote: true},
];

// Satu string `notes` untuk backend. Approve: catatan saja (opsional).
// Reject: "<label alasan>" atau "<label alasan>: <catatan>"; untuk 'Other'
// cukup catatannya.
export const buildApprovalNotes = (reason, note) => {
  const trimmed = (note || "").trim();
  if (!reason) {
    return trimmed;
  }
  if (reason.requiresNote) {
    return trimmed;
  }
  return trimmed ? `${reason.label}: ${trimmed}` : reason.label;
};
