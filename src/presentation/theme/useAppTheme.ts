import { useContext } from 'react';
import { ThemeMode, useThemeMode } from '../theme/ThemeContext';
import { COLORS, DARK_COLORS, ColorScheme } from '../theme/colors';

export function useAppTheme(): ColorScheme {
  const { mode } = useThemeMode();
  return mode === 'dark' ? DARK_COLORS : COLORS;
}
