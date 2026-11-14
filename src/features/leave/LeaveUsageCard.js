// Kartu "Leave used in <tahun>": hari cuti final, hari yang masih menunggu ditampilkan terpisah.
import React, {useMemo} from "react";
import {View, Text, StyleSheet} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {formatDayCount} from "./leaveFormat";

const LeaveUsageCard = ({summary}) => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);

  if (!summary) {
    return null;
  }

  return (
    <View style={s.card}>
      <View style={s.headerRow}>
        <Icon name="calendar-check" size={20} color={theme.primaryBlue} />
        <Text style={s.title}>Leave used in {summary.year}</Text>
      </View>

      <Text style={s.total}>{formatDayCount(summary.totalDays)}</Text>
      {summary.pendingDays > 0 && (
        <Text style={s.pending}>
          {formatDayCount(summary.pendingDays)} waiting
        </Text>
      )}

      {summary.perType.length > 0 && <View style={s.divider} />}
      {summary.perType.map(type => (
        <View key={type.leaveTypeId} style={s.typeRow}>
          <Text style={s.typeName} numberOfLines={1}>
            {type.leaveTypeName}
          </Text>
          <Text style={s.typeValue}>
            {formatDayCount(type.usedDays)}
            {type.pendingDays > 0 ? ` · ${type.pendingDays} waiting` : ""}
          </Text>
        </View>
      ))}
    </View>
  );
};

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
