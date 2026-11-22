import React, {useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import MetaLine from "../../presentation/components/common/MetaLine";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {getStatusBadgeStyles} from "../../shared/utils/StatusBadgeHelper";
import {
  formatRupiah,
  formatItemCount,
  formatSentDate,
  reimbursementBadge,
} from "./reimbursementFormat";

// Kartu satu reimbursement.
function ReimbursementCard(props) {
  const item = props.item;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const badge = reimbursementBadge(item, styles);
  const meta = `${formatItemCount(item.details.length)} · ${formatSentDate(
    item.createdAt,
  )}`;

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={props.onPress}>
      <View style={styles.cardTop}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {formatRupiah(item.totalAmount)}
        </Text>
        <View style={[styles.statusBadge, badge.style]}>
          <Text style={badge.textStyle}>{badge.text}</Text>
        </View>
      </View>
      <MetaLine icon="receipt" text={meta} />
    </TouchableOpacity>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    card: {
      ...surface.card(theme),
      padding: SPACING.md,
      marginBottom: SPACING.smd,
      gap: SPACING.sm,
    },
    cardTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    cardTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.text,
      flex: 1,
    },
    ...getStatusBadgeStyles(theme),
  });

export default ReimbursementCard;
