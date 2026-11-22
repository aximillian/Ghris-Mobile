import React, {useMemo} from "react";
import {View, StyleSheet} from "react-native";
import InfoRow from "../../presentation/components/common/InfoRow";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {surface} from "../../presentation/theme/commonStyles";
import {formatWorkDate, formatWorkHours} from "./attendanceFormat";

// log berisi satu laporan dari attendanceApi.
function AttendanceInfoCard(props) {
  const log = props.log;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.card}>
      <InfoRow label="Work date" value={formatWorkDate(log.workDate)} />
      <InfoRow
        label="Hours"
        value={formatWorkHours(log.attendanceStartTime, log.attendanceEndTime)}
      />
      {log.projectName && <InfoRow label="Team" value={log.projectName} />}
      <InfoRow
        label="Task received"
        value={formatWorkDate(log.attendanceDateTaskReceived)}
      />
      <InfoRow
        label="Due date"
        value={formatWorkDate(log.attendanceTaskDueDate)}
      />
      <InfoRow
        label="Work done"
        value={log.attendanceActivity}
        multiline
        last
      />
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    card: {
      ...surface.card(theme),
      padding: SPACING.md,
    },
  });

export default AttendanceInfoCard;
