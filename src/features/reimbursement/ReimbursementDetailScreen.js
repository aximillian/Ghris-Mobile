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
  getReimbursement,
  deleteReimbursement,
  cancelReimbursement,
  decideReimbursement,
} from "./reimbursementApi";
import ReimbursementSummaryCard from "./ReimbursementSummaryCard";
import ReimbursementItemsCard from "./ReimbursementItemsCard";
import ReimbursementActions from "./ReimbursementActions";

// Halaman detail reimbursement.
function ReimbursementDetailScreen() {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const {dialogProps, show} = useDialog();
  const snackbar = useSnackbar();
  const reimbursementId = route.params.reimbursementId;

  const [reimbursement, setReimbursement] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [isLead, setIsLead] = useState(false);
  // Aksi yang sedang berjalan.
  const [busyAction, setBusyAction] = useState(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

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

  // Muat reimbursement. Kalau gagal, isi lama tetap tampil.
  const loadReimbursement = useCallback(async () => {
    try {
      const result = await getReimbursement(reimbursementId);
      setReimbursement(result);
      setLoadError(null);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, [reimbursementId]);

  // Muat ulang setiap layar tampil.
  useFocusEffect(
    useCallback(() => {
      loadReimbursement();
    }, [loadReimbursement]),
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
      loadReimbursement();
    }
  }

  // Tanya dulu sebelum menghapus.
  function askDelete() {
    show({
      type: "confirm",
      variant: "warning",
      title: "Delete this reimbursement?",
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
      const message = await deleteReimbursement(reimbursementId);
      navigation.navigate("Home", {
        screen: "Reimbursement",
        params: {sentMessage: message},
      });
    } catch (error) {
      showFailure("Couldn't delete the reimbursement", error);
    } finally {
      setBusyAction(null);
    }
  }

  // Tarik pengajuan yang menunggu HR. Alasan dari modal.
  async function handleCancel(notes) {
    setShowCancelModal(false);
    setBusyAction("cancel");
    try {
      const message = await cancelReimbursement(reimbursementId, notes);
      snackbar.showSuccess(message);
      loadReimbursement();
    } catch (error) {
      showFailure("Couldn't cancel the reimbursement", error);
    } finally {
      setBusyAction(null);
    }
  }

  // Keputusan Lead.
  async function handleDecision(action, notes) {
    setShowRejectModal(false);
    setBusyAction(action);
    try {
      const message = await decideReimbursement(
        reimbursementId,
        action,
        notes,
        reimbursement.updatedAt,
      );
      snackbar.showSuccess(message);
      loadReimbursement();
    } catch (error) {
      showFailure("Couldn't save your decision", error);
    } finally {
      setBusyAction(null);
    }
  }

  // Tombol Try again setelah gagal memuat.
  function handleRetry() {
    setIsLoading(true);
    loadReimbursement();
  }

  // Isi layar detail.
  function renderBody() {
    if (isLoading) {
      return <SkeletonCards count={2} lines={3} />;
    }
    if (!reimbursement) {
      return (
        <View style={styles.centerContainer}>
          <Icon name="cloud-alert" size={48} color={theme.textMuted} />
          <Text style={styles.emptyText}>{loadError}</Text>
          <Button title="Try again" variant="tonal" onPress={handleRetry} />
        </View>
      );
    }
    const showOnHold =
      isLead &&
      reimbursement.approvalStatus === "pending" &&
      reimbursement.isOnHold;
    return (
      <>
        <ScrollView contentContainerStyle={styles.content}>
          {showOnHold && <OnHoldNote />}
          <ReimbursementSummaryCard
            reimbursement={reimbursement}
            isLead={isLead}
          />
          <ReimbursementItemsCard details={reimbursement.details} />
        </ScrollView>
        <ReimbursementActions
          reimbursement={reimbursement}
          isLead={isLead}
          busyAction={busyAction}
          onReject={() => setShowRejectModal(true)}
          onApprove={() => handleDecision("approve", "")}
          onDelete={askDelete}
          onEdit={() =>
            navigation.navigate("NewReimbursement", {
              reimbursement: reimbursement,
            })
          }
          onCancel={() => setShowCancelModal(true)}
          onCopy={() =>
            navigation.navigate("NewReimbursement", {copyFrom: reimbursement})
          }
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
        <Text style={styles.headerTitle}>Reimbursement</Text>
        <View style={styles.iconButton} />
      </View>

      {renderBody()}

      <ApprovalNotesModal
        visible={showRejectModal}
        action="reject"
        title="Reject this reimbursement?"
        message="Pick a reason. Your Talent will see it."
        onCancel={() => setShowRejectModal(false)}
        onSubmit={notes => handleDecision("reject", notes)}
      />
      <ApprovalNotesModal
        visible={showCancelModal}
        action="cancel"
        title="Cancel this reimbursement?"
        message="HR won't review it anymore. Your Lead and HR will see it as Cancelled."
        onCancel={() => setShowCancelModal(false)}
        onSubmit={handleCancel}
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

export default ReimbursementDetailScreen;
