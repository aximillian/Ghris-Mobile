import React, {useState, useEffect, useCallback, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  TouchableOpacity,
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
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import OnHoldNote from "../../presentation/components/common/OnHoldNote";
import ApprovalNotesModal from "../../presentation/components/common/ApprovalNotesModal";
import Snackbar from "../../presentation/components/common/Snackbar";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useSnackbar} from "../../presentation/hooks/useSnackbar";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {readCachedUser} from "../../shared/utils/userCache";
import {
  getLeave,
  deleteLeave,
  cancelLeave,
  cancelRemainingLeave,
  decideLeave,
} from "./leaveApi";
import LeaveStatusCard from "./LeaveStatusCard";
import LeaveInfoCard from "./LeaveInfoCard";
import LeaveAttachment from "./LeaveAttachment";
import LeaveActions from "./LeaveActions";

// Halaman detail cuti.
function LeaveDetailScreen() {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const {dialogProps, show} = useDialog();
  const snackbar = useSnackbar();
  const leaveRequestId = route.params.leaveRequestId;

  const [leave, setLeave] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [isLead, setIsLead] = useState(false);
  // Aksi yang sedang berjalan.
  const [busyAction, setBusyAction] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showCancelRemainingModal, setShowCancelRemainingModal] =
    useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);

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
      setIsLoading(false);
    }
  }, [leaveRequestId]);

  // Muat ulang setiap layar tampil.
  useFocusEffect(
    useCallback(() => {
      loadLeave();
    }, [loadLeave]),
  );

  // Tampilkan pesan berhasil sekali.
  const sentMessage = route.params.sentMessage;
  const showSuccess = snackbar.showSuccess;
  useEffect(() => {
    if (sentMessage) {
      showSuccess(sentMessage);
      navigation.setParams({sentMessage: undefined});
    }
  }, [sentMessage, showSuccess, navigation]);

  // Tampilkan pesan gagal dari Service.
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

  // Tanya dulu sebelum menghapus.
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

  // Hapus lalu kembali ke daftar.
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

  // Batalkan cuti final.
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

  // Batalkan sisa hari cuti.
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

  // Keputusan Lead.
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

  // Tombol Try again setelah gagal memuat.
  function handleRetry() {
    setIsLoading(true);
    loadLeave();
  }

  // Isi layar detail.
  function renderBody() {
    if (isLoading) {
      return <SkeletonCards count={2} lines={3} />;
    }
    if (!leave) {
      return (
        <View style={styles.centerContainer}>
          <Icon name="cloud-alert" size={48} color={theme.textMuted} />
          <Text style={styles.emptyText}>{loadError}</Text>
          <Button title="Try again" variant="tonal" onPress={handleRetry} />
        </View>
      );
    }
    const showOnHold =
      isLead && leave.approvalStatus === "pending" && leave.isOnHold;
    return (
      <>
        <ScrollView contentContainerStyle={styles.content}>
          {showOnHold && <OnHoldNote />}
          <LeaveStatusCard leave={leave} isLead={isLead} />
          <LeaveInfoCard leave={leave} />
          <LeaveAttachment fileUrl={leave.fileUrl} />
        </ScrollView>
        <LeaveActions
          leave={leave}
          isLead={isLead}
          busyAction={busyAction}
          onReject={() => setShowRejectModal(true)}
          onApprove={() => handleDecision("approve", "")}
          onDelete={askDelete}
          onEdit={() =>
            navigation.navigate("NewLeaveRequest", {leaveRequest: leave})
          }
          onCancel={() => setShowCancelModal(true)}
          onCancelRemaining={() => setShowCancelRemainingModal(true)}
          onNewRequest={() => navigation.navigate("NewLeaveRequest")}
        />
      </>
    );
  }

  let barStyle = "dark-content";
  if (theme.isDark) {
    barStyle = "light-content";
  }

  return (
    <Screen style={styles.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.white} />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Back">
          <Icon name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Leave request</Text>
        <View style={styles.iconButton} />
      </View>

      {renderBody()}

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
}

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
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
  });

export default LeaveDetailScreen;
