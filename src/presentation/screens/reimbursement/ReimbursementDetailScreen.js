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
import Snackbar from "../../components/common/Snackbar";
import {useSnackbar} from "../../hooks/useSnackbar";
import ConfirmModal from "../../components/common/ConfirmModal";
import OnHoldNote from "../../components/common/OnHoldNote";
import ApprovalNotesModal from "../../components/common/ApprovalNotesModal";
import {useDialog} from "../../hooks/useDialog";
import {
  getStatusBadgeConfig,
  getStatusBadgeStyles,
} from "../../../shared/utils/StatusBadgeHelper";

import {SPACING, SHADOWS, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {surface} from "../../theme/commonStyles";
const logger = Logger;

export const ReimbursementDetailScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const snackbar = useSnackbar();
  const {dialogProps, show} = useDialog();
  // Dari daftar approval Lead: item lengkap dioper langsung (tidak ada endpoint
  // get-by-id untuk reimbursement lintas-user). Dari daftar "punya saya" TK:
  // hanya reimbursementId dioper, di-load lewat GetMyReimbursementsUseCase.
  const {reimbursementId, reimbursement: passedReimbursement} = route.params;

  const [reimbursement, setReimbursement] = useState(
    passedReimbursement || null,
  );
  const [isLoading, setIsLoading] = useState(!passedReimbursement);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedImageHeaders, setSelectedImageHeaders] = useState(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [isLoadingImage, setIsLoadingImage] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [processingAction, setProcessingAction] = useState(null);
  const [approvalAction, setApprovalAction] = useState(null);

  const getMyReimbursementsUseCase = useMemo(
    () => diContainer.resolve("GetMyReimbursementsUseCase"),
    [],
  );
  const deleteReimbursementUseCase = useMemo(
    () => diContainer.resolve("DeleteReimbursementUseCase"),
    [],
  );
  const approveReimbursementUseCase = useMemo(
    () => diContainer.resolve("ApproveReimbursementUseCase"),
    [],
  );

  useEffect(() => {
    loadUserRole();
  }, []);

  // Refetch tiap kali layar ini fokus lagi (mis. balik dari Edit) supaya
  // status/detail terbaru langsung tampil tanpa perlu keluar-masuk halaman —
  // sama seperti LeaveDetailScreen & AttendanceDetailScreen. Hanya berlaku
  // untuk flow "punya saya" (reimbursementId); item dari daftar approval Lead
  // (passedReimbursement) tidak punya endpoint get-by-id untuk di-refetch.
  useFocusEffect(
    React.useCallback(() => {
      if (!passedReimbursement) {
        loadReimbursement();
      }
    }, [reimbursementId]),
  );

  const loadUserRole = async () => {
    try {
      const userDataString = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      if (userDataString) {
        const userData = JSON.parse(userDataString);
        setUserRole(userData.roleName || null);
      }
    } catch (error) {
      logger.error(
        "ReimbursementDetailScreen: Failed to load user role",
        error,
      );
    }
  };

  const loadReimbursement = async () => {
    try {
      logger.info("ReimbursementDetailScreen: Loading reimbursement", {
        reimbursementId,
      });
      const result = await getMyReimbursementsUseCase.execute();
      const found = result.data.find(r => r.id === reimbursementId);

      if (found) {
        setReimbursement(found);
        logger.info("ReimbursementDetailScreen: Reimbursement loaded", found);
      } else {
        logger.error("ReimbursementDetailScreen: Reimbursement not found");
      }
    } catch (error) {
      logger.error(
        "ReimbursementDetailScreen: Error loading reimbursement",
        error,
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprovalAction = action => {
    setApprovalAction(action);
  };

  const submitApproval = async (action, notes) => {
    try {
      setProcessingAction(action);
      await approveReimbursementUseCase.execute({
        reimbursementId: reimbursement.id,
        action,
        notes,
        expectedUpdatedAt: reimbursement.updatedAt,
      });
      show({
        type: "info",
        variant: "success",
        title: "Success",
        message: `Reimbursement ${
          action === "approve" ? "approved" : "rejected"
        } successfully`,
        onConfirm: () => navigation.goBack(),
      });
    } catch (error) {
      logger.error(
        "ReimbursementDetailScreen: Error approving reimbursement",
        error,
      );
      show({
        type: "info",
        variant: "error",
        title: "Failed",
        message:
          error.message ||
          `Failed to ${
            action === "approve" ? "approve" : "reject"
          } reimbursement`,
        // Mis. 409 "diubah Worker" — kembali ke antrean yang dimuat ulang.
        onConfirm: () => navigation.goBack(),
      });
    } finally {
      setProcessingAction(null);
    }
  };

  const handleEdit = () => {
    navigation.navigate("NewReimbursement", {reimbursement});
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      logger.info("ReimbursementDetailScreen: Deleting reimbursement", {
        reimbursementId,
      });
      await deleteReimbursementUseCase.execute(reimbursementId);
      navigation.goBack();
    } catch (error) {
      logger.error(
        "ReimbursementDetailScreen: Error deleting reimbursement",
        error,
      );
      snackbar.showError(error.message || "Failed to delete reimbursement");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeletePress = () => {
    show({
      type: "confirm",
      variant: "warning",
      title: "Delete Reimbursement",
      message:
        "Are you sure you want to delete this reimbursement request? This action cannot be undone.",
      confirmText: "Delete",
      confirmVariant: "destructive",
      onConfirm: handleDelete,
    });
  };

  const formatCurrency = amount => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = dateString => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  const handleImagePress = async imagePath => {
    const fullUrl = getImageUrl(imagePath);
    logger.info("ReimbursementDetailScreen: Opening image", {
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
        snackbar.showError("Authentication required. Please login again.");
        setShowImageModal(false);
        return;
      }

      setSelectedImageHeaders({
        Authorization: `Bearer ${token}`,
      });
      setIsLoadingImage(false);
      logger.info("Image loaded successfully");
    } catch (error) {
      logger.error("ReimbursementDetailScreen: Error loading image", error);
      snackbar.showError("Failed to load image. Please try again.");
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
          <Text style={s.headerTitle}>Reimbursement Detail</Text>
          <View style={s.headerSpacer} />
        </View>

        <View style={s.centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={s.loadingText}>Loading...</Text>
        </View>
      </Screen>
    );
  }

  const statusConfig = reimbursement
    ? getStatusBadgeConfig(
        reimbursement.approvalStatus || "",
        s,
        reimbursement.rejectionLevel,
      )
    : null;
  // Lead tidak pernah punya reimbursement sendiri (create dibatasi role Tenaga
  // Kerja) — jadi kalau viewer-nya Lead, layar ini selalu dalam konteks approval.
  const isLead = userRole === "Lead";

  if (!reimbursement) {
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
          <Text style={s.headerTitle}>Reimbursement Detail</Text>
          <View style={s.headerSpacer} />
        </View>

        <View style={s.centerContainer}>
          <Icon name="alert-circle" size={48} color={theme.textMuted} />
          <Text style={s.emptyText}>Reimbursement not found</Text>
        </View>
      </Screen>
    );
  }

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
        <Text style={s.headerTitle}>Reimbursement Detail</Text>
        <View style={s.headerSpacer} />
      </View>

      <ScrollView style={s.content} showsVerticalScrollIndicator={false}>
        {/* Status Badge */}
        <View style={s.statusContainer}>
          <View style={[s.statusBadge, statusConfig.style]}>
            <Text style={[s.statusText, statusConfig.textStyle]}>
              {statusConfig.text}
            </Text>
          </View>
        </View>

        {/* Total Amount Card */}
        <View style={s.card}>
          <View style={s.totalRow}>
            <Text style={s.totalLabel}>Total Amount</Text>
            <Text style={s.totalAmount}>
              {formatCurrency(reimbursement.totalAmount || 0)}
            </Text>
          </View>
        </View>

        {/* Edit/Delete: hanya untuk pemilik (Tenaga Kerja), selagi masih pending */}
        {!isLead && reimbursement.approvalStatus === "pending" && (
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

        {/* Approve/Reject: hanya untuk Lead, selagi masih pending */}
        {isLead &&
          reimbursement.approvalStatus === "pending" &&
          reimbursement.isOnHold && <OnHoldNote />}
        {isLead &&
          reimbursement.approvalStatus === "pending" &&
          !reimbursement.isOnHold && (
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
        {reimbursement.approvalStatus?.toLowerCase() === "rejected" && (
          <View style={s.card}>
            <Text style={s.sectionTitle}>Rejection</Text>

            <View style={s.infoRow}>
              <Icon name="x-circle" size={20} color={theme.error} />
              <View style={s.infoContent}>
                <Text style={s.infoLabel}>
                  Rejected by{" "}
                  {reimbursement.rejectionLevel === "hr" ? "HR" : "Lead"}
                </Text>
                <Text style={s.infoValue}>
                  {reimbursement.rejectionNotes || "No reason provided"}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Info Card */}
        <View style={s.card}>
          <Text style={s.sectionTitle}>Information</Text>

          {reimbursement.projectName && (
            <View style={s.infoRow}>
              <Icon name="briefcase" size={20} color={theme.textSecondary} />
              <View style={s.infoContent}>
                <Text style={s.infoLabel}>Team</Text>
                <Text style={s.infoValue}>{reimbursement.projectName}</Text>
              </View>
            </View>
          )}

          <View style={s.infoRow}>
            <Icon name="calendar" size={20} color={theme.textSecondary} />
            <View style={s.infoContent}>
              <Text style={s.infoLabel}>Submitted At</Text>
              <Text style={s.infoValue}>
                {formatDate(reimbursement.createdAt || "")}
              </Text>
            </View>
          </View>

          {/* §2.4: peran penyetuju saja, bukan nama/email */}
          {reimbursement.approverRole && (
            <View style={s.infoRow}>
              <Icon name="user" size={20} color={theme.textSecondary} />
              <View style={s.infoContent}>
                <Text style={s.infoLabel}>Waiting for</Text>
                <Text style={s.infoValue}>{reimbursement.approverRole}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Details */}
        <View style={s.card}>
          <Text style={s.sectionTitle}>Details</Text>

          {reimbursement.details.map((detail, index) => (
            <View key={index} style={s.detailCard}>
              <View style={s.detailHeader}>
                <View style={s.detailTypeRow}>
                  <Icon name="file-text" size={18} color={theme.primaryBlue} />
                  <Text style={s.detailType}>{detail.reimbursesTypeName}</Text>
                </View>
                <Text style={s.detailAmount}>
                  {formatCurrency(detail.reimbursesAmount)}
                </Text>
              </View>

              {detail.reimbursesNote && (
                <View style={s.detailNote}>
                  <Icon
                    name="message-square"
                    size={16}
                    color={theme.textSecondary}
                  />

                  <Text style={s.noteText}>{detail.reimbursesNote}</Text>
                </View>
              )}

              {detail.reimbursesPath ? (
                <TouchableOpacity
                  style={s.imagePreview}
                  onPress={() => handleImagePress(detail.reimbursesPath)}>
                  <Image
                    source={{uri: getImageUrl(detail.reimbursesPath)}}
                    style={s.previewImage}
                    resizeMode="cover"
                  />

                  <View style={s.imageOverlay}>
                    <Icon name="eye" size={20} color={theme.onPrimary} />
                    <Text style={s.viewText}>View</Text>
                  </View>
                </TouchableOpacity>
              ) : (
                <View style={s.noImagePlaceholder}>
                  <Icon name="image" size={20} color={theme.textMuted} />
                  <Text style={s.noImageText}>No receipt photo</Text>
                </View>
              )}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Image Modal */}
      <AppModal
        visible={showImageModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowImageModal(false)}>
        <View style={s.modalOverlay}>
          <TouchableOpacity
            style={s.modalClose}
            onPress={() => setShowImageModal(false)}
            activeOpacity={0.8}>
            <Icon name="x" size={30} color={theme.onPrimary} />
          </TouchableOpacity>

          {isLoadingImage ? (
            <View style={s.modalLoading}>
              <ActivityIndicator size="large" color={theme.onPrimary} />
              <Text style={s.modalLoadingText}>Loading image...</Text>
            </View>
          ) : selectedImage ? (
            <ScrollView
              contentContainerStyle={s.modalScrollContent}
              maximumZoomScale={3}
              minimumZoomScale={1}
              showsVerticalScrollIndicator={false}
              showsHorizontalScrollIndicator={false}>
              <Image
                source={
                  selectedImageHeaders
                    ? {uri: selectedImage, headers: selectedImageHeaders}
                    : {uri: selectedImage}
                }
                style={s.modalImage}
                resizeMode="contain"
              />
            </ScrollView>
          ) : (
            <View style={s.modalLoading}>
              <Icon name="alert-circle" size={48} color={theme.onPrimary} />
              <Text style={s.modalLoadingText}>Failed to load image</Text>
            </View>
          )}
        </View>
      </AppModal>

      <Snackbar {...snackbar} />
      <ConfirmModal {...dialogProps} />
      <ApprovalNotesModal
        visible={!!approvalAction}
        action={approvalAction}
        title={`${
          approvalAction === "approve" ? "Approve" : "Reject"
        } Reimbursement`}
        message={`Are you sure you want to ${
          approvalAction === "approve" ? "approve" : "reject"
        } the reimbursement from ${reimbursement.userName}?`}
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
      backgroundColor: theme.background,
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
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    loadingText: {
      marginTop: 12,
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textSecondary,
    },
    emptyText: {
      marginTop: 12,
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.textMuted,
    },
    content: {
      ...surface.content(),
      flex: 1,
      padding: 16,
    },
    card: {
      backgroundColor: theme.white,
      borderRadius: RADIUS.lg,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: theme.separator,
      ...SHADOWS.sm,
    },
    statusContainer: {
      alignItems: "center",
      paddingVertical: 16,
    },
    ...getStatusBadgeStyles(theme),
    // Override statusBadge dari getStatusBadgeStyles (dibuat untuk badge kecil
    // inline) supaya konsisten dengan pill besar terpusat di Leave/Attendance.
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
    totalRow: {
      alignItems: "center",
    },
    totalLabel: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textSecondary,
      marginBottom: 8,
    },
    totalAmount: {
      fontSize: TYPOGRAPHY.title1.fontSize,
      fontWeight: "700",
      color: theme.textMain,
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
    sectionTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
      marginBottom: SPACING.smd,
    },
    infoRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      marginBottom: 16,
    },
    infoContent: {
      marginLeft: 12,
      flex: 1,
    },
    infoLabel: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginBottom: 2,
    },
    infoValue: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
    },
    infoSubValue: {
      fontSize: TYPOGRAPHY.fontSize.xs,
      color: theme.textSecondary,
      marginTop: 2,
    },
    detailCard: {
      backgroundColor: theme.background,
      borderRadius: RADIUS.lg,
      padding: 12,
      marginBottom: 12,
    },
    detailHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 8,
    },
    detailTypeRow: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
    },
    detailType: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      fontWeight: "600",
      color: theme.textMain,
      marginLeft: 8,
    },
    detailAmount: {
      fontSize: TYPOGRAPHY.fontSize.md,
      fontWeight: "700",
      color: theme.textMain,
    },
    detailNote: {
      flexDirection: "row",
      alignItems: "flex-start",
      marginBottom: 8,
    },
    noteText: {
      fontSize: TYPOGRAPHY.footnote.fontSize,
      color: theme.textSecondary,
      marginLeft: 8,
      flex: 1,
    },
    imagePreview: {
      marginTop: 8,
      borderRadius: RADIUS.lg,
      overflow: "hidden",
      height: 200,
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
    viewText: {
      marginTop: 4,
      fontSize: TYPOGRAPHY.fontSize.xs,
      fontWeight: "600",
      color: theme.onPrimary,
    },
    noImagePlaceholder: {
      marginTop: 8,
      borderRadius: RADIUS.sm,
      borderWidth: 1,
      borderColor: theme.border,
      borderStyle: "dashed",
      paddingVertical: 16,
      alignItems: "center",
      gap: 4,
    },
    noImageText: {
      fontSize: TYPOGRAPHY.fontSize.xs,
      color: theme.textMuted,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: theme.overlayStrong,
      justifyContent: "center",
      alignItems: "center",
    },
    modalScrollContent: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      minHeight: "100%",
    },
    modalLoading: {
      justifyContent: "center",
      alignItems: "center",
    },
    modalLoadingText: {
      marginTop: 16,
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.onPrimary,
    },
    modalClose: {
      position: "absolute",
      top: 40,
      right: 20,
      zIndex: 10,
      width: 44,
      height: 44,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme.overlay,
      borderRadius: RADIUS.full,
    },
    modalImage: {
      width: "100%",
      aspectRatio: 1 / 1.2,
    },
  });

export default ReimbursementDetailScreen;
