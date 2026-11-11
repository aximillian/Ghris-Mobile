import {COLORS, DARK_COLORS, ColorScheme} from "./colors";
import {SPACING, RADIUS, SHADOWS, CONTROL} from "./spacing";
import {TYPOGRAPHY} from "./typography";

// Re-export everything
export {COLORS, DARK_COLORS, ColorScheme};
export {SPACING, RADIUS, SHADOWS, CONTROL};
export {TYPOGRAPHY};
export {
  useResponsive,
  ResponsiveProvider,
  getLayout,
  BREAKPOINTS,
} from "./responsive";
export {surface, text} from "./commonStyles";

// Export as single theme object
export const theme = {
  colors: COLORS,
  darkColors: DARK_COLORS,
  spacing: SPACING,
  radius: RADIUS,
  shadows: SHADOWS,
  typography: TYPOGRAPHY,
};
