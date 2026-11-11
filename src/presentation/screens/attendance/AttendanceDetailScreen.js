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
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import Icon from "react-native-vector-icons/Feather";
import {diContainer} from "../../../di/container";
import {Logger} from "../../../infrastructure/logger/Logger";
import {useAppTheme} from "../../theme/useAppTheme";
import {API_CONFIG} from "../../../shared/constants/ApiConstants";
import {STORAGE_KEYS} from "../../../shared/constants/AppConstants";
import {SecureStorage} from "../../../infrastructure/storage/SecureStorage";
import {
  getAttendanceStatusBadgeConfig,
  getStatusBadgeStyles,
} from "../../../shared/utils/StatusBadgeHelper";
import {SPACING, SHADOWS, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {surface} from "../../theme/commonStyles";
const logger = Logger;
export const AttendanceDetailScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();
  const route = useRoute();
  const {attendanceId} = route.params;
  const [attendance, setAttendance] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedImageHeaders, setSelectedImageHeaders] = useState(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [isLoadingImage, setIsLoadingImage] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [processingAction, setProcessingAction] = useState(null);
  const [approvalAction, setApprovalAction] = useState(null);
  const getAttendanceByIdUseCase = useMemo(
    () => diContainer.resolve("GetAttendanceByIdUseCase"),
    [],
  );
  const deleteAttendanceUseCase = useMemo(
    () => diContainer.resolve("DeleteAttendanceUseCase"),
    [],
  );
  const approveAttendanceUseCase = useMemo(
    () => diContainer.resolve("ApproveAttendanceUseCase"),
    [],
  );
  useEffect(() => {
    loadUserRole();
    loadAttendance();
  }, []);
  useFocusEffect(
    React.useCallback(() => {
      loadAttendance();
    }, []),
  );
  const loadUserRole = async () => {
    try {
      const userDataString = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      if (userDataString) {
        const userData = JSON.parse(userDataString);
        setUserRole(userData.roleName || null);
        logger.info("User role loaded:", userData.roleName);
      }
    } catch (error) {
      logger.error("Failed to load user role", error);
    }
  };
  const loadAttendance = async () => {
    try {
      logger.info("AttendanceDetailScreen: Loading attendance", {
        attendanceId,
      });
      setIsLoading(true);
      const result = await getAttendanceByIdUseCase.execute(attendanceId);
      setAttendance(result);
      logger.info("AttendanceDetailScreen: Attendance loaded", result);
    } catch (error) {
      logger.error("AttendanceDetailScreen: Error loading attendance", error);
      show({
        type: "info",
        variant: "error",
        title: "Failed to Load",
        message: error.message || "Failed to load attendance detail",
      });
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  };
  const handleEdit = () => {
    if (!attendance) {
      return;
    }

    if (attendance.approvalStatus?.toLowerCase() !== "pending") {
      show({
        type: "info",
        variant: "warning",
        title: "Cannot Edit",
        message: "Attendance can only be edited while status is Pending.",
      });
      return;
    }

    // Navigate to edit screen with attendance data
    navigation.navigate("NewAttendance", {
      editMode: true,
      attendanceData: {
        id: attendance.id,
        workDate: attendance.workDate,
        attendanceDateTaskReceived: attendance.attendanceDateTaskReceived,
        attendanceStartTime: attendance.attendanceStartTime,
        attendanceEndTime: attendance.attendanceEndTime,
        attendanceActivity: attendance.attendanceActivity,
        attendanceTaskDueDate: attendance.attendanceTaskDueDate,
        projectId: attendance.projectId,
        attendanceFile: attendance.attendanceFile,
      },
    });
  };
  const handleDelete = () => {
    if (!attendance) {
      return;
    }

    if (attendance.approvalStatus?.toLowerCase() !== "pending") {
      show({
        type: "info",
        variant: "warning",
        title: "Cannot Delete",
        message: "Attendance can only be deleted while status is Pending.",
      });
      return;
    }
    show({
      type: "confirm",
      variant: "delete",
      title: "Delete Attendance",
      message: "Are you sure you want to delete this attendance record?",
      confirmText: "Delete",
      confirmVariant: "destructive",
      onConfirm: confirmDelete,
    });
  };
  const confirmDelete = async () => {
    try {
      setIsDeleting(true);
      logger.info("Deleting attendance", {attendanceId});
      await deleteAttendanceUseCase.execute({attendanceId});
      show({
        type: "info",
        variant: "success",
        title: "Deleted Successfully",
        message: "Attendance record deleted successfully",
        onConfirm: () => navigation.goBack(),
      });
    } catch (error) {
      logger.error("Failed to delete attendance", error);
      show({
        type: "info",
        variant: "error",
        title: "Failed to Delete",
        message: error.message || "Failed to delete attendance",
      });
    } finally {
      setIsDeleting(false);
    }
  };
  const handleApprovalAction = action => {
    setApprovalAction(action);
  };

  const submitApproval = async (action, notes) => {
    try {
      setProcessingAction(action);
      await approveAttendanceUseCase.execute({
        attendanceId,
        action,
        notes,
        expectedUpdatedAt: attendance?.updatedAt,
      });
      show({
        type: "info",
        variant: "success",
        title: "Success",
        message: `Attendance ${
          action === "approve" ? "approved" : "rejected"
        } successfully`,
        onConfirm: () => navigation.goBack(),
      });
    } catch (error) {
      logger.error(
        `AttendanceDetailScreen: Failed to ${action} attendance`,
        error,
      );
      show({
        type: "info",
        variant: "error",
        title: "Failed",
        message:
          error.message ||
          `Failed to ${action === "approve" ? "approve" : "reject"} attendance`,
        // Mis. 409 "diubah Worker" — muat ulang agar Lead melihat versi terbaru.
        onConfirm: () => loadAttendance(),
      });
    } finally {
      setProcessingAction(null);
    }
  };
  const formatDate = dateString => {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };
  const formatTime = timeString => {
    // timeString format: "HH:mm:ss"
    const [hours, minutes] = timeString.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };
  const handleImagePress = async imagePath => {
    const fullUrl = getImageUrl(imagePath);
    logger.info("AttendanceDetailScreen: Opening image", {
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
      logger.error("AttendanceDetailScreen: Error loading image", error);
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
          <Text style={s.headerTitle}>Attendance Detail</Text>
          <View
            style={{
              width: 40,
            }}
          />
        </View>

        <View style={s.centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={s.loadingText}>Loading...</Text>
        </View>
      </Screen>
    );
  }
  if (!attendance) {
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
          <Text style={s.headerTitle}>Attendance Detail</Text>
          <View
            style={{
              width: 40,
            }}
          />
        </View>

        <View style={s.centerContainer}>
          <Icon name="alert-circle" size={48} color={theme.textMuted} />
          <Text style={s.emptyText}>Attendance not found</Text>
        </View>
      </Screen>
    );
  }
  const statusConfig = getAttendanceStatusBadgeConfig(
    attendance.approvalStatus || "",
    s,
    attendance.rejectionLevel,
  );
  // Only show edit/delete buttons for non-Lead users with Pending status
  const isLead = userRole === "Lead";
  const canEdit =
    !isLead && attendance.approvalStatus?.toLowerCase() === "pending";
  // Lead tidak pernah punya attendance sendiri (create dibatasi role Tenaga
  // Kerja) — jadi kalau viewer-nya Lead, layar ini selalu dalam konteks approval.
  const isPendingForLead =
    isLead && attendance.approvalStatus?.toLowerCase() === "pending";
  // TK nonaktif: ditahan, tombol diganti catatan "On hold".
  const canApprove = isPendingForLead && !attendance.isOnHold;

  // Debug logging
  logger.info("AttendanceDetail - Button visibility check:", {
    userRole,
    isLead,
    approvalStatus: attendance.approvalStatus,
    canEdit,
  });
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
        <Text style={s.headerTitle}>Attendance Detail</Text>
        <View
          style={{
            width: 40,
          }}
        />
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

        {/* Alasan penolakan — hanya peran penolak (Lead/HR) yang ditampilkan,
        bukan nama approver. */}
        {attendance.approvalStatus?.toLowerCase() === "rejected" && (
          <View style={s.card}>
            <View style={s.cardHeader}>
              <Icon name="x-circle" size={24} color={theme.error} />
              <Text style={s.cardTitle}>Rejection</Text>
            </View>

            <View style={s.infoRow}>
              <Text style={s.infoLabel}>Rejected By</Text>
              <Text style={s.infoValue}>
                {attendance.rejectionLevel === "hr" ? "HR" : "Lead"}
              </Text>
            </View>

            <View style={s.infoRowColumn}>
              <Text style={s.infoLabel}>Reason</Text>
              <Text style={s.infoValueMultiline}>
                {attendance.rejectionNotes || "No reason provided"}
              </Text>
            </View>
          </View>
        )}

        {/* Main Info Card */}
        <View style={s.card}>
          <View style={s.cardHeader}>
            <Icon name="calendar" size={24} color={theme.primaryBlue} />
            <Text style={s.cardTitle}>Attendance Information</Text>
          </View>

          <View style={s.infoRow}>
            <Text style={s.infoLabel}>Work Date</Text>
            <Text style={s.infoValue}>{formatDate(attendance.workDate)}</Text>
          </View>

          <View style={s.infoRow}>
            <Text style={s.infoLabel}>Task Received Date</Text>
            <Text style={s.infoValue}>
              {formatDate(attendance.attendanceDateTaskReceived)}
            </Text>
          </View>

          <View style={s.infoRow}>
            <Text style={s.infoLabel}>Start Time</Text>
            <Text style={s.infoValue}>
              {formatTime(attendance.attendanceStartTime)}
            </Text>
          </View>

          {attendance.attendanceEndTime && (
            <View style={s.infoRow}>
              <Text style={s.infoLabel}>End Time</Text>
              <Text style={s.infoValue}>
                {formatTime(attendance.attendanceEndTime)}
              </Text>
            </View>
          )}

          <View style={s.infoRow}>
            <Text style={s.infoLabel}>Task Due Date</Text>
            <Text style={s.infoValue}>
              {formatDate(attendance.attendanceTaskDueDate)}
            </Text>
          </View>

          <View style={s.infoRow}>
            <Text style={s.infoLabel}>Team</Text>
            <Text style={s.infoValue}>{attendance.projectName || "-"}</Text>
          </View>

          <View style={s.infoRowColumn}>
            <Text style={s.infoLabel}>Activity</Text>
            <Text style={s.infoValueMultiline}>
              {attendance.attendanceActivity}
            </Text>
          </View>
        </View>

        {/* Attachment Card */}
        {attendance.attendanceFile && (
          <View style={s.card}>
            <View style={s.cardHeader}>
              <Icon name="image" size={24} color={theme.primaryBlue} />
              <Text style={s.cardTitle}>Attachment</Text>
            </View>

            <TouchableOpacity
              style={s.imagePreview}
              onPress={() => handleImagePress(attendance.attendanceFile)}>
              <Image
                source={{
                  uri: getImageUrl(attendance.attendanceFile),
                }}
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
        {/* {attendance.userName && (
          <View style={s.card}>
            <View style={s.cardHeader}>
              <Icon name="user" size={24} color={theme.primaryBlue} />
              <Text style={s.cardTitle}>Submitted By</Text>
            </View>
              <View style={s.infoRow}>
              <Text style={s.infoLabel}>Name</Text>
              <Text style={s.infoValue}>{attendance.userName}</Text>
            </View>
              {attendance.userEmail && (
              <View style={s.infoRow}>
                <Text style={s.infoLabel}>Email</Text>
                <Text style={s.infoValue}>
                  {attendance.userEmail}
                </Text>
              </View>
            )}
          </View>
         )} */}

        {/* Approver Info Card — §2.4: peran saja, bukan nama/email */}
        {(attendance.approverRole || attendance.withoutLead) && (
          <View style={s.card}>
            <View style={s.cardHeader}>
              <Icon name="check-circle" size={24} color={theme.primaryBlue} />
              <Text style={s.cardTitle}>Approval</Text>
            </View>

            <View style={s.infoRow}>
              <Text style={s.infoLabel}>
                {attendance.withoutLead ? "Recorded" : "Waiting for"}
              </Text>
              <Text style={s.infoValue}>
                {attendance.withoutLead
                  ? "Without Lead (no approval needed)"
                  : attendance.approverRole}
              </Text>
            </View>
          </View>
        )}

        {/* Timestamp Card */}
        {/* <View style={s.card}>
          <View style={s.cardHeader}>
            <Icon name="clock" size={24} color={theme.primaryBlue} />
            <Text style={s.cardTitle}>Timestamps</Text>
          </View>
            {attendance.createdAt && (
            <View style={s.infoRow}>
              <Text style={s.infoLabel}>Created</Text>
              <Text style={s.infoValue}>
                {formatDate(attendance.createdAt)}
              </Text>
            </View>
          )}
            {attendance.updatedAt && (
            <View style={s.infoRow}>
              <Text style={s.infoLabel}>Last Updated</Text>
              <Text style={s.infoValue}>
                {formatDate(attendance.updatedAt)}
              </Text>
            </View>
          )}
         </View> */}

        {/* Action Buttons */}
        {canEdit && (
          <View style={s.actionButtons}>
            <TouchableOpacity
              style={s.deleteButton}
              onPress={handleDelete}
              disabled={isDeleting}>
              {isDeleting ? (
                <ActivityIndicator size="small" color={theme.onPrimary} />
              ) : (
                <>
                  <Icon name="trash-2" size={20} color={theme.onPrimary} />
                  <Text style={s.deleteButtonText}>Delete</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={s.editButton}
              onPress={handleEdit}
              disabled={isDeleting}>
              <Icon name="edit-2" size={20} color={theme.onPrimary} />
              <Text style={s.editButtonText}>Edit</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Approve/Reject: hanya untuk Lead, selagi masih pending */}
        {isPendingForLead && attendance.isOnHold && <OnHoldNote />}
        {canApprove && (
          <View style={s.actionButtons}>
            <TouchableOpacity
              style={s.rejectActionButton}
              onPress={() => handleApprovalAction("reject")}
              disabled={processingAction !== null}>
              {processingAction === "reject" ? (
                <ActivityIndicator size="small" color={theme.onPrimary} />
              ) : (
                <>
                  <Icon name="x-circle" size={20} color={theme.onPrimary} />
                  <Text style={s.rejectActionButtonText}>Reject</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={s.approveActionButton}
              onPress={() => handleApprovalAction("approve")}
              disabled={processingAction !== null}>
              {processingAction === "approve" ? (
                <ActivityIndicator size="small" color={theme.onPrimary} />
              ) : (
                <>
                  <Icon name="check-circle" size={20} color={theme.onPrimary} />
                  <Text style={s.approveActionButtonText}>Approve</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        <View
          style={{
            height: 24,
          }}
        />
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
                  ? {
                      uri: selectedImage,
                      headers: selectedImageHeaders,
                    }
                  : {
                      uri: selectedImage,
                    }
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
        title={`${
          approvalAction === "approve" ? "Approve" : "Reject"
        } Attendance`}
        message={`Are you sure you want to ${
          approvalAction === "approve" ? "approve" : "reject"
        } the attendance from ${attendance.userName}?`}
        onCancel={() => setApprovalAction(null)}
        onSubmit={notes => {
          const action = approvalAction;
          setApprovalAction(null);
          submitApproval(action, notes);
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
    ...getStatusBadgeStyles(theme),
    // Override statusBadge/statusText dari getStatusBadgeStyles (dibuat untuk
    // badge kecil inline) supaya konsisten dengan pill besar terpusat di sini.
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
    actionButtons: {
      flexDirection: "row",
      gap: 12,
      marginHorizontal: 16,
      marginTop: 8,
    },
    editButton: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.primaryBlue,
      paddingVertical: 14,
      borderRadius: RADIUS.md,
      gap: 8,
    },
    editButtonText: {
      color: theme.onPrimary,
      fontSize: TYPOGRAPHY.fontSize.md,
      fontWeight: "600",
    },
    deleteButton: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.error,
      paddingVertical: 14,
      borderRadius: RADIUS.md,
      gap: 8,
    },
    deleteButtonText: {
      color: theme.onPrimary,
      fontSize: TYPOGRAPHY.fontSize.md,
      fontWeight: "600",
    },
    approveActionButton: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.success,
      paddingVertical: 14,
      borderRadius: RADIUS.md,
      gap: 8,
    },
    approveActionButtonText: {
      color: theme.onPrimary,
      fontSize: TYPOGRAPHY.fontSize.md,
      fontWeight: "600",
    },
    rejectActionButton: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.errorLight,
      paddingVertical: 14,
      borderRadius: RADIUS.md,
      gap: 8,
    },
    rejectActionButtonText: {
      color: theme.error,
      fontSize: TYPOGRAPHY.fontSize.md,
      fontWeight: "600",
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
export default AttendanceDetailScreen;
