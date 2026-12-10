import React, {useMemo} from "react";
import {View, Text, StyleSheet} from "react-native";
import Button from "../../presentation/components/common/Button";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, SCREEN_MARGIN} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {formatRupiah} from "./reimbursementFormat";

// Bagian bawah form reimbursement.
function ReimbursementFormFooter(props) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.footer}>
      {props.formError && (
        <Text style={styles.footerError}>{props.formError}</Text>
      )}
      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>{formatRupiah(props.total)}</Text>
      </View>
      <Button
        title={props.sendTitle}
        size="large"
        fullWidth
        loading={props.isSending}
        disabled={props.isDisabled}
        onPress={props.onSend}
      />
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    footer: {
      paddingHorizontal: SCREEN_MARGIN,
      paddingTop: SPACING.sm,
      paddingBottom: SPACING.md,
      backgroundColor: theme.background,
      borderTopWidth: 1,
      borderTopColor: theme.separator,
      gap: SPACING.sm,
    },
    footerError: {
      ...TYPOGRAPHY.footnote,
      color: theme.errorColor,
    },
    totalRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    totalLabel: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textSecondary,
    },
    totalValue: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
    },
  });

export default ReimbursementFormFooter;
