import React, {useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Button from "../../presentation/components/common/Button";
import MetaLine from "../../presentation/components/common/MetaLine";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {
  getStatusBadgeConfig,
  getStatusBadgeStyles,
} from "../../shared/utils/StatusBadgeHelper";
import {summaryOf, waitingText, isWaitingLong} from "./approvalFormat";

// Ikon meta sesuai jenis pengajuan.
const META_ICON = {
  attendance: "calendar-clock",
  leave: "calendar-range",
  reimbursement: "cash-multiple",
};

// Kartu satu pengajuan di Approval.
function ApprovalCard(props) {
  const type = props.type;
  const item = props.item;
  const busy = props.busy;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const isPending = item.approvalStatus === "pending";

  // Badge status di kanan atas, juga saat masih menunggu.
  const badge = getStatusBadgeConfig(
    item.approvalStatus,
    styles,
    item.waitingFor,
    type === "attendance",
  );

  // Satu baris meta: ringkasan • tim • lama menunggu.
  const metaParts = [summaryOf(type, item)];
  if (item.projectName) {
    metaParts.push(` • ${item.projectName}`);
  }
  if (isPending) {
    let waitingStyle = styles.waiting;
    if (isWaitingLong(item.createdAt)) {
      waitingStyle = styles.waitingLong;
    }
    metaParts.push(" • ");
    metaParts.push(
      <Text key="waiting" style={waitingStyle}>
        {waitingText(item.createdAt)}
      </Text>,
    );
  }

  // Hanya Leave yang diputuskan dari kartu.
  const showButtons = type === "leave" && isPending && !item.isOnHold;

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={props.onOpen}>
      <View style={styles.titleRow}>
        <Text style={styles.title} numberOfLines={1}>
          {item.userName}
        </Text>
        <View style={[styles.statusBadge, badge.style]}>
          <Text style={badge.textStyle}>{badge.text}</Text>
        </View>
      </View>
      <MetaLine icon={META_ICON[type]} text={metaParts} numberOfLines={2} />
      {isPending && item.isOnHold ? (
        <View style={styles.onHoldChip}>
          <Icon
            name="pause-circle-outline"
            size={16}
            color={theme.textSecondary}
          />
          <Text style={styles.onHoldText}>On hold · Talent inactive</Text>
        </View>
      ) : null}
      {showButtons && (
        <View style={styles.buttonRow}>
          <Button
            title="Reject"
            variant="dangerTonal"
            size="small"
            disabled={busy}
            onPress={props.onReject}
            style={styles.flex}
          />
          <Button
            title="Approve"
            variant="success"
            size="small"
            loading={busy}
            disabled={busy}
            onPress={props.onApprove}
            style={styles.flex}
          />
        </View>
      )}
    </TouchableOpacity>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    card: {
      ...surface.card(theme),
      padding: SPACING.md,
      marginBottom: SPACING.md,
      gap: SPACING.sm,
    },
    flex: {
      flex: 1,
    },
    titleRow: {
      flexDirection: "row",
      alignItems: "flex-start",
    },
    title: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
      flex: 1,
      minWidth: 0,
    },
    waiting: {
      color: theme.textSecondary,
    },
    waitingLong: {
      fontWeight: "600",
      color: theme.warning,
    },
    onHoldChip: {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      gap: SPACING.sm,
      paddingHorizontal: SPACING.sm,
      paddingVertical: SPACING.sm,
      borderRadius: RADIUS.badge,
      backgroundColor: theme.badgeNeutralBg,
    },
    onHoldText: {
      ...TYPOGRAPHY.caption,
      fontWeight: "600",
      color: theme.badgeNeutralText,
    },
    ...getStatusBadgeStyles(theme),
    buttonRow: {
      flexDirection: "row",
      gap: SPACING.sm,
      marginTop: SPACING.sm,
    },
  });

export default ApprovalCard;
