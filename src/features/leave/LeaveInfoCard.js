import React, {useMemo} from "react";
import {View, Text, StyleSheet} from "react-native";
import InfoRow from "../../presentation/components/common/InfoRow";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {formatDayChip, formatDayCount} from "./leaveFormat";

// leave berisi satu cuti dari leaveApi.
function LeaveInfoCard(props) {
  const leave = props.leave;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  // Hari yang dibatalkan.
  const cancelledText = leave.cancelledDays.map(formatDayChip).join(", ");

  const chips = (
    <View style={styles.chipRow}>
      {leave.days.map(day => (
        <View key={day} style={styles.chip}>
          <Text style={styles.chipText}>{formatDayChip(day)}</Text>
        </View>
      ))}
    </View>
  );

  return (
    <View style={styles.card}>
      <InfoRow label="Leave type" value={leave.leaveTypeName} />
      <InfoRow label="Days" value={formatDayCount(leave.daysCount)} />
      <InfoRow label="Dates" value={chips} multiline />
      {leave.cancelledDays.length > 0 && (
        <InfoRow label="Cancelled days" value={cancelledText} multiline />
      )}
      {leave.projectName && <InfoRow label="Team" value={leave.projectName} />}
      <InfoRow label="Reason" value={leave.leaveRequestReason} multiline last />
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    card: {
      ...surface.card(theme),
      padding: SPACING.md,
    },
    chipRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: SPACING.sm,
    },
    chip: {
      backgroundColor: theme.primaryBlueLight,
      borderRadius: RADIUS.full,
      paddingHorizontal: SPACING.sm,
      paddingVertical: SPACING.sm,
    },
    chipText: {
      ...TYPOGRAPHY.footnote,
      color: theme.primaryBlue,
    },
  });

export default LeaveInfoCard;
