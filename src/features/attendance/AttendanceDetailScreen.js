// Detail satu laporan kerja. Talent: ubah, hapus, atau salin yang ditolak. Lead: setujui atau tolak setelah melihat fotonya.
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
  getAttendanceStatusBadgeConfig,
  getStatusBadgeStyles,
} from "../../shared/utils/StatusBadgeHelper";
import {formatWaiting} from "../../shared/utils/approvalState";
import {readCachedUser} from "../../shared/utils/userCache";
import {ServerClock} from "../../shared/utils/ServerClock";
import {
  getAttendance,
  deleteAttendance,
  decideAttendance,
} from "./attendanceApi";
import {
  formatWorkDate,
  formatWorkHours,
  formatSentDate,
  isWithinWindow,
} from "./attendanceFormat";

const AttendanceDetailScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const {dialogProps, show} = useDialog();
  const snackbar = useSnackbar();
  const attendanceId = route.params.attendanceId;

  const [log, setLog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [isLead, setIsLead] = useState(false);
  const [today, setToday] = useState(new Date());
  // Aksi yang sedang berjalan: "delete", "approve", atau "reject".
  const [busyAction, setBusyAction] = useState(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showPhoto, setShowPhoto] = useState(false);

  // Peran user yang login menentukan tombol yang tampil. "Hari ini" diambil dari Service untuk batas 3 hari.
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
      setLoading(false);
    }
  }, [attendanceId]);

  // Muat ulang setiap kali layar tampil, contoh setelah kembali dari form ubah.
  useFocusEffect(
    useCallback(() => {
      loadLog();
    }, [loadLog]),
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
      loadLog();
    }
  }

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

  // Hapus lalu kembali ke tab Attendance dengan pesan dari Service.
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

  // Keputusan Lead. Approve langsung tanpa catatan, Reject wajib alasan dari modal.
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

  function renderStatusCard() {
    const badge = getAttendanceStatusBadgeConfig(
      log.approvalStatus,
      s,
      log.rejectionLevel,
    );
    return (
      <View style={s.card}>
        <View style={s.statusTop}>
          <View style={[s.statusBadge, badge.style]}>
            <Text style={badge.textStyle}>{badge.text}</Text>
          </View>
          <Text style={s.metaText}>Sent {formatSentDate(log.createdAt)}</Text>
        </View>
        {isLead && log.userName && (
          <Text style={s.statusLine}>From {log.userName}</Text>
        )}
        {log.waitingFor && (
          <Text style={s.statusLine}>
            {formatWaiting(log.waitingFor, log.waitingSince)}
          </Text>
        )}
        {log.approvalStatus === "rejected" && log.rejectionNotes && (
          <View style={s.rejectBox}>
            <InfoRow label="Reason" value={log.rejectionNotes} multiline last />
          </View>
        )}
      </View>
    );
  }

  function renderPhoto() {
    if (!log.fileUrl) {
      return null;
    }
    return (
      <TouchableOpacity
        onPress={() => setShowPhoto(true)}
        accessibilityLabel="Open photo">
        <Image source={{uri: log.fileUrl}} style={s.photo} resizeMode="cover" />
      </TouchableOpacity>
    );
  }

  function renderInfoCard() {
    return (
      <View style={s.card}>
        <InfoRow label="Work date" value={formatWorkDate(log.workDate)} />
        <InfoRow
          label="Hours"
          value={formatWorkHours(
            log.attendanceStartTime,
            log.attendanceEndTime,
          )}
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

  // Tombol di bawah, menyesuaikan peran dan status laporan.
  function renderActions() {
    const isBusy = busyAction !== null;

    if (isLead) {
      if (log.approvalStatus !== "pending" || log.isOnHold) {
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

    if (log.approvalStatus === "pending") {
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
              navigation.navigate("NewAttendance", {attendance: log})
            }
          />
        </View>
      );
    }
    // Laporan ditolak bisa disalin selama tanggal kerjanya masih dalam batas 3 hari.
    if (
      log.approvalStatus === "rejected" &&
      isWithinWindow(log.workDate, today)
    ) {
      return (
        <View style={s.footer}>
          <Button
            title="Copy to new request"
            fullWidth
            onPress={() =>
              navigation.navigate("NewAttendance", {copyFrom: log})
            }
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
    if (!log) {
      return (
        <View style={s.centerContainer}>
          <Icon name="cloud-alert" size={48} color={theme.textMuted} />
          <Text style={s.emptyText}>{loadError}</Text>
          <Button
            title="Try again"
            variant="tonal"
            onPress={() => {
              setLoading(true);
              loadLog();
            }}
          />
        </View>
      );
    }
    return (
      <>
        <ScrollView contentContainerStyle={s.content}>
          {isLead && log.approvalStatus === "pending" && log.isOnHold && (
            <OnHoldNote />
          )}
          {renderStatusCard()}
          {renderPhoto()}
          {renderInfoCard()}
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
        <Text style={s.headerTitle}>Work log</Text>
        <View style={s.iconButton} />
      </View>

      {renderBody()}

      {/* Foto kerja ukuran penuh */}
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
          {log && log.fileUrl && (
            <Image
              source={{uri: log.fileUrl}}
              style={s.photoFull}
              resizeMode="contain"
            />
          )}
        </View>
      </AppModal>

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
    statusTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    ...getStatusBadgeStyles(theme),
    metaText: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
    },
    statusLine: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
      marginTop: SPACING.sm,
    },
    rejectBox: {
      marginTop: SPACING.sm,
    },
    photo: {
      width: "100%",
      height: 260,
      borderRadius: RADIUS.lg,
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

export default AttendanceDetailScreen;
