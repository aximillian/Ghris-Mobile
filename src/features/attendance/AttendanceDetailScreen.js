import React, {useState, useEffect, useCallback, useMemo} from "react";
import {StyleSheet, ScrollView} from "react-native";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import Screen from "../../presentation/components/common/Screen";
import ScreenHeader from "../../presentation/components/common/ScreenHeader";
import SkeletonCards from "../../presentation/components/common/SkeletonCards";
import EmptyState from "../../presentation/components/common/EmptyState";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import OnHoldNote from "../../presentation/components/common/OnHoldNote";
import ApprovalNotesModal from "../../presentation/components/common/ApprovalNotesModal";
import Snackbar from "../../presentation/components/common/Snackbar";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useSnackbar} from "../../presentation/hooks/useSnackbar";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, SCREEN_MARGIN} from "../../presentation/theme/spacing";
import {surface} from "../../presentation/theme/commonStyles";
import {readCachedUser} from "../../shared/utils/userCache";
import {ServerClock} from "../../shared/utils/ServerClock";
import {
  getAttendance,
  deleteAttendance,
  decideAttendance,
} from "./attendanceApi";
import AttendanceStatusCard from "./AttendanceStatusCard";
import AttendanceInfoCard from "./AttendanceInfoCard";
import AttendancePhoto from "./AttendancePhoto";
import AttendanceActions from "./AttendanceActions";

// Judul, kartu status, foto, kartu isi, dan tombol aksi.
function AttendanceDetailScreen() {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const {dialogProps, show} = useDialog();
  const snackbar = useSnackbar();
  const attendanceId = route.params.attendanceId;

  const [log, setLog] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [isLead, setIsLead] = useState(false);
  const [today, setToday] = useState(new Date());
  // Aksi yang sedang berjalan.
  const [busyAction, setBusyAction] = useState(null);
  const [showRejectModal, setShowRejectModal] = useState(false);

  // Role dan hari ini dari Service.
  useEffect(() => {
    async function loadRole() {
      const user = await readCachedUser();
      if (user && user.roleName === "Lead") {
        setIsLead(true);
      }
    }
    async function loadToday() {
      const synced = await ServerClock.sync();
      if (synced) {
        setToday(ServerClock.now());
      }
    }
    loadRole();
    loadToday();
  }, []);

  // Muat laporan kerja. Kalau gagal, isi lama tetap tampil.
  const loadLog = useCallback(async () => {
    try {
      const result = await getAttendance(attendanceId);
      setLog(result);
      setLoadError(null);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, [attendanceId]);

  // Muat ulang setiap layar tampil.
  useFocusEffect(
    useCallback(() => {
      loadLog();
    }, [loadLog]),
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
      loadLog();
    }
  }

  // Tanya dulu sebelum menghapus.
  function askDelete() {
    show({
      type: "confirm",
      variant: "warning",
      title: "Delete this work log?",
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
      const message = await deleteAttendance(attendanceId);
      navigation.navigate("Home", {
        screen: "Attendance",
        params: {sentMessage: message},
      });
    } catch (error) {
      showFailure("Couldn't delete the work log", error);
    } finally {
      setBusyAction(null);
    }
  }

  // Keputusan Lead.
  async function handleDecision(action, notes) {
    setShowRejectModal(false);
    setBusyAction(action);
    try {
      const message = await decideAttendance(
        attendanceId,
        action,
        notes,
        log.updatedAt,
      );
      snackbar.showSuccess(message);
      loadLog();
    } catch (error) {
      showFailure("Couldn't save your decision", error);
    } finally {
      setBusyAction(null);
    }
  }

  // Tombol Try again setelah gagal memuat.
  function handleRetry() {
    setIsLoading(true);
    loadLog();
  }

  // Isi layar detail.
  function renderBody() {
    if (isLoading) {
      return <SkeletonCards count={2} lines={3} />;
    }
    if (!log) {
      return (
        <EmptyState
          icon="cloud-alert"
          title={loadError}
          actionTitle="Try again"
          onAction={handleRetry}
        />
      );
    }
    const showOnHold =
      isLead && log.approvalStatus === "pending" && log.isOnHold;
    return (
      <>
        <ScrollView contentContainerStyle={styles.content}>
          {showOnHold && <OnHoldNote />}
          <AttendanceStatusCard log={log} isLead={isLead} />
          <AttendancePhoto fileUrl={log.fileUrl} />
          <AttendanceInfoCard log={log} />
        </ScrollView>
        <AttendanceActions
          log={log}
          isLead={isLead}
          today={today}
          busyAction={busyAction}
          onReject={() => setShowRejectModal(true)}
          onApprove={() => handleDecision("approve", "")}
          onDelete={askDelete}
          onEdit={() => navigation.navigate("NewAttendance", {attendance: log})}
          onCopy={() => navigation.navigate("NewAttendance", {copyFrom: log})}
        />
      </>
    );
  }

  return (
    <Screen style={styles.container}>
      <ScreenHeader title="Work log" onBack={() => navigation.goBack()} />

      {renderBody()}

      <ApprovalNotesModal
        visible={showRejectModal}
        action="reject"
        title="Reject this work log?"
        message="Pick a reason. Your Talent will see it."
        onCancel={() => setShowRejectModal(false)}
        onSubmit={notes => handleDecision("reject", notes)}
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
    content: {
      ...surface.content(),
      padding: SCREEN_MARGIN,
      gap: SPACING.md,
    },
  });

export default AttendanceDetailScreen;
