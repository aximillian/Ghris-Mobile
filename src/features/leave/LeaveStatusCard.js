import React, {useMemo} from "react";
import {View, Text, StyleSheet} from "react-native";
import InfoRow from "../../presentation/components/common/InfoRow";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {
  getStatusBadgeConfig,
  getStatusBadgeStyles,
} from "../../shared/utils/StatusBadgeHelper";
import {formatWaiting, rejectedByText} from "../../shared/utils/approvalState";
import {formatDay} from "./leaveFormat";

// Ubah waktu ISO jadi tanggal singkat, contoh "11 Aug 2025".
function formatSentDate(value) {
  if (!value) {
    return "-";
  }
  return formatDay(String(value).slice(0, 10));
}

// Kartu status detail cuti.
function LeaveStatusCard(props) {
  const leave = props.leave;
  const isLead = props.isLead;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const badge = getStatusBadgeConfig(
    leave.approvalStatus,
    styles,
    leave.waitingFor,
    false,
  );
  let rejectedBy = "";
  if (leave.approvalStatus === "rejected") {
    rejectedBy = rejectedByText(leave.rejectionLevel);
  }
  const showSender = isLead && Boolean(leave.userName);
  // Cuti yang disetujui Lead tidak bisa diubah.
  const showChangeNote = !isLead && leave.approvalStatus === "approved_lead";
  const showReason =
    leave.approvalStatus === "rejected" && Boolean(leave.rejectionNotes);

  return (
    <View style={styles.card}>
      <View style={styles.statusTop}>
        <View style={[styles.statusBadge, badge.style]}>
          <Text style={badge.textStyle}>{badge.text}</Text>
        </View>
        <Text style={styles.sentText}>
          Sent {formatSentDate(leave.createdAt)}
        </Text>
      </View>
      {showSender && (
        <Text style={styles.statusLine}>From {leave.userName}</Text>
      )}
      {Boolean(rejectedBy) && (
        <Text style={styles.statusLine}>{rejectedBy}</Text>
      )}
      {leave.waitingFor && (
        <Text style={styles.statusLine}>
          {formatWaiting(leave.waitingFor, leave.waitingSince)}
        </Text>
      )}
      {showChangeNote && (
        <Text style={styles.statusNote}>
          Need to change it? Cancel it and send a new one.
        </Text>
      )}
      {showReason && (
        <View style={styles.rejectBox}>
          <InfoRow label="Reason" value={leave.rejectionNotes} multiline last />
        </View>
      )}
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    card: {
      ...surface.card(theme),
      padding: SPACING.md,
    },
    statusTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    ...getStatusBadgeStyles(theme),
    sentText: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
    statusLine: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
      marginTop: SPACING.sm,
    },
    statusNote: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: SPACING.sm,
    },
    rejectBox: {
      marginTop: SPACING.sm,
    },
  });

export default LeaveStatusCard;
