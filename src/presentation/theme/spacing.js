// Jarak hanya tiga ukuran: 8, 16, 24.
export const SPACING = {
  sm: 8,
  md: 16,
  lg: 24,
};

// Jarak isi ke tepi layar, sama di semua sisi.
export const SCREEN_MARGIN = SPACING.md;

// Sudut menurut peran komponen.
export const RADIUS = {
  badge: 6,
  tile: 10,
  control: 14,
  card: 20,
  dialog: 24,
  sheet: 28,
  full: 9999,
};

// Tingkat bayangan.
const ink = "#060606";

export const SHADOWS = {
  none: {
    shadowColor: "transparent",
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: ink,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.04,
    shadowRadius: 20,
    elevation: 1,
  },
  md: {
    shadowColor: ink,
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 3,
  },
  lg: {
    shadowColor: ink,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.09,
    shadowRadius: 10,
    elevation: 4,
  },
  xl: {
    shadowColor: ink,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
};

// Satu ukuran kontrol untuk semua layar, sama dengan Login.
// Sheet: tutup 32, cari 44, baris pilihan 46 (desain 1.85).
export const CONTROL = {
  sheetClose: 32,
  sheetSearch: 44,
  sheetRow: 46,
  field: 48,
  heightSm: 48,
  height: 50,
  borderWidth: 1,
  hitSlop: {top: 8, bottom: 8, left: 8, right: 8},
};
