import React, {useCallback, useMemo, useState} from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import ConfirmModal from "../../components/common/ConfirmModal";
import OnHoldNote from "../../components/common/OnHoldNote";
import ApprovalNotesModal from "../../components/common/ApprovalNotesModal";
import {useDialog} from "../../hooks/useDialog";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useNavigation, useFocusEffect} from "@react-navigation/native";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, SHADOWS, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {diContainer} from "../../../di/container";
import {Logger} from "../../../infrastructure/logger/Logger";
import {
  getAttendanceStatusBadgeConfig,
  getStatusBadgeStyles,
} from "../../../shared/utils/StatusBadgeHelper";

import {surface} from "../../theme/commonStyles";
const AttendanceApprovalScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();

  const [approvals, setApprovals] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [approvalTarget, setApprovalTarget] = useState(null);

  const getPendingApprovalsUseCase = useMemo(
    () => diContainer.get("GetPendingApprovalsUseCase"),
    [],
  );
  const approveAttendanceUseCase = useMemo(
    () => diContainer.get("ApproveAttendanceUseCase"),
    [],
  );

  const loadPendingApprovals = useCallback(async () => {
    try {
      setIsLoading(true);
      Logger.info("📋 Loading pending attendance approvals...");

      const result = await getPendingApprovalsUseCase.execute(1, 10);

      setApprovals(result.data);

      Logger.info("✅ Loaded", result.data.length, "pending approvals");
    } catch (error) {
      Logger.error("❌ Failed to load pending approvals:", error);
      show({
        type: "info",
        variant: "error",
        title: "Failed to Load",
        message: error.message || "Failed to load approval data",
      });
    } finally {
      setIsLoading(false);
    }
  }, [getPendingApprovalsUseCase, show]);

  useFocusEffect(
    useCallback(() => {
      loadPendingApprovals();
    }, [loadPendingApprovals]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPendingApprovals();
    setRefreshing(false);
  };

  const handleApproval = async (id, action, notes, expectedUpdatedAt) => {
    try {
      setProcessingId(id);
      Logger.info(`🔄 Processing ${action} for attendance:`, id);

      await approveAttendanceUseCase.execute({
        attendanceId: id,
        action,
        notes,
        expectedUpdatedAt,
      });

      Logger.info(`✅ ${action} successful`);
      show({
        type: "info",
        variant: "success",
        title: "Success",
        message: `Attendance ${
          action === "approve" ? "approved" : "rejected"
        } successfully`,
        onConfirm: () => loadPendingApprovals(),
      });
    } catch (error) {
      Logger.error(`❌ Failed to ${action}:`, error);
      show({
        type: "info",
        variant: "error",
        title: "Failed",
        message:
          error.message ||
          `Failed to ${action === "approve" ? "approve" : "reject"} attendance`,
        // Mis. 409 "diubah Worker" — muat ulang agar Lead melihat versi terbaru.
        onConfirm: () => loadPendingApprovals(),
      });
    } finally {
      setProcessingId(null);
    }
  };

  const showApprovalDialog = (item, action) => {
    if (!item.id) {
      show({
        type: "info",
        variant: "error",
        title: "Error",
        message: "Invalid attendance ID",
      });
      return;
    }

    setApprovalTarget({item, action});
  };

  const formatDate = dateString => {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = timeString => {
    const [hours, minutes] = timeString.split(":");
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const renderItem = ({item}) => {
    const isProcessing = processingId === item.id;
    const statusConfig = getAttendanceStatusBadgeConfig(
      item.approvalStatus || "",
      s,
      item.rejectionLevel,
    );

    return (
      <TouchableOpacity
        style={s.card}
        activeOpacity={0.7}
        onPress={() =>
          navigation.navigate("AttendanceDetail", {attendanceId: item.id})
        }>
        <View style={s.cardHeader}>
          <View style={s.employeeInfo}>
            <Icon name="account-circle" size={40} color={theme.primaryBlue} />
            <View style={s.nameContainer}>
              <Text style={s.employeeName}>{item.userName}</Text>
              <Text style={s.dateText}>{item.userEmail}</Text>
            </View>
          </View>
          <View style={[s.statusBadge, statusConfig.style]}>
            <Text style={statusConfig.textStyle}>{statusConfig.text}</Text>
          </View>
        </View>

        <View style={s.cardContent}>
          <View style={s.infoRow}>
            <Icon name="calendar" size={20} color={theme.primaryBlue} />
            <Text style={s.infoLabel}>Date:</Text>
            <Text style={s.infoValue}>{formatDate(item.workDate)}</Text>
          </View>

          <View style={s.infoRow}>
            <Icon name="clock" size={20} color={theme.primaryBlue} />
            <Text style={s.infoLabel}>Time:</Text>
            <Text style={s.infoValue}>
              {formatTime(item.attendanceStartTime)}
              {item.attendanceEndTime &&
                ` - ${formatTime(item.attendanceEndTime)}`}
            </Text>
          </View>

          {item.projectName && (
            <View style={s.infoRow}>
              <Icon name="briefcase" size={20} color={theme.primaryBlue} />
              <Text style={s.infoLabel}>Team:</Text>
              <Text style={s.infoValue} numberOfLines={1}>
                {item.projectName}
              </Text>
            </View>
          )}

          {item.attendanceActivity && (
            <View style={s.infoRow}>
              <Icon name="text" size={20} color={theme.primaryBlue} />
              <Text style={s.infoLabel}>Activity:</Text>
              <Text style={s.infoValue} numberOfLines={1}>
                {item.attendanceActivity}
              </Text>
            </View>
          )}
        </View>

        {/* Backend sengaja ikut kirim item yang sudah "approved_lead" (bukan
        cuma "pending") supaya Lead lihat gabungan feed timnya hari ini —
        tapi tombol Approve/Reject cuma relevan selagi masih pending, item
        yang sudah diproses cukup ditandai lewat status badge di atas. */}
        {item.approvalStatus === "pending" && item.isOnHold && <OnHoldNote />}
        {item.approvalStatus === "pending" && !item.isOnHold && (
          <View style={s.cardActions}>
            <TouchableOpacity
              style={[
                s.actionButton,
                s.rejectButton,
                isProcessing && s.buttonDisabled,
              ]}
              onPress={() => item.id && showApprovalDialog(item, "reject")}
              disabled={isProcessing || !item.id}>
              {isProcessing ? (
                <ActivityIndicator size="small" color={theme.error} />
              ) : (
                <>
                  <Icon name="close-circle" size={20} color={theme.error} />
                  <Text style={s.rejectText}>Reject</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                s.actionButton,
                s.approveButton,
                isProcessing && s.buttonDisabled,
              ]}
              onPress={() => item.id && showApprovalDialog(item, "approve")}
              disabled={isProcessing || !item.id}>
              {isProcessing ? (
                <ActivityIndicator size="small" color={theme.iconOnPrimary} />
              ) : (
                <>
                  <Icon
                    name="check-circle"
                    size={20}
                    color={theme.iconOnPrimary}
                  />
                  <Text style={s.approveText}>Approve</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={s.container}>
      {isLoading && !refreshing ? (
        <View style={s.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={s.loadingText}>Loading approvals...</Text>
        </View>
      ) : approvals.length > 0 ? (
        <FlatList
          data={approvals}
          renderItem={renderItem}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={s.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[theme.primaryBlue]}
              tintColor={theme.primaryBlue}
            />
          }
        />
      ) : (
        <View style={s.emptyContainer}>
          <Icon
            name="clipboard-check-outline"
            size={80}
            color={theme.textSecondary}
          />

          <Text style={s.emptyText}>No attendance approvals pending</Text>
        </View>
      )}

      <ConfirmModal {...dialogProps} />
      <ApprovalNotesModal
        visible={!!approvalTarget}
        action={approvalTarget?.action}
        title={`${
          approvalTarget?.action === "approve" ? "Approve" : "Reject"
        } Attendance`}
        message={`Are you sure you want to ${
          approvalTarget?.action === "approve" ? "approve" : "reject"
        } the attendance from ${approvalTarget?.item.userName}?`}
        onCancel={() => setApprovalTarget(null)}
        onSubmit={notes => {
          const {item, action} = approvalTarget;
          setApprovalTarget(null);
          handleApproval(item.id, action, notes, item.updatedAt);
        }}
      />
    </View>
  );
};

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      gap: SPACING.md,
    },
    loadingText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
    },
    listContent: {
      ...surface.content(),
      padding: SPACING.md,
    },
    card: {
      backgroundColor: theme.white,
      borderRadius: RADIUS.lg,
      padding: SPACING.md,
      marginBottom: SPACING.md,
      borderWidth: 1,
      borderColor: theme.separator,
      ...SHADOWS.sm,
    },
    cardHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: SPACING.md,
    },
    employeeInfo: {
      flexDirection: "row",
      flex: 1,
      gap: SPACING.sm,
    },
    nameContainer: {
      flex: 1,
    },
    employeeName: {
      ...TYPOGRAPHY.body,
      fontWeight: "600",
      color: theme.text,
    },
    dateText: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      marginTop: SPACING.xs,
    },
    statusBadge: {
      paddingHorizontal: SPACING.sm,
      paddingVertical: SPACING.xs,
      borderRadius: RADIUS.full,
    },
    ...getStatusBadgeStyles(theme),
    statusText: {
      ...TYPOGRAPHY.caption,
      color: theme.iconOnPrimary,
      fontWeight: "600",
    },
    cardContent: {
      borderTopWidth: 1,
      borderTopColor: theme.border,
      paddingTop: SPACING.md,
      gap: SPACING.sm,
    },
    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
    },
    infoLabel: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      width: 60,
    },
    infoValue: {
      ...TYPOGRAPHY.caption,
      color: theme.text,
      fontWeight: "600",
      flex: 1,
    },
    cardActions: {
      flexDirection: "row",
      marginTop: SPACING.md,
      borderTopWidth: 1,
      borderTopColor: theme.border,
      paddingTop: SPACING.md,
      gap: SPACING.sm,
    },
    actionButton: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.xs,
      paddingVertical: SPACING.sm,
      borderRadius: RADIUS.md,
    },
    approveButton: {
      backgroundColor: theme.success,
    },
    rejectButton: {
      backgroundColor: theme.errorLight,
    },
    approveText: {
      ...TYPOGRAPHY.caption,
      color: theme.iconOnPrimary,
      fontWeight: "600",
    },
    rejectText: {
      ...TYPOGRAPHY.caption,
      color: theme.error,
      fontWeight: "600",
    },
    buttonDisabled: {
      opacity: 0.6,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: SPACING.xl,
    },
    emptyText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      marginTop: SPACING.md,
    },
  });

export default AttendanceApprovalScreen;
