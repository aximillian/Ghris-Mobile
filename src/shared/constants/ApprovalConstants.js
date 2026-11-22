export const REJECTION_REASONS = [
  {key: "incomplete_data", label: "Some details are missing or wrong"},
  {key: "invalid_attachment", label: "The photo or file is missing or unclear"},
  {key: "date_mismatch", label: "The date or time doesn't match"},
  {key: "over_limit", label: "It's over the allowed limit"},
  {key: "duplicate", label: "You already sent this"},
  {key: "other", label: "Other", requiresNote: true},
];

// Susun catatan alasan.
export function buildApprovalNotes(reason, note) {
  let trimmed = "";
  if (note) {
    trimmed = note.trim();
  }
  // Cukup catatannya.
  if (!reason) {
    return trimmed;
  }
  if (reason.requiresNote) {
    return trimmed;
  }
  if (trimmed) {
    return `${reason.label}: ${trimmed}`;
  }
  return reason.label;
}
