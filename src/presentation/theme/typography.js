// Skala tipografi mengikuti HIG Apple, satuan dp (UI-GUIDELINES B §3).
// Font sistem (SF Pro di iOS, Roboto di Android). Font scale OS dihormati
// otomatis oleh <Text>; batas atasnya diatur global di App.js.

const scale = {
  largeTitle: {
    fontSize: 34,
    fontWeight: "700",
    lineHeight: 41,
    letterSpacing: -0.4,
  },
  title1: {
    fontSize: 28,
    fontWeight: "700",
    lineHeight: 34,
    letterSpacing: -0.4,
  },
  title2: {
    fontSize: 22,
    fontWeight: "600",
    lineHeight: 28,
    letterSpacing: -0.2,
  },
  title3: {
    fontSize: 20,
    fontWeight: "600",
    lineHeight: 25,
    letterSpacing: -0.2,
  },
  headline: {fontSize: 17, fontWeight: "600", lineHeight: 22},
  body: {fontSize: 16, fontWeight: "400", lineHeight: 22},
  callout: {fontSize: 16, fontWeight: "400", lineHeight: 21},
  subheadline: {fontSize: 15, fontWeight: "500", lineHeight: 20},
  footnote: {fontSize: 13, fontWeight: "400", lineHeight: 18},
  caption: {
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 16,
    letterSpacing: 0.2,
  },
};

export const TYPOGRAPHY = {
  ...scale,

  fontFamily: {
    regular: "System",
    medium: "System",
    bold: "System",
  },

  fontSize: {
    xxs: 10, // badge angka sangat kecil
    caption2: 11, // label tab bar, badge status (HIG: Caption 2)
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },

  fontWeight: {
    regular: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
  },

  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },

  letterSpacing: {
    tight: -0.4,
    normal: 0,
    wide: 0.2,
  },

  // Alias lama — dipetakan ke skala HIG agar screen lama ikut seragam.
  // h1 = title1 (judul layar), h2 = title3 (judul header/section),
  // h3 = headline (judul kartu/list item).
  h1: scale.title1,
  h2: {fontSize: 20, fontWeight: "600", lineHeight: 25, letterSpacing: -0.2},
  h3: {fontSize: 17, fontWeight: "600", lineHeight: 22},
};
