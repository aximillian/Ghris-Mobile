import React, {createContext, useContext, useMemo} from "react";
import {useWindowDimensions} from "react-native";

// Batas lebar layar.
const BREAKPOINTS = {
  compact: 400,
  tablet: 600,
  wide: 768,
};

export const CONTENT_MAX_WIDTH = 640;

// Hitung ukuran tata letak dari lebar dan tinggi layar.
export function getLayout(width, height, fontScale = 1) {
  const isCompact = width < BREAKPOINTS.compact;
  const isTablet = width >= BREAKPOINTS.tablet;
  const isWide = width >= BREAKPOINTS.wide;

  let gutter = 16;
  if (isCompact) {
    gutter = 12;
  } else if (isTablet) {
    gutter = 24;
  }

  let columns = 1;
  if (isWide) {
    columns = 2;
  }

  // Skala untuk angka besar.
  const factor = Math.min(Math.max(width / 375, 0.86), 1.2);

  return {
    width: width,
    height: height,
    fontScale: fontScale,
    isCompact: isCompact,
    isTablet: isTablet,
    isWide: isWide,
    isShort: height < 680,
    gutter: gutter,
    columns: columns,
    contentMaxWidth: CONTENT_MAX_WIDTH,
    scale: size => Math.round(size * factor),
  };
}

// Ukuran layar lewat context.
const ResponsiveContext = createContext(null);

// Beri ukuran layar ke isi.
export function ResponsiveProvider(props) {
  const {width, height, children} = props;
  const window = useWindowDimensions();
  let frameWidth = window.width;
  if (width !== undefined && width !== null) {
    frameWidth = width;
  }
  let frameHeight = window.height;
  if (height !== undefined && height !== null) {
    frameHeight = height;
  }
  const value = useMemo(
    () => getLayout(frameWidth, frameHeight, window.fontScale),
    [frameWidth, frameHeight, window.fontScale],
  );
  return (
    <ResponsiveContext.Provider value={value}>
      {children}
    </ResponsiveContext.Provider>
  );
}

// Ambil ukuran tata letak.
export function useResponsive() {
  const fromContext = useContext(ResponsiveContext);
  const windowSize = useWindowDimensions();
  const fromWindow = useMemo(
    () => getLayout(windowSize.width, windowSize.height, windowSize.fontScale),
    [windowSize.width, windowSize.height, windowSize.fontScale],
  );
  if (fromContext) {
    return fromContext;
  }
  return fromWindow;
}
