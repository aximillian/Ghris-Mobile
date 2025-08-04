export const COLORS = {
  // Primary Colors - Your Brand Colors
  primaryGreen: '#6BB67E',
  primaryBlue: '#264295',
  primaryDark: '#27251F',
  accentGreen: '#00704A',
  white: '#FFFFFF',
  
  // Text Colors
  textMain: '#232323',
  textMuted: '#6B7280',
  textLight: '#9CA3AF',
  textInverse: '#FFFFFF',
  
  // Background Colors
  backgroundMain: '#FAFAFA',
  backgroundCard: '#FFFFFF',
  backgroundOverlay: 'rgba(39, 37, 31, 0.6)',
  
  // Border & Divider Colors
  borderColor: '#E5E7EB',
  divider: '#F3F4F6',
  
  // Status Colors
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
  
  // Gradient Colors
  gradientGreen: ['#6BB67E', '#00704A'],
  gradientBlue: ['#264295', '#1E3A8A'],
  gradientLight: ['#FAFAFA', '#F9FAFB'],
  
  // Shadow Colors
  shadow: {
    light: 'rgba(107, 182, 126, 0.1)',
    medium: 'rgba(38, 66, 149, 0.15)',
    dark: 'rgba(39, 37, 31, 0.2)',
  },
  
  // Transparency Variants
  opacity: {
    primaryGreen10: 'rgba(107, 182, 126, 0.1)',
    primaryGreen20: 'rgba(107, 182, 126, 0.2)',
    primaryBlue10: 'rgba(38, 66, 149, 0.1)',
    primaryBlue20: 'rgba(38, 66, 149, 0.2)',
    dark50: 'rgba(39, 37, 31, 0.5)',
    dark80: 'rgba(39, 37, 31, 0.8)',
  },
} as const;

export const DARK_COLORS = {
  ...COLORS,
  // Override for dark theme
  backgroundMain: '#1A1A1A',
  backgroundCard: '#2D2D2D',
  textMain: '#FFFFFF',
  textMuted: '#B0B0B0',
  textLight: '#808080',
  borderColor: '#404040',
  divider: '#333333',
  
  // Dark theme gradients
  gradientLight: ['#1A1A1A', '#2D2D2D'],
  
  // Dark theme shadows
  shadow: {
    light: 'rgba(0, 0, 0, 0.3)',
    medium: 'rgba(0, 0, 0, 0.5)',
    dark: 'rgba(0, 0, 0, 0.7)',
  },
} as const;

export type ColorScheme = typeof COLORS;
