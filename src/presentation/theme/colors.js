export const COLORS = {
  isDark: false,
  primaryGreen: '#2AB574',
  primaryBlue: '#1C449B',
  primaryBlueLight: '#EEF4FF',
  primaryDark: '#27251F',
  darkBlue: '#1A2E6B',
  lightBlue: '#EEF4FF',
  accentGreen: '#5DAA72',
  white: '#FFFFFF',
  textMain: '#1C449B', // Deep Blue — primary typography
  textMuted: '#7A8DAB', // Soft blue-gray for secondary text
  textLight: '#B8C5D6',
  backgroundMain: '#F8FAFC', // Off-white bluish — easy on tired eyes
  backgroundCard: '#FFFFFF',
  borderColor: '#E8EDF4', // Very subtle border
  errorColor: '#E53E3E',
  tabBarBackground: '#FFFFFF',
  tabBarBorder: '#E8EDF4',
  tabBarActive: '#1C449B',
  tabBarInactive: '#8A94A6',
  iconBrandBlue: '#1C449B',
  iconOnPrimary: '#FFFFFF',
  opacity: {low: 0.3, medium: 0.6, high: 0.9},

  // Aliases untuk compatibility
  text: '#1C449B',
  textSecondary: '#7A8DAB',
  background: '#F8FAFC',
  border: '#E8EDF4',
  success: '#2AB574',
  successLight: '#E8F5EA',
  error: '#E53E3E',
  warning: '#F6AD55',

  // Status/tint tokens — dipakai bareng oleh StatusBadgeHelper, stat card
  // (Home/LeadHome), dan alert banner supaya tidak ada palet warna duplikat
  // di luar file ini.
  statusPendingBg: '#FFE8D6',
  statusPendingText: '#E65100',
  statusRejectedBg: '#FFEBEE',
  statusRejectedText: '#C62828',
  statusLeadBg: '#FFF9C4',
  statusLeadText: '#F57F17',
  statusHrBg: '#E8F5E9',
  statusHrText: '#2E7D32',
  tintBlueBg: '#E3F2FD',
  tintPurpleBg: '#F3E5F5',
  accentPurple: '#9C27B0',
};

export const DARK_COLORS = {
  isDark: true,
  primaryGreen: '#2AB574',
  primaryBlue: '#1C449B',
  primaryBlueLight: '#22345A',
  primaryDark: '#121212',
  darkBlue: '#183066',
  lightBlue: '#22345A',
  accentGreen: '#5DAA72',
  white: '#1E1E1E', // Dark background untuk card/container
  textMain: '#EAF0FF',
  textMuted: '#A6B3CB',
  textLight: '#7E8AA3',
  backgroundMain: '#0F141F',
  backgroundCard: '#1A2233',
  borderColor: '#2B3952',
  errorColor: '#FF5252',
  tabBarBackground: '#121A29',
  tabBarBorder: '#23324A',
  tabBarActive: '#1C449B',
  tabBarInactive: '#9BA7BE',
  iconBrandBlue: '#1C449B',
  iconOnPrimary: '#FFFFFF',
  opacity: {low: 0.3, medium: 0.6, high: 0.9},

  // Aliases untuk compatibility
  text: '#FFFFFF',
  textSecondary: '#B0B0B0',
  background: '#121212',
  border: '#404040',
  success: '#4CAF50',
  successLight: '#1B3320',
  error: '#FF5252',
  warning: '#FFA726',

  // Status/tint tokens — lihat catatan di COLORS di atas.
  statusPendingBg: '#3D2817',
  statusPendingText: '#FF9800',
  statusRejectedBg: '#3D1717',
  statusRejectedText: '#EF5350',
  statusLeadBg: '#3D3617',
  statusLeadText: '#FDD835',
  statusHrBg: '#1A2E1A',
  statusHrText: '#66BB6A',
  tintBlueBg: '#1E3A5F',
  tintPurpleBg: '#3D2A4D',
  accentPurple: '#9C27B0',
};
