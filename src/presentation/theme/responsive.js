import React, {createContext, useContext, useMemo} from "react";
import {useWindowDimensions} from "react-native";

// Responsif walau orientasi dikunci portrait (UI-GUIDELINES A §5):
// lebar HP berkisar 320dp (kecil) – 430dp, tablet ≥ 600dp. Konten dikunci
// lebar maksimal + center agar tidak melar di tablet/foldable (A P5).

export const BREAKPOINTS = {
  compact: 360, // < 360dp: HP kecil, padatkan gutter & ukuran display
  tablet: 600, // ≥ 600dp: tablet / foldable terbuka
  wide: 768, // ≥ 768dp: boleh 2 kolom
};

export const CONTENT_MAX_WIDTH = 640;
export const FORM_MAX_WIDTH = 560;

export const getLayout = (width, height, fontScale = 1) => {
  const isCompact = width < BREAKPOINTS.compact;
  const isTablet = width >= BREAKPOINTS.tablet;
  const isWide = width >= BREAKPOINTS.wide;
  const gutter = isCompact ? 12 : isTablet ? 24 : 16;
  // Skala lembut untuk elemen display (angka KPI, ilustrasi, avatar besar):
  // 375dp = 1. Dibatasi agar tidak ekstrem di 320dp maupun tablet.
  const factor = Math.min(Math.max(width / 375, 0.86), 1.2);
  return {
    width,
    height,
    fontScale,
    isCompact,
    isTablet,
    isWide,
    isShort: height < 680,
    gutter,
    columns: isWide ? 2 : 1,
    contentMaxWidth: CONTENT_MAX_WIDTH,
    scale: size => Math.round(size * factor),
  };
};

// Ukuran "layar" disediakan lewat context, bukan dibaca langsung dari window,
// supaya DevMultiPreview bisa memberi tiap frame ukurannya sendiri. Komponen
// wajib memakai useResponsive(), bukan useWindowDimensions/Dimensions.get.
const ResponsiveContext = createContext(null);

export function ResponsiveProvider({width, height, children}) {
  const window = useWindowDimensions();
  const w = width ?? window.width;
  const h = height ?? window.height;
  const value = useMemo(
    () => getLayout(w, h, window.fontScale),
    [w, h, window.fontScale],
  );
  return (
    <ResponsiveContext.Provider value={value}>
      {children}
    </ResponsiveContext.Provider>
  );
}

export function useResponsive() {
  const fromContext = useContext(ResponsiveContext);
  const {width, height, fontScale} = useWindowDimensions();
  const fromWindow = useMemo(
    () => getLayout(width, height, fontScale),
    [width, height, fontScale],
  );
  return fromContext ?? fromWindow;
}
