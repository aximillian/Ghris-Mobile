// Palet GHRIS — sumber: Dokumen/UI-GUIDELINES.md Bagian B §2 & §9.2.
// Tiga warna dasar: Primary #224DAD, Secondary #36C195, Ink #060606.
// Nama kunci lama dipertahankan (alias, lihat UI-M04) — yang berubah nilainya.
// Aturan: biru = satu-satunya warna aksi; judul/teks = ink (bukan biru);
// hijau dekoratif #36C195 tidak dipakai untuk teks (kontras 2.2:1).

const PALETTE = {
  primary50: "#EEF3FC",
  primary100: "#DCE6F8",
  primary200: "#B4C6EC",
  primary300: "#86A2DE",
  primary400: "#6F8FD6",
  primary500: "#224DAD",
  primary600: "#1B3F8E",
  primary700: "#163372",
  primary800: "#102757",

  secondary50: "#EAF8F3",
  secondary200: "#A6E6D2",
  secondary400: "#36C195",
  secondary500: "#2BA67F",
  secondary700: "#1E7A5C",
  secondary800: "#17654C",

  neutral0: "#FFFFFF",
  neutral25: "#FAFBFC",
  neutral50: "#F6F8FB",
  neutral100: "#F3F6FA",
  neutral150: "#ECEFF4",
  neutral200: "#E3E7EE",
  neutral300: "#C9D0DC",
  neutral400: "#8E95A3",
  neutral500: "#5E6573",
  neutral600: "#3A404C",
  neutral700: "#22262E",
  ink: "#060606",

  warningText: "#A15C07",
  warningBg: "#FFF7E0",
  warningLine: "#F2C230",
  dangerText: "#B42318",
  dangerBg: "#FEF2F2",
  dangerBorder: "#FECACA",
};

export const COLORS = {
  isDark: false,

  // ── Brand ────────────────────────────────────────────────────────────────
  primaryBlue: PALETTE.primary500, // aksi: tombol utama, link, tab aktif
  primaryHover: PALETTE.primary600, // pressed / teks di atas latar tonal
  primaryBorder: PALETTE.primary200,
  primaryBlueLight: PALETTE.primary50, // latar tonal (seleksi, chip, ikon)
  primaryTonalPressed: PALETTE.primary100,
  lightBlue: PALETTE.primary50,
  tintBlueBg: PALETTE.primary50,
  darkBlue: PALETTE.primary800, // latar gelap auth/hero
  primaryGreen: PALETTE.secondary400, // dekoratif saja (logo, progress, titik)
  accentGreen: PALETTE.secondary500,
  primaryDark: PALETTE.ink,
  iconBrandBlue: PALETTE.primary500,
  iconOnPrimary: "#FFFFFF",
  onPrimary: "#FFFFFF",

  // ── Teks ─────────────────────────────────────────────────────────────────
  ink: PALETTE.ink,
  textMain: PALETTE.ink, // judul & teks utama (D2: tidak biru)
  text: PALETTE.ink,
  textBody: PALETTE.neutral600,
  textSecondary: PALETTE.neutral500, // label, caption (5.9:1)
  textMuted: PALETTE.neutral500,
  darkGray: PALETTE.neutral500,
  textLight: PALETTE.neutral400, // placeholder & ikon nonaktif (non-teks)
  textTertiary: PALETTE.neutral400,

  // ── Permukaan & garis ────────────────────────────────────────────────────
  white: "#FFFFFF",
  backgroundCard: "#FFFFFF",
  backgroundMain: PALETTE.neutral50,
  background: PALETTE.neutral50,
  backgroundSecondary: PALETTE.neutral100,
  backgroundHover: PALETTE.neutral25,
  fill: PALETTE.neutral150, // input nonaktif, skeleton, track
  borderColor: PALETTE.neutral200,
  border: PALETTE.neutral200,
  lightGray: PALETTE.neutral200,
  separator: PALETTE.neutral200,
  borderStrong: PALETTE.neutral300,

  // ── Semantik ─────────────────────────────────────────────────────────────
  success: PALETTE.secondary700, // teks/ikon sukses & tombol Approve (teks putih)
  successHover: PALETTE.secondary800,
  successLight: PALETTE.secondary50,
  successBorder: PALETTE.secondary200,
  warning: PALETTE.warningText,
  warningLight: PALETTE.warningBg,
  warningLine: PALETTE.warningLine,
  errorColor: PALETTE.dangerText,
  error: PALETTE.dangerText,
  errorPressed: "#9F1D14",
  errorLight: PALETTE.dangerBg,
  errorBorder: PALETTE.dangerBorder,
  info: PALETTE.primary500,
  infoLight: PALETTE.primary50,

  // Status 2 level (Leave/Reimbursement): Pending=warning -> Approved by
  // Lead=info -> Approved by HR=success; Rejected=danger. (B §2.4)
  statusPendingBg: PALETTE.warningBg,
  statusPendingText: PALETTE.warningText,
  statusRejectedBg: PALETTE.dangerBg,
  statusRejectedText: PALETTE.dangerText,
  statusLeadBg: PALETTE.primary50,
  statusLeadText: PALETTE.primary500,
  statusHrBg: PALETTE.secondary50,
  statusHrText: PALETTE.secondary700,
  statusNeutralBg: PALETTE.neutral100,
  statusNeutralText: PALETTE.neutral500,

  // Attendance 1 level (Lead = final): Pending=warning, Approved=success.
  statusAttendancePendingBg: PALETTE.warningBg,
  statusAttendancePendingText: PALETTE.warningText,
  statusAttendanceApprovedBg: PALETTE.secondary50,
  statusAttendanceApprovedText: PALETTE.secondary700,

  // Ungu di luar palet (B §9.2) — dipetakan ke primary 300 / 50.
  accentPurple: PALETTE.primary300,
  tintPurpleBg: PALETTE.primary50,

  // ── Navigasi ─────────────────────────────────────────────────────────────
  tabBarBackground: "#FFFFFF",
  tabBarBorder: PALETTE.neutral200,
  tabBarActive: PALETTE.primary500,
  tabBarInactive: PALETTE.neutral400,

  // ── Lapisan ──────────────────────────────────────────────────────────────
  shadow: PALETTE.ink, // bayangan berbasis ink, tidak berwarna (D4)
  overlay: "rgba(6,6,6,0.40)", // backdrop modal
  overlayStrong: "rgba(6,6,6,0.92)", // viewer gambar layar penuh
  onPrimaryMuted: "rgba(255,255,255,0.80)", // teks sekunder di atas primary
  onPrimaryFill: PALETTE.primary600, // permukaan solid di atas primary
  onPrimaryBorder: "rgba(255,255,255,0.50)",
  focusRing: "rgba(34,77,173,0.25)",

  opacity: {low: 0.3, medium: 0.6, high: 0.9},
};

