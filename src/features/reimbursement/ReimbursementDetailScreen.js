// Detail satu reimbursement. Talent: ubah, hapus, atau salin yang ditolak. Lead: setujui atau tolak bila ia yang ditunggu.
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
import {getStatusBadgeStyles} from "../../shared/utils/StatusBadgeHelper";
import {formatWaiting} from "../../shared/utils/approvalState";
import {readCachedUser} from "../../shared/utils/userCache";
import {
  getReimbursement,
  deleteReimbursement,
  cancelReimbursement,
  decideReimbursement,
} from "./reimbursementApi";
import {
  formatRupiah,
  formatSentDate,
  formatItemCount,
  reimbursementBadge,
} from "./reimbursementFormat";

const ReimbursementDetailScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const {dialogProps, show} = useDialog();
  const snackbar = useSnackbar();
  const reimbursementId = route.params.reimbursementId;

  const [reimbursement, setReimbursement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [isLead, setIsLead] = useState(false);
  // Aksi yang sedang berjalan: "delete", "cancel", "approve", atau "reject".
  const [busyAction, setBusyAction] = useState(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  // Alamat foto nota yang sedang dibuka ukuran penuh.
  const [photoUrl, setPhotoUrl] = useState(null);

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
      setLoading(false);
    }
  }, [reimbursementId]);

  // Muat ulang setiap kali layar tampil, contoh setelah kembali dari form ubah.
  useFocusEffect(
    useCallback(() => {
      loadReimbursement();
    }, [loadReimbursement]),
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
      loadReimbursement();
    }
  }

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

  // Hapus lalu kembali ke tab Reimbursement dengan pesan dari Service.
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

  // Tarik pengajuan yang menunggu HR (POC-24). Alasan dari modal.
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

  // Keputusan Lead. Approve langsung tanpa catatan, Reject wajib alasan dari modal.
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

  function renderSummaryCard() {
    const badge = reimbursementBadge(reimbursement, s);
    return (
      <View style={s.card}>
        <View style={s.summaryTop}>
          <View style={[s.statusBadge, badge.style]}>
            <Text style={badge.textStyle}>{badge.text}</Text>
          </View>
          <Text style={s.metaText}>
            Sent {formatSentDate(reimbursement.createdAt)}
          </Text>
        </View>
        <Text style={s.total}>{formatRupiah(reimbursement.totalAmount)}</Text>
        <Text style={s.metaText}>
          {formatItemCount(reimbursement.details.length)}
        </Text>
        {isLead && reimbursement.userName && (
          <Text style={s.statusLine}>From {reimbursement.userName}</Text>
        )}
        {reimbursement.projectName && (
          <Text style={s.metaText}>{reimbursement.projectName}</Text>
        )}
        {reimbursement.waitingFor && (
          <Text style={s.statusLine}>
            {formatWaiting(
              reimbursement.waitingFor,
              reimbursement.waitingSince,
            )}
          </Text>
        )}
        {!isLead && reimbursement.approvalStatus === "approved_lead" && (
          <Text style={s.statusNote}>
            Need to change it? Cancel it and send a new one.
          </Text>
        )}
        {reimbursement.approvalStatus === "approved_hr" && (
          <Text style={s.statusLine}>
            Approved. Finance will handle the payment.
          </Text>
        )}
        {reimbursement.approvalStatus === "rejected" &&
          reimbursement.rejectionNotes && (
            <View style={s.rejectBox}>
              <InfoRow
                label="Reason"
                value={reimbursement.rejectionNotes}
                multiline
                last
              />
            </View>
          )}
      </View>
    );
  }

  function renderItemCard(detail, index) {
    const isLast = index === reimbursement.details.length - 1;
    return (
      <View key={index} style={[s.itemRow, !isLast && s.itemDivider]}>
        {detail.fileUrl ? (
          <TouchableOpacity
            onPress={() => setPhotoUrl(detail.fileUrl)}
            accessibilityLabel={`Open receipt ${index + 1}`}>
            <Image source={{uri: detail.fileUrl}} style={s.thumb} />
          </TouchableOpacity>
        ) : (
          <View style={[s.thumb, s.thumbEmpty]}>
            <Icon name="receipt" size={24} color={theme.textMuted} />
          </View>
        )}
        <View style={s.itemText}>
          <View style={s.itemTop}>
            <Text style={s.itemType} numberOfLines={1}>
              {detail.reimbursesTypeName}
            </Text>
            <Text style={s.itemAmount}>
              {formatRupiah(detail.reimbursesAmount)}
            </Text>
          </View>
          <Text style={s.itemNote}>{detail.reimbursesNote}</Text>
        </View>
      </View>
    );
  }

  // Tombol di bawah, menyesuaikan peran dan status pengajuan.
  function renderActions() {
    const isBusy = busyAction !== null;

    if (isLead) {
      const waitingForMe =
        reimbursement.approvalStatus === "pending" &&
        reimbursement.waitingFor === "Lead";
      if (!waitingForMe || reimbursement.isOnHold) {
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

    if (reimbursement.approvalStatus === "pending") {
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
              navigation.navigate("NewReimbursement", {
                reimbursement: reimbursement,
              })
            }
          />
        </View>
      );
    }
    if (reimbursement.approvalStatus === "approved_lead") {
      return (
        <View style={s.footer}>
          <Button
            title="Cancel reimbursement"
            variant="dangerTonal"
            fullWidth
            disabled={isBusy}
            loading={busyAction === "cancel"}
            onPress={() => setShowCancelModal(true)}
          />
        </View>
      );
    }
    if (reimbursement.approvalStatus === "rejected") {
      return (
        <View style={s.footer}>
          <Button
            title="Copy to new request"
            fullWidth
            onPress={() =>
              navigation.navigate("NewReimbursement", {
                copyFrom: reimbursement,
              })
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
    if (!reimbursement) {
      return (
        <View style={s.centerContainer}>
          <Icon name="cloud-alert" size={48} color={theme.textMuted} />
          <Text style={s.emptyText}>{loadError}</Text>
          <Button
            title="Try again"
            variant="tonal"
            onPress={() => {
              setLoading(true);
              loadReimbursement();
            }}
          />
        </View>
      );
    }
    return (
      <>
        <ScrollView contentContainerStyle={s.content}>
          {isLead &&
            reimbursement.approvalStatus === "pending" &&
            reimbursement.isOnHold && <OnHoldNote />}
          {renderSummaryCard()}
          <View style={s.card}>
            <Text style={s.cardTitle}>Items</Text>
            {reimbursement.details.map(renderItemCard)}
          </View>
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
        <Text style={s.headerTitle}>Reimbursement</Text>
        <View style={s.iconButton} />
      </View>

      {renderBody()}

      {/* Foto nota ukuran penuh */}
      <AppModal
        visible={photoUrl !== null}
        transparent
        onRequestClose={() => setPhotoUrl(null)}>
        <View style={s.photoModal}>
          <TouchableOpacity
            style={s.photoClose}
            onPress={() => setPhotoUrl(null)}
            accessibilityLabel="Close">
            <Icon name="close" size={30} color={theme.onPrimary} />
          </TouchableOpacity>
          {photoUrl && (
            <Image
              source={{uri: photoUrl}}
              style={s.photoFull}
              resizeMode="contain"
            />
          )}
        </View>
      </AppModal>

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
      marginBottom: SPACING.xs,
    },
    summaryTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    ...getStatusBadgeStyles(theme),
    total: {
      ...TYPOGRAPHY.title1,
      color: theme.textMain,
      marginTop: SPACING.sm,
    },
    metaText: {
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
    itemRow: {
      flexDirection: "row",
      gap: SPACING.smd,
      paddingVertical: SPACING.smd,
    },
    itemDivider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
    },
    thumb: {
      width: 64,
      height: 64,
      borderRadius: RADIUS.md,
    },
    thumbEmpty: {
      backgroundColor: theme.backgroundSecondary,
      justifyContent: "center",
      alignItems: "center",
    },
    itemText: {
      flex: 1,
      gap: 2,
    },
    itemTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: SPACING.sm,
    },
    itemType: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
      flex: 1,
    },
    itemAmount: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
    },
    itemNote: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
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

export default ReimbursementDetailScreen;
