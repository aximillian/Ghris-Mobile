// Kartu satu pengajuan di layar Approval. Ketuk untuk membuka detail; Leave yang menunggu punya tombol Reject/Approve kecil.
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
  getAttendanceStatusBadgeConfig,
  getStatusBadgeStyles,
} from "../../shared/utils/StatusBadgeHelper";
import {summaryOf, waitingText, isWaitingLong} from "./approvalFormat";

// type: "attendance", "leave", atau "reimbursement". busy: keputusan untuk kartu ini sedang dikirim.
const ApprovalCard = ({type, item, busy, onOpen, onApprove, onReject}) => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const isPending = item.approvalStatus === "pending";

  // Bagian kanan bawah: lama menunggu untuk yang menunggu, badge status untuk riwayat.
  function renderStatus() {
    if (isPending) {
      if (item.isOnHold) {
        return <Text style={s.onHold}>On hold · Talent inactive</Text>;
      }
      let waitingStyle = s.waiting;
      if (isWaitingLong(item.createdAt)) {
        waitingStyle = s.waitingLong;
      }
      return <Text style={waitingStyle}>{waitingText(item.createdAt)}</Text>;
    }
    let badge;
    if (type === "attendance") {
      badge = getAttendanceStatusBadgeConfig(
        item.approvalStatus,
        s,
        item.rejectionLevel,
      );
    } else {
      badge = getStatusBadgeConfig(item.approvalStatus, s, item.rejectionLevel);
    }
    return (
      <View style={[s.statusBadge, badge.style]}>
        <Text style={badge.textStyle}>{badge.text}</Text>
      </View>
    );
  }

  // Leave boleh diputuskan dari kartu. Attendance dan Reimbursement harus dari detail (foto dan nota dilihat dulu).
  const showButtons = type === "leave" && isPending && !item.isOnHold;

  return (
    <TouchableOpacity style={s.card} activeOpacity={0.7} onPress={onOpen}>
      <Text style={s.title} numberOfLines={1}>
        {item.userName}
      </Text>
      <Text style={s.summary} numberOfLines={1}>
        {summaryOf(type, item)}
      </Text>
      <View style={s.bottomRow}>
        <View style={s.flex}>
          {item.projectName && (
            <MetaLine icon="account-group-outline" text={item.projectName} />
          )}
        </View>
        {renderStatus()}
      </View>
      {showButtons && (
        <View style={s.buttonRow}>
          <Button
            title="Reject"
            variant="dangerTonal"
            size="small"
            disabled={busy}
            onPress={onReject}
            style={s.flex}
          />
          <Button
            title="Approve"
            variant="success"
            size="small"
            loading={busy}
            disabled={busy}
            onPress={onApprove}
            style={s.flex}
          />
        </View>
      )}
    </TouchableOpacity>
  );
};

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
