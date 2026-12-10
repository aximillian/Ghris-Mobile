import React, {useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import {useNavigation} from "@react-navigation/native";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {
  getStatusBadgeConfig,
  getStatusBadgeStyles,
} from "../../shared/utils/StatusBadgeHelper";

// Daftar pengajuan yang menunggu.
function WaitingCard(props) {
  const waiting = props.waiting;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();

  // Buka layar detail sesuai jenis pengajuan.
  function openDetail(item) {
    if (item.type === "attendance") {
      navigation.navigate("AttendanceDetail", {attendanceId: item.id});
    } else if (item.type === "leave") {
      navigation.navigate("LeaveDetail", {leaveRequestId: item.id});
    } else {
      navigation.navigate("ReimbursementDetail", {reimbursementId: item.id});
    }
  }

  // Satu baris pengajuan.
  function renderItem(item, index) {
    const badge = getStatusBadgeConfig(
      item.approvalStatus,
      styles,
      item.waitingFor,
      item.type === "attendance",
    );
    const isLast = index === waiting.length - 1;
    return (
      <TouchableOpacity
        key={`${item.type}-${item.id}`}
        style={[styles.waitingRow, !isLast && styles.waitingDivider]}
        activeOpacity={0.7}
        onPress={() => openDetail(item)}>
        <View style={styles.flex}>
          <Text style={styles.waitingTitle}>{item.title}</Text>
          <Text style={styles.waitingDetail}>{item.detail}</Text>
        </View>
        <View style={[styles.statusBadge, badge.style]}>
          <Text style={badge.textStyle}>{badge.text}</Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Waiting for approval</Text>
      {waiting.length === 0 ? (
        <Text style={styles.emptyText}>
          Nothing waiting. You're all caught up.
        </Text>
      ) : (
        waiting.map(renderItem)
      )}
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    flex: {
      flex: 1,
    },
    card: {
      ...surface.card(theme),
      padding: SPACING.md,
    },
    sectionTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
      marginBottom: SPACING.sm,
    },
    emptyText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textSecondary,
      paddingVertical: SPACING.sm,
    },
    waitingRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      minHeight: 52,
      paddingVertical: SPACING.sm,
    },
    waitingDivider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
    },
    waitingTitle: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
    },
    waitingDetail: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
    ...getStatusBadgeStyles(theme),
  });

export default WaitingCard;
