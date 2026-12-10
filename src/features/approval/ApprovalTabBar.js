import React, {useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS, SCREEN_MARGIN} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";

export const SEGMENTS = [
  {key: "attendance", label: "Attendance"},
  {key: "leave", label: "Leave"},
  {key: "reimbursement", label: "Reimburse"},
];

// Bar segmen dengan angka Pending.
function ApprovalTabBar(props) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  // Satu tombol segmen dengan angka Pending.
  function renderSegment(item) {
    const selected = props.segment === item.key;
    const count = props.counts[item.key];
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
      paddingHorizontal: SCREEN_MARGIN,
      paddingBottom: SPACING.sm,
      gap: SPACING.sm,
    },
    segmented: {
      ...surface.content(),
      flexDirection: "row",
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.control,
      padding: SPACING.sm,
    },
    segmentButton: {
      flex: 1,
      minHeight: 44,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.sm,
      borderRadius: RADIUS.tile,
      paddingHorizontal: SPACING.sm,
    },
    segmentSelected: {
      backgroundColor: theme.primarySoft,
    },
    segmentLabel: {
      ...TYPOGRAPHY.footnote,
      fontWeight: "600",
      color: theme.textSecondary,
    },
    segmentLabelSelected: {
      color: theme.primary,
    },
    countBadge: {
      minWidth: 18,
      height: 18,
      borderRadius: RADIUS.full,
      paddingHorizontal: SPACING.sm,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.primaryBlue,
    },
    countText: {
      ...TYPOGRAPHY.caption2,
      fontWeight: "700",
      color: theme.onPrimary,
    },
    chipRow: {
      ...surface.content(),
      flexDirection: "row",
      gap: SPACING.sm,
    },
    chip: {
      minHeight: 44,
      justifyContent: "center",
      paddingHorizontal: SPACING.md,
      borderRadius: RADIUS.full,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.surface,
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
