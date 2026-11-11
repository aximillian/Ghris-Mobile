import {useThemeMode} from "../theme/ThemeContext";
import {COLORS, DARK_COLORS} from "../theme/colors";

export function useAppTheme() {
  const {mode} = useThemeMode();
  return mode === "dark" ? DARK_COLORS : COLORS;
}
