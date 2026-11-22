import React, {useMemo} from "react";
import {View, Text, StyleSheet} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {formatDayCount} from "./leaveFormat";

// summary dari getLeaveUsage. Tidak tampil selama belum ada.
function LeaveUsageCard(props) {
  const summary = props.summary;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  if (!summary) {
    return null;
  }

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Icon name="calendar-check" size={20} color={theme.primaryBlue} />
        <Text style={styles.title}>Leave used in {summary.year}</Text>
      </View>

      <Text style={styles.total}>{formatDayCount(summary.totalDays)}</Text>
      {summary.pendingDays > 0 && (
        <Text style={styles.pending}>
          {formatDayCount(summary.pendingDays)} waiting
        </Text>
      )}

      {summary.perType.length > 0 && <View style={styles.divider} />}
      {summary.perType.map(type => (
        <View key={type.leaveTypeId} style={styles.typeRow}>
          <Text style={styles.typeName} numberOfLines={1}>
            {type.leaveTypeName}
          </Text>
          <Text style={styles.typeValue}>
            {formatDayCount(type.usedDays)}
            {type.pendingDays > 0 ? ` · ${type.pendingDays} waiting` : ""}
          </Text>
        </View>
      ))}
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    card: {
      ...surface.card(theme),
      padding: SPACING.md,
      marginBottom: SPACING.md,
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.xs,
    },
    title: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textSecondary,
    },
    total: {
      ...TYPOGRAPHY.title2,
      color: theme.text,
      marginTop: SPACING.sm,
    },
    pending: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: 2,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: theme.border,
      marginVertical: SPACING.sm,
    },
    typeRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: SPACING.xs,
      gap: SPACING.sm,
    },
    typeName: {
      ...TYPOGRAPHY.body,
      color: theme.text,
      flex: 1,
    },
    typeValue: {
      ...TYPOGRAPHY.subheadline,
      color: theme.text,
    },
  });

export default LeaveUsageCard;
