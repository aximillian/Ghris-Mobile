// Daftar alasan baku penolakan oleh Lead (presensi, cuti, reimbursement).
// Sengaja konstanta di kode — tidak ada endpoint/tabel master untuk ini.
// Teks yang dikirim ke backend (`notes`) = label alasan, ditambah catatan
// tambahan bila ada; lihat buildApprovalNotes.
export const REJECTION_REASONS = [
  {key: "incomplete_data", label: "Incomplete or incorrect data"},
  {key: "invalid_attachment", label: "Missing or invalid attachment"},
  {key: "date_mismatch", label: "Date or time does not match records"},
  {key: "over_limit", label: "Exceeds allowed quota or limit"},
  {key: "duplicate", label: "Duplicate submission"},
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
