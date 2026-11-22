import React, {useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS, SHADOWS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";

export const SEGMENTS = [
  {key: "attendance", label: "Attendance"},
  {key: "leave", label: "Leave"},
  {key: "reimbursement", label: "Reimburse"},
];

// Hitung pengajuan yang masih menunggu Lead.
function countPending(list) {
  let count = 0;
  for (const item of list) {
    if (item.approvalStatus === "pending") {
      count++;
    }
  }
  return count;
}

// Bar segmen dengan angka Pending.
function ApprovalTabBar(props) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  // Satu tombol segmen dengan angka Pending.
  function renderSegment(item) {
    const selected = props.segment === item.key;
    const count = countPending(props.lists[item.key]);
    return (
      <TouchableOpacity
        key={item.key}
        accessibilityRole="tab"
        accessibilityState={{selected: selected}}
        style={[styles.segmentButton, selected && styles.segmentSelected]}
        onPress={() => props.onSegmentChange(item.key)}>
        <Text
          numberOfLines={1}
          style={[
            styles.segmentLabel,
            selected && styles.segmentLabelSelected,
          ]}>
          {item.label}
        </Text>
        {count > 0 && (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{count}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }

  // Satu chip Pending atau History.
  function renderViewChip(key, label) {
    const selected = props.view === key;
    return (
      <TouchableOpacity
        style={[styles.chip, selected && styles.chipSelected]}
        onPress={() => props.onViewChange(key)}
        accessibilityRole="button"
        accessibilityState={{selected: selected}}>
        <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.tabBar}>
      <View style={styles.segmented}>{SEGMENTS.map(renderSegment)}</View>
      <View style={styles.chipRow}>
        {renderViewChip("pending", "Pending")}
        {renderViewChip("history", "History")}
      </View>
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    tabBar: {
      backgroundColor: theme.white,
      paddingHorizontal: SPACING.md,
      paddingBottom: SPACING.smd,
      borderBottomWidth: 1,
      borderBottomColor: theme.separator,
      gap: SPACING.sm,
    },
    segmented: {
      ...surface.content(),
      flexDirection: "row",
      backgroundColor: theme.backgroundSecondary,
      borderRadius: RADIUS.md,
      padding: 3,
    },
    segmentButton: {
      flex: 1,
      minHeight: 38,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.xs,
      borderRadius: RADIUS.sm + 1,
      paddingHorizontal: SPACING.xs,
    },
    segmentSelected: {
      backgroundColor: theme.white,
      ...SHADOWS.sm,
    },
    segmentLabel: {
      ...TYPOGRAPHY.footnote,
      fontWeight: "600",
      color: theme.textSecondary,
    },
    segmentLabelSelected: {
      color: theme.textMain,
    },
    countBadge: {
      minWidth: 18,
      height: 18,
      borderRadius: RADIUS.full,
      paddingHorizontal: 5,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.primaryBlue,
    },
    countText: {
      fontSize: TYPOGRAPHY.fontSize.caption2,
      fontWeight: "700",
      color: theme.onPrimary,
    },
    chipRow: {
      ...surface.content(),
      flexDirection: "row",
      gap: SPACING.sm,
    },
    chip: {
      minHeight: 32,
      justifyContent: "center",
      paddingHorizontal: SPACING.smd,
      borderRadius: RADIUS.full,
      borderWidth: 1,
      borderColor: theme.border,
    },
    chipSelected: {
      backgroundColor: theme.primaryBlueLight,
      borderColor: theme.primaryBlue,
    },
    chipText: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
    chipTextSelected: {
      color: theme.primaryBlue,
      fontWeight: "600",
    },
  });

export default ApprovalTabBar;
