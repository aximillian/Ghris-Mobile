import {getStatusBadgeConfig} from "../../shared/utils/StatusBadgeHelper";

// Badge status pengajuan reimbursement.
export function reimbursementBadge(item, styles) {
  return getStatusBadgeConfig(
    item.approvalStatus,
    styles,
    item.waitingFor,
    false,
  );
}

// Ubah angka jadi Rupiah.
export function formatRupiah(amount) {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

// Beri titik ribuan saat mengetik.
export function formatAmountInput(text) {
  const digits = String(text).replace(/\D/g, "");
  if (digits === "") {
    return "";
  }
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// Ubah "1.250.000" jadi angka.
export function parseAmountInput(text) {
  const digits = String(text).replace(/\D/g, "");
  if (digits === "") {
    return 0;
  }
  return Number(digits);
}

// Ubah waktu ISO jadi tanggal singkat, contoh "11 Aug 2025".
export function formatSentDate(value) {
  if (!value) {
    return "-";
  }
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Contoh: 1 jadi "1 item", 3 jadi "3 items".
export function formatItemCount(count) {
  if (count === 1) {
    return "1 item";
  }
  return `${count} items`;
}
