import React, {useMemo} from "react";
import {View, Text, StyleSheet} from "react-native";
import InfoRow from "../../presentation/components/common/InfoRow";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {getStatusBadgeStyles} from "../../shared/utils/StatusBadgeHelper";
import {formatWaiting, rejectedByText} from "../../shared/utils/approvalState";
import {
  formatRupiah,
  formatSentDate,
  formatItemCount,
  reimbursementBadge,
} from "./reimbursementFormat";

// Kartu ringkasan detail reimbursement.
function ReimbursementSummaryCard(props) {
  const reimbursement = props.reimbursement;
  const isLead = props.isLead;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const badge = reimbursementBadge(reimbursement, styles);
  const status = reimbursement.approvalStatus;
  const showSender = isLead && Boolean(reimbursement.userName);
  // Yang disetujui Lead tidak bisa diubah.
  const showChangeNote = !isLead && status === "approved_lead";
  const showReason =
    status === "rejected" && Boolean(reimbursement.rejectionNotes);
  let rejectedBy = "";
  if (status === "rejected") {
    rejectedBy = rejectedByText(reimbursement.rejectionLevel);
  }

  return (
    <View style={styles.card}>
      <View style={styles.summaryTop}>
        <View style={[styles.statusBadge, badge.style]}>
          <Text style={badge.textStyle}>{badge.text}</Text>
        </View>
        <Text style={styles.metaText}>
          Sent {formatSentDate(reimbursement.createdAt)}
        </Text>
      </View>
      <Text style={styles.total}>
        {formatRupiah(reimbursement.totalAmount)}
      </Text>
      <Text style={styles.metaText}>
        {formatItemCount(reimbursement.details.length)}
      </Text>
      {showSender && (
        <Text style={styles.statusLine}>From {reimbursement.userName}</Text>
      )}
      {Boolean(rejectedBy) && (
        <Text style={styles.statusLine}>{rejectedBy}</Text>
      )}
      {reimbursement.projectName && (
        <Text style={styles.metaText}>{reimbursement.projectName}</Text>
      )}
      {reimbursement.waitingFor && (
        <Text style={styles.statusLine}>
          {formatWaiting(reimbursement.waitingFor, reimbursement.waitingSince)}
        </Text>
      )}
      {showChangeNote && (
        <Text style={styles.statusNote}>
          Need to change it? Cancel it and send a new one.
        </Text>
      )}
      {status === "approved_hr" && (
        <Text style={styles.statusLine}>
          Approved. Finance will handle the payment.
        </Text>
      )}
      {showReason && (
        <View style={styles.rejectBox}>
          <InfoRow
            label="Reason"
            value={reimbursement.rejectionNotes}
            multiline
            last
          />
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
    summaryTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    ...getStatusBadgeStyles(theme),
    total: {
      ...TYPOGRAPHY.title1,
      color: theme.textMain,
      marginTop: SPACING.sm,
    },
    metaText: {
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
      marginTop: SPACING.xs,
    },
    rejectBox: {
      marginTop: SPACING.sm,
    },
  });

export default ReimbursementSummaryCard;
