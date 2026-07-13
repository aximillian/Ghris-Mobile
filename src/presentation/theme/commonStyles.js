import {StyleSheet} from 'react-native';
import {SPACING} from './spacing';
import {TYPOGRAPHY} from './typography';

/**
 * Common reusable styles for consistent UI across the app
 */
export const createCommonStyles = theme =>
  StyleSheet.create({
    // ==================== CONTAINERS ====================
    screenContainer: {
      flex: 1,
      backgroundColor: theme.background,
    },

    safeArea: {
      flex: 1,
      backgroundColor: theme.background,
    },

    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.background,
    },

    loadingText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      marginTop: SPACING.md,
    },

    // ==================== HEADERS ====================
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: SPACING.lg,
      paddingVertical: SPACING.md,
      backgroundColor: theme.backgroundCard,
      elevation: 3,
      shadowColor: '#1C449B',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.07,
      shadowRadius: 8,
    },

    headerTitle: {
      ...TYPOGRAPHY.h2,
      color: theme.text,
      fontWeight: '600',
    },

    headerButton: {
      padding: SPACING.sm,
      borderRadius: 8,
    },

    // ==================== CARDS ====================
    card: {
      backgroundColor: theme.backgroundCard,
      borderRadius: 20,
      padding: SPACING.lg,
      marginBottom: SPACING.md,
      elevation: 3,
      shadowColor: '#1C449B',
      shadowOffset: {width: 0, height: 3},
      shadowOpacity: 0.08,
      shadowRadius: 10,
    },

    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: SPACING.md,
    },

    cardTitle: {
      ...TYPOGRAPHY.h3,
      color: theme.text,
      fontWeight: '600',
    },

    cardContent: {
      gap: SPACING.sm,
    },

    // ==================== INPUTS ====================
    inputContainer: {
      marginBottom: SPACING.md,
    },

    label: {
      ...TYPOGRAPHY.body,
      color: theme.text,
      fontWeight: '600',
      marginBottom: SPACING.sm,
    },

    labelRequired: {
      color: '#E53E3E',
      fontWeight: '700',
    },

    input: {
      ...TYPOGRAPHY.body,
      backgroundColor: theme.backgroundSecondary,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 20,
      padding: SPACING.md,
      color: theme.text,
      minHeight: 48,
    },

    inputFocused: {
      borderColor: theme.primaryBlue,
      borderWidth: 2,
    },

    inputError: {
      borderColor: '#E53E3E',
    },

    inputDisabled: {
      backgroundColor: theme.border,
      opacity: 0.6,
    },

    textArea: {
      minHeight: 100,
      textAlignVertical: 'top',
      paddingTop: SPACING.md,
    },

    inputHint: {
      ...TYPOGRAPHY.caption,
      color: theme.textMuted,
      marginTop: SPACING.xs,
    },

    inputError: {
      ...TYPOGRAPHY.caption,
      color: '#E53E3E',
      marginTop: SPACING.xs,
    },

    // ==================== BUTTONS ====================
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.primaryBlue,
      paddingVertical: SPACING.md,
      paddingHorizontal: SPACING.lg,
      borderRadius: 20,
      gap: SPACING.sm,
      minHeight: 48,
    },

    buttonText: {
      ...TYPOGRAPHY.body,
      color: theme.white,
      fontWeight: '600',
    },

    buttonDisabled: {
      opacity: 0.5,
    },

    buttonSecondary: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.border,
    },

    buttonSecondaryText: {
      color: theme.text,
    },

    buttonDanger: {
      backgroundColor: '#E53E3E',
    },

    buttonSuccess: {
      backgroundColor: '#38A169',
    },

    buttonSmall: {
      paddingVertical: SPACING.sm,
      paddingHorizontal: SPACING.md,
      minHeight: 36,
    },

    buttonLarge: {
      paddingVertical: SPACING.lg,
      paddingHorizontal: SPACING.xl,
      minHeight: 56,
    },

    // ==================== LISTS ====================
    listContainer: {
      padding: SPACING.md,
    },

    listItem: {
      backgroundColor: theme.backgroundCard,
      borderRadius: 20,
      padding: SPACING.md,
      marginBottom: SPACING.sm,
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.md,
      elevation: 2,
      shadowColor: '#1C449B',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.06,
      shadowRadius: 6,
    },

    listItemContent: {
      flex: 1,
    },

    listItemTitle: {
      ...TYPOGRAPHY.body,
      color: theme.text,
      fontWeight: '600',
      marginBottom: SPACING.xs,
    },

    listItemSubtitle: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
    },

    listSeparator: {
      height: SPACING.sm,
    },

    emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: SPACING.xxl,
      paddingHorizontal: SPACING.xl,
    },

    emptyStateIcon: {
      marginBottom: SPACING.lg,
    },

    emptyStateTitle: {
      ...TYPOGRAPHY.h3,
      color: theme.text,
      fontWeight: '600',
      textAlign: 'center',
      marginBottom: SPACING.sm,
    },

    emptyStateMessage: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      textAlign: 'center',
    },

    // ==================== BADGES ====================
    badge: {
      paddingHorizontal: SPACING.sm,
      paddingVertical: SPACING.xs,
      borderRadius: 12,
      alignSelf: 'flex-start',
    },

    badgeText: {
      ...TYPOGRAPHY.caption,
      fontWeight: '600',
    },

    badgePrimary: {
      backgroundColor: theme.primaryBlue + '20',
    },

    badgePrimaryText: {
      color: theme.primaryBlue,
    },

    badgeSuccess: {
      backgroundColor: '#38A16920',
    },

    badgeSuccessText: {
      color: '#38A169',
    },

    badgeWarning: {
      backgroundColor: '#D6990020',
    },

    badgeWarningText: {
      color: '#D69900',
    },

    badgeDanger: {
      backgroundColor: '#E53E3E20',
    },

    badgeDangerText: {
      color: '#E53E3E',
    },

    // ==================== MODALS ====================
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'flex-end',
    },

    modalContent: {
      backgroundColor: theme.backgroundCard,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: SPACING.xl,
      maxHeight: '90%',
    },

    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: SPACING.lg,
    },

    modalTitle: {
      ...TYPOGRAPHY.h2,
      color: theme.text,
      fontWeight: '600',
    },

    modalBody: {
      flex: 1,
    },

    modalFooter: {
      flexDirection: 'row',
      gap: SPACING.md,
      marginTop: SPACING.lg,
    },

    // ==================== DROPDOWNS ====================
    dropdownContainer: {
      position: 'relative',
    },

    dropdown: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: theme.backgroundSecondary,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 20,
      padding: SPACING.md,
      minHeight: 48,
    },

    dropdownText: {
      ...TYPOGRAPHY.body,
      color: theme.text,
    },

    dropdownPlaceholder: {
      ...TYPOGRAPHY.body,
      color: theme.textMuted,
    },

    dropdownList: {
      backgroundColor: theme.backgroundCard,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      marginTop: SPACING.xs,
      maxHeight: 200,
      elevation: 6,
      shadowColor: '#1C449B',
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: 0.1,
      shadowRadius: 12,
    },

    dropdownItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: SPACING.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },

    dropdownItemLast: {
      borderBottomWidth: 0,
    },

    dropdownItemSelected: {
      backgroundColor: theme.primaryBlue + '10',
    },

    dropdownItemText: {
      ...TYPOGRAPHY.body,
      color: theme.text,
    },

    dropdownItemTextSelected: {
      color: theme.primaryBlue,
      fontWeight: '600',
    },

    // ==================== SECTIONS ====================
    section: {
      backgroundColor: theme.backgroundCard,
      padding: SPACING.lg,
      marginBottom: SPACING.md,
    },

    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: SPACING.md,
    },

    sectionTitle: {
      ...TYPOGRAPHY.h3,
      color: theme.text,
      fontWeight: '600',
    },

    sectionDivider: {
      height: 1,
      backgroundColor: theme.border,
      marginVertical: SPACING.md,
    },

    // ==================== UTILITIES ====================
    row: {
      flexDirection: 'row',
      alignItems: 'center',
    },

    rowBetween: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },

    column: {
      flexDirection: 'column',
    },

    centered: {
      justifyContent: 'center',
      alignItems: 'center',
    },

    flex1: {
      flex: 1,
    },

    shadow: {
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.08,
      shadowRadius: 4,
    },

    shadowLarge: {
      elevation: 4,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: 0.12,
      shadowRadius: 8,
    },
  });
