// Teks nominal, tanggal, dan badge status untuk layar Reimbursement.
import {getStatusBadgeConfig} from "../../shared/utils/StatusBadgeHelper";

// Badge status. Yang sudah disetujui HR cukup "Approved", urusan berikutnya di Finance.
export function reimbursementBadge(item, styles) {
  const badge = getStatusBadgeConfig(
    item.approvalStatus,
    styles,
    item.rejectionLevel,
  );
  if (item.approvalStatus === "approved_hr") {
    badge.text = "Approved";
  }
  return badge;
}

// Ubah angka jadi teks Rupiah, contoh 1250000 jadi "Rp 1.250.000".
export function formatRupiah(amount) {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

// Rapikan isian nominal saat diketik: hanya angka, diberi titik ribuan. Contoh "1250000" jadi "1.250.000".
export function formatAmountInput(text) {
  const digits = String(text).replace(/\D/g, "");
  if (digits === "") {
    return "";
  }
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// Ubah isian nominal "1.250.000" kembali jadi angka 1250000. Isian kosong jadi 0.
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
