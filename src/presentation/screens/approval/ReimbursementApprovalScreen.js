import React, {useState, useCallback, useMemo} from "react";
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
import {useFocusEffect, useNavigation} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {diContainer} from "../../../di/container";
import {Logger} from "../../../infrastructure/logger/Logger";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, SHADOWS, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {
  getStatusBadgeConfig,
  getStatusBadgeStyles,
} from "../../../shared/utils/StatusBadgeHelper";

import {surface} from "../../theme/commonStyles";
const logger = Logger;

const ReimbursementApprovalScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();
  const [reimbursements, setReimbursements] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [approvalTarget, setApprovalTarget] = useState(null);

  const getPendingApprovalsUseCase = useMemo(
    () => diContainer.resolve("GetPendingReimbursementApprovalsUseCase"),
    [],
  );
  const approveReimbursementUseCase = useMemo(
    () => diContainer.resolve("ApproveReimbursementUseCase"),
    [],
  );

  const loadPendingApprovals = useCallback(
    async (page = 1, isRefresh = false) => {
      try {
        if (page === 1) {
          logger.info(
            "ReimbursementApprovalScreen: Loading pending reimbursements (first page)",
          );
        } else {
          logger.info(
            "ReimbursementApprovalScreen: Loading more reimbursements",
            {page},
          );
        }

        const data = await getPendingApprovalsUseCase.execute(page, 10);

        if (isRefresh || page === 1) {
          setReimbursements(data);
        } else {
          setReimbursements(prev => [...prev, ...data]);
        }

        setHasMore(data.length >= 10);

        logger.info("ReimbursementApprovalScreen: Loaded reimbursements", {
          count: data.length,
        });
      } catch (error) {
        logger.error(
          "ReimbursementApprovalScreen: Error loading reimbursements",
          error,
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
        setIsLoadingMore(false);
      }
    },
    [getPendingApprovalsUseCase],
  );

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      setCurrentPage(1);
      setHasMore(true);
      loadPendingApprovals(1, false);
    }, [loadPendingApprovals]),
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    setCurrentPage(1);
    setHasMore(true);
    loadPendingApprovals(1, true);
  };

  const handleLoadMore = () => {
    if (!isLoadingMore && hasMore && !isLoading) {
      setIsLoadingMore(true);
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      loadPendingApprovals(nextPage, false);
    }
  };

  const handleApprove = (reimbursement, action) => {
    if (processingId) {
      return;
    }

    setApprovalTarget({item: reimbursement, action});
  };

  const submitApproval = async (reimbursement, action, notes) => {
    try {
      setProcessingId(reimbursement.id || "");
      logger.info("ReimbursementApprovalScreen: Approving reimbursement", {
        reimbursementId: reimbursement.id,
        action,
      });

      await approveReimbursementUseCase.execute({
        reimbursementId: reimbursement.id || "",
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
        onConfirm: () => loadPendingApprovals(1, true),
      });
    } catch (error) {
      logger.error(
        "ReimbursementApprovalScreen: Error approving reimbursement",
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
        // Mis. 409 "diubah Worker" — muat ulang agar Lead melihat versi terbaru.
        onConfirm: () => loadPendingApprovals(),
      });
    } finally {
      setProcessingId(null);
    }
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
    return `${day}/${month}/${year}`;
  };

  const renderReimbursementItem = ({item}) => {
    const statusConfig = getStatusBadgeConfig(item.approvalStatus || "", s);

    return (
      <TouchableOpacity
        style={s.card}
        activeOpacity={0.7}
        onPress={() =>
          navigation.navigate("ReimbursementDetail", {reimbursement: item})
        }>
        <View style={s.cardHeader}>
          <View style={s.userInfo}>
            <Icon name="account-circle" size={40} color={theme.primaryBlue} />
            <View style={s.userDetails}>
              <Text style={s.userName}>{item.userName}</Text>
              <Text style={s.userEmail}>{item.userEmail}</Text>
            </View>
          </View>
          <View style={s.headerRight}>
            <View style={s.amountBadge}>
              <Text style={s.amountText}>
                {formatCurrency(item.totalAmount || 0)}
              </Text>
            </View>
            <View style={[s.statusBadge, statusConfig.style]}>
              <Text style={statusConfig.textStyle}>{statusConfig.text}</Text>
            </View>
          </View>
        </View>

        <View style={s.infoSection}>
          {item.projectName && (
            <View style={s.infoRow}>
              <Icon name="briefcase" size={16} color={theme.textSecondary} />
              <Text style={s.infoText}>{item.projectName}</Text>
            </View>
          )}

          <View style={s.infoRow}>
            <Icon name="calendar" size={16} color={theme.textSecondary} />
            <Text style={s.infoText}>{formatDate(item.createdAt || "")}</Text>
          </View>

          <View style={s.infoRow}>
            <Icon name="receipt" size={16} color={theme.textSecondary} />
            <Text style={s.infoText}>
              {item.details.length} item{item.details.length > 1 ? "s" : ""}
            </Text>
          </View>
        </View>

        <View style={s.detailsSection}>
          <Text style={s.detailsTitle}>Details:</Text>
          {item.details.map((detail, index) => (
            <View key={index} style={s.detailRow}>
              <Text style={s.detailType}>• {detail.reimbursesTypeName}</Text>
              <Text style={s.detailAmount}>
                {formatCurrency(detail.reimbursesAmount)}
              </Text>
            </View>
          ))}
        </View>

        {/* Backend sengaja ikut kirim item yang sudah diproses (approved_lead/
        approved_hr) supaya Lead lihat gabungan feed timnya — tombol
        Approve/Reject cuma relevan selagi masih pending, sisanya cukup
        ditandai lewat status badge di atas. */}
        {item.approvalStatus === "pending" && item.isOnHold && <OnHoldNote />}
        {item.approvalStatus === "pending" && !item.isOnHold && (
          <View style={s.buttonRow}>
            <TouchableOpacity
              style={[
                s.button,
                s.rejectButton,
                processingId === item.id && s.buttonDisabled,
              ]}
              onPress={() => handleApprove(item, "reject")}
              disabled={processingId !== null}>
              {processingId === item.id ? (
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
                s.button,
                s.approveButton,
                processingId === item.id && s.buttonDisabled,
              ]}
              onPress={() => handleApprove(item, "approve")}
              disabled={processingId !== null}>
              {processingId === item.id ? (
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

  if (isLoading) {
    return (
      <View style={s.centerContainer}>
        <ActivityIndicator size="large" color={theme.primaryBlue} />
        <Text style={s.loadingText}>Loading reimbursements...</Text>
      </View>
    );
  }

  if (reimbursements.length === 0) {
    return (
      <View style={s.emptyContainer}>
        <Icon
          name="clipboard-check-outline"
          size={80}
          color={theme.textMuted}
        />

        <Text style={s.emptyText}>No pending reimbursements</Text>
        <Text style={s.emptySubtext}>
          All reimbursements have been processed
        </Text>
      </View>
    );
  }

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

  return (
    <View style={s.container}>
      <FlatList
        data={reimbursements}
        renderItem={renderReimbursementItem}
        keyExtractor={(item, index) => item.id || `reimb-approval-${index}`}
        contentContainerStyle={s.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[theme.primaryBlue]}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
      />

      <ConfirmModal {...dialogProps} />
      <ApprovalNotesModal
        visible={!!approvalTarget}
        action={approvalTarget?.action}
        title={`${
          approvalTarget?.action === "approve" ? "Approve" : "Reject"
        } Reimbursement`}
        message={`Are you sure you want to ${
          approvalTarget?.action === "approve" ? "approve" : "reject"
        } the reimbursement from ${approvalTarget?.item.userName}?`}
        onCancel={() => setApprovalTarget(null)}
        onSubmit={notes => {
          const {item, action} = approvalTarget;
          setApprovalTarget(null);
          submitApproval(item, action, notes);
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
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme.background,
    },
    loadingText: {
      ...TYPOGRAPHY.body,
      marginTop: SPACING.md,
      color: theme.textSecondary,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme.background,
      padding: SPACING.xl,
    },
    emptyText: {
      ...TYPOGRAPHY.h3,
      color: theme.textMain,
      marginTop: SPACING.lg,
      textAlign: "center",
    },
    emptySubtext: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      marginTop: SPACING.sm,
      textAlign: "center",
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
    listContent: {
      ...surface.content(),
      padding: SPACING.md,
    },
    card: {
      backgroundColor: theme.white,
      borderRadius: RADIUS.lg,
      padding: SPACING.md,
      marginBottom: SPACING.smd,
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
    userInfo: {
      flexDirection: "row",
      flex: 1,
    },
    userDetails: {
      marginLeft: SPACING.sm,
      flex: 1,
    },
    userName: {
      ...TYPOGRAPHY.h3,
      fontSize: TYPOGRAPHY.fontSize.md,
      color: theme.textMain,
    },
    userEmail: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      marginTop: 2,
    },
    headerRight: {
      alignItems: "flex-end",
      gap: SPACING.xs,
    },
    amountBadge: {
      backgroundColor: theme.primaryBlueLight,
      paddingHorizontal: SPACING.sm,
      paddingVertical: 4,
      borderRadius: RADIUS.full,
    },
    amountText: {
      ...TYPOGRAPHY.caption,
      fontWeight: "600",
      color: theme.primaryHover,
    },
    ...getStatusBadgeStyles(theme),
    infoSection: {
      borderTopWidth: 1,
      borderTopColor: theme.border,
      paddingTop: SPACING.sm,
      marginBottom: SPACING.sm,
    },
    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: SPACING.xs,
    },
    infoText: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      marginLeft: SPACING.xs,
    },
    detailsSection: {
      backgroundColor: theme.backgroundCard,
      borderRadius: RADIUS.lg,
      padding: SPACING.sm,
      marginBottom: SPACING.md,
    },
    detailsTitle: {
      ...TYPOGRAPHY.caption,
      fontWeight: "bold",
      color: theme.textMain,
      marginBottom: SPACING.xs,
    },
    detailRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: SPACING.xs,
    },
    detailType: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      flex: 1,
    },
    detailAmount: {
      ...TYPOGRAPHY.caption,
      fontWeight: "600",
      color: theme.textMain,
    },
    buttonRow: {
      flexDirection: "row",
      gap: SPACING.sm,
    },
    button: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: SPACING.sm,
      borderRadius: RADIUS.md,
      gap: SPACING.xs,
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
      fontSize: TYPOGRAPHY.fontSize.sm,
      fontWeight: "600",
      color: theme.iconOnPrimary,
    },
    buttonDisabled: {
      opacity: 0.6,
    },
  });

export default ReimbursementApprovalScreen;
