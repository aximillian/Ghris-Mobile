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
import {formatSentDate} from "./attendanceFormat";

// Kartu status detail laporan kerja.
function AttendanceStatusCard(props) {
  const log = props.log;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const badge = getStatusBadgeConfig(log.approvalStatus, styles, null, true);
  let rejectedBy = "";
  if (log.approvalStatus === "rejected") {
    rejectedBy = rejectedByText(log.rejectionLevel);
  }
  const showSender = props.isLead && Boolean(log.userName);
  const showReason =
    log.approvalStatus === "rejected" && Boolean(log.rejectionNotes);

  return (
    <View style={styles.card}>
      <View style={styles.statusTop}>
        <View style={[styles.statusBadge, badge.style]}>
          <Text style={badge.textStyle}>{badge.text}</Text>
        </View>
        <Text style={styles.metaText}>
          Sent {formatSentDate(log.createdAt)}
        </Text>
      </View>
      {showSender && <Text style={styles.statusLine}>From {log.userName}</Text>}
      {Boolean(rejectedBy) && (
        <Text style={styles.statusLine}>{rejectedBy}</Text>
      )}
      {log.waitingFor && (
        <Text style={styles.statusLine}>
          {formatWaiting(log.waitingFor, log.waitingSince)}
        </Text>
      )}
      {showReason && (
        <View style={styles.rejectBox}>
          <InfoRow label="Reason" value={log.rejectionNotes} multiline last />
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
    metaText: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
    statusLine: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
      marginTop: SPACING.sm,
    },
    rejectBox: {
      marginTop: SPACING.sm,
    },
  });

export default AttendanceStatusCard;