// Dark mode (B §2.6) — belum diaktifkan (ThemeContext mengunci light), tetapi
// setiap kunci punya padanan agar siap dipakai.
export const DARK_COLORS = {
  ...COLORS,
  isDark: true,

  primaryBlue: PALETTE.primary400,
  primaryHover: PALETTE.primary300,
  primaryBorder: "#2A3F6E",
  primaryBlueLight: "#1A2747",
  primaryTonalPressed: "#22325A",
  lightBlue: "#1A2747",
  tintBlueBg: "#1A2747",
  darkBlue: PALETTE.primary800,
  primaryGreen: "#3FD0A2",
  accentGreen: "#3FD0A2",
  primaryDark: "#0B0C0E",
  iconBrandBlue: PALETTE.primary400,
  iconOnPrimary: PALETTE.ink, // tombol terisi di dark pakai teks ink
  onPrimary: PALETTE.ink,

  ink: "#F2F4F7",
  textMain: "#F2F4F7",
  text: "#F2F4F7",
  textBody: "#D5DAE3",
  textSecondary: "#A3AAB8",
  textMuted: "#A3AAB8",
  darkGray: "#A3AAB8",
  textLight: "#6B7280",
  textTertiary: "#6B7280",

  white: "#16181C",
  backgroundCard: "#16181C",
  backgroundMain: "#0B0C0E",
  background: "#0B0C0E",
  backgroundSecondary: "#1E2126",
  backgroundHover: "#1E2126",
  fill: "#24272D",
  borderColor: "#2A2E35",
  border: "#2A2E35",
  lightGray: "#2A2E35",
  separator: "#2A2E35",
  borderStrong: "#3A3F48",

  success: "#4FD8AB",
  successHover: "#3FD0A2",
  successLight: "#12291F",
  successBorder: "#1E4636",
  warning: "#F2C230",
  warningLight: "#2E2510",
  errorColor: "#FF6B5E",
  error: "#FF6B5E",
  errorPressed: "#FF8A80",
  errorLight: "#341414",
  errorBorder: "#5A2020",
  info: PALETTE.primary400,
  infoLight: "#1A2747",

  statusPendingBg: "#2E2510",
  statusPendingText: "#F2C230",
  statusRejectedBg: "#341414",
  statusRejectedText: "#FF6B5E",
  statusLeadBg: "#1A2747",
  statusLeadText: PALETTE.primary400,
  statusHrBg: "#12291F",
  statusHrText: "#4FD8AB",
  statusNeutralBg: "#1E2126",
  statusNeutralText: "#A3AAB8",
  statusAttendancePendingBg: "#2E2510",
  statusAttendancePendingText: "#F2C230",
  statusAttendanceApprovedBg: "#12291F",
  statusAttendanceApprovedText: "#4FD8AB",

  accentPurple: PALETTE.primary400,
  tintPurpleBg: "#1A2747",

  tabBarBackground: "#16181C",
  tabBarBorder: "#2A2E35",
  tabBarActive: PALETTE.primary400,
  tabBarInactive: "#6B7280",

  shadow: "#000000",
  overlay: "rgba(0,0,0,0.60)",
  overlayStrong: "rgba(0,0,0,0.95)",
};

export const ColorScheme = {
  light: COLORS,
  dark: DARK_COLORS,
};
