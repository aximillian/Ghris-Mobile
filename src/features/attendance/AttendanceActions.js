import React, {useMemo} from "react";
import {View, StyleSheet} from "react-native";
import Button from "../../presentation/components/common/Button";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, SCREEN_MARGIN} from "../../presentation/theme/spacing";
import {isWithinWindow} from "./attendanceFormat";

// Tombol aksi laporan kerja.
function AttendanceActions(props) {
  const log = props.log;
  const busyAction = props.busyAction;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const isBusy = busyAction !== null;

  // Tombol keputusan Lead.
  if (props.isLead) {
    if (log.approvalStatus !== "pending" || log.isOnHold) {
      return null;
    }
    return (
      <View style={styles.footer}>
        <Button
          title="Reject"
          variant="danger"
          style={styles.flex}
          disabled={isBusy}
          loading={busyAction === "reject"}
          onPress={props.onReject}
        />
        <Button
          title="Approve"
          variant="success"
          style={styles.flex}
          disabled={isBusy}
          loading={busyAction === "approve"}
          onPress={props.onApprove}
        />
      </View>
    );
  }

  // Talent: Delete dan Edit selama laporan menunggu.
  if (log.approvalStatus === "pending") {
    return (
      <View style={styles.footer}>
        <Button
          title="Delete"
          variant="dangerTonal"
          style={styles.flex}
          disabled={isBusy}
          loading={busyAction === "delete"}
          onPress={props.onDelete}
        />
        <Button
          title="Edit"
          variant="tonal"
          style={styles.flex}
          disabled={isBusy}
          onPress={props.onEdit}
        />
      </View>
    );
  }

  // Salin laporan yang masih dalam 3 hari.
  const canCopy =
    log.approvalStatus === "rejected" &&
    isWithinWindow(log.workDate, props.today);
  if (canCopy) {
    return (
      <View style={styles.footer}>
        <Button title="Copy to new request" fullWidth onPress={props.onCopy} />
      </View>
    );
  }
  return null;
}

const createStyles = theme =>
  StyleSheet.create({
    flex: {
      flex: 1,
    },
    footer: {
      flexDirection: "row",
      gap: SPACING.sm,
      paddingHorizontal: SCREEN_MARGIN,
      paddingTop: SPACING.sm,
      paddingBottom: SPACING.md,
      backgroundColor: theme.background,
      borderTopWidth: 1,
      borderTopColor: theme.separator,
    },
  });

export default AttendanceActions;
