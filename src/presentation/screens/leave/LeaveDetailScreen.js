import React, {useState, useEffect, useMemo} from "react";
import {
  View,
  Text,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Image,
} from "react-native";
import AppModal from "../../components/common/AppModal";
import Screen from "../../components/common/Screen";
import ConfirmModal from "../../components/common/ConfirmModal";
import OnHoldNote from "../../components/common/OnHoldNote";
import ApprovalNotesModal from "../../components/common/ApprovalNotesModal";
import {useDialog} from "../../hooks/useDialog";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import Icon from "react-native-vector-icons/Feather";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {diContainer} from "../../../di/container";
import {Logger} from "../../../infrastructure/logger/Logger";
import {useAppTheme} from "../../theme/useAppTheme";
import {API_CONFIG} from "../../../shared/constants/ApiConstants";
import {STORAGE_KEYS} from "../../../shared/constants/AppConstants";
import {SecureStorage} from "../../../infrastructure/storage/SecureStorage";
import {getStatusBadgeConfig} from "../../../shared/utils/StatusBadgeHelper";

import {SPACING, SHADOWS, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {surface} from "../../theme/commonStyles";
const logger = Logger;

export const LeaveDetailScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();
  const route = useRoute();
  const {leaveRequestId} = route.params;

  const [leaveRequest, setLeaveRequest] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedImageHeaders, setSelectedImageHeaders] = useState(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [isLoadingImage, setIsLoadingImage] = useState(false);

  const [isDeleting, setIsDeleting] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [processingAction, setProcessingAction] = useState(null);
  const [approvalAction, setApprovalAction] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const getLeaveRequestByIdUseCase = useMemo(
    () => diContainer.resolve("GetLeaveRequestByIdUseCase"),
    [],
  );
  const deleteLeaveRequestUseCase = useMemo(
    () => diContainer.resolve("DeleteLeaveRequestUseCase"),
    [],
  );
  const approveLeaveUseCase = useMemo(
    () => diContainer.resolve("ApproveLeaveRequestUseCase"),
    [],
  );
  const cancelLeaveUseCase = useMemo(
    () => diContainer.resolve("CancelLeaveRequestUseCase"),
    [],
  );

  useEffect(() => {
    loadUserRole();
    loadLeaveRequest();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadLeaveRequest();
    }, []),
  );

  const loadUserRole = async () => {
    try {
      const userDataString = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      if (userDataString) {
        const userData = JSON.parse(userDataString);
        setUserRole(userData.roleName || null);
      }
    } catch (error) {
      logger.error("LeaveDetailScreen: Failed to load user role", error);
    }
  };

  const handleApprovalAction = action => {
    setApprovalAction(action);
  };

  const submitApproval = async (action, notes) => {
    try {
      setProcessingAction(action);
      await approveLeaveUseCase.execute({
        leaveRequestId,
        action,
        notes,
        expectedUpdatedAt: leaveRequest?.updatedAt,
      });
      show({
        type: "info",
        variant: "success",
        title: "Success",
        message: `Leave ${
          action === "approve" ? "approved" : "rejected"
        } successfully`,
        onConfirm: () => navigation.goBack(),
      });
    } catch (error) {
      logger.error(`LeaveDetailScreen: Failed to ${action} leave`, error);
      show({
        type: "info",
        variant: "error",
        title: "Failed",
        message:
          error.message ||
          `Failed to ${action === "approve" ? "approve" : "reject"} leave`,
        // Mis. 409 "diubah Worker" — muat ulang agar Lead melihat versi terbaru.
        onConfirm: () => loadLeaveRequest(),
      });
    } finally {
      setProcessingAction(null);
    }
  };

  const loadLeaveRequest = async () => {
    try {
      logger.info("LeaveDetailScreen: Loading leave request", {leaveRequestId});
      setIsLoading(true);
      const result = await getLeaveRequestByIdUseCase.execute(leaveRequestId);
      setLeaveRequest(result);
      logger.info("LeaveDetailScreen: Leave request loaded", result);
    } catch (error) {
      logger.error("LeaveDetailScreen: Error loading leave request", error);
      show({
        type: "info",
        variant: "error",
        title: "Failed to Load",
        message: error.message || "Failed to load leave request detail",
      });
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = () => {
    navigation.navigate("NewLeaveRequest", {leaveRequest});
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      logger.info("LeaveDetailScreen: Deleting leave request", {
        leaveRequestId,
      });
      await deleteLeaveRequestUseCase.execute(leaveRequestId);
      navigation.goBack();
    } catch (error) {
      logger.error("LeaveDetailScreen: Error deleting leave request", error);
      show({
        type: "info",
        variant: "error",
        title: "Failed to Delete",
        message: error.message || "Failed to delete leave request",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Batalkan cuti final sendiri; sesudahnya tanggal itu bisa dipakai presensi lagi.
  const submitCancel = async notes => {
    setIsCancelling(true);
    try {
      await cancelLeaveUseCase.execute(leaveRequestId, notes);
      show({
        type: "info",
        variant: "success",
        title: "Leave Cancelled",
        message: "Your leave has been cancelled.",
        onConfirm: () => loadLeaveRequest(),
      });
    } catch (error) {
      logger.error("LeaveDetailScreen: Error cancelling leave", error);
      show({
        type: "info",
        variant: "error",
        title: "Failed to Cancel",
        message: error.message || "Failed to cancel leave",
        onConfirm: () => loadLeaveRequest(),
      });
    } finally {
      setIsCancelling(false);
    }
  };

  const handleDeletePress = () => {
    show({
      type: "confirm",
      variant: "warning",
      title: "Delete Leave Request",
      message:
        "Are you sure you want to delete this leave request? This action cannot be undone.",
      confirmText: "Delete",
      confirmVariant: "destructive",
      onConfirm: handleDelete,
    });
  };

  const formatDate = dateString => {
    if (!dateString) {
      return "-";
    }
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Format singkat untuk chip daftar tanggal cuti (bisa banyak & non-contiguous).
  const formatDateShort = dateString => {
    if (!dateString) {
      return "-";
    }
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const handleImagePress = async imagePath => {
    const fullUrl = getImageUrl(imagePath);
    logger.info("LeaveDetailScreen: Opening image", {
      path: imagePath,
      fullUrl,
    });

    setSelectedImage(fullUrl);
    setShowImageModal(true);
    setIsLoadingImage(true);
    setSelectedImageHeaders(null);

    try {
      const token = await SecureStorage.getToken();

      if (!token) {
        logger.error("No access token found");
        show({
          type: "info",
          variant: "error",
          title: "Login Required",
          message: "Your session has expired. Please log in again.",
        });
        setShowImageModal(false);
        return;
      }

      setSelectedImageHeaders({
        Authorization: `Bearer ${token}`,
      });
      setIsLoadingImage(false);
    } catch (error) {
      logger.error("LeaveDetailScreen: Error loading image", error);
      show({
        type: "info",
        variant: "error",
        title: "Failed to Load Image",
        message: "Failed to load image. Please try again.",
      });
      setIsLoadingImage(false);
      setShowImageModal(false);
    }
  };

  const getImageUrl = path => {
    if (path.startsWith("http")) {
      return path;
    }
    return `${API_CONFIG.baseUrl}${path}`;
  };

  if (isLoading) {
    return (
      <Screen style={s.container}>
        <StatusBar
          barStyle={theme.isDark ? "light-content" : "dark-content"}
          backgroundColor={theme.white}
        />

        <View style={s.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={s.backButton}>
            <Icon name="arrow-left" size={24} color={theme.textMain} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Leave Detail</Text>
          <View style={s.headerSpacer} />
        </View>

        <View style={s.centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={s.loadingText}>Loading...</Text>
        </View>
      </Screen>
    );
  }

  if (!leaveRequest) {
    return (
      <Screen style={s.container}>
        <StatusBar
          barStyle={theme.isDark ? "light-content" : "dark-content"}
          backgroundColor={theme.white}
        />

        <View style={s.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={s.backButton}>
            <Icon name="arrow-left" size={24} color={theme.textMain} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Leave Detail</Text>
          <View style={s.headerSpacer} />
        </View>

        <View style={s.centerContainer}>
          <Icon name="alert-circle" size={48} color={theme.textMuted} />
          <Text style={s.emptyText}>Leave request not found</Text>
        </View>
      </Screen>
    );
  }

  const statusConfig = getStatusBadgeConfig(
    leaveRequest.approvalStatus || "",
    s,
    leaveRequest.rejectionLevel,
  );
  // Lead tidak pernah punya leave request sendiri (create dibatasi role Tenaga
  // Kerja) — jadi kalau viewer-nya Lead, layar ini selalu dalam konteks approval.
  const isLead = userRole === "Lead";

  return (
    <Screen style={s.container}>
      <StatusBar
        barStyle={theme.isDark ? "light-content" : "dark-content"}
        backgroundColor={theme.white}
      />

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={s.backButton}>
          <Icon name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Leave Detail</Text>
        <View style={s.headerSpacer} />
      </View>

      <ScrollView style={s.scrollView} showsVerticalScrollIndicator={false}>
        {/* Status Badge */}
        <View style={s.statusContainer}>
          <View style={[s.statusBadge, statusConfig.style]}>
            <Text style={[s.statusText, statusConfig.textStyle]}>
              {statusConfig.text}
            </Text>
          </View>
        </View>

        {/* Edit/Delete: hanya untuk pemilik (Tenaga Kerja), selagi masih pending */}
        {!isLead && leaveRequest.approvalStatus === "pending" && (
          <View style={s.actionRow}>
            <TouchableOpacity
              style={[s.actionButton, s.editButton]}
              onPress={handleEdit}
              disabled={isDeleting}>
              <Icon name="edit-2" size={18} color={theme.primaryBlue} />
              <Text style={[s.actionButtonText, {color: theme.primaryBlue}]}>
                Edit
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[s.actionButton, s.deleteButton]}
              onPress={handleDeletePress}
              disabled={isDeleting}>
              {isDeleting ? (
                <ActivityIndicator size="small" color={theme.error} />
              ) : (
                <>
                  <Icon name="trash-2" size={18} color={theme.error} />
                  <Text style={[s.actionButtonText, {color: theme.error}]}>
                    Delete
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Cancel leave: pemilik, cuti final yang belum dimulai */}
        {!isLead && leaveRequest.canCancel && (
          <View style={s.actionRow}>
            <TouchableOpacity
              style={[s.actionButton, s.deleteButton]}
              onPress={() => setShowCancelModal(true)}
              disabled={isCancelling}>
              {isCancelling ? (
                <ActivityIndicator size="small" color={theme.error} />
              ) : (
                <>
                  <Icon name="slash" size={18} color={theme.error} />
                  <Text style={[s.actionButtonText, {color: theme.error}]}>
                    Cancel leave
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Approve/Reject: hanya untuk Lead, selagi masih pending */}
        {isLead &&
          leaveRequest.approvalStatus === "pending" &&
          leaveRequest.isOnHold && <OnHoldNote />}
        {isLead &&
          leaveRequest.approvalStatus === "pending" &&
          !leaveRequest.isOnHold && (
            <View style={s.actionRow}>
              <TouchableOpacity
                style={[s.actionButton, s.rejectActionButton]}
                onPress={() => handleApprovalAction("reject")}
                disabled={processingAction !== null}>
                {processingAction === "reject" ? (
                  <ActivityIndicator size="small" color={theme.onPrimary} />
                ) : (
                  <>
                    <Icon name="x-circle" size={18} color={theme.onPrimary} />
                    <Text
                      style={[s.actionButtonText, {color: theme.onPrimary}]}>
                      Reject
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[s.actionButton, s.approveActionButton]}
                onPress={() => handleApprovalAction("approve")}
                disabled={processingAction !== null}>
                {processingAction === "approve" ? (
                  <ActivityIndicator size="small" color={theme.onPrimary} />
                ) : (
                  <>
                    <Icon
                      name="check-circle"
                      size={18}
                      color={theme.onPrimary}
                    />
                    <Text
                      style={[s.actionButtonText, {color: theme.onPrimary}]}>
                      Approve
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}

        {/* Alasan penolakan — hanya peran penolak (Lead/HR) yang ditampilkan,
        bukan nama approver. */}
        {leaveRequest.approvalStatus?.toLowerCase() === "rejected" && (
          <View style={s.card}>
            <View style={s.cardHeader}>
              <Icon name="x-circle" size={24} color={theme.error} />
              <Text style={s.cardTitle}>Rejection</Text>
            </View>

            <View style={s.infoRow}>
              <Text style={s.infoLabel}>Rejected By</Text>
              <Text style={s.infoValue}>
                {leaveRequest.rejectionLevel === "hr" ? "HR" : "Lead"}
              </Text>
            </View>

            <View style={s.infoRowColumn}>
              <Text style={s.infoLabel}>Reason</Text>
              <Text style={s.infoValueMultiline}>
                {leaveRequest.rejectionNotes || "No reason provided"}
              </Text>
            </View>
          </View>
        )}

        {/* Main Info Card */}
        <View style={s.card}>
          <View style={s.cardHeader}>
            <Icon name="calendar" size={24} color={theme.primaryBlue} />
            <Text style={s.cardTitle}>Leave Information</Text>
          </View>

          <View style={s.infoRow}>
            <Text style={s.infoLabel}>Leave Type</Text>
            <Text style={s.infoValue}>{leaveRequest.leaveTypeName || "-"}</Text>
          </View>

          <View style={s.infoRow}>
            <Text style={s.infoLabel}>Total Days</Text>
            <Text style={s.infoValue}>
              {leaveRequest.daysCount ?? leaveRequest.days?.length ?? "-"}
            </Text>
          </View>

          {Array.isArray(leaveRequest.days) && leaveRequest.days.length > 0 && (
            <View style={s.infoRowColumn}>
              <Text style={s.infoLabel}>Leave Dates</Text>
              <View style={s.dateChipContainer}>
                {leaveRequest.days.map(d => (
                  <View key={d} style={s.dateChip}>
                    <Text style={s.dateChipText}>{formatDateShort(d)}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {leaveRequest.projectName && (
            <View style={s.infoRow}>
              <Text style={s.infoLabel}>Team</Text>
              <Text style={s.infoValue}>{leaveRequest.projectName}</Text>
            </View>
          )}

          <View style={s.infoRowColumn}>
            <Text style={s.infoLabel}>Reason</Text>
            <Text style={s.infoValueMultiline}>
              {leaveRequest.leaveRequestReason}
            </Text>
          </View>
        </View>

        {/* Attachment Card */}
        {leaveRequest.leaveFile && (
          <View style={s.card}>
            <View style={s.cardHeader}>
              <Icon name="image" size={24} color={theme.primaryBlue} />
              <Text style={s.cardTitle}>Attachment</Text>
            </View>

            <TouchableOpacity
              style={s.imagePreview}
              onPress={() => handleImagePress(leaveRequest.leaveFile)}>
              <Image
                source={{uri: getImageUrl(leaveRequest.leaveFile)}}
                style={s.previewImage}
                resizeMode="cover"
              />

              <View style={s.imageOverlay}>
                <Icon name="maximize-2" size={24} color={theme.onPrimary} />
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Submitter Info Card */}
        {leaveRequest.userName && (
          <View style={s.card}>
            <View style={s.cardHeader}>
              <Icon name="user" size={24} color={theme.primaryBlue} />
              <Text style={s.cardTitle}>Submitted By</Text>
            </View>

            <View style={s.infoRow}>
              <Text style={s.infoLabel}>Name</Text>
              <Text style={s.infoValue}>{leaveRequest.userName}</Text>
            </View>

            {leaveRequest.userEmail && (
              <View style={s.infoRow}>
                <Text style={s.infoLabel}>Email</Text>
                <Text style={s.infoValue}>{leaveRequest.userEmail}</Text>
              </View>
            )}
          </View>
        )}

        {/* Approver Info Card — §2.4: peran saja, bukan nama/email */}
        {leaveRequest.approverRole && (
          <View style={s.card}>
            <View style={s.cardHeader}>
              <Icon name="check-circle" size={24} color={theme.primaryBlue} />
              <Text style={s.cardTitle}>Approval</Text>
            </View>

            <View style={s.infoRow}>
              <Text style={s.infoLabel}>Waiting for</Text>
              <Text style={s.infoValue}>{leaveRequest.approverRole}</Text>
            </View>
          </View>
        )}

        {/* Timestamp Card */}
        <View style={s.card}>
          <View style={s.cardHeader}>
            <Icon name="clock" size={24} color={theme.primaryBlue} />
            <Text style={s.cardTitle}>Timestamps</Text>
          </View>

          {leaveRequest.createdAt && (
            <View style={s.infoRow}>
              <Text style={s.infoLabel}>Created</Text>
              <Text style={s.infoValue}>
                {formatDate(leaveRequest.createdAt)}
              </Text>
            </View>
          )}

          {leaveRequest.updatedAt && (
            <View style={s.infoRow}>
              <Text style={s.infoLabel}>Last Updated</Text>
              <Text style={s.infoValue}>
                {formatDate(leaveRequest.updatedAt)}
              </Text>
            </View>
          )}
        </View>

        <View style={{height: 24}} />
      </ScrollView>

      {/* Image Modal */}
      <AppModal
        visible={showImageModal}
        transparent={true}
        onRequestClose={() => setShowImageModal(false)}>
        <View style={s.modalContainer}>
          <TouchableOpacity
            style={s.modalCloseButton}
            onPress={() => setShowImageModal(false)}>
            <Icon name="x" size={30} color={theme.onPrimary} />
          </TouchableOpacity>

          {isLoadingImage ? (
            <View style={s.modalLoadingContainer}>
              <ActivityIndicator size="large" color={theme.onPrimary} />
              <Text style={s.modalLoadingText}>Loading image...</Text>
            </View>
          ) : selectedImage ? (
            <Image
              source={
                selectedImageHeaders
                  ? {uri: selectedImage, headers: selectedImageHeaders}
                  : {uri: selectedImage}
              }
              style={s.modalImage}
              resizeMode="contain"
            />
          ) : (
            <View style={s.modalLoadingContainer}>
              <Icon name="alert-circle" size={48} color={theme.onPrimary} />
              <Text style={s.modalLoadingText}>Failed to load image</Text>
            </View>
          )}
        </View>
      </AppModal>

      <ConfirmModal {...dialogProps} />
      <ApprovalNotesModal
        visible={!!approvalAction}
        action={approvalAction}
        title={`${approvalAction === "approve" ? "Approve" : "Reject"} Leave`}
        message={`Are you sure you want to ${
          approvalAction === "approve" ? "approve" : "reject"
        } the leave request from ${leaveRequest.userName}?`}
        onCancel={() => setApprovalAction(null)}
        onSubmit={notes => {
          const action = approvalAction;
          setApprovalAction(null);
          submitApproval(action, notes);
        }}
      />
      <ApprovalNotesModal
        visible={showCancelModal}
        action="cancel"
        title="Cancel Leave"
        message="Your approved leave will be cancelled and the dates become free for attendance again. Lead and HR will see it as Cancelled."
        onCancel={() => setShowCancelModal(false)}
        onSubmit={notes => {
          setShowCancelModal(false);
          submitCancel(notes);
        }}
      />
    </Screen>
  );
};

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.backgroundSecondary,
    },
    header: {
      ...surface.header(theme),
    },
    backButton: {
      ...surface.iconButton(),
    },
    headerTitle: {
      ...surface.headerTitle(theme),
    },
    headerSpacer: {
      width: 44,
    },
    scrollView: {
      ...surface.content(),
      flex: 1,
    },
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    loadingText: {
      marginTop: 12,
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.textMuted,
    },
    emptyText: {
      marginTop: 12,
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.textMuted,
    },
    statusContainer: {
      alignItems: "center",
      paddingVertical: 16,
    },
    statusBadge: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: RADIUS.full,
      gap: 6,
    },
    statusText: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      fontWeight: "600",
    },
    actionRow: {
      flexDirection: "row",
      gap: 12,
      marginHorizontal: 16,
      marginBottom: 16,
    },
    actionButton: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      paddingVertical: 10,
      borderRadius: RADIUS.md,
      borderWidth: 1,
    },
    editButton: {
      borderColor: theme.primaryBlue,
      backgroundColor: theme.white,
    },
    deleteButton: {
      borderColor: theme.error,
      backgroundColor: theme.white,
    },
    approveActionButton: {
      borderColor: theme.success,
      backgroundColor: theme.success,
    },
    rejectActionButton: {
      borderColor: theme.errorLight,
      backgroundColor: theme.errorLight,
    },
    actionButtonText: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      fontWeight: "600",
    },
    card: {
      backgroundColor: theme.white,
      marginHorizontal: 16,
      marginBottom: 16,
      borderRadius: RADIUS.lg,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.separator,
      ...SHADOWS.sm,
    },
    cardHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 16,
      gap: 8,
    },
    cardTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
    },
    infoRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    infoRowColumn: {
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    infoLabel: {
      ...TYPOGRAPHY.footnote,
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textSecondary,
      flex: 1,
    },
    infoValue: {
      ...TYPOGRAPHY.subheadline,
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textMain,
      flex: 1,
      textAlign: "right",
    },
    infoValueMultiline: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textMain,
      marginTop: 8,
      lineHeight: 20,
    },
    dateChipContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 8,
    },
    dateChip: {
      backgroundColor: theme.primaryBlueLight,
      borderRadius: RADIUS.full,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    dateChipText: {
      fontSize: TYPOGRAPHY.footnote.fontSize,
      color: theme.primaryBlue,
      fontWeight: "500",
    },
    imagePreview: {
      width: "100%",
      height: 200,
      borderRadius: RADIUS.lg,
      overflow: "hidden",
      position: "relative",
    },
    previewImage: {
      width: "100%",
      height: "100%",
    },
    imageOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: theme.overlay,
      justifyContent: "center",
      alignItems: "center",
    },
    modalContainer: {
      flex: 1,
      backgroundColor: theme.overlayStrong,
      justifyContent: "center",
      alignItems: "center",
    },
    modalCloseButton: {
      position: "absolute",
      top: 40,
      right: 20,
      zIndex: 1,
      padding: 8,
    },
    modalImage: {
      width: "92%",
      height: "80%",
    },
    modalLoadingContainer: {
      justifyContent: "center",
      alignItems: "center",
    },
    modalLoadingText: {
      marginTop: 16,
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.onPrimary,
    },
  });

export default LeaveDetailScreen;
