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
import {useFocusEffect, useNavigation} from "@react-navigation/native";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, SHADOWS, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {diContainer} from "../../../di/container";
import {Logger} from "../../../infrastructure/logger/Logger";
import {
  getStatusBadgeConfig,
  getStatusBadgeStyles,
} from "../../../shared/utils/StatusBadgeHelper";

import {surface} from "../../theme/commonStyles";
const LeaveApprovalScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();

  const [approvals, setApprovals] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [approvalTarget, setApprovalTarget] = useState(null);

  const {getPendingApprovalsUseCase, approveLeaveUseCase} = useMemo(() => {
    try {
      return {
        getPendingApprovalsUseCase: diContainer.get(
          "GetPendingLeaveApprovalsUseCase",
        ),
        approveLeaveUseCase: diContainer.get("ApproveLeaveRequestUseCase"),
      };
    } catch (error) {
      Logger.error("❌ Failed to resolve use cases:", error);
      return {getPendingApprovalsUseCase: null, approveLeaveUseCase: null};
    }
  }, []);

  const loadPendingApprovals = useCallback(
    async (page = 1, isRefresh = false) => {
      if (!getPendingApprovalsUseCase) {
        Logger.error("❌ GetPendingLeaveApprovalsUseCase not available");
        setApprovals([]);
        return;
      }

      try {
        if (page === 1) {
          setIsLoading(true);
          Logger.info("📋 Loading pending leave approvals (first page)...");
        } else {
          Logger.info("📋 Loading more leave approvals...", {page});
        }

        const result = await getPendingApprovalsUseCase.execute(page, 10);

        if (isRefresh || page === 1) {
          setApprovals(result);
        } else {
          setApprovals(prev => [...prev, ...result]);
        }

        setHasMore(result.length >= 10);

        Logger.info("✅ Loaded", result.length, "pending leave approvals");
      } catch (error) {
        Logger.error("❌ Failed to load pending leave approvals:", error);
        show({
          type: "info",
          variant: "error",
          title: "Failed to Load",
          message: error.message || "Failed to load leave approval data",
        });
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [getPendingApprovalsUseCase, show],
  );

  useFocusEffect(
    useCallback(() => {
      if (getPendingApprovalsUseCase) {
        setCurrentPage(1);
        setHasMore(true);
        loadPendingApprovals(1, false);
      }
    }, [getPendingApprovalsUseCase, loadPendingApprovals]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    setCurrentPage(1);
    setHasMore(true);
    await loadPendingApprovals(1, true);
    setRefreshing(false);
  };

  const handleLoadMore = () => {
    if (!isLoadingMore && hasMore && !isLoading) {
      setIsLoadingMore(true);
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      loadPendingApprovals(nextPage, false);
    }
  };

  const handleApproval = async (id, action, notes, expectedUpdatedAt) => {
    if (!approveLeaveUseCase) {
      show({
        type: "info",
        variant: "error",
        title: "Error",
        message: "Approval service unavailable",
      });
      return;
    }

    try {
      setProcessingId(id);
      Logger.info(`🔄 Processing ${action} for leave request:`, id);

      await approveLeaveUseCase.execute({
        leaveRequestId: id,
        action,
        notes,
        expectedUpdatedAt,
      });

      Logger.info(`✅ ${action} successful`);
      show({
        type: "info",
        variant: "success",
        title: "Success",
        message: `Leave ${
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
          `Failed to ${action === "approve" ? "approve" : "reject"} leave`,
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
        message: "Invalid leave request ID",
      });
      return;
    }

    setApprovalTarget({item, action});
  };

  const formatDate = dateString => {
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

  const renderFooter = () => {
    if (!isLoadingMore) {
      return null;
    }
    return (
      <View style={s.footerLoader}>
        <ActivityIndicator size="small" color={theme.primaryBlue} />
        <Text style={s.footerText}>Loading more...</Text>
      </View>
    );
  };

  const renderItem = ({item}) => {
    const isProcessing = processingId === item.id;
    // daysCount dari backend (jumlah baris Leave_Request_Day) — akurat untuk
    // tanggal cuti yang non-contiguous, tidak bisa dihitung dari diff start/end.
    const days = item.daysCount ?? item.days?.length ?? 0;
    const statusConfig = getStatusBadgeConfig(item.approvalStatus || "", s);

    return (
      <TouchableOpacity
        style={s.card}
        activeOpacity={0.7}
        onPress={() =>
          navigation.navigate("LeaveDetail", {leaveRequestId: item.id})
        }>
        <View style={s.cardHeader}>
          <View style={s.employeeInfo}>
            <Icon name="account-circle" size={40} color={theme.primaryBlue} />
            <View style={s.nameContainer}>
              <Text style={s.employeeName}>{item.userName}</Text>
              <Text style={s.leaveType}>{item.leaveTypeName}</Text>
              <Text style={s.emailText}>{item.userEmail}</Text>
            </View>
          </View>
          <View style={[s.statusBadge, statusConfig.style]}>
            <Text style={statusConfig.textStyle}>{statusConfig.text}</Text>
          </View>
        </View>

        <View style={s.cardContent}>
          <View style={s.durationContainer}>
            <View style={s.dateBox}>
              <Icon name="calendar-start" size={20} color={theme.primaryBlue} />
              <View>
                <Text style={s.dateLabel}>Start Date</Text>
                <Text style={s.dateValue}>
                  {formatDate(item.leaveRequestStart)}
                </Text>
              </View>
            </View>

            <Icon name="arrow-right" size={24} color={theme.textSecondary} />

            <View style={s.dateBox}>
              <Icon name="calendar-end" size={20} color={theme.primaryBlue} />
              <View>
                <Text style={s.dateLabel}>End Date</Text>
                <Text style={s.dateValue}>
                  {formatDate(item.leaveRequestEnd)}
                </Text>
              </View>
            </View>
          </View>

          <View style={s.daysContainer}>
            <Icon name="calendar-clock" size={20} color={theme.primaryBlue} />
            <Text style={s.daysText}>{days} day(s)</Text>
          </View>

          {Array.isArray(item.days) && item.days.length > 0 && (
            <View style={s.dateChipContainer}>
              {item.days.map(d => (
                <View key={d} style={s.dateChip}>
                  <Text style={s.dateChipText}>{formatDate(d)}</Text>
                </View>
              ))}
            </View>
          )}

          {item.projectName && (
            <View style={s.infoRow}>
              <Icon name="briefcase" size={20} color={theme.primaryBlue} />
              <Text style={s.infoLabel}>Team:</Text>
              <Text style={s.infoValue} numberOfLines={1}>
                {item.projectName}
              </Text>
            </View>
          )}

          {item.leaveRequestReason && (
            <View style={s.reasonContainer}>
              <Icon name="text" size={20} color={theme.primaryBlue} />
              <Text style={s.reasonLabel}>Reason:</Text>
              <Text style={s.reasonText} numberOfLines={1}>
                {item.leaveRequestReason}
              </Text>
            </View>
          )}
        </View>

        {/* Backend sengaja ikut kirim item yang sudah diproses (approved_lead/
        approved_hr) supaya Lead lihat gabungan feed timnya — tombol
        Approve/Reject cuma relevan selagi masih pending, sisanya cukup
        ditandai lewat status badge di atas. */}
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
                  <Text style={[s.buttonText, s.rejectLabel]}>Reject</Text>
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
                  <Text style={s.buttonText}>Approve</Text>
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
      {!getPendingApprovalsUseCase || !approveLeaveUseCase ? (
        <View style={s.emptyContainer}>
          <Icon name="alert-circle" size={80} color={theme.error} />
          <Text style={s.emptyText}>Service not available</Text>
          <Text style={s.loadingText}>Please restart the app</Text>
        </View>
      ) : isLoading && !refreshing ? (
        <View style={s.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={s.loadingText}>Loading approvals...</Text>
        </View>
      ) : approvals.length > 0 ? (
        <FlatList
          data={approvals}
          renderItem={renderItem}
          keyExtractor={(item, index) => item.id || `leave-approval-${index}`}
          contentContainerStyle={s.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[theme.primaryBlue]}
              tintColor={theme.primaryBlue}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
        />
      ) : (
        <View style={s.emptyContainer}>
          <Icon name="calendar-blank" size={80} color={theme.textSecondary} />
          <Text style={s.emptyText}>No leave approvals pending</Text>
        </View>
      )}

      <ConfirmModal {...dialogProps} />
      <ApprovalNotesModal
        visible={!!approvalTarget}
        action={approvalTarget?.action}
        title={`${
          approvalTarget?.action === "approve" ? "Approve" : "Reject"
        } Leave`}
        message={`Are you sure you want to ${
          approvalTarget?.action === "approve" ? "approve" : "reject"
        } the leave request from ${approvalTarget?.item.userName}?`}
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
    leaveType: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      marginTop: SPACING.xs,
    },
    emailText: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      fontSize: TYPOGRAPHY.fontSize.caption2,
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
      gap: SPACING.md,
    },
    durationContainer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: theme.lightBlue,
      padding: SPACING.md,
      borderRadius: RADIUS.lg,
    },
    dateBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      flex: 1,
    },
    dateLabel: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
    },
    dateValue: {
      ...TYPOGRAPHY.caption,
      color: theme.text,
      fontWeight: "600",
      marginTop: SPACING.xs,
    },
    daysContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
    },
    daysText: {
      ...TYPOGRAPHY.body,
      color: theme.textMain,
      fontWeight: "600",
    },
    dateChipContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: SPACING.xs,
      marginTop: SPACING.xs,
    },
    dateChip: {
      backgroundColor: theme.lightBlue,
      borderRadius: RADIUS.full,
      paddingHorizontal: SPACING.sm,
      paddingVertical: SPACING.xs / 2,
    },
    dateChipText: {
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.primaryBlue,
      fontWeight: "500",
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
    reasonContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
    },
    reasonLabel: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      width: 60,
    },
    reasonText: {
      ...TYPOGRAPHY.caption,
      color: theme.text,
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
    rejectLabel: {
      color: theme.error,
    },
    buttonText: {
      ...TYPOGRAPHY.caption,
      color: theme.iconOnPrimary,
      fontWeight: "600",
    },
    buttonDisabled: {
      opacity: 0.6,
    },
    actionText: {
      ...TYPOGRAPHY.caption,
      color: theme.primaryBlue,
      fontWeight: "600",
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
    footerLoader: {
      paddingVertical: SPACING.md,
      alignItems: "center",
    },
    footerText: {
      marginTop: SPACING.xs,
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textSecondary,
    },
  });

export default LeaveApprovalScreen;
