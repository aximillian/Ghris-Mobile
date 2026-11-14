// Detail satu pengajuan cuti. Talent: ubah, hapus, atau batalkan. Lead: setujui atau tolak bila ia yang ditunggu.
import React, {useState, useEffect, useCallback, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  Image,
} from "react-native";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Screen from "../../presentation/components/common/Screen";
import SkeletonCards from "../../presentation/components/common/SkeletonCards";
import Button from "../../presentation/components/common/Button";
import InfoRow from "../../presentation/components/common/InfoRow";
import AppModal from "../../presentation/components/common/AppModal";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import OnHoldNote from "../../presentation/components/common/OnHoldNote";
import ApprovalNotesModal from "../../presentation/components/common/ApprovalNotesModal";
import Snackbar from "../../presentation/components/common/Snackbar";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useSnackbar} from "../../presentation/hooks/useSnackbar";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {
  getStatusBadgeConfig,
  getStatusBadgeStyles,
} from "../../shared/utils/StatusBadgeHelper";
import {readCachedUser} from "../../shared/utils/userCache";
import {
  getLeave,
  deleteLeave,
  cancelLeave,
  cancelRemainingLeave,
  decideLeave,
} from "./leaveApi";
import {formatWaiting} from "../../shared/utils/approvalState";
import {formatDay, formatDayChip, formatDayCount} from "./leaveFormat";

// Ubah waktu ISO jadi tanggal singkat, contoh "11 Aug 2025".
function formatSentDate(value) {
  if (!value) {
    return "-";
  }
  return formatDay(String(value).slice(0, 10));
}

const LeaveDetailScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const {dialogProps, show} = useDialog();
  const snackbar = useSnackbar();
  const leaveRequestId = route.params.leaveRequestId;

  const [leave, setLeave] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [isLead, setIsLead] = useState(false);
  // Aksi yang sedang berjalan: "delete", "cancel", "cancelRemaining", "approve", atau "reject".
  const [busyAction, setBusyAction] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showCancelRemainingModal, setShowCancelRemainingModal] =
    useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showPhoto, setShowPhoto] = useState(false);

  // Peran user yang login menentukan tombol yang tampil.
  useEffect(() => {
    async function loadRole() {
      const user = await readCachedUser();
      if (user && user.roleName === "Lead") {
        setIsLead(true);
      }
    }
    loadRole();
  }, []);

  // Muat pengajuan. Kalau gagal, isi lama tetap tampil.
  const loadLeave = useCallback(async () => {
    try {
      const result = await getLeave(leaveRequestId);
      setLeave(result);
      setLoadError(null);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }, [leaveRequestId]);

  // Muat ulang setiap kali layar tampil, contoh setelah kembali dari form ubah.
  useFocusEffect(
    useCallback(() => {
      loadLeave();
    }, [loadLeave]),
  );

  // Form ubah mengirim pesan berhasil lewat parameter. Tampilkan sekali lalu hapus.
  const sentMessage = route.params.sentMessage;
  const showSuccess = snackbar.showSuccess;
  useEffect(() => {
    if (sentMessage) {
      showSuccess(sentMessage);
      navigation.setParams({sentMessage: undefined});
    }
  }, [sentMessage, showSuccess, navigation]);

  // Tampilkan pesan gagal dari Service. Data yang sudah berubah (409) dimuat ulang.
  function showFailure(title, error) {
    show({
      type: "info",
      variant: "error",
      title: title,
      message: error.message,
    });
    if (error.statusCode === 409) {
      loadLeave();
    }
  }

  function askDelete() {
    show({
      type: "confirm",
      variant: "warning",
      title: "Delete this request?",
      message: "You can't undo this.",
      confirmText: "Delete",
      cancelText: "Keep it",
      confirmVariant: "destructive",
      onConfirm: handleDelete,
    });
  }

  // Hapus pengajuan lalu kembali ke tab Leave dengan pesan dari Service.
  async function handleDelete() {
    setBusyAction("delete");
    try {
      const message = await deleteLeave(leaveRequestId);
      navigation.navigate("Home", {
        screen: "Leave",
        params: {sentMessage: message},
      });
    } catch (error) {
      showFailure("Couldn't delete the request", error);
    } finally {
      setBusyAction(null);
    }
  }

  // Batalkan cuti final. Sesudahnya tanggal itu bisa dipakai untuk log work lagi.
  async function handleCancel(notes) {
    setShowCancelModal(false);
    setBusyAction("cancel");
    try {
      const message = await cancelLeave(leaveRequestId, notes);
      snackbar.showSuccess(message);
      loadLeave();
    } catch (error) {
      showFailure("Couldn't cancel your leave", error);
    } finally {
      setBusyAction(null);
    }
  }

  // Batalkan hari cuti mulai hari ini (POC-23). Hari yang lewat tetap, hari yang dibatalkan bisa dipakai log work.
  async function handleCancelRemaining(notes) {
    setShowCancelRemainingModal(false);
    setBusyAction("cancelRemaining");
    try {
      const message = await cancelRemainingLeave(leaveRequestId, notes);
      snackbar.showSuccess(message);
      loadLeave();
    } catch (error) {
      showFailure("Couldn't cancel the remaining days", error);
    } finally {
      setBusyAction(null);
    }
  }

  // Keputusan Lead. Approve langsung tanpa catatan, Reject wajib alasan dari modal.
  async function handleDecision(action, notes) {
    setShowRejectModal(false);
    setBusyAction(action);
    try {
      const message = await decideLeave(
        leaveRequestId,
        action,
        notes,
        leave.updatedAt,
      );
      snackbar.showSuccess(message);
      loadLeave();
    } catch (error) {
      showFailure("Couldn't save your decision", error);
    } finally {
      setBusyAction(null);
    }
  }

  function renderStatusCard() {
    const badge = getStatusBadgeConfig(
      leave.approvalStatus,
      s,
      leave.rejectionLevel,
    );
    return (
      <View style={s.card}>
        <View style={s.statusTop}>
          <View style={[s.statusBadge, badge.style]}>
            <Text style={badge.textStyle}>{badge.text}</Text>
          </View>
          <Text style={s.sentText}>Sent {formatSentDate(leave.createdAt)}</Text>
        </View>
        {isLead && leave.userName && (
          <Text style={s.statusLine}>From {leave.userName}</Text>
        )}
        {leave.waitingFor && (
          <Text style={s.statusLine}>
            {formatWaiting(leave.waitingFor, leave.waitingSince)}
          </Text>
        )}
        {!isLead && leave.approvalStatus === "approved_lead" && (
          <Text style={s.statusNote}>
            Need to change it? Cancel it and send a new one.
          </Text>
        )}
        {leave.approvalStatus === "rejected" && leave.rejectionNotes && (
          <View style={s.rejectBox}>
            <InfoRow
              label="Reason"
              value={leave.rejectionNotes}
              multiline
              last
            />
          </View>
        )}
      </View>
    );
  }

  function renderInfoCard() {
    const chips = (
      <View style={s.chipRow}>
        {leave.days.map(day => (
          <View key={day} style={s.chip}>
            <Text style={s.chipText}>{formatDayChip(day)}</Text>
          </View>
        ))}
      </View>
    );
    return (
      <View style={s.card}>
        <InfoRow label="Leave type" value={leave.leaveTypeName} />
        <InfoRow label="Days" value={formatDayCount(leave.daysCount)} />
        <InfoRow label="Dates" value={chips} multiline />
        {/* Hari yang dibatalkan lewat "Cancel remaining days" (POC-23). */}
        {leave.cancelledDays.length > 0 && (
          <InfoRow
            label="Cancelled days"
            value={leave.cancelledDays.map(formatDayChip).join(", ")}
            multiline
          />
        )}
        {leave.projectName && (
          <InfoRow label="Team" value={leave.projectName} />
        )}
        <InfoRow
          label="Reason"
          value={leave.leaveRequestReason}
          multiline
          last
        />
      </View>
    );
  }

  function renderAttachment() {
    if (!leave.fileUrl) {
      return null;
    }
    return (
      <View style={s.card}>
        <Text style={s.cardTitle}>Attachment</Text>
        <TouchableOpacity
          onPress={() => setShowPhoto(true)}
          accessibilityLabel="Open attachment">
          <Image
            source={{uri: leave.fileUrl}}
            style={s.attachment}
            resizeMode="cover"
          />
        </TouchableOpacity>
      </View>
    );
  }

  // Tombol di bawah, menyesuaikan peran dan status pengajuan.
  function renderActions() {
    const isBusy = busyAction !== null;

    if (isLead) {
      const waitingForMe =
        leave.approvalStatus === "pending" && leave.waitingFor === "Lead";
      if (!waitingForMe || leave.isOnHold) {
        return null;
      }
      return (
        <View style={s.footer}>
          <Button
            title="Reject"
            variant="danger"
            style={s.flex}
            disabled={isBusy}
            loading={busyAction === "reject"}
            onPress={() => setShowRejectModal(true)}
          />
          <Button
            title="Approve"
            variant="success"
            style={s.flex}
            disabled={isBusy}
            loading={busyAction === "approve"}
            onPress={() => handleDecision("approve", "")}
          />
        </View>
      );
    }

    if (leave.approvalStatus === "pending") {
      return (
        <View style={s.footer}>
          <Button
            title="Delete"
            variant="dangerTonal"
            style={s.flex}
            disabled={isBusy}
            loading={busyAction === "delete"}
            onPress={askDelete}
          />
          <Button
            title="Edit"
            variant="tonal"
            style={s.flex}
            disabled={isBusy}
            onPress={() =>
              navigation.navigate("NewLeaveRequest", {leaveRequest: leave})
            }
          />
        </View>
      );
    }
    if (leave.canCancel) {
      return (
        <View style={s.footer}>
          <Button
            title="Cancel leave"
            variant="dangerTonal"
            fullWidth
            disabled={isBusy}
            loading={busyAction === "cancel"}
            onPress={() => setShowCancelModal(true)}
          />
        </View>
      );
    }
    if (leave.canCancelRemaining) {
      return (
        <View style={s.footer}>
          <Button
            title="Cancel remaining days"
            variant="dangerTonal"
            fullWidth
            disabled={isBusy}
            loading={busyAction === "cancelRemaining"}
            onPress={() => setShowCancelRemainingModal(true)}
          />
        </View>
      );
    }
    if (leave.approvalStatus === "rejected") {
      return (
        <View style={s.footer}>
          <Button
            title="New request"
            fullWidth
            onPress={() => navigation.navigate("NewLeaveRequest")}
          />
        </View>
      );
    }
    return null;
  }

  function renderBody() {
    if (loading) {
      return <SkeletonCards count={2} lines={3} />;
    }
    if (!leave) {
      return (
        <View style={s.centerContainer}>
          <Icon name="cloud-alert" size={48} color={theme.textMuted} />
          <Text style={s.emptyText}>{loadError}</Text>
          <Button
            title="Try again"
            variant="tonal"
            onPress={() => {
              setLoading(true);
              loadLeave();
            }}
          />
        </View>
      );
    }
    return (
      <>
        <ScrollView contentContainerStyle={s.content}>
          {isLead && leave.approvalStatus === "pending" && leave.isOnHold && (
            <OnHoldNote />
          )}
          {renderStatusCard()}
          {renderInfoCard()}
          {renderAttachment()}
        </ScrollView>
        {renderActions()}
      </>
    );
  }

  let barStyle = "dark-content";
  if (theme.isDark) {
    barStyle = "light-content";
  }

  return (
    <Screen style={s.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.white} />

      <View style={s.header}>
        <TouchableOpacity
          style={s.iconButton}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Back">
          <Icon name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Leave request</Text>
        <View style={s.iconButton} />
      </View>

      {renderBody()}

      {/* Lampiran ukuran penuh */}
      <AppModal
        visible={showPhoto}
        transparent
        onRequestClose={() => setShowPhoto(false)}>
        <View style={s.photoModal}>
          <TouchableOpacity
            style={s.photoClose}
            onPress={() => setShowPhoto(false)}
            accessibilityLabel="Close">
            <Icon name="close" size={30} color={theme.onPrimary} />
          </TouchableOpacity>
          {leave && leave.fileUrl && (
            <Image
              source={{uri: leave.fileUrl}}
              style={s.photoFull}
              resizeMode="contain"
            />
          )}
        </View>
      </AppModal>

      <ApprovalNotesModal
        visible={showRejectModal}
        action="reject"
        title="Reject this leave?"
        message="Pick a reason. Your Talent will see it."
        onCancel={() => setShowRejectModal(false)}
        onSubmit={notes => handleDecision("reject", notes)}
      />
      <ApprovalNotesModal
        visible={showCancelModal}
        action="cancel"
        title="Cancel your leave?"
        message="The whole request is cancelled and the days are free again. Your Lead and HR will see it as Cancelled."
        onCancel={() => setShowCancelModal(false)}
        onSubmit={handleCancel}
      />
      <ApprovalNotesModal
        visible={showCancelRemainingModal}
        action="cancel"
        title="Cancel the remaining days?"
        message="Days from today are cancelled and free for logging work. Past days stay as leave."
        onCancel={() => setShowCancelRemainingModal(false)}
        onSubmit={handleCancelRemaining}
      />
      <ConfirmModal {...dialogProps} />
      <Snackbar {...snackbar} />
    </Screen>
  );
};

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    flex: {
      flex: 1,
    },
    header: {
      ...surface.header(theme),
    },
    iconButton: {
      ...surface.iconButton(),
    },
    headerTitle: {
      ...surface.headerTitle(theme),
    },
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: SPACING.lg,
      gap: SPACING.md,
    },
    emptyText: {
      ...TYPOGRAPHY.headline,
      color: theme.textSecondary,
      textAlign: "center",
    },
    content: {
      ...surface.content(),
      padding: SPACING.md,
      gap: SPACING.smd,
    },
    card: {
      ...surface.card(theme),
      padding: SPACING.md,
    },
    cardTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
      marginBottom: SPACING.sm,
    },
    statusTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    ...getStatusBadgeStyles(theme),
    sentText: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
    statusLine: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
      marginTop: SPACING.sm,
    },
    statusNote: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: SPACING.xs,
    },
    rejectBox: {
      marginTop: SPACING.sm,
    },
    chipRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: SPACING.xs,
    },
    chip: {
      backgroundColor: theme.primaryBlueLight,
      borderRadius: RADIUS.full,
      paddingHorizontal: SPACING.sm,
      paddingVertical: 2,
    },
    chipText: {
      ...TYPOGRAPHY.footnote,
      color: theme.primaryBlue,
    },
    attachment: {
      width: "100%",
      height: 200,
      borderRadius: RADIUS.md,
    },
    footer: {
      flexDirection: "row",
      gap: SPACING.sm,
      paddingHorizontal: SPACING.md,
      paddingTop: SPACING.sm,
      paddingBottom: SPACING.md,
      backgroundColor: theme.background,
      borderTopWidth: 1,
      borderTopColor: theme.separator,
    },
    photoModal: {
      flex: 1,
      backgroundColor: theme.overlayStrong,
      justifyContent: "center",
      alignItems: "center",
    },
    photoClose: {
      position: "absolute",
      top: 40,
      right: 20,
      zIndex: 1,
      padding: SPACING.sm,
    },
    photoFull: {
      width: "92%",
      height: "80%",
    },
  });

export default LeaveDetailScreen;
