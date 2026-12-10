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

  secondary50: "#EDF5EF",
  secondary200: "#BAD8C2",
  secondary500: "#2D8C4D",
  secondary700: "#287A43",
  secondary800: "#246B3B",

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

  warningText: "#8A6416",
  warningBg: "#FBF5E8",
  warningLine: "#E4C985",
  dangerText: "#B43B3B",
  dangerBg: "#FBEEEE",
  dangerBorder: "#E6BBBB",
};

export const COLORS = {
  isDark: false,

  // Nama semantik, dipakai untuk kode baru.
  canvas: PALETTE.neutral50,
  surface: "#FFFFFF",
  surfaceMuted: PALETTE.neutral100,
  textPrimary: PALETTE.ink,
  textDisabled: "#A3B1C2",
  primary: PALETTE.primary500,
  primaryPressed: PALETTE.primary600,
  primarySoft: PALETTE.primary50,
  primaryMuted: PALETTE.primary300,
  brandGreen: PALETTE.secondary500,
  successSoft: PALETTE.secondary50,
  warningSoft: PALETTE.warningBg,
  danger: PALETTE.dangerText,
  dangerSoft: PALETTE.dangerBg,
  infoSoft: PALETTE.primary50,
  neutral: PALETTE.neutral500,
  neutralSoft: PALETTE.neutral100,

  // ── Brand ────────────────────────────────────────────────────────────────
  primaryBlue: PALETTE.primary500, // aksi: tombol utama, link, tab aktif
  primaryHover: PALETTE.primary600, // pressed / teks di atas latar tonal
  primaryBorder: PALETTE.primary200,
  primaryBlueLight: PALETTE.primary50, // latar tonal (seleksi, chip, ikon)
  primaryTonalPressed: PALETTE.primary100,
  lightBlue: PALETTE.primary50,
  tintBlueBg: PALETTE.primary50,
  darkBlue: "#0D2E7D", // latar gelap auth/hero
  primaryGreen: PALETTE.secondary500, // dekoratif saja (logo, progress, titik)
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
  errorPressed: "#9B3030",
  errorLight: PALETTE.dangerBg,
  errorBorder: PALETTE.dangerBorder,
  info: PALETTE.primary500,
  infoLight: PALETTE.primary50,

  // Status Leave dan Reimbursement.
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

  // Status Attendance.
  statusAttendancePendingBg: PALETTE.warningBg,
  statusAttendancePendingText: PALETTE.warningText,
  statusAttendanceApprovedBg: PALETTE.secondary50,
  statusAttendanceApprovedText: PALETTE.secondary700,

  // Badge status solid.
  badgeWarningBg: "#D6A32A",
  badgeWarningText: PALETTE.ink,
  badgeInfoBg: PALETTE.primary500,
  badgeInfoText: "#FFFFFF",
  badgeSuccessBg: PALETTE.secondary700,
  badgeSuccessText: "#FFFFFF",
  badgeDangerBg: PALETTE.dangerText,
  badgeDangerText: "#FFFFFF",
  badgeNeutralBg: PALETTE.neutral500,
  badgeNeutralText: "#FFFFFF",

  // Nama lama "ungu", warnanya kini biru muda dari palet.
  accentPurple: PALETTE.primary300,
  tintPurpleBg: PALETTE.primary50,

  // ── Navigasi ─────────────────────────────────────────────────────────────
  tabBarBackground: "#FFFFFF",
  tabBarBorder: PALETTE.neutral200,
  tabBarActive: PALETTE.primary500,
  tabBarInactive: PALETTE.neutral500,

  // ── Lapisan ──────────────────────────────────────────────────────────────
  shadow: PALETTE.ink, // bayangan abu gelap, tidak berwarna
  overlay: "rgba(6,6,6,0.40)", // backdrop modal
  overlayStrong: "rgba(6,6,6,0.92)", // viewer gambar layar penuh
  onPrimaryMuted: "rgba(255,255,255,0.80)", // teks sekunder di atas primary
  onPrimaryFill: PALETTE.primary600, // permukaan solid di atas primary
  onPrimaryBorder: "rgba(255,255,255,0.50)",
  focusRing: "rgba(34,77,173,0.25)",

  opacity: {low: 0.3, medium: 0.6, high: 0.9},
};

// Palet gelap: slate kebiruan dengan biru dan hijau brand.
const DARK = {
  canvas: "#0B1220",
  surface: "#162032",
  surfaceMuted: "#1D2940",
  hover: "#22314A",
  fill: "#24324A",
  border: "#2C3A50",
  borderStrong: "#3E4E66",
  textPrimary: "#F1F5F9",
  textBody: "#E2E8F0",
  textSecondary: "#C2CCDA",
  textTertiary: "#94A3B8",
  textDisabled: "#4F5D72",
  primary: PALETTE.primary400,
  primaryPressed: PALETTE.primary300,
  primarySoft: "#17345A",
  primarySoftPressed: "#1E406B",
  primaryMuted: "#3B5577",
  onPrimary: "#0B1220",
  brandGreen: "#4FB874",
  success: "#34D399",
  successSoft: "#0F3D2E",
  successBorder: "#1A5A43",
  warning: "#FBBF24",
  warningSoft: "#443208",
  danger: "#F87171",
  dangerPressed: "#FCA5A5",
  dangerSoft: "#4A1C1F",
  dangerBorder: "#6B2A2E",
  neutral: "#94A3B8",
  neutralSoft: "#22314A",
};

