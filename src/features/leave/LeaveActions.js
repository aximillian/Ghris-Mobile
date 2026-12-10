import React, {useMemo} from "react";
import {View, StyleSheet} from "react-native";
import Button from "../../presentation/components/common/Button";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, SCREEN_MARGIN} from "../../presentation/theme/spacing";

// Tombol aksi cuti.
function LeaveActions(props) {
  const leave = props.leave;
  const busyAction = props.busyAction;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const isBusy = busyAction !== null;

  // Tombol keputusan Lead.
  if (props.isLead) {
    const waitingForMe =
      leave.approvalStatus === "pending" && leave.waitingFor === "Lead";
    if (!waitingForMe || leave.isOnHold) {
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

  // Talent: Delete dan Edit selama cuti menunggu Lead.
  if (leave.approvalStatus === "pending") {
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
  if (leave.canCancel) {
    return (
      <View style={styles.footer}>
        <Button
          title="Cancel leave"
          variant="dangerTonal"
          fullWidth
          disabled={isBusy}
          loading={busyAction === "cancel"}
          onPress={props.onCancel}
        />
      </View>
    );
  }
  if (leave.canCancelRemaining) {
    return (
      <View style={styles.footer}>
        <Button
          title="Cancel remaining days"
          variant="dangerTonal"
          fullWidth
          disabled={isBusy}
          loading={busyAction === "cancelRemaining"}
          onPress={props.onCancelRemaining}
        />
      </View>
    );
  }
  if (leave.approvalStatus === "rejected") {
    return (
      <View style={styles.footer}>
        <Button title="New request" fullWidth onPress={props.onNewRequest} />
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

export default LeaveActions;
