import React, {useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import MetaLine from "../../presentation/components/common/MetaLine";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {
  getStatusBadgeConfig,
  getStatusBadgeStyles,
} from "../../shared/utils/StatusBadgeHelper";
import {formatWorkDate, formatWorkHours} from "./attendanceFormat";

// Kartu satu laporan kerja.
function AttendanceLogCard(props) {
  const item = props.item;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const badge = getStatusBadgeConfig(item.approvalStatus, styles, null, true);
  let meta = formatWorkHours(item.attendanceStartTime, item.attendanceEndTime);
  if (item.projectName) {
    meta = `${meta} · ${item.projectName}`;
  }

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={props.onPress}>
      <View style={styles.cardTop}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {formatWorkDate(item.workDate)}
        </Text>
        <View style={[styles.statusBadge, badge.style]}>
          <Text style={badge.textStyle}>{badge.text}</Text>
        </View>
      </View>
      <MetaLine icon="clock-outline" text={meta} />
    </TouchableOpacity>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    card: {
      ...surface.card(theme),
      padding: SPACING.md,
      marginBottom: SPACING.smd,
      gap: SPACING.sm,
    },
    cardTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    cardTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.text,
      flex: 1,
    },
    ...getStatusBadgeStyles(theme),
  });

export default AttendanceLogCard;
