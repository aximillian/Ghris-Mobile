import {useThemeMode} from "../theme/ThemeContext";
import {COLORS, DARK_COLORS} from "../theme/colors";

// Warna sesuai mode.
export function useAppTheme() {
  const themeMode = useThemeMode();
  if (themeMode.mode === "dark") {
    return DARK_COLORS;
  }
  return COLORS;
}
