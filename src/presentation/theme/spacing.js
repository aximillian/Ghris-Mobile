// Grid 4pt (UI-GUIDELINES B §6).
export const SPACING = {
  xs: 4,
  sm: 8,
  smd: 12,
  md: 16,
  mlg: 20,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

// Radius continuous corner (B §4). Satu komponen = satu radius; kartu di
// dalam kartu memakai satu tingkat lebih kecil.
export const RADIUS = {
  xs: 6, // badge, chip, checkbox
  sm: 8, // tombol ikon kecil, tooltip, thumbnail
  md: 10, // tombol, input, dropdown, item list
  lg: 12, // kartu, panel, toast
  xl: 16, // dialog / modal, bottom sheet
  full: 9999, // avatar, pill, FAB
};

// Elevation berbasis ink, tanpa warna (B §5, D4).
// none = e0 (kartu default cukup border hairline), sm = e1, md = e2,
// lg = e3, xl = e4.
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
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: ink,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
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

// Tinggi kontrol (B §6, A P7): minimal 44dp.
export const CONTROL = {
  heightSm: 40,
  height: 48,
  heightLg: 52,
  hitSlop: {top: 8, bottom: 8, left: 8, right: 8},
};
