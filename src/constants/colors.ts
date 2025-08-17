export const COLORS = {
  primaryGreen: '#6BB67E',
  primaryBlue: '#264295',
  primaryDark: '#27251F',
  accentGreen: '#00704A',
  white: '#FFFFFF',
  textMain: '#232323',
  textMuted: '#7A7A7A',
  textLight: '#B0B0B0',
  backgroundMain: '#F5F5F5',
  backgroundCard: '#FFFFFF',
  borderColor: '#E0E0E0',
  errorColor: '#FF3D00',
  opacity: { low: 0.3, medium: 0.6, high: 0.9 },
};

export const DARK_COLORS: typeof COLORS = {
  primaryGreen: '#6BB67E',
  primaryBlue: '#264295',
  primaryDark: '#27251F',
  accentGreen: '#00704A',
  white: '#FFFFFF',
  textMain: '#FFFFFF',
  textMuted: '#B0B0B0',
  textLight: '#808080',
  backgroundMain: '#1A1A1A',
  backgroundCard: '#2D2D2D',
  borderColor: '#404040',
  errorColor: '#FF3D00',
  opacity: { low: 0.3, medium: 0.6, high: 0.9 },
};

export type ColorScheme = typeof COLORS;