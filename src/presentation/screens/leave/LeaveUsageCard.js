import React, {useMemo} from "react";
import {View, Text, StyleSheet} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, SHADOWS, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";

// Contoh: 1 -> "1 day", 3 -> "3 days".
const formatDays = count => `${count} ${count === 1 ? "day" : "days"}`;

// Kartu "Leave used in <year>": hari cuti final, dan hari yang masih menunggu ditampilkan terpisah.
export const LeaveUsageCard = ({summary}) => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);

  if (!summary) {
    return null;
  }

  return (
    <View style={s.card}>
      <View style={s.headerRow}>
        <Icon name="calendar-check" size={20} color={theme.primaryBlue} />
        <Text style={s.title}>Leave used in {summary.year}</Text>
      </View>

      <Text style={s.total}>{formatDays(summary.totalDays)}</Text>
      {summary.pendingDays > 0 && (
        <Text style={s.pending}>
          {formatDays(summary.pendingDays)} awaiting approval
        </Text>
      )}

      {summary.perType.length > 0 && <View style={s.divider} />}
      {summary.perType.map(type => (
        <View key={type.leaveTypeId} style={s.typeRow}>
          <Text style={s.typeName} numberOfLines={1}>
            {type.leaveTypeName || "Leave"}
          </Text>
          <Text style={s.typeValue}>
            {formatDays(type.usedDays)}
            {type.pendingDays > 0 ? ` (+${type.pendingDays} awaiting)` : ""}
          </Text>
        </View>
      ))}
    </View>
  );
};

const styles = theme =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.white,
      borderRadius: RADIUS.lg,
      padding: SPACING.md,
      marginBottom: SPACING.md,
      borderWidth: 1,
      borderColor: theme.separator,
      ...SHADOWS.sm,
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.xs,
    },
    title: {
      fontSize: TYPOGRAPHY.body.fontSize,
      fontWeight: "600",
      color: theme.textSecondary,
    },
    total: {
      marginTop: SPACING.sm,
      fontSize: TYPOGRAPHY.h2.fontSize,
      fontWeight: TYPOGRAPHY.h2.fontWeight,
      color: theme.text,
    },
    pending: {
      marginTop: 2,
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textSecondary,
    },
    divider: {
      height: 1,
      backgroundColor: theme.border,
      marginVertical: SPACING.sm,
    },
    typeRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: 4,
      gap: SPACING.sm,
    },
    typeName: {
      flex: 1,
      fontSize: TYPOGRAPHY.body.fontSize,
      color: theme.text,
    },
    typeValue: {
      fontSize: TYPOGRAPHY.body.fontSize,
      fontWeight: "500",
      color: theme.text,
    },
  });

export default LeaveUsageCard;
