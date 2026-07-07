import React, {useState, useEffect, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import ConfirmModal from '../../components/common/ConfirmModal';
import {useDialog} from '../../hooks/useDialog';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useFocusEffect} from '@react-navigation/native';
import {useAppTheme} from '../../theme/useAppTheme';
import {SPACING} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';
import {diContainer} from '../../../di/container';
import {Logger} from '../../../infrastructure/logger/Logger';
import {
  getStatusBadgeConfig,
  getStatusBadgeStyles,
} from '../../../shared/utils/StatusBadgeHelper';

const LeaveApprovalScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const {dialogProps, show} = useDialog();

  const [approvals, setApprovals] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const {getPendingApprovalsUseCase, approveLeaveUseCase} = useMemo(() => {
    try {
      return {
        getPendingApprovalsUseCase: diContainer.get(
          'GetPendingLeaveApprovalsUseCase',
        ),
        approveLeaveUseCase: diContainer.get('ApproveLeaveRequestUseCase'),
      };
    } catch (error) {
      Logger.error('❌ Failed to resolve use cases:', error);
      return {getPendingApprovalsUseCase: null, approveLeaveUseCase: null};
    }
  }, []);

  useEffect(() => {
    if (getPendingApprovalsUseCase) {
      loadPendingApprovals(1, false);
    }
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      if (getPendingApprovalsUseCase) {
        setCurrentPage(1);
        setHasMore(true);
        loadPendingApprovals(1, false);
      }
    }, []),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    setCurrentPage(1);
    setHasMore(true);
    await loadPendingApprovals(1, true);
    setRefreshing(false);
  };

  const loadPendingApprovals = async (page = 1, isRefresh = false) => {
    if (!getPendingApprovalsUseCase) {
      Logger.error('❌ GetPendingLeaveApprovalsUseCase not available');
      setApprovals([]);
      return;
    }

    try {
      if (page === 1) {
        setIsLoading(true);
        Logger.info('📋 Loading pending leave approvals (first page)...');
      } else {
        Logger.info('📋 Loading more leave approvals...', {page});
      }

      const result = await getPendingApprovalsUseCase.execute(page, 10);

      if (isRefresh || page === 1) {
        setApprovals(result);
      } else {
        setApprovals(prev => [...prev, ...result]);
      }

      setHasMore(result.length >= 10);

      Logger.info('✅ Loaded', result.length, 'pending leave approvals');
    } catch (error) {
      Logger.error('❌ Failed to load pending leave approvals:', error);
      show({type: 'info', variant: 'error', title: 'Failed to Load', message: error.message || 'Failed to load leave approval data'});
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  const handleLoadMore = () => {
    if (!isLoadingMore && hasMore && !isLoading) {
      setIsLoadingMore(true);
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      loadPendingApprovals(nextPage, false);
    }
  };

  const handleApproval = async (id, action) => {
    if (!approveLeaveUseCase) {
      show({type: 'info', variant: 'error', title: 'Error', message: 'Approval service unavailable'});
      return;
    }

    try {
      setProcessingId(id);
      Logger.info(`🔄 Processing ${action} for leave request:`, id);

      await approveLeaveUseCase.execute({leaveRequestId: id, action});

      Logger.info(`✅ ${action} successful`);
      show({
        type: 'info',
        variant: 'success',
        title: 'Success',
        message: `Leave ${action === 'approve' ? 'approved' : 'rejected'} successfully`,
        onConfirm: () => loadPendingApprovals(),
      });
    } catch (error) {
      Logger.error(`❌ Failed to ${action}:`, error);
      show({type: 'info', variant: 'error', title: 'Failed', message: error.message || `Failed to ${action === 'approve' ? 'approve' : 'reject'} leave`});
    } finally {
      setProcessingId(null);
    }
  };

  const showApprovalDialog = (item, action) => {
    if (!item.id) {
      show({type: 'info', variant: 'error', title: 'Error', message: 'Invalid leave request ID'});
      return;
    }

    show({
      type: 'confirm',
      variant: action === 'approve' ? 'confirm' : 'warning',
      title: `${action === 'approve' ? 'Approve' : 'Reject'} Leave`,
      message: `Are you sure you want to ${action === 'approve' ? 'approve' : 'reject'} the leave request from ${item.userName}?`,
      confirmText: action === 'approve' ? 'Approve' : 'Reject',
      confirmVariant: action === 'approve' ? 'success' : 'destructive',
      onConfirm: () => handleApproval(item.id, action),
    });
  };

  const formatDate = dateString => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const renderFooter = () => {
    if (!isLoadingMore) return null;
    return (
      <View style={s.footerLoader}>
        <ActivityIndicator size="small" color={theme.primaryBlue} />
        <Text style={s.footerText}>Loading more...</Text>
      </View>
    );
  };

  const calculateDays = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays + 1;
  };

  const renderItem = ({item}) => {
    const isProcessing = processingId === item.id;
    const days = calculateDays(item.leaveRequestStart, item.leaveRequestEnd);
    const statusConfig = getStatusBadgeConfig(
      item.approvalStatus || '',
      s,
    );

    return (
      <View style={s.card}>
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
            <Icon name="calendar-clock" size={20} color={theme.success} />
            <Text style={s.daysText}>{days} day(s)</Text>
          </View>

          {item.projectName && (
            <View style={s.infoRow}>
              <Icon name="folder" size={20} color={theme.primaryBlue} />
              <Text style={s.infoLabel}>Project:</Text>
              <Text style={s.infoValue} numberOfLines={1}>
                {item.projectName}
              </Text>
            </View>
          )}

          {item.leaveRequestReason && (
            <View style={s.reasonContainer}>
              <Icon name="comment-text" size={20} color={theme.primaryBlue} />
              <Text style={s.reasonLabel}>Reason:</Text>
              <Text style={s.reasonText} numberOfLines={2}>
                {item.leaveRequestReason}
              </Text>
            </View>
          )}
        </View>

        <View style={s.cardActions}>
          <TouchableOpacity
            style={[
              s.actionButton,
              s.rejectButton,
              isProcessing && s.buttonDisabled,
            ]}
            onPress={() => item.id && showApprovalDialog(item, 'reject')}
            disabled={isProcessing || !item.id}>
            {isProcessing ? (
              <ActivityIndicator size="small" color={theme.white} />
            ) : (
              <>
                <Icon name="close-circle" size={20} color={theme.white} />
                <Text style={s.buttonText}>Reject</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              s.actionButton,
              s.approveButton,
              isProcessing && s.buttonDisabled,
            ]}
            onPress={() => item.id && showApprovalDialog(item, 'approve')}
            disabled={isProcessing || !item.id}>
            {isProcessing ? (
              <ActivityIndicator size="small" color={theme.white} />
            ) : (
              <>
                <Icon name="check-circle" size={20} color={theme.white} />
                <Text style={s.buttonText}>Approve</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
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
          <Text style={s.emptyText}>
            No leave approvals pending
          </Text>
        </View>
      )}

      <ConfirmModal {...dialogProps} />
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
      justifyContent: 'center',
      alignItems: 'center',
      gap: SPACING.md,
    },
    loadingText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
    },
    listContent: {
      padding: SPACING.md,
    },
    card: {
      backgroundColor: theme.white,
      borderRadius: 12,
      padding: SPACING.md,
      marginBottom: SPACING.md,
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: SPACING.md,
    },
    employeeInfo: {
      flexDirection: 'row',
      flex: 1,
      gap: SPACING.sm,
    },
    nameContainer: {
      flex: 1,
    },
    employeeName: {
      ...TYPOGRAPHY.body,
      fontWeight: '600',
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
      fontSize: 11,
    },
    statusBadge: {
      paddingHorizontal: SPACING.sm,
      paddingVertical: SPACING.xs,
      borderRadius: 8,
    },
    ...getStatusBadgeStyles(theme),
    statusText: {
      ...TYPOGRAPHY.caption,
      color: theme.white,
      fontWeight: '600',
    },
    cardContent: {
      borderTopWidth: 1,
      borderTopColor: theme.border,
      paddingTop: SPACING.md,
      gap: SPACING.md,
    },
    durationContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.lightBlue,
      padding: SPACING.md,
      borderRadius: 8,
    },
    dateBox: {
      flexDirection: 'row',
      alignItems: 'center',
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
      fontWeight: '600',
      marginTop: SPACING.xs,
    },
    daysContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.sm,
    },
    daysText: {
      ...TYPOGRAPHY.body,
      color: theme.success,
      fontWeight: '600',
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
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
      fontWeight: '600',
      flex: 1,
    },
    reasonContainer: {
      flexDirection: 'row',
      alignItems: 'center',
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
      flexDirection: 'row',
      marginTop: SPACING.md,
      borderTopWidth: 1,
      borderTopColor: theme.border,
      paddingTop: SPACING.md,
      gap: SPACING.sm,
    },
    actionButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: SPACING.xs,
      paddingVertical: SPACING.sm,
      borderRadius: 8,
    },
    approveButton: {
      backgroundColor: theme.success,
    },
    rejectButton: {
      backgroundColor: theme.error,
    },
    buttonText: {
      ...TYPOGRAPHY.caption,
      color: theme.white,
      fontWeight: '600',
    },
    buttonDisabled: {
      opacity: 0.6,
    },
    actionText: {
      ...TYPOGRAPHY.caption,
      color: theme.primaryBlue,
      fontWeight: '600',
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: SPACING.xl,
    },
    emptyText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      marginTop: SPACING.md,
    },
    footerLoader: {
      paddingVertical: SPACING.md,
      alignItems: 'center',
    },
    footerText: {
      marginTop: SPACING.xs,
      fontSize: TYPOGRAPHY.fontSize.sm,
      color: theme.textSecondary,
    },
  });

export default LeaveApprovalScreen;