// Warna mode gelap.
export const DARK_COLORS = {
  ...COLORS,
  isDark: true,

  // Nama semantik.
  canvas: DARK.canvas,
  surface: DARK.surface,
  surfaceMuted: DARK.surfaceMuted,
  textPrimary: DARK.textPrimary,
  textDisabled: DARK.textDisabled,
  primary: DARK.primary,
  primaryPressed: DARK.primaryPressed,
  primarySoft: DARK.primarySoft,
  primaryMuted: DARK.primaryMuted,
  brandGreen: DARK.brandGreen,
  successSoft: DARK.successSoft,
  warningSoft: DARK.warningSoft,
  danger: DARK.danger,
  dangerSoft: DARK.dangerSoft,
  infoSoft: DARK.primarySoft,
  neutral: DARK.neutral,
  neutralSoft: DARK.neutralSoft,

  primaryBlue: DARK.primary,
  primaryHover: DARK.primaryPressed,
  primaryBorder: DARK.primaryMuted,
  primaryBlueLight: DARK.primarySoft,
  primaryTonalPressed: DARK.primarySoftPressed,
  lightBlue: DARK.primarySoft,
  tintBlueBg: DARK.primarySoft,
  darkBlue: PALETTE.primary800,
  primaryGreen: DARK.brandGreen,
  accentGreen: DARK.brandGreen,
  primaryDark: DARK.canvas,
  iconBrandBlue: DARK.primary,
  iconOnPrimary: DARK.onPrimary,
  onPrimary: DARK.onPrimary,

  ink: DARK.textPrimary,
  textMain: DARK.textPrimary,
  text: DARK.textPrimary,
  textBody: DARK.textBody,
  textSecondary: DARK.textSecondary,
  textMuted: DARK.textSecondary,
  darkGray: DARK.textSecondary,
  textLight: DARK.textTertiary,
  textTertiary: DARK.textTertiary,

  white: DARK.surface,
  backgroundCard: DARK.surface,
  backgroundMain: DARK.canvas,
  background: DARK.canvas,
  backgroundSecondary: DARK.surfaceMuted,
  backgroundHover: DARK.hover,
  fill: DARK.fill,
  borderColor: DARK.border,
  border: DARK.border,
  lightGray: DARK.border,
  separator: DARK.border,
  borderStrong: DARK.borderStrong,

  success: DARK.success,
  successHover: DARK.success,
  successLight: DARK.successSoft,
  successBorder: DARK.successBorder,
  warning: DARK.warning,
  warningLight: DARK.warningSoft,
  warningLine: DARK.warning,
  errorColor: DARK.danger,
  error: DARK.danger,
  errorPressed: DARK.dangerPressed,
  errorLight: DARK.dangerSoft,
  errorBorder: DARK.dangerBorder,
  info: DARK.primary,
  infoLight: DARK.primarySoft,

  statusPendingBg: DARK.warningSoft,
  statusPendingText: DARK.warning,
  statusRejectedBg: DARK.dangerSoft,
  statusRejectedText: DARK.danger,
  statusLeadBg: DARK.primarySoft,
  statusLeadText: DARK.primary,
  statusHrBg: DARK.successSoft,
  statusHrText: DARK.success,
  statusNeutralBg: DARK.neutralSoft,
  statusNeutralText: DARK.textSecondary,
  statusAttendancePendingBg: DARK.warningSoft,
  statusAttendancePendingText: DARK.warning,
  statusAttendanceApprovedBg: DARK.successSoft,
  statusAttendanceApprovedText: DARK.success,

  // Badge solid di dark mode: latar terang, teks gelap.
  badgeWarningBg: DARK.warning,
  badgeWarningText: DARK.onPrimary,
  badgeInfoBg: DARK.primary,
  badgeInfoText: DARK.onPrimary,
  badgeSuccessBg: DARK.success,
  badgeSuccessText: DARK.onPrimary,
  badgeDangerBg: DARK.danger,
  badgeDangerText: DARK.onPrimary,
  badgeNeutralBg: DARK.neutral,
  badgeNeutralText: DARK.onPrimary,

  accentPurple: DARK.primary,
  tintPurpleBg: DARK.primarySoft,

  tabBarBackground: DARK.surface,
  tabBarBorder: DARK.border,
  tabBarActive: DARK.primary,
  tabBarInactive: DARK.textSecondary,

  shadow: "#000000",
  overlay: "rgba(0,0,0,0.60)",
  overlayStrong: "rgba(0,0,0,0.95)",
  onPrimaryMuted: "rgba(11,18,32,0.80)",
  onPrimaryFill: PALETTE.primary300,
  onPrimaryBorder: "rgba(11,18,32,0.50)",
  focusRing: "rgba(111,143,214,0.35)",
};
