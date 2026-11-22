import React, {useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import Button from "../../presentation/components/common/Button";
import MetaLine from "../../presentation/components/common/MetaLine";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {
  getStatusBadgeConfig,
  getStatusBadgeStyles,
} from "../../shared/utils/StatusBadgeHelper";
import {summaryOf, waitingText, isWaitingLong} from "./approvalFormat";

// Kartu satu pengajuan di Approval.
function ApprovalCard(props) {
  const type = props.type;
  const item = props.item;
  const busy = props.busy;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const isPending = item.approvalStatus === "pending";

  // Lama menunggu atau badge status.
  function renderStatus() {
    if (isPending) {
      if (item.isOnHold) {
        return <Text style={styles.onHold}>On hold · Talent inactive</Text>;
      }
      let waitingStyle = styles.waiting;
      if (isWaitingLong(item.createdAt)) {
        waitingStyle = styles.waitingLong;
      }
      return <Text style={waitingStyle}>{waitingText(item.createdAt)}</Text>;
    }
    const badge = getStatusBadgeConfig(
      item.approvalStatus,
      styles,
      item.waitingFor,
      type === "attendance",
    );
    return (
      <View style={[styles.statusBadge, badge.style]}>
        <Text style={badge.textStyle}>{badge.text}</Text>
      </View>
    );
  }

  // Hanya Leave yang diputuskan dari kartu.
  const showButtons = type === "leave" && isPending && !item.isOnHold;

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={props.onOpen}>
      <Text style={styles.title} numberOfLines={1}>
        {item.userName}
      </Text>
      <Text style={styles.summary} numberOfLines={1}>
        {summaryOf(type, item)}
      </Text>
      <View style={styles.bottomRow}>
        <View style={styles.flex}>
          {item.projectName && (
            <MetaLine icon="account-group-outline" text={item.projectName} />
          )}
        </View>
        {renderStatus()}
      </View>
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
      marginBottom: SPACING.smd,
      gap: SPACING.xs,
    },
    flex: {
      flex: 1,
    },
    title: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
    },
    summary: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textBody,
    },
    bottomRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      marginTop: SPACING.xs,
    },
    waiting: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
    waitingLong: {
      ...TYPOGRAPHY.footnote,
      fontWeight: "600",
      color: theme.warning,
    },
    onHold: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
    ...getStatusBadgeStyles(theme),
    buttonRow: {
      flexDirection: "row",
      gap: SPACING.sm,
      marginTop: SPACING.sm,
    },
  });

export default ApprovalCard;
