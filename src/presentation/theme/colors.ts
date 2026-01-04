export const COLORS = {
  primaryGreen: '#6BB67E',
  primaryBlue: '#264295',
  primaryDark: '#27251F',
  darkBlue: '#1A2E6B',
  lightBlue: '#E3F2FD',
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
  
  // Aliases untuk compatibility
  text: '#232323',
  textSecondary: '#7A7A7A',
  background: '#F5F5F5',
  border: '#E0E0E0',
  success: '#4CAF50',
  error: '#FF3D00',
  warning: '#FF9800',
};

export const DARK_COLORS: typeof COLORS = {
  primaryGreen: '#6BB67E',
  primaryBlue: '#5C8ED4',
  primaryDark: '#121212',
  darkBlue: '#1E3A5F',
  lightBlue: '#2C4A6F',
  accentGreen: '#4CAF50',
  white: '#1E1E1E',  // Dark background untuk card/container
  textMain: '#FFFFFF',
  textMuted: '#B0B0B0',
  textLight: '#808080',
  backgroundMain: '#121212',  // Very dark untuk main background
  backgroundCard: '#1E1E1E',  // Sedikit lebih terang untuk card
  borderColor: '#404040',
  errorColor: '#FF5252',
  opacity: { low: 0.3, medium: 0.6, high: 0.9 },
  
  // Aliases untuk compatibility
  text: '#FFFFFF',
  textSecondary: '#B0B0B0',
  background: '#121212',
  border: '#404040',
  success: '#4CAF50',
  error: '#FF5252',
  warning: '#FFA726',
};

export type ColorScheme = typeof COLORS;